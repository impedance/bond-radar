# GitHub Pages Migration Plan — Bond Radar

## Overview

Migrate the Bond Radar dashboard from a local HTTP-server setup to a deployed GitHub Pages site, using the same deployment pattern as the existing `tco-calc` project.

**Source of truth:** `~/work/rosa/tco-calc` (already deployed via GitHub Pages + `peaceiris/actions-gh-pages`).

---

## Current State

| Aspect | Bond Radar | Tco-Calc (reference) |
|---|---|---|
| Build step | None — pure static files | Vite → `dist/` |
| Deployable directory | `bond-radar-demo/` | `dist/` |
| Data source | `fetch('./data/…')` (relative) | Vite-bundled |
| Package manager | None | npm |
| CI/CD | None | GitHub Actions + `peaceiris/actions-gh-pages@v4` |
| CSS/JS references | Relative (`styles.css`, `app.js`) | Bundled by Vite |
| External deps | Google Fonts CDN, Chart.js CDN | Bundled by Vite |

---

## Key Observations

1. **Relative paths are already correct.** `app.js` uses `./data/bonds.json`, `./data/bond_timeseries.json`, `./data/market_summary.json` — these will resolve correctly on GitHub Pages regardless of the repo name.
2. **No build step required.** The `bond-radar-demo/` directory is self-contained and ready to serve as-is.
3. **`index.html` references.** `<link rel="stylesheet" href="styles.css">` and `<script src="app.js">` — both relative, no changes needed.

---

## Migration Steps

### Step 1 — Create `.github/workflows/deploy.yml`

Create a GitHub Actions workflow that deploys the `bond-radar-demo/` directory to the `gh-pages` branch on every push to `main`.

**Key difference from `tco-calc`:** No `npm install` or `npm run build` steps — we only need to push the static files.

```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches:
      - main

permissions:
  contents: write

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./bond-radar-demo
          force_orphan: true
          user_name: 'github-actions[bot]'
          user_email: 'github-actions[bot]@users.noreply.github.com'
```

**Why `force_orphan: true`:** Keeps the `gh-pages` branch clean with a single commit per deploy, avoiding accumulated history bloat.

### Step 2 — Verify path compatibility

| File | Path pattern | Works on GitHub Pages? |
|---|---|---|
| `index.html` → `styles.css` | Relative | Yes |
| `index.html` → `app.js` | Relative | Yes |
| `app.js` → `./data/bonds.json` | Relative | Yes |
| `app.js` → `./data/bond_timeseries.json` | Relative | Yes |
| `app.js` → `./data/market_summary.json` | Relative | Yes |
| `index.html` → Google Fonts CDN | Absolute HTTPS | Yes |
| `index.html` → Chart.js CDN | Absolute HTTPS | Yes |

**No path changes required.** All local references are relative and will resolve correctly at any base URL.

### Step 3 — Create the GitHub repository

```bash
# Option A: Create via gh CLI (recommended)
gh repo create bond-radar --public --source=. --remote=origin

# Option B: Create manually on github.com, then:
git remote add origin git@github.com:<username>/bond-radar.git
```

### Step 4 — Configure GitHub Pages in repository settings

After the first successful workflow run:

1. Go to **Settings → Pages**
2. Source: **Deploy from a branch**
3. Branch: `gh-pages` / `/ (root)`
4. Click **Save**

Alternatively, the `peaceiris/actions-gh-pages` action can be configured to use the newer **GitHub Actions** deployment method by adding:

```yaml
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./bond-radar-demo
          # ... (same as above)
```

The action handles both methods automatically. The `GITHUB_TOKEN` is provided by GitHub Actions — no secret configuration required.

### Step 5 — Update `.gitignore`

Add entries appropriate for a static project:

```gitignore
node_modules
.DS_Store
*.swp
*.swo
*~
```

### Step 6 — Commit and push

```bash
git add .github/workflows/deploy.yml .gitignore
git commit -m "ci: add GitHub Pages deployment workflow"
git push -u origin main
```

### Step 7 — Verify deployment

1. Go to **Actions** tab in the GitHub repo — confirm the workflow ran successfully (green check).
2. Go to **Settings → Pages** — confirm the site is live at `https://<username>.github.io/bond-radar/`.
3. Open the URL in a browser and verify:
   - [ ] Page loads without console errors
   - [ ] KPI cards populate with data
   - [ ] Bond table renders with 10 rows
   - [ ] Clicking a row opens the detail panel
   - [ ] Chart renders in the detail panel
   - [ ] Filters work
   - [ ] Theme toggle works
   - [ ] Simulated market ticks animate (30 s interval)

---

## Comparison: `tco-calc` vs `bond-radar` workflows

| Step | `tco-calc` | `bond-radar` |
|---|---|---|
| Checkout | `actions/checkout@v4` | `actions/checkout@v4` |
| Node setup | `actions/setup-node@v4` | **Not needed** |
| Install deps | `npm install` | **Not needed** |
| Build | `npm run build` | **Not needed** |
| Deploy | `peaceiris/actions-gh-pages@v4` from `dist/` | `peaceiris/actions-gh-pages@v4` from `bond-radar-demo/` |
| `base` config | `vite.config.ts` → `base: './'` | **Not needed** (relative paths already) |

The `bond-radar` workflow is **simpler** because there is no build step.

---

## Potential Issues & Mitigations

### Issue 1: Custom 404 on GitHub Pages

GitHub Pages serves a default 404 for routes that don't match a file. Since Bond Radar is a single-page app with no routing, this is not a concern.

**Mitigation:** None needed.

### Issue 2: CORS on local file:// protocol

`fetch()` does not work with `file://` URLs. This is already handled by the `start.sh` script for local development.

**Mitigation:** No change needed. GitHub Pages serves over HTTPS, so `fetch()` works fine.

### Issue 3: CDN availability (Chart.js, Google Fonts)

The app loads Chart.js and Google Fonts from public CDNs. If a user's network blocks these CDNs, the chart and fonts won't load.

**Mitigation (optional, future):** Bundle Chart.js locally and self-host fonts. Not required for initial deployment.

### Issue 4: Cache invalidation after updates

GitHub Pages caches aggressively. After pushing changes, users may see stale content.

**Mitigation:** The `peaceiris/actions-gh-pages` action with `force_orphan: true` ensures a clean deploy. For browser caching, consider adding cache-busting query parameters to `app.js` and `styles.css` references in future iterations:

```html
<link rel="stylesheet" href="styles.css?v=2">
<script src="app.js?v=2"></script>
```

---

## File Changes Summary

| File | Action | Description |
|---|---|---|
| `.github/workflows/deploy.yml` | **Create** | CI/CD workflow for GitHub Pages |
| `.gitignore` | **Create** | Standard ignores for static project |
| `bond-radar-demo/app.js` | None | Paths already relative |
| `bond-radar-demo/index.html` | None | Paths already relative |
| `bond-radar-demo/styles.css` | None | No changes needed |
| `bond-radar-demo/data/*.json` | None | No changes needed |

---

## Timeline Estimate

| Step | Time |
|---|---|
| Create workflow + .gitignore | 5 min |
| Create GitHub repo + push | 2 min |
| Configure Pages settings | 2 min |
| Verify deployment | 3 min |
| **Total** | **~15 min** |