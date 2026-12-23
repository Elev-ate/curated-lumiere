type Tier = 'Basic' | 'Personal' | 'Signature';
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'Gemini is not configured. Add GEMINI_API_KEY to the Vercel environment variables.' });
  const { tier, clientText, audioBase64, mimeType } = req.body ?? {};
  if (!['Basic', 'Personal', 'Signature'].includes(tier)) return res.status(400).json({ error: 'Choose a valid tier.' });
  if (typeof clientText !== 'string' || (!clientText.trim() && !audioBase64)) return res.status(400).json({ error: 'Provide client text or an audio file.' });
  if (clientText.length > 30000) return res.status(400).json({ error: 'Client text is too long. Please shorten it.' });
  const parts: any[] = [{ text: `You are the internal prompt-writing assistant for Curated Lumière. The operator has manually selected the package: LUMIÈRE ${tier.toUpperCase()}. You MUST use this exact tier. Never recommend, change, or auto-select another tier.

PACKAGE CAPABILITIES:
- BASIC: use the existing Basic template. Personalise recipient/sender names, occasion-specific copy and predefined theme. Keep to the existing template's available sections, typography and animations. Do not invent extra package features.
- PERSONAL: use the existing Personal template. Includes Basic-level personalisation plus up to 5 photos, personalised messages, gallery/timeline, predefined theme choice, optional background music and available interactive animations.
- SIGNATURE: use the existing Signature template. Includes Personal-level capabilities plus up to 10 photos, personalised story, multiple interactive sections, surprise reveal, opening animation, memory journey/timeline and custom colour/typography combination. Use reusable existing components; do not propose unlimited bespoke development.

TASK:
Understand the raw client material below. Produce a complete implementation prompt addressed to a coding assistant who has access to the Curated Lumière repository. Tell it to inspect the selected tier's existing source before editing, preserve the package's existing structure and limits, use supplied assets and exact client wording where appropriate, avoid inventing facts, and test the result. Specify concrete content, section order, visual direction, interactions, media requirements and responsive behaviour only where supported by the client input. Identify missing essentials as clearly labelled questions/placeholders instead of fabricating them. Do not add features outside the selected tier. If the request appears to exceed the selected tier, flag the mismatch and ask the operator to resolve it; do not silently upgrade the tier.

Output only the ready-to-copy development prompt. Do not include analysis or a separate tier recommendation.

SELECTED TIER: LUMIÈRE ${tier.toUpperCase()}

CLIENT TEXT:
${clientText || '(No written message supplied; interpret the attached audio.)'}` }];
  if (audioBase64) {
    if (typeof audioBase64 !== 'string' || audioBase64.length > 4_200_000 || typeof mimeType !== 'string' || !mimeType.startsWith('audio/')) return res.status(400).json({ error: 'Invalid or oversized audio input.' });
    parts.push({ inline_data: { mime_type: mimeType, data: audioBase64 } });
  }
  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { temperature: 0.45, maxOutputTokens: 8192 } }),
    });
    const rawResult = await response.text();
    let result: any;
    try {
      result = JSON.parse(rawResult);
    } catch {
      return res.status(502).json({ error: `Gemini returned a non-JSON response (HTTP ${response.status}). ${rawResult.trim().slice(0, 200) || 'No response body was provided.'}` });
    }
    if (!response.ok) return res.status(502).json({ error: result?.error?.message || `Gemini request failed (HTTP ${response.status}).` });
    const prompt = result?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('').trim();
    if (!prompt) return res.status(502).json({ error: 'Gemini returned an empty prompt.' });
    return res.status(200).json({ prompt });
  } catch {
    return res.status(502).json({ error: 'Could not reach Gemini. Please try again.' });
  }
}