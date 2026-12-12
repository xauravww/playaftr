# PlayAftr Platform Roadmap & Feature Tracker

Tracks all 29 specification sections. External providers (payment gateway,
WhatsApp Business API, SMS gateway, push service, 2FA app) need the owner's
accounts and credentials before they can go live; the code paths for them are
marked below.

## Phase 1 : Foundation, RBAC, Profiles, Wallet & ₹49 Booking Fee
| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | Admin Panel – Access & Management (Owner + Staff RBAC) | Done | Owner via `OWNER_EMAIL` or role `owner` always has full access; staff permissions enforced in APIs and console |
| 2 | Customer Accounts & Registration (OTP, Name+Mobile, Google) | Done (OTP needs SMS provider) | Email+password, Google, mobile OTP, and quick name+mobile registration live; set `SMS_WEBHOOK_URL` for production OTP delivery |
| 3 | Customer Profile Management | Done | Gamer tag, name, mobile, email, gender, avatar URL, date of birth |
| 4 | Unique Gamer Tag System | Done | Unique constraint, editable, shown on profiles, bookings, reviews, leaderboards |
| 5 | Customer Wallet System + Audit Log | Done | Immutable ledger, front-desk top-ups, staff add/deduct with staff identity, date, and reason; wallet payment for sessions, food, tournament entry |
| 6 | Gaming Session Booking (Advance, Slot, Walk-in, ₹49/player fee) | Done | ₹49 per player credited to the final bill; player count at booking |

## Phase 2 : Live Station Controls, Pricing, Food Orders & Payments
| # | Feature | Status | Notes |
|---|---|---|---|
| 7 | Gaming Station Management | Done | Available/occupied/reserved/maintenance, per-station hourly rate, start/pause/resume/end/extend |
| 8 | Gaming Session Controls | Done | Live elapsed/remaining timer, 10-minute expiry warning, extend without a new booking |
| 9 | Pricing & Offers | Partial | Pricing rules + DB coupons managed by owner; rules are stored config, booking promo codes still use FIRSTBLOOD/ACID100 until a checkout charges online |
| 10 | Food & Beverage Management | Done | Customer ordering from account, kitchen queue, server-side prices, stock quantities with low-stock alerts |
| 11 | Payment Methods (Wallet, UPI, Card, Cash) | Partial | Recorded on receipts (wallet charges for real); UPI/card need a payment gateway account to charge online |
| 12 | Billing & Digital Receipts | Done | Receipt created when staff finish a session; listed in customer bookings |

## Phase 3 : Notifications, Loyalty, Tournaments, Leaderboards & Reviews
| # | Feature | Status | Notes |
|---|---|---|---|
| 13 | Customer Notifications | Done (in-app + email) | Booking, session, payment, wallet, food, tournament, review reply events |
| 14 | Loyalty & Rewards Program | Partial | Points on sessions and food, Silver/Gold/Platinum auto tiers, redeem 100 pts = ₹10 wallet credit, referral bonus 100 pts; birthday rewards not automated yet |
| 15 | Tournaments & Competitions | Partial | Create in admin, register online with wallet entry fee, prizes shown; live scoring and brackets are manual outside the app |
| 16 | 5 Leaderboard Systems | Partial | Overall/all-time, weekly, monthly from tournament registrations; per-game API filter exists (`?game=`), per-game tabs not in UI yet |
| 17 | Customer Reviews & Feedback | Done | 1-5 stars, photo URL, owner reply, hide/show, daily limit |

## Phase 4 : Staff Ops, Analytics, Expenses, Inventory & Marketing
| # | Feature | Status | Notes |
|---|---|---|---|
| 18 | Staff Management | Partial | Accounts, permissions, activity logs, ban/remove, clock in/out attendance; shift scheduling is manual recording only |
| 19 | Dashboard & Business Analytics | Partial | Overview: revenue today/7d/30d, profit vs expenses, gaming hours, food sales, station usage, payment breakdown, new customers |
| 20 | Expense Management | Partial | Categories, amounts, dates, descriptions recorded; receipt file upload not built yet |
| 21 | Inventory & Equipment Management | Partial | Equipment list with condition, warranty date, repair cost; no repair-history workflow yet |
| 22 | Website & Customer Experience | Done | Games, live availability via booking slots, account, wallet, food ordering, tournaments, leaderboards, reviews, WhatsApp contact |
| 23 | Marketing & Customer Retention | Partial | Referral codes and bonuses, promo coupons; WhatsApp campaigns, segmentation, push, and win-back automation need provider accounts |

## Phase 5 : Security, Channels, Operating Hours & Extras
| # | Feature | Status | Notes |
|---|---|---|---|
| 24 | Security & System Settings | Partial | Password reset, session invalidation on ban/password change, audit logs, booking emergency lock; 2FA, device history, and automated backups/restore not built |
| 25 | Notifications & Channels | Partial | In-app notifications and SMTP email live; SMS/WhatsApp/push need provider accounts (`SMS_WEBHOOK_URL` hook ready) |
| 26 | Multi-Branch Ready Architecture | Done | Single branch, schema extensible |
| 27 | Operating Hours & Business Settings | Done | Per-day hours, holidays, booking lock in admin; Open/Closed status in navbar; bookings outside hours rejected |
| 28 | Additional Features | Partial | Membership card, QR/PIN pass, queue, lost & found, ban system, game library, referral bonus; party bookings, game requests, and referral leaderboard not built yet |
| 29 | Design Direction & Languages (EN + HI switcher) | Partial | English + Hindi navbar with saved preference; full-page Hindi translation not done yet |

## Still needs the owner
- Set `OWNER_EMAIL` in production env so the owner account is recognised.
- Payment gateway (Razorpay/Stripe) account for real UPI/card charges and
  online wallet top-ups.
- SMS provider (`SMS_WEBHOOK_URL`) for production mobile OTP.
- WhatsApp Business API and push service accounts for those channels.
- Cancellation and refund rule for the ₹49 booking fee (currently the fee is
  credited to the final bill; cancellations are not auto-refunded).
