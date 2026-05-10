# ContractShield — Deployment Guide

## Stack
- **Frontend**: Next.js 14 (App Router)
- **Hosting**: Vercel
- **Auth**: Google OAuth 2.0
- **Backend logic**: n8n (Webhook Trigger → Slither → AI Agent → Send Email)

---

## 1. Google OAuth Setup

1. Go to https://console.cloud.google.com/apis/credentials
2. Create a new project (or use existing)
3. Click **"+ Create Credentials" → OAuth client ID**
4. Application type: **Web application**
5. Add Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback` (dev)
   - `https://your-app.vercel.app/api/auth/callback` (prod)
6. Copy **Client ID** and **Client Secret** → paste in `.env.local`

---

## 2. n8n Webhook Setup

In your n8n instance:
1. Open your workflow
2. Delete the **Email Trigger (IMAP)** node
3. Add a **Webhook** node as the new trigger:
   - HTTP Method: `POST`
   - Path: `contract-analyze`
   - Response Mode: `Immediately`
4. In the **Code** node (node 3), read the file from:
   ```js
   const fileContent = $input.first().binary.file.data
   const fileName = $input.first().binary.file.fileName
   const email = $input.first().json.email
   ```
5. Activate the webhook — copy its URL → paste in `.env.local` as `N8N_WEBHOOK_URL`

---

## 3. Local Development

```bash
# Install dependencies
npm install

# Copy env template
cp .env.local.example .env.local
# Fill in your values in .env.local

# Start dev server
npm run dev
# → http://localhost:3000
```

---

## 4. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# vercel.com → your project → Settings → Environment Variables
# Add: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, NEXT_PUBLIC_URL, N8N_WEBHOOK_URL, SESSION_SECRET
```

Or connect your GitHub repo to Vercel for automatic deploys on every push.

---

## 5. Pages Overview

| Route | Page |
|---|---|
| `/` | Landing + upload form |
| `/dashboard` | User dashboard + quick audit |
| `/history` | Audit history with search |
| `/result` | Full audit report + fixed code |
| `/pricing` | Pricing plans (monthly/yearly) |
| `/api/auth/google` | Redirect to Google OAuth |
| `/api/auth/callback` | OAuth callback → set cookie |
| `/api/analyze` | Forward `.sol` to n8n webhook |

---

## 6. File Structure

```
contractshield/
├── app/
│   ├── globals.css          ← Dark luxury theme (DM Serif + Outfit + JetBrains Mono)
│   ├── layout.js            ← Root layout + Nav
│   ├── page.js              ← Landing / Hero
│   ├── dashboard/page.js    ← Dashboard
│   ├── history/page.js      ← Audit history
│   ├── result/page.js       ← Audit report
│   ├── pricing/page.js      ← Pricing
│   └── api/
│       ├── auth/google/route.js    ← OAuth redirect
│       ├── auth/callback/route.js  ← OAuth callback
│       └── analyze/route.js        ← n8n webhook proxy
├── components/
│   └── Nav.js               ← Sticky navigation
├── next.config.js
├── package.json
└── .env.local.example       ← Environment variables template
```

---

## 7. Production checklist

- [ ] Google OAuth redirect URIs updated with production domain
- [ ] `NEXT_PUBLIC_URL` set to production URL in Vercel
- [ ] n8n instance publicly accessible (not localhost)
- [ ] Session cookie uses `httpOnly: true, secure: true`
- [ ] Store user sessions in a database (Supabase/PlanetScale) instead of cookies for multi-instance

---

## Design System

| Token | Value |
|---|---|
| Background | `#080c0a` (near-black green-tinted) |
| Accent | `#4ade80` (electric green) |
| Font display | DM Serif Display |
| Font body | Outfit |
| Font mono | JetBrains Mono |
