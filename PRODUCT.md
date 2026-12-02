# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Someone who met Arda on X or through the newsletter and comes to see who he is and what he does.
- Solo developers building their own products.
- People interested in investing.
- People looking at him for work: hiring or collaboration.
- Not the audience: customers of the studio's products. They go to the Hiroo Studio site (hiroostudio.app), not here.

(Confirmed by Arda, 2 Dec 2026.)

## Product Purpose

ardaipek.net is Arda İpek's personal site: who he is, what he builds, what he writes. Success, in order:

1. Newsletter sign-ups for Bülten & Defter (Substack, bultenvedefter.substack.com).
2. Reading the writing (posts come from Notion).
3. Sending visitors on to the products (via Hiroo Studio).

## Positioning

One person who works a day job as a backend developer, runs his own product studio (Hiroo Studio) on the side, and manages his own portfolio, writing about all three from his own seat, with real numbers. Not a studio site and not a portfolio of client work.

## Operating Context

- Bilingual: Turkish and English, separate routes (`/tr`, `/en`). Turkish is the primary voice for the newsletter; the English edition starts 1 Jan 2027.
- Writing is pulled from Notion; projects are listed in `src/lib/projects.ts`.
- Newsletter signup is a plain GET form to Substack's `/subscribe`; the list lives on Substack.
- Visitors mostly arrive from X links.

## Capabilities and Constraints

- Next.js + Tailwind on Vercel; Notion as CMS.
- No backend of its own for subscriptions; Substack handles them.
- Frequency of the newsletter: undecided (proposal: every two weeks).

## Brand Commitments

- **No trace of AI.** Nothing on the site may read as written, designed or edited by AI. Arda calls this the biggest threat. Public copy is written or chosen line by line by Arda; the banned-pattern list lives in `../../channels/bulten/docs/voice.md`.
- The wordmark is the lowercase text "arda ipek"; there is no logo.
- Name of the newsletter: "Bülten & Defter" (for now).

## Evidence on Hand

- Real photographs of Arda and by Arda: `public/arda.jpg` and `public/photos/` (gallery manifest `src/lib/photos.ts`). Strip EXIF/GPS before adding; blur any readable screen.
- Real products with real App Store links (Receipts, Galata Finance, Place Timer) and real status.
- Absent, never to be fabricated: subscriber counts, testimonials, quotes, logos, press, metrics.

## Product Principles

1. His voice or nothing: no filler copy, no slogans; short and plain beats clever.
2. Real things over described things: actual products, actual numbers, actual photos.
3. The newsletter is the one action the site asks for.
4. Same person in both languages; English is rewritten for a foreign reader, not translated.
