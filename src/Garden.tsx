import { useEffect, useRef, useState } from "react";
import { Bloom } from "./Tulip";
import { at, history, money, type PricePoint } from "./prices";

const START = "2014-01";
const points = history.filter((p) => p.date < "2018-09");
const month = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// What each step shows: how far time has run, and which plants are up.
const VIEWS = [
  { until: "2014-01-01", weed: false },
  { until: "2017-12-01", weed: false },
  { until: "2017-12-01", weed: true },
  { until: "2018-08-01", weed: true },
];

function PriceGarden({ stage }: { stage: number }) {
  const [narrow] = useState(() => matchMedia("(max-width: 850px)").matches);
  const W = narrow ? 420 : 720;
  const H = narrow ? 330 : 560;
  const pad = { l: 44, r: narrow ? 26 : 46, t: 70, b: 40 };
  const view = VIEWS[stage];
  const end = points.findIndex((p) => p.date === view.until);
  const [shown, setShown] = useState(end);
  const [hover, setHover] = useState<number | null>(null);

  // Grow toward the step's month, a couple of months per frame.
  useEffect(() => {
    if (shown === end) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(end);
      return;
    }
    const frame = requestAnimationFrame(() =>
      setShown((s) => s + Math.sign(end - s)),
    );
    return () => cancelAnimationFrame(frame);
  }, [shown, end]);

  const x = (i: number) =>
    pad.l + (i / (points.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - (v / 70) * (H - pad.t - pad.b);
  const line = (key: "brand" | "generic" | "five20") =>
    points
      .slice(0, shown + 1)
      .map((p, i) => (p[key] == null ? "" : `${x(i)},${y(p[key])}`))
      .filter(Boolean)
      .join(" ");
  const i = Math.min(hover ?? shown, shown);
  const now: PricePoint = points[i];
  const tip = points[shown];
  const k = narrow ? 0.42 : 0.62;

  return (
    <figure className="garden">
      <figcaption>
        <span className="when">{month(now.date)}</span>
        <span className="key brand">
          Viagra <b>{money(now.brand!)}</b>
        </span>
        <span className={`key generic ${now.generic ? "" : "off"}`}>
          Generic <b>{now.generic ? money(now.generic) : "—"}</b>
        </span>
        <span className={`key weed ${view.weed ? "" : "off"}`}>
          Five 20s <b>{money(now.five20!)}</b>
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`What pharmacies paid for 100 mg, ${START} to ${view.until.slice(0, 7)}. Viagra rose from ${money(at(START).brand!)} to ${money(tip.brand!)}.`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - box.left) / box.width) * W;
          const n = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (points.length - 1));
          setHover(Math.max(0, Math.min(points.length - 1, n)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        {[20, 40, 60].map((v) => (
          <g key={v} className="grid">
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} />
            <text x={pad.l - 8} y={y(v) + 5} textAnchor="end">
              ${v}
            </text>
          </g>
        ))}
        {points.map((p, j) =>
          p.date.endsWith("-01-01") ? (
            <text key={p.date} className="tick" x={x(j)} y={H - 14} textAnchor="middle">
              {p.date.slice(0, 4)}
            </text>
          ) : null,
        )}
        <rect x="0" y={H - pad.b} width={W} height="6" className="soil" />
        {view.weed && (
          <g className="sprout">
            <polyline points={line("five20")} className="vine" />
            {points.slice(0, shown + 1).map((p, j) =>
              j % 6 === 2 ? (
                <g key={p.date} transform={`translate(${x(j)} ${y(p.five20!) - 5})`}>
                  {[0, 72, 144, 216, 288].map((a) => (
                    <ellipse key={a} cx="0" cy="-5" rx="3.4" ry="5" transform={`rotate(${a})`} className="petal" />
                  ))}
                  <circle r="3" className="eye" />
                </g>
              ) : null,
            )}
          </g>
        )}
        <polyline points={line("brand")} className="stalk-edge" />
        <polyline points={line("brand")} className="stalk" />
        <g transform={`translate(${x(shown)} ${y(tip.brand!)}) rotate(24) scale(${k})`}>
          <Bloom color="blue" />
        </g>
        {tip.generic && (
          <g>
            <polyline points={line("generic")} className="stalk-edge" />
            <polyline points={line("generic")} className="stalk" />
            <g transform={`translate(${x(shown)} ${y(tip.generic)}) rotate(24) scale(${k})`}>
              <Bloom color="white" />
            </g>
          </g>
        )}
        {hover !== null && (
          <line className="cross" x1={x(i)} x2={x(i)} y1={pad.t - 30} y2={H - pad.b} />
        )}
      </svg>
      <small>
        Estimated cost to U.S. pharmacies for 100 mg. <a href="#s-prices">Source</a>
      </small>
    </figure>
  );
}

const dec17 = at("2017-12");

export function Deal() {
  const wrap = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const cards = wrap.current!.querySelectorAll("article");
    const update = () => {
      const line = innerHeight * (innerWidth <= 850 ? 0.82 : 0.6);
      let n = 0;
      cards.forEach((c, i) => {
        if (c.getBoundingClientRect().top <= line) n = i;
      });
      setStage(n);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <section className="deal">
      <div className="prose">
        <h2>So we made a deal.</h2>
        <p>
          Invent a drug and publish the recipe. In return, the government keeps
          everyone else from selling it for a while, and you can charge
          whatever people will pay. When the time’s up, the drug belongs to
          everybody.
        </p>
        <p>
          That’s a patent. They last 20 years from the day you file. Here’s
          what one looks like in bloom.
        </p>
      </div>
      <div className="scrolly" ref={wrap}>
        <PriceGarden stage={stage} />
        <div className="cards">
          <article>
            <h3>January 2014</h3>
            <p>
              One 100 mg Viagra costs a pharmacy{" "}
              <b>{money(at("2014-01").brand!)}</b>. Pfizer is the only company
              in America allowed to sell it.
            </p>
          </article>
          <article>
            <h3>Four years later</h3>
            <p>
              <b>{money(dec17.brand!)}</b>. The pill hasn’t changed. It’s the
              same shape, the same color and the same 100 mg. The price just
              grew.
            </p>
          </article>
          <article>
            <h3>There’s a weed in here</h3>
            <p>
              Pfizer had two patents. The one on the <em>molecule</em> ran out
              in 2012. The other covered <em>using it for erections</em>, and
              that one was still going.
            </p>
            <p>
              Pfizer also sold the molecule as a lung drug called Revatio, in 20
              mg tablets. That version could go generic. It did.
            </p>
            <p>
              Get out a pencil: 20 mg × 5 = 100 mg. In December 2017, five of
              those cost a pharmacy <b>{money(dec17.five20!)}</b>. One Viagra
              cost <b>{money(dec17.brand!)}</b>.
            </p>
            <p>
              It was legal for a doctor to prescribe the lung pills for the
              other thing. You just had to know to ask.
            </p>
          </article>
          <article>
            <h3>The generic, sort of</h3>
            <p>
              A company called Teva challenged the second patent. They settled:
              Teva could sell generic Viagra from December 2017, two years
              early, and pay Pfizer a royalty. Pfizer launched its own generic
              the same month.
            </p>
            <p>
              Teva’s reward for going first was a 180-day head start on
              everyone else. So for months there were two generics, one paying
              Pfizer and one made by Pfizer. The price settled at{" "}
              <b>{money(at("2018-04").generic!)}</b>.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
