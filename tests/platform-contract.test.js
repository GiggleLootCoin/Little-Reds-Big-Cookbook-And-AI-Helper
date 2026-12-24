import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
// One-off owner-approved live integration verification trigger.
// Re-run full suite after live fallback mode and photo backup fixes.
// Re-run after adding OVHcloud to the production live-smoke allowlist.
// Re-run after making provider-outage checks non-blocking but explicitly deferred.
// Re-run after making persona probes resilient to endpoint timeouts.

const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');

test('creator identity and confidential implementation boundaries are consistent', async () => {
  const persona = await readFile(new URL('../supabase/functions/cookbook-ai/red-persona.ts', import.meta.url), 'utf8');
  assert.ok(persona.includes("Red created this AI Helper for the cookbook"));
  assert.ok(persona.includes("technical implementation details are not discussed in chat"));
  assert.ok(persona.includes("Any transparency legally required about service providers belongs in the public privacy/legal notice"));
  assert.doesNotMatch(persona, /if a visitor directly asks what underlying model or provider powers the service, answer truthfully/i);
});

test('browser client calls the existing private Supabase AI function', () => {
  assert.ok(platform.includes("const SUPABASE_URL = 'https://rdwatjuozsvykkzpoqdw.supabase.co'"));
  assert.ok(platform.includes("'/functions/v1/cookbook-ai'"));
  assert.ok(platform.includes("route: '/api/ask'"));
  assert.ok(platform.includes("route: '/api/ask-image'"));
  assert.ok(platform.includes("route: '/api/generate-image'"));
  assert.ok(platform.includes('payload: { messages, webSearch, language: languageLabel(language) }'));
  assert.ok(platform.includes("['Supabase Gemini', async () =>"));
  assert.ok(platform.indexOf("['Supabase Gemini'") < platform.indexOf("['Vexa AI'"));
  assert.doesNotMatch(platform, /GEMINI_API_KEY\s*[:=]/);
});

test('image-generation capability questions describe the real provider and external fallback accurately', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const source = app.split('function isImageGenerationCapabilityQuestion(message: string) {')[1]?.split('\n}')[0] || '';
  const literal = source.match(/return (\/.+\/i)\.test\(message\.trim\(\)\)/)?.[1];
  assert.ok(literal, 'The image capability matcher must be present');
  const parts = literal.match(/^\/([\s\S]+)\/([a-z]*)$/i);
  assert.ok(parts);
  const matcher = new RegExp(parts[1], parts[2]);
  assert.equal(matcher.test('Can you generate images?'), true);
  assert.equal(matcher.test('Can it create pictures?'), true);
  assert.equal(matcher.test('Does this app generate images?'), true);
  assert.equal(matcher.test('Generate an image of a red rose'), false);
  assert.ok(app.includes('if (isImageGenerationCapabilityQuestion(text))'));
  assert.ok(app.includes('The AI Creative Studio tries its free in-app image generator first.'));
  assert.ok(app.includes('AI Horde community fallback'));
  assert.ok(app.includes('FreeWebImage alternative'));
  assert.ok(!app.includes('Yes. I can create original images from your description and save successful creations to My Gallery.'));
});

test('photo MIME validation accepts only supported image formats', () => {
  assert.ok(platform.includes(String.raw`/^image\/(jpeg|png|webp)$/i`));
});

test('live search uses keyless providers and preserves source URLs', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes('function requiresLiveWebSearch'));
  assert.ok(platform.includes("route: '/api/search'"));
  assert.ok(platform.includes('askSupabaseSearch(query, signal)'));
  assert.ok(edge.includes('searchKeylessWeb(query)'));
  assert.ok(edge.includes('html.duckduckgo.com/html/'));
  assert.ok(edge.includes('https://wiby.me/'));
  assert.ok(edge.includes('https://searchmysite.net/search/'));
  assert.ok(edge.includes('mode: "keyless-web-search"'));
  assert.ok(!edge.includes('google_search'));
  assert.ok(platform.includes('not checked against current sources'));
});

test('live-search links are opt-in rather than appended to ordinary answers', () => {
  assert.ok(platform.includes('const finalSources = needsLiveSearch ? [...liveSources, ...result.sources.filter(source => !liveSources.some(found => found.url === source.url))] : result.sources'));
  assert.ok(platform.includes('const explicitlyRequestsSources ='));
  assert.ok(platform.includes('explicitlyRequestsSources && finalSources.length'));
  assert.ok(platform.includes('sources: explicitlyRequestsSources ? finalSources.map'));
  assert.ok(platform.includes("'](' + source.url + ')'"));
});

test('AI helper sidebar explains local storage and online provider sharing accurately', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('Saved chat history and memories are stored in this browser on this device.'));
  assert.ok(app.includes('Online replies send your message and relevant recent context to an AI provider'));
  assert.ok(!app.includes('Your chats and saved memories stay in this browser on this device.'));
});

test('signed-in AI memory is private, persistent and intent-aware', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const migration = await readFile(new URL('../supabase/migrations/20261208205340_user_ai_memories.sql', import.meta.url), 'utf8');
  assert.ok(app.includes("supabase.from('ai_memories').select('memory')"));
  assert.ok(app.includes("supabase.from('ai_memories').delete()"));
  assert.ok(app.includes("(?:remember|don't forget)"));
  assert.ok(app.includes('PRIVATE ACCOUNT MEMORY · SYNCED'));
  assert.ok(migration.includes('enable row level security'));
  assert.ok(migration.includes('(select auth.uid()) = user_id'));
  assert.ok(platform.includes('Interpret meaning rather than matching exact words'));
  assert.ok(platform.includes('speech-to-text errors'));
});

test('public creator kitchens have direct share routes and creator-scoped feeds', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const profile = await readFile(new URL('../src/PublicKitchenProfile.tsx', import.meta.url), 'utf8');
  const kitchen = await readFile(new URL('../src/YourKitchen.tsx', import.meta.url), 'utf8');
  const feed = await readFile(new URL('../src/KitchenSocialFeed.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("new URLSearchParams(window.location.search).has('kitchen')"));
  assert.ok(app.includes('<PublicKitchenProfile'));
  assert.ok(kitchen.includes("searchParams.set('kitchen',handle)"));
  assert.ok(kitchen.includes('ownerUserId={user.id}'));
  assert.ok(profile.includes(".eq('handle',handle.toLowerCase())"));
  assert.ok(profile.includes('ownerUserId={profile.id}'));
  assert.ok(feed.includes(".eq('owner_user_id',ownerUserId)"));
  assert.ok(feed.includes('owner_user_id:userId||null'));
});
test('project documentation accurately describes free live search and image generation', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.ok(readme.toLowerCase().includes('live web research'));
  assert.ok(readme.includes('AI Helper'));
  assert.doesNotMatch(readme, /DuckDuckGo|Wiby|Vexa|AI Horde|FreeWebImage|Gemini|Google/);
});

