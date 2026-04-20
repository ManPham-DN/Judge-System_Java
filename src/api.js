// ─────────────────────────────────────────────────────────────────────────────
// api.js  –  Wrappers around the Anthropic /v1/messages endpoint
//
// Set your API key in .env:
//   REACT_APP_ANTHROPIC_API_KEY=sk-ant-...
// ─────────────────────────────────────────────────────────────────────────────

export const CLAUDE_MODEL = "claude-sonnet-4-20250514";

const BASE_URL = "https://api.anthropic.com/v1/messages";

function getHeaders() {
  const key = process.env.REACT_APP_ANTHROPIC_API_KEY;
  return {
    "Content-Type": "application/json",
    ...(key ? { "x-api-key": key } : {}),
  };
}

// ── Streaming call ────────────────────────────────────────────────────────────
export async function callClaude(messages, systemPrompt, onStream) {
  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 4000,
      system: systemPrompt,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API ${response.status}: ${err}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let full = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    for (const line of chunk.split("\n")) {
      if (line.startsWith("data: ")) {
        try {
          const d = JSON.parse(line.slice(6));
          if (d.type === "content_block_delta" && d.delta?.text) {
            full += d.delta.text;
            onStream?.(full);
          }
        } catch {
          // ignore malformed SSE lines
        }
      }
    }
  }

  return full;
}

// ── Non-streaming call (used for image input) ─────────────────────────────────
export async function callClaudeWithImage(base64, mimeType, textPrompt, systemPrompt) {
  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 3000,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mimeType, data: base64 },
            },
            { type: "text", text: textPrompt },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API ${response.status}: ${err}`);
  }

  const data = await response.json();
  return data.content?.map((c) => c.text || "").join("") || "";
}

// ── Utility ───────────────────────────────────────────────────────────────────
export function parseJSON(raw) {
  try {
    const clean = raw.replace(/```json\n?|```\n?/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return null;
  }
}
