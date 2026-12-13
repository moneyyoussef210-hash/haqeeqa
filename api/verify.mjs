// Vercel serverless function: POST /api/verify
// Keep ANTHROPIC_API_KEY in Vercel Environment Variables. Never expose it in browser code.

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";
const MAX_TEXT_LENGTH = 12000;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export default async function handler(request) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed. Use POST." }, 405);
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return json({ error: "Server configuration error: ANTHROPIC_API_KEY is missing." }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }

  const claim = typeof body?.claim === "string" ? body.claim.trim() : "";
  if (!claim) return json({ error: "Please enter a claim to verify." }, 400);
  if (claim.length > MAX_TEXT_LENGTH) {
    return json({ error: `Claim is too long. Maximum ${MAX_TEXT_LENGTH} characters.` }, 413);
  }

  const prompt = `You are HAQEEQA, an evidence-conscious claim-analysis assistant.
Analyze the claim below carefully. Do not pretend to have browsed the internet or verified sources you have not actually accessed.
If evidence or sources are not provided, say that the claim cannot be conclusively verified from the information available.
Distinguish facts, uncertainty, and inference. Do not invent citations, URLs, quotations, dates, or statistics.
Return a useful assessment with:
1. Preliminary verdict: Supported / Contradicted / Misleading or Missing Context / Unverified.
2. Short explanation.
3. What evidence would be needed to verify it.
4. Any caveats.
5. A confidence level (Low / Medium / High), explaining why.
Make clear that this is an AI-assisted preliminary assessment, not a substitute for independent verification.

CLAIM:
${claim}`;

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data?.error?.message || `Anthropic API returned HTTP ${upstream.status}.`;
      return json({ error: message }, upstream.status === 429 ? 429 : 502);
    }

    const result = Array.isArray(data?.content)
      ? data.content.filter((part) => part.type === "text").map((part) => part.text).join("\n")
      : "";

    if (!result) return json({ error: "The AI returned an empty response. Please try again." }, 502);

    return json({
      ok: true,
      model: data.model || MODEL,
      result,
      disclaimer: "AI-assisted preliminary assessment. Verify important claims against reliable primary sources.",
    });
  } catch (error) {
    return json({ error: "Could not reach the verification service. Please try again later." }, 502);
  }
}
