# UA Game Library

A single hub for games and apps built by **Umer Azmi**. Every title launches right inside the built-in player view (or standalone in a new tab so you can install each PWA offline).

## Included right now

1. **Undercover: The Imposter Game** - [Play live](https://umerazmi.github.io/undercover-imposter-game/) | [GitHub repo](https://github.com/UmerAzmi/undercover-imposter-game)
2. **Blind Buzzer Pro** - [Play live](https://umerazmi.github.io/blind-buzzer/) | [GitHub repo](https://github.com/UmerAzmi/blind-buzzer)

## Features

- Play any attached game right inside the library using the embedded player (with reload, fullscreen, and standalone open buttons)
- Direct standalone links to install each game as an offline PWA
- Search and filter tabs for All, Games, Apps, and Favorites
- Details drawer showing modes, player count, offline support, and shareable links
- Dark and light theme toggle with circular view transition
- Deep links to jump straight into a title (for example `#play=blind-buzzer` or `#play=undercover-imposter-game`)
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
