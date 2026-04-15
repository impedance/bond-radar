# PRD: Bond Radar HTML Demo Dashboard

**Version:** 1.0  
**Language:** English  
**Prototype type:** Static HTML demo with JSON fixtures  
**Primary goal:** Create a lightweight, impressive, easy-to-understand dashboard that shows how an investor could quickly identify attractive bond opportunities without using a heavy professional terminal.

---

## 1. Product Concept

**Bond Radar** is a compact single-page dashboard that helps an investor, portfolio manager, or decision-maker quickly answer one question:

> “Which bonds deserve attention today, and why?”

The prototype should not look like a complex trading terminal. It should feel like a clean executive-grade analytical screen: minimal, focused, visually calm, and immediately useful.

The dashboard should highlight only the most important information:

1. **Yield attractiveness** — is the bond yield interesting?
2. **Liquidity** — is there enough trading activity to consider it realistic?
3. **Relative value** — does the bond look cheap or attractive compared with similar bonds?
4. **Risk context** — maturity/duration and issuer type.
5. **Plain-language investment note** — why this bond is on the radar.

The product is inspired by common fixed-income analytics patterns visible in platforms such as Track Records, Cbonds, Bloomberg-style bond search tools, Interactive Brokers bond scanner, and other fixed-income screeners. The goal is not to copy any interface, but to adapt the pattern to a simple Russian-market MVP.

---

## 2. Prototype Format

### 2.1 Delivery Format

The prototype should be delivered as a small static web app:

```text
bond-radar-demo/
  index.html
  styles.css
  app.js
  data/
    bonds.json
    bond_timeseries.json
    market_summary.json
```

It should run locally by opening `index.html` in a browser.

No backend is required.  
No SSL is required.  
No user authorization is required.  
No live API integration is required in this version.

---

## 3. Main User

### Primary user

A senior investor, portfolio manager, investment committee member, or financial product decision-maker who wants to quickly see whether the tool can be useful.

### User expectations

The user should be able to understand the dashboard within **30–60 seconds**.

They should immediately see:

- which bonds are interesting;
- why they are interesting;
- whether the signal is based only on yield or also on liquidity and relative value;
- how the product could evolve into a real analytical tool.

---

## 4. Key Design Principle

The dashboard must be **focused, not overloaded**.

### Required visual style

- Modern financial SaaS look.
- Light background or very soft neutral background.
- Minimal use of color.
- No “traffic light overload”.
- No excessive charts.
- No dense terminal-style tables.
- Clear spacing and hierarchy.
- Maximum 3–5 key indicators visible at once.
- Important information should be above the fold.

### Suggested style direction

Think:

- clean institutional dashboard;
- calm analytical product;
- premium but not decorative;
- closer to a portfolio analytics tool than to a retail trading app.

---

## 5. MVP Scope

The prototype should be a **single-page HTML dashboard** with four visible sections:

1. **Header / Market Snapshot**
2. **Top Bond Ideas**
3. **Bond Detail Panel**
4. **Plain-Language Investment Note**

Optional: a small chart area inside the detail panel.

---

## 6. Dashboard Structure

### 6.1 Page Layout

ASCII wireframe:

```text
┌────────────────────────────────────────────────────────────────────┐
│ Bond Radar                                      Updated: 10:45 MSK  │
│ Fixed-income opportunity monitor                                   │
├────────────────────────────────────────────────────────────────────┤
│ Market Snapshot                                                    │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────────────┐ │
│ │ 42 bonds     │ │ 15.8% avg YTM│ │ 12 ideas     │ │ 7 liquid    │ │
│ │ in universe  │ │ selected set │ │ today        │ │ candidates  │ │
│ └──────────────┘ └──────────────┘ └──────────────┘ └─────────────┘ │
├────────────────────────────────────────────────────────────────────┤
│ Filters: [Bond type] [Maturity] [Liquidity] [Signal]               │
├───────────────────────────────────────────────┬────────────────────┤
│ Top Bond Ideas                                │ Bond Detail         │
│                                               │                    │
│ Ticker  Issuer  YTM  Liquidity  Signal Score  │ Selected bond       │
│ RU...   Issuer  16.2 High       Cheap   88    │ YTM: 16.2%          │
│ RU...   Issuer  15.9 Medium     Liquid  82    │ Liquidity: High     │
│ RU...   Issuer  15.6 High       Yield   79    │ Signal: Cheap peer  │
│                                               │ [small chart]       │
│                                               │                    │
├───────────────────────────────────────────────┴────────────────────┤
│ Investment Note                                                    │
│ This bond appears attractive because...                            │
└────────────────────────────────────────────────────────────────────┘
```

---

## 7. Section Requirements

## 7.1 Header

### Purpose

Make the prototype feel like a real analytical product.

### Content

- Product name: **Bond Radar**
- Subtitle: **Fixed-income opportunity monitor**
- Last updated timestamp
- Small status label: `Demo data` or `Snapshot mode`

### Example

```text
Bond Radar
Fixed-income opportunity monitor
Updated: 10:45 MSK · Demo snapshot
```

---

## 7.2 Market Snapshot