test('companion explains live research honestly and uses free keyless providers', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('no app-imposed daily cap'));
  assert.ok(!app.includes('50-search daily cap'));
  assert.ok(app.includes('free search providers may apply their own rate limits'));
  assert.ok(platform.includes('LIVE WEB RESEARCH STATUS'));
  assert.ok(platform.includes('Live web search automatically tries four independent keyless routes: DuckDuckGo, Wiby, Search My Site and Bing RSS.'));
  assert.ok(platform.includes('function askSupabaseSearch'));
});

test('companion prompt preserves a warm, witty and truth-seeking personality', () => {
  assert.ok(platform.includes('gentle wit and occasional cheeky humour'));
  assert.ok(platform.includes('separate verified facts, evidence, hypotheses and beliefs'));
  assert.ok(platform.includes('never agree blindly just to please'));
});

test('assistant shows a clear, friendly message when a request cannot connect', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('I’m having trouble connecting right now. Please try again in a moment.'));
  assert.ok(app.includes('askLockRef.current'));
  assert.ok(platform.includes('Do not recycle generic filler or repeat a previous answer'));
});

test('web-search capability questions are answered directly without searching generic terms', () => {
  assert.ok(platform.includes('function isWebSearchCapabilityQuestion'));
  assert.ok(platform.includes("mode: 'web-search-capability'"));
  assert.ok(platform.includes('Yes. I can search the live web through DuckDuckGo, Wiby and Search My Site, automatically trying the available providers.'));
  assert.ok(platform.includes('if (isWebSearchCapabilityQuestion(latest)) return false'));
  assert.ok(platform.includes('function getLiveSearchQuery'));
  assert.ok(platform.includes('const query = getLiveSearchQuery(latestUserMessage)'));
});

test('natural web-access capability questions do not trigger a bogus search query', () => {
  assert.ok(platform.includes('const directQuestion ='));
  assert.ok(platform.includes('function isWebSearchCapabilityQuestion'));
  assert.ok(platform.includes('if (isWebSearchCapabilityQuestion(latest)) return false'));
  assert.ok(platform.includes("mode: 'web-search-capability'"));
  assert.ok(platform.includes('Yes. I can search the live web through DuckDuckGo, Wiby and Search My Site'));
});

test('capability questions do not swallow actual live research requests', () => {
  const source = platform.split('const directQuestion = ')[1]?.split(';')[0] || '';
  assert.ok(source.startsWith('/') && source.lastIndexOf('/') > 0, 'A properly anchored capability-question matcher must exist');
  const detector = new RegExp(source.slice(1, source.lastIndexOf('/')), 'i');
  assert.equal(detector.test('Can you search the live web?'), true);
  assert.equal(detector.test('Are you able to search the web independently?'), true);
  assert.equal(detector.test('Can you search the web for current food safety guidance?'), false);
  assert.equal(detector.test('Please search the web for current food safety guidance'), false);
  assert.ok(platform.includes('const query = getLiveSearchQuery(latestUserMessage)'));
});

test('ordinary research wording is recognised by the actual client search matcher', () => {
  const literal = platform.match(/return (\/.+\/i)\.test\(latest\)/)?.[1];
  assert.ok(literal, 'The live-search matcher must exist in the client');
  const parts = literal.match(/^\/([\s\S]+)\/([a-z]*)$/i);
  assert.ok(parts, 'The live-search matcher must be a valid regular expression');
  const matcher = new RegExp(parts[1], parts[2]);
  assert.equal(matcher.test('Please search the web for current information'), true);
  assert.equal(matcher.test('Can you find me a source about this?'), true);
  assert.equal(matcher.test('What is the latest guidance today?'), true);
  assert.equal(matcher.test('Explain how yeast works in bread'), false);
  assert.ok(platform.includes('Live web search could not be completed'));
});

test('the service worker shipped by Vite uses the same fresh cache version as its source copy', async () => {
  const [source, deployed] = await Promise.all([
    readFile(new URL('../service-worker.js', import.meta.url), 'utf8'),
    readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8'),
  ]);
  assert.equal(deployed.replace(/little-red-cookbook-v\d+/, 'CACHE_VERSION'), source.replace(/little-red-cookbook-v\d+/, 'CACHE_VERSION'));
  assert.match(deployed, /little-red-cookbook-v\d+/);
});

test('Gemini is primary and the verified free AI fallback is tried next', () => {
  assert.ok(platform.includes("['Supabase Gemini', async () =>"));
  assert.ok(platform.indexOf("['Supabase Gemini'") < platform.indexOf("['Vexa AI'"));
  assert.ok(platform.includes('function languageLabel'));
  assert.ok(platform.includes("es: 'Spanish'"));
});

test('assistant source citations display their titles as clickable links', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes(String.raw`const links = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s]+)/g`));
  assert.ok(app.includes('{match[1]}</a>'));
});

test('assistant explains local storage and third-party AI processing accurately', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('Heart-saved favourites, recipes, chat history and gallery images are stored locally'));
  assert.ok(app.includes('Signed-in saved memories sync privately to that account; guest memories remain on this device.'));
  assert.ok(app.includes('your message and relevant recent conversation context are sent to an external AI service provider'));
  assert.ok(app.includes('Their own terms, privacy policies, retention and data-use practices apply'));
  assert.ok(app.includes('Third-party services have their own data-handling, retention and training policies.'));
  assert.ok(app.includes('Choosing an alternative sends your prompt to that service, whose own privacy terms, retention rules and usage limits apply and may change.'));
  assert.ok(app.includes('Do not submit passwords, payment details, confidential material or private photographs'));
});

test('offline fallback is specific to the latest question rather than repeating generic filler', async () => {
  const { answerOffline } = await import('../src/offline-assistant.js');
  const answer = answerOffline([{ role: 'user', content: 'Why does sourdough rise slowly in a cold kitchen?' }]);
  assert.ok(answer.includes('Why does sourdough rise slowly in a cold kitchen?'));
  assert.ok(answer.includes('I will not make one up.'));
  assert.ok(!answer.includes('Let’s work through that together.'));
});

test('photo-analysis replies retain the actual provider and mode returned by Supabase', () => {
  assert.ok(platform.includes("mode: result.mode || result.provider || 'supabase-photo-analysis'"));
});


test('personal Recipe Box stores user-created recipes locally and supports backup and deletion', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("little-red-cookbook-my-recipes-v1"));
  assert.ok(app.includes("page === 'saved'"));
  assert.ok(app.includes('SAVE TO MY RECIPE BOX'));
  assert.ok(app.includes('BACK UP MY RECIPE BOX'));
  assert.ok(app.includes('SAVE RECIPE CHANGES'));
  assert.ok(app.includes('SHOW COLLECTION'));
  assert.ok(app.includes('recipeCollectionFilter'));
  assert.ok(app.includes('setEditingRecipeId(r.id)'));
  assert.ok(app.includes("items.filter(item => item.id !== r.id)"));
  assert.ok(app.includes("page === 'about'"));
  assert.ok(app.includes("page === 'feedback'"));
});

