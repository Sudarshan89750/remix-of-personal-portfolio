# Design

## Theme

Light, warm, gallery-grade: a fine-print catalogue on cream paper. The physical scene: a working photographer's contact sheets and print proofs laid out on a warm ivory desk under soft daylight, one small brass seal at the corner of the page. This scene forces light, and it forces full-color photography: the work is the luxury.

## Color

OKLCH, cream + espresso + one committed accent (brass). Ink scale is inverted by convention so component classes read as spatial: ink-950 = the cream PAGE surface, ink-50 = darkest espresso TEXT.

- Page / paper: ink-950 = oklch(0.975 0.008 78) warm ivory; ink-900 = slightly deeper cream, panels
- Hairline / borders: espresso at 15 to 25% alpha over cream
- Text: ink-50 espresso headings, ink-100 body, ink-400/500 muted tea, ink-600 faint
- Accent brass: ember-400 = oklch(0.79 0.12 72); ember-600 deeper for links/labels; text on brass is espresso (ink-50)
- Danger: terracotta, low chroma

## Typography

- Display: Zodiak 400, sentence case, tight tracking. Sentient 500 is the face in the original spec. It is not in the repo, so Zodiak stands in until those files are added. The italic is the accent for a closing phrase, used deliberately.
- Body: Satoshi 400/500, 16px min, line-height 1.6, measure 65ch.
- Metadata: Space Mono 400/700, uppercase, tracking +0.18 to +0.22em, 10 to 12px. Frame indices, plate numbers, exposure notes.
- Never two similar sans; the serif/mono pairing carries the editorial voice.

## Components

- Buttons: sharp corners, uppercase mono 11px tracking +0.22em. Primary = brass fill, espresso text. Secondary = espresso hairline + espresso text.
- Plates (cards): sharp corners, espresso hairline border, deeper-cream paper. No nesting a plate inside a plate.
- Crop marks: four corner ticks on photography frames, brass at 70%, 16px, offset 8px.
- Badges: sharp, mono 10px uppercase, hairline border.
- Photographs: always full color, warm-graded (saturate 1.08). Photography is the product and the luxury; never washed out.
- Aperture mark: the brass seal, a stylised blade ring.

## Layout

- Generous, varied vertical rhythm (96 to 160px between sections). Negative space is the luxury.
- The directory is a contact sheet: full-color plates separated by 1px espresso hairlines, unequal spans, mono frame indices.
- Index rows: hairline-divided columns of steps, mono numerals in brass, serif words, thin note on the right.
- Headlines pull left and sit low; the hero is an editorial feature over full-bleed photography fading up into the paper.

## Motion

- 100/300/500 durations; exits at ~75% of entrances. Ease-out-quint/expo arrivals, none for state change.
- Scroll: single-pass fade + 12px rise reveals, word-scrub serif headlines, one parallax composition per page. No bounce, no elastic, no marquee abuse.

## Accessibility & Inclusion

- WCAG AA on cream: espresso text at 0.33 L, brass reserved for accents with dark text.
- prefers-reduced-motion: reveals collapse to 200ms fades, marquees stop.
- Amber/brass is never the only signal: availability and danger carry text and icon states.