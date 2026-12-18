# PlayAftr Usability and End-to-End Test Report

Tested on 18 December 2026 against the local development server on `http://localhost:3000`.
All checks were run with real browser sessions (headless Chrome through Playwright) and direct API requests.

## Test setup

1. Start the database and local inbox:

```bash
docker start playaftr-postgres playaftr-mailpit-1
```

2. Make sure the app is running on port 3000:

```bash
npm run dev
```

3. The test accounts already exist in the local database:

| Role | Email | Password | Notes |
|---|---|---|---|
| Owner | `qa.owner@playaftr.test` | `qaowner#Pass2026` | Full access to `/admin` |
| Staff | `qa.staff2@playaftr.test` | `StaffPass#2026` | Only Bookings and Website banner permissions |
| Customer | `qa.customer@playaftr.test` | `NewQaPass#2026` | Gamer tag `QA_PLAYER`, phone `9876543210` |

4. Mailpit inbox for password reset and booking emails: `http://localhost:8025`.

If you need a fresh account, open `/book`, click `New here? Create an account`, and register with any unused email and an 8 character password.

## Feature test status

| # | Feature | Status | How to test it yourself |
|---|---|---|---|
| 1 | Home page and announcement | Passed | Open `/`. Confirm the hero, station highlights, game shelf, and announcement banner load. |
| 2 | Navigation and mobile drawer | Passed | Open `/` on desktop and at 390px width. Click `Open menu` on mobile. Check links, Escape close, and that the `Book` button is visible at every width. |
| 3 | Public pages | Passed | Visit `/games`, `/about`, `/contact`, `/community`, `/privacy`, and `/terms`. Check each page has one header, one footer, and no horizontal scroll. |
| 4 | Game library filters | Passed | Open `/games`. Search a title, filter Console to PS5, and filter Genre to Racing. Clear filters and use `Show more`. |
| 5 | Account registration and sign in | Passed | Open `/book`, click `New here? Create an account`, fill Name, Email, Password, and click `Create account`. The booking form appears. |
| 6 | Forgot and reset password | Passed | Open `/forgot-password`, enter `qa.customer@playaftr.test`, click `Send reset link`. Open Mailpit at `http://localhost:8025`, open the reset email, follow the link, set a new password, then sign in at `/book`. |
| 7 | Booking flow | Passed | Sign in, open `/book`, pick a station, date, start time, and duration. Fill player name and 10 digit mobile number. Open `Extras`, add a food item, apply code `FIRSTBLOOD` or `ACID100`. Click `Confirm and get pass`. Confirm the gaming pass shows the booking ID, PIN, station, food items, and discount. |
| 8 | Booking appears in admin queue | Passed | Sign in to `/admin` as the owner. Bookings starts on today's queue. Find the new booking and use Check in, Pause, +30m, +1h, Finish, and Cancel. |
| 9 | Walk-in session | Passed | In `/admin` open Bookings, click `New walk-in`, fill player name and mobile number, choose a station, and click `Start session`. The booking shows as In session. |
| 10 | Receipt and wallet payment | Passed | Create a booking for a customer, top up their wallet in Operations > Wallet, check the booking in, then finish it with payment method Wallet. The receipt total subtracts the booking fee credit, added food, and promo discount. |
| 11 | Account area | Passed | Sign in at `/account`. Save profile with and without a gamer tag. Check My bookings, Wallet (balance and transactions), Order food, and Notifications. |
| 12 | Community reviews and tournaments | Passed | Open `/community`. While signed out, submitting a review says `Please sign in first to submit a review.` and Register says `Sign in to register for a tournament.` Sign in as `qa.customer@playaftr.test` and submit a review. The review appears under Recent Reviews. |
| 13 | Admin overview and catalog | Passed | As owner in `/admin`, open Overview, Stations, Games, and Café menu. Add, edit, and delete a test station. Use search and filters. |
| 14 | Admin pricing and coupons | Passed | Open Pricing & Offers. Add a pricing rule. Switch to Coupons, add a promo code, and confirm it appears in the list. |
| 15 | Admin operations | Passed | Open Operations and use every tab: Kitchen, Expenses, Equipment, Queue, Lost & Found, Reviews, Wallet, and Hours & Lock. Add one expense, equipment item, queue entry, and lost item. Reply to or hide a review. |
| 16 | Admin staff and RBAC | Passed | Open Staff & RBAC as owner. Add a staff member with limited permissions. Sign in as that staff member and confirm only allowed sections appear. |
| 17 | Website banner | Passed | Open Website banner, change text, click Publish banner, and check the banner on `/`. |
| 18 | Mobile OTP sign in | Passed | On `/book` click `Other options`, enter a 10 digit mobile number, click `Send OTP`. In development the screen shows the dev code. Enter it and click `Verify and sign in`. |
| 19 | Language switch | Passed | Use the EN/हिं toggle in the header. Navigation, headings, booking form labels, and footer switch to Hindi. Switch back to English. |
| 20 | Permissions checks | Passed | As the customer, calling `/api/platform?resource=overview`, `/api/bookings?all=true`, `/api/staff`, or posting to `/api/cafe-data` returns 403. As staff with only banner access, setting the banner works while station changes and staff creation return 403. |

