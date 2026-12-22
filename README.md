# The Price of Getting It Up

An interactive story about what happens to the price of a medicine when competitors can make it. The headline compares two 2019 U.S. averages for the same strength of generic sildenafil. The acquisition benchmark was $0.4986 per 100 mg tablet. Chain pharmacies listed a mean cash price of $42.20. The samples differ, and the retail study did not observe actual patient payments.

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

The article includes a CSV download and linked methods. `src/prices.ts` extracts the monthly and weekly series. `03-patent-cliff.sql` produces the medians, `04-brand-price.sql` the annual means and full-precision ratios, and `05-who-pays.sql` the plan counts. The monthly and annual series use different summaries. The first generic year begins in April 2018. Annual comparisons stop at December 2025.

`data/manual/chain-prices.json` transcribes the chain pharmacy figures from [Nabavizadeh et al., table 2](https://escholarship.org/content/qt5qs2f3xb/qt5qs2f3xb.pdf). The multi-drug example in `src/Comparison.tsx` uses the invoice reductions in the [FDA competition study](https://www.fda.gov/media/133509/download). The map combines all sildenafil indications and strengths, so it cannot measure erectile dysfunction use.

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
