# PlayAftr Platform Roadmap & Feature Tracker

Tracks all 29 specification sections across phased milestones.

## Phase 1 : Foundation, RBAC, Profiles, Wallet & ₹49 Booking Fee
| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | Admin Panel – Access & Management (Owner + Staff RBAC) | In Progress | `admin` role exists; add `owner` vs `staff` + granular permissions |
| 2 | Customer Accounts & Registration (OTP, Name+Mobile, Google) | In Progress | Email+password live; add OTP, quick mobile, Google OAuth |
| 3 | Customer Profile Management (Gamer Tag, Name, Mobile, Email, Gender, Avatar, DOB) | Planned | |
| 4 | Unique Gamer Tag System | Planned | Unique constraint, editable, shown on profiles & leaderboards |
| 5 | Customer Wallet System + Audit Log | Planned | Immutable ledger (`wallet_transactions`), manual owner +/- with audit |
| 6 | Gaming Session Booking (Advance, Slot, Walk-in, ₹49/player fee) | In Progress | Slot & walk-in live with tx lock; add ₹49/player fee & bill credit |

## Phase 2 : Live Station Controls, Pricing, Food Orders & Payments
| # | Feature | Status | Notes |
|---|---|---|---|
| 7 | Gaming Station Management (Available/Occupied/Reserved/Maintenance, MP pricing) | In Progress | CRUD + status live; add start/pause/end/extend + timer |
| 8 | Gaming Session Controls (10-min expiry alert, extend, live timer) | Planned | |
| 9 | Pricing & Offers (Weekday/Weekend, Peak/Off-peak, Packages, Coupons) | Planned | |
| 10 | Food & Beverage Management (Mobile order, Kitchen statuses, Stock alerts) | In Progress | Menu CRUD live; add customer ordering, kitchen queue & stock |
| 11 | Payment Methods (Wallet, UPI, Card, Cash) | Planned | |
| 12 | Billing & Digital Receipts | Planned | |

## Phase 3 : Notifications, Loyalty, Tournaments, Leaderboards & Reviews
| # | Feature | Status | Notes |
|---|---|---|---|
| 13 | Customer Notifications | Planned | |
| 14 | Loyalty & Rewards Program (Points, Silver/Gold/Platinum, Referrals) | Planned | |
| 15 | Tournaments & Competitions | In Progress | Seeded data; add online registration, entry fees, brackets & prizes |
| 16 | 5 Leaderboard Systems (Overall, Per-Game, Weekly, Monthly, All-time) | Planned | |
| 17 | Customer Reviews & Feedback (1–5 stars, photos, owner reply, hide) | Planned | |

## Phase 4 : Staff Ops, Analytics, Expenses, Inventory & Marketing
| # | Feature | Status | Notes |
|---|---|---|---|
| 18 | Staff Management (Attendance, Shifts, Activity Logs) | Planned | |
| 19 | Dashboard & Business Analytics (Revenue, Occupancy, P&L, Custom Range) | In Progress | Basic stats live; expand to full analytics |
| 20 | Expense Management (Rent, Electricity, Salaries, Receipts, P&L) | Planned | |
| 21 | Inventory & Equipment Management (Consoles, Controllers, Repairs, Warranty) | Planned | |
| 22 | Website & Customer Experience | In Progress | Public pages & booking live |
| 23 | Marketing & Customer Retention (Segments, Win-back, Referrals) | Planned | |

## Phase 5 : Security, Channels, Operating Hours & Extras
| # | Feature | Status | Notes |
|---|---|---|---|
| 24 | Security & System Settings (2FA, Device History, Auto-logout, Backup/Restore, Lock) | In Progress | Daily `pg_dump` backup live; add 2FA, restore, emergency lock |
| 25 | Notifications & Channels (WhatsApp, SMS, Email, Push, In-app, Templates) | In Progress | SMTP email live |
| 26 | Multi-Branch Ready Architecture | Done | Single branch, schema extensible |
| 27 | Operating Hours & Business Settings (Per-day hours, Holidays, Open/Closed) | In Progress | Static hours live; make DB-driven |
| 28 | Additional Features (Digital Cards, QR Check-in, Queue, Party, Ban, Lost & Found) | Planned | |
| 29 | Design Direction & Languages (EN + HI switcher) | Planned | |
