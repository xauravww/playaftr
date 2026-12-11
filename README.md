# ⚡ PLAYAFTR // Neo-Brutalist Gaming Cafe Web App

An apex gaming cafe platform and LAN sanctuary web application built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and a bold **Neo-Brutalist "Acid" Design System**.

Inspired by premium gaming lounges like [Gritty Gaming](https://grittygaming.in/) and [Immortal Gaming Cafe](https://immortalgamingcafe.com/).

---

## 🎮 Key Features

### 1. User Gaming Lounge & Rig Directory
- **Hardware Ecosystem Showcase**:
  - **RTX 4090 Titan God-Tier Rigs**: i9-14900KS 6.2GHz, BenQ ZOWIE 360Hz 0.5ms DyAc 2, Wooting 60HE Rapid Trigger keyboard, Secretlab TITAN Evo.
  - **Pro Ranked PCs**: RTX 4070 Ti Super, 280Hz Fast-IPS, SteelSeries Apex Pro.
  - **PS5 Pro 4K 120Hz Couch Arenas**: 65" LG G3 OLED evo, DualSense Edge controllers, plush gaming recliners.
  - **Fanatec DD2 GT3 Sim Racing Cockpits**: 25Nm Direct Drive, load-cell hydraulic pedals, Triple 32" 240Hz curved panoramic screens.
  - **VR Matrix Booths**: Meta Quest 3 512GB 120Hz + Valve Index in a dedicated 5x5m padded arena.
  - **The War Room (VIP 5-Man Boot Camp Suite)**: Soundproof private room with 5 synchronized rigs, 75" tactical coach replay display, private Discord VLAN, and Red Bull mini-fridge.
- **53 PS4 and PS5 Games Library**:
  - Every title on the shelf is a disc the cafe owns. Shared titles list both consoles.
  - Filter by genre: Shooters, Racing, Fighting, Battle Royale, Story & Action, Sports, Party.
  - Instant live search by title, description, or console.
  - Platform support tags (PS4, PS5).
- **"NEW DROPS" Horizontal Carousel**:
  - Arrow navigation header, 320px wide cards with square image containers, 2px borders, 8px hard shadows, and "Sold Out" state filter.
- **LAN Tournaments & Esports Scrims**:
  - Live tournament brackets and registration (Valorant 5v5, Tekken 8 Local Slam, Assetto Corsa GT3 Endurance).
  - Prize pools, registered team countdowns, and format details.
- **Cafe Fuel & Munchies**:
  - Gourmet Smash Burgers, Loaded Cyber Nachos, Truffle Parmesan Fries, Red Bull, Monster Mango Loco, and Nitro Cold Brew.
- **Flexible Membership Passes**:
  - Casual Hourly, Evening Session (10 PM to 11:30 PM), Pro 10-Hour Bulk Pack, and VIP God-Tier Guild Monthly Pass.

---

### 2. Instant Slot Booking Engine (`/book` & In-Page Modal)
- **Interactive Multi-Step Booking**:
  - Station / Rig Selection with live specs and pricing.
  - Date & Time Window Selector (Morning Frag, Afternoon Grind, Prime Scrims, Evening Session).
  - Duration selector (1h, 2h, 3h, 5h, 8h).
  - Gaming fuel & food add-ons with real-time quantity counters.
  - Gamer Tag & WhatsApp contact capture.
  - Promo Code engine (Supports `FIRSTBLOOD` for 20% off and `ACID100` for ₹100 off).
  - **Digital Boarding Pass / Ticket Generator**:
    - Generates unique Booking Reference (e.g. `AFTR-7821`).
    - 4-digit station unlock PIN.
    - Simulated QR Code.
    - One-click "Print / Save PDF" and "Copy Pass Details" actions.

---

### 3. Comprehensive Admin Operations Panel (`/admin`)
- **Real-Time Cafe Metrics**:
  - Total Revenue tracking.
  - Active Rig Occupancy & percentage.
  - Total reservation logs.
  - Games vault counter.
- **Slot Bookings Management**:
  - Live table of all reservations with status badges (`Confirmed`, `Active`, `Completed`, `Cancelled`).
  - Search by Gamer Tag, Booking ID, or Customer Name.
  - Status filter tabs.
  - Desk Check-In button (sets station to occupied in real time).
  - Complete Session button (frees up station immediately).
  - Desk Walk-In quick booking form for front-desk staff.
- **Hardware Fleet Manager**:
  - Add new station rigs with full GPU, CPU, display, and gear specifications.
  - Toggle live rig status (`Available`, `Occupied`, `Maintenance`).
  - Update hourly rates or remove retired rigs.
- **Games Catalog Manager**:
  - Add new game titles with genre, platform (PS4 or PS5), optional cover art, and description.
  - One-click "Trending / Hot" toggle.
  - Delete titles from catalog.
- **Cafe Fuel & Snacks Manager**:
  - Add menu items with prices, categories, and tags.
  - In-Stock / Sold-Out toggles.
- **Live Announcer & Marquee Transmitter**:
  - Edit the marquee text broadcasted live across the top of the entire user website.

### 4. Site Pages & Mobile Navigation
- **`/games`**: the full PS4 and PS5 shelf with genre and console filters, search, and show more.
- **`/about`**: what the cafe is, the five station types, the game shelf, food, and the address.
- **`/contact`**: full address, hours, group bookings, directions, and booking actions.
- **`/book`** and **`/admin`** keep their existing flows.
- **Mobile menu**: a right-side slide-in drawer with backdrop, body scroll lock, Escape to close, focus trap, and a booking CTA. Menu links go to pages, not homepage anchors.

---

## 🎨 Neo-Brutalist "Acid" Design System

- **Color Palette**:
  - Paper Background: `#F8F4E8`
  - Ink-Black Primary: `#09090B`
  - Acid Lime Highlight: `#D2E823`
- **Typography**:
  - Headings: `Dela Gothic One` (all-caps, tracking-tighter).
  - Body: `Space Grotesk` (weights 400-700).
  - System / Monospaced Data: `JetBrains Mono`.
- **UI Elements**:
  - 2px solid `#09090B` borders on all interactive elements.
  - Hard shadows without blur (`4px 4px 0px 0px #09090B`, `8px 8px 0px 0px #09090B`).
  - Physical button feedback: translates `[2px, 2px]` and loses shadow on hover / click.
  - Global SVG noise overlay at 3.5% opacity.
  - Glitch hover effect on display titles (rapid ±2px keyframe translations).
  - 24s linear continuous marquee banner.
  - Floating animations (`animate-float`) for floating asset badges.
  - Custom mix-blend-difference circle cursor with smooth 0.2 lerp and scaling over interactive elements.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to explore the user experience.
Access the admin control center at [http://localhost:3000/admin](http://localhost:3000/admin).

### 3. Build for Production
```bash
npm run build
npm run start
```

## Email and password reset

The app sends a welcome email after registration, a reset link when someone requests one, and an email for confirmed online bookings. Staff and customers can use **Forgot password?** from their sign-in screens.

### Test with Mailpit

1. Start the local SMTP inbox: `docker compose -f compose.mailpit.yaml up -d`.
2. Copy the `APP_ORIGIN` and `SMTP_*` entries from [`.env.example`](.env.example) to `.env.development.local`. Keep your existing `DATABASE_URL`. Set `APP_ORIGIN` to the address of your running app.
3. Run `npm run dev` and open the [Mailpit inbox](http://localhost:8025). Register a test account at `/book`, or request a reset for that account at `/forgot-password`. Mailpit catches these messages locally.
4. Open the reset link from Mailpit and set a new password. Reset links expire after 30 minutes and can be used once. Request a new link if yours expires.

Stop the inbox with `docker compose -f compose.mailpit.yaml down`.

### Configure deployed email

Set `APP_ORIGIN` to your public HTTPS origin and `AUTH_SECRET` to a strong private value. Set `SMTP_HOST`, `SMTP_PORT`, and `SMTP_FROM` to your SMTP provider’s values and supply `SMTP_USER` and `SMTP_PASSWORD` if it requires sign-in. Use `SMTP_SECURE=true` for TLS on port 465, or `SMTP_SECURE=false` and `SMTP_REQUIRE_TLS=true` for STARTTLS on port 587.

## Public pages and search

Update public titles and descriptions in `src/lib/site-seo.ts`. Canonical URLs, social previews, the public URL list in `/sitemap.xml`, and the site guide in `/llms.txt` use the same production domain. `/robots.txt` links to the sitemap. The homepage includes structured business information with the address, opening hours, and venue photos.

After deployment, submit `https://www.playaftr.com/sitemap.xml` to Google Search Console. Update `/privacy` and `/terms` if account data, payment, or booking policies change.
