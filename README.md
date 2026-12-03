# Forecash — See tomorrow's cash today

Forecash is an AI cash-flow copilot for small and growing businesses in Bangladesh. It warns an owner **weeks before cash runs short**, builds a rescue plan from the business's own records, and shows the **true cost of every loan** — in Bangla, Banglish or English. It never moves money.

> **Status: Round 1 static prototype.** Everything you see runs in the browser with sample data for one fictional business ("Rahim Garments"). There is **no backend, no database, no API and no AI model** in this repository yet. These will be built during the official Aethermind 2026 build window (11–20 December 2026).

- **Team:** Kemon Dilam Bondhura
- **Competition:** BRAC Aethermind 2026 · Fintech track
- **SDG focus:** 8.3 (productive activities, entrepreneurship and growth of micro, small and medium enterprises, including access to financial services). Also supports 8.2 and 9.3.

## The problem

Most small businesses in Bangladesh keep records in notebooks, SMS alerts and memory. They find out about a cash shortage on the day a supplier bill or salary is due. Then they borrow in a hurry, often from expensive sources whose real yearly cost is hidden behind "flat" rates.

## What the prototype shows

The landing page and every app screen share one green-neon design, in **dark** and **light** mode. Neon always carries meaning: green for your cash and forecast, lime for the main action, red for danger. Motion switches off for people who prefer reduced motion. Inside the app each screen shows one main thing first; details wait in folds that open with a tap.

Built for owners who may not read comfortably: every key fact comes as **a picture, a colour, a big number and a voice**.

| Screen | What it demonstrates |
| --- | --- |
| **Landing** | One continuous 3D world. Cash is a river of light whose height is the sample shop's real 30-day forecast: it falls away on 4 December, a three-step plan opens a second river, a loan stone turns from "9% flat" to its 17.5% true yearly cost, and the passport gate opens. Ribbons of light then carry a glass map of Bangladesh, the month ahead, a glass orb, a steel shield, behind five things you can try, a loan calculator, a plain explanation of what happens behind one sentence, and common questions. At the end all the light gathers in one gold coin, and from it the road climbs, turns and points ahead: the Forecash logo. While the page loads, the logo draws itself and then flies to its place in the menu; a tap skips it. A still picture of the scene stays if the phone has no WebGL or is saving data |
| **Get the app** | An Android app to download, with three pictures showing what to tap; on an iPhone, how to add it to the home screen; on a computer, a QR code for the phone |
| **Today** | Cash in hand, the next 7 or 30 days, the one alert that matters, and decisions shown one card at a time |
| **Add records** | Picture tiles and taka notes to tap, so an amount needs no typing or reading; a Banglish voice note, bill photo, khata page, payment SMS, pasted wallet message or statement turned into drafts; a fake-payment SMS caught |
| **Ask your books** | Questions in Bangla, Banglish or English, answered from the sample records with the sources listed |
| **Look ahead** | The lowest day in the next 30, a "what if a customer pays late?" slider, rescue plans A and B, an early-collection planner and an Eid cash plan |
| **Customers** | Who owes what, the chance of full payment, a polite reminder in Bangla or English, payment matching, and a new due with a preview of what the customer would receive |
| **Shop counter** | A sample payment arrives and the phone says who paid and how much; money taken home is kept apart from the shop's |
| **Goal boxes** | Glass boxes for Eid, a machine or a bad day that fill as you tap notes; what you set aside leaves the forecast at once |
| **Stock** | Shelves that empty as you sell, days left at your usual pace, and "can I refill?" checked against every coming day |
| **Month story** | November in six full-screen cards |
| **Bills to pay** | Supplier bills, a possible duplicate flagged, two-person approval, and a letter asking for more time |
| **Salaries** | Staff pay, an Eid bonus preview, and what the employee's payslip looks like |
| **Loans** | Offers compared by true yearly cost, an offer reader, a Murabaha converter, and which offers cover the gap |
| **Research** | Three questions, then the shops nearby on a map, where you are ahead or behind, what to do and what not to do with the monthly effect in taka, the first day your cash can carry the idea, and the source and date of every fact |
| **Insights** | Margins and break-even, a price test, growth, a business score, market watch and three ways forward |
| **Passport** | A signed summary of the owner's cash discipline, its expiry and revoke flow, and what a lender sees |
| **Alerts** | An inbox with one action per alert, and the rules for when Forecash speaks up |
| **Activity history** | A linked history where corrections keep the old value visible |
| **Settings**, **Business setup** | Team roles, privacy, data and connections; a five-step setup |

