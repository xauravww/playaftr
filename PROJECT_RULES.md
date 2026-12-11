# Project Rules — PlayAftr Gaming Cafe

This file captures the core rules and standards followed when building and maintaining `playaftr`.
**Iterate on it**: any time we make a meaningful change, update this file so every future turn starts from a known baseline.

---

## Rule 1 — Writing: no em dashes, jargon, AI buzzwords, or sparkle icons

When writing copy (UI, headings, marketing, docs, code comments that a user reads):

- **No em dashes (—).** Use a comma, a full stop, a colon, or a parenthetical. Rewrite instead of reaching for the dash.
- **No jargon** the reader has to decode.
- **No AI buzzwords** (`reimagined`, `revolutionize`, `seamless`, `supercharge`, `unlock`, `leverage`, `empower`, `next-generation`, `cutting-edge`, `state-of-the-art`, `apex`, `sanctuary`, `transcend`, `unleash`, `weapon of destruction`, etc.). Say what it actually does in plain facts and simple everyday English.
- **No sparkle/✨-style decorative icons.** Icons must carry functional meaning (e.g., monitor, gamepad, clock, search, checkmark, trash), never vague decoration.

**Checklist when writing:**
- Could a regular gamer or customer read this in one pass without cringing? If not, simplify.
- Is every word pulling its weight, or is it filler?
- Does this state a fact, a number, or a concrete action instead of a vibe?

---

## Rule 2 — Components & centralized theme (never hardcode)

- **Always use a component, even for small elements.** Every UI primitive, including buttons (`Button`), text inputs (`Input`), badges (`Badge`), selects (`CustomSelect`), date pickers (`CustomDatePicker`), slot pickers (`SlotPicker`), and confirmation dialogs (`ConfirmDialog`), must live in `src/components/ui/` and be reused everywhere. Never duplicate raw styled `<button>`, `<input>`, or badge markup across pages or sections.
- **Centralized palette & styling tokens:** Read theme colors from `src/app/globals.css` (`--bg-paper: #F8F4E8`, `--ink-black: #09090B`, `--acid-lime: #D2E823`).
- **Tactile Neo-Brutalist elements:** 2px solid `#09090B` borders, flat solid shadows (no blur), and physical button press feedback.

---

## Rule 3 — Minimalism & clarity: add nothing unnecessary

- **Don't add anything the customer doesn't need.** No cheesy marketing fluff, no fake metrics, no filler copy.
- Every section and card must earn its place: it shows hardware specs, lets you book a slot, browses games, shows food prices, or manages bookings.
- Compact and readable is better than airy and bloated.

---

## Rule 4 — Reuse, don't fix; lean on clean architecture

- **Don't try to patch or fix something you can replace cleanly.** If a component is fighting responsiveness or design standards, replace it with a clean primitive.
- **Modular components:** Keep sections separated in `src/components/` with clean interfaces and typed props.

---

## Rule 5 — Design system: Neo-Brutalist "Acid"

- High contrast pairing: Paper background (`#F8F4E8`), ink-black elements (`#09090B`), and acid lime (`#D2E823`).
- Solid hard-offset box shadows: `4px 4px 0px 0px #09090B` and `8px 8px 0px 0px #09090B`. No fuzzy blur drop-shadows.
- Button interaction: Physical press effect on click (`translate(2px, 2px)` with shadow reducing to zero).
- Typography: Display titles in **Dela Gothic One**. Clear body text in **Space Grotesk**. System numbers and specs in **JetBrains Mono**.
- No trailing punctuation on display headlines or short UI subheadings.

---

## Rule 6 — Layout & 100% Responsiveness Standards

- **Mobile to Desktop:** Fluid responsiveness from 320px mobile up to 1440px+ wide screens.
- **No horizontal overflow:** Root containers must keep `max-w-full`, `overflow-x: hidden`, and proper margins so cards and badges never produce horizontal scrollbars.
- **Touch targets ≥ 44px:** All buttons, filter tabs, inputs, and links must have a minimum 44px × 44px tap target for fingers on mobile.
- **Dual-mode responsive data:** Complex desktop matrices or tables must render clean card views or horizontally scrollable touch containers on small screens.
- **Consistent container:** All sections wrap within a consistent container (`max-w-7xl mx-auto px-4 md:px-8`).

---

## Rule 7 — Copy & Hard Facts

- State real specs and numbers: RTX 4090 24GB, 360Hz monitors, 1000Mbps fiber internet, 53 PS4 and PS5 games, hourly rates in ₹ INR.
- Clean everyday English: "Book a PC or PS5", "Open 10:30 AM to 11:30 PM every day", "₹120 per hour", "Hot food and cold drinks".
- No dummy links: all links point to real section anchors (`#stations`, `#games`, `#drops`, `#tournaments`, `#food`, `#pricing`), the booking modal, or `/admin`.
- **Games library is inventory, not marketing.** Only list discs the cafe actually owns. The single source is `defaultGames` in `src/context/GamingCafeContext.tsx`, and every entry must be a real PS4 or PS5 title. Do not invent games, ratings, or player counts to fill the grid.
- **Contact details live in `src/lib/contact.ts`.** WhatsApp is +91 87081 02341 and Instagram is @playaftr. Show the cafe details only, never a person's name.

