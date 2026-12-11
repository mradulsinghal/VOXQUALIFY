# VoxQualify

**Stop losing high-intent B2B buyers to static "Book a Demo" forms.**

Most B2B teams spend thousands driving traffic to their site, only to send interested buyers to a contact form and make them wait hours—or days—for an SDR to reply. By the time someone emails back, the buyer has moved on. On the flip side, open calendar links let anyone book time, filling your reps' calendars with unqualified calls.

**VoxQualify** fixes both. You paste your website URL, connect your Cal.com, and get a shareable voice link (`/call/your-company`). When a prospect opens it, they talk to an AI sales qualifier that knows your product, answers their questions in real time, qualifies their budget, need, and timeline, and books a meeting straight onto your calendar.

---

## How It Works

1. **Train in 30 seconds** — Sign in, enter your company website URL, and click **Auto-Fill from Website**. VoxQualify crawls your site and builds a structured product & pricing knowledge base for your voice agent.
2. **Connect your calendar** — Add your Cal.com API key (or use the workspace default) and pick the event type you want prospects to book.
3. **Share your voice link** — Drop `/call/your-company` on your landing page, outbound emails, or LinkedIn.
4. **Show up to qualified calls** — Every caller's Name, Email, Budget, Need, Timeline, AI summary, audio recording, and full transcript land in your dashboard. Both the prospect and the founder get an email confirmation the moment a slot is booked.

---

## Key Features

- **Browser-Based Live Voice Studio** — Zero downloads or phone numbers required. Includes real-time transcript streaming, mic permission handling, and IP rate limiting (5 calls per 10 minutes).
- **Per-Tenant Cal.com v2 Integration** — Checks live slot availability, automatically falls back across the next 3 days if a day is full, and handles slot conflicts gracefully.
- **Dual Email Notifications** — Sends a clean calendar confirmation to the prospect and an instant qualified-lead alert to the founder via Resend.
- **Website Auto-Fill** — Uses Firecrawl + OpenRouter to turn any company URL into a ready-to-deploy voice agent knowledge base.
- **Multi-Tenant Dashboard & Transcripts** — Clerk authentication with strict tenant isolation in Supabase PostgreSQL.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS)
- **Authentication:** Clerk (`@clerk/nextjs`)
- **Database:** Supabase PostgreSQL (`@supabase/supabase-js`)
- **Voice AI:** Vapi (`@vapi-ai/web` + Vapi REST API)
- **Calendar:** Cal.com API v2
- **Email:** Resend
- **Web Scraping & Synthesis:** Firecrawl + OpenRouter

---

## Local Setup

1. **Clone and install dependencies**
   ```bash
   git clone https://github.com/mradulsinghal/VOXQUALIFY.git
   cd VOXQUALIFY
   npm install
   ```

2. **Configure `.env.local`**
   Add your keys for Clerk, Supabase, Vapi, Cal.com, Resend, Firecrawl, and OpenRouter.

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Run tests**
   ```bash
   npx vitest run
   ```
