import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) =>
  JSON.parse(readFileSync(new URL("../" + file, import.meta.url), "utf8"));
const story = (name) => read("src/data/story/" + name + ".json").outputs;
const { nadac_monthly, cliff_weeks } = story("03-patent-cliff");
const { brand_vs_generic, pfizer_vs_partd } = story("04-brand-price");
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

test("the price tag guess compares 2019 costs with the same strength at chains", () => {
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

test("the pile uses the latest complete year and the text's sales figures", () => {
  const latest = brand_vs_generic.find((p) => p.year === 2025);
  assert.equal(latest.brand_multiple, 557);
  const us = (year) => pfizer_vs_partd.find((p) => p.year === year);
  assert.ok(us(2012).viagra_worldwide_musd > 2000);
  assert.equal(us(2017).viagra_us_musd, 789);
  assert.equal(us(2019).viagra_us_musd, 75);
});

test("five generic 20 mg tablets cost about $1.32 while one Viagra cost $59.09", () => {
  const cost = (brand, mg) =>
    nadac_monthly.find(
      (p) => p.month === "2017-12-01" && p.brand === brand && p.mg === mg,
    ).per_tablet;
  assert.ok(Math.abs(5 * cost("Generic", 20) - 1.315) < 0.001);
  assert.equal(cost("Viagra", 100).toFixed(2), "59.09");
  // The garden draws the weed for every month it draws Viagra.
  const months = (brand, mg) =>
    nadac_monthly
      .filter((p) => p.brand === brand && p.mg === mg && p.month >= "2014" && p.month < "2018-09")
      .map((p) => p.month);
  assert.deepEqual(months("Generic", 20), months("Viagra", 100));
});

test("the 100 drugs match the published phase success rates", () => {
  const rates = [0.52, 0.289, 0.578, 0.906];
  let left = 100;
  const lost = rates.map((rate) => {
    const failed = left * (1 - rate);
    left *= rate;
    return Math.round(failed);
  });
  const source = readFileSync(new URL("../src/Duds.tsx", import.meta.url), "utf8");
  const drawn = [...source.matchAll(/\{ n: (\d+)/g)].map((m) => Number(m[1]));
  assert.deepEqual(drawn, [...lost, Math.round(left)]);
  assert.equal(drawn.reduce((a, b) => a + b), 100);
});

test("Florida gets 93 of the 100 pills, and the plan shares match the text", () => {
  const { florida_share, state_rates, plan_coverage } = story("02-miami");
  const fl = florida_share.find((r) => r.year === 2015);
  assert.equal(Math.round(100 * fl.fl_share_of_viagra), 93);
  const total = state_rates
    .filter((r) => r.year === 2015)
    .reduce((sum, r) => sum + (r.viagra_claims ?? 0), 0);
  assert.equal(total, fl.us_viagra_claims);
  const share = (area) =>
    plan_coverage.find((r) => r.plan_year === 2019 && r.area === area).covering_share;
  assert.equal(Math.round(100 * share("Miami-Dade")), 74);
  assert.equal((100 * share("Rest of US")).toFixed(1), "6.5");
});