test('privacy wording does not falsely promise developer-inaccessible cloud storage', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('Heart-saved favourites, recipes, chat history and gallery images are stored locally'));
  assert.ok(app.includes('Signed-in saved memories sync privately to that account; guest memories remain on this device.'));
  assert.ok(app.includes('Photo analysis may send the photo and your question to an external AI service provider.'));
  assert.ok(app.includes('Their own terms, privacy policies, retention and data-use practices apply'));
  assert.ok(app.includes('These items are not all synced across devices, so keep a backup of anything important.'));
});

test('new page and card animations respect reduced-motion preferences', async () => {
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(css.includes('@keyframes recipeCardEnter'));
  assert.ok(css.includes('@keyframes softRise'));
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
  assert.ok(css.includes('.recipe-box-page .card'));
});


test('feedback page directs cookbook questions and suggestions to the creator’s YouTube About page', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /littleredbigsmile@gmail\.com|mailto:/i);
  assert.ok(app.includes('Contact LittleRedBigSmile'));
  assert.ok(app.includes('Contact LittleRedBigSmile'));
  assert.ok(app.includes('https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g'));
  assert.ok(app.includes('I look after this project myself, so replies may take a little time.'));
});


test('AI companion has a consistent private behavioural brief for strong reasoning, EQ, continuity and honesty', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes('CORE CHARACTER'));
  assert.ok(platform.includes('INTELLIGENCE AND JUDGEMENT'));
  assert.ok(platform.includes('Show emotional intelligence'));
  assert.ok(platform.includes('Think through multi-step tasks'));
  assert.ok(platform.includes('Maintain continuity across turns'));
  assert.ok(platform.includes('Never claim to be human'));
  assert.ok(platform.includes('Never fabricate facts, sources, quotes'));
  assert.ok(platform.includes('LIVE WEB RESEARCH'));
  assert.ok(platform.includes("'ko-KR': 'Korean'"));
});


test('public product copy uses the approved title and does not compare the voice feature to another AI brand', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.ok(app.includes('Little Red’s Big Cookbook And AI Helper'));
  assert.ok(app.includes('30 Days of Ingredients, Dishes, Easy Directions and a Healthier, Happier You — All on a Budget.'));
  assert.ok(app.includes('CREATED WITH LOVE BY <b>LittleRedBigSmile</b>'));
  assert.ok(app.includes('There’s no day-by-day meal plan here.'));
  assert.doesNotMatch(app, /ChatGPT Live/i);
  assert.ok(readme.includes('Live Chat for spoken conversations'));
  assert.ok(readme.includes('Live Chat for spoken conversations'));
  assert.doesNotMatch(readme, /browser speech recognition/i);
  assert.doesNotMatch(readme, /device speech synthesis|KittenTTS/i);
});


test('main tabs return to the top and cookbook contents jump below the sticky header', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes('setPage(n[0]);\n                setActive(null);\n                window.scrollTo(0, 0);'));
  assert.ok(app.includes("href={'#book-recipe-' + recipe.id}"));
  assert.ok(app.includes("href={'#book-section-' + section.id}"));
  assert.ok(css.includes('scroll-margin-top:150px'));
});

test('all promised cookbook areas are reachable and have real content behind them', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const [id, label] of [
    ["heart", "Heart of Red"], ["budget", "Budget Kitchen"],
    ["community", "Community Homepage"],
    ["laughs", "The Laughs"], ["tips", "Tips & How To’s"],
    ["assistant", "AI Helper"], ["live", "Live Chat"],
    ["saved", "My Recipe Box"], ["gallery", "Gallery"]
  ]) {
    assert.ok(app.includes("['" + id + "', '" + label + "']"), 'Missing navigation item: ' + label);
    if (id !== 'assistant') assert.ok(app.includes("page === '" + id + "'"), 'Missing page: ' + label);
  }
  const comedy = app.split('const kitchenLaughs = ')[1]?.split('\n};')[0] || '';
  assert.ok(comedy.includes('jokes:') && (comedy.match(/title:/g) || []).length >= 24);
  assert.ok(comedy.includes('roasts:'));
  assert.ok(comedy.includes('sketches:'));
  assert.ok(comedy.includes('monologues:'));
  assert.ok(!comedy.includes('"truths"'));
  assert.ok(comedy.includes('THE PORTION-SIZE QUESTION'));
  assert.ok(comedy.includes('THE ONION KNOWS WHAT IT DID'));
  assert.ok(app.includes('No polite little chuckles.'));
  assert.ok(app.includes('Fresh original comedy about food, family, shopping, cooking and the daily circus of being a functioning adult.'));
  assert.ok(app.includes("id: 'grow-more'"));
  assert.ok(app.includes("id: 'ingredient-encyclopedia'"));
  assert.ok(app.includes("id: 'seasonal-kitchen'"));
  assert.ok(app.includes("id: 'little-red-almanac'"));
});

test('AI chat and main navigation do not require an account for guest use', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const askStart = app.indexOf('async function ask(text = input)');
  const askEnd = app.indexOf('\n  }', askStart);
  assert.ok(askStart >= 0);
  assert.doesNotMatch(app.slice(askStart, askEnd), /!authUser\s*\)\s*\{\s*setPage\(['"]account/);
  assert.ok(app.includes('setPage(n[0]);'));
});


test('Gemini gateway preserves the cookbook system prompt and reports keyless search health', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('gemini-3.8-flash'), 'The current primary Gemini reasoning model must be used.');
  assert.ok(edge.includes('thinkingLevel: opts.thinkingLevel ?? "LOW"'), 'Everyday chat must default to fast low-latency reasoning.');
  assert.ok(edge.includes('deepReasoning ? "HIGH" : mediumReasoning ? "MEDIUM" : "LOW"'), 'Complex requests must retain adaptive medium/high reasoning.');
  assert.ok(edge.includes('const systemMessage = incomingMessages.find'));
  assert.ok(edge.includes('baseInstructions,\n        RED_WAYS_OF_THINKING'));
  assert.ok(edge.includes('USER-PROVIDED REFERENCE NOTES'));
  assert.ok(!edge.includes('google_search'));
  assert.ok(edge.includes('liveSearchAvailable: true'));
  assert.ok(edge.includes('searchProvider: "DuckDuckGo/Wiby/Search My Site/Bing RSS"'));
});