### Purpose

Show the most important state of the market immediately.

### Required KPI cards

Use exactly **4 cards**:

1. **Bonds in universe**
2. **Average YTM**
3. **Ideas found**
4. **Liquid candidates**

### Example

```text
Bonds in universe: 42
Average YTM: 15.8%
Ideas found: 12
Liquid candidates: 7
```

### Design notes

- Cards should be compact.
- Use only one accent color.
- Avoid bright red/green overload.
- Each card should have a short label and one large value.

---

## 7.3 Filters

### Purpose

Allow the user to reduce the list without making the interface complex.

### Required filters

1. **Bond type**
   - All
   - OFZ
   - Corporate
   - Municipal

2. **Maturity**
   - All
   - Up to 1Y
   - 1–3Y
   - 3–5Y
   - 5Y+

3. **Liquidity**
   - All
   - High only
   - Medium+

4. **Signal**
   - All
   - High yield
   - Cheap vs peers
   - Liquid opportunity
   - Price dip

### Optional

Search by ticker or issuer.

---

## 7.4 Top Bond Ideas Table

### Purpose

This is the core of the product. The table should show the most attractive bonds first.

### Rule

Show only the **Top 10 bonds** by default.

### Required columns

Use exactly these columns:

| Column | Description |
|---|---|
| Ticker | Bond ticker / short code |
| Issuer | Issuer name |
| Type | OFZ / Corporate / Municipal |
| YTM | Yield to maturity |
| Liquidity | High / Medium / Low |
| Signal | Main reason why the bond is interesting |
| Score | 0–100 Bond Radar Score |

### Do not include in the table

Do not add too many technical fields such as coupon frequency, accrued interest, lot size, amortization schedule, tax details, board, ISIN, settlement code, etc. These can be added later, but not in this demo.

### Row behavior

When the user clicks a row:

- the selected row becomes visually highlighted;
- the Bond Detail Panel updates;
- the Investment Note updates;
- the chart updates.

---

## 7.5 Bond Detail Panel

### Purpose

Give the user enough context to understand the selected bond without opening another screen.

### Required elements

For the selected bond, show:

- issuer;
- ticker;
- bond type;
- YTM;
- maturity date;
- duration;
- liquidity level;
- relative value label;
- Bond Radar Score.

### Relative value labels

Use one of the following:

- `Attractive vs peers`
- `Neutral`
- `Expensive vs peers`

### Optional chart

Include one small line chart:

- price history; or
- yield history.

For the demo, the chart can use fake time-series data from `bond_timeseries.json`.

---

## 7.6 Investment Note

### Purpose

This is the main “wow” element. It turns the table into a decision-support tool.

The note should be short, readable, and written in plain English.

### Required format

```text
Why this bond is on the radar
[2–3 sentence explanation]

Key reason:
[one short bullet]

What to check next:
[one short bullet]
```

### Example

```text
Why this bond is on the radar
This bond appears attractive because its yield is above the peer group median while liquidity remains acceptable. The recent price decline created a better entry point without a visible collapse in trading activity.

Key reason:
Yield is 85 bps above comparable bonds.

What to check next:
Review issuer credit quality and upcoming corporate events.
```

### Important

The note should not sound like investment advice. Use cautious language:

- “appears attractive”;
- “deserves further review”;
- “may be worth additional analysis”;
- “should be checked against issuer risk”.

Avoid phrases like:

- “buy this bond”;
- “guaranteed opportunity”;
- “safe investment”.

---

## 8. Bond Radar Score

### Purpose

The score should simplify the user’s first impression.

### Range

`0–100`

### Suggested formula for demo data

The score does not need to be calculated dynamically in the first prototype. It can be included in `bonds.json`.

However, the logic should feel realistic:

```text
Bond Radar Score =
  Yield attractiveness
+ Liquidity quality
+ Relative value signal
- Risk penalty
```

### Score interpretation

| Score | Meaning |
|---:|---|
| 85–100 | Strong candidate for review |
| 70–84 | Interesting candidate |
| 50–69 | Watchlist |
| Below 50 | Low priority |

---

## 9. Data Requirements

## 9.1 Data mode for this prototype

The first version should use **fixture data** stored in local JSON files.

### Required data files

```text
data/bonds.json
data/bond_timeseries.json
data/market_summary.json
```

---

## 9.2 bonds.json

### Required fields

```json
[
  {
    "ticker": "RU000A000001",
    "issuer": "Example Issuer",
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
    "note": "This bond appears attractive because its yield is above the peer group median while liquidity remains acceptable. The recent price decline may have created a better entry point. Review issuer credit quality before making any decision."
  }
]
```

### Recommended fixture size

Use **30–50 bonds**.

This is enough to make the dashboard feel real without overloading it.

---

## 9.3 bond_timeseries.json

### Purpose

Support the small chart in the Bond Detail Panel.

### Example

```json
{
  "RU000A000001": [
    { "date": "2026-04-01", "price": 97.8, "ytm": 15.4 },
    { "date": "2026-04-02", "price": 97.5, "ytm": 15.6 },
    { "date": "2026-04-03", "price": 97.1, "ytm": 16.0 }
  ]
}
```

