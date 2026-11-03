# TYPEQUEST DESIGN SYSTEM — CYBER ARCADE TYPIST

> **Archetype:** Cyber Arcade Typist  
> **Source:** Google Stitch UI Specification (`projects/14573204266180521860`)  
> **Core Aesthetics:** High-performance developer telemetry meets dopamine-rich mechanical arcade gaming.

---

## 1. Visual Archetype & Principles

The TYPEQUEST design system transforms typing education into an electric, high-momentum cybernetic realm. It fuses:
1. **Tactile Neomorphic Mechanical Extrusions:** Chunky physical keycap-inspired elements with distinct solid 4px bottom-rim depth, affirmative click springs, and mechanical switch physics.
2. **Futuristic Cyber-Glassmorphism:** Deep obsidian slate void surfaces, crisp 1px subtle glowing rims (`rgba(99, 102, 241, 0.2)`), inner bevel highlights, and vibrant neon accents.
3. **Telemetry & Tabular Data:** High-precision real-time metrics (WPM, Accuracy, Streak Cadence, Synapse Keys) displayed in monospace-aligned lining numbers with zero layout jitter.

---

## 2. Color Palette & Semantic Tokens

### Primary Palette (Dark Theme / Default)
| Token | Hex Value | Role & Usage |
| :--- | :--- | :--- |
| `surface-container-lowest` | `#0A0E18` | Deepest root canvas & backdrop |
| `surface` / `surface-dim` | `#0F131D` | Standard page foundation |
| `surface-container-low` | `#171B26` | Card background level 1 |
| `surface-container` | `#1C1F2A` | Elevated containers & navigation bars |
| `surface-container-high` | `#262A35` | Interactive widgets & hover states |
| `surface-container-highest`| `#313540` | High-contrast control surfaces & dividers |
| `primary` | `#C0C1FF` | High-contrast neon indigo for headlines & text |
| `primary-container` | `#8083FF` | Vivid electric violet-indigo CTA surface |
| `on-primary-container` | `#0D0096` | Deep violet contrast text |
| `primary-bevel` | `#2F2EBE` / `#4338CA` | Solid bottom 3D rim for tactile primary buttons |
| `secondary` | `#4EDEA3` | Cyber mint for 100% accuracy, stars & combo |
| `secondary-container` | `#00A572` | Mint badge fill |
| `secondary-bevel` | `#047857` | Solid bottom 3D rim for tactile success buttons |
| `tertiary` | `#FFB95F` | Solar amber / gold for streaks, chests, XP & ranks |
| `tertiary-container` | `#CA8100` | Gold badge fill |
| `tertiary-bevel` | `#B45309` | Solid bottom 3D rim for tactile gold buttons |
| `error` | `#FFB4AB` | Cherry neon flash for typos and misfires |
| `error-container` | `#93000A` | Deep red error fill |
| `outline` | `#908FA0` | Muted neutral boundary lines |
| `outline-variant` | `#464554` | Subtle container borders (`border-white/10`) |
| `on-surface` | `#DFE2F1` | Primary text |
| `on-surface-variant` | `#C7C4D7` | Secondary / muted telemetry text |

### Light Theme Inversion Tokens
| Dark Token | Light Equivalent | Usage in Light Mode |
| :--- | :--- | :--- |
| `surface-container-lowest` | `#F8FAFC` | Clean light slate canvas |
| `surface` | `#FFFFFF` | Pure white cards and panels |
| `surface-container` | `#F1F5F9` | Elevated light container surfaces |
| `surface-container-high` | `#E2E8F0` | Interactive hover & keycap bases |
| `primary` | `#4F46E5` | Deep electric indigo headline & accents |
| `primary-container` | `#6366F1` | Solid energetic button surface |
| `secondary` | `#059669` | High-contrast emerald green for accuracy |
| `tertiary` | `#D97706` | Deep amber for streaks & badges |
| `on-surface` | `#0F172A` | Crisp dark slate text |
| `on-surface-variant` | `#475569` | Secondary text |

---

## 3. Typography Hierarchy

The system incorporates three Google Fonts for a distinct tri-layer typography:

```html
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
```

1. **`Outfit` (Display & Gamified Headlines):**
   - `display-hero`: 56px / 64px, weight 800, tracking -0.03em (Celebrations, Victory banners)
   - `headline-lg`: 32px / 40px, weight 700, tracking -0.02em (Page titles, Modal headers)
   - `headline-md`: 24px / 32px, weight 700, tracking -0.01em (Card headers, Milestones)
   - `headline-sm`: 20px / 28px, weight 600 (Section headers, Keycap labels)

2. **`Plus Jakarta Sans` (Body & Contextual UI):**
   - `body-lg`: 18px / 28px, weight 500 (Prominent intros, guidance)
   - `body-md`: 15px / 24px, weight 400 (General body, descriptions)
   - `body-sm`: 13px / 20px, weight 400 (Footnotes, secondary hints)
   - `label-ui`: 14px / 18px, weight 600 (Button labels, tab headers)

3. **`Space Grotesk` (Telemetry & Arcade Metrics):**
   - `metric-xl`: 44px / 48px, weight 700, tracking -0.04em, `tabular-nums` (WPM, XP ticker)
   - `metric-md`: 24px / 28px, weight 700, tracking -0.02em, `tabular-nums` (Accuracy %, Streak count)
   - `label-caps`: 11px / 14px, weight 700, tracking 0.08em, uppercase (Overline telemetry tags)

---

## 4. Elevation, Depth & 3D Physics