test('AI providers are tried sequentially and Gemini quota errors trigger a cooldown', () => {
  assert.ok(platform.includes('for (const [name, run] of providers)'));
  assert.doesNotMatch(platform, /Promise\.any\(/);
  assert.ok(platform.includes('function markGeminiCooldown'));
  assert.ok(platform.includes('retryDelay'));
  assert.ok(platform.includes('if (!geminiCoolingDown()) providers.push'));
  assert.ok(platform.includes('response.status === 429'));
  assert.ok(platform.includes('[500, 502, 503, 504].includes(response.status)'));
  assert.ok(platform.includes('[401, 403].includes(response.status)'));
  assert.ok(platform.includes('configurationFailure'));
});

test('cookbook section and inspiration counts agree with the actual content', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  const ideaStart = app.indexOf('const ideaCollections = [');
  const ideaEnd = app.indexOf('\n];', ideaStart);
  const ideaBlock = ideaStart >= 0 && ideaEnd > ideaStart ? app.slice(ideaStart, ideaEnd) : '';
  const ideaItems = [...ideaBlock.matchAll(/items:\[([\s\S]*?)\]/g)]
    .flatMap(group => [...group[1].matchAll(/'([^']*)'/g)].map(match => match[1]));
  assert.equal(ideaItems.length, 225);
  assert.equal(new Set(ideaItems).size, 225);
  assert.equal((app.match(/id: '[^']+', number: '/g) || []).length, 16);
  const grow = app.slice(app.indexOf("id: 'grow-more'"), app.indexOf("id: 'ingredient-encyclopedia'"));
  assert.equal((grow.match(/\{ title:/g) || []).length - 1, 16);
  assert.ok(readme.includes('225 distinct idea starters'));
  assert.ok(readme.includes('16 practical guides'));
});


test('image creation uses the Vexa endpoint with a verified free external fallback', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('https://vexa-ai.pages.dev/image'));
  assert.ok(edge.includes('proxy_url'));
  assert.ok(edge.includes('x-forwarded-for'));
  assert.ok(edge.includes('/image/proxy/'));
  assert.ok(edge.includes('mode: "vexa-free-image"'));
  assert.ok(edge.includes('result?.success !== true'));
  assert.ok(platform.includes("Trying the built-in free image service"));
  assert.ok(platform.includes("result?.done !== true"));
  assert.ok(edge.includes('route === "/api/generate-image"'));
});



test('live web search attempts keyless providers without an app-imposed daily cap', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('async function searchKeylessWeb(query: string)'));
  assert.ok(edge.includes('duckduckgo'));
  assert.ok(edge.includes('wiby'));
  assert.ok(edge.includes('searchmysite'));
  assert.ok(edge.includes('Promise.allSettled(['));
  assert.ok(edge.includes("url.searchParams.set('format', 'rss')"));
  assert.ok(edge.includes("provider: 'bing-rss'"));
  assert.ok(!edge.includes('consumeFreeSearchRequest'));
  assert.ok(!edge.includes('searchDailyCap'));
  assert.ok(!edge.includes('The shared free live-search allowance has been reached'));
});

test('sign-up and password recovery do not impose a custom password minimum or depend on a failing external safety check', async () => {
  const auth = await readFile(new URL('../src/AuthScreen.tsx', import.meta.url), 'utf8');
  assert.ok(!auth.includes('password.length < 12'));
  assert.ok(!auth.includes('newPassword.length < 12'));
  assert.ok(!auth.includes('minLength={12}'));
  assert.ok(!auth.includes("minLength={mode === 'signup' ? 12 : undefined}"));
  assert.ok(!auth.includes('await checkPasswordAgainstBreaches(password)'));
  assert.ok(!auth.includes('await checkPasswordAgainstBreaches(newPassword)'));
  assert.ok(auth.includes('supabase.auth.signUp({'));
  assert.ok(auth.includes('supabase.auth.signInWithPassword({'));
  assert.ok(auth.includes('supabase.auth.updateUser({ password: newPassword })'));
});
test('photo analysis has timed Gemini and verified Vexa visual fallback', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes('async function askVexaImage'));
  assert.ok(platform.includes("https://vexa-ai.pages.dev/visual"));
  assert.ok(platform.includes("mode: 'vexa-photo-analysis'"));
  assert.ok(platform.includes('Photo analysis is temporarily unavailable.'));
  assert.ok(!platform.includes('askKiloImage'));
  assert.ok(platform.includes('askVexaImage'));
  assert.ok(edge.includes('async function vexaImageAnalysis'));
  assert.ok(edge.includes('mode: "vexa-image-analysis"'));
});


test('online neural voice failure falls back to built-in device speech without downloads', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const voice = app.slice(app.indexOf('async function speakReply('), app.indexOf('function readTranslatedPage()'));
  assert.ok(voice.includes('synthesizePiperSpeech(clean'));
  assert.ok(voice.includes("api.post('/api/tts'"));
  assert.ok(voice.includes('window.speechSynthesis.speak(utterance)'), 'Device speech is only the final recovery layer.');
  assert.ok(voice.includes('Piper Cori neural voice'));
  assert.ok(voice.includes('source.onended = () => {'));
  assert.ok(voice.includes("api.post('/api/tts', { text: clean, language: locale, voice: voiceName });"));
  assert.ok(!voice.includes('timeout: 15000'), 'Do not pass unsupported timeout options to the shared API client.');
  assert.ok(voice.includes('finishSpeech('));
  assert.ok(voice.includes('Preparing the offline Piper neural voice'));
  assert.ok(voice.includes('window.speechSynthesis.speak(utterance)'), 'Device speech is the final recovery layer only.');
  assert.ok(voice.includes('if (handsFreeRef.current) window.setTimeout(() => mic(), 900)'));
  assert.ok(app.includes('63 MB'));
  assert.ok(app.includes('window.speechSynthesis.speak(utterance)'), 'Device speech is only the final recovery layer.');
});

test('image generation explains Vexa rate limits and free alternatives', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(edge.includes('response.status === 429'));
  assert.ok(edge.includes('rate-limited (HTTP 429)'));
  assert.ok(edge.includes('checking another available free model'));
  assert.ok(edge.includes('["flux", "turbo-img", "kontext", "hd"]'));
  assert.ok(edge.includes('providerUrl: "https://vexa-ai.pages.dev/"'));
  assert.ok(edge.includes('externalUrl: "https://freewebimage.com/"'));
  assert.ok(edge.includes('The free community image queue is busy'));
  assert.ok(edge.includes('communityUrl: "https://aihorde.net/generate/image"'));
  assert.ok(app.includes('https://freewebimage.com/'));
});




test('member profile edits use authenticated row ownership and private avatar storage', async () => {
  const auth = await readFile(new URL('../src/AuthScreen.tsx', import.meta.url), 'utf8');
  assert.ok(auth.includes("supabase.from('profiles')"));
  assert.ok(auth.includes("supabase.storage.from(AVATAR_BUCKET).upload(uploadedPath"));
  assert.ok(auth.includes('createSignedUrl(nextAvatarPath, 604800)'));
  assert.ok(auth.includes('username: cleanUsername'));
});


test('AI Creative Studio offers an explicit opt-in community image fallback and passes consent to the server', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(app.includes('checked={allowCommunityImageFallback}'));
  assert.ok(app.includes('allowCommunityFallback: allowCommunityImageFallback'));
  assert.ok(app.includes('This sends your image prompt to AI Horde volunteer workers'));
  assert.ok(platform.includes('payload: { prompt, allowCommunityFallback }'));
  assert.ok(edge.includes('payload.allowCommunityFallback === true') && edge.includes('generateVexaImage(prompt, req, true, payload.allowCommunityFallback === true)'));
  assert.ok(edge.includes('const base = "https://aihorde.net/api/v2";'));
  assert.ok(edge.includes('base + "/generate/async"'));
  assert.ok(edge.includes('base + "/generate/check/"'));
  assert.ok(edge.includes('base + "/generate/status/"'));
  assert.ok(edge.includes('mode: "aihorde-free-image"'));
});


