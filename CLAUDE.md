# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Bond Radar** is a lightweight single-page web dashboard that helps investors quickly identify attractive fixed-income opportunities. The dashboard displays top bond ideas ranked by a composite "Bond Radar Score" that factors in yield attractiveness, liquidity, and relative value.

This is a **static HTML demo** with fixture data—no backend, no live APIs, no authentication. The goal is to demonstrate the UX and analytical value of a bond screener, not to build a production platform.

**Key principle:** The interface should be understood by a decision-maker in under 60 seconds. It is focused and calm, not overloaded.

## Tech Stack

- **Markup:** HTML5
- **Styling:** CSS3 (modern SaaS aesthetic)
- **Logic:** Vanilla JavaScript (ES6+), no framework required
- **Charts:** Chart.js for small time-series visualizations
- **Data:** Static JSON fixtures (local files, no external API calls)

## Running Locally

Since the project uses the `fetch()` API to load local JSON files, you need an HTTP server:

```bash
# Option 1: VS Code Live Server extension
# Right-click index.html → "Open with Live Server"

# Option 2: Python
python -m http.server 8000

# Option 3: Node
npx http-server
```

Then open `http://localhost:8000/bond-radar-demo/` in a browser.

## Project Structure

```
bond-radar-demo/
├── index.html          # Single-page markup with 5 main sections
├── styles.css          # Responsive layout (desktop-first, min-width 1280px)
├── app.js              # Data fetching, state management, DOM rendering
└── data/
    ├── bonds.json      # 30–50 mock bonds with score, YTM, type, liquidity, signal
    ├── bond_timeseries.json  # 10–20 historical price/YTM points per bond
    └── market_summary.json   # 4 KPI values for the header
```

## High-Level Architecture

The app follows a **simple MVC pattern**:

1. **Model:** Three JSON fixture files loaded into global objects (`bondsData`, `timeseriesData`, `summaryData`)
2. **View:** Five HTML sections (header, KPI cards, filters, table, detail panel) updated via DOM manipulation
3. **Controller:** Event listeners on filter dropdowns and table rows trigger re-renders

**Flow:**
- Page load → fetch all JSON → render KPI summary → render top 10 bonds → attach event listeners
- User clicks table row → update detail panel + chart
- User changes filter → recalculate top 10 from filtered set → re-render table

## Key Modules

The implementation is outlined in four RFC documents:

- **RFC-001:** Project setup and data fixtures (JSON schemas)
- **RFC-002:** HTML structure and CSS layout (5 main sections, responsive grid)
- **RFC-003:** Basic JavaScript logic (fetch, data binding, initial render)
- **RFC-004:** Interactions and charts (click handlers, filtering, Chart.js, simulated updates)

See `docs/` for full details.

## Main UI Components

### Header & Market Snapshot
- Title, subtitle, last-update timestamp
- 4 KPI cards: `Bonds in universe`, `Average YTM`, `Ideas found`, `Liquid candidates`

### Filters
4 dropdown selectors:
- Bond Type (All / OFZ / Corporate / Municipal)
- Maturity (All / 0–1Y / 1–3Y / 3–5Y / 5Y+)
- Liquidity (All / High only / Medium+)
- Signal (All / High yield / Cheap vs peers / Liquid opportunity / Price dip)

### Top Bond Ideas Table
- Always shows **top 10 bonds** (by score, descending)
- Columns: Ticker, Issuer, Type, YTM, Liquidity, Signal, Score
- Click a row to select and update the detail panel

### Bond Detail Panel
- Selected bond's metadata (issuer, ticker, type, YTM, duration, liquidity, relative value, score)
- Small line chart of historical price or YTM
- Investment note explaining why the bond is on the radar

## Key JavaScript Functions

| Function | Purpose |
|----------|---------|
| `init()` | Fetch data, render initial state, attach listeners |
| `renderMarketSummary()` | Populate 4 KPI cards and timestamp |
| `renderTable(bondsArray)` | Render top 10 from array; add sparklines and click handlers |
| `renderDetailPanel(bond)` | Update right panel with selected bond's data |
| `renderChart(ticker)` | Draw Chart.js line chart for selected bond's timeseries |
| `filterBonds()` | Apply filter dropdowns, return top 10 from result |
| `simulateMarketTicks()` | Every 30 sec: update timestamp, nudge 2–3 random values, add `.flash-update` class |

## Data Model

Each bond object in `bonds.json` includes:
- Bond identifier: `ticker`, `issuer`, `type` (Corporate / OFZ / Municipal)
- Metrics: `ytm` (%), `duration`, `maturityDate`, `liquidity`, `score` (0–100)
- Signals: `signal`, `relativeValue`, `peerSpreadBps`, `priceChange`
- UX: `note` (plain-language explanation), `sparklineData` (array of prices for mini-chart)

`bond_timeseries.json` maps ticker → array of `{date, price, ytm}` objects for the detail chart.

`market_summary.json` supplies header KPI values.

## Important Constraints

- **No backend.** All data is static JSON.
- **No live API.** Market data is not fetched.
- **No persistence.** Filter state, bookmarks, or notes are not saved.
- **Top 10 only.** Table always shows the highest-scoring 10 bonds after filtering.
- **Fixture size:** 30–50 mock bonds; 10–20 timeseries points per bond.
- **Simulated updates:** Every 30 seconds, the dashboard updates its timestamp and subtly animates a value change (to feel "live"). This is fake—no real market data.

## See Also

- `bond_radar_html_dashboard_prd.md` — full product requirements and acceptance criteria
- `docs/RFC-*.md` — detailed implementation specs for each phase
