# AesthetIQ OS — Full-Stack Med Spa Revenue & Marketing SaaS

Combines GoHighLevel-style CRM & Marketing Attribution with a Vertical Med Spa AI Front Desk.

## Core Modules
1. **CRM Pipeline (`/app`)**: 6-stage Kanban pipeline (`New Inquiry` -> `AI Qualified` -> `Consult Booked` -> `Showed / Consulted` -> `Package Sold` -> `90-Day Rebook Due`), provider assignment, area-of-concern photo notes, automated follow-up timelines, and CSV export.
2. **Unified Inbox**: Multi-channel patient threads (`IG Bio Link`, `Instagram DM`, `Website Widget`, `Meta Lead Ad`) with 1-click **Draft AI Reply** powered by `/api/chat`.
3. **Ad & Bio-Link ROI**: Tracks ad spend, clicks, leads, consults booked, Cost-Per-Consult, and ROAS per UTM campaign.
4. **1-Click Website Scraper & Funnel Builder**: Paste any Med Spa website URL -> `POST /api/scrape` extracts services & trains the AI Concierge, generates a public bio-link funnel (`/c/[slug]`), and generates a 1-line `<script>` embed (`public/widget.js`).
5. **Rebooking & Reviews**: 90-day Botox/filler win-back triggers + Google Review-to-Instagram Story card generator.

## Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. Runs immediately in **Instant Sandbox Mode** with zero API keys required.

## Connect Free Production Cloud ($0)
1. **Supabase (Database + Auth):**
   - Create a free project at https://supabase.com
   - Run `supabase/schema.sql` in the SQL Editor
   - Copy `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` into `.env.local` (or Vercel Environment Variables)
2. **Google Gemini API (Live AI Concierge + AI Website Scraper):**
   - Get a free API key at https://aistudio.google.com/apikey
   - Set `GEMINI_API_KEY` in `.env.local` (or Vercel Environment Variables)
3. **Deploy Free on Vercel:**
   - Push this folder to GitHub and import into https://vercel.com (free Hobby plan).