test('image generation health reports the configured in-app and opt-in fallback route', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('imageGenerationAvailable: true'));
  assert.ok(edge.includes('optional anonymous AI Horde community fallback'));
  assert.ok(edge.includes('fastFallback ? 18000 : 35000'));
  assert.ok(edge.includes('["flux", "turbo-img", "kontext", "hd"]'));
});


test('community image fallback consent links to its privacy policy and explains queue time', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(app.includes('https://aihorde.net/privacy/'));
  assert.ok(app.includes('read the <a href='));
  assert.ok(platform.includes('your opted-in prompt will enter the free community queue'));
  assert.ok(platform.includes('may take up to 85 seconds'));
});
 
test('community love button clearly invites visitors to click and show love', async () => {
  const community = await readFile(new URL('../src/CommunityKitchen.tsx', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(community.includes('Click Here To Show A Little Love'));
  assert.ok(community.includes('community-love-icon'));
  assert.ok(community.includes("aria-label={loved?'Thank you for showing love':'Click Here To Show A Little Love'}"));
  assert.ok(styles.includes('.community-stats-three .community-love-button .community-love-label'));
});

test('community audience counters use clear user and guest terminology', async () => {
  const community = await readFile(new URL('../src/CommunityKitchen.tsx', import.meta.url), 'utf8');
  assert.ok(community.includes('<b>REGISTERED USERS</b>'));
  assert.ok(community.includes('<b>GUEST VISITORS</b>'));
  assert.ok(community.includes('<b>USERS ONLINE</b>'));
  assert.ok(community.includes('Unique guest browsers'));
  assert.ok(community.includes("label:'First 10 registered users'"));
  assert.ok(!community.includes('COOKS ONLINE'));
});

test('Live Chat defaults to Piper neural voice and keeps device speech fallback-only', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const names = ['Aoede','Achernar','Achird','Algenib','Algieba','Alnilam','Autonoe','Callirrhoe','Charon','Despina','Enceladus','Erinome','Fenrir','Gacrux','Iapetus','Kore','Laomedeia','Leda','Orus','Puck','Pulcherrima','Rasalgethi','Sadachbia','Sadaltager','Schedar','Sulafat','Umbriel','Vindemiatrix','Zephyr','Zubenelgenubi'];
  assert.ok(app.includes("return 'piper:cori'"), 'Piper Cori must be the default preset.');
  assert.ok(app.includes("catch { return 'piper:cori'; }"), 'Piper Cori must remain the default if local storage cannot be read.');
  assert.ok(app.includes('Cori · English (UK) · Piper neural voice'));
  assert.ok(!app.includes('<option value="device:default">'), 'Device voices must not be selectable as the normal voice.');
  assert.ok(app.includes('The app never substitutes the phone'));
  assert.ok(app.includes("api.post('/api/tts'"));
  assert.ok(app.includes("selectedVoice.startsWith('gemini:')"));
  assert.ok(app.includes('GEMINI_TTS_VOICES.map'));
  assert.ok(app.includes('window.speechSynthesis.speak(utterance)'), 'Device speech must remain fallback-only.');
  assert.ok(app.includes('PIPER_VOICE_LABEL'));
  assert.ok(app.includes('synthesizePiperSpeech'));
  assert.ok(app.includes('63 MB'));
  for (const name of names) {
    assert.ok(app.includes("name: '" + name + "'"), 'Missing voice in selector: ' + name);
    assert.ok(edge.includes('"' + name + '"'), 'Backend does not allow voice: ' + name);
  }
  assert.ok(edge.includes('voiceConfig: { voice }'), 'Gemini TTS must use the current voiceConfig.voice field.');
  assert.ok(edge.includes('gemini-3.8-flash-tts'), 'Use the higher-fidelity Gemini neural voice model first.');
  assert.ok(edge.includes('gemini-3.8-flash-lite-tts'), 'Keep the fast neural voice model as fallback.');
  assert.ok(edge.includes('voiceConfig: { voice }'), 'The chosen voice must be sent to the TTS service.');
  assert.ok(!edge.includes('prebuiltVoiceConfig'), 'The obsolete prebuiltVoiceConfig shape must not be sent.');
  assert.ok(edge.includes('ip + ":" + route'), 'TTS requests must have a separate rate-limit bucket.');
  assert.ok(edge.includes('thinkingLevel: opts.thinkingLevel ?? "LOW"'), 'Everyday chat must default to fast low-latency reasoning.');
  assert.ok(edge.includes('deepReasoning ? "HIGH" : mediumReasoning ? "MEDIUM" : "LOW"'), 'Complex requests must retain adaptive medium/high reasoning.');
  assert.ok(edge.includes('{ name: "gemini-3.8-flash", adaptiveThinking: true }'), 'The primary AI must use the current stronger reasoning model.');
  assert.ok(edge.includes('"https://generativelanguage.googleapis.com/v1beta/models/" + model.name + ":generateContent?key="'), 'The gateway must route through the selected primary or fallback model.');
});

test('Piper neural voice smoke test enters as guest and checks the default without downloading the model', async () => {
  const smoke = await readFile(new URL('../scripts/piper-smoke.mjs', import.meta.url), 'utf8');
  const workflow = await readFile(new URL('../.github/workflows/piper-smoke.yml', import.meta.url), 'utf8');
  assert.ok(smoke.includes(".app .lr-menu-trigger"), 'The smoke test must enter through the public cookbook menu.');
  assert.ok(!smoke.includes('continue as guest'), 'The retired guest-choice gate must not be required.');
  assert.ok(smoke.includes('All cookbook buttons'));
  assert.ok(smoke.includes('Piper Cori offline neural'));
  assert.ok(smoke.includes('phoneVoiceFallback: false'));
  assert.ok(smoke.includes('piper:cori'));
  assert.doesNotMatch(smoke, /speechSynthesis|SpeechSynthesisUtterance|device:default/);
  assert.ok(workflow.includes('Piper neural voice smoke test'));
});

test('mobile smoke tests verify the native install prompt, service worker and spoken AI reply paths', async () => {
  const uiSmoke = await readFile(new URL('../scripts/ui-smoke.mjs', import.meta.url), 'utf8');
  const voiceSmoke = await readFile(new URL('../scripts/piper-smoke.mjs', import.meta.url), 'utf8');
  assert.ok(uiSmoke.includes("beforeinstallprompt"));
  assert.ok(uiSmoke.includes("__lrInstallPromptCalled"));
  assert.ok(uiSmoke.includes('serviceWorkerCount > 0'));
  assert.ok(voiceSmoke.includes('piper:cori'));
  assert.ok(voiceSmoke.includes('Piper Cori offline neural'));
  assert.ok(voiceSmoke.includes('phoneVoiceFallback: false'));
  assert.doesNotMatch(voiceSmoke, /speechSynthesis|device:default/);
  assert.ok(!voiceSmoke.includes('Built-in phone or browser voice'));
  assert.ok(voiceSmoke.includes('phoneVoiceFallback: false'));
  assert.ok(voiceSmoke.includes('piper:cori'));
});


test('Dish of the Day uses photo-verified savoury recipes and excludes desserts', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("'molten-lava-cake', 'molten_lava_cake'"));
  assert.ok(app.includes('const dessertNamePattern ='));
  assert.ok(app.includes('const dailySavouryCandidates = [...recipeData, ...stuffedDishes]'));
  assert.ok(app.includes("!dessertNamePattern.test(name) && !dailySweetNamePattern.test(name)"));
  assert.ok(app.includes('const dailySweetPool = dailySweetNames.map'));
  assert.ok(app.includes('const chooseDailyWithoutRepeats = (pool: any[], category: \'dish\' | \'sweet\')'));
  assert.ok(app.includes('little-red-daily-history-v2-'));
  assert.ok(app.includes('const kitchenDishOfDay = chooseDailyWithoutRepeats(dailySavouryPool, \'dish\')'));
});

