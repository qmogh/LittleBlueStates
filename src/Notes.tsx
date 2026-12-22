import { lazy, Suspense, useState } from "react";
import cash from "../data/manual/chain-prices.json";
import plans from "./data/story/05-who-pays.json";
import { annual, history, sales, weeks } from "./prices";

const Explorer = lazy(() => import("./Explorer"));

// Use the chart inputs themselves so the downloadable numbers stay in sync.
function csv() {
  const rows = [
    [
      "measure",
      "date",
      "viagra_usd",
      "generic_usd",
      "rounded_multiple",
      "covering_plans",
      "total_plans",
    ],
    ...history.map((p) => ["monthly_median_nadac", p.date, p.brand, p.generic]),
    ...weeks.map((p) => ["weekly_median_nadac", p.date, "", p.generic]),
    ...annual.map((p) => [
      "annual_mean_nadac",
      p.year,
      p.viagra_100mg,
      p.generic_100mg,
      p.brand_multiple,
    ]),
    ["chain_mean_cash", cash.year, cash.brand, cash.generic],
    ...plans.outputs.supplemental_share
      .filter((p) => p.plan_year <= 2025)
      .map((p) => [
        "supplemental_coverage",
        p.plan_year,
        "",
        "",
        "",
        p.covering_plans,
        p.plans,
      ]),
  ];
  return (
    "data:text/csv;charset=utf-8," +
    encodeURIComponent(
      rows
        .map((row) => [...row, ...Array(7 - row.length)].join(","))
        .join("\r\n"),
    )
  );
}

const dataUrl = csv();

