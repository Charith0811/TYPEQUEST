# TYPEQUEST — Architecture & Technical Specification

## 1. Executive Summary & Vision

**TYPEQUEST** is a production-grade, full-stack, gamified typing learning platform inspired by the progression and habit-forming mechanics of Duolingo, built with an original visual identity. It guides learners from complete keyboard novices to high-speed professional typists through a 6-stage structured curriculum, real-time typing simulations, competitive leagues, achievements, and deep diagnostic analytics.

The platform targets three environments:
1. **Web**: Next.js 14+ (App Router), Tailwind CSS, Lucide icons, Recharts
2. **Mobile**: Expo SDK 51+ (iOS and Android), Expo Router, React Native
3. **Backend**: Supabase (PostgreSQL 15+, Supabase Auth, Row-Level Security, Edge Functions, Realtime)

---

## 2. Monorepo Organization & Boundaries

```
typequest/
├── apps/
│   ├── web/                    # Next.js 14 Web Application
│   │   ├── app/                # App router (auth, dashboard, learn, practice, test, stats, leaderboards)
│   │   ├── components/         # Reusable UI & platform-specific widgets
│   │   ├── hooks/              # Custom web hooks (keyboard listeners, sound triggers)
│   │   └── lib/                # Supabase client, query client, web utils
│   └── mobile/                 # Expo & React Native Application
│       ├── app/                # Expo Router file-based screens
│       ├── components/         # Native UI components (Virtual keyboard preview, cards, stats)
│       └── lib/                # Supabase mobile client (SecureStore persistence)
├── packages/
│   ├── typing-engine/          # Headless Typing Core (pure TypeScript, zero UI dependencies)
│   │   ├── src/
│   │   │   ├── engine.ts       # State machine, key processing, backspace, cursor
│   │   │   ├── metrics.ts      # WPM, CPM, raw WPM, accuracy, consistency calculation
│   │   │   ├── analyzer.ts     # Weak-key tracking, error classification
│   │   │   └── types.ts        # Typing engine types & event definitions
│   │   └── tests/              # Vitest test suite for typing engine
│   ├── shared/                 # Shared Business Logic & Schemas
│   │   ├── src/
│   │   │   ├── schemas/        # Zod validation schemas
│   │   │   ├── types/          # Database & domain models
│   │   │   ├── gamification/   # XP thresholds, level calculations, streak logic
│   │   │   └── curriculum/     # Learning stage definitions & lesson criteria
│   ├── design-tokens/          # Cross-platform Design Tokens
│   │   └── src/
│   │       ├── colors.ts       # Indigo/Blue primary, Purple secondary, Emerald success
│   │       ├── typography.ts   # Font scales, weights, mono fonts
│   │       ├── spacing.ts      # Standard spacing, radii, elevations
│   │       └── theme.ts        # Light, dark, and system theme token maps
├── supabase/
│   ├── migrations/             # Idempotent SQL migrations with RLS & Triggers
│   ├── seed/                   # Comprehensive seed data (6 stages, lessons, badges)
│   └── functions/              # Edge functions (e.g. secure session submission)
└── docs/                       # Project documentation & specs
```

---

## 3. Design System & Visual Identity

### 3.1 Design Principles
- **Modern & Clean**: Generous whitespace, rounded cards (`rounded-2xl`), crisp borders.
- **Friendly & Gamified**: Bouncy interactive feedback, XP badges, celebratory streaks, lively progress rings.
- **Professional & Focus-Oriented**: High-contrast, distraction-free typing view with customizable caret styles (line, block, underline) and letter tracking.

### 3.2 Color Tokens
| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `primary` | `#4F46E5` (Indigo 600) | `#6366F1` (Indigo 500) | Primary actions, branding, key highlights |
| `primary-hover` | `#4338CA` (Indigo 700) | `#4F46E5` (Indigo 600) | Button hover & active states |
| `secondary` | `#8B5CF6` (Purple 500) | `#A78BFA` (Purple 400) | Level badges, XP pills, special events |
| `accent-blue`| `#2563EB` (Blue 600) | `#3B82F6` (Blue 500) | Progress indicators, stats cards |
| `success` | `#10B981` (Emerald 500)| `#34D399` (Emerald 400)| Correct keystrokes, completed lessons |
| `error` | `#EF4444` (Red 500) | `#F87171` (Red 400) | Mistyped characters, failed requirements |
| `warning` | `#F59E0B` (Amber 500) | `#FBBF24` (Amber 400) | Streak freeze, warnings |
| `background` | `#F8FAFC` (Slate 50) | `#0B0F19` (Deep Slate) | Main page background |
| `surface` | `#FFFFFF` (Pure White) | `#151E2E` (Navy Slate) | Cards, modals, drawers |
| `surface-subtle`| `#F1F5F9` (Slate 100)| `#1E293B` (Slate 800) | Inactive keys, table headers |
| `text-primary`| `#0F172A` (Slate 900)| `#F8FAFC` (Slate 50) | Headings, active text |
| `text-muted` | `#64748B` (Slate 500)| `#94A3B8` (Slate 400)| Subtitles, untyped characters |