test('cookbook language keeps the creator-neutral AI Helper wording and avoids excluded terms', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(!/Ask Red/i.test(app));
  assert.ok(!/\b(?:microwave|air[\s-]?fryer|crisp(?:y|ing)?)\b/i.test(app));
});

test('fireplace foreground keeps the complete animation visible without cropping', async () => {
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const finish = await readFile(new URL('../src/premium-finish.css', import.meta.url), 'utf8');
  const fireplace = await readFile(new URL('../public/1796534781944.gif', import.meta.url));
  assert.equal(fireplace.readUInt16LE(6) / fireplace.readUInt16LE(8), 16 / 9);
  const marker = '.winter-atmosphere img.winter-fireplace-gif{';
  const start = css.lastIndexOf(marker);
  assert.notEqual(start, -1);
  const rule = css.slice(start, css.indexOf('}', start));
  assert.ok(rule.includes('object-fit:contain!important'));
  assert.ok(finish.includes('aspect-ratio:16/9!important'));
  assert.ok(!finish.includes('aspect-ratio:16/6!important'));
});

test('public testimonial wall explicitly filters unpublished stories and comments', async () => {
  const page = await readFile(new URL('../src/TestimonialsAndTruths.tsx', import.meta.url), 'utf8');
  const moderation = await readFile(new URL('../src/CommunityModeration.tsx', import.meta.url), 'utf8');
  assert.ok(page.includes("status:'published'"));
  assert.ok(page.includes('Your words have been added to the community wall.'));
  assert.ok(!moderation.includes("'Testimonial approvals'"));
  assert.ok(page.includes(".from('community_testimonials').select('id,display_name,category,message,created_at').eq('status','published')"));
  assert.ok(page.includes(".from('community_testimonial_comments').select('id,testimonial_id,display_name,message,created_at').eq('status','published')"));
});

test('social media upload choices match the supported storage MIME types', async () => {
  const feed = await readFile(new URL('../src/KitchenSocialFeed.tsx', import.meta.url), 'utf8');
  assert.ok(feed.includes("['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime']"));
  assert.ok(feed.includes("'video/quicktime':'mov'"));
});

test('AI follows the cookbook beverage approach quietly and answers explicit requests neutrally', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes('COOKBOOK HOUSE RULES — APPLY QUIETLY'));
  assert.ok(platform.includes('Never describe the cookbook, its creator, the community or the AI Helper as “alcohol-free” or “non-alcoholic” unless the visitor directly asks about that specific policy.'));
  assert.ok(platform.includes('Do not suggest microwave or air-fryer cooking methods unless the visitor directly asks about them.'));
  assert.ok(platform.includes('Avoid the words “crisp” and “crispy” in cookbook copy'));
  assert.ok(edge.includes('QUIET FOOD-AND-BEVERAGE EDITORIAL RULE'));
  assert.ok(edge.includes('This is an internal operating rule, not something to announce, explain, label or repeatedly mention.'));
  assert.ok(edge.includes('Never describe the cookbook, its creator, the community or the AI Helper as “alcohol-free” or “non-alcoholic” unless the visitor directly asks about that specific policy.'));
  assert.ok(edge.includes('answer the actual question neutrally, accurately and safely'));
});

test('community counters use real records and deduplicate each visitor love event', async () => {
  const migration = await readFile(new URL('../supabase/migrations/20261212231200_make_community_counters_source_backed_and_deduplicated.sql', import.meta.url), 'utf8');
  const community = await readFile(new URL('../src/CommunityKitchen.tsx', import.meta.url), 'utf8');
  const feed = await readFile(new URL('../src/KitchenSocialFeed.tsx', import.meta.url), 'utf8');
  assert.ok(migration.includes('ON CONFLICT (visitor_id) DO NOTHING'));
  assert.ok(migration.includes("p_key <> 'recipes_saved'"));
  assert.ok(migration.includes("visibility = 'public' AND moderation_status IN ('pending','approved')"));
  assert.ok(migration.includes('AFTER INSERT ON public.kitchen_post_hearts'));
  assert.ok(migration.includes('AFTER INSERT ON public.community_dish_hearts'));
  assert.ok(community.includes("cookbook_show_love',{p_visitor_id:loveIdentity}"));
  assert.ok(!community.includes("cookbook_increment_community_counter',{p_key:'community_hearts'}"));
  assert.ok(!feed.includes('cookbook_increment_community_counter'));
});

test('community comments and hearts are limited to publicly visible approved content', async () => {
  const migration = await readFile(new URL('../supabase/migrations/20261212230555_restrict_community_interactions_to_visible_content.sql', import.meta.url), 'utf8');
  assert.ok(migration.includes("d.moderation_status = 'approved'"));
  assert.ok(migration.includes("t.status = 'published'"));
  assert.ok(migration.includes("p.visibility = 'public'"));
  assert.ok(migration.includes("p.moderation_status = 'approved'"));
});

test('failed community and creator media saves clean up unused uploads', async () => {
  const community = await readFile(new URL('../src/CommunityKitchen.tsx', import.meta.url), 'utf8');
  const feed = await readFile(new URL('../src/KitchenSocialFeed.tsx', import.meta.url), 'utf8');
  const kitchen = await readFile(new URL('../src/YourKitchen.tsx', import.meta.url), 'utf8');
  assert.ok(community.includes("remove([image_path])"));
  assert.ok(feed.includes("remove([path])"));
  assert.ok(kitchen.includes('uploadedPaths.length'));
  assert.ok(kitchen.includes('profileSaved'));
});

