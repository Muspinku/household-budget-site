# HomeLedger — Household Budget Planner

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Muspinku/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Muspinku/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

HomeLedger is a household budget planner that runs entirely offline from
static files — no build step, no network requests, no framework. Open
`app/index.html` in a desktop browser or on a phone and it just works.

## What it does

- **Dashboard** — this month at a glance for an example family of four in
  Jakarta: income, spending, savings, a savings-rate gauge, a spending
  donut by category, and recent transactions.
- **Planner** — edit income and every spending category; totals, the
  50/30/20 check and the automatic advice update live as you type.
- **Benchmarks** — real national figures from BPS (Statistics Indonesia),
  Susenas 2025: average spending per person, food vs non-food split,
  highest-spending regions, and household consumption as a share of GDP.
  A comparison tool shows where your own household stands against the
  national average.
- **Goals** — an emergency-fund calculator (3 or 6 months of spending)
  plus savings goals with progress bars. Add your own goals; they are
  kept in your browser only.
- **Guides** — six short practical guides: the 50/30/20 rule, paying
  yourself first, the emergency fund, subscription audits, weekly grocery
  runs, and avoiding consumptive debt.

## The example household

All figures on the site belong to a clearly labelled example household —
the Rahmawati family, Jakarta, four people, Rp12.000.000 take-home pay a
month. Edit anything in the Planner; your edits are saved in the browser
only (localStorage, guarded so the site still works without it).

## Run it

Serve `app/` with any static file server, for example:

```sh
cd app && python3 -m http.server 8080
```

Then open <http://localhost:8080>. The screenshots in `screenshots/`
show the Dashboard, the Planner (desktop, 1280×800) and Benchmarks on a
phone (390×844); `shots.json` lists each shot with its route and viewport.

## Build the submission dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `app/` and `screenshots/` into `out/` and writes
`out/dossier.json` with the vendored make.fun library
(`vendor/makefun-frontend.ts`, copied from the competition kit unchanged).

## Design

Original design: deep navy, emerald green and a warm gold accent, system
font stack, hand-built SVG donut and gauge charts — no external assets of
any kind. The site uses no cookies and no service worker.

## License

MIT. See [LICENSE](LICENSE).
