import monthly from "./data/story/03-patent-cliff.json";
import yearly from "./data/story/04-brand-price.json";

export const money = (value: number) => "$" + value.toFixed(2);
export const annual = yearly.outputs.brand_vs_generic.filter(
  (row) => row.year >= 2018 && row.year <= 2025,
);
export const sales = yearly.outputs.pfizer_vs_partd;
export const year19 = annual.find((row) => row.year === 2019)!;

export type PricePoint = { date: string; brand?: number; generic?: number };
const months = new Map<string, PricePoint>();
for (const row of monthly.outputs.nadac_monthly) {
  if (row.mg !== 100 || row.month < "2014" || row.month >= "2026") continue;
  const point = months.get(row.month) ?? { date: row.month };
  if (row.brand === "Viagra") point.brand = row.per_tablet;
  if (row.brand === "Generic") point.generic = row.per_tablet;
  months.set(row.month, point);
}
export const history = Array.from(months.values());
export const weeks: PricePoint[] = monthly.outputs.cliff_weeks.map((row) => ({
  date: row.as_of_date,
  generic: row.per_tablet,
}));
export const brandAt = (month: string) => months.get(month + "-01")!.brand!;
export const genericAt = (month: string) => months.get(month + "-01")!.generic!;
export const weekAt = (date: string) =>
  weeks.find((row) => row.date === date)!.generic!;
