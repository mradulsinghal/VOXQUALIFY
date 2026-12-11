# VoxQualify

Multi-tenant B2B Voice AI Inbound Lead Qualifier & Automated Appointment Booker.

VoxQualify turns website visitors into qualified, booked sales meetings 24/7. Each workspace deploys a custom AI voice agent grounded in its own product knowledge base, qualifies inbound callers (Name, Email, Budget, Need, Timeline), checks live Cal.com availability, books the meeting, and sends confirmation emails to both the prospect and the founder.

---

## Core Capabilities

- **Live Voice Qualification (`/call/[slug]`)** — Browser-based voice studio powered by `@vapi-ai/web` with real-time transcript streaming, tool-call status indicators, and sliding-window IP rate limiting.
- **Website Auto-Fill (`/api/org/scrape`)** — Paste your company URL to scrape product details with Firecrawl and synthesize a structured Voice AI Knowledge Base.
- **Per-Tenant Cal.com v2 Sync (`/api/cal/events`, `lib/cal.ts`)** — Connects each organization's Cal.com API key and Event Type, checks real-time availability with automatic 3-day fallback, and books slots with an 8s timeout guard.
- **Dual Email Notifications (`lib/email.ts`)** — Sends booking confirmations to the prospect and instant qualified-lead alerts to the founder via Resend.
- **Dashboard & Transcripts (`/dashboard`, `/dashboard/transcripts`, `/dashboard/settings`)** — Bento metrics, extracted BANT lead intelligence, audio recordings, and full message-by-message transcripts.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript, Tailwind CSS)
- **Auth**: Clerk (`@clerk/nextjs`)
- **Database**: Supabase PostgreSQL (`@supabase/supabase-js`)
- **Voice AI**: Vapi (`@vapi-ai/web` + Vapi REST API)
- **Calendar**: Cal.com API v2
- **Email**: Resend
- **Scraping & Synthesis**: Firecrawl + OpenRouter

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env.local` with your Supabase, Clerk, Vapi, Cal.com, Resend, Firecrawl, and OpenRouter keys.
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npx vitest run
   ```
