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
      "five_20mg_generic_usd",
      "rounded_multiple",
      "covering_plans",
      "total_plans",
    ],
    ...history.map((p) => ["monthly_median_nadac", p.date, p.brand, p.generic, p.five20]),
    ...weeks.map((p) => ["weekly_median_nadac", p.date, "", p.generic]),
    ...annual.map((p) => [
      "annual_mean_nadac",
      p.year,
      p.viagra_100mg,
      p.generic_100mg,
      "",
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
        "",
        p.covering_plans,
        p.plans,
      ]),
  ];
  return (
    "data:text/csv;charset=utf-8," +
    encodeURIComponent(
      rows
        .map((row) => [...row, ...Array(8 - row.length)].join(","))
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
        <section id="s-prices">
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
            The weeds are generic sildenafil in 20 mg tablets, times five. Those
            tablets are approved for pulmonary arterial hypertension, and the
            FDA doesn’t treat them as a substitute for Viagra. This is
            arithmetic, not dosing advice. Ask a doctor.{" "}
            <a href="https://www.consumerreports.org/health/prescription-drugs/sildenafil/how-is-it-used.htm">
              Consumer Reports
            </a>{" "}
            describes the off-label practice.
          </p>
          <p>
            In the fall, one CSS pixel is one cent. The weekly reports jump
            straight from one price to the next, so the prices you pass on the
            way down were never published.
          </p>
          <p id="s-pile">
            For the pill count, we averaged each year’s entries, giving each
            record equal weight regardless of how many tablets sold. We divided
            the Viagra average by the generic average before rounding the
            result. Our first generic price is from April 2018, so that year’s
            generic average covers April through December.
          </p>
        </section>
        <section id="s-flowers">
          <h3>The flowers</h3>
          <p>
            The flower result comes from{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1126921/">
              a 1999 news item in the BMJ
            </a>{" "}
            about work by Yaacov Leshem in Israel and Ron Wills in Australia. We
            couldn’t find a full peer-reviewed paper on it, and{" "}
            <a href="https://www.botany.one/does-viagra-really-help-preserve-flowers/">
              neither could Botany One
            </a>
            . Please don’t spend $80 on a tulip.
          </p>
        </section>
        <section id="s-brindley">
          <h3>The Brindley lecture</h3>
          <p>
            Laurence Klotz was in the room and{" "}
            <a href="https://doi.org/10.1111/j.1464-410X.2005.05797.x">
              wrote about it in 2005
            </a>
            . Discover has{" "}
            <a href="https://www.discovermagazine.com/flashback-friday-probably-the-most-horrifying-scientific-lecture-ever-6398">
              a long excerpt
            </a>
            . It’s worth your time. Brindley’s research was real and important.
          </p>
        </section>
        <section id="s-trial">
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
        <section id="s-duds">
          <h3>The 100 drugs</h3>
          <p>
            BIO, QLS Advisors and Informa{" "}
            <a href="https://www.bio.org/files/0x0/f62156bc85/clinicaldevelopmentsuccessrates2011_2020.pdf">
              tracked thousands of drug programs from 2011 to 2020
            </a>
            . Of those entering each stage, 52.0% got past phase 1, 28.9% past
            phase 2 and 57.8% past phase 3, and 90.6% of applications were
            approved. We multiplied those through 100 drugs and rounded. The
            order is shuffled each time you load the page. Programs stop for
            business reasons too, so not every dud was a bad drug. The reasons
            that pop up are common ones, handed out at random.
          </p>
          <p id="s-cost">
            The $985 million figure is the median from{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7054832/">
              Wouters and colleagues (JAMA, 2020)
            </a>
            , in 2018 dollars. It includes failed trials and the cost of tying up
            money for years. The mean was $1.3 billion. The same paper puts a
            widely cited rival estimate at $2.8 billion. 
          </p>
          <p>
            The 2¢ is our own estimate of what a tablet costs to make, not a
            published figure. It follows the method in{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5859811/">
              Hill and colleagues (BMJ Global Health, 2018)
            </a>
            : the active ingredient, inactive filler at $2.63 a kilogram, and 1¢
            to press and pack each tablet. A 100 mg pill holds about 140 mg of
            sildenafil citrate, which{" "}
            <a href="https://pharmaoffer.com/api-excipient-supplier/transactions/sildenafil-citrate">
              a trade tracker
            </a>{" "}
            put at $64.26 a kilogram on average when we checked in December 2026. It
            leaves out shipping, profit and the cost of getting a generic
            approved.
          </p>
        </section>
        <section id="s-patents">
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
            in its annual report: one on the compound, which ended in 2012, and
            one on using it for erectile dysfunction, which was{" "}
            <a href="https://patents.google.com/patent/US6469012B1/en">
              granted in 2002
            </a>
            . The April 2020 end date included six extra months of protection for
            research in children. The erection patent was still in force when the
            generic’s price collapsed in 2018. What ended was Teva’s head start.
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
        <section id="s-competition">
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
        <section id="s-retail">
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
            The pharmacy’s own cost is the 2019 NADAC average, $0.4986. The
            Medicare figure is what drug plans spent per tablet of generic
            sildenafil in 2024, before rebates, mixing all strengths. The online
            price is 30 tablets from Cost Plus Drugs, including fees and
            shipping, divided by 30.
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
        <section id="s-florida">
          <h3>Medicare and Florida</h3>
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
            Each of the 100 pills stands for 1% of brand-name Viagra claims in
            Medicare Part D in 2015, with leftovers going to the states with the
            largest remainders. Claims are counted by where the prescriber
            works. The pill floating southeast of Florida is Puerto Rico’s. CMS
            hides very small counts.
          </p>
        </section>
        <section id="s-sema">
          <h3>Semaglutide</h3>
          <p>
            Health Canada{" "}
            <a href="https://www.canada.ca/en/health-canada/news/2026/04/canada-becomes-the-first-g7-country-to-approve-a-generic-version-of-semaglutide.html">
              approved the first generic on April 28, 2026
            </a>
            , for type 2 diabetes. Fortune, citing Science, reported{" "}
            <a href="https://fortune.com/2025/06/17/novo-nordisk-ozempic-wegovy-semaglutide-canada-patent-protection-fee/">
              the unpaid fee
            </a>
            . Novo Nordisk{" "}
            <a href="https://www.eversheds-sutherland.com/en/united-kingdom/insights/ozempic-patents-and-a-possible-costly-oversight-lessons-from-novo-nordisk">
              says the lapse was intentional
            </a>
            . Separate Canadian protection on its data lasted until 2026.
          </p>
          <p>
            The 2032 date is from{" "}
            <a href="https://www.sec.gov/Archives/edgar/data/353278/000162828024002635/nvo-20231231.htm">
              Novo Nordisk’s 2023 annual report
            </a>
            . Other analysts put the main patent’s end at December 2031, and
            later patents could delay generics further.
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
