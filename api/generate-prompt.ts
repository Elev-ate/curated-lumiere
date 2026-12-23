type Tier = 'Basic' | 'Personal' | 'Signature';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return res.status(500).json({ error: 'Gemini is not configured. Add GEMINI_API_KEY to the Vercel environment variables.' });
  }

  const { tier, clientText, audioBase64, mimeType } = req.body ?? {};
  if (!['Basic', 'Personal', 'Signature'].includes(tier)) return res.status(400).json({ error: 'Choose a valid tier.' });
  if (typeof clientText !== 'string' || (!clientText.trim() && !audioBase64)) return res.status(400).json({ error: 'Provide client text or an audio file.' });
  if (clientText.length > 30000) return res.status(400).json({ error: 'Client text is too long. Please shorten it.' });

  const instruction = `You are Curated Lumière's internal production-brief generator. The operator has already selected LUMIÈRE ${tier.toUpperCase()}. Your job is to convert the customer's raw message and/or voice note into a precise, implementation-ready prompt for a coding assistant working in the Curated Lumière repository.

NON-NEGOTIABLE TIER RULE:
Use exactly the operator-selected tier. Never auto-select, upgrade, downgrade, or recommend a different tier.

PACKAGE CAPABILITIES:
- BASIC: existing Basic template; recipient/sender names, occasion-specific copy, predefined theme, and only the sections, typography and animations already supported by that template.
- PERSONAL: existing Personal template; Basic personalisation plus up to 5 photos, personalised messages, gallery/timeline, selection from predefined themes, optional background music and available interactive animations.
- SIGNATURE: existing Signature template; Personal capabilities plus up to 10 photos, personalised story, multiple interactive sections, surprise reveal, opening animation, memory journey/timeline, and a custom colour/typography combination. Use the existing reusable architecture; this is not unlimited bespoke development.

FACT EXTRACTION AND ACCURACY RULES:
1. Treat the customer's text and audio as the sole source of personal facts. Do not invent names, pronouns, relationships, dates, ages, durations, shared memories, locations, promises, quotes, song titles, or personal history.
2. Preserve every supplied name exactly and identify roles only when the customer makes them clear. If roles are ambiguous, mark them for operator confirmation.
3. Preserve all operational details explicitly: occasion date, birthday/event date, delivery deadline, budget, requested photo count, media availability, theme, recipient/sender, and any must-have wording. Do not drop dates or budget just because they do not affect visual design.
4. Keep event date and delivery deadline distinct. Do not infer a year for a date such as January 15 unless the customer supplied it. If a deadline appears earlier than the event date, retain both and flag the schedule for operator review rather than changing either.
5. Distinguish facts from preferences. For example, “preferably a romantic song” is a music preference, not a supplied track or permission to choose copyrighted music.
6. Do not turn vague requests into fabricated specifics. Convert missing implementation inputs into concise, clearly labelled operator questions/placeholders.
7. If audio is unclear, identify the uncertain detail and ask for confirmation. Never guess a name, date, or important personal fact from uncertain speech.
8. Preserve the customer's emotional intent and distinctive phrases where useful, but rewrite them into clear technical instructions. Do not flatten a personal request into generic greeting-site copy.

TIER LIMIT AND MISMATCH HANDLING:
- Compare requested quantities/features against the selected tier.
- If the customer asks for more than the tier permits, state the exact mismatch in a prominent “TIER MISMATCH — OPERATOR ACTION REQUIRED” notice before the development prompt.
- Do not silently truncate, discard, substitute, or assume which assets should be excluded. For example, if 15 photos are offered for a 10-photo tier, ask the operator to select the final 10 or resolve the package scope.
- Still produce the usable parts of the prompt, but clearly mark the unresolved mismatch and prevent implementation of the over-limit request until the operator resolves it.
- Do not flag an item as a mismatch when the customer merely says “around” a number that is within the tier limit. Flag only when the stated/requested amount exceeds the limit or is materially unclear.

IMPLEMENTATION PROMPT REQUIREMENTS:
The ready-to-copy prompt must:
- Tell the coding assistant to inspect the selected tier's existing source before editing. Do not assume filenames, components, framework details, or repository structure without inspection.
- Preserve existing routing, package boundaries, architecture, reusable components, and unrelated tier pages.
- Translate the customer's request into a practical section order, content direction, visual system, interactions, and media requirements only where supported by the input and selected tier.
- Include exact supplied event date and delivery deadline, and make clear which is which. Do not invent a year.
- Specify photo limits and unresolved photo-selection decisions explicitly.
- Include asset placeholders/questions for missing photos, audio files/URLs, names, message text, or memories as needed.
- Treat background music as optional unless explicitly required; do not invent a track or embed an unlicensed song. Ask for a customer-provided/licensed audio asset when necessary.
- Keep the site responsive and accessible, including touch-friendly interactions, readable contrast, keyboard-operable controls, and reduced-motion respect where relevant.
- Require verification of the changed page, mobile layout, supplied assets, interactions, and existing tier routes. Distinguish checks actually run from checks still pending. Never claim tests or deployment succeeded unless performed.
- Avoid adding checkout, CRM, databases, authentication, admin panels, or unrelated features.

OUTPUT FORMAT:
A. If there is a tier mismatch, begin with a short, explicit “TIER MISMATCH — OPERATOR ACTION REQUIRED” notice. State the requested amount/feature, the selected tier limit, and the exact decision needed. If there is no mismatch, omit this section entirely.
B. Then output “READY-TO-COPY DEVELOPMENT PROMPT” containing one complete prompt in Markdown. It should be specific and actionable, not padded with generic advice.
C. Within the prompt, use concise headings such as project brief, confirmed customer details, tier constraints, experience/section order, visual direction, interactions and assets, unresolved questions, and implementation/testing.
D. Separate confirmed facts from unresolved questions. Never present an assumption as a confirmed customer detail.
E. Output no separate analysis, package recommendation, greeting, or closing commentary.

OPERATOR-SELECTED TIER: LUMIÈRE ${tier.toUpperCase()}

CUSTOMER MATERIAL:
${clientText || '(No written message supplied; interpret the attached audio and mark uncertain details for confirmation.)'}`;

  if (audioBase64 && (typeof audioBase64 !== 'string' || audioBase64.length > 4_200_000 || typeof mimeType !== 'string' || !mimeType.startsWith('audio/'))) {
    return res.status(400).json({ error: 'Invalid or oversized audio input.' });
  }

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const input: any[] = [{ type: 'text', text: instruction }];

    if (audioBase64) {
      input.push({ type: 'audio', data: audioBase64, mime_type: mimeType });
    }

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify({ model, input, store: false }),
    });

    const rawResult = await response.text();
    let result: any;
    try {
      result = JSON.parse(rawResult);
    } catch {
      return res.status(502).json({
        error: `Gemini returned a non-JSON response (HTTP ${response.status}). ${rawResult.trim().slice(0, 200) || 'No response body was provided.'}`,
      });
    }

    if (!response.ok) {
      return res.status(502).json({ error: result?.error?.message || `Gemini request failed (HTTP ${response.status}).` });
    }

    const prompt = result?.steps
      ?.filter((step: any) => step.type === 'model_output')
      ?.flatMap((step: any) => step.content || [])
      ?.filter((item: any) => item.type === 'text')
      ?.map((item: any) => item.text || '')
      ?.join('')
      ?.trim();

    if (!prompt) return res.status(502).json({ error: 'Gemini returned an empty prompt.' });
    return res.status(200).json({ prompt });
  } catch {
    return res.status(502).json({ error: 'Could not reach Gemini. Please try again.' });
  }
}
