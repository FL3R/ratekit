# RateKit

**Open-source indie game rating system, English SVG/PNG badge kit, and GitHub-backed catalog.**  
*Sistema aperto di classificazione per giochi indie, badge SVG/PNG in inglese e catalogo pubblico basato su GitHub.*

[![Live Generator](https://img.shields.io/badge/demo-fl3r.github.io%2Fratekit-1b6b50?style=flat-square)](https://fl3r.github.io/ratekit/)
[![Directory](https://img.shields.io/badge/catalog-directory.html-181a19?style=flat-square)](https://fl3r.github.io/ratekit/directory.html)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-2e7d32?style=flat-square)](#architecture)
[![License: MIT](https://img.shields.io/badge/license-MIT-0277bd?style=flat-square)](./LICENSE)

---

## Why RateKit? / Perché questo progetto

Indie games, game-jam prototypes, open-source releases, and community mods rarely fit cleanly into legacy corporate rating boards. Traditional processes are often expensive, slow, or built around storefronts rather than small teams shipping on `itch.io`, GitHub, Linux, or the web.

**RateKit** exists to give small creators a practical alternative:
- **Self-declared, transparent ratings** computed with a clear Peak Rule across 8 content categories (`ALL`, `7+`, `12+`, `16+`, `18+`), with genre context and content descriptors.
- **Storefront-ready English assets** generated client-side (Mini & Full badges, Light & Dark themes, SVG + 2x PNG inside a `.ZIP`), so a single kit works on English-first pages even when compiled in Italian.
- **Anti-bloat engineering**: zero frameworks, zero bundlers, zero paid backend—just static HTML, CSS, ES modules, and a `data/games.json` catalog updated through GitHub Issues and Actions.

> *In italiano:* Gli sviluppatori indie, i progetti open-source e i giochi da jam spesso non hanno bisogno di burocrazia pesante, ma di un segnale chiaro per i giocatori. RateKit nasce per offrire badge puliti, un questionario bilingue (IT/EN) e un catalogo statico verificabile senza dipendenze esterne.

---

## Features

- **Embeddable snippets**: direct SVG markup, HTML metadata container, and JSON payload.
- **Filterable & shareable directory**: search by title, studio, or `RK-...` ID, filter by tier/genre, and share direct URLs (`?q=`, `?tier=`, `?genre=`, `?game=`).
- **Automated moderation pipeline**: submissions open a pre-filled GitHub Issue; applying the `approved` label triggers `.github/workflows/publish-game.yml` to update `data/games.json`.

---

## Architecture

```
ratekit/
├── index.html                   # Rating questionnaire & badge generator
├── directory.html               # Public catalog with URL filters & detail view
├── robots.txt                   # Crawler directives + sitemap pointer
├── sitemap.xml                  # Static route map for GitHub Pages
├── assets/
│   ├── styles.css               # Shared tokens, layout, cards, and badge stage
│   ├── config.js                # Repo links, UI strings (IT/EN), tiers, icons, genres
│   ├── badges.js                # SVG builders, Canvas 2x PNG export, ZIP generator
│   ├── app.js                   # Questionnaire state, i18n, Issue composer
│   └── directory.js             # Catalog fetch, filtering, URL sync
├── data/
│   └── games.json               # Published community submissions
└── .github/
    └── workflows/
        └── publish-game.yml     # Issue ("approved") -> data/games.json automation
```

## Publishing a Game to the Directory
Open RateKit and fill in the game metadata and content questionnaire.
Generate the rating, download the .ZIP badge kit if needed, and click Submit via GitHub Issue.
Wait for maintainer review: once the approved label is added, the workflow appends/updates the entry in data/games.json and publishes it on GitHub Pages.

## Disclaimer

RateKit is an open, self-declared rating and descriptor utility—not a legal certification body. Developers are responsible for keeping ratings aligned with the actual build they distribute.

## Author & Support
Author: Armando "FL3R" Fiore

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/Z8R72CUOZ3)