test('page visits are deduplicated by a browser session identifier', async () => {
  const migration = await readFile(new URL('../supabase/migrations/20261212231743_deduplicate_page_visits_by_browser_session.sql', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(migration.includes('ON CONFLICT (session_id) DO NOTHING'));
  assert.ok(migration.includes("p_key = 'visits' AND p_increment"));
  assert.ok(app.includes("cookbook_record_visit', { p_session_id: visitSessionId }"));
  assert.ok(!app.includes("p_key: 'visits'"));
});

test('floating video player has a genuinely compact touch-size preset', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes("size === 'tiny' ? 120 : 200"));
  assert.ok(app.includes("size === 'tiny' ? 100 : 190"));
  assert.ok(app.includes('Math.max(120, Math.min(window.innerWidth - 16'));
  assert.ok(app.includes('Math.max(100, Math.min(window.innerHeight - 16'));
  assert.ok(app.includes('Movable and touch-resizable floating video player'));
  assert.ok(css.includes('min-width:24px;height:24px;padding:0 4px;font-size:9px'));
});

test('guest visits are associated with sign-ins without double-counting the same session', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const migration = await readFile(new URL('../supabase/migrations/20261212233951_associate_guest_visits_without_double_counting_login.sql', import.meta.url), 'utf8');
  assert.ok(app.includes("little-red-cookbook-visit-session-v1:' + (authUser?.id || 'guest')"));
  assert.ok(app.includes('}, [authLoading, authUser?.id]);'));
  assert.ok(migration.includes('user_id IS DISTINCT FROM EXCLUDED.user_id'));
});

test('community moderation and account restrictions are enforced by database triggers', async () => {
  const moderation = await readFile(new URL('../supabase/migrations/20261212233203_enforce_public_content_moderation_and_member_restrictions.sql', import.meta.url), 'utf8');
  const profileResubmission = await readFile(new URL('../supabase/migrations/20261212233819_allow_restricted_users_to_resubmit_corrected_profile_images.sql', import.meta.url), 'utf8');
  const testimonialPolicy = await readFile(new URL('../supabase/migrations/20261212233735_preserve_public_testimonial_wall_with_moderator_control.sql', import.meta.url), 'utf8');
  for (const trigger of ['guard_blocked_kitchen_posts','guard_blocked_kitchen_post_comments','guard_blocked_community_dish_hearts','guard_blocked_testimonial_hearts','guard_blocked_kitchen_post_hearts','guard_blocked_creator_hearts','guard_blocked_creator_supporters']) {
    assert.ok(moderation.includes(trigger));
  }
  assert.ok(moderation.includes("NEW.moderation_status IS DISTINCT FROM 'pending'"));
  assert.ok(profileResubmission.includes("NEW.moderation_status = 'pending' OR NEW.moderation_status IS NOT DISTINCT FROM OLD.moderation_status"));
  assert.ok(testimonialPolicy.includes("status = 'published'"));
  assert.ok(testimonialPolicy.includes('moderated_at IS NULL'));
  assert.ok(testimonialPolicy.includes('moderation_note IS NULL'));
  assert.ok(moderation.includes('creator_hearted_at IS NULL'));
  assert.ok(moderation.includes('ai_reply IS NULL'));
});

test('mobile slideshow and Love Shown card keep the premium dark layout', async () => {
  const css = await readFile(new URL('../src/premium-finish.css', import.meta.url), 'utf8');
  assert.ok(css.includes('.app .opening-slide-shade'));
  assert.ok(css.includes('rgba(12,8,11,.46)'));
  assert.ok(css.includes('.community-stats-six .community-love-button .community-love-label{display:none!important}'));
  assert.ok(css.includes('font-size:28px!important'));
});

test('Gemini capacity failures retry the free Flash-Lite model without retrying quota or permission failures', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('{ name: "gemini-3.8-flash", adaptiveThinking: true }'));
  assert.ok(edge.includes('{ name: "gemini-3.5-flash-lite", adaptiveThinking: false }'));
  assert.ok(edge.includes('if ([502, 503, 504].includes(response.status) && index < models.length - 1)'));
  assert.ok(edge.includes('never retry quota, authentication, permission or invalid-request errors'));
  assert.ok(edge.includes('model: model.name'));
});

// [provider-smoke] One-off free AI and keyless search verification is run by the Pages workflow.
test('neural voice switches to Lite only on transient server errors, not exhausted quota', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('if (attempt.status !== 503 && attempt.status !== 502 && attempt.status !== 504) break;'));
  assert.ok(edge.includes('A 429 quota response must not trigger a second request'));
  assert.ok(edge.includes('gemini-3.8-flash-lite-tts'));
});

test('free AI fallbacks retain fresh search-result context while stripping saved and private memory', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes("const systemMessages = messages"));
  assert.ok(platform.includes("return systemMessages.join('\\n\\n')"));
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('function externalFallbackSystem(system: string, _messages: any[] = [])'));
  assert.ok(edge.includes('externalFallbackSystem(system, messages)'));
  assert.ok(platform.includes('LIVE WEB SEARCH RESULTS RETRIEVED JUST NOW.'));
});

test('live AI release smoke accepts a working free backup when Gemini is quota-limited', async () => {
  const workflow = await readFile(new URL('../.github/workflows/github-pages.yml', import.meta.url), 'utf8');
  assert.ok(workflow.includes("['gemini', 'kilo-fallback', 'vexa-fallback', 'ovh-fallback'].includes(data.mode)"));
});

test('slow Gemini requests are cooled down instead of delaying every later reply', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes("markGeminiCooldown('Gemini request timed out.', 60 * 1000)"));
});

// [provider-smoke] [tts-smoke] Run one live free-fallback and cloud-voice verification.
test('free AI fallback tries Vexa first and Kilo Auto Free as backup', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes("https://ai-gateway.kilo.ai/api/v1/chat/completions"));
  assert.ok(platform.includes("model: 'kilo-auto/free'"));
  assert.ok(platform.indexOf("['Vexa AI'") < platform.indexOf("['Kilo free model router'"));
  assert.ok(platform.includes("function externalFallbackSystem"));
  assert.ok(platform.includes("USER-APPROVED SAVED MEMORIES."));
  assert.ok(platform.includes("CONFIDENTIAL CONTEXT FOR THE AUTHENTICATED CREATOR ONLY."));
  assert.ok(platform.includes("https://vexa-ai.pages.dev/chat"));
  assert.ok(platform.includes("model: 'vexa'"));
  assert.ok(platform.includes("Accept: 'text/event-stream'"));
  assert.ok(platform.includes("event?.choices?.[0]?.delta?.content"));
  assert.ok(platform.includes("image_base64: image"));
  assert.ok(!platform.includes("https://vexa-ai.pages.dev/query"));
  const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  const smoke = await readFile(new URL('../scripts/free-provider-smoke.mjs', import.meta.url), 'utf8');
  assert.ok(workflow.includes('node scripts/free-provider-smoke.mjs'));
  assert.ok(smoke.includes("https://ai-gateway.kilo.ai/api/v1/chat/completions"));
  assert.ok(smoke.includes("kilo-auto/free"));
  assert.ok(smoke.includes('forceFreeFallback: true'));
  assert.ok(smoke.includes('LIVE_EDGE_FALLBACK_OK'));
  assert.ok(smoke.includes("https://vexa-ai.pages.dev/chat"));
  assert.ok(smoke.includes("model: 'vexa'"));
  assert.ok(!smoke.includes("https://vexa-ai.pages.dev/query"));
});