export function Notes() {
  const [open, setOpen] = useState(false);
  return (
    <footer id="sources">
      <div className="notes">
        <h2>Sources &amp; methods</h2>
        <p className="intro">
          We compare the cost of one 100 mg Viagra tablet with the cost of one
          100 mg generic sildenafil tablet unless we specify another strength.
          Prices are in U.S. dollars, with no adjustment for inflation. Actual
          pills can vary in shape and color.
        </p>
        <a
          className="download"
          href={dataUrl}
          download="sildenafil-prices-and-plans.csv"
        >
          Download the chart data ↓ <span>CSV</span>
        </a>
        <section id="data">
          <h3>What pharmacies paid</h3>
          <p>
            The Centers for Medicare &amp; Medicaid Services (CMS){" "}
            <a href="https://www.medicaid.gov/medicaid/prescription-drugs/retail-price-survey">
              surveys retail pharmacies
            </a>{" "}
            about the prices on their invoices. CMS uses those invoices to
            estimate what pharmacies pay to stock drugs. It publishes the
            estimates weekly as the{" "}
            <a href="https://www.medicaid.gov/medicaid/nadac">
              National Average Drug Acquisition Cost
            </a>{" "}
            (NADAC). These costs exclude the work of filling a prescription.
          </p>
          <p>
            Each entry covers one product code in one weekly report. For the
            line charts, we grouped the entries by month and took the middle
            price (the median) for Viagra and for generic sildenafil separately.
            To see the drop in 2018, we did the same calculation by week. The
            dates refer to CMS reports. Pharmacies may have bought the tablets
            weeks earlier.
          </p>
          <p>
            For the pill count, we averaged each year’s entries, giving each
            record equal weight regardless of how many tablets sold. We divided
            the Viagra average by the generic average before rounding the
            result. Our first generic price is from April 2018, so that year’s
            generic average covers April through December.
          </p>
        </section>
        <section>
          <h3>The early trials</h3>
          <p>
            The early trials are described in{" "}
            <a href="https://www.ohe.org/wp-content/uploads/2014/08/270-2001_Capturing_the_Unexpected_Pritchard.pdf#page=33">
              a first-hand account of drug discovery
            </a>{" "}
            and a{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7707100/">
              review of sildenafil’s development
            </a>
            . In the 12-person trial,{" "}
            <a href="https://pubmed.ncbi.nlm.nih.gov/8813924/">
              Boolell and colleagues (1996)
            </a>{" "}
            measured how long each man spent above 80% rigidity at the base of
            the penis during visual stimulation.
          </p>
        </section>
        <section>
          <h3>Sales and patents</h3>
          <p>
            Pfizer reported worldwide Viagra sales in{" "}
            <a href={sales[0].source_url}>2012</a> and U.S. sales in{" "}
            <a href={sales.find((p) => p.year === 2017)!.source_url}>2017</a>{" "}
            and{" "}
            <a href={sales.find((p) => p.year === 2019)!.source_url}>2019</a>.
          </p>
          <p>
            The{" "}
            <a href="https://www.uspto.gov/ip-policy/patent-policy/patents">
              U.S. Patent and Trademark Office
            </a>{" "}
            explains what a patent protects. Pfizer described{" "}
            <a href="https://www.sec.gov/Archives/edgar/data/78003/000007800317000014/pfe-12312016x10kshell.htm">
              both patents
            </a>{" "}
            in its annual report. The April 2020 end date included six extra
            months of protection for research in children.
          </p>
          <p>
            In November 2012, Mylan{" "}
            <a href="https://investor.mylan.com/news-releases/news-release-details/mylan-launches-generic-version-revatior-tablets">
              began shipping generic Revatio
            </a>{" "}
            in 20 mg tablets. For Viagra, a{" "}
            <a href="https://www.pfizer.com/news/press-release/press-release-detail/pfizer_settles_viagra_patent_litigation_with_teva">
              patent settlement
            </a>{" "}
            allowed Teva to{" "}
            <a href="https://www.sec.gov/Archives/edgar/data/818686/000130901417001031/exhibit1.htm">
              start selling its version
            </a>{" "}
            in December 2017. Pfizer also sold{" "}
            <a href="https://s206.q4cdn.com/795948973/files/doc_financials/2017/AR/review2017.pdf#page=34">
              its own generic through Greenstone
            </a>
            .
          </p>
          <p>
            The FDA explains how companies{" "}
            <a href="https://www.fda.gov/drugs/generic-drugs/generic-drug-facts">
              get approval for generics
            </a>{" "}
            and why an{" "}
            <a href="https://www.fda.gov/drugs/abbreviated-new-drug-application-anda/fda-list-authorized-generic-drugs">
              authorized generic
            </a>{" "}
            can use the brand’s approval. The FDA’s{" "}
            <a href="https://www.accessdata.fda.gov/drugsatfda_docs/appletter/2016/077342Orig1s000ltr.pdf">
              letter to Teva
            </a>{" "}
            explains its 180-day head start. Aurobindo{" "}
            <a href="https://www.aurobindousa.com/news/aurobindo-launched-sildenafil-citrate-tablets-2/">
              announced its launch in June 2018
            </a>
            .
          </p>
        </section>
        <section id="competition">
          <h3>Competition and prices</h3>
          <p>
            The{" "}
            <a href="https://www.fda.gov/media/133509/download">
              FDA’s 2019 study
            </a>{" "}
            compared the generic price on pharmacy invoices with the brand’s
            price <em>before</em> generic competition began. Our Viagra charts
            compare prices for the two versions in the <em>same</em> period. The
            timing of the five-week drop can’t tell us which supplier cut prices
            or why.
          </p>
          <p>
            Economists{" "}
            <a href="https://www.nber.org/papers/w5306">
              Richard Frank and David Salkever
            </a>{" "}
            studied why prices for brand-name drugs can rise after cheaper
            versions go on sale. Our data can’t tell us why individual buyers
            chose Viagra.
          </p>
        </section>
        <section id="retail">
          <h3>The cash price</h3>
          <p>
            <a href={cash.url}>
              Table 2 in Nabavizadeh and colleagues’ 2024 study in{" "}
              <em>Urology</em>
            </a>{" "}
            lists average cash prices per tablet at U.S. chain pharmacies in
            2019. The researchers used the “usual and customary” prices
            pharmacies recorded on prescription claims. They couldn’t see what
            customers actually paid.
          </p>
          <p>
            We rounded the study’s $42.20 cash price and the $0.4986 average
            cost from NADAC for the headline. Our six-pill example uses six
            times that 2019 average cost before rounding to cents.
          </p>
          <p>
            The two sources cover different samples of pharmacies and calculate
            averages differently. We can’t use the gap to estimate profit. The{" "}
            <a href="https://www.supremecourt.gov/opinions/22pdf/21-1326_6jfl.pdf#page=6">
              Supreme Court’s description of pharmacy contracts
            </a>{" "}
            explains how a pharmacy’s cash price can limit what an insurer pays.
          </p>
        </section>
        <section id="medicare">
          <h3>The Medicare exception</h3>
          <p>
            <a href="https://www.cms.gov/medicare/prescription-drug-coverage/prescriptiondrugcovcontra/downloads/qaeddrugs_070606.pdf">
              CMS guidance
            </a>{" "}
            distinguishes erectile dysfunction from other approved uses, such as{" "}
            <a href="https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=3bb9363e-b28d-4019-8aae-539233dca214&amp;type=display">
              pulmonary arterial hypertension
            </a>
            .
          </p>
          <p>
            We used one{" "}
            <a href="https://data.cms.gov/sites/default/files/2025-01/7bd09a6f-5384-4f37-9b1b-04ada3b94786/Methodology-SPUF-2025.pdf">
              quarterly CMS report
            </a>{" "}
            from early in each year. We counted each combination of contract and
            plan number once. We checked each plan’s list of extra benefits for
            sildenafil tablets using National Drug Codes in 2019 and RxNorm drug
            identifiers from 2020 on.
          </p>
          <p>
            For plans that set a limit, we converted each limit to tablets per
            30 days. We found the most common limit within each plan, then the
            most common of those limits across plans.
          </p>
        </section>
        <section>
          <h3>How to read the map</h3>
          <p>
            The map counts prescriptions and refills in Medicare Part D for
            every strength and use of sildenafil. We group claims by where the
            prescriber works. A claim doesn’t tell us where the patient lives,
            why they took the drug or how much they paid.
          </p>
          <p>
            The rates use the number of people enrolled in Part D in each
            location. CMS leaves out some small counts, including prescribers
            with fewer than 11 claims for a drug. Our totals add up the figures
            for the 50 states, D.C. and Puerto Rico and can differ slightly from
            national figures.
          </p>
        </section>
        <details onToggle={(e) => setOpen(e.currentTarget.open)}>
          <summary>
            Explore the Medicare claims map <span aria-hidden="true">+</span>
          </summary>
          {open && (
            <Suspense fallback={<p>Loading map…</p>}>
              <Explorer />
            </Suspense>
          )}
        </details>
        <div className="end-links">
          <a href="https://github.com/qmogh/LittleBlueStates">
            Code and data ↗
          </a>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
