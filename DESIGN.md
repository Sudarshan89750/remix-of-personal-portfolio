# Design

ASDS + Impeccable. Landing matches CreatoHire composition. Product board matches the index.html dashboard shell. One mint/teal system across every route. No fabricated metrics, testimonials, or partner logos.

## Theme

Cool paper stage + forest green accent. India’s creator hiring board: briefs, proposals, one yes.

Physical scene: documentary craft photography (set, edit bay, desk) with mint soft fills and deep teal brand blocks — never coral/cream leftovers.

## Color (single source)

Defined in `app/globals.css` `@theme` and reused by landing (`creatohire-landing.css`) and dashboard (`dashboard-shell.css`):

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#f5f6f3` | Page surfaces |
| `--color-paper2` | `#eef1ee` | Soft panels |
| `--color-paper-bright` | `#fbfcfa` | Cards / elevated |
| `--color-ink` | `#151815` | Body text |
| `--color-soft` | `#7c837d` | Muted copy |
| `--color-line` | `#e3e7e1` | Borders |
| `--color-coral` | `#174e43` | Brand green (legacy name) |
| `--color-coral-deep` | `#0b5552` | Hover / deep teal |
| `--color-mint` | `#dcefe7` | Soft fills |
| `--color-bg-dark` | `#0c3937` | Dark bands |

Outer chrome behind `.page-container`: `#e8eae7`.

## Typography

- Body / UI / section heads: **DM Sans** (`--font-dm-sans`)
- Editorial / serif accents: **Playfair Display** (`--font-playfair`)
- Loaded once in `app/layout.tsx`

## Geometry

- Controls: **10px**
- Panels: **14px**
- Sheets / page frame: **18–22px**
- Brand mark: **34×34**, **11px** radius, green tile with “P”

## Honesty rules (ASDS)

- Sample briefs, budgets, cities, skills — not conversion KPIs
- Trust strip = markets and skills PhotoGigs actually serves
- No fake avatars claiming named customers unless real
