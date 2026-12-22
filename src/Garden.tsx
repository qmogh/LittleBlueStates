import { useEffect, useRef, useState } from "react";
import { Bloom, Tulip } from "./Tulip";
import { calm } from "./motion";
import { at, history, money } from "./prices";

const points = history.filter((p) => p.date < "2018-09");
const LAST = points.length - 1;
const DEC17 = points.findIndex((p) => p.date === "2017-12-01");
const month = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
const clamp = (v: number) => Math.max(0, Math.min(1, v));

// `step` is the card being read plus how far through it the reader is, so the
// plants grow exactly as fast as the page scrolls.
export function growth(step: number) {
  const grow = clamp((step - 0.45) / 1.1);
  const more = clamp((step - 3) / 0.45);
  return {
    until: grow * DEC17 + more * (LAST - DEC17),
    weed: clamp((step - 2) / 0.4),
  };
}

function PriceGarden({ step }: { step: number }) {
  const [narrow] = useState(() => matchMedia("(max-width: 850px)").matches);
  const [hover, setHover] = useState<number | null>(null);
  const W = narrow ? 420 : 720;
  const H = narrow ? 350 : 580;
  const pad = { l: 44, r: narrow ? 26 : 46, t: 84, b: 40 };
  const { until: tipAt, weed } = growth(step);
  const until = Math.floor(tipAt);
  const i = Math.min(hover ?? until, until);
  const now = points[i];
  const tip = points[until];
  const weedAt = weed * tipAt;
  const weeds = Math.floor(weedAt);

  const x = (n: number) => pad.l + (n / LAST) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - (v / 70) * (H - pad.t - pad.b);
  type Key = "brand" | "generic" | "five20";
  // Price at a fractional month, so tips glide instead of hopping month to month.
  const glide = (key: Key, to: number) => {
    const a = points[Math.floor(to)][key];
    const b = points[Math.min(LAST, Math.ceil(to))][key];
    return a == null || b == null ? a : a + (b - a) * (to % 1);
  };
  const line = (key: Key, to: number) => {
    const whole = points
      .slice(0, Math.floor(to) + 1)
      .map((p, n) => (p[key] == null ? "" : `${x(n)},${y(p[key])}`));
    const tip = glide(key, to);
    if (tip != null) whole.push(`${x(to)},${y(tip)}`);
    return whole.filter(Boolean).join(" ");
  };
  const brandTip = y(glide("brand", tipAt)!);
  const k = narrow ? 0.42 : 0.62;
  // Early on there’s no room to the left of the tulip, so its label goes right.
  const early = x(tipAt) < (narrow ? 170 : 220);

  return (
    <figure className="garden">
      <figcaption>
        <b>What a pharmacy pays for 100 mg</b>
        <span>{month(now.date)}</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Viagra cost pharmacies ${money(at("2014-01").brand!)} in January 2014 and ${money(tip.brand!)} in ${month(tip.date)}.`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - box.left) / box.width) * W;
          setHover(Math.round(clamp((px - pad.l) / (W - pad.l - pad.r)) * LAST));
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
        {weedAt > 0 && (
          <g>
            <polyline points={line("five20", weedAt)} className="vine" />
            {points.slice(0, weeds + 1).map((p, j) =>
              j % 6 === 2 ? (
                <g key={p.date} transform={`translate(${x(j)} ${y(p.five20!) - 5})`}>
                  <g className="daisy">
                    {[0, 72, 144, 216, 288].map((a) => (
                      <ellipse key={a} cx="0" cy="-5" rx="3.4" ry="5" transform={`rotate(${a})`} className="petal" />
                    ))}
                    <circle r="3" className="eye" />
                  </g>
                </g>
              ) : null,
            )}
            <text className="name" x={pad.l + 4} y={y(5) - 22}>
              Same drug, sold for lungs
              <tspan className="cost" dx="8">
                {money(now.five20!)}
              </tspan>
            </text>
          </g>
        )}
        <polyline points={line("brand", tipAt)} className="stalk-edge" />
        <polyline points={line("brand", tipAt)} className="stalk" />
        <g transform={`translate(${x(tipAt)} ${brandTip}) rotate(24) scale(${k})`}>
          <Bloom color="blue" />
        </g>
        <text className="name" x={x(tipAt) + (early ? (narrow ? 34 : 50) : -26)} y={brandTip - (early ? 16 : narrow ? 36 : 50)} textAnchor={early ? "start" : "end"}>
          Viagra
          <tspan className="cost" dx="8">
            {money(now.brand!)}
          </tspan>
        </text>
        {tip.generic && (
          <g>
            <polyline points={line("generic", tipAt)} className="stalk-edge" />
            <polyline points={line("generic", tipAt)} className="stalk" />
            <g transform={`translate(${x(tipAt)} ${y(glide("generic", tipAt)!)}) rotate(24) scale(${k})`}>
              <Bloom color="white" />
            </g>
            <text className="name" x={x(tipAt) - (narrow ? 38 : 60)} y={y(glide("generic", tipAt)!) - 6} textAnchor="end">
              Generic Viagra
              <tspan className="cost" dx="8">
                {money(now.generic ?? tip.generic)}
              </tspan>
            </text>
          </g>
        )}
        {hover !== null && (
          <line className="cross" x1={x(i)} x2={x(i)} y1={pad.t - 20} y2={H - pad.b} />
        )}
      </svg>
      <small>
        Estimated U.S. averages. The lung version is five 20 mg tablets.{" "}
        <a href="#s-prices">Source</a>
      </small>
    </figure>
  );
}

// Two locks on one pill. Years run 1998 to 2020 across the bar.
const YEARS = [1998, 2002, 2006, 2010, 2014, 2018];
const pos = (year: number) => `${((year - 1998) / 22.4) * 100}%`;

function Lock({ open }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 44 54" aria-hidden="true">
      <path d={open ? "M11 26V15a11 11 0 0 1 21-5" : "M11 26V15a11 11 0 0 1 22 0V26"} fill="none" stroke="#1d1238" strokeWidth="5" strokeLinecap="round" />
      <rect x="3" y="24" width="38" height="27" rx="6" fill="#ffd23f" stroke="#1d1238" strokeWidth="4" />
      <circle cx="22" cy="37" r="4" fill="#1d1238" />
    </svg>
  );
}

function Patents() {
  return (
    <figure className="patents">
      <div className="locks">
        <div>
          <Lock open />
          <h3>Patent no. 1: the molecule</h3>
          <p>
            Nobody else can make sildenafil, the chemical in the pill.{" "}
            <em>For anything.</em>
          </p>
        </div>
        <div>
          <Lock />
          <h3>Patent no. 2: the idea</h3>
          <p>
            Nobody else can sell sildenafil <em>for erections.</em> Discovering
            what it did counted as its own invention.
          </p>
        </div>
      </div>
      <div className="years" role="img" aria-label="The molecule patent ended in 2012. The erection patent, granted in 2002, was due to last until 2020.">
        <div className="bar" style={{ left: 0, width: pos(2012.7) }}>
          The molecule
        </div>
        <div className="bar two" style={{ left: pos(2002.8), width: `calc(100% - ${pos(2002.8)})` }}>
          The erection
        </div>
        <div className="gap" style={{ left: pos(2012.7) }}>
          From here on, anyone can make it. Just not for erections.
        </div>
        {YEARS.map((year) => (
          <span key={year} style={{ left: pos(year) }}>
            {year}
          </span>
        ))}
      </div>
      <small>
        From Viagra’s 1998 approval to the second patent’s 2020 end date.{" "}
        <a href="#s-patents">Source</a>
      </small>
    </figure>
  );
}

export function Deal() {
  const wrap = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const shown = useRef(0);
  useEffect(() => {
    const cards = [...wrap.current!.querySelectorAll("article")];
    const target = () => {
      const line = innerHeight * (innerWidth <= 850 ? 0.85 : 0.62);
      let n = 0;
      cards.forEach((card, i) => {
        if (card.getBoundingClientRect().top <= line) n = i;
      });
      const box = cards[n].getBoundingClientRect();
      return n + clamp((line - box.top) / box.height);
    };
    // Wheels scroll in jumps. Ease toward the target so the plants don't.
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const gap = target() - shown.current;
      const near = Math.abs(gap) < 0.0005 || calm();
      shown.current += near ? gap : gap * (1 - Math.exp(-Math.min(now - last, 50) / 160));
      last = now;
      setStep(shown.current);
      frame = near ? 0 : requestAnimationFrame(tick);
    };
    const update = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  const dec17 = points[DEC17];

  return (
    <section className="deal">
      <div className="prose">
        <h2>So we made a deal.</h2>
        <p>
          You pay for pill no. 1 and publish the recipe. In return, the
          government bans everyone else from making pill no. 2 for a while, and
          you can charge whatever people will pay. When the time’s up, the drug
          belongs to everybody.
        </p>
        <p>
          That’s a patent. It lasts 20 years from the day you file. But you can
          patent more than one thing about a drug, and Pfizer had two on
          Viagra.
        </p>
      </div>
      <Patents />
      <div className="prose">
        <p>
          Remember that gap. First, here’s what it’s like to be the only one
          selling something.
        </p>
      </div>
      <div className="scrolly" ref={wrap}>
        <PriceGarden step={step} />
        <div className="cards">
          <article>
            <h3>January 2014</h3>
            <p>
              Meet Viagra, the blue tulip. The taller it gets, the more it
              costs. Right now a pharmacy pays{" "}
              <b>{money(at("2014-01").brand!)}</b> for one pill.
            </p>
          </article>
          <article>
            <h3>It grows</h3>
            <p>
              By December 2017 the same pill costs <b>{money(dec17.brand!)}</b>.
              Nothing about it has changed. Nobody else is allowed to sell one,
              so the price goes where Pfizer wants it to go.
            </p>
          </article>
          <article>
            <h3>Now look down</h3>
            <p>
              See the weeds? That’s the same drug, at the same dose, for{" "}
              <b>{money(dec17.five20!)}</b>.
            </p>
            <p>
              Sildenafil also treats a rare kind of high blood pressure in the
              lungs. Once the molecule patent ended in 2012, other companies
              could make it for that. They did, and it got cheap.
            </p>
            <p>
              It was legal for a doctor to prescribe the lung pills for the
              other thing. You just had to know to ask.
            </p>
          </article>
          <article>
            <h3>A second tulip</h3>
            <p>
              A company called Teva went to court over the erection patent, and
              Pfizer settled. Teva got to sell generic Viagra from December
              2017, more than two years early, as long as it paid Pfizer a cut.
            </p>
            <p>
              A generic is the same drug without the famous name. This one cost
              pharmacies <b>{money(at("2018-04").generic!)}</b>. Better. Not{" "}
              <em>weeds</em> better.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

// Where things stand right before the crash: two flowers inside, a line outside.
export function Gate() {
  const pickets = [0, 1, 2, 3];
  return (
    <section className="gate">
      <div className="prose">
        <h2>Two flowers in the garden. A crowd at the gate.</h2>
        <p>
          So it’s the spring of 2018, and a pharmacy that wants Viagra has two
          choices: the blue one, or a generic that exists because of a lawsuit.
        </p>
      </div>
      <figure>
        <svg viewBox="0 0 1000 470" role="img" aria-label="A blue tulip for Viagra and a shorter white tulip for the generic stand inside a garden fence. Four small tulips wait outside the gate.">
          <g transform="translate(150 440)">
            <Tulip length={250} color="blue" />
          </g>
          <g transform="translate(370 440)">
            <Tulip length={92} bloom={0.6} color="white" />
          </g>
          {[650, 742, 834, 926].map((x, i) => (
            <g key={x} transform={`translate(${x} 440)`} className="waiting" style={{ animationDelay: `${i * -0.7}s` }}>
              <Tulip length={84 + ((i * 17) % 30)} bloom={0.55} lean={-0.16} color="white" />
            </g>
          ))}
          <g className="fence">
            <path d="M478 350H562M478 402H562" />
            {pickets.map((n) => (
              <path key={n} d={`M${480 + n * 24} 442V322l9-14 9 14V442Z`} />
            ))}
          </g>
          <path d="M0 443H1000" stroke="#1d1238" strokeWidth="6" />
        </svg>
        <div className="who">
          <p>
            <b>Viagra, $64</b>
            Made by Pfizer
          </p>
          <p>
            <b>The generic, $26</b>
            Made by Teva, which pays Pfizer, and also by Pfizer
          </p>
          <p>
            <b>Everyone else</b>
            Not allowed in until Teva’s 180-day head start is over
          </p>
        </div>
      </figure>
      <div className="prose">
        <p>
          The head start is a prize. The law gives it to the first company
          willing to take on a patent. Teva’s ran out in June 2018.
        </p>
        <p className="pull">What happens to a $26 pill when anyone can sell it?</p>
      </div>
    </section>
  );
}