The **one-minute tour** walks through the real screens, points at the real thing and reads each step aloud. What you do is remembered while the page is open (in memory only), so a sale at the counter or an accepted plan shows up on the other screens; reloading starts the sample shop again. A **How does this work?** button explains what the phone, the planned server and the owner each do.

`Ctrl K` opens a search for every screen. All flows are scripted front-end mockups: nothing is sent, stored on a server or calculated by an AI model.

Every screen has a **Listen** button that reads its key fact aloud. Bangla plays short recorded clips that ship with the site, because many phones have no Bangla voice; English uses a voice installed on the device (voices that work over the internet are skipped). No data leaves the device. There is also a Bangla/English switch and a light/dark switch that remembers the choice.

## Run it locally

Requires Node.js 20 or later.

```bash
npm ci
npm run dev       # development server
npm run build     # type-check and production build into dist/
npm run preview   # serve the production build
```

## The Android app

`public/forecash.apk` is the same front end inside a small Android shell (Android 7 or newer, about 3 MB). It opens straight into the app, works without internet and asks for no permissions. It is a prototype with the same sample data, signed by the team and not listed on the Play Store, so Android asks once before installing it.

The shell is one Java file and a manifest in [`android/`](android), packed with Google's command-line tools (no Gradle). To rebuild it, set the five variables named at the top of [`android/build.mjs`](android/build.mjs), then:

```bash
npm run build && npm run apk && npm run build
```

The signing key is not in this repository, so a build of your own must be signed with your own key.

## Tech stack (Round 1)

- React 19, TypeScript, Vite
- three.js (MIT) for the 3D world, loaded only on the landing page; the scene and its shaders are written in code, with no bought or downloaded models
- The outline of Bangladesh is simplified from Natural Earth (public domain)
- Hand-written CSS and inline SVG; no UI or chart library
- Fonts: Anek Bangla and Martian Mono (SIL Open Font License), cut down to the letters used and served from the site itself
- The first screen is drawn into `index.html` at build time, so it appears before any script runs
- A web app manifest, so the site can be added to a home screen
- Read-aloud: recorded Bangla clips in `public/voice`, and the browser's own Speech Synthesis for English
- Hosted as a static site on Vercel

## Planned for the build phase (11–20 Dec 2026)

Nothing below exists in this repository yet; it is the plan the team will build during the official window.

- A backend and database to store a business's records securely
- Forecasting of daily cash balance from the business's own history
- Bangla and Banglish voice and photo input turned into draft entries that the owner confirms
- Loan cost calculation from the lender's stated terms
- Business research: an AI search of public pages for similar shops nearby, with the source and date of every fact; our own code works out what each move earns or loses
- A signed cash-flow passport with a QR check
- Every AI tool or API used will be listed in the section below when it is added

## AI tools and external services used

| Tool | Used for |
| --- | --- |
| Claude Code (Anthropic) | Helped write the interface code, the 3D scene, the Android shell, the logo drawing, the sample data, this README and the pitch deck, under the team's direction and review |
| Microsoft neural voice `bn-BD-NabanitaNeural`, through the `edge-tts` tool | **AI-generated voice:** the Bangla read-aloud clips in `public/voice` were made with it once, before publishing. The site itself does not call it |
| The device's own speech synthesis | English read-aloud, and Bangla text with no recorded clip. Only voices installed on the device are used |
| Vercel | Static hosting |

The prototype itself contains no AI model and makes no calls to any AI service. No page or screen contacts any server other than the one that hosts these files: there are no analytics, trackers, uptime monitors or outside scripts. The pictures in `public/poster` are photographs of the site's own 3D scene, not AI-generated images. All numbers, names and messages in it are sample data.

## Competition rules compliance

- This repository was created on 26 November 2026 for Aethermind 2026; it contains no code from earlier projects.
- Before 11 December 2026, 12:00 PM, it contains only the static front-end prototype and documentation.
- Licensed under MIT (see [LICENSE](LICENSE)).

## License

[MIT](LICENSE) © 2026 Team Kemon Dilam Bondhura
