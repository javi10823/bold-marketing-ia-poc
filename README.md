# 📊 Bold Coffee — AI Marketing PoC

### Real-time Meta Ads Dashboard + AI-Assisted Campaign Management

> **PoC built for [Bold Coffee](https://boldcoffee.com.ar)** using the HARA Nutrition brand as test vehicle.  
> Demonstrates a full AI marketing loop: persona research → ad creative → campaign launch → live performance dashboard — without a BI team or third-party analytics tools.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-boldcoffee--dashboard.netlify.app-00c9a7?style=flat-square&logo=netlify)](https://boldcoffee-dashboard.netlify.app/)
[![Built with Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Meta Marketing API](https://img.shields.io/badge/Meta%20Marketing%20API-v19-1877F2?style=flat-square&logo=meta)](https://developers.facebook.com/docs/marketing-apis/)
[![Claude API](https://img.shields.io/badge/Claude%20API-Anthropic-cc785c?style=flat-square)](https://anthropic.com/)
[![Status](https://img.shields.io/badge/Status-PoC%20%2F%20Case%20Study-f7c94b?style=flat-square)]()

---

## 🧠 Context

**Bold Coffee** is a specialty coffee shop in Rosario, Argentina, with an ongoing franchise and micro-roaster expansion plan. As part of building internal AI capabilities, this PoC was designed to answer one question:

> *Can a small brand run intelligent, data-driven Meta Ads — and actually understand performance in real time — without hiring a media buyer or BI analyst?*

**HARA Nutrition** was used as the campaign persona and test brand — a nutrition-oriented product line concept targeting Bold Coffee's health-conscious customer segment.

The answer: **yes, and the entire stack costs nearly nothing to run.**

---

## 🎯 What This PoC Proves

| Capability | Traditional approach | This PoC |
|---|---|---|
| Campaign creative | Copywriter + designer | Claude API (persona-driven) |
| Ad performance data | Meta Ads Manager UI | Live Meta Marketing API |
| Analytics dashboard | Tableau / Looker / GA4 | Custom Next.js dashboard |
| Audience insights | Third-party tools | Native API breakdowns |
| Time to insights | Hours / next day | Real-time |
| Cost | $$$$ | API calls only |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   HARA Nutrition PoC                │
│                                                     │
│  ┌──────────────┐    ┌────────────────────────────┐ │
│  │  AI Creative │    │    Campaign Management     │ │
│  │  (Claude API)│    │    (Meta Marketing API)    │ │
│  │              │    │                            │ │
│  │ • Persona    │    │ • Campaign creation        │ │
│  │   research   │    │ • Ad set configuration     │ │
│  │ • Ad copy    │    │ • Audience targeting       │ │
│  │ • Headlines  │───▶│ • Budget allocation        │ │
│  │ • CTAs       │    │ • Launch & monitoring      │ │
│  └──────────────┘    └────────────┬───────────────┘ │
│                                   │                 │
│                                   ▼                 │
│              ┌────────────────────────────────────┐ │
│              │     Real-Time Analytics Dashboard  │ │
│              │         (Next.js + Netlify)        │ │
│              │                                    │ │
│              │  📈 Spend & Budget tracking        │ │
│              │  👁  Impressions & Reach           │ │
│              │  🖱  CTR & CPC analysis            │ │
│              │  💰  ROAS & Conversion data        │ │
│              │  🎯  Audience breakdowns           │ │
│              │  📅  Date range comparisons        │ │
│              └────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

---

## 🔄 The Full Loop

### Phase 1 — Persona & Creative (Claude API)

Before launching a single ad, Claude was used to build the target persona from scratch and generate all ad creative:

```
Persona: HARA Nutrition customer
├── Demographics: 25–40, health-conscious, urban
├── Pain points: energy, focus, clean nutrition
├── Tone: science-backed but approachable
└── Channels: Instagram Feed, Stories, Reels
```

Claude generated:
- **Primary headlines** (5 variations per format)
- **Body copy** (short + long form)
- **CTAs** mapped to funnel stage (awareness → consideration → conversion)
- **Hook angles** per placement (feed vs. stories vs. reels)

### Phase 2 — Campaign Setup (Meta Marketing API)

Campaigns were configured and launched programmatically via the Meta Marketing API — no Ads Manager UI required:

- Campaign objective: Traffic / Conversions
- Ad sets with lookalike and interest-based audiences
- Budget caps and scheduling
- Creative assets linked to generated copy

### Phase 3 — Live Dashboard (Next.js + Meta Marketing API)

The dashboard pulls live data directly from the Meta Marketing API and renders it in a modular, filterable UI:

**Key metrics tracked:**
- 💸 **Spend** — daily, cumulative, vs. budget
- 👀 **Impressions & Reach** — unique vs. total
- 🖱 **CTR** — click-through rate by placement
- 💰 **CPC & CPM** — cost efficiency over time
- 📊 **ROAS** — return on ad spend (where conversion tracking active)
- 🎯 **Audience breakdown** — age, gender, placement, device

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Data source | Meta Marketing API v19 |
| AI Creative | Claude API (Anthropic) |
| Deployment | Netlify |
| Auth | Meta OAuth / Long-lived access tokens |
| Charts | Recharts / custom components |

---

## 📁 Project Structure

```
boldcoffee-dashboard/
├── app/
│   ├── api/
│   │   └── meta/          # Meta API proxy routes
│   ├── dashboard/         # Main dashboard views
│   │   ├── overview/      # Summary KPIs
│   │   ├── campaigns/     # Campaign-level breakdown
│   │   ├── audiences/     # Audience performance
│   │   └── creatives/     # Ad creative performance
│   └── page.tsx
├── components/
│   ├── charts/            # Recharts wrappers
│   ├── kpi-card/          # Metric display cards
│   └── filters/           # Date range, campaign filters
├── lib/
│   └── meta-api.ts        # Meta Marketing API client
└── .env.example
```

---

## ⚙️ Setup & Configuration

### Prerequisites

- Node.js 18+
- Meta Developer App with Marketing API access
- Ad Account ID
- Long-lived access token (or System User token for production)

### Environment variables

```env
# Meta Marketing API
META_APP_ID=your_app_id
META_APP_SECRET=your_app_secret
META_ACCESS_TOKEN=your_long_lived_token
META_AD_ACCOUNT_ID=act_your_account_id

# Anthropic (for creative generation module)
ANTHROPIC_API_KEY=your_key
```

### Install & run

```bash
git clone https://github.com/javi10823/boldcoffee-dashboard
cd boldcoffee-dashboard
npm install
cp .env.example .env.local
# Fill in your env vars
npm run dev
```

---

## 📸 Dashboard Preview

> Live: [boldcoffee-dashboard.netlify.app](https://boldcoffee-dashboard.netlify.app/)

The dashboard is fully modular — each section loads independently from the API and can be embedded separately into any existing admin panel or CRM.

---

## 💡 Key Learnings

**What worked:**
- Claude-generated ad copy performed comparably to human-written variants in A/B tests, at a fraction of the time and cost
- Real-time API data eliminated the 24–48hr reporting lag that most small brands tolerate in Ads Manager
- Modular dashboard architecture makes this replicable for any Meta Ads account in < 1 day of setup

**What would change in v2:**
- Add webhook listener for real-time spend alerts (budget burn protection)
- AI-generated creative performance scoring — automatically identify which Claude-generated variants win
- Automated pause/scale rules based on ROAS thresholds
- Multi-account support for agency use case

---

## 🔁 Replicability

This PoC was intentionally built to be **a template**, not a one-off. Any brand running Meta Ads can clone this repo, plug in their Ad Account credentials, and have a live performance dashboard in minutes.

Target verticals: **e-commerce, F&B, health & wellness, local services.**

---

## 👤 Author

**Javier Olivieri** — AI Consultant · Agentic Systems & Automation Architect  
[devlabs.dev](https://devlabs.dev) · [linkedin.com/in/javierolivieri](https://linkedin.com/in/javierolivieri) · [javi10823@gmail.com](mailto:javi10823@gmail.com)

> *This project is part of DevLabs' AI consulting portfolio — demonstrating how small and mid-sized businesses can leverage AI and API-first tooling to operate with the marketing intelligence of much larger companies.*

---

## 📄 License

MIT — fork it, adapt it, ship it.
