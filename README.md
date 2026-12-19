<div align="center">

<img src="docs/screenshots/home-desktop.png" alt="Playaftr Homepage" width="100%" />

# ⚡ Playaftr — Neo-Brutalist Gaming Café Platform

**Full-stack gaming café & LAN lounge platform** built with **Next.js 16 (App Router)**, **React 19**, **PostgreSQL / SQLite**, **Tailwind CSS v4**, and **Nodemailer** — featuring a multi-step slot booking engine, digital boarding-pass tickets, a 53-game PS4/PS5 library, and a real-time admin operations panel.

[![Live Site](https://img.shields.io/badge/Live_Site-playaftr.bysaurav.com-D2E823?style=for-the-badge&labelColor=09090B)](https://playaftr.bysaurav.com)
[![GitHub](https://img.shields.io/badge/GitHub-xauravww%2Fplayaftr-181717?style=for-the-badge&logo=github)](https://github.com/xauravww/playaftr)

</div>

---

## 🖼️ Screenshots

### Game Library & Mobile View
<p align="center">
  <img src="docs/screenshots/games.png" alt="Playaftr PS4 and PS5 Game Library — 53 games" width="72%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/home-mobile.png" alt="Playaftr Mobile Homepage" width="24%" />
</p>

### Slot Booking Sign-In Gate (`/book`)
<p align="center">
  <img src="docs/screenshots/book.png" alt="Playaftr Booking Sign-In Screen" width="85%" />
</p>

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 with custom **Neo-Brutalist "Acid"** design system
- **Typography**: `Dela Gothic One`, `Space Grotesk`, `JetBrains Mono` (self-hosted via `@fontsource`)
- **Database**: PostgreSQL (`pg`) & SQLite (`better-sqlite3`)
- **Email**: Nodemailer (welcome emails, booking confirmations, password resets) + local Mailpit setup
- **Icons**: Lucide React

---

## 🎮 Key Features

### 1. User Gaming Lounge & Rig Directory
- **Hardware Ecosystem Showcase**:
  - **RTX 4090 Titan God-Tier Rigs**: i9-14900KS 6.2GHz, BenQ ZOWIE 360Hz 0.5ms DyAc 2, Wooting 60HE Rapid Trigger keyboard, Secretlab TITAN Evo.
  - **Pro Ranked PCs**: RTX 4070 Ti Super, 280Hz Fast-IPS, SteelSeries Apex Pro.
  - **PS5 Pro 4K 120Hz Couch Arenas**: 65" LG G3 OLED evo, DualSense Edge controllers, plush gaming recliners.
  - **Fanatec DD2 GT3 Sim Racing Cockpits**: 25Nm Direct Drive, load-cell hydraulic pedals, Triple 32" 240Hz curved panoramic screens.
  - **VR Matrix Booths**: Meta Quest 3 512GB 120Hz + Valve Index in a dedicated 5×5m padded arena.
  - **The War Room (VIP 5-Man Boot Camp Suite)**: Soundproof private room with 5 synchronized rigs, 75" tactical coach replay display, private Discord VLAN, and Red Bull mini-fridge.
- **53 PS4 and PS5 Games Library (`/games`)**:
  - Every title on the shelf is a disc the café owns; shared titles list both consoles.
  - Filter by genre (Shooters, Racing, Fighting, Battle Royale, Story & Action, Sports, Party) and platform (`PS4`, `PS5`).
  - Instant live search by title, description, or console.
- **"NEW DROPS" Horizontal Carousel**:
  - Arrow navigation header, 320px wide cards with square image containers, 2px borders, 8px hard shadows, and "Sold Out" state filter.
- **LAN Tournaments, Cafe Fuel & Membership Passes**:
  - Live tournament brackets (Valorant 5v5, Tekken 8 Local Slam, Assetto Corsa GT3 Endurance).
  - Gourmet Smash Burgers, Loaded Cyber Nachos, Truffle Parmesan Fries, Red Bull, Monster Mango Loco, and Nitro Cold Brew.
  - Flexible passes: Casual Hourly, Evening Session (10 PM – 11:30 PM), Pro 10-Hour Bulk Pack, and VIP God-Tier Guild Monthly Pass.

### 2. Instant Slot Booking Engine (`/book` & In-Page Modal)
- **Interactive Multi-Step Booking**:
  - Station / rig selection with live specs and pricing.
  - Date & time window selector (Morning Frag, Afternoon Grind, Prime Scrims, Evening Session).
  - Duration selector (`1h`, `2h`, `3h`, `5h`, `8h`) and gaming fuel add-ons with live quantity counters.
  - Gamer Tag & WhatsApp contact capture.
  - Promo code engine (supports `FIRSTBLOOD` for 20% off and `ACID100` for ₹100 off).
- **Digital Boarding Pass / Ticket Generator**:
  - Unique booking reference (e.g. `AFTR-7821`), 4-digit station unlock PIN, QR code preview, and one-click **Print / Save PDF** & **Copy Pass Details**.

### 3. Comprehensive Admin Operations Panel (`/admin`)
- **Real-Time Café Metrics**: Revenue tracking, active rig occupancy percentage, reservation logs, and games vault counter.
- **Slot Bookings Management**: Live status table (`Confirmed`, `Active`, `Completed`, `Cancelled`), search, status filters, desk check-in (marks station occupied live), session completion, and quick walk-in booking form.
- **Hardware Fleet Manager**: Add rigs with full specs, toggle status (`Available`, `Occupied`, `Maintenance`), update hourly rates, or retire rigs.
- **Games Catalog Manager**: Add/delete titles with genre, console (`PS4` / `PS5`), cover art, description, and Trending/Hot toggles.
- **Café Fuel & Snacks Manager**: Manage menu items, prices, categories, tags, and in-stock/sold-out toggles.
- **Live Announcer & Marquee Transmitter**: Broadcast marquee announcements across the site in real time.

### 4. Site Pages & Mobile Navigation
- `/games`: Full PS4 and PS5 shelf with genre/console filters, search, and show more.
- `/about`: Café overview, five station types, game shelf, food, and location.
- `/contact`: Full address, hours, group bookings, directions, and booking CTAs.
- `/book`, `/account`, `/community`, `/admin`, `/forgot-password`, `/reset-password`, `/privacy`, `/terms`.
- **Mobile menu**: Right-side slide-in drawer with backdrop, body scroll lock, Escape-to-close, focus trap, and booking CTA.

---

## 🎨 Neo-Brutalist "Acid" Design System

- **Palette**: Paper Background `#F8F4E8` · Ink-Black Primary `#09090B` · Acid Lime Highlight `#D2E823`
- **Typography**: `Dela Gothic One` (display), `Space Grotesk` (body), `JetBrains Mono` (system/data)
- **Signatures**: 2px solid `#09090B` borders, hard unblurred shadows (`4px 4px 0 #09090B`, `8px 8px 0 #09090B`), tactile button press shifts, subtle 3.5% SVG noise overlay, glitch hover titles, continuous marquee banner, and custom blend-mode cursor.

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone git@github.com:xauravww/playaftr.git
cd playaftr
npm install
```

### 2. Run Locally
```bash
npm run dev
```

- User storefront: [http://localhost:3000](http://localhost:3000)
- Admin control center: [http://localhost:3000/admin](http://localhost:3000/admin)

### 3. Build for Production
```bash
npm run build
npm run start
```

---

## ✉️ Email & Password Reset

The app sends a welcome email after registration, a reset link when requested, and confirmation emails for online bookings. Staff and customers can use **Forgot password?** on their sign-in screens.

### Local Testing with Mailpit
1. Start Mailpit: `docker compose -f compose.mailpit.yaml up -d`.
2. Copy `APP_ORIGIN` and `SMTP_*` entries from [`.env.example`](.env.example) to `.env.development.local` (keep your existing `DATABASE_URL` and point `APP_ORIGIN` to your local app URL).
3. Run `npm run dev` and open [http://localhost:8025](http://localhost:8025). Register an account or request a reset at `/forgot-password` to inspect outgoing emails.
4. Reset links expire after 30 minutes and are single-use.
5. Stop Mailpit with `docker compose -f compose.mailpit.yaml down`.

### Production SMTP Configuration
Set `APP_ORIGIN` to your public HTTPS origin (e.g. `https://playaftr.bysaurav.com`) and `AUTH_SECRET` to a strong private value. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and optionally `SMTP_USER` / `SMTP_PASSWORD`. Use `SMTP_SECURE=true` for TLS on port `465`, or `SMTP_SECURE=false` and `SMTP_REQUIRE_TLS=true` for STARTTLS on port `587`.

---

## 🔍 SEO & Public Pages

Public titles and descriptions are defined in `src/lib/site-seo.ts`. Canonical URLs, social previews, `/sitemap.xml`, and `/llms.txt` derive from the configured production domain, and `/robots.txt` links to the sitemap. After deployment, submit `https://playaftr.bysaurav.com/sitemap.xml` to Google Search Console and review `/privacy` and `/terms` whenever account, payment, or booking policies change.

---

## 📄 License

Private / All rights reserved — check repository settings for licensing details.
