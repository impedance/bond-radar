# RFC-002: HTML Structure & CSS Layout

## 1. Goal
Build the static UI markup in `index.html` and apply the modern SaaS visual style in `styles.css`. Do not add JavaScript logic yet. Use placeholder text in the HTML so you can see how it looks.

## 2. Layout Structure Constraints
- **Desktop-first:** Use a responsive layout with a `max-width` of `1440px`.
- **CSS Grid/Flexbox:** Main layout should be a 2-column grid with a **sticky right sidebar**.
- **Typography:** Import and use **"Outfit"** from Google Fonts:
  `font-family: 'Outfit', Inter, system-ui, sans-serif;`
- **Design System:** Use CSS custom properties for a cohesive palette:
  - `--bg-primary: hsl(220, 20%, 97%);`
  - `--card-bg: rgba(255, 255, 255, 0.7);` (Glassmorphism)
  - `--text-main: hsl(220, 40%, 15%);`
  - `--accent: hsl(210, 100%, 50%);`
  - `--success: hsl(150, 80%, 35%);`
- **Premium Effects:** Every card should have `backdrop-filter: blur(10px)` and a subtle `box-shadow`.

## 3. Required HTML Sections

### Section 1: Header
- Title: "Bond Radar" 
- Subtitle: "Fixed-income opportunity monitor"
- A right-aligned block for the fake timestamp: "Updated: 10:45 MSK · Demo snapshot"

### Section 2: Market Snapshot (4 KPI Cards)
- Create a row of 4 equally-sized cards.
- Each card should have a small title (`Bonds in universe`, `Average YTM`, `Ideas found`, `Liquid candidates`) and a large number. Provide mock numbers directly in HTML.

### Section 3: Filters
- A horizontal bar below the KPI cards.
- Include 4 `<select>` dropdowns: `Bond Type`, `Maturity`, `Liquidity`, `Signal`.

### Section 4: Main Content Split (Table and Details)
- Use a 2-column layout (e.g., 60% for the Table, 40% for the Detail Panel).

#### Left Column: Top Bond Ideas Table
- Create a `<table>` with the following headers: `Ticker`, `Issuer`, `Type`, `YTM`, `Liquidity`, `Signal`, `Score`.
- Add 2-3 hardcoded `<tr>` elements so you can style the borders, text alignment, and hover effects.

#### Right Column: Bond Detail Panel & Investment Note
- **Detail Card:** Show fields for Issuer, Ticker, Type, YTM, Duration, Liquidity level, Relative value label, and Radar Score. Create a div `id="chart-container"` where the Chart.js canvas will go later.
- **Investment Note Card:** Add a section specifically for the text:
  "Why this bond is on the radar: [Text goes here...]"

## 4. Acceptance Criteria
- [ ] HTML contains containers with IDs/Classes for all 4 main sections.
- [ ] CSS implements a clean, light, institutional SaaS aesthetic. No bright neon colors.
- [ ] The layout splits properly on a wide screen (Table on the left, details on the right).
- [ ] Hovering over a hardcoded table row gives a subtle background color change.
