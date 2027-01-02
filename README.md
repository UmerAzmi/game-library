# UA Game Library

A centralized hub to browse and launch all of my web games and apps from one place.

**Live site:** https://umerazmi.github.io/game-library/

![UA Game Library](docs/screenshot.png)

## Included Titles

- **Undercover: The Imposter Game** (Game) - [Play](https://umerazmi.github.io/undercover-imposter-game/) | [Repo](https://github.com/UmerAzmi/undercover-imposter-game)
- **Blind Buzzer Pro** (Game) - [Play](https://umerazmi.github.io/blind-buzzer/) | [Repo](https://github.com/UmerAzmi/blind-buzzer)
- **Slapstick Studio** (Game) - [Play](https://umerazmi.github.io/slapstick-studio/) | [Repo](https://github.com/UmerAzmi/slapstick-studio)
- **SpendLens** (App) - [Open](https://umerazmi.github.io/spendlens/) | [Repo](https://github.com/UmerAzmi/spendlens)

## Overview

- Launches each game or app directly for the full experience
- Organizes titles by Games, Apps, and Favorites with search, sorting, and continue playing
- Includes details modals with feature highlights, links, and shareable deep links (`#play=<id>`)
- Installable as a Progressive Web App (PWA) with light and dark themes

## Adding a New Title

1. Add an optimized icon image (WebP preferred) to `public/icons/`.
2. Add an entry to `CATALOG_ITEMS` in `src/data/catalog.ts` and list the icon in `vite.config.ts`.
3. Push to `main` to trigger automatic deployment via GitHub Pages.

## Local Development

```bash
npm install
npm run dev
npm run build
npm run preview
```

## License

Licensed under the [MIT License](./LICENSE).