---

## Rule 8 — Process & Port Management

- Live process managed via PM2: `pm2 start ... --name playaftr`.
- Runs on designated free port (Port 3005).

---

## Rule 9 — Navigation

- Mobile navigation is a right-side slide-in drawer, not a dropdown under the header.
- The public header keeps a visible booking action at every width. The header and drawer link to Home, Games, About, Contact, `/book`, and the Staff console at `/admin`.
- The drawer closes on navigation, backdrop click, Escape, and resizing to desktop. It locks body scroll and keeps keyboard focus inside while open.
- Mobile staff section tabs stay under the top bar while scrolling. The top bar labels the public-site and sign-out actions.

---

## Rule 10 — Google Business listing, photos and maps

- The verified listing is **AFTR - Gaming & Social Club**. Its share link is the single source for directions: `https://maps.app.goo.gl/MGQjvBVqqHQBrpJJA?g_st=ac`.
- Listing facts live in `src/lib/place.ts`. Use those constants for map links, the iframe, address and structured data. Do not hardcode a second maps URL.
- Listing photographs live in `public/media` and are described in `src/lib/media.ts`. Add new photos there after saving the file locally. The about page gallery reads that file, so no image URLs are baked into page code.
- Photos are shown without visible captions. Alt text describes what is actually in the frame.
- Listing hours are **10:30 AM to 11:30 PM every day**. Use `OPENING_HOURS` from `src/lib/place.ts` in page copy, metadata and the marquee. There is no overnight session, so do not add a night pass or 24/7 copy.

---

## Rule 11 : No Browser Native UI

- **Never use browser-native UI elements.** Always build and use custom components styled to match the Neo-Brutalist design system.
- **No native `alert()`, `confirm()`, or `prompt()`.** Use custom modal/dialog or toast components instead.
- **No native `<select>`, date/time pickers, or unstyled search inputs.** Use custom dropdown, searchable select, and picker components.

---

## Rule 12 : Frontend Scaling for Dynamic Data

- **Never render unbounded dynamic lists.** Every dynamic collection (stations, games, food items, bookings, tournaments) must be paginated, windowed, or capped with a "Show more" control (`PAGE_SIZE`).
- **Search and filter:** Provide search or category filtering on any list that can grow beyond a handful of items.
- **Empty states and overflow:** Every dynamic list must render a clean empty state when `0` items match, and use `min-w-0`, `truncate`, or `line-clamp` so long titles or descriptions never break layouts.

---

## Rule 13 : Form Validation, AllowClear & Live Errors

- **Every input box must support `allowClear`.** Users must be able to clear non-empty inputs with a single click.
- **Live `onChange` validation:** Validate input values on change (and before submit) and display clear, inline error messages immediately below the field.

---

## Rule 14 : Admin Single-View Focus (Create / Edit / List)

- **One view at a time in `/admin`:** Never render a create or edit form on top of or alongside the data table/grid.
- **Dedicated view with Back button:** Clicking Create or Edit switches to a dedicated Create/Edit view with a clear **Back** button, hiding the table/list until the user saves or goes back.

---

## Rule 15 : Staff Console

- `/admin` opens on today's booking queue in the café's local time. Online reservations and walk-ins use the same booking API. Show loading, no results, and failed requests as distinct states.
- Keep check-in and finish actions on each booking. On phones, use stacked booking rows with visible actions. Confirm cancellations and deletions by naming the affected booking or item.
- Use the PlayAftr palette and display type on staff screens. Keep table text and form labels in the body font, and reserve lime for selected sections and key actions.

---

## Rule 16 : Account and Booking Email

- Send email through the server-side SMTP transport. Use Mailpit for local tests. Build email links from the configured `APP_ORIGIN`.
- Reset requests use the same confirmation for known and unknown addresses. Store only a hash of each reset token, expire it after 30 minutes, and sign out prior sessions when the password changes.
- Welcome and confirmed online booking emails run after the main response. Send booking confirmations to the signed-in account’s email address.

---

## Rule 17 : Booking Form

- Match staff-console forms with simple panels, sentence-case labels, and shared form controls. Keep the booking summary beside the form on desktop and below it on phones.
- Use searchable station and menu pickers with bounded results. Choose date, start time, and duration through custom pickers. Show only slots and durations that fit the selected station’s availability.

---

## Rule 18 : Public Pages and Search Metadata

- Use the shared public layout with an ink header, paper background, and sentence-case labels. Reserve lime for primary actions. Use real venue photos from `src/lib/media.ts` for the homepage and social previews.
- Define public titles, descriptions, and canonical URLs in `src/lib/site-seo.ts`. Keep the sitemap and `llms.txt` aligned with those routes, and keep staff, account recovery, and API routes out of the sitemap.
- Link Privacy and Terms from the public footer and account registration. Describe actual account and booking behavior without inventing cancellation fees, refund promises, or data retention periods.
