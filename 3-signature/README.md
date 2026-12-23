# Curated Lumiere — Lumiere Signature Demo

A cinematic, responsive, single-page personalized digital experience built with React, TypeScript, Vite, Framer Motion, Lucide React and custom CSS. The visual scenes use CSS perspective, SVG paths, layered gradients and lightweight motion, with no WebGL dependency.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
npm run preview
```

## Personalize the experience

All customer-specific content and sample media are centralized in **`src/config/experience.ts`**. Update the recipient/sender, occasion, timeline, ten gallery photographs, letter, tulip names and colours, celebration messages, final reveal and brand copy there. The page components read from this object rather than duplicating recipient-specific content.

Before publishing a real customer site:

1. Replace `orderUrl` with the Curated Lumiere enquiry / checkout URL.
2. Optionally set `musicUrl` to a hosted audio file. Music is muted until the visitor explicitly presses the music control.
3. Replace the ten sample Unsplash images in `gallery` with the customer's approved photographs. The gallery is intentionally limited to ten frames and does not auto-scroll.
4. Edit the timeline dates and story copy so they match the real couple and occasion. The timeline is text-led and deliberately contains no photographs.
5. Update `tulipFlowers` to change the five selectable flowers, labels and colours.

The order CTA remains interactive when `orderUrl` is still the starter value: it shows a setup message instead of sending visitors to a fake destination. The music control similarly explains how to enable the soundtrack if no `musicUrl` is configured.

## Experience details

- The opening is an interactive “Unravel me” scene: a knitted blanket reveals a stylized sea and sandy shore strip by strip as the visitor pulls a loose thread. The strand whips into the recipient’s cursive name before the hero copy settles in.
- The story chapter is a text-only timeline with a curved SVG path and a glowing marker that follows scroll progress.
- The scrapbook gallery contains ten fixed photographs. Lightbox navigation stops at the first and last frame rather than looping.
- The letter unfolds from its top edge before the body copy is revealed.
- The tulip garden is a true chapter gate: all five flowers must be collected before the next section can be reached by scrolling, the navigation menu or the Continue button. The bouquet is tied together by the thread when complete.
- The gift is untied by dragging its loose golden thread. Its hand-illustrated lid wobbles and lifts before warm light, hearts, balloons and confetti rise out.
- The celebration uses launchable fireworks: each rocket rises with a trail, flashes, then bursts into varied sparks that spread, fall and twinkle out.
- In the final question, only Always triggers the reveal. No dodges the pointer on desktop and changes position on touch.
- Reduced-motion preferences are supported and the decorative cursor is disabled on touch devices.

## Deploy

The production output is generated in `dist/`. Deploy that directory to any static host that supports Vite builds, such as Vercel, Netlify or Cloudflare Pages. Use `npm run build` as the build command and `dist` as the output directory.

## Validation note

The source was checked with TypeScript/JSX syntax transpilation, a stylesheet parser, and static checks for the main interaction paths. A full Vite production build and in-browser mouse/touch test could not be run in the preparation environment because npm registry access failed with a DNS resolution error, so the project's dependencies were not available here. After extracting this ZIP, run `npm install`, `npm run build`, and `npm run dev` locally before deployment. Test the thread pulls and tulip gate on both a touch device and a desktop pointer.
