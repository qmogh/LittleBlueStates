import monthly from "./data/story/03-patent-cliff.json";
import yearly from "./data/story/04-brand-price.json";

export const money = (value: number) => "$" + (Math.round(value * 100 + 1e-6) / 100).toFixed(2);
export const whole = (value: number) => value.toLocaleString("en-US");

export const annual = yearly.outputs.brand_vs_generic.filter(
  (row) => row.year >= 2018 && row.year <= 2025,
);
export const sales = yearly.outputs.pfizer_vs_partd;
export const year19 = annual.find((row) => row.year === 2019)!;
export const latest = annual.at(-1)!;

// `five20` is the same 100 mg bought as five generic 20 mg tablets.
export type PricePoint = {
  date: string;
  brand?: number;
  generic?: number;
  five20?: number;
};
const months = new Map<string, PricePoint>();
for (const row of monthly.outputs.nadac_monthly) {
  if (row.month < "2014" || row.month >= "2026") continue;
  const point = months.get(row.month) ?? { date: row.month };
  if (row.mg === 100 && row.brand === "Viagra") point.brand = row.per_tablet;
  if (row.mg === 100 && row.brand === "Generic") point.generic = row.per_tablet;
  if (row.mg === 20 && row.brand === "Generic")
    point.five20 = 5 * row.per_tablet;
  months.set(row.month, point);
}
export const history = Array.from(months.values()).sort((a, b) =>
  a.date.localeCompare(b.date),
);
export const weeks: PricePoint[] = monthly.outputs.cliff_weeks.map((row) => ({
  date: row.as_of_date,
  generic: row.per_tablet,
}));
export const at = (month: string) => months.get(month + "-01")!;
export const weekAt = (date: string) =>
  weeks.find((row) => row.date === date)!.generic!;
