# Forecash — See tomorrow's cash today

Forecash is an AI cash-flow copilot for small and growing businesses in Bangladesh. It warns an owner **weeks before cash runs short**, builds a rescue plan from the business's own records, and shows the **true cost of every loan** — in Bangla, Banglish or English. It never moves money.

> **Status: Round 1 static prototype.** Everything you see runs in the browser with sample data for one fictional business ("Rahim Garments"). There is **no backend, no database, no API and no AI model** in this repository yet. These will be built during the official Aethermind 2026 build window (11–20 December 2026).

- **Team:** Kemon Dilam Bondhura
- **Competition:** BRAC Aethermind 2026 · Fintech track
- **SDG focus:** 8.3 (productive activities, entrepreneurship and growth of micro, small and medium enterprises, including access to financial services). Also supports 8.2 and 9.3.

## The problem

Most small businesses in Bangladesh keep records in notebooks, SMS alerts and memory. They find out about a cash shortage on the day a supplier bill or salary is due. Then they borrow in a hurry, often from expensive sources whose real yearly cost is hidden behind "flat" rates.

## What the prototype shows

The landing page and every app screen share one green-neon design, in **dark** and **light** mode. Neon always carries meaning: green for your cash and forecast, lime for the main action, red for danger. Motion is smooth throughout (screen and theme transitions, count-up figures, scroll reveals) and switches off for people who prefer reduced motion.

Built for owners who may not read comfortably: every key fact comes as **a picture, a colour, a big number and a voice**.

| Screen | What it demonstrates |
| --- | --- |
| **Landing** | A glowing cash terrain whose front ridge is the 30-day forecast, today's cash, and a scrubbable 30-day strip |
| **Today** | Cash in hand, the next 7 or 30 days, what needs attention, and suggestions the owner approves one by one |
| **Add records** | Picture tiles for non-readers; a Banglish voice note, bill photo, khata page, payment SMS, pasted wallet message or statement turned into drafts; a fake-payment SMS caught |
| **Ask your books** | Questions in Bangla, Banglish or English, answered from the sample records with the sources listed |
| **Cash radar** | A "what if a customer pays late?" slider, rescue plans A and B, an early-collection planner and an Eid cash plan |
| **Customers** | Who owes what, the chance of full payment, a polite reminder in Bangla or English, and payment matching |
| **Bills to pay** | Supplier bills, a possible duplicate flagged, two-person approval, and a letter asking for more time |
| **Salaries** | Staff pay, an Eid bonus preview, and what the employee's payslip looks like |
| **Loans** | Offers compared by true yearly cost, an offer reader, a Murabaha converter, and which offers cover the gap |
| **Insights** | Margins and break-even, a price test, growth, a business score, market watch and three ways forward |
| **Passport** | A signed summary of the owner's cash discipline, its expiry and revoke flow, and what a lender sees |
| **Alerts** | An inbox with one action per alert, and the rules for when Forecash speaks up |
| **Activity history** | A linked history where corrections keep the old value visible |
| **Settings**, **Business setup** | Team roles, privacy, data and connections; a five-step setup |

`Ctrl K` opens a search for every screen. All flows are scripted front-end mockups: nothing is sent, stored on a server or calculated by an AI model.

Every screen has a **Listen** button that reads its key fact aloud using the phone's own voice (no data leaves the device), a Bangla/English switch, and a light/dark switch that remembers the choice.

## Run it locally

Requires Node.js 20 or later.

```bash
npm ci
npm run dev       # development server
npm run build     # type-check and production build into dist/
npm run preview   # serve the production build
```

## Tech stack (Round 1)

- React 19, TypeScript, Vite
- Hand-written CSS, inline SVG and one canvas animation; no UI, chart or animation library
- Google Fonts: Anek Bangla (Bangla and Latin), Martian Mono (serial numbers and figures)
- Browser Speech Synthesis for read-aloud (built into the browser; no AI service is called)
- Hosted as a static site on Vercel

## Planned for the build phase (11–20 Dec 2026)

Nothing below exists in this repository yet; it is the plan the team will build during the official window.

- A backend and database to store a business's records securely
- Forecasting of daily cash balance from the business's own history
- Bangla and Banglish voice and photo input turned into draft entries that the owner confirms
- Loan cost calculation from the lender's stated terms
- Every AI tool or API used will be listed in the section below when it is added

## AI tools and external services used

| Tool | Used for |
| --- | --- |
| Claude Code (Anthropic) | Helped write the prototype's interface code and this README, under the team's direction and review |
| Google Fonts | Web fonts |
| Browser speech synthesis | Read-aloud on each screen (the phone's built-in voice; not an AI service) |
| Vercel | Static hosting |

The prototype itself contains no AI model and makes no calls to any AI service. All numbers, names and messages in it are sample data.

## Competition rules compliance

- This repository was created on 26 November 2026 for Aethermind 2026; it contains no code from earlier projects.
- Before 11 December 2026, 12:00 PM, it contains only the static front-end prototype and documentation.
- Licensed under MIT (see [LICENSE](LICENSE)).

## License

[MIT](LICENSE) © 2026 Team Kemon Dilam Bondhura
