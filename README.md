# Forecash — See tomorrow's cash today

Forecash is an AI cash-flow copilot for small and growing businesses in Bangladesh. It warns an owner **weeks before cash runs short**, builds a rescue plan from the business's own records, and shows the **true cost of every loan** — in Bangla, Banglish or English. It never moves money.

> **Status: Round 1 static prototype.** Everything you see runs in the browser with sample data for one fictional business ("Rahim Garments"). There is **no backend, no database, no API and no AI model** in this repository yet. These will be built during the official Aethermind 2026 build window (11–20 December 2026).

- **Team:** Kemon Dilam Bondhura
- **Competition:** BRAC Aethermind 2026 · Fintech track
- **SDG focus:** 8.3 (productive activities, entrepreneurship and growth of micro, small and medium enterprises, including access to financial services). Also supports 8.2 and 9.3.

## The problem

Most small businesses in Bangladesh keep records in notebooks, SMS alerts and memory. They find out about a cash shortage on the day a supplier bill or salary is due. Then they borrow in a hurry, often from expensive sources whose real yearly cost is hidden behind "flat" rates.

## What the prototype shows

Forecash is designed as one object: the carbon-copy **cash memo book** every Bangladeshi shop already writes in. Each record is a memo, the next 30 days show through as the carbon impression underneath, and the day cash runs short is **stamped**. The landing page and every app screen share this design, in a **light mode** (the memo's top copy) and a **dark mode** (the carbon sheet).

Built for owners who may not read comfortably: every key fact comes as **a picture, a colour, a big number and a voice**.

| Screen | What it demonstrates |
| --- | --- |
| **Landing** | The memo pad: headline, today's cash slip, and a scrubbable 30-day carbon strip with the shortfall stamped |
| **Today** | One huge cash figure, a SHORT stamp, read-aloud briefing, the 30-day strip, this month's ledger |
| **Add records** | Picture tiles (sale, rent, transport, electricity, wages, tea) for non-readers; a Banglish voice note turned into memos that tear off along the perforation; bill photo and bKash/Nagad SMS (all scripted) |
| **Cash radar** | A "what if a customer pays late?" slider that moves the forecast live; rescue plans A and B |
| **Customers** | A dues book with stamps by payment habit, and a polite reminder in Bangla or English |
| **Loans** | Offers compared by true yearly cost; the "9% flat" trap stamped |
| **Insights** | Margins, market watch and three ways forward |
| **Passport** | A certified carbon copy of the owner's cash discipline, checkable by QR |
| **Alerts** | Stamped notices and how alerts behave |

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
- Hand-written CSS and inline SVG (charts, icons, stamps); no UI or chart library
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
