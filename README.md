# Abinav B (Trace) — portfolio

Single-page portfolio for **Abinav B (Trace)**, independent video editor and creative artist from Kerala, India.

A no-build static port of the **brutalist void** template: animated silk background, Playfair Display headings, monospace labels, custom cursor, and scroll reveals that run on one animation loop. No Node, no bundler, no dependencies — open `index.html` in a browser or drop the folder on any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All markup and copy, plus an inline SVG icon sprite |
| `styles.css` | Design tokens, layout, components, motion, responsive rules |
| `script.js` | Scroll cinematics (one rAF loop), reveals, word masks, counters, silk parallax, progress, header state, mobile nav, cursor |

## Page structure

1. **Hero** — availability line, italic *Trace* wordmark, lede, the two calls to action, and the abstract silk artwork with its `01 / 03 · THE EDIT` frame labels.
2. **01 / A little about me** — "Good stories stay with you.", the short version, the **TRACEZER** GitHub link, and the 10+ / 6+ / 3+ stats.
3. **02 / The way I work** — three full-width discipline rows (editing & cuts, motion & visual rhythm, color grading & finishing) that reveal an arrow on hover.
4. **03 / Tools of the trade** — six tool cards with monograms.
5. **Contact + footer** — "Let's make it move.", the email panel, and the copyright / Instagram line.

## Motion

Everything scripted runs from a single `requestAnimationFrame` loop in `script.js`, so there's one place to tune or remove it.

| Effect | Where it lives | How to tune |
| --- | --- | --- |
| Silk parallax — the glows drift with the pointer and the scroll, the ribbons drift further | `.silk-field`, `.silk-ribbons` | the lerp factors (`0.075`) and drift rates (`-0.045`, `-0.022`) in `initCinematics` |
| Blocks fading in — a section fades and rises 24px as it enters the viewport | `data-reveal`, plus `data-reveal-delay` for stagger (80ms per step) | the `800ms` transition in `styles.css` |
| Masked word reveals — a heading's words rise out of an overflow-hidden mask, one after another | `data-split` headings + `.word` / `.word__inner` | `55` ms per word in `splitWords()`, `950` ms rise in `styles.css` |
| Stat counters — 10+ / 6+ / 3+ count up once when they come into view | `data-count` on each number | `DURATION` in `countUp()` |
| Scroll progress bar — cream line across the top of the viewport | `.scroll-progress` | height and colour in `styles.css` |
| Custom cursor — dot with a trailing ring that swells over links | `.cursor` block in `index.html` | the follow speeds (`0.32`, `0.16`) in `initCinematics` |
| Hover states — nav links, buttons, tool cards, discipline rows | `:hover` rules in `styles.css` | — |

The silk glows and the hero artwork also animate on their own CSS keyframes, independent of scrolling.

Notes:

- A split heading animates word by word, so `[data-reveal][data-split]` deliberately skips the block-level fade — the words carry the reveal on their own.
- The word masks are padded past the text box (`0.18em` vertically, `0.14em` sideways, cancelled out with negative margins so the layout is untouched) because italic glyphs paint outside their own advance width — a tight mask shaves the right edge off letters like the "e" in *Trace*.
- The hero deliberately does **not** fade or scale as you scroll; it scrolls away like normal content. The section dividers are plain static borders, and there is no tilt or skew on the page.
- There's a safety net on the reveal observer: content sitting in the last sliver of the page (the footer line) is released when the scroll reaches the bottom, otherwise the shrunk observation area would never touch it.
- Under `prefers-reduced-motion: reduce` the words are never split, reveals are shown in place, and the pointer drift and cursor are skipped.

## Editing the content

All copy lives in `index.html` as plain text — search for the sentence you want to change.

- **Colors and type** — every value is a custom property at the top of `styles.css` (`--cream`, `--bg`, `--font-serif`, …). The accent cream is `#e4d6bc`; the hero wordmark is `--hero-ink`.
- **Line breaks in headings** — `<br class="br-sm">` breaks the line from 640px up, and is hidden below that so headings wrap naturally on phones.
- **Motion hooks** — `data-reveal` makes a block fade and rise in on scroll (`data-reveal-delay="1"` and up adds an 80ms-per-step stagger), `data-split` makes a heading reveal word by word, and `data-count` makes a number count up. See **Motion** above.
- **Silk glows and hero artwork** animate on their own durations in `styles.css`, independent of the scroll.
- **Tool cards / discipline rows** — copy a block in `index.html`; the grids and hover states need no changes.

## Notes on the port

- The original template is a Next.js app (framer-motion, Lenis, Tailwind, shadcn/ui). Everything visible was reimplemented in plain HTML/CSS/JS, so it runs without a toolchain.
- Lenis smooth scrolling was intentionally dropped in favour of native `scroll-behavior: smooth` — same feel for anchor links, no hijacked wheel events, and it keeps native scrolling, keyboard paging, and accessibility intact.
- Three fixes over the template source: the hero no longer spans the full viewport (its content was flush to the screen edge while the nav had gutters, so they didn't line up); `display: block` on a `<br>` doesn't actually break a line, so headings now break as designed; and the cursor no longer renders a 60px white disc at rest (the template scaled the idle dot by 5).
- Pointer-driven motion is disabled under `prefers-reduced-motion: reduce`, and the cursor is limited to `pointer: fine` devices.
- Fonts (Playfair Display, Geist Mono) load from Google Fonts and fall back to Georgia and monospace when offline.
- The custom cursor is additive — the native cursor stays visible. To remove it, delete the `.cursor` block in `index.html`.
