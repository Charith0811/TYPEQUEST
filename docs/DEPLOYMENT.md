# TYPEQUEST — Production Deployment Guide

This guide provides end-to-end instructions for deploying TYPEQUEST to production:
1. **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS)
2. **Web Application**: Next.js 14 App Router on Vercel
3. **Mobile Application**: Android & iOS builds via Expo Application Services (EAS)

---

## 1. Supabase Database & Security Deployment

### 1.1 Create Supabase Project
1. Navigate to [Supabase](https://supabase.com) and create a new project.
2. Choose your preferred region and database password.
3. Save your project credentials:
   - **Project URL** (e.g. `https://xyzcompany.supabase.co`)
   - **Anon / Public API Key** (e.g. `eyJhbGciOi...`)

### 1.2 Apply Database Migrations
Migrations must be executed in order:
1. `supabase/migrations/0001_initial_schema.sql` (Base tables, foreign keys, constraints)
2. `supabase/migrations/0002_rls_functions.sql` (RLS policies, triggers, anti-cheat XP RPC)
3. `supabase/migrations/0003_seed_curriculum.sql` (6 stages, 24 units, lessons, achievements)

#### Option A: Supabase Web SQL Editor (Recommended for rapid setup)
1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste and run each migration file sequentially.

#### Option B: Supabase CLI
```bash
# Link local project to Supabase
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

### 1.3 Verify Database Health & Security
Run this diagnostic query in the Supabase SQL editor to ensure Row Level Security is active:
```sql
select tablename, rowsecurity from pg_tables
where schemaname = 'public';
```
*Expected: All 16 tables must have `rowsecurity = true`.*

---

## 2. Vercel Web Deployment

The web application is built with Next.js 14 (App Router) and can be deployed directly via Vercel.

### 2.1 Project Settings on Vercel
1. Connect your Git repository on [Vercel](https://vercel.com/new).
2. Configure build settings:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `./` (or `apps/web`)
   - **Build Command**: `pnpm --filter @typequest/web run build`
   - **Output Directory**: `apps/web/.next`

### 2.2 Environment Variables
Add the following in your Vercel Project Settings → **Environment Variables**:

| Variable Name | Value | Environment |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-public-key` | Production, Preview |

*Note: Never add `SUPABASE_SERVICE_ROLE_KEY` to client environment variables.*

### 2.3 Verify Web Production Build Locally
```bash
# Test local production build
pnpm --filter @typequest/web run build
pnpm --filter @typequest/web run start
```

---

## 3. Expo EAS Mobile Deployment (Android & iOS)

### 3.1 Install EAS CLI & Authenticate
```bash
# Install Expo EAS CLI globally
npm install -g eas-cli

# Login to your Expo account
eas login
```

### 3.2 Initialize EAS in Mobile Project
```bash
cd apps/mobile
eas project:init
```

### 3.3 Android Production Builds

#### A. Direct APK (For internal testing and device installation)
```bash
cd apps/mobile
eas build -p android --profile preview
```
*Outputs an installable `.apk` file that can be downloaded to any Android device.*

#### B. Google Play Store Bundle (`.aab`)
```bash
cd apps/mobile
eas build -p android --profile production
```
*Outputs a release-ready Android App Bundle (`.aab`) for Google Play Console submission.*

---

### 3.4 iOS Production Builds

#### A. iOS Simulator Build
```bash
cd apps/mobile
eas build -p ios --profile development
```

#### B. Apple App Store & TestFlight Archive (`.ipa`)
```bash
cd apps/mobile
eas build -p ios --profile production
```
*Requires an Apple Developer account. EAS handles code signing certificates and provisioning profiles automatically.*

---

## 4. Production Security & Quality Checklist

- [x] **Row Level Security (RLS)**: Enforced across all 16 user and curriculum tables.
- [x] **Server-Side XP Verification**: Keystrokes evaluated in PostgreSQL stored procedure `record_typing_session`.
- [x] **Physical Keystroke Cap**: Sessions with $> 20\text{ keys/second}$ or $> 240\text{ WPM}$ are automatically rejected.
- [x] **No Exposed Secrets**: Only anonymous public keys are bundled in client assets.
- [x] **Safe Area Context**: Mobile layouts adapt to notches, island cutouts, and status bars.
- [x] **Offline Caching**: Built-in fallback prevents crashes in low-connectivity environments.
- [x] **Content Security Policy**: Security headers configured in `vercel.json`.
