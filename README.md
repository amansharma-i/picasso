# Picasso — AI Narrative & Interactive Story Studio

**Live App:** [picasso.zeap.lol](https://picasso.zeap.lol)

A production-ready, responsive Next.js TypeScript web application that combines user imagination with AI to craft bespoke multi-chapter stories, branching narratives, one-click remixes, and exportable manuscripts.

## Aesthetic & UX
- **Obsidian Ink** dark cinematic editorial aesthetic with warm amber/gold and violet aurora accents
- Typography: `Instrument Serif` (editorial narrative & display) + `Plus Jakarta Sans` (UI) + `JetBrains Mono` (telemetry)
- Animated ambient particle/aurora background, cursor-tracking spotlight cards, progressive `InkReveal` chapter transitions, and smooth Framer Motion spring choreography
- Responsive across phones, tablets, and desktops with sticky reader controls and collapsible mobile drawer

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **AI Engine**: Google Gemini (`@google/genai`) with pluggable provider architecture (`src/lib/ai/`)
- **Authentication**: Auth.js v5 (`next-auth@beta`) with Google OAuth & Email/Password (scrypt + reCAPTCHA v3)
- **Database**: SQLite (`better-sqlite3`, WAL mode) — zero external setup! Stores users, stories, branching chapter trees, tags, favorites, draft snapshots, SHA-256 prompt cache, sliding-window rate limits, and live analytics
- **Validation & Motion**: Zod, Framer Motion, Lucide React

## Quick Start

1. **Copy environment template:**
   ```bash
   cp .env.example .env.local
   ```

2. **Fill in `.env.local` (required `AUTH_SECRET`):**
   Generate a unique `AUTH_SECRET` for **every** environment and deployment (local dev, staging, production — never reuse or commit a secret):
   ```bash
   npx auth secret
   # or: openssl rand -base64 32
   ```
   Picasso rejects missing, blank, or placeholder `AUTH_SECRET` values at runtime and never falls back to a hardcoded secret.

   ```env
   AUTH_SECRET="<unique-generated-secret-per-deployment>"
   AUTH_URL="http://localhost:3000"
   AUTH_GOOGLE_ID="your-google-oauth-client-id"
   AUTH_GOOGLE_SECRET="your-google-oauth-client-secret"

   NEXT_PUBLIC_RECAPTCHA_SITE_KEY="your-recaptcha-v3-site-key"
   RECAPTCHA_SECRET_KEY="your-recaptcha-v3-secret-key"
   RECAPTCHA_MIN_SCORE="0.5"

   SQLITE_DB_PATH="./data/picasso-local.db"

   GEMINI_API_KEY="your-google-ai-studio-key"
   GEMINI_MODEL="gemini-3.5-flash-lite"
   ```

   > **First-run friendly:** SQLite initializes automatically, and the showcase and public stories are available without signing in. Saving stories or drafts and viewing personal activity requires a signed-in account and a unique `AUTH_SECRET`. Configure either Google OAuth or reCAPTCHA for email/password accounts. The Preview AI engine is available when `GEMINI_API_KEY` is unset.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Production build:**
   ```bash
   npm run build
   npm run start
   ```

## Google OAuth Setup
1. Visit [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Create an OAuth 2.0 Client ID (Web application).
3. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google` (and your production domain equivalent).
4. Paste Client ID and Client Secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

## Key Routes
- `/` — Cinematic landing page with live Quick Spark composer & featured anthology
- `/studio` — Full Story Studio (genre, tone, voice, cast builder, world lore, SQLite drafts)
- `/library` — Searchable, filterable story library with favorites, tags, remix, export & delete
- `/story/[id]` — Distraction-free chapter reader, branching timeline map, continue/custom branch, remix, Markdown download & print-ready PDF
- `/analytics` — SQLite WAL health dashboard (Gemini, Google Auth, reCAPTCHA v3) & activity charts
- `/api/health` — JSON health check endpoint for monitoring
~ Aman Sharma
