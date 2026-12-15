---
name: brandhive-brand-os
description: Single source of truth for Brandhive's visual design system, verbal identity, Trade House positioning guardrails, email signatures, and design tokens. Load before generating any Brandhive UI, marketing copy, commercial email, deck, or document.
---

# Brandhive Brand OS (v2.0)

**Mantra:** *Easy to love, impossible to misuse.*
**Coherence Principle:** Consistent does not mean identical. Brandhive behaves like jazz—coherent across every market moment, never a rigid monolith.

## 1. Non-Negotiable External Positioning (Trade House Charter)
- Externally (`brandhivegroup.com`, proposals, buyer/supplier/OEM outreach, decks, social), Brandhive is strictly a **Southern African Commercial Trade House / Principal Supply Group**.
- **Anchor:** South Africa (`ZA`) — CIPC `2023/600087/07` · CSD `MAAA1734887`.
- **SADC Horizon:** Namibia (`NA`), Botswana (`BW`), Zambia (`ZM`), Mozambique (`MZ`).
- **Global OEM Corridors:** South Africa, Germany / Europe, India, China.
- **Banned Drift Phrases:** Never use `"synergy"`, `"game-changing"`, `"best-in-class"`, `"unlock your full potential"`, `"seamless end-to-end solution"`, or software/platform clichés that contradict our Trade House positioning.

## 2. Design Tokens (`tokens.css` & `brandhive-os.json`)
- **Canvas Anchor:** Warm Editorial Cream `#F2EFE7` (`--brand-bg`)
- **Primary Ink / Dark Cards:** Obsidian Ink `#131313` (`--brand-ink`)
- **Commercial Action / Alert (<= 25% viewport):** Signal Vermilion `#FF5C35` (`--brand-accent`)
- **Data & Ops Accent:** Intelligence Blue `#A9C8FF` (`--brand-primary`)
- **Active Signal Core:** Hive Solar `#FFE66C` (`--brand-solar`)
- **Metadata & Hairlines:** Warm Stone `#77736B` (`--brand-surface`)
- **Typography:** `Inter` (display leading `0.88–0.94`, tight tracking `-0.03em`) + `JetBrains Mono` (uppercase metadata, `0.10em` tracking).
- **Radii:** Cards `30px`, Signature Cards `20px`, Pills `9999px`.
- **Motion:** `cubic-bezier(0.2, 0.85, 0.2, 1)` — calibrated expo deceleration, **zero elastic bounce**.

## 3. Verbal Nuance by Audience
| Audience | Tone | Example |
|---|---|---|
| `investor_partner` | Institutional, evidence-led, calm authority | *"Brandhive reduces cross-border matching friction by 3.4× across 18 active trade corridors."* |
| `active_partner` | Direct, high-signal, zero fluff, action-oriented | *"Verified buyer demand (#BH-804) matched to your Q1 capacity. 72-hour allocation window."* |
| `market_feed` | Sharp, contrarian, data-backed insight | *"Don't guess. Connect. +38% demand velocity detected across Southern African industrial corridors."* |
| `ooh_summit` | 6–8 word poetic thesis, high contrast | *"Intelligence that turns signals into market value."* |

## 4. Autonomy Levels
1. **Strict (Production):** 100% token & layout adherence for sales decks, RFQ templates, partner alerts, and everyday assets.
2. **Jazz (Campaigns & Sub-Brands):** Preserve core palette, type DNA, and POV while improvising compositions and data visualizations.
3. **Sandbox (Exploration):** Intentionally propose bold visual metaphors and experimental optics for human creative review.

## 5. Email Signature Standard
- **Obsidian Pill Badge:** `#131313` rounded-20px card with Canonical Hex-Orbit 01 mark.
- `admin@brandhivegroup.com` → `ADMIN & OPS` pill (`#A9C8FF`).
- `rfq@brandhivegroup.com` → `RFQ DESK` pill (`#FFE66C`, disclosure-safe).
- Operational Gmail signatures omit website URLs by standing card design.