## Issues found and fixed

### 1. Duplicate header, footer, and main on `/community` and `/account`

- Cause: both pages rendered their own `Navbar`, `Footer`, and `<main>` even though the public layout already wraps every page in them. `/community` showed two headers, two navigation bars, two footers, and two main regions.
- Fix: removed the second shell from `src/app/(public)/community/page.tsx` and `src/app/(public)/account/page.tsx`. The page now renders only its content section inside the shared public layout.
- Verified: one header, one nav, one footer, and one main on both desktop and mobile.

### 2. Creating a coupon returned HTTP 500

- Cause: the existing `coupons` table still had legacy `discount_type` and `discount_value NOT NULL` columns. The insert in the platform API only fills `discount_percent`, so PostgreSQL rejected the insert.
- Fix: the platform schema migration in `src/lib/platform-db.ts` now makes the legacy columns nullable so new coupons save. The pending migration was also applied to the local database.
- Verified: creating a coupon in Pricing & Offers returns 201 and shows in the Coupons list. Duplicate codes return 409 with `That promo code already exists.`

### 3. Saving profile failed when the gamer tag was blank

- Cause: the account form sends all profile fields on save. An empty gamer tag was validated as an error, so changing the phone or name failed with `Enter a gamer tag.`
- Fix: `updateUserProfile` in `src/lib/platform-db.ts` only validates the gamer tag when the field is non-empty. Existing tags are kept and a new tag can still be set or changed.
- Verified: saving the profile with an empty tag returns 200 and shows `Profile updated.` Duplicate tags still return 409.

### 4. Booking extras, promo discount, and special requests were lost on submit

- Cause: the booking form let customers add food, apply a promo code, and write a special request, and showed them on the pass, but the request to `/api/bookings` did not send them. The admin queue and receipt also had no record of them.
- Fix:
  - Added `food_items`, `discount_amount`, and `special_requests` columns to bookings.
  - `POST /api/bookings` now prices extras from the live menu, checks stock and sold-out state, validates the promo code, and stores the result.
  - The session receipt and final total now include stored extras and subtract the promo discount.
  - `src/context/GamingCafeContext.tsx` sends extras, promo code, and special request and uses the server values in the response.
  - Account My bookings shows the extras, discount, and note.
- Verified: a booking with one food item and `ACID100` stored the item and discount. Finishing the session created a receipt of ₹171 (₹180 station, ₹140 food, minus ₹49 fee credit and ₹100 discount) and the wallet balance matched.

### 5. Community action errors were silent or unclear

- Cause: failed review and tournament requests ignored the server error message, so a user without a gamer tag saw nothing. Registering for a tournament while signed out only showed a generic failure.
- Fix: `src/app/(public)/community/page.tsx` now shows the server message for failed reviews and a clear sign in message for tournament registration when signed out.
- Verified: signed out review says `Please sign in first to submit a review.` and signed out tournament click says `Sign in to register for a tournament.` Signing in and posting a review shows `Review submitted!` and the review in the list.

### 6. Community page was not linked from public navigation

- Cause: `/community` existed but was missing from the footer and from public SEO routes and the site guide.
- Fix: added Community to the footer Explore links in `src/components/Footer.tsx` and to `publicPages` and `siteGuide()` in `src/lib/site-seo.ts`.
- Verified: the footer shows Community on every public page, `/sitemap.xml` includes `/community`, and `/llms.txt` lists it.

### 7. Admin sidebar grouped sections incorrectly for limited staff

- Cause: the sidebar split sections by index position, so a staff account with only Bookings and Website banner saw Website banner under Front desk while Manage was empty.
- Fix: `src/components/admin/AdminWorkspace.tsx` now groups by section id: Overview and Bookings under Front desk, everything else under Manage.
- Verified: a staff account with Bookings and banner permissions shows Bookings under Front desk and Website banner under Manage.

### 8. Lint errors in shared components

- Cause: the language context set state inside an effect, the café data route used `any`, and the staff page started loading synchronously inside an effect.
- Fix: `src/context/LangContext.tsx` reads the saved language through `useSyncExternalStore`. `src/app/api/cafe-data/route.ts` now parses the request body with typed fields. `src/components/admin/AdminStaff.tsx` starts loading through a promise.
- Verified: `npx tsc --noEmit` passes and `npx eslint src` reports 0 errors.

## Other checks

- No horizontal scroll on `/`, `/games`, `/about`, `/contact`, `/community`, `/book`, `/privacy`, `/terms`, `/forgot-password`, or `/account` at 1280px and 390px.
- No console errors or failed pages on the public routes above.
- Mobile menu opens, traps focus, closes with Escape, and returns focus to the menu button.
- Test data created during this run was removed from the local database and the website banner was reset to its default text.
