# RFC-004: Interactions & Charts

## 1. Goal
Bring the dashboard to life by adding interactivity (filtering and table clicks), integrating Chart.js for visualization, and simulating live market updates.

## 2. Table Row Interactions
- Inside your `renderTable()` function, attach a `click` event listener to each `<tr>`.
- When a row is clicked:
  1. Remove a `.selected` class from all rows.
  2. Add the `.selected` class to the clicked row.
  3. Call `renderDetailPanel(clickedBond)` to update the right sidebar.
  4. Call a new function `renderChart(ticker)` to update the sparkline chart.

## 3. Chart.js Integration
### 3.1 Setup
Add the Chart.js CDN script to your `index.html` head:
`<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>`
Add a `<canvas id="priceChart"></canvas>` to your detail panel.

### 3.2 Drawing the Chart
Write `renderChart(ticker)`.
- Look up the `ticker` in your stored `bond_timeseries.json` data.
- Extract an array of labels (`date`) and an array of data points (`price` or `ytm`).
- Destroy the old Chart.js instance if it exists.
- Instantiate `new Chart(ctx, { ... })`. 
- **Premium Visualization:** Use a linear gradient for the fill color (from accent blue to transparent). Hide the grid lines and X/Y axes for a cleaner look if possible, or keep them very subtle.
- Use `tension: 0.4` for smooth curves.

## 4. Filters & Sorting
### 4.1 Filter Listeners
- Attach `change` event listeners to your 4 `<select>` dropdowns (Bond type, Maturity, Liquidity, Signal).
- When any dropdown changes, run a `filterBonds()` function.
- This function filters the main `bonds` array based on the dropdown values, then slices the top 10 from the resulting filtered array, and calls `renderTable(filteredBonds)`.

### 4.2 Manual Sorting
- Add click listeners to table headers to allow sorting by YTM or Score manually.

## 5. Simulated Dynamic Updates
- Write a function `simulateMarketTicks()`.
- Use `setInterval(..., 30000)` (every 30 seconds).
- Inside, update the "Updated at" timestamp.
- **Dynamic Highlights:** Subtly increase/decrease the `.priceChange` or `.ytm` of a random bond in the table. When a value changes, add a CSS class `.flash-update` to the table cell. This class should briefly change the background color (e.g., to a soft gold or blue) and then animate back to transparent.

## 6. Acceptance Criteria
- [ ] Clicking different bonds updates the sidebar data AND the small chart dynamically.
- [ ] Changing a dropdown properly filters what is visible in the table.
- [ ] An empty state shows gracefully if filters are too restrictive.
- [ ] The dashboard updates its timestamp every 30 seconds automatically.
