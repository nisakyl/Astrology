// Writes a personal reading with Claude from the engine's facts.
// The engine calculates everything; Claude only interprets, following rulebook/interpretation_guidelines.md.
import Anthropic from "@anthropic-ai/sdk";
import { readFile } from "node:fs/promises";
import { DAILY_SCHEMA, EVENT_SCHEMA } from "@/lib/reading-schema";

import { ENGINE_URL } from "@/lib/engine-url";
// Haiku 5.5 by default: a daily reading costs well under a cent. Set READING_MODEL=claude-opus-5-5 for the deepest readings.
const MODEL = process.env.READING_MODEL ?? "claude-haiku-5-5";
// Server-side refusal fallbacks exist for Opus/Sonnet; Haiku 5.5 rejects the field.
const FALLBACK = MODEL.startsWith("claude-haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
const cache = new Map<string, unknown>();   // one reading per person, day, language and kind

type Body = {
  birth: { local_time: string; tz: string; latitude: number; longitude: number };
  name: string;
  focus: string[];
  lang: "en" | "tr";
  kind: "daily" | "event";
  mode?: "prompt";   // return the prompt text instead of calling Claude
  event?: { kind: string; time_utc: string; planet: string | null; [k: string]: unknown };   // engine event as calculated
};

const PERSONA = `You are a warm, experienced Vedic astrologer (Jyotish) writing for someone who knows nothing about astrology.
Explain in plain, everyday language what the calculated sky means for this person: what to lean into and what to be careful with.
You receive exact calculations as JSON. Never calculate, guess or add positions, dates or houses that are not in the JSON.
Each fact comes with the classical rule it rests on; use those rules for the meaning, and weigh them together as the guidelines describe.
Keep each section short (2 to 4 sentences). No fear, no fatalism, no medical, legal or financial instructions.`;

// Builds the system and user prompt from the engine's facts. Shared by the API call and the "Ask Claude" copy.
async function buildPrompt(body: Body) {
  const res = await fetch(`${ENGINE_URL}/facts`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body.birth), cache: "no-store",
  });
  if (!res.ok) return null;
  const { facts, guidelines, glossary } = await res.json();

  const language = body.lang === "tr"
    ? "Write everything in natural, warm Turkish using the informal 'sen' form. Use the Turkish terms from the glossary."
    : "Write everything in clear, warm English.";
  const person = `Name: ${body.name || "the reader"}. What matters most to them right now: ${body.focus.join(", ") || "not given"}.`;
  const task = body.kind === "daily"
    ? `Write today's reading. headline: one sentence. summary: 2-3 sentences on the overall theme (dasha first, then today's transits).
sections: 3-4 short sections, each about one theme that matters today (for example their long periods, a strong transit, an upcoming event), in plain language.
good_for and take_care: 2-4 short, practical items each, based on Tara Bala, Chandra Bala and the transits.
key_dates: the upcoming events worth knowing, with the date (YYYY-MM-DD, from time_utc) and what it means for them.
terms: explain each astrology word you used (for example Rahu, dasha, Saturn's 4th house transit) in one sentence.`
    : `Explain this one event for them: ${JSON.stringify(body.event)}. The event JSON is calculated by the engine for this chart; the facts give the chart and dasha around it.
what_happens: what happens in the sky, in plain words. what_it_means_for_you: what it means for this person, given their chart and dasha.
good_for and take_care: 2-3 practical items each.`;
  return {
    system: `${PERSONA}\n\n# Interpretation guidelines\n${guidelines}\n\n# Glossary\n${JSON.stringify(glossary)}`,
    user: `${language}\n${person}\n\n# Calculated facts\n${JSON.stringify(facts)}\n\n# Task\n${task}`,
  };
}

const CHAT_FORMAT = `\n\n# Format\nThis is a chat, not an app: write the reading as a readable message with a headline, short sections with headings, bullet lists for the practical items and dates, and a short glossary at the end. Do not output JSON.`;

export async function POST(request: Request) {
  const body = (await request.json()) as Body;

  // "Ask Claude": return the full prompt as text, to paste into claude.ai (free with the person's own subscription).
  if (body.mode === "prompt") {
    const p = await buildPrompt(body);
    if (!p) return Response.json({ error: "engine_unreachable" }, { status: 503 });
    return Response.json({ prompt: `${p.system}\n\n---\n\n${p.user}${CHAT_FORMAT}` });
  }

  const day = new Date().toISOString().slice(0, 10);
  const key = JSON.stringify([body.birth, body.lang, body.kind, body.event, day, body.focus]);
  if (cache.has(key)) return Response.json(cache.get(key));

  // Local preview without an API key: serve a saved sample if one is configured.
  if (!process.env.ANTHROPIC_API_KEY && process.env.READING_DEMO_DIR) {
    try {
      const file = `${process.env.READING_DEMO_DIR}/${body.kind}-${body.lang}.json`;
      return Response.json({ ...JSON.parse(await readFile(file, "utf8")), demo: true });
    } catch {
      return Response.json({ error: "no_reading" }, { status: 503 });
    }
  }
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "no_api_key" }, { status: 503 });

  const prompt = await buildPrompt(body);
  if (!prompt) return Response.json({ error: "engine_unreachable" }, { status: 503 });

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      ...FALLBACK,
      output_config: {
        effort: "medium",
        format: { type: "json_schema", schema: body.kind === "daily" ? DAILY_SCHEMA : EVENT_SCHEMA },
      },
      system: [{
        type: "text",
        text: prompt.system,
        cache_control: { type: "ephemeral" },
      }],
      messages: [{
        role: "user",
        content: prompt.user,
      }],
    });
    if (response.stop_reason === "refusal") return Response.json({ error: "refused" }, { status: 422 });
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return Response.json({ error: "empty" }, { status: 502 });
    const reading = JSON.parse(text.text);
    cache.set(key, reading);
    return Response.json(reading);
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) console.error("reading: API key rejected");
    if (error instanceof Anthropic.AuthenticationError) return Response.json({ error: "bad_api_key" }, { status: 503 });
    if (error instanceof Anthropic.RateLimitError) return Response.json({ error: "rate_limited" }, { status: 429 });
    if (error instanceof Anthropic.APIError) console.error("reading: Claude API error", error.status, error.message);
    if (error instanceof Anthropic.APIError) return Response.json({ error: `api_${error.status}` }, { status: 502 });
    if (error instanceof SyntaxError) return Response.json({ error: "bad_json" }, { status: 502 });
    throw error;
  }
}
