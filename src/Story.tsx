import { useEffect, useRef, useState } from "react";
import { Chart } from "./Chart";
import { brandAt, genericAt, money, sales, weekAt } from "./prices";

export function Prologue() {
  return (
    <section id="start" className="prose opener">
      <div className="heartbeat" aria-hidden="true">
        <svg
          viewBox="0 0 230 60"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        >
          <path d="M0 32h33l6-7 6 8 9-27 8 48 9-25 5 3h78l6-7 6 8 9-27 8 48 9-25 5 3h33" />
        </svg>
        <img alt="" src="./art/blue.webp" />
      </div>
      <p>
        In the early 1990s, Pfizer tested a drug called sildenafil for chest
        pain. Some of the volunteers reported headaches or indigestion. A few
        mentioned they were getting more erections.
      </p>
      <p>
        Sildenafil did little for chest pain. Pfizer decided to find out whether
        it could help men who had trouble getting or keeping an erection.
      </p>
      <p>
        In{" "}
        <a href="https://pubmed.ncbi.nlm.nih.gov/8813924/">
          a study published in 1996
        </a>
        , 12 men with erectile dysfunction each tried three different doses of
        sildenafil. They also tried a placebo, a pill with no drug in it. The
        researchers showed them what the paper calls “visual sexual
        stimulation.”
      </p>
      <p>Then they timed the erections.</p>
      <p>
        They counted only the time a measuring device registered more than 80%
        rigidity. On the placebo, the men averaged <strong>1.3 minutes.</strong>{" "}
        On 50 mg of sildenafil, they averaged <strong>11.2 minutes.</strong>
      </p>
      <p>
        In 1998, the U.S. Food and Drug Administration (FDA) approved sildenafil
        for erectile dysfunction. Pfizer called it <strong>Viagra.</strong>
      </p>
      <p>
        In 2012, Pfizer sold more than $2 billion worth of Viagra worldwide.
        That fall, U.S. pharmacies could already order generic sildenafil.
      </p>
      <p className="pull">
        So why did they have to wait five more years for generic Viagra?
      </p>
    </section>
  );
}

const before = weekAt("2018-09-12");
const after = weekAt("2018-10-17");
const revenue = (year: number) =>
  sales.find((row) => row.year === year)!.viagra_us_musd;

const steps = [
  {
    date: "2012–2017",
    title: (
      <>
        One drug, <em>two patents.</em>
      </>
    ),
    copy: (
      <>
        <p>
          Pfizer sold sildenafil under two names. Viagra treated erectile
          dysfunction. <strong>Revatio</strong> treated high blood pressure in
          the arteries of the lungs.
        </p>
        <p>
          When Pfizer’s U.S. patent on sildenafil expired in 2012, other
          companies started selling generic Revatio. But Pfizer still held a
          second patent on{" "}
          <em>using sildenafil to treat erectile dysfunction.</em>
        </p>
        <p>
          That patent gave Pfizer the right to block sales of generic Viagra.
          With a six-month extension for research in children, that protection
          was due to last until April 2020.
        </p>
        <p>
          In the meantime, the cost of stocking Viagra more than doubled. U.S.
          pharmacies paid an estimated <b>{money(brandAt("2014-01"))}</b> for a
          100 mg tablet in January 2014. By December 2017, they were paying{" "}
          <b>{money(brandAt("2017-12"))}</b>.
        </p>
      </>
    ),
  },
  {
    date: "December 2017",
    title: (
      <>
        Pfizer sells its <em>own generic.</em>
      </>
    ),
    copy: (
      <>
        <p>
          When a rival drugmaker, Teva, challenged the patent, Pfizer cut a
          deal. Teva could start selling generic Viagra in December 2017, more
          than two years early. In return, Teva would pay Pfizer a royalty.
        </p>
        <p>
          The FDA wanted to know how much sildenafil reached the bloodstream and
          how fast it got there. Teva had to show its pill matched Viagra on
          both counts. For proof that sildenafil worked, Teva could rely on
          Pfizer’s research. No need to time another erection.
        </p>
        <p>
          That December, Pfizer also began selling Viagra without the brand name
          through its subsidiary, Greenstone. Pharmacies now had three choices.
          Pfizer stood to make money on all three.
        </p>
        <p>
          In April 2018, the first month we have prices for both, pharmacies
          paid an estimated <b>{money(brandAt("2018-04"))}</b> per tablet for
          Viagra and <b className="generic">{money(genericAt("2018-04"))}</b>{" "}
          for the generic.
        </p>
      </>
    ),
  },
  {
    date: "June–October 2018",
    title: (
      <>
        From {money(before)} to <em>{Math.round(after * 100)}¢.</em>
      </>
    ),
    copy: (
      <>
        <p>
          Teva was the first generic maker to file a complete application
          challenging Pfizer’s patent. That earned Teva a 180-day head start
          over other generic makers. Pfizer’s own version was exempt because it
          used Viagra’s existing FDA approval.
        </p>
        <p>
          In June, those 180 days were up. Another manufacturer, Aurobindo,
          started selling its version. For most of the summer the generic still
          cost pharmacies about $26 a pill.
        </p>
        <p>
          On September 12, the government’s weekly report on pharmacy costs put
          the price at <b className="generic">{money(before)}</b>. A week later
          it was <b className="generic">{money(weekAt("2018-09-19"))}</b>. By
          October 17 it was{" "}
          <b className="generic">{Math.round(after * 100)}¢</b>.
        </p>
        <p>
          That’s a{" "}
          <strong>
            {(100 * (1 - after / before)).toFixed(1)}% drop in five weeks.
          </strong>{" "}
          The reports draw on invoices from earlier purchases, so we can’t
          pinpoint the day pharmacies started paying less.
        </p>
      </>
    ),
  },
  {
    date: "2018–2025",
    title: (
      <>
        Viagra’s price <em>stayed up.</em>
      </>
    ),
    copy: (
      <>
        <p>
          By December 2025, pharmacies paid an estimated{" "}
          <b>{money(brandAt("2025-12"))}</b> for a single Viagra tablet. The
          same amount of sildenafil in a generic tablet cost{" "}
          <b className="generic">{Math.round(genericAt("2025-12") * 100)}¢</b>.
        </p>
        <p>
          Why would the price of Viagra go <em>up</em> once it had competition?
          Economists have one explanation. The buyers who care most about price
          switch to the generic first. That leaves a smaller group willing to
          pay more for the name.
        </p>
        <p>
          Even at higher prices, Pfizer’s U.S. revenue from Viagra fell by more
          than 90%, from <strong>${revenue(2017)} million</strong> in 2017 to{" "}
          <strong>${revenue(2019)} million</strong> in 2019.
        </p>
      </>
    ),
  },
];

export function Timeline() {
  const story = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const elements = Array.from(story.current!.querySelectorAll("article"));
    const mobile = matchMedia("(max-width: 850px)");
    let frame = 0;
    function update() {
      frame = 0;
      const threshold = window.innerHeight * (mobile.matches ? 0.7 : 0.5);
      const active =
        elements.filter((el) => el.getBoundingClientRect().top <= threshold)
          .length - 1;
      setStage(Math.max(0, active));
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <section className="timeline" aria-label="How pharmacy costs changed">
      <div className="story-inner" ref={story}>
        <Chart stage={stage} />
        <div className="steps">
          {steps.map((step, i) => (
            <article key={i} id={`step-${i}`}>
              <div className="mono">{step.date}</div>
              <h2>{step.title}</h2>
              {step.copy}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