## 6. Basic Design Laws & Feldman's 4-Step Critique
- **Blueprint:** Design is not decoration—it creates **Order**, **Meaning**, and **Behavior** for a horizontally scanning human eye judged in milliseconds.
- **The Bold Rule:** When 390 of 400 words are bold, regular becomes bold. Ration heavy emphasis and cap Signal Vermilion (`#FF5C35`) at ≤25%.
- **Space & Purposefulness:** Proximity (negative space) defines relationships; remove any element that exists without clear purpose.
- **Feldman's 4-Step Critique (use instead of subjective opinion):**
  1. **Describe:** Literally what is visible (zero judgment).
  2. **Analyze:** How it is organized (space, contrast, alignment, proximity, repetition, balance).
  3. **Interpret:** What commercial message it communicates.
  4. **Judge:** Does it deliver its promise and let the user complete their primary goal?

## 7. Typography Discipline & Visual Direction
- **Strict 5-Size System:** Use only `11px` (Mono uppercase label), `14px` (Body), `24px` (Subhead), `40–48px` (Section), and `64–72px` (Hero). Make bold jumps—never timid 1–2px size steps.
- **1–5 Word Titles:** Keep display headlines to 1–5 impactful words; move explanation to the sub-paragraph.
- **Typesetting Craft:** Use smart quotes (`“ ”`), true multiplication (`×`), em-dash (`—`), bullets (`•`), clean rags, and `tabular-nums` for KPIs. Stick strictly to `Inter` + `JetBrains Mono`.
- **Visual Direction:** Predigest content into `Primary → Secondary → Tertiary`. Break predictable F-patterns with lines, selective color-blocking, whitespace-as-magnet, and subject eye-gaze—while preserving left-to-right, top-to-bottom readability.
- **Iterative Exploration:** Never one-shot a key layout—generate 5 distinct variants with the exact same elements and keep the most functional, memorable one.

## 8. The 7 Laws, Optical Grid & Responsive Architecture
- **7 Laws:** Every Brandhive screen must be **Effective** (business goal + usability + aesthetics), **Meaningful** (anchored to Trade House value), **Intentional** (≥2× size jumps), **Sophisticated** (minimal variables), **Natural** (warm editorial cohesion + expo physics), **Memorable**, and **Timeless** (flexible toolkit, not a rigid 150-page cage).
- **Contextual Hierarchy & Optical Balance:** Proportion relative to neighbors + whitespace-as-arrows drives weight. Compose freely first, turn on the grid only to refine power lines, and adjust optically when math looks off-balance.
- **Responsive (`Fold · Hide · Reposition`):** Keep body, labels, and `H2` sizes identical across desktop and mobile (only step down `H1`). **Fold** vertically in the same reading order, **Hide** secondary nav/ornament in mobile drawers, and **Reposition** primary CTAs into full-width, thumb-friendly mobile targets. Fixed max-width for prose; fluid full-width for mobile CTAs and intentional showcase highlights.

## 9. 23 Typography Operations, Golden Canon Grid & Toolkit Governance
- **Max 6 Hierarchies (`H0`–`Label`):** Include `H0` (114px+ ornamental display, used sparingly) alongside `H1`, `H2`, `H3`, `Body`, and `Label/CTA`. Resist inventing extra sizes; repeat each hierarchy ≥3× across a page.
- **23 Typography Operations (Use 1–2 bold ops per layout):** Size (≥2×), Position, Color, Vertical flow, Variant stress, Contrasting pairing, Case contrast, Letter-spacing, Tight/negative line-height, 90° Rotation (follow reading flow), Reflection, Repetition (≥3×), Cuts, Masking, Blending modes, Type as shape/ornament, Type as texture, Overlapping type/imagery, Metadata accents, Type on a path, First-line indent, Word/letter breaks, Interactive motion.
- **Golden Canon + 10px Micro-Grid:** Divide canvas in half vertically/horizontally (repeat) for macro structure + 10px micro-grid for fine paddings; derive new edges at grid crossings; use a 6-column mobile grid (20px margin, 30px gutter).
- **Natural Color Cohesion:** Unify disparate photography with a 20% opacity `soft-light` warm overlay (`#FF5C35` or `#F2EFE7`).
- **Agency Toolkit Process:** Derive layout frames from the Hex-Orbit mark; explore 3–5 directions and distill into 1 cohesive system; present in live motion/prototype; validate with user/A-B testing.
