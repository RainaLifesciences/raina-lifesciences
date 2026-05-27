# Raina Lifesciences — Complete Deployment Guide
## Stack: GitHub → Vercel → Supabase · Resend · PostHog · Sentry · Cloudflare · UptimeRobot

---

## STEP 1 — GITHUB (Version Control)

1. Go to https://github.com/new
2. Repository name: `raina-lifesciences-website`
3. Set to **Private**
4. Do NOT initialize with README (we have files already)
5. Click **Create repository**
6. In your terminal:
   ```bash
   cd raina-production/
   git init
   git add .
   git commit -m "Initial commit — Raina Lifesciences website"
   git remote add origin https://github.com/YOUR_USERNAME/raina-lifesciences-website.git
   git branch -M main
   git push -u origin main
   ```

---

## STEP 2 — SUPABASE (Database)

1. Go to https://supabase.com → **New Project**
2. Project name: `raina-lifesciences`
3. Database password: generate a strong one and save it
4. Region: **South Asia (Mumbai)** — closest to your users
5. Wait ~2 minutes for project to spin up
6. Go to **SQL Editor** → paste the entire contents of `supabase-schema.sql` → **Run**
7. Go to **Settings → API**:
   - Copy **Project URL** → this is `SUPABASE_URL`
   - Copy **anon public** key → this is `SUPABASE_ANON_KEY`
8. Save both values — you'll need them for Vercel

---

## STEP 3 — RESEND (Email)

1. Go to https://resend.com → Sign up free
2. Go to **Domains** → **Add Domain** → enter `rainalifesciences.com`
3. Add the DNS records Resend shows you to Cloudflare (Step 6 below)
4. Go to **API Keys** → **Create API Key**
   - Name: `raina-website`
   - Permission: **Sending access**
5. Copy the key → this is `RESEND_API_KEY`
6. Save it — shown only once

---

## STEP 4 — POSTHOG (Analytics)

1. Go to https://posthog.com → Sign up free
2. Create new project: `Raina Lifesciences`
3. Go to **Settings → Project** → copy **Project API Key**
   - It starts with `phc_`
4. Open ALL 4 HTML files and replace `POSTHOG_KEY_REPLACE_ME` with your key:
   ```
   index.html, about.html, products.html, contact.html
   ```
5. Free tier: 1 million events/month — more than enough

---

## STEP 5 — SENTRY (Error Tracking)

1. Go to https://sentry.io → Sign up free
2. Create project → Platform: **Browser JavaScript**
3. Project name: `raina-lifesciences`
4. Go to **Settings → SDK Setup** → copy the **DSN key**
   - It looks like: `https://abc123@o123.ingest.sentry.io/456`
5. Open ALL 4 HTML files and replace `SENTRY_KEY_REPLACE_ME` with your DSN:
   ```
   index.html, about.html, products.html, contact.html
   ```
   Note: Only replace the part in the `src` attribute — use just the project ID part
6. Free tier: 5,000 errors/month

---

## STEP 6 — VERCEL (Hosting + Serverless)

1. Go to https://vercel.com → Sign up with GitHub
2. Click **Add New Project** → Import `raina-lifesciences-website` from GitHub
3. Framework Preset: **Other**
4. Root Directory: `./`
5. Build Command: leave **empty**
6. Output Directory: `./`
7. Click **Environment Variables** and add:
   ```
   SUPABASE_URL          = https://YOUR_REF.supabase.co
   SUPABASE_ANON_KEY     = your_anon_key
   RESEND_API_KEY        = re_your_key
   ```
8. Click **Deploy** — takes ~30 seconds
9. You'll get a URL like: `raina-lifesciences.vercel.app`

### GitHub Actions Setup (auto-deploy on push):
1. In Vercel: **Settings → Tokens** → Create token → copy it
2. In GitHub repo: **Settings → Secrets → Actions**:
   - `VERCEL_TOKEN` = your Vercel token
   - `VERCEL_ORG_ID` = from `.vercel/project.json` after first deploy
   - `VERCEL_PROJECT_ID` = from `.vercel/project.json` after first deploy

---

## STEP 7 — CLOUDFLARE (DNS + CDN)

1. Go to https://cloudflare.com → Sign up free
2. Click **Add a Site** → enter `rainalifesciences.com`
3. Select **Free plan**
4. Cloudflare will scan existing DNS records
5. Add these records:
   ```
   Type    Name    Value                           Proxy
   CNAME   @       cname.vercel-dns.com            ON (orange cloud)
   CNAME   www     cname.vercel-dns.com            ON (orange cloud)
   ```
6. Also add the Resend DNS records from Step 3 (for email)
7. Go to your domain registrar and update nameservers to Cloudflare's
8. In Vercel: **Settings → Domains** → add `rainalifesciences.com` and `www.rainalifesciences.com`
9. Cloudflare settings to enable:
   - **SSL/TLS**: Full (Strict)
   - **Always Use HTTPS**: ON
   - **Auto Minify**: JS + CSS + HTML
   - **Brotli**: ON

---

## STEP 8 — UPTIMEROBOT (Monitoring)

1. Go to https://uptimerobot.com → Sign up free
2. **Add New Monitor**:
   - Monitor Type: **HTTP(s)**
   - Friendly Name: `Raina Lifesciences Website`
   - URL: `https://www.rainalifesciences.com`
   - Monitoring Interval: **5 minutes**
3. Add second monitor for API:
   - URL: `https://www.rainalifesciences.com/api/contact`
   - Monitor Type: **HTTP(s)**
4. Set alert contacts: your email `info@rainalifesciences.com`
5. Free tier: 50 monitors, 5-minute checks — perfect

---

## FINAL CHECKLIST

- [ ] GitHub repo created and code pushed
- [ ] Supabase project live, schema SQL run, `inquiries` table exists
- [ ] Resend domain verified, API key saved
- [ ] PostHog key replaced in all 4 HTML files
- [ ] Sentry DSN replaced in all 4 HTML files
- [ ] Vercel deployed with env vars set
- [ ] Cloudflare DNS pointing to Vercel
- [ ] SSL working — https://www.rainalifesciences.com loads green
- [ ] UptimeRobot monitoring active
- [ ] Test contact form — check Supabase table for new row + check email

---

## TESTING THE CONTACT FORM

After deployment, test with:
```bash
curl -X POST https://www.rainalifesciences.com/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+91 9999999999",
    "company": "Test Hospital",
    "product": "Pregnancy HCG",
    "message": "Test inquiry"
  }'
```
Expected response: `{"success":true,"message":"Inquiry received."}`

---

## MONTHLY COSTS: ₹0

| Service     | Free Tier Limit              |
|-------------|------------------------------|
| GitHub      | Unlimited private repos      |
| Vercel      | 100GB bandwidth, unlimited   |
| Supabase    | 500MB DB, unlimited API      |
| Resend      | 3,000 emails/month           |
| PostHog     | 1M events/month              |
| Sentry      | 5,000 errors/month           |
| Cloudflare  | Unlimited CDN + DNS          |
| UptimeRobot | 50 monitors, 5-min intervals |

All free. No credit card required for any of these.
