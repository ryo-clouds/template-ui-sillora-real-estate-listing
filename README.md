# Sillora — Real Estate Listing Website Template

**Real Estate Listing Website Template — Sillora, HTML CSS JavaScript Property
Listing UI Kit with Search Filters, Map View, Property Detail, Agent Pages &
Mortgage Calculator, 12 Pages + 100 Icons**

A zero-build front-end template for real-estate agencies and listing sites.
Plain HTML, CSS and vanilla JavaScript — no framework, no build step, no CDN.
Open `index.html` in a browser and it works, including from `file://`.

Built by Ryota Clouds Nexus · GitHub: https://github.com/ryo-clouds

Get the packaged template on Gumroad: https://ryoclouds.gumroad.com/l/sillora-real-estate-listing-website-template

> GitHub edition note: demo photos and fonts are embedded as data URIs
> (`assets/js/photos/`, `assets/css/tokens.css`) so this repository is
> fully self-contained. The Gumroad package ships the same photos and
> fonts as separate files under `assets/img/` and `assets/fonts/`.

## What's inside

12 pages:

| Page | File |
|---|---|
| Homepage (hero + search, featured, neighbourhoods) | `index.html` |
| Property listing (search, filters, sort) | `listings.html` |
| Map view (half-map, price markers, placeholder SVG map) | `map.html` |
| Property detail (gallery + lightbox, specs, agent card) | `property.html?id=alder-court` |
| Agent directory | `agents.html` |
| Agent profile (ledger stats, listings) | `agent.html?id=june-marlowe` |
| Mortgage calculator (P&I / tax / insurance breakdown) | `mortgage.html` |
| Saved homes (wishlist, localStorage) | `saved.html` |
| Compare properties (up to 3, side by side) | `compare.html` |
| About the agency | `about.html` |
| Contact & valuation form UI | `contact.html` |
| Components & icon gallery | `components.html` |

Plus **100 original real-estate line icons** (24 grid, 1.5 stroke,
`currentColor`) as individual SVGs, a sprite (`assets/icons/sprite.svg`) and
`assets/icons/icons.json`.

## Project structure

```
sillora/
├── index.html  listings.html  map.html  property.html
├── agents.html agent.html     mortgage.html saved.html
├── compare.html about.html    contact.html  components.html
├── assets/
│   ├── css/    tokens.css (design tokens + fonts) · app.css
│   ├── js/     data.js (sample listings/agents) · app.js (interactions)
│   ├── icons/  100 SVG icons + sprite.svg + icons.json
│   ├── img/    demo photos + SOURCES.md (photo credits)
│   └── fonts/  Playfair Display + Archivo (SIL OFL 1.1, self-hosted)
├── README.md
└── LICENSE.md
```

## Customise

- **Listings & agents:** edit `assets/js/data.js`. Every listing, agent and
  figure shipped in this template is **fictional sample data** — replace all
  of it with your own before launch.
- **Colours & type:** edit the tokens in `assets/css/tokens.css`
  (sapphire `#17457E` on porcelain `#EFF3F8`, Playfair Display + Archivo).
- **Photos:** demo photos in `assets/img/` are from Pexels (credits in
  `assets/img/SOURCES.md`). They are demo content — **replace with your own
  listing photos before launch**. The agent portrait is a stock model; the
  profile attached to it is fictional.
- **Forms:** the contact/valuation form validates client-side and sends
  nothing. Wire it to your own backend or form service.
- **Map:** `map.html` uses an original placeholder SVG map with price
  markers — no API key needed. Swap in your preferred map provider if you
  want live geography.
- **Calculator:** mortgage maths runs in the browser with placeholder
  defaults. It is an estimate tool, not a lending offer.

## Front-end only — please read

This is a **front-end UI template**. It does not include a backend, database,
user accounts, an MLS/IDX feed, payments, booking, or email sending.
Wishlist/compare state lives in the visitor's browser (`localStorage`).
Anything that needs a server is yours to connect.

## Licence

Personal + one end product: use Sillora for one website (yours or one
client's), modify freely for that site. You may not resell, redistribute or
share the template files themselves, or include them in a competing
template/product. Full text in `LICENSE.md`.

Fonts: Playfair Display and Archivo under the SIL Open Font License 1.1
(licence files in `assets/fonts/`).
Demo photos: Pexels License, credits in `assets/img/SOURCES.md`.
