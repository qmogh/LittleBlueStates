import { useState } from "react";
import cash from "../data/manual/chain-prices.json";
import plans from "./data/story/05-who-pays.json";
import { money, year19 } from "./prices";

const acquisition = {
  brand: year19.viagra_100mg!,
  generic: year19.generic_100mg!,
};
const savings = (prices: typeof acquisition) =>
  Math.round(100 * (1 - prices.generic / prices.brand));
const coverage = plans.outputs.supplemental_share.filter(
  (row) => row.plan_year <= 2025,
);
const share = (row: (typeof coverage)[number]) =>
  Math.round(100 * row.covering_share);

function Receipt() {
  const [retail, setRetail] = useState(false);
  const prices = retail ? cash : acquisition;
  return (
    <figure className="checkout">
      <div className={retail ? "ticket retail" : "ticket"}>
        <header>
          <div className="rx" aria-hidden="true">
            ℞
          </div>
          <div>U.S. averages</div>
          <div>2019 · 100 mg · 1 tablet</div>
        </header>
        <div className="bill" aria-live="polite">
          <h3>{retail ? "Chain store cash price" : "Cost to pharmacies"}</h3>
          <div>
            Viagra <strong>{money(prices.brand)}</strong>
          </div>
          <div>
            Generic <strong>{money(prices.generic)}</strong>
          </div>
          <div className="discount">
            Discount vs. Viagra <strong>{savings(prices)}%</strong>
          </div>
        </div>
        <div className="barcode" />
        <div className="ticket-foot">
          {retail ? "Listed cash price" : "Estimated cost to stock"}
        </div>
      </div>
      <button className="turn" onClick={() => setRetail((prev) => !prev)}>
        {retail ? "See what pharmacies paid" : "See the cash price"}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
          aria-hidden="true"
        >
          <path d="M20 10a8.2 8.2 0 0 0-15-2L3 12m0-7v7h7M4 15a8.2 8.2 0 0 0 15 1l2-4m0 7v-7h-7" />
        </svg>
      </button>
    </figure>
  );
}

export function Counter() {
  return (
    <section className="counter">
      <div className="counter-inner">
        <Receipt />
        <div className="copy">
          <div className="mono">U.S. pharmacies · 2019</div>
          <h2>
            A <em>{money(cash.generic)}</em> price tag.
          </h2>
          <p>
            In 2019, U.S. pharmacies paid an estimated{" "}
            {money(acquisition.brand)} for a 100 mg Viagra tablet and about{" "}
            <strong>{Math.round(acquisition.generic * 100)}¢</strong> for the
            generic. That’s a <strong>{savings(acquisition)}% discount.</strong>
          </p>
          <p>
            Researchers looked at the prices chain pharmacies listed that year
            for customers paying without insurance. The average was{" "}
            <strong>{money(cash.brand)}</strong> for Viagra and{" "}
            <strong>{money(cash.generic)}</strong> for the generic. The discount
            on the price tag was <strong>{savings(cash)}%.</strong>
          </p>
          <p>
            Subtracting 50¢ from {money(cash.generic)} won’t tell you how much a
            pharmacy made on a pill. The two averages come from different groups
            of pharmacies. And the researchers couldn’t see what customers
            actually paid after insurance or coupons.
          </p>
          <p>
            Why would a pharmacy keep the cash price high? Some insurers won’t
            pay more than the pharmacy charges a cash customer. Under those
            contracts, cutting the cash price can mean getting paid less on
            insured prescriptions, too. We don’t know how often that came into
            play here.
          </p>
          <a className="source" href="#retail">
            How the two prices were measured
          </a>
        </div>
      </div>
    </section>
  );
}

export function Afterword() {
  const first = coverage[0],
    last = coverage.at(-1)!;
  return (
    <section className="prose afterword">
      <h2>Six pills a month.</h2>
      <p>
        If you’re on Medicare, who pays can hinge on the same question that
        mattered to Pfizer’s patent lawyers. What’s the sildenafil for?
      </p>
      <p>
        If it’s for high blood pressure in the arteries of the lungs, Medicare’s
        basic prescription drug benefit can cover it. Since 2007, federal law
        has excluded drugs for erectile dysfunction from that benefit.
      </p>
      <p>
        Private insurers that sell Medicare plans can still cover Viagra as an
        extra benefit. We checked the drug lists for thousands of plans. In{" "}
        {first.plan_year}, <strong>{share(first)}%</strong> listed Viagra or its
        generic as an extra. By {last.plan_year},{" "}
        <strong>{share(last)}%</strong> did.
      </p>
      <figure className="plan-chart">
        <figcaption>
          Medicare drug plans offering Viagra or its generic as an extra
        </figcaption>
        <div className="columns">
          {coverage.map((row) => (
            <div
              key={row.plan_year}
              title={`${row.covering_plans.toLocaleString("en-US")} of ${row.plans.toLocaleString("en-US")} plans`}
            >
              <strong>{share(row)}%</strong>
              <i style={{ height: row.covering_share * 185 + "%" }} />
              <span>{row.plan_year}</span>
            </div>
          ))}
        </div>
        <small>
          Each plan counts once, regardless of how many people signed up. We
          counted plans that listed at least one 25, 50 or 100 mg tablet.{" "}
          <a href="#medicare">How we counted</a>
        </small>
      </figure>
      <p>
        The plans don’t say whether falling prices persuaded insurers to add
        coverage. Some do spell out how many pills they’ll pay for. In{" "}
        {last.plan_year}, the most common limit was six tablets every 30 days.
      </p>
      <p>
        What would those six pills have cost in 2019, the year of the cash price
        study? On average, a pharmacy would have paid{" "}
        <strong>{money(6 * acquisition.brand)}</strong> to stock six 100 mg
        Viagra tablets.
      </p>
      <p className="pull">
        Six generic tablets cost the pharmacy {money(6 * acquisition.generic)}.
        The average cash price listed by chains was{" "}
        <em>{money(cash.generic)} for one.</em>
      </p>
      <img src="./art/turn.webp" className="fin" alt="" />
    </section>
  );
}
