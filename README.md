<div align="center">

<a href="https://forecash-bd.vercel.app"><img src="docs/assets/hero.webp" width="100%" alt="Forecash. See tomorrow's cash today. A cash-flow copilot for small businesses in Bangladesh."></a>

[![Live prototype: open](https://img.shields.io/badge/Live_prototype-open-39ff8f?style=for-the-badge&labelColor=063d27)](https://forecash-bd.vercel.app)
[![Android app: 1.3](https://img.shields.io/badge/Android_app-1.3-5cf5dd?style=for-the-badge&labelColor=063d27)](https://github.com/Pranto-404/Forecash/releases/latest)
[![SDG target: 8.3](https://img.shields.io/badge/SDG_target-8.3-c9ff4a?style=for-the-badge&labelColor=063d27)](#sdg-focus)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffd15c?style=for-the-badge&labelColor=063d27)](LICENSE)

[![Build](https://github.com/Pranto-404/Forecash/actions/workflows/build.yml/badge.svg)](https://github.com/Pranto-404/Forecash/actions/workflows/build.yml)
![React 19](https://img.shields.io/badge/React-19-0fb98f?style=flat-square&labelColor=063d27&logo=react&logoColor=c9ff4a)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-0fb98f?style=flat-square&labelColor=063d27&logo=typescript&logoColor=c9ff4a)
![three.js 0.179](https://img.shields.io/badge/three.js-0.179-0fb98f?style=flat-square&labelColor=063d27&logo=threedotjs&logoColor=c9ff4a)
![Vite 7](https://img.shields.io/badge/Vite-7-0fb98f?style=flat-square&labelColor=063d27&logo=vite&logoColor=c9ff4a)
![Trackers none](https://img.shields.io/badge/Trackers-none-0fb98f?style=flat-square&labelColor=063d27)

**[Open the prototype](https://forecash-bd.vercel.app)** &nbsp;·&nbsp;
**[One-minute tour](https://forecash-bd.vercel.app/#/app/today/tour)** &nbsp;·&nbsp;
**[How it works](#how-it-works)** &nbsp;·&nbsp;
**[Run it](#run-it-locally)** &nbsp;·&nbsp;
**[AI tools used](#ai-tools-and-external-services-used)** &nbsp;·&nbsp;
**[বাংলায় পড়ুন](README.bn.md)**

</div>

Forecash is an AI cash-flow copilot for small and growing businesses in Bangladesh. It warns an owner **weeks before cash runs short**, builds a rescue plan from the business's own records, and shows the **true cost of every loan**. It speaks Bangla, Banglish and English, and it never moves money..

| Team | Competition | Track | SDG target |
| :-: | :-: | :-: | :-: |
| **Kemon Dilam Bondhura** | BRAC Aethermind 2026 | Fintech and Financial Inclusion | **8.3**, also 8.2 and 9.3 |

> [!IMPORTANT]
> **Status: Round 1 static prototype.** Everything runs in the browser with sample data for one fictional shop. There is **no backend, no database, no API and no AI model** in this repository yet. They will be built in the official window, 11 to 20 December 2026.

## The whole idea in 22 seconds

The real 3D scene from the [landing page](https://forecash-bd.vercel.app), from the first coin to the last. The height of the river is the sample shop's 30-day forecast.

<a href="https://forecash-bd.vercel.app"><img src="docs/assets/river.webp" width="100%" alt="Animation: cash is a river of light that runs past a shop, falls into a red valley on 4 December, is lifted by a three-step plan, passes the true price of a loan and the passport gate, reaches the dawn, crosses a glass map of Bangladesh, and gathers in one gold coin from which the Forecash logo grows."></a>

## How it works

<p><img src="docs/assets/flow.svg" width="100%" alt="Five steps: say it or snap it, the owner checks, 30 days ahead, a rescue plan, a passport. The owner decides every step and Forecash never moves money."></p>

## What you can try

Four recordings of the real prototype, with made-up shops and numbers. Click one to open that screen.

<div align="center">

<a href="https://forecash-bd.vercel.app/#/app/add"><img src="docs/assets/voice.webp" width="49%" alt="Recording: a Banglish voice note about a week of spending becomes text and then five draft records, ready to check and save."></a>
<a href="https://forecash-bd.vercel.app/#/app/radar"><img src="docs/assets/ahead.webp" width="49%" alt="Recording: the 30-day outlook turns from red to green when plan A is chosen, and the three steps of the plan appear."></a>

<a href="https://forecash-bd.vercel.app/#/app/research"><img src="docs/assets/research.webp" width="49%" alt="Recording: the owner answers three questions, nearby shops appear on a small map with their prices, and a list says what to do and what not to do with the monthly effect in taka."></a>
<a href="https://forecash-bd.vercel.app/#/app/passport"><img src="docs/assets/passport.webp" width="49%" alt="Recording: the cash-flow passport with its QR code, then the view that a lender sees, with totals only."></a>

</div>

## Why it matters

Most small businesses keep their records in notebooks, SMS alerts and memory, so a cash shortage shows up **on the day** a bill or a salary is due. Then they borrow in a hurry, and a loan sold as "9% flat" for 12 months really costs about **17.5% a year**. Seen early, the same month looks like this:

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/forecast-light.svg">
  <img src="docs/assets/forecast-dark.svg" width="100%" alt="Line chart of the sample shop's cash for 30 days. If nothing changes, cash falls below zero on 4 December and is short by Tk 3,60,000 against the safe limit. With the plan it never goes below Tk 1,18,000.">
</picture>
</p>

## All 19 screens

<a href="https://forecash-bd.vercel.app/#/app/today"><img src="docs/assets/screens.svg" width="100%" alt="A moving wall of all 19 screens: Today, Add records, Ask your books, Look ahead, Customers, Shop counter, Goal boxes, Stock, Month story, Bills to pay, Salaries, Loans, Research, Insights, Passport, Alerts, Activity history, Settings and Business setup."></a>

<details>
<summary><b>What each screen shows, with a link to open it</b></summary>

<br>

| Screen | What it demonstrates |
| :-- | :-- |
| **[Today](https://forecash-bd.vercel.app/#/app/today)** | Cash in hand, the next 7 or 30 days, the one alert that matters, and decisions shown one card at a time |
| **[Add records](https://forecash-bd.vercel.app/#/app/add)** | Picture tiles and taka notes to tap, so an amount needs no typing or reading; voice note, bill photo, khata page, payment SMS, pasted message or statement turned into drafts; a fake-payment SMS caught |
| **[Ask your books](https://forecash-bd.vercel.app/#/app/assistant)** | Questions in Bangla, Banglish or English, answered from the sample records with the sources listed |
| **[Look ahead](https://forecash-bd.vercel.app/#/app/radar)** | The lowest day in the next 30, a late-payment slider, rescue plans A and B, an early-collection planner and an Eid cash plan |
| **[Customers](https://forecash-bd.vercel.app/#/app/customers)** | Who owes what, the chance of full payment, a polite reminder in Bangla or English, payment matching, and a new due with a preview of the customer's message |
| **[Shop counter](https://forecash-bd.vercel.app/#/app/counter)** | A sample payment arrives and the phone says who paid and how much; money taken home is kept apart from the shop's |
| **[Goal boxes](https://forecash-bd.vercel.app/#/app/goals)** | Glass boxes for Eid, a machine or a bad day that fill as you tap notes; what you set aside leaves the forecast at once |
| **[Stock](https://forecash-bd.vercel.app/#/app/stock)** | Shelves that empty as you sell, days left at your usual pace, and "can I refill?" checked against every coming day |
| **[Month story](https://forecash-bd.vercel.app/#/app/story)** | November in six full-screen cards |
| **[Bills to pay](https://forecash-bd.vercel.app/#/app/bills)** | Supplier bills, a possible duplicate flagged, two-person approval, and a letter asking for more time |
| **[Salaries](https://forecash-bd.vercel.app/#/app/payroll)** | Staff pay, an Eid bonus preview, and what the employee's payslip looks like |
| **[Loans](https://forecash-bd.vercel.app/#/app/loans)** | Offers compared by true yearly cost, an offer reader, a Murabaha converter, and which offers cover the gap |
| **[Research](https://forecash-bd.vercel.app/#/app/research)** | Nearby shops on a map, where you are ahead or behind, what to do and what not to do with the monthly effect in taka, and the source and date of every fact |
| **[Insights](https://forecash-bd.vercel.app/#/app/insights)** | Margins and break-even, a price test, growth, a business score, market watch and three ways forward |
| **[Passport](https://forecash-bd.vercel.app/#/app/passport)** | A signed summary of the owner's cash discipline, its expiry and revoke flow, and what a lender sees |
| **[Alerts](https://forecash-bd.vercel.app/#/app/alerts)** | An inbox with one action per alert, and the rules for when Forecash speaks up |
| **[Activity history](https://forecash-bd.vercel.app/#/app/activity)** | A linked history where corrections keep the old value visible |
| **[Settings](https://forecash-bd.vercel.app/#/app/settings)** | Team roles, privacy, data and connections |
| **[Business setup](https://forecash-bd.vercel.app/#/app/setup)** | Five short steps to describe a shop |

The [landing page](https://forecash-bd.vercel.app) adds five things to try, a loan calculator, a plain explanation of what happens behind one sentence, and common questions.

</details>

All flows are scripted front-end mockups: nothing is sent, stored on a server or calculated by an AI model.

## Made for owners who may not read

<img src="docs/assets/showcase.webp" width="100%" alt="The Today screen on a computer, half in the dark theme and half in the light one, next to two phones with the app in Bangla.">

Every key fact comes as **a picture, a colour, a big number and a voice**. One tap switches every screen between Bangla and English. A **Listen** button on every screen reads the main fact aloud, with Bangla clips that ship with the site. Each screen shows one main thing, and the rest waits in folds. Green is your cash, lime is the main action and red is danger, always with an icon and a word. Both themes ship, and motion switches off for people who prefer less.

## What exists today, and what comes next

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/architecture-light.svg">
  <img src="docs/assets/architecture-dark.svg" width="100%" alt="Two columns. In this repository today: landing page, app with 19 screens, Listen button, Android app, sample data. To be built from 11 to 20 December: server and database, forecast engine, voice and photo reader, market research, signed passport.">
</picture>
</p>

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/roadmap-light.svg">
  <img src="docs/assets/roadmap-dark.svg" width="100%" alt="Roadmap: 26 November repository created, 4 December prototype live, 5 December Round 1, 11 to 20 December build window, 21 December demo day.">
</picture>
</p>

<details>
<summary><b>The full plan for the build window</b></summary>

<br>

Nothing in this list exists in the repository yet.

- [ ] A backend and database that store a business's records securely
- [ ] A daily cash forecast from the business's own history
- [ ] Bangla and Banglish voice and photo input turned into drafts that the owner confirms
- [ ] Loan cost worked out from the lender's stated terms
- [ ] Business research: an AI search of public pages for similar shops nearby, with the source and date of every fact, while our own code works out what each move earns or loses
- [ ] A signed cash-flow passport with a QR check
- [ ] Every AI tool or API listed [below](#ai-tools-and-external-services-used) when it is added

</details>

## Run it locally

You need [Node.js](https://nodejs.org) 20 or later. There are no keys, accounts or environment variables to set.

```bash
git clone https://github.com/Pranto-404/Forecash.git
cd Forecash
npm ci
npm run dev
```

`npm run build` checks the types and builds the site into `dist/`, and `npm run preview` serves that build.

<details>
<summary><b>Where things are</b></summary>

```text
Forecash
├── index.html            first screen, opening logo and theme colours
├── src
│   ├── screens           landing page and the 19 app screens
│   ├── components        chart, icons, tour, search, "How does this work?"
│   ├── world             the 3D scene: road, coins, map, glass and shaders
│   ├── data.ts           the sample shop, and the sums behind forecast and plans
│   ├── live.ts           what you do in the app, kept in memory only
│   ├── i18n.tsx          English and Bangla
│   ├── speak.ts          the Listen button
│   └── prerender.tsx     draws the first screen into the page at build time
├── public
│   ├── voice             recorded Bangla clips
│   ├── poster            photographs of the 3D scene, shown before it loads
│   └── forecash.apk      the Android app
├── android               the Android shell and its build script
└── docs                  product brief and the pictures in this README
```

</details>

### The Android app

Get it from the [latest release](https://github.com/Pranto-404/Forecash/releases/latest) or the [**Get the app**](https://forecash-bd.vercel.app/#get) button. It is the same front end with the same sample data: about 3 MB, Android 7 or newer, no permissions, no internet needed. It is signed by the team and is not on the Play Store, so Android asks once before installing it. On an iPhone, add the site to the home screen.

<details>
<summary><b>Build the Android app yourself</b></summary>

<br>

The shell is one Java file and a manifest in [`android/`](android), packed with Google's command-line tools and no Gradle. Set the five variables named at the top of [`android/build.mjs`](android/build.mjs), then run:

```bash
npm run build && npm run apk && npm run build
```

The signing key is not in this repository, so your build must be signed with your own key.

</details>

## Tech stack

| Part | Choice |
| :-- | :-- |
| **Interface** | React 19, TypeScript and Vite, with hand-written CSS and inline SVG. No UI or chart library |
| **3D** | three.js (MIT), loaded only on the landing page. The scene and shaders are written in code, with no bought or downloaded models |
| **Map and fonts** | Natural Earth outline (public domain); Anek Bangla and Martian Mono (SIL Open Font License), served from the site itself |
| **Speed** | The first screen is drawn into `index.html` at build time, so it appears before any script runs |
| **Voice** | Recorded Bangla clips in `public/voice`, and the device's own speech for English |
| **Hosting** | Static files on Vercel |

> [!NOTE]
> **Privacy.** No page contacts any server other than the one that hosts these files. There are no analytics, trackers, uptime monitors or outside scripts. What you do in the app stays in the page's memory and is gone after a reload.

## SDG focus

**Target 8.3** supports productive activities, entrepreneurship, and the growth of micro, small and medium enterprises, including through access to financial services.

| Target | How Forecash is meant to support it |
| :-- | :-- |
| **8.3** | Cash gaps are seen early, so a shop can keep trading and keep its staff. The passport gives owners without a bank history something a lender can check |
| **8.2** | Better decisions on stock, price and timing, from records the owner already makes |
| **9.3** | Fairer access to credit for small enterprises, with the true yearly cost shown first |

## AI tools and external services used

| Tool | Used for |
| :-- | :-- |
| **Claude Code** (Anthropic) | Helped write the interface code, the 3D scene, the Android shell, the logo drawing, the sample data, this README with its diagrams, and the pitch deck. The team did the idea, research, design decisions, testing and review, and worked on the code alongside it |
| **Microsoft neural voice** `bn-BD-NabanitaNeural`, through the `edge-tts` tool | **AI-generated voice:** the Bangla read-aloud clips in `public/voice` were made with it once, before publishing. The site itself does not call it |
| **VoiceStudio** (OmniVoice model by k2-fsa, Han Zhu and coauthors, CC-BY-NC; tokenizer by Boson AI and Meta) | **AI-generated audio:** the English narration of the Round 1 video. Not used in the app |
| **three.js, Adobe After Effects, Python, FFmpeg**, with help from **Claude Code** | The Round 1 video: 3D scenes, motion graphics, editing, music and sound effects, made by the team. The app screens are recordings of this prototype with sample data |
| **The device's own speech** | English read-aloud, and Bangla text with no recorded clip. Only voices installed on the device are used |
| **Vercel** | Static hosting |

The prototype contains no AI model and makes no calls to any AI service. The pictures in `public/poster`, and the banner and recordings in this README, are captures of the prototype itself, not AI-generated images. All numbers, names and messages are sample data.

## Competition rules

- This repository was created on 26 November 2026 for Aethermind 2026. It contains no code from earlier projects.
- Before 11 December 2026, 12:00 PM, it contains only the static front-end prototype and documentation.
- It is open source under the MIT License.

## Contributing and license

Found a mistake, or have an idea from a real shop? Read [CONTRIBUTING.md](CONTRIBUTING.md) or [open an issue](https://github.com/Pranto-404/Forecash/issues/new/choose). Report security problems privately, as [SECURITY.md](SECURITY.md) explains. The product brief is in [docs/PRODUCT.md](docs/PRODUCT.md), and changes are listed in [CHANGELOG.md](CHANGELOG.md).

[MIT](LICENSE) © 2026 Team Kemon Dilam Bondhura

<div align="center">
<br>
<a href="https://forecash-bd.vercel.app"><img src="docs/assets/logo.svg" width="56" alt="Forecash"></a>

**See tomorrow's cash today**

[Back to top](#readme)

</div>