- **Depth Level 0 (Canvas):** Deep `#0B0F19` backdrop with subtle atmospheric radial glows: `radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15), transparent 70%)`.
- **Depth Level 1 (Panels & Cards):** Background `#161C2E` / `#1C1F2A`, with `border: 1px solid rgba(99, 102, 241, 0.15)` and `backdrop-filter: blur(16px)`.
- **Depth Level 2 (3D Mechanical Tactile Buttons & Keycaps):**
  - Resting state: `box-shadow: 0 4px 0 [bevel-color]`, `transform: translateY(0px)`.
  - Hover state: Brighten surface by 5%, `box-shadow: 0 4px 0 [bevel-color]`.
  - Active / Pressed state: `transform: translateY(3px)`, `box-shadow: 0 1px 0 [bevel-color]`. This physical press animation mimics the actuation depth of a mechanical keyboard switch.
- **Depth Level 3 (Arcade Overdrive Glow):** Multi-layered luminous halos for high-rank achievements (`box-shadow: 0 0 25px rgba(99, 102, 241, 0.35), 0 0 50px rgba(99, 102, 241, 0.15)`).

---

## 5. Core Reusable Component Specifications

### 1. `TactileButton`
- **Variants:**
  - `primary`: Background `#6366F1`, bevel `#2F2EBE`, text white, icon support.
  - `success`: Background `#10B981`, bevel `#047857`, text white (Next Challenge, Claim rewards).
  - `amber`: Background `#F59E0B`, bevel `#B45309`, text `#0F131D` or white (Streak, Chests).
  - `dark`: Background `#1C1F2A`, bevel `#0F131D`, border `border-white/10`, text `#DFE2F1` (Retry, Secondary).
  - `ghost`: Transparent with hover background `#262A35` and subtle border.
- **Keyboard Shortcut Cue:** Embedded pill displaying e.g. `[SPACE]` or `[ENTER]`.

### 2. `RankCrest`
- Holographic tier badge for ranks (S+, S, A, B, C, D) with rotating SVG tech rings, particle flare, and gradient fill.

### 3. `TelemetryCard`
- Compact cyber stats module housing metric value in `Space Grotesk`, sparkline graph or radial gauge, and delta indicator (`+14% vs avg`).

### 4. `StreakPill` & `CadenceDots`
- Streak pill displaying solar fire icon (`local_fire_department`), day count, streak freeze shield, and Mon-Sun weekly cadence dots.

### 5. `KeycapReview`
- Grid of mastered and struggling keys showing individual key accuracy, WPM, and finger positioning color tags.

---

## 6. Application Screen Implementations

1. **Dashboard (`/dashboard`):**
   - Holographic header with streak, gems, level progress, and user avatar.
   - Hero banner: Active rank & weekly league tier with Quick Start button.
   - Bento Telemetry: Live WPM sparkline, Accuracy radial dial, Keys mastered.
   - Daily Quests card with animated XP progress bar and claim buttons.
   - Recommended Next Sector action card.

2. **Learning Journey (`/learn`):**
   - Visual 3D quest path featuring zigzagging interactive sector nodes:
     - Completed node: Glowing mint `#10B981` with checkmark.
     - Active node: Pulsing indigo halo with rotating target ring.
     - Locked node: Matte slate `#1F2740` with padlock.
   - World overview headers (World 1: Home Row Haven, World 2: Top Row Odyssey, World 3: Neon Core).

3. **Typing Practice & Arena (`/practice`, `/test`):**
   - High-contrast cyber typing track:
     - Unreached text: `#64748B` slate.
     - Typed text: `#F8FAFC` bright white with subtle mint glow.
     - Error: `#EF4444` cherry neon with gentle shake.
   - Ghost caret: 2px neon cyan vertical bar with spring interpolation.
   - Floating telemetry HUD: Live WPM gauge, accuracy arc, timer, and key guidance.

4. **Lesson Completion Modal:**
   - Stitch Screen 1 blueprint: S+ Holographic Rank Crest, 3 Gold Stars, XP & Bits ticker, Synapse Key review, and Tactile buttons (`RETRY LEVEL`, `NEXT CHALLENGE [SPACEBAR]`).

5. **Level-Up Celebration Modal:**
   - Stitch Screen 2 blueprint: Cyber Velocity Wizard banner, Academy Bot congratulations message, Unlocked Protocols grid (Overdrive Arena, Neon Skin, XP Multiplier), and Claim button.

6. **Achievements (`/achievements`):**
   - Stitch Screen 3 blueprint: Holographic achievement cards (Speed of Light, Flawless Matrix, Marathon Typist) with tier badges (Bronze, Silver, Gold, Platinum, Diamond) and claim modals.

7. **Leaderboard (`/leaderboard`):**
   - Cyber arcade podium for Top 3 typists with gold/silver/bronze crowns and holographic aura.
   - Ranked tiers (Diamond League, Platinum Division) with weekly promotion/demotion lines and real user scores.

8. **Profile (`/profile`):**
   - Cyber avatar hub with customizable frame, personal typing records, lifetime keystrokes, and achievement showcase.

9. **Settings (`/settings`):**
   - High-tech control panel for Light/Dark/System theme, mechanical keyboard switch sound packs (Cherry MX Blue, Brown, Red, Cyber Dragon SFX), caret style, and Supabase account controls.

---

## 7. Responsiveness & Accessibility

- **Desktop (1024px+):** Full 12-column grid layout with expanded telemetry sidebars.
- **Tablet (768px - 1023px):** 8-column layout with collapsing status bar and responsive cards.
- **Mobile (< 768px):** 4-column layout with sticky navigation header, bottom navigation bar, and optimized touch targets (min 44px).
- **Reduced Motion:** Gracefully falls back from continuous spin animations to static glow when `prefers-reduced-motion: reduce` is enabled.
