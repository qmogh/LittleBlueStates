import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) =>
  JSON.parse(readFileSync(new URL("../" + file, import.meta.url), "utf8"));
const story = (name) => read("src/data/story/" + name + ".json").outputs;
const { nadac_monthly, cliff_weeks } = story("03-patent-cliff");
const { brand_vs_generic, pfizer_vs_partd } = story("04-brand-price");
const { supplemental_share } = story("05-who-pays");
const tag = read("data/manual/chain-prices.json");

test("monthly lines have exactly one observation per plotted month", () => {
  for (const [brand, start] of [
    ["Viagra", "2014-01-01"],
    ["Generic", "2018-04-01"],
  ]) {
    const values = nadac_monthly.filter(
      (p) =>
        p.mg === 100 &&
        p.brand === brand &&
        p.month >= "2014" &&
        p.month < "2026",
    );
    const expected = [];
    for (
      const date = new Date(start);
      date.getUTCFullYear() < 2026;
      date.setUTCMonth(date.getUTCMonth() + 1)
    ) {
      expected.push(date.toISOString().slice(0, 10));
    }
    assert.deepEqual(
      values.map((p) => p.month),
      expected,
    );
    assert.ok(values.every((p) => p.per_tablet > 0));
  }
});

test("the five-week comparison uses publication weeks and unrounded inputs", () => {
  const cost = (date) =>
    cliff_weeks.find((row) => row.as_of_date === date).per_tablet;
  for (let i = 1; i < cliff_weeks.length; i++) {
    assert.equal(
      Date.parse(cliff_weeks[i].as_of_date) -
        Date.parse(cliff_weeks[i - 1].as_of_date),
      7 * 86400000,
    );
  }
  const start = cost("2018-09-12"),
    end = cost("2018-10-17");
  assert.equal(start.toFixed(2), "26.02");
  assert.equal(cost("2018-09-19").toFixed(2), "4.38");
  assert.equal(end.toFixed(2), "0.65");
  assert.equal(((1 - end / start) * 100).toFixed(1), "97.5");
});

test("the headline and receipt compare 2019 costs with the same strength at chains", () => {
  const invoice = brand_vs_generic.find((row) => row.year === 2019);
  assert.equal(tag.year, 2019);
  assert.match(tag.description, /100 mg/);
  assert.equal(invoice.generic_100mg.toFixed(2), "0.50");
  assert.equal(tag.generic.toFixed(2), "42.20");
  assert.equal(
    Math.round(100 * (1 - invoice.generic_100mg / invoice.viagra_100mg)),
    99,
  );
  assert.equal(Math.round(100 * (1 - tag.generic / tag.brand)), 51);
});

test("the visual count fits the grid and the latest complete year sets its scale", () => {
  const years = brand_vs_generic.filter(
    (p) => p.year >= 2018 && p.year <= 2025,
  );
  assert.equal(years.length, 8);
  assert.equal(years.at(-1).brand_multiple, 557);
  assert.ok(
    years.every(
      (p) =>
        p.brand_multiple > 0 && p.brand_multiple <= years.at(-1).brand_multiple,
    ),
  );
  assert.ok(
    pfizer_vs_partd.find((p) => p.year === 2012).viagra_worldwide_musd > 2000,
  );
});

test("the plan comparison uses plan counts and the stated quantity limit", () => {
  const plans = supplemental_share.filter((p) => p.plan_year <= 2025);
  assert.equal(plans[0].plan_year, 2019);
  assert.equal(plans.at(-1).plan_year, 2025);
  assert.equal(plans.at(-1).typical_tablets_per_30_days, 6);
  assert.equal(Math.round(100 * plans.at(-1).covering_share), 40);
  for (const p of plans) {
    assert.ok(
      Math.abs(p.covering_plans / p.plans - p.covering_share) < 0.00005,
    );
  }
});
