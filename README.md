# UA Game Library

A single hub for games and apps built by **Umer Azmi**. Clicking **Play Now** launches each title directly so you get the full game experience and offline PWA support right away.

## Included right now

1. **Undercover: The Imposter Game** (Game) - [Play live](https://umerazmi.github.io/undercover-imposter-game/) | [GitHub repo](https://github.com/UmerAzmi/undercover-imposter-game)
2. **Blind Buzzer Pro** (Game) - [Play live](https://umerazmi.github.io/blind-buzzer/) | [GitHub repo](https://github.com/UmerAzmi/blind-buzzer)
3. **SpendLens** (App) - [Open live](https://umerazmi.github.io/spendlens/) | [GitHub repo](https://github.com/UmerAzmi/spendlens)

## Features

- Direct launch into the full game or app (plus a quick open-in-new-tab button on every card)
- Search, sort menu, and sliding filter tabs for All, Games, Apps, and Favorites
- Details modal showing modes, player count, offline support, and shareable links
- Dark and light theme toggle with animated sun/moon icon and circular view transition
- Deep links to launch a title straight away (for example `#play=blind-buzzer` or `#play=undercover-imposter-game`)
- Installable as a PWA

## Adding a new game or app

Adding a new title takes 2 quick steps:

1. Drop its icon PNG into `public/icons/` (for example `public/icons/my-app.png`).
2. Add one entry to `CATALOG_ITEMS` inside `src/data/catalog.ts`:

```ts
{
  id: 'my-new-app',
  title: 'My New App',
  shortTitle: 'My App',
  kind: 'app', // 'game' or 'app'
  tagline: 'Short one-line description.',
  description: 'Full description shown in the details popup.',
  liveUrl: 'https://umerazmi.github.io/my-new-app/',
  repoUrl: 'https://github.com/UmerAzmi/my-new-app',
  icon: './icons/my-app.png',
  accentHex: '#38bdf8',
  accentRgb: '56 189 248',
  players: 'Solo',
  category: 'Utility',
  tags: ['App', 'Utility'],
  features: ['Feature one - Short explanation'],
  isOfflinePwa: true,
  embeddable: true, // set false if a site blocks iframes
  addedDate: '2026-12-24',
}
```

Push to `main` and GitHub Actions rebuilds and deploys automatically.

## Local development

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Deployment

Deployed automatically to GitHub Pages via `.github/workflows/deploy.yml` on every push to `main`.
