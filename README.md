# TYPEQUEST — Gamified Typing Learning Platform

TYPEQUEST is a production-grade, full-stack typing education platform inspired by the progression and habit-forming mechanics of Duolingo, built with an original modern visual identity.

---

## 1. Monorepo Structure

```
typequest/
├── apps/
│   ├── web/                    # Next.js 14 App Router, Tailwind CSS, Lucide, Recharts
│   └── mobile/                 # Expo SDK 51, Expo Router, React Native
├── packages/
│   ├── typing-engine/          # Headless, zero-dependency typing engine state machine
│   ├── shared/                 # Data types, Zod schemas, gamification formulas, curriculum
│   └── design-tokens/          # Cross-platform color tokens, themes, typography, and spacing
├── supabase/
│   └── migrations/
│       ├── 0001_initial_schema.sql    # Relational PostgreSQL database tables
│       ├── 0002_rls_functions.sql     # RLS policies, trigger on signup, anti-cheat XP RPC
│       └── 0003_seed_curriculum.sql   # Complete 6 stages, 24 units, lessons, achievements
└── docs/
    ├── ARCHITECTURE.md         # Full system architecture, scoring equations, anti-cheat specs
    └── DEVELOPMENT_PLAN.md     # 10-phase development roadmap
```

---

## 2. Technology Stack

- **Monorepo**: npm / pnpm workspaces
- **Web**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Canvas Confetti
- **Mobile**: Expo SDK 51, React Native, TypeScript, Expo Router, Lucide React Native, React Native Safe Area Context
- **Typing Engine**: Headless TypeScript state machine, character tracking, backspace recovery, Gross/Net WPM, CPM, accuracy, rhythm consistency score, weak-key analyzer
- **Backend**: Supabase, PostgreSQL 15, Supabase Auth, Row Level Security (RLS), Triggers, Database RPC
- **Testing**: Vitest for typing engine and gamification unit test suites

---

## 3. Educational Curriculum (6 Stages)

1. **Stage 1: Keyboard Fundamentals**
   - Home row anchor keys (`ASDF JKL;`), finger posture, and spacebar cadence.
2. **Stage 2: Letter Mastery**
   - Top row reaches (`QWERTY`), bottom row drops (`ZXCVBNM`), and pangram drills.
3. **Stage 3: Word Building**
   - High-frequency digraphs (`TH`, `HE`, `IN`, `ER`), trigraphs, and top 100 English words.
4. **Stage 4: Sentence Mastery**
   - Shift-key coordination with opposing hands, commas, periods, quotes, and prose rhythm.
5. **Stage 5: Speed Training**
   - 15s bursts, 30s tempo cadence, 60s standard benchmarks, and 50+ WPM trials.
6. **Stage 6: Professional Typing**
   - Code syntax, delimiters (`{}`, `[]`, `()`), arrow functions, async/await, SQL, and CLI flags.

---

## 4. Getting Started

### 4.1 Prerequisites
- Node.js >= 18.0.0
- npm or pnpm

### 4.2 Installation
```bash
# Install workspace dependencies
pnpm install
# Or: npm install
```

### 4.3 Environment Configuration
Copy `.env.example` to `.env.local` (or configure in your Supabase dashboard):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```
*Note: An intelligent local demo fallback is built-in, enabling full exploration of all learning stages, timed tests, analytics, and achievements without requiring an active remote database connection.*

### 4.4 Running Web Application
```bash
# Starts Next.js development server on http://localhost:3000
pnpm --filter @typequest/web run dev
```

### 4.5 Running Mobile Application (Expo)
```bash
# Starts Expo development server for iOS and Android
pnpm --filter @typequest/mobile run start
```

### 4.6 Running Automated Tests
```bash
# Runs Vitest unit tests for typing engine and shared packages
pnpm --filter @typequest/typing-engine test
pnpm --filter @typequest/shared test
```

### 4.7 Full Monorepo Typecheck
```bash
pnpm --filter @typequest/design-tokens run typecheck
pnpm --filter @typequest/typing-engine run typecheck
pnpm --filter @typequest/shared run typecheck
pnpm --filter @typequest/web run typecheck
pnpm --filter @typequest/mobile run typecheck
```

---

## 5. Security & Anti-Cheat

- All database tables enforce PostgreSQL Row-Level Security (RLS).
- Mutating operations granting XP are executed through `SECURITY DEFINER` stored procedures (`record_typing_session`).
- Physical keystroke velocity checks reject submissions exceeding human physiological limits ($> 20\text{ keys/second}$ or $> 240\text{ WPM}$).
- Client never directly updates `profiles.total_xp`.
- Anonymous credentials only; service-role keys are never exposed in frontend code.
