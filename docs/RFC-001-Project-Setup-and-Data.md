# RFC-001: Project Setup & Data Mocking

## 1. Goal
Set up the initial project skeleton and create robust JSON data fixtures. This step ensures that we have files ready for our frontend logic.

## 2. Directory Structure Setup
Create the following structure in your workspace:

```text
bond-radar-demo/
├── index.html
├── styles.css
├── app.js
└── data/
    ├── bonds.json
    ├── bond_timeseries.json
    └── market_summary.json
```

## 3. HTML Boilerplate
In `index.html`, add a standard HTML5 skeleton:
- Link the `styles.css`.
- Add a `<script src="app.js" type="module"></script>` at the bottom of the `<body>`.
- Add a placeholder `<h1>Bond Radar Demo</h1>`.

## 4. JSON Data Generation (Manual Fixtures)
Instead of pinging a live API, we will use static JSON files (Option A from the PRD).

### 4.1 `data/bonds.json`
Populate this file with an array of at least 30-50 mock bond objects. Use the following schema:

```json
[
  {
    "ticker": "RU000A000001",
    "issuer": "Example Issuer Corp",
    "type": "Corporate",
    "ytm": 16.2,
    "duration": 2.4,
    "maturityDate": "2028-06-15",
    "liquidity": "High",
    "priceChange": -0.8,
    "relativeValue": "Attractive vs peers",
    "signal": "Cheap vs peers",
    "score": 88,
    "peerSpreadBps": 85,
    "sparklineData": [97.5, 97.2, 97.8, 98.1, 97.9, 97.4, 97.1, 97.3, 97.6, 97.8],
    "note": "This bond appears attractive because its yield is above the peer group median while liquidity remains acceptable..."
  }
  // Add 30-50 more bonds varying the values (spread scores between 40 to 95, YTMs from 10 to 20, Types: Corporate, OFZ, Municipal).
]
```

### 4.2 `data/bond_timeseries.json`
Provide mocked historical price/ytm points for each ticker in your `bonds.json`. We only need about 10-15 data points per ticker to draw a small chart.

```json
{
  "RU000A000001": [
    { "date": "2026-04-01", "price": 97.8, "ytm": 15.4 },
    { "date": "2026-04-02", "price": 97.5, "ytm": 15.6 },
    { "date": "2026-04-03", "price": 97.1, "ytm": 16.0 }
  ]
}
```

### 4.3 `data/market_summary.json`
Create the KPIs for the header.

```json
{
  "updatedAt": "2026-04-15 10:45 MSK",
  "bondsInUniverse": 42,
  "averageYtm": 15.8,
  "ideasFound": 12,
  "liquidCandidates": 7,
  "mode": "Demo snapshot"
}
```

## 5. Acceptance Criteria
- [ ] Folder structure exists exactly as specified.
- [ ] Three JSON files exist with correctly formatted JSON data.
- [ ] `index.html` loads in a browser without script or CSS 404 errors.
