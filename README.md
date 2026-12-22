# What Goes Up

An interactive story about why medicine costs what it does, starring Viagra. A failed heart drug becomes a blockbuster, spends 20 years behind patents, and ends up as a 14¢ pill that chain pharmacies once tagged at $42.20. The charts are tulips, because in 1999 scientists reported that Viagra keeps cut flowers standing.

## Development

Use Node 22.12+ or 24. The site uses React, TypeScript and Vite.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The production build reads the checked-in snapshots. The page loads the map only when a reader expands it and loads provider data on selection. Fonts and illustrations are local. The GitHub Pages workflow publishes `dist/` on a push to main.

## Reporting

Sources and methods are at the bottom of the page, with a CSV download. `src/prices.ts` reads the monthly, weekly and annual series. Each section is one component:

| Section | File | Data |
|---|---|---|
| Cover, 1996 trial | `Cover.tsx` | Published studies |
| 100 drugs | `Duds.tsx` | BIO phase success rates, 2011–2020 |
| Pill no. 1 and no. 2 | `Press.tsx` | JAMA cost study, our production-cost estimate |
| Two patents, price garden, gate | `Garden.tsx` | `03-patent-cliff` (NADAC). The weeds are 5 × generic 20 mg |
| The fall | `Fall.tsx` | `03-patent-cliff` weekly. One CSS pixel is one cent |
| The pile | `Pile.tsx` | `04-brand-price` |
| Florida | `Florida.tsx` | `02-miami` |
| Price tag | `Counter.tsx` | `chain-prices.json`, `06-cash` |

`Tulip.tsx` draws every flower. `droop` runs from 0 (standing) to 1 (hanging).

`data/manual/chain-prices.json` transcribes [Nabavizadeh et al., table 2](https://escholarship.org/content/qt5qs2f3xb/qt5qs2f3xb.pdf). The competition chart uses the [FDA competition study](https://www.fda.gov/media/133509/download). The Medicare claims map loads only when a reader opens it. It mixes all uses and strengths of sildenafil, so it can't measure erectile dysfunction use.

## Data refresh

The repository also contains exploratory analyses from earlier versions.

| Source | Script | Used for |
|---|---|---|
| CMS Part D Prescribers by Geography and Drug, 2013–2024 | `raw-partd-geo.mjs` | Claims, cost, age mix by brand label, state, year |
| CMS Part D Prescribers by Provider and Drug, 2013–2024 | `raw-partd-providers.mjs` | Prescriber city and specialty (rows with 11+ claims) |
| CMS Part D Spending by Drug (2020–2024) | `raw-partd-spending.mjs` | Reconciliation only |
| CMS quarterly Part D formulary files, 2019–2026 | `raw-formulary.mjs` | Which plans cover sildenafil, by strength and county |
| CMS Medicare Monthly Enrollment | `raw-enrollment.mjs` | Per-enrollee rates, Medicare Advantage share |
| NADAC (Medicaid), weekly, 2013–present | `raw-nadac.mjs` | Pharmacy cost per tablet |
| Medicaid State Drug Utilization Data, 2010–present | `raw-sdud.mjs` | Medicaid comparison by strength |
| openFDA NDC directory, Cost Plus Drugs price list | `raw-ndc.mjs` | NDC strengths, cash prices |
| Pfizer SEC filings, FDA/patent dates | `data/manual/*.csv` | Hand-entered, each row sourced |

```sh
npm run data:raw     # fetch raw extracts into data/raw/ (gitignored, ~15 min)
npm run data:story   # run sql/*.sql → src/data/story/*.json
```

Run `npm run data:build` separately to refresh the map. The `data:providers`, `data:providers:history` and `data:city-coordinates` scripts build its provider layers.

Run `npm test` after a refresh. Tests guard the dated claims in the article and check for missing time points. The exploratory checks in `sql/07-checks.sql` do not all pass. In particular, the early changes in Pfizer sales and Medicare claims do not consistently agree. The article treats those as separate measures and does not use Medicare claims to estimate sales.
