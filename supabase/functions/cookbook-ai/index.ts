import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
  });
}

function cleanText(value: unknown, max = 12000): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function extractText(data: any): string {
  return (data?.candidates?.[0]?.content?.parts || [])
    .map((part: any) => typeof part?.text === "string" ? part.text : "")
    .join("")
    .trim();
}

function extractSources(data: any) {
  const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const seen = new Set<string>();
  return chunks.flatMap((chunk: any) => {
    const web = chunk?.web;
    if (!web?.uri || !web?.title || seen.has(web.uri)) return [];
    seen.add(web.uri);
    return [{ title: String(web.title).slice(0, 240), url: String(web.uri) }];
  }).slice(0, 8);
}

async function gemini(contents: any[], opts: { webSearch?: boolean; system?: string } = {}) {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new Error("The Gemini API key is not configured for this project’s Edge Function.");
  const body: any = {
    contents,
    generationConfig: { temperature: 0.65, maxOutputTokens: 1800 },
  };
  if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };
  if (opts.webSearch) body.tools = [{ google_search: {} }];
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(key),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(55000),
    },
  );
  const raw = await response.text();
  if (!response.ok) {
    throw new Error("Gemini returned HTTP " + response.status + ": " + raw.slice(0, 500));
  }
  let result: any;
  try { result = JSON.parse(raw); } catch { throw new Error("Gemini returned an unreadable response."); }
  const answer = extractText(result);
  if (!answer) throw new Error("Gemini returned an empty answer.");
  return { answer, sources: extractSources(result), raw: result };
}

function makeContents(messages: any[]) {
  const valid = messages.filter((m) => m && (m.role === "user" || m.role === "assistant" || m.role === "model") && typeof m.content === "string")
    .slice(-24);
  return valid.map((m) => ({
    role: m.role === "assistant" ? "model" : m.role,
    parts: [{ text: cleanText(m.content, 12000) }],
  })).filter((m) => m.parts[0].text.trim());
}

const rateBuckets = new Map<string, { startedAt: number; count: number }>();
function rateLimitExceeded(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") || "";
  if (!ip) return false;
  const now = Date.now();
  let bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.startedAt >= 60_000) {
    rateBuckets.set(ip, { startedAt: now, count: 1 });
    bucket = rateBuckets.get(ip)!;
  } else {
    bucket.count += 1;
  }
  if (rateBuckets.size > 2000) {
    for (const [key, value] of rateBuckets) {
      if (now - value.startedAt >= 60_000) rateBuckets.delete(key);
    }
  }
  return bucket.count > 20;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method === "GET") {
    return reply({ ok: true, service: "Little Red's Big Cookbook AI", aiConfigured: Boolean(Deno.env.get("GEMINI_API_KEY")), liveSearchAvailable: false, model: "gemini-3.5-flash-lite" });
  }
  if (req.method !== "POST") return reply({ error: "Use POST for this endpoint." }, 405);
  if (rateLimitExceeded(req)) return reply({ error: "Too many requests from this connection. Please wait a minute and try again." }, 429);

  try {
    const body = await req.json().catch(() => ({}));
    const route = cleanText(body?.route, 80);
    const payload = body?.payload || {};

    if (route === "/api/ask") {
      const incomingMessages = Array.isArray(payload.messages) ? payload.messages : [];
      const systemMessage = incomingMessages.find((message: any) =>
        message && message.role === "system" && typeof message.content === "string"
      );
      const messages = makeContents(incomingMessages);
      if (!messages.length) return reply({ error: "Please enter a message first." }, 400);
      const system = cleanText(systemMessage?.content, 12000) ||
        "You are Red’s AI Helper inside Little Red’s Big Cookbook. Be accurate, warm, practical and concise. For cooking, use metric measurements by default, give realistic timings and safe food handling guidance. Do not invent facts or sources. Distinguish verified facts from uncertainty.";
      const result = await gemini(messages, { system, webSearch: false });
      return reply({ answer: result.answer, sources: result.sources, mode: payload.webSearch ? "gemini-live-search" : "gemini" });
    }

    if (route === "/api/search") {
      // Gemini 3.x Google Search grounding is unavailable on the free API tier.
      // Do not make a paid search request or pretend live results were retrieved.
      return reply({
        error: "Live web search is not enabled in this free-only build. Google Search grounding for Gemini 3.x requires a billing-enabled tier, so no paid search request was made."
      }, 503);
    }

    if (route === "/api/ask-image") {
      const image = cleanText(payload.image, 9500000);
      const mimeType = cleanText(payload.mimeType, 50);
      const question = cleanText(payload.question, 1200) || "Describe this image accurately.";
      if (!image || !/^image\/(jpeg|png|webp)$/i.test(mimeType)) {
        return reply({ error: "Choose a JPEG, PNG or WebP photo to analyse." }, 400);
      }
      const result = await gemini([{
        role: "user",
        parts: [
          { text: question },
          { inlineData: { mimeType, data: image } },
        ],
      }], { system: "Analyse the supplied image carefully. Describe only what is visible; state uncertainty where appropriate." });
      return reply({ answer: result.answer, sources: [], mode: "gemini-image-analysis" });
    }

    if (route === "/api/generate-image") {
      const prompt = cleanText(payload.prompt, 1000).trim();
      if (!prompt) return reply({ error: "Describe the image you want to create." }, 400);
      const imageUrl = "https://image.pollinations.ai/prompt/" + encodeURIComponent(prompt) +
        "?width=1024&height=1024&model=flux&nologo=true&safe=true";
      return reply({ imageUrl, mimeType: "image/jpeg", mode: "pollinations-image" });
    }

    return reply({ error: "Unknown AI route: " + route }, 404);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The AI service is temporarily unavailable.";
    console.error("cookbook-ai:", message);
    const upstreamStatus = Number(message.split("Gemini returned HTTP ")[1]?.slice(0, 3) || 0);
    // Preserve quota/rate-limit status so the browser can cool down and use a free fallback.
    return reply({ error: message }, upstreamStatus === 429 ? 429 : 502);
  }
});
