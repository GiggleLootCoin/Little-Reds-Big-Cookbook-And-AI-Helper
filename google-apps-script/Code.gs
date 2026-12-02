/**
 * Little Red's Big Cookbook — private Tavily web-search gateway.
 * Deploy as a Google Apps Script Web App, execute as the owner.
 * Store TAVILY_API_KEY in Script Properties; never put it in the website.
 */
const MAX_SEARCHES_PER_DAY = 25;
function doGet(e) {
  const params = (e && e.parameter) || {};
  const callback = String(params.callback || '');
  const query = String(params.q || '').trim().slice(0, 500);
  let payload;
  try {
    if (!/^[$A-Z_a-z][$\\w]*$/.test(callback)) throw new Error('Invalid callback.');
    if (!query) throw new Error('Enter a search question.');
    const props = PropertiesService.getScriptProperties();
    const apiKey = props.getProperty('TAVILY_API_KEY');
    if (!apiKey) throw new Error('The server owner has not configured the Tavily API key yet.');
    enforceDailyLimit_(props);
    const searchResponse = UrlFetchApp.fetch('https://api.tavily.com/search', {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: 'basic',
        max_results: 6,
        include_answer: false,
        include_raw_content: false
      }),
      muteHttpExceptions: true
    });
    const status = searchResponse.getResponseCode();
    const searchData = JSON.parse(searchResponse.getContentText() || '{}');
    if (status < 200 || status >= 300) {
      throw new Error('Tavily search returned HTTP ' + status + ': ' + String(searchData.detail || searchData.error || '').slice(0, 180));
    }
    const items = Array.isArray(searchData.results) ? searchData.results : [];
    if (!items.length) throw new Error('The search provider returned no results.');
    // Extract the two strongest pages for readable article text. If extraction
    // is unavailable, retain the ranked search snippets instead.
    let extractedByUrl = {};
    try {
      const urls = items.slice(0, 2).map(x => String(x.url || '')).filter(x => /^https?:\\/\\//i.test(x));
      if (urls.length) {
        const extractResponse = UrlFetchApp.fetch('https://api.tavily.com/extract', {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify({ api_key: apiKey, urls: urls }),
          muteHttpExceptions: true
        });
        if (extractResponse.getResponseCode() >= 200 && extractResponse.getResponseCode() < 300) {
          const extractData = JSON.parse(extractResponse.getContentText() || '{}');
          (extractData.results || []).forEach(x => {
            if (x.url) extractedByUrl[x.url] = String(x.raw_content || x.content || '').slice(0, 6500);
          });
        }
      }
    } catch (ignored) {}
    const results = items.map((item, index) => {
      const url = String(item.url || '');
      const extracted = extractedByUrl[url] || '';
      return {
        title: String(item.title || url || 'Web result').slice(0, 300),
        url: url,
        content: (extracted || String(item.content || '')).slice(0, 6500),
        read: Boolean(extracted),
        score: Number(item.score || 0)
      };
    }).filter(x => /^https?:\\/\\//i.test(x.url));
    payload = { ok: true, results: results, provider: 'Tavily', extractedPages: Object.keys(extractedByUrl).length };
  } catch (error) {
    payload = { ok: false, error: String(error && error.message || error).slice(0, 500) };
  }
  return ContentService.createTextOutput(callback + '(' + JSON.stringify(payload).replace(/</g, '\\u003c') + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}
function enforceDailyLimit_(props) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const today = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyy-MM-dd');
    const savedDay = props.getProperty('USAGE_DAY') || '';
    let count = Number(props.getProperty('USAGE_COUNT') || 0);
    if (savedDay !== today) count = 0;
    if (count >= MAX_SEARCHES_PER_DAY) throw new Error('This cookbook search gateway has reached its daily safety limit. Try again tomorrow.');
    props.setProperty('USAGE_DAY', today);
    props.setProperty('USAGE_COUNT', String(count + 1));
  } finally {
    lock.releaseLock();
  }
}
