# TYPEQUEST — Phased Development Plan

This document outlines the step-by-step implementation roadmap for building the TYPEQUEST typing education platform. Each phase ends with verification, type checks, linting, and automated tests.

---

## Phase 1: Monorepo Foundation & Core Typing Engine
- [x] Repository inspection and architecture design
- [ ] Root monorepo configuration (`package.json`, workspaces for `apps/*` and `packages/*`)
- [ ] Setup `packages/design-tokens`:
  - Color palettes (indigo/blue, purple, emerald green, slate dark/light)
  - Typography scales, spacing, shadows, border radiuses
  - Sound effect identifiers
- [ ] Setup `packages/typing-engine`:
  - Headless typing engine core
  - Character status tracking (`correct`, `incorrect`, `current`, `pending`)
  - Backspace modes (character-by-character, word-by-word)
  - Real-time and final metrics: Gross WPM, Net WPM, CPM, Accuracy, Error Rate
  - Typing consistency algorithm (coefficient of variation of inter-keystroke intervals)
  - Weak-key error analyzer (character error frequency mapping)
- [ ] Automated Vitest suite for typing engine covering edge cases (rapid typing, backspacing, punctuation, empty text, finished states)

---

## Phase 2: Database Architecture & Supabase Backend
- [ ] Extend Supabase migration `0001_initial_schema.sql`:
  - Add missing `leaderboard_snapshots` table
  - Add streak freeze / daily goal tracking
- [ ] Implement Row Level Security (RLS) policies for all 16 tables:
  - Users can read/write their own profiles, settings, progress, activity, sessions
  - Public read access for curriculum (courses, units, lessons, exercises)
  - Social read access for friends and leaderboard rankings
- [ ] Triggers and Database Functions:
  - `handle_new_user`: Auto-creates `profiles` and `user_settings` rows on Supabase Auth signup
  - `calculate_streak`: Automatically increments streak if active within 24–48 hours, resets if lapsed
  - `record_typing_session`: Secure atomic RPC function validating keystrokes and granting XP
  - `claim_daily_challenge`: RPC to check challenge progress and credit XP idempotently
- [ ] Comprehensive Curriculum Seed Data (`0002_seed_curriculum.sql`):
  - 6 Stages (Keyboard Fundamentals, Letter Mastery, Word Building, Sentence Mastery, Speed Training, Professional Typing)
  - 24 Units and over 90 progressive interactive lessons with instructions and accuracy requirements
  - Pre-seeded achievements, badges, and initial daily challenges

---

## Phase 3: Shared Business Logic & Data Contracts
- [ ] Setup `packages/shared`:
  - Zod schemas for typing session validation, user settings, profile updates, and friend invites
  - Gamification algorithms: Level calculator ($L = \lfloor\sqrt{XP / 100}\rfloor + 1$), XP to next level, streak status
  - Common TypeScript types generated from Supabase schema
  - Standard curriculum definitions and criteria helpers

---

## Phase 4: Next.js Web App — Infrastructure, Auth & Design System
- [ ] Next.js 14 App Router project setup with TypeScript and Tailwind CSS
- [ ] Tailwind integration using `@typequest/design-tokens`
- [ ] Theme provider:
  - System, Light, and Dark modes
  - Zero-flicker SSR hydration and local persistence
- [ ] Supabase Client setup:
  - Server Component client, Client Component client, and middleware for protected routes
- [ ] Authentication screens:
  - Sign in, Sign up, Password reset, and email verification confirmation
  - Profile setup / username selection

---

## Phase 5: Web App — Core Typing Experience & Sandbox Practice
- [ ] Web Typing Component (`<TypingArena />`):
  - Caret animations (line, block, underline)
  - Word wrapping and automatic scrolling line viewport
  - Real-time live WPM and accuracy heads-up display (HUD)
  - Visual keyboard preview with finger indicator highlights
  - Synthesized web audio click effects (mechanical, quiet, beep) with toggle
  - Restrict paste, handle focus loss, and mobile touch fallback
- [ ] Test Modes:
  - Timed tests: 15s, 30s, 60s, 120s
  - Custom text input test
  - Word count tests (10, 25, 50, 100 words)
- [ ] Result Summary Card:
  - Interactive WPM, raw WPM, accuracy, consistency score, error breakdown
  - Replay / retry button and shareable result card

---

## Phase 6: Web App — Duolingo-Style Learning Path & Lesson Player
- [ ] Learning Path Roadmap UI:
  - 6 stage selectors with stage progress bars
  - Duolingo-style winding path / unit nodes (Active, Completed, Locked)
  - Crown / star completion badges for high accuracy
- [ ] Interactive Lesson Player:
  - Step-by-step instructions with key highlight diagrams
  - Accuracy threshold requirement checking
  - Real-time XP awarding and completion modal with sound / celebration effects
  - Automatic unlocking of subsequent lessons

---

## Phase 7: Web App — Gamification, Social & Leaderboards
- [ ] Gamification HUD & Sidebar:
  - Current streak with flame animation
  - Level progress bar with XP count
  - Daily goal circular progress ring
- [ ] Leaderboard Page:
  - Weekly Leagues (Bronze, Silver, Gold, Obsidian, Diamond)
  - Global All-Time Leaderboard
  - Friends Leaderboard
  - Live Supabase Realtime updates for rankings
- [ ] Social Features:
  - User profile modal & custom avatars
  - Add friend / accept friend requests
  - Friend typing duel challenges

---

## Phase 8: Web App — Analytics & Weak-Key Diagnostics
- [ ] Analytics Dashboard with Recharts:
  - WPM progression over time (Line chart)
  - Accuracy trend (Area chart)
  - 365-day practice activity heatmap (GitHub/Duolingo style)
  - Weak-Key Analysis: Heatmap keyboard displaying keys with highest error rates and slowest response times
  - Practice recommendations based on weak keys

---

## Phase 9: Mobile Application (Expo & React Native)
- [ ] Setup Expo React Native project with Expo Router
- [ ] Integration with `@typequest/typing-engine`, `@typequest/shared`, and `@typequest/design-tokens`
- [ ] Mobile UI:
  - Navigation tabs (Learn, Practice, Leaderboard, Profile)
  - Duolingo-style learning roadmap optimized for touch
  - Mobile typing exercise interface supporting physical keyboards & onscreen keyboard
  - Streak, level, and XP synchronization with Supabase

---

## Phase 10: Quality Assurance, Verification & Documentation
- [ ] Full monorepo type-checking across all apps and packages
- [ ] Vitest unit tests execution (typing engine, gamification formulas)
- [ ] Complete setup guide (`README.md`, environment variables, Supabase local/cloud deployment)
- [ ] Final user handoff report
