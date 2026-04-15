# RFC-003: Basic JavaScript Logic

## 1. Goal
Connect your hardcoded UI from RFC-002 to the JSON files created in RFC-001. We will use Vanilla JavaScript (`app.js`) to fetch the data and inject it into the DOM.

## 2. Setup
In `app.js`, wrap everything in an `init()` function that runs when the DOM is loaded:
```javascript
document.addEventListener("DOMContentLoaded", init);
```

## 3. Tasks

### 3.1 Fetch Data
Use the standard browser `fetch()` API to load the three JSON files created in `data/`. Since we are using local files, `fetch('data/bonds.json')` will work if served over a local HTTP server (e.g., VS Code Live Server or `npx http-server`).
Store the returned JSON in global variables or state objects so they can be accessed by other functions.

### 3.2 Populate KPI Cards
Write a function `renderMarketSummary(data)` that takes the `market_summary.json` payload.
Update the DOM elements (using `document.querySelector`) representing the 4 KPI cards and the "Updated at" timestamp in the header.

### 3.3 Render the Table
Write a function `renderTable(bondsArray)`.
- It should clear the `<tbody>` of your table.
- Iterate over the `bondsArray` using `forEach` or `map`.
- By default (as per PRD), slice the array to only display the **Top 10 bonds** (sorted by highest `score` by default).
- Create `<tr>` elements with `<td>` children mapping to the required columns.
- **Sparkline Column:** Add a `<canvas class="sparkline-canvas" width="100" height="30"></canvas>` to one of the cells.
- **Score Column:** Render the score inside a `<span>` with a dynamic class or style that changes background color based on the score value (Teal for 85+, Blue for 70-84, Gray for <70).
- Append rows to the `<tbody>` and immediately call a helper `drawRowSparkline(canvasElement, data)` for each row.

### 3.4 Initial Detail Panel Render
Write a function `renderDetailPanel(bond)`.
- On page load, find the first bond in your sorted top 10 list.
- Pass this bond object into `renderDetailPanel`.
- Update the HTML to reflect this bond's `issuer`, `ytm`, `score`, `duration`, etc.
- Also update the Investment Note DOM string by injecting the bond's `note` field.

## 4. Acceptance Criteria
- [ ] Hardcoded table rows and KPI numbers in HTML are removed/replaced by JavaScript dynamically running on page load.
- [ ] Table renders exactly 10 bonds (the top 10 by score).
- [ ] The detail panel defaults to showing information corresponding to the very first bond in the table.
