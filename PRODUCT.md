# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Indonesian high school (SMA) and university students learning Python from zero, often on a phone. They study in short
sessions between school, campus and everything else, and need to pick up exactly where they stopped.

## Product Purpose

Pyground is an interactive Python course in Indonesian, supported by Trixync. Every lesson has a short explanation,
examples that run in the browser, a small quiz and exercises. Success is a student who keeps coming back and finishes
the stages, not one who watches.

## Positioning

Python runs on the lesson page itself, with no installation, so a student can learn on a phone. Explanations and
examples use everyday Indonesian life (warung, kos, ojek, nilai rapor).

## Operating Context

- Four stages (Dasar-Dasar, Inti Pemula, Menengah, Pengembangan Web dengan Flask), split into modules and lessons;
  each module may end with an "Uji Kemampuan" checkpoint.
- Stage 1 is free. A 30-day pass (Rp49.000, paid via Midtrans: QRIS, e-wallets, virtual account, card) unlocks the
  rest; it is not a subscription, and extending early keeps remaining days.
- Progress, quiz scores and a daily streak are stored per student. Email reminders go out before access ends.
- Admins see revenue, users, orders and per-lesson stats.

## Capabilities and Constraints

- Indonesian is the default language, English the second; all copy lives in `messages/id.json` and `messages/en.json`.
- Light and dark themes.
- Content comes from the backend's MDX; the frontend never hardcodes lesson data.

## Brand Commitments

- Name: Pyground, "py" mark.
- The Teal & Lime palette and current fonts stay (confirmed by the owner for the 2026-12 revamp).
- Voice: friendly, plain Indonesian, "kamu".

## Evidence on Hand

Real lesson content, the curriculum and stored progress. There are no testimonials, user counts or press: do not
invent them.

## Product Principles

1. The next lesson is always one obvious tap away.
2. Show real progress, never fake encouragement or invented numbers.
3. Phone first: everything works one-handed on a small screen, then grows on desktop.
4. Learning by doing beats reading about it.
