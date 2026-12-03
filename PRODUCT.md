# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Primary:** owners of micro and small businesses in Bangladesh: small shopkeepers, street vendors, small garment and trading businesses, rural workers with irregular income. Bangla-first. **Many have low or no literacy**: they cannot be expected to read paragraphs, fill forms or interpret charts by text alone. Most use an Android phone, often low-end or shared, on patchy mobile data.
- **Also:** ordinary people managing household or personal cash the same way (confirmed by the owner of this project).
- **Later tier:** larger businesses and their accounts staff.
- **Counterparties:** banks, MFIs and NGO lenders who check a borrower's cash-flow passport.
- **Evaluators now:** BRAC Aethermind 2026 judges, viewing the deployed prototype mostly on laptops.

## Product Purpose
Forecash sees a business's cash weeks ahead. It turns everyday records (voice notes, bill photos, bKash/Nagad/bank SMS) into a 30-day cash forecast, warns the owner before cash drops below their safety reserve, proposes rescue plans with exact maths, shows the true yearly cost of any loan, and builds a verifiable cash-flow passport so people with no bank history can get fair micro-loans. Success: cash gaps caught early, cheaper credit taken, loans obtained using the passport (SDG 8.3; indicator 9.3.2).

## Positioning
Credit history and foresight from the records people already make, by voice, in Bangla or Banglish, for people banks cannot see. It never moves money; the owner decides every step.

## Operating Context
- Aethermind 2026 Fintech & Financial Inclusion track. The rulebook's example problems: no credit history for low-income workers (fix: score daily Halkhata sales, MFS use, utility bills); paper-based micro-loan collection (fix: reminders, digital passbooks, early risk alerts).
- Records come from speech at the shop counter, photographed paper bills and payment SMS, not from typing.
- Round 1 (due 5 Dec 2026, 23:59 BST) is judged on the deployed static prototype, a 7-slide deck and a 3-minute video.

## Capabilities and Constraints
- **Now:** static React 19 + TypeScript + Vite single-page prototype, hash routes (`#/`, `#/app/<screen>`), sample data only ("Rahim Garments", Cumilla, today = Sat 28 Nov 2026). Screens: Today, Add records (voice / bill photo / SMS), Cash radar, Customers, Loans, Insights, Passport, Alerts. English and Bangla.
- **Rule:** no backend, database, API or AI code before 11 Dec 2026 12:00; AI tools used must be listed in the README; MIT licence. Each team member who writes code commits from their own GitHub account.
- **Undecided:** final AI models, real scoring method, lender partners.

## Brand Commitments
- Name: Forecash. Tagline: "See tomorrow's cash today."
- Team: Kemon Dilam Bondhura. SDG 8.3.
- "Never moves money" and "the owner decides" are product promises.

## Evidence on Hand
- Sample data in `src/data.ts`. Verified facts used in copy: 7.8M+ CMSMEs in Bangladesh; a "9% flat" loan ≈ 17.5% true yearly cost.
- No real customers, testimonials, partners, logos or usage metrics exist. Do not invent them.

## Product Principles
1. **Hear it, see it, tap it.** Every key fact must be understandable without reading: a spoken read-out, an icon, a colour and a big number together.
2. **The owner decides.** Forecash proposes; nothing happens without a clear yes.
3. **Exact numbers, plain words.** Show the maths behind every plan, in everyday Bangla.
4. **Built from records people already make.** Voice, photo and SMS before forms.
5. **Fair credit is the destination.** Every screen should move the owner closer to a verifiable record a lender can trust.

## Accessibility & Inclusion
- Low-literacy users: icon + colour + number on every status, never colour alone; one primary action per screen; large tap targets (≥ 48px); spoken read-out of key screens; Bangla digits in Bangla mode.
- Works on small (360px) Android screens and slow connections; respects reduced-motion; WCAG AA contrast in both light and dark themes.