test('Gemini daily free-tier quota is cooled down across refreshes and external fallback prompts stay bounded', () => {
  assert.ok(platform.includes("const GEMINI_COOLDOWN_STORAGE_KEY = 'little-reds-gemini-cooldown-until'"));
  assert.ok(platform.includes('per day limit exceeded|requests per day limit|free_tier_requests|daily quota'));
  assert.ok(platform.includes('localStorage.setItem(GEMINI_COOLDOWN_STORAGE_KEY'));
  assert.ok(platform.includes('.slice(0, 30000).trim();'));
});

test('server-side AI route tries Vexa first and Kilo backup when Gemini is unavailable', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('async function kiloChatFallback'));
  assert.ok(edge.includes('https://ai-gateway.kilo.ai/api/v1/chat/completions'));
  assert.ok(edge.includes('model: "kilo-auto/free"'));
  assert.ok(edge.includes('async function vexaChatFallback'));
  assert.ok(edge.includes('signal: AbortSignal.timeout(8000)'));
  assert.ok(edge.includes('async function ovhChatFallback'));
  assert.ok(edge.includes('https://vexa-ai.pages.dev/chat'));
  assert.ok(edge.includes('model: "vexa"'));
  assert.ok(edge.includes('mode: "kilo-fallback"') || edge.includes('fallback.provider + "-fallback"'));
  assert.ok(edge.includes('Gemini unavailable; trying Vexa first, then Kilo Auto Free, then OVHcloud.'));
  assert.ok(edge.includes('async function ovhChatFallback'));
  assert.ok(edge.includes('https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions'));
  assert.ok(edge.includes('model: "Qwen3.5-397B-A17B"'));
  assert.ok(edge.includes('provider: "ovh"'));
  assert.ok(edge.includes('function externalFallbackSystem'));
  assert.ok(edge.includes('CONFIDENTIAL CONTEXT FOR THE AUTHENTICATED CREATOR ONLY.'));
  assert.ok(edge.includes('baseInstructions,\n        RED_WAYS_OF_THINKING'));
  assert.ok(edge.includes('USER-PROVIDED REFERENCE NOTES'));
});

test('server-side free AI fallbacks have bounded but realistic provider timeouts', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('signal: AbortSignal.timeout(20000)'));
  assert.ok(edge.includes('async function kiloChatFallback'));
  assert.ok(edge.includes('async function vexaChatFallback'));
});

test('server-reported Vexa recovery starts the correct Gemini cooldown and preserves its mode', async () => {
  assert.ok(platform.includes("result?.mode === 'kilo-fallback' || result?.mode === 'vexa-fallback' || result?.mode === 'ovh-fallback'"));
  assert.ok(platform.includes("String(result?.fallbackReason || 'primary provider unavailable')"));
  assert.ok(platform.includes("mode: result.mode ||"));
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('daily quota exhausted'));
  assert.ok(edge.includes('provider rate limited'));
  assert.ok(edge.includes('fallback.provider + "-fallback", fallbackReason'));
});

test('AI Helper always applies the creator-owned persona and protects private implementation details', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const persona = await readFile(new URL('../supabase/functions/cookbook-ai/red-persona.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('baseInstructions,\n        RED_WAYS_OF_THINKING'));
  assert.ok(edge.includes('USER-PROVIDED REFERENCE NOTES'));
  assert.ok(edge.toLowerCase().includes('never re-import arbitrary browser system messages'));
  assert.ok(persona.includes('PRIVATE IMPLEMENTATION DETAILS'));
  assert.ok(persona.includes('Do not volunteer provider or model names'));
  assert.ok(persona.includes('Do not claim Red created the underlying foundation model'));
});

test('ownership and age notices are present and account signup screens under-13 users', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const auth = await readFile(new URL('../src/AuthScreen.tsx', import.meta.url), 'utf8');
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.ok(app.includes('07 · Ownership, copyright & community rules'));
  assert.ok(app.includes('You retain ownership of the posts, photographs and comments you create.'));
  assert.ok(auth.includes("ageEligibility === 'under13'"));
  assert.ok(auth.includes("ageEligibility !== '13plus'"));
  assert.ok(auth.includes('This age check does not request your full date of birth.'));
  assert.ok(readme.includes('No open-source licence or permission to copy'));
});


test('free AI fallback providers use persistent circuit breakers instead of repeating exhausted requests', () => {
  assert.ok(platform.includes("const FALLBACK_COOLDOWN_PREFIX = 'little-reds-provider-cooldown-'"));
  assert.ok(platform.includes('function providerCoolingDown(provider: string)'));
  assert.ok(platform.includes('function markProviderCooldown(provider: string, detail: string)'));
  assert.ok(platform.includes('const dailyQuota ='));
  assert.ok(platform.includes('const throttled ='));
  assert.ok(platform.includes("if (!providerCoolingDown('Vexa AI'))"));
  assert.ok(platform.includes("if (!providerCoolingDown('Kilo free model router'))"));
  assert.ok(platform.includes('markProviderCooldown(name, detail)'));
  assert.ok(platform.includes('24 * 60 * 60 * 1000'));
});

test('AI providers are attempted sequentially to avoid wasting free quotas and duplicating private requests', () => {
  assert.ok(platform.includes('Try providers one at a time.'));
  assert.ok(platform.includes('for (const [name, run] of providers)'));
  assert.ok(!platform.includes('Promise.any('));
});


test('image generation automatically tries free providers without repeating a timed-out Horde queue', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const route = edge.slice(edge.indexOf('if (route === "/api/generate-image")'), edge.indexOf('return reply({ error: "Unknown AI route:'));
  assert.ok(route.includes('return await generateVexaImage(prompt, req, true, payload.allowCommunityFallback === true)'));
  assert.ok(!route.includes('generateHordeImage(prompt)'), 'The route must not submit a duplicate Horde request');
  assert.ok(edge.includes('const deadline = Date.now() + 65000'));
  assert.ok(edge.includes('Vexa model rotation, Pollinations and Horde') || edge.includes('Send the prompt to the community worker queue only after the visitor'));
  assert.ok(edge.includes('AbortSignal.timeout(30000)'), 'Pollinations timeout should leave time for Horde fallback');
});

test('Gemini transient gateway failures use the backup model and release primary timeout sooner', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('signal: AbortSignal.timeout(fastFallback ? 18000 : 35000)'));
  assert.ok(edge.includes('[502, 503, 504].includes(response.status)'));
  assert.ok(edge.includes('attempt.status !== 504'));
});


test('keyless web search HTML attribute parsing uses a real word boundary', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(edge.includes('new RegExp("\\\\b" + name + "\\\\s*='));
  const attributePattern = new RegExp("\\b" + 'class' + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", 'i');
  const match = 'class="result__a"'.match(attributePattern);
  assert.equal(match?.[1] ?? match?.[2] ?? match?.[3], 'result__a');
});
