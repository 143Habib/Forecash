# Contributing to Forecash

Thank you for helping. Issues in Bangla, Banglish or English are all welcome.

## While the competition is running

Forecash is an entry in BRAC Aethermind 2026, so until demo day on 21 December 2026 the code is written by the team only. Please send **issues rather than code** until then. After that, pull requests are open to everyone.

## Set up

You need Node.js 20 or later.

```bash
npm ci
npm run dev
```

Run `npm run build` before you send a change. It checks the types and builds the site, and the same check runs on GitHub.

## What a good change looks like

1. **The owner decides.** Nothing is saved, sent or accepted without a clear yes, and Forecash never moves money.
2. **Hear it, see it, tap it.** A key fact needs an icon, a colour, a number and a Listen button. Colour alone is never enough.
3. **One main thing per screen.** Details go in a fold.
4. **Both languages, both themes.** Check English and Bangla, dark and light, on a 360 px phone and on a computer.
5. **Plain words.** Write as you would speak to a shopkeeper.
6. **Sample data only.** Never add a real person's name, number or records.
7. **No trackers and no outside calls** from the page.

If you change a Bangla sentence that the Listen button reads, its clip in `public/voice` must be recorded again. If you change the first 3D scene, the pictures in `public/poster` must be taken again.

## Commits

Use your own GitHub account and one clear sentence per commit, for example `Loans: show the fee next to the yearly cost`. List any new AI tool, API or library in the README in the same change.