---

## 4. Headless Typing Engine Specification

The typing engine is implemented as a pure, testable state machine (`packages/typing-engine`):

### 4.1 Inputs & Events
- `start(targetText: string, config?: EngineConfig)`: Initializes state with target text and mode (timed, lesson, custom).
- `handleKeyPress(char: string, timestamp?: number)`: Validates keystroke, marks character as correct/incorrect, captures per-character latency for consistency scoring.
- `handleBackspace()`: Reverts cursor position (configurable: within current word or arbitrary).
- `reset()`: Re-initializes state.
- `finish()`: Concludes session and finalizes metrics.

### 4.2 Scoring Formulas
- **Standard Word Definition**: 1 Word = 5 Keystrokes (including spaces and punctuation).
- **Gross WPM**:
  $$\text{Gross WPM} = \frac{\text{Total Keystrokes} / 5}{\text{Time in Minutes}}$$
- **Net WPM**:
  $$\text{Net WPM} = \max\left(0, \frac{(\text{Total Keystrokes} / 5) - \text{Uncorrected Errors}}{\text{Time in Minutes}}\right)$$
- **CPM (Characters Per Minute)**:
  $$\text{CPM} = \frac{\text{Correct Keystrokes}}{\text{Time in Minutes}}$$
- **Accuracy Percentage**:
  $$\text{Accuracy} = \left(\frac{\text{Correct Keystrokes}}{\text{Total Keystrokes Pressed}}\right) \times 100$$
- **Typing Consistency Metric**:
  Calculated as $100 \times (1 - \text{Coefficient of Variation of Inter-Keystroke Interval})$. Higher score indicates steady rhythmic typing without erratic pauses.

---

## 5. 6-Stage Learning Progression

| Stage | Name | Target Skill | Units & Lessons | XP Reward |
| :---: | :--- | :--- | :--- | :---: |
| **1** | Keyboard Fundamentals | Home row keys (`asdf jkl;`), thumb on space, touch posture | 4 Units, 16 Lessons | 15 XP / lesson |
| **2** | Letter Mastery | Top row (`qwer uiup`), Bottom row (`zxcv bnm,./`) | 4 Units, 20 Lessons | 20 XP / lesson |
| **3** | Word Building | High-frequency 2/3-letter n-grams, common English words | 4 Units, 24 Lessons | 25 XP / lesson |
| **4** | Sentence Mastery | Capitalization (Shift keys), commas, periods, quotation marks | 4 Units, 20 Lessons | 30 XP / lesson |
| **5** | Speed Training | Rhythm control, 15s/30s/60s endurance bursts, 60+ WPM benchmarks | 4 Units, 16 Lessons | 40 XP / lesson |
| **6** | Professional Typing | Code syntax (`{} [] () => !== ;`), numbers, technical vocabulary | 4 Units, 20 Lessons | 50 XP / lesson |

---

## 6. Gamification & Anti-Cheat Architecture

### 6.1 Level Progression Formula
Leveling uses a progressive quadratic XP curve:
$$\text{Level}(XP) = \left\lfloor \sqrt{\frac{XP}{100}} \right\rfloor + 1$$
$$\text{XP Required for Level } L = (L - 1)^2 \times 100$$

### 6.2 Server-Side XP Verification
To prevent tampering and fake submissions:
1. The client sends a payload containing:
   - `lesson_id` or test mode
   - `duration_seconds`
   - `total_keystrokes`, `correct_chars`, `incorrect_chars`
   - `keystroke_timestamps` (sampled or hashed summary)
2. Database function `record_typing_session` checks:
   - $\text{Keystroke rate} \le 20\text{ keys/sec}$ (human threshold: 240 WPM)
   - Minimum duration requirements
   - Computes expected XP based on lesson definitions and accuracy criteria
   - Updates `profiles.total_xp`, writes to `xp_transactions`, and recalculates `current_streak` atomically inside a single transaction.

---

## 7. Database & Security (Supabase PostgreSQL)

### 7.1 Schema Map
- `profiles`: User information, XP, streaks, level.
- `user_settings`: Theme, sound effects, keyboard layout, daily goal.
- `courses`, `units`, `lessons`, `exercises`: Structured curriculum content.
- `lesson_progress`: User completion state, best WPM, best accuracy.
- `typing_sessions`: Detailed session logs for analytics.
- `daily_activity`: Aggregate practice time and XP per day (for streak & heatmaps).
- `achievements`, `user_achievements`: Badges and unlock criteria.
- `daily_challenges`, `challenge_progress`: Daily randomized or scheduled tasks.
- `xp_transactions`: Audit log of all XP awards.
- `friendships`: Social graphs, requests, and friend battles.
- `leaderboard_snapshots`: Weekly ranking partitions for leagues (Bronze, Silver, Gold, Diamond).

### 7.2 Security & RLS Policies
All user-owned tables enforce `auth.uid() = user_id` for INSERT/UPDATE/DELETE. Public profile info is viewable by authenticated users. Course and lesson content is read-only for all users.
All mutations granting XP are mediated through SECURITY DEFINER PostgreSQL functions.