### Recommended period

Use 10–20 data points per bond.

---

## 9.4 market_summary.json

### Example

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

---

## 10. Data Preparation Options

The prototype can use either of two approaches.

### Option A — Fully synthetic demo data

Create realistic fake data manually.

Best for:

- speed;
- visual demo;
- no dependency on external services;
- avoiding broken API requests during presentation.

### Option B — MOEX snapshot converted to JSON

Take a one-time snapshot of publicly available MOEX bond data and convert it into JSON fixtures.

Best for:

- making the prototype feel closer to real market data;
- showing realistic tickers and issuer names;
- avoiding live API dependency during the demo.

### Recommended approach

Use **Option B if possible**, but keep the resulting JSON files local.

The dashboard should not call MOEX directly in this version.

---

## 11. Simulated Dynamic Updates

To create a “live product” feeling, the dashboard may simulate updates.

### Required behavior

Every 20–30 seconds:

- update the timestamp;
- slightly change 2–3 values in the table;
- animate one or two KPI cards;
- optionally move one bond up or down in the ranking.

### Important

The simulation should be subtle.

Do not create aggressive flashing, blinking, or fast-changing numbers.

### Example

```text
Updated: 10:45:00 MSK
Updated: 10:45:30 MSK
Updated: 10:46:00 MSK
```

A small label should make it clear that this is demo/snapshot mode.

---

## 12. Visual Requirements

### Layout

Use a responsive desktop-first layout.

Minimum supported width: `1280px`.

Mobile support is not required for this demo, but the page should not completely break on smaller screens.

### Colors

Use a calm palette:

- background: off-white or light gray;
- main text: dark gray / near black;
- accent: one restrained blue, teal, or violet;
- positive/negative changes: muted green/red only where necessary.

### Typography

Use a modern system font stack:

```css
font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

### Components

Required components:

- KPI cards;
- filter bar;
- sortable table;
- selected bond detail card;
- small line chart;
- investment note card.

---

## 13. Interactions

### Required interactions

1. User can filter bonds.
2. User can click a bond row.
3. Detail panel updates after row click.
4. Investment note updates after row click.
5. User can sort by Score and YTM.
6. User can reset filters.

### Nice-to-have interactions

- Search by issuer/ticker.
- Small hover tooltip over Score.
- Button: `Copy investment note`.
- Button: `Add to watchlist` visually marks the bond, no persistence required.

---

## 14. Empty and Error States

Even with fixture data, include clean states.

### No results after filtering

```text
No bonds match the selected filters.
Try changing maturity, liquidity, or signal type.
```

### Missing chart data

```text
No time-series data available for this bond in the demo dataset.
```

---

## 15. Non-Goals for This Prototype

Do not implement:

- backend;
- authentication;
- user accounts;
- portfolio upload;
- live trading;
- order book scanner;
- full bond calculator;
- tax calculations;
- regulatory reporting;
- real-time API integration;
- advanced risk models;
- complex credit scoring;
- too many indicators.

This version is a **demo of the user experience and analytical value**, not a production data platform.

---

## 16. Recommended Technology Stack

### Required

- HTML5
- CSS3
- Vanilla JavaScript
- Local JSON fixtures

### Recommended libraries

Use as few libraries as possible.

For charts, use one of:

- Chart.js
- Plotly.js

Recommended choice: **Chart.js** for simplicity and clean visuals.

### No framework required

Do not use React/Vue/Angular unless the developer strongly prefers it.

A simple static implementation is enough.

---

## 17. Acceptance Criteria

The prototype is ready when:

1. It opens locally via `index.html`.
2. It loads fixture data from local JSON files.
3. It shows a clean market snapshot with 4 KPI cards.
4. It shows a ranked table of Top Bond Ideas.
5. It limits the default table to Top 10 bonds.
6. It allows filtering by bond type, maturity, liquidity, and signal.
7. Clicking a bond updates the detail panel.
8. Clicking a bond updates the investment note.
9. A small chart is shown for the selected bond.
10. The UI looks calm, modern, and not overloaded.
11. The dashboard can be understood by a non-technical decision-maker in under 60 seconds.
12. The page clearly indicates that it uses demo/snapshot data.

---

## 18. Suggested Demo Story

When presenting the prototype, the user should be able to say:

> “This is a lightweight bond opportunity radar. It does not try to replace a full terminal. It helps an investor quickly see which bonds deserve attention today, based on yield, liquidity, and relative value. The first version uses a local market snapshot, but the interface shows the future product logic.”

---

## 19. Example Demo Flow

1. Open the dashboard.
2. Show the four KPI cards.
3. Point to the Top Bond Ideas table.
4. Click the highest-scoring bond.
5. Show the detail panel.
6. Read the investment note.
7. Apply the `High liquidity` filter.
8. Sort by YTM or Score.
9. Copy the investment note.

The full demo should take **2–3 minutes**.

---

## 20. Final Product Principle

The prototype should make the user feel:

> “I do not need to analyze the whole bond market manually. This screen already gives me a short, explainable list of bonds worth reviewing.”
