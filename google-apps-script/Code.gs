/**
 * Little Red's Big Cookbook — Gemini Google Search bridge.
 *
 * Store GEMINI_API_KEY in Apps Script > Project Settings > Script properties.
 * Never put the key in the cookbook's public GitHub repository.
 */

const GEMINI_MODEL = 'gemini-2.5-flash';
const DAILY_REQUEST_LIMIT = 100;

function doGet() {
  return jsonOutput_({ ok: true, service: "Little Red's Cookbook Gemini Search", model: GEMINI_MODEL });
}

function doPost(e) {
  try {
    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) return jsonOutput_({ error: 'Gemini has not been configured yet.' });

    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    const messages = Array.isArray(payload.messages) ? payload.messages.slice(-24) : [];
    if (!messages.length) return jsonOutput_({ error: 'No conversation was supplied.' });

    consumeDailyAllowance_();

    let systemInstruction = '';
    const contents = [];
    messages.forEach(function(message) {
      if (!message || typeof message.content !== 'string') return;
      const role = String(message.role || '');
      if (role === 'system') {
        systemInstruction += (systemInstruction ? '\n\n' : '') + message.content.slice(0, 12000);
      } else if (role === 'user' || role === 'assistant' || role === 'model') {
        contents.push({
          role: role === 'assistant' || role === 'model' ? 'model' : 'user',
          parts: [{ text: message.content.slice(0, 12000) }]
        });
      }
    });
    if (!contents.length) return jsonOutput_({ error: 'No user message was supplied.' });

    const requestBody = {
      systemInstruction: { parts: [{ text: systemInstruction || "You are Red's helpful AI companion. Answer accurately and use Google Search when current information would help. Cite sources." }] },
      contents: contents,
      tools: [{ googleSearch: {} }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1800 }
    };

    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      GEMINI_MODEL + ':generateContent?key=' + encodeURIComponent(apiKey);
    const response = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(requestBody),
      muteHttpExceptions: true
    });
    const status = response.getResponseCode();
    const result = JSON.parse(response.getContentText() || '{}');
    if (status < 200 || status >= 300) {
      const message = result && result.error && result.error.message
        ? String(result.error.message).slice(0, 350)
        : 'Gemini request failed with HTTP ' + status + '.';
      return jsonOutput_({ error: message });
    }

    const candidate = result.candidates && result.candidates[0];
    const parts = candidate && candidate.content && candidate.content.parts
      ? candidate.content.parts : [];
    const answer = parts.map(function(part) { return part.text || ''; }).join('').trim();
    if (!answer) return jsonOutput_({ error: 'Gemini returned an empty answer.' });

    const metadata = candidate.groundingMetadata || {};
    const chunks = Array.isArray(metadata.groundingChunks) ? metadata.groundingChunks : [];
    const seen = {};
    const sources = [];
    chunks.forEach(function(chunk) {
      const web = chunk && chunk.web;
      if (!web || !web.uri || seen[web.uri]) return;
      seen[web.uri] = true;
      sources.push({
        title: String(web.title || web.uri).slice(0, 240),
        url: String(web.uri).slice(0, 2000)
      });
    });

    return jsonOutput_({
      answer: answer,
      sources: sources.slice(0, 8),
      grounded: sources.length > 0,
      searchQueries: (metadata.webSearchQueries || []).slice(0, 5)
    });
  } catch (error) {
    const message = error && error.message ? String(error.message) : 'The Gemini request could not be completed.';
    return jsonOutput_({ error: message.slice(0, 400) });
  }
}

function consumeDailyAllowance_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const day = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyy-MM-dd');
    const propertyName = 'GEMINI_DAILY_COUNT_' + day;
    const count = Number(properties.getProperty(propertyName) || 0);
    if (count >= DAILY_REQUEST_LIMIT) {
      throw new Error('The shared daily Gemini request allowance has been reached. Please try again tomorrow.');
    }
    properties.setProperty(propertyName, String(count + 1));
  } finally {
    lock.releaseLock();
  }
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
