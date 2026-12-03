<div align="center">

<a href="https://forecash-bd.vercel.app"><img src="docs/assets/hero.webp" width="100%" alt="Forecash. See tomorrow's cash today. A cash-flow copilot for small businesses in Bangladesh."></a>

<br>

[![Live prototype](https://img.shields.io/badge/Live_prototype-open-39ff8f?style=for-the-badge&labelColor=07110c)](https://forecash-bd.vercel.app)
[![Android app](https://img.shields.io/badge/Android_app-1.3-39ff8f?style=for-the-badge&labelColor=07110c)](https://github.com/Pranto-404/Forecash/releases/latest)
[![SDG target](https://img.shields.io/badge/SDG_target-8.3-c9ff4a?style=for-the-badge&labelColor=07110c)](#sdg-focus)
[![License](https://img.shields.io/badge/License-MIT-f1fbf5?style=for-the-badge&labelColor=07110c)](LICENSE)

[![Build](https://github.com/Pranto-404/Forecash/actions/workflows/build.yml/badge.svg)](https://github.com/Pranto-404/Forecash/actions/workflows/build.yml)
![React 19](https://img.shields.io/badge/React-19-7dffb9?style=flat-square&labelColor=07110c&logo=react&logoColor=7dffb9)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-7dffb9?style=flat-square&labelColor=07110c&logo=typescript&logoColor=7dffb9)
![three.js 0.179](https://img.shields.io/badge/three.js-0.179-7dffb9?style=flat-square&labelColor=07110c&logo=threedotjs&logoColor=7dffb9)
![Vite 7](https://img.shields.io/badge/Vite-7-7dffb9?style=flat-square&labelColor=07110c&logo=vite&logoColor=7dffb9)
![Trackers: none](https://img.shields.io/badge/Trackers-none-7dffb9?style=flat-square&labelColor=07110c)

**[Open the prototype](https://forecash-bd.vercel.app)** &nbsp;·&nbsp;
**[One-minute tour](https://forecash-bd.vercel.app/#/app/today/tour)** &nbsp;·&nbsp;
**[How it works](#how-it-works)** &nbsp;·&nbsp;
**[All screens](#all-19-screens)** &nbsp;·&nbsp;
**[Run it](#run-it-locally)** &nbsp;·&nbsp;
**[বাংলায় পড়ুন](README.bn.md)**

</div>

<br>

Forecash is an AI cash-flow copilot for small and growing businesses in Bangladesh. It warns an owner **weeks before cash runs short**, builds a rescue plan from the business's own records, and shows the **true cost of every loan**. It speaks Bangla, Banglish and English, and it never moves money.

> [!IMPORTANT]
> **Status: Round 1 static prototype.** Everything runs in the browser with sample data for one fictional shop, "Rahim Garments". There is **no backend, no database, no API and no AI model** in this repository yet. They will be built in the official Aethermind 2026 window, 11 to 20 December 2026.

<table>
<tr><td><b>Team</b></td><td>Kemon Dilam Bondhura</td></tr>
<tr><td><b>Competition</b></td><td>BRAC Aethermind 2026</td></tr>
<tr><td><b>Track</b></td><td>Fintech and Financial Inclusion</td></tr>
<tr><td><b>SDG target</b></td><td>8.3, with support for 8.2 and 9.3</td></tr>
<tr><td><b>Live prototype</b></td><td><a href="https://forecash-bd.vercel.app">forecash-bd.vercel.app</a></td></tr>
</table>

<details>
<summary><b>Table of contents</b></summary>

- [The problem](#the-problem)
- [The idea in 13 seconds](#the-idea-in-13-seconds)
- [How it works](#how-it-works)
- [What you can try](#what-you-can-try)
- [All 19 screens](#all-19-screens)
- [Made for owners who may not read](#made-for-owners-who-may-not-read)
- [What exists today, and what comes next](#what-exists-today-and-what-comes-next)
- [Run it locally](#run-it-locally)
- [The Android app](#the-android-app)
- [Tech stack](#tech-stack)
- [SDG focus](#sdg-focus)
- [AI tools and external services used](#ai-tools-and-external-services-used)
- [Competition rules](#competition-rules)
- [Contributing and license](#contributing-and-license)

</details>

## The problem

Most small businesses in Bangladesh keep their records in notebooks, SMS alerts and memory. They find out about a cash shortage **on the day** a supplier bill or a salary is due. Then they borrow in a hurry, often from a source whose real yearly cost is hidden behind a "flat" rate. A loan sold as "9% flat" for 12 months really costs about **17.5% a year**.

The same month looks very different when the gap is seen early:

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/forecast-light.svg">
  <img src="docs/assets/forecast-dark.svg" width="100%" alt="Line chart of the sample shop's cash for 30 days. If nothing changes, cash falls below zero on 4 December and is short by Tk 3,60,000 against the safe limit. With the plan it never goes below Tk 1,18,000.">
</picture>
</p>

## The idea in 13 seconds

This is the real 3D scene from the [landing page](https://forecash-bd.vercel.app). The height of the river is the sample shop's 30-day forecast.

<a href="https://forecash-bd.vercel.app"><img src="docs/assets/river.webp" width="100%" alt="Animation: cash is a river of light that runs past a shop, falls into a red valley on 4 December, is lifted by a three-step plan, passes through the passport gate and reaches the dawn."></a>

## How it works

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/flow-light.svg">
  <img src="docs/assets/flow-dark.svg" width="100%" alt="Five steps: say it or snap it, the owner checks, 30 days ahead, a rescue plan, a passport. The owner decides every step and Forecash never moves money.">
</picture>
</p>

| Promise | What it means in the product |
| :-- | :-- |
| **The owner decides** | Forecash only writes drafts. Nothing is saved, sent or accepted without a clear yes. |
| **It never moves money** | No payment is ever started from Forecash. |
| **Exact numbers, plain words** | Every plan shows its maths, and every loan shows its true yearly cost. |
| **Records people already make** | Voice, photo and SMS come first. Forms come last. |

## What you can try

Each picture below is a recording of the real prototype. Click one to open that screen.

### Say it: one voice note becomes five records

<a href="https://forecash-bd.vercel.app/#/app/add"><img src="docs/assets/voice.webp" width="100%" alt="Recording: a Banglish voice note about a week of spending becomes text and then five draft records, ready to check and save."></a>

A sample Banglish note about a whole week is split into five drafts with the right days and amounts. The same screen takes a bill photo, a khata page, a payment SMS, a pasted wallet message or a bank statement, and it catches a fake payment SMS.

### See it coming: the gap shows up weeks early

<a href="https://forecash-bd.vercel.app/#/app/radar"><img src="docs/assets/ahead.webp" width="100%" alt="Recording: the 30-day outlook turns from red to green when plan A is chosen, and the three steps of the plan appear."></a>

The sample shop is short by Tk 3,60,000. Plan A closes the whole gap: collect one payment early, split one bill, and take the cheapest loan that fits. A slider asks "what if a customer pays even later?", and plan B works without a loan.

### Know your market: who sells near you, and what to do about it

<a href="https://forecash-bd.vercel.app/#/app/research"><img src="docs/assets/research.webp" width="100%" alt="Recording: the owner answers three questions, nearby shops appear on a small map with their prices, and a list says what to do and what not to do with the monthly effect in taka."></a>

Three questions, then the shops nearby, where you are ahead or behind, and what each idea earns or loses in a month. Every idea is checked against the shop's cash, so it also says the first day you can afford it. The shops and prices in the prototype are made-up samples.

### Prove it: a passport a lender can check

<a href="https://forecash-bd.vercel.app/#/app/passport"><img src="docs/assets/passport.webp" width="100%" alt="Recording: the cash-flow passport with its QR code, then the view that a lender sees, with totals only."></a>

Ninety days of cash discipline on one signed page, with an expiry date and a way to revoke it. The lender sees totals only: no transactions, no customer names, no phone numbers.

## All 19 screens

Click any screen to open it live.

<div align="center">

<a href="https://forecash-bd.vercel.app/#/app/today"><img src="docs/assets/screens/today.webp" width="18%" alt="Today"></a>
<a href="https://forecash-bd.vercel.app/#/app/customers"><img src="docs/assets/screens/customers.webp" width="18%" alt="Customers"></a>
<a href="https://forecash-bd.vercel.app/#/app/loans"><img src="docs/assets/screens/loans.webp" width="18%" alt="Loans"></a>
<a href="https://forecash-bd.vercel.app/#/app/goals"><img src="docs/assets/screens/goals.webp" width="18%" alt="Goal boxes"></a>
<a href="https://forecash-bd.vercel.app/#/app/stock"><img src="docs/assets/screens/stock.webp" width="18%" alt="Stock"></a>

<a href="https://forecash-bd.vercel.app/#/app/story"><img src="docs/assets/screens/story.webp" width="18%" alt="Month story"></a>
<a href="https://forecash-bd.vercel.app/#/app/payroll"><img src="docs/assets/screens/payroll.webp" width="18%" alt="Salaries"></a>
<a href="https://forecash-bd.vercel.app/#/app/insights"><img src="docs/assets/screens/insights.webp" width="18%" alt="Insights"></a>
<a href="https://forecash-bd.vercel.app/#/app/counter"><img src="docs/assets/screens/counter.webp" width="18%" alt="Shop counter"></a>
<a href="https://forecash-bd.vercel.app/#/app/assistant"><img src="docs/assets/screens/assistant.webp" width="18%" alt="Ask your books"></a>

</div>

<details>
<summary><b>The other nine screens in pictures</b></summary>

<br>

<div align="center">

<a href="https://forecash-bd.vercel.app/#/app/add"><img src="docs/assets/screens/add.webp" width="18%" alt="Add records"></a>
<a href="https://forecash-bd.vercel.app/#/app/radar"><img src="docs/assets/screens/radar.webp" width="18%" alt="Look ahead"></a>
<a href="https://forecash-bd.vercel.app/#/app/research"><img src="docs/assets/screens/research.webp" width="18%" alt="Research"></a>
<a href="https://forecash-bd.vercel.app/#/app/passport"><img src="docs/assets/screens/passport.webp" width="18%" alt="Passport"></a>
<a href="https://forecash-bd.vercel.app/#/app/bills"><img src="docs/assets/screens/bills.webp" width="18%" alt="Bills to pay"></a>

<a href="https://forecash-bd.vercel.app/#/app/alerts"><img src="docs/assets/screens/alerts.webp" width="18%" alt="Alerts"></a>
<a href="https://forecash-bd.vercel.app/#/app/activity"><img src="docs/assets/screens/activity.webp" width="18%" alt="Activity history"></a>
<a href="https://forecash-bd.vercel.app/#/app/settings"><img src="docs/assets/screens/settings.webp" width="18%" alt="Settings"></a>
<a href="https://forecash-bd.vercel.app/#/app/setup"><img src="docs/assets/screens/setup.webp" width="18%" alt="Business setup"></a>

</div>

</details>

<details open>
<summary><b>What each screen shows</b></summary>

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

</details>

The [landing page](https://forecash-bd.vercel.app) adds five things to try, a loan calculator, a plain explanation of what happens behind one sentence, and common questions. All flows are scripted front-end mockups: nothing is sent, stored on a server or calculated by an AI model.

## Made for owners who may not read

Every key fact comes as **a picture, a colour, a big number and a voice**.

<p>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/desktop-light.webp">
  <img src="docs/assets/desktop-dark.webp" width="100%" alt="The Today screen on a computer: cash in hand, the warning for 4 December and the next 30 days. The picture follows your GitHub theme, light or dark.">
</picture>
</p>

<div align="center">

<img src="docs/assets/screens/today-bn.webp" width="30%" alt="The Today screen in Bangla">
&nbsp;
<img src="docs/assets/screens/radar-bn.webp" width="30%" alt="The Look ahead screen in Bangla">
&nbsp;
<img src="docs/assets/screens/today.webp" width="30%" alt="The Today screen in English">

</div>

- **Bangla and English.** One tap switches every screen, numbers included.
- **A Listen button on every screen.** Bangla plays short recorded clips that ship with the site, because many phones have no Bangla voice.
- **One main thing per screen.** Details wait in folds that open with a tap.
- **Colour always has a meaning.** Green is your cash, lime is the main action, red is danger. Each also has an icon and a word.
- **Light, dark and calm.** Both themes ship, and motion switches off for people who prefer less.
- **A one-minute tour** reads each step aloud, and `Ctrl K` finds any screen.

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

**Planned for the build window.** Nothing in this list exists in the repository yet.

- [ ] A backend and database that store a business's records securely
- [ ] A daily cash forecast from the business's own history
- [ ] Bangla and Banglish voice and photo input turned into drafts that the owner confirms
- [ ] Loan cost worked out from the lender's stated terms
- [ ] Business research: an AI search of public pages for similar shops nearby, with the source and date of every fact, while our own code works out what each move earns or loses
- [ ] A signed cash-flow passport with a QR check
- [ ] Every AI tool or API listed [below](#ai-tools-and-external-services-used) when it is added

## Run it locally

You need [Node.js](https://nodejs.org) 20 or later. There are no keys, accounts or environment variables to set.

```bash
git clone https://github.com/Pranto-404/Forecash.git
cd Forecash
npm ci
npm run dev
```

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Starts the development server |
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm run preview` | Serves the production build |
| `npm run apk` | Packs the last build into the Android app ([details](#the-android-app)) |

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

## The Android app

Download it from the [latest release](https://github.com/Pranto-404/Forecash/releases/latest) or from the [**Get the app**](https://forecash-bd.vercel.app/#get) button on the site.

<table>
<tr><td><b>Works on</b></td><td>Android 7 or newer</td></tr>
<tr><td><b>Size</b></td><td>About 3 MB</td></tr>
<tr><td><b>Permissions</b></td><td>None</td></tr>
<tr><td><b>Internet</b></td><td>Not needed</td></tr>
<tr><td><b>Content</b></td><td>The same front end and the same sample data</td></tr>
</table>

It is signed by the team and is not on the Play Store, so Android asks once before installing it. On an iPhone, add the site to the home screen instead.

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
| **Interface** | React 19, TypeScript, Vite. Hand-written CSS and inline SVG, with no UI or chart library |
| **3D** | three.js (MIT), loaded only on the landing page. The scene and its shaders are written in code, with no bought or downloaded models |
| **Map** | The outline of Bangladesh, simplified from Natural Earth (public domain) |
| **Fonts** | Anek Bangla and Martian Mono (SIL Open Font License), cut down to the letters used and served from the site itself |
| **First screen** | Drawn into `index.html` at build time, so it appears before any script runs |
| **Voice** | Recorded Bangla clips in `public/voice`, and the browser's own speech for English |
| **Phone** | A web app manifest for the home screen, and a small Android shell |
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
| **Claude Code** (Anthropic) | Helped write the interface code, the 3D scene, the Android shell, the logo drawing, the sample data, this README with its diagrams, and the pitch deck, under the team's direction and review |
| **Microsoft neural voice** `bn-BD-NabanitaNeural`, through the `edge-tts` tool | **AI-generated voice:** the Bangla read-aloud clips in `public/voice` were made with it once, before publishing. The site itself does not call it |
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
