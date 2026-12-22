import { useEffect, useRef, useState } from "react";
import { calm } from "./motion";

// BIO/QLS/Informa 2011–2020 phase transition rates (52.0, 28.9, 57.8, 90.6%),
// applied to 100 drugs and rounded.
export const STAGES = [
  { n: 48, name: "Phase 1", ask: "Is it safe?", line: "Didn’t make it past the first safety tests." },
  { n: 37, name: "Phase 2", ask: "Does it do anything?", line: "Safe enough. Didn’t do enough." },
  { n: 6, name: "Phase 3", ask: "Does it work in a crowd?", line: "Made it to the giant, expensive trial. Then stopped." },
  { n: 1, name: "FDA review", ask: "Does the FDA agree?", line: "Finished every trial. The FDA application went nowhere." },
  { n: 8, name: "Medicine", ask: "It’s a medicine!", line: "It’s a medicine! Get this one a tulip." },
];
const WIN = STAGES.length - 1;
const COUNT = 100;
// Typical reasons drugs stop at each stage, for flavor. No capsule is a real drug.
const REASONS = [
  ["too toxic", "bad for livers", "awful rash", "ran out of money", "heart trouble"],
  ["did nothing", "tied with sugar pill", "barely worked", "side effects", "lost to old drug"],
  ["fell apart in 3,000 people", "lost to placebo", "too risky"],
  ["FDA said no"],
];
// Each trial is one sweep across the grid, with a beat to read its name first.
const PAUSE = 650;
const PASS = [2100, 2000, 1500, 1100];
// Then hold, so the FDA’s reject finishes falling before the result shows.
const HOLD = 1000;
const TOTAL = PASS.reduce((sum, ms) => sum + ms + PAUSE, HOLD);

function deal() {
  const deck = STAGES.flatMap((s, i) => Array<number>(s.n).fill(i));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Where the sweep is after `ms`: which trial, and how far across (0 to 1).
export function sweepAt(ms: number) {
  let pass = 0;
  while (pass < WIN && ms > PASS[pass] + PAUSE) ms -= PASS[pass++] + PAUSE;
  return { pass, x: pass === WIN ? 1 : Math.max(0, (ms - PAUSE) / PASS[pass]) };
}

export function Duds() {
  const [deck] = useState(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [clock, setClock] = useState<number | null>(null);
  const [cols, setCols] = useState(20);
  const [passed, setPassed] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const verdict = useRef<HTMLDivElement>(null);
  const byHand = open.length === COUNT;
  const sweeping = clock !== null && clock < TOTAL;
  const done = byHand || (clock !== null && clock >= TOTAL);
  const { pass, x } = sweepAt(clock ?? 0);
  const trial = STAGES[Math.min(pass, WIN - 1)];

  function sweep() {
    setCols(getComputedStyle(grid.current!).gridTemplateColumns.split(" ").length);
    setClock(calm() ? TOTAL : 0);
    verdict.current!.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!sweeping) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const ms = Math.max(0, now - start);
      setClock(Math.min(ms, TOTAL));
      if (ms < TOTAL) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [sweeping]);

  // Don't spoil the odds. They show once the drugs are tested, or once the
  // reader has scrolled the whole grid off the top of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.bottom < 0) setPassed(true);
    });
    observer.observe(grid.current!);
    return () => observer.disconnect();
  }, []);

  const swept = (i: number) => {
    if (clock === null || deck[i] === WIN) return false;
    return deck[i] < pass || (deck[i] === pass && x > ((i % cols) + 0.5) / cols);
  };
  const dead = (i: number) => deck[i] !== WIN && (open.includes(i) || swept(i));
  const left = deck.filter((_, i) => !dead(i)).length;
  const last = open.length ? deck[open.at(-1)!] : null;
  const wins = open.filter((i) => deck[i] === WIN).length;

  return (
    <section className="duds">
      <div className="prose">
        <h2>Find a drug that works.</h2>
        <p>
          You run a drug company now. Congratulations. These are 100 drugs
          about to be tested in people for the first time. They all looked
          great in the lab.
        </p>
      </div>
      <div className="lab">
        <div className="verdict" ref={verdict} tabIndex={-1} role={sweeping ? undefined : "status"}>
          {sweeping ? (
            <>
              <b>{trial.name}.</b> {trial.ask} <span className="left">{left} left</span>
            </>
          ) : done ? (
            <>
              <b>8 out of 100.</b> That’s a normal decade.
            </>
          ) : last === null ? (
            "Pick one."
          ) : (
            <>
              <b>{last === WIN ? "Hit." : "Dud."}</b> {STAGES[last].line}{" "}
              <span>
                {wins} for {open.length}
              </span>
            </>
          )}
        </div>
        <div className={`capsules ${sweeping ? "sweeping" : ""} ${done ? "done" : ""}`} ref={grid}>
          {deck.map((stage, i) => {
            const gone = dead(i);
            const hit = stage === WIN && (done || open.includes(i));
            // Early trials kill dozens, so only some of them get to say why.
            const says = !open.includes(i) && swept(i) && sweeping && (stage > 1 || i % 4 === stage);
            return (
              <button
                key={i}
                disabled={gone || hit || clock !== null}
                aria-label={gone || hit ? `Drug ${i + 1}: ${hit ? "became a medicine" : `stopped at ${STAGES[stage].name}`}` : `Test drug ${i + 1}`}
                onClick={() => setOpen([...open, i])}
                style={{ "--tilt": `${((i * 47) % 70) - 35}deg`, "--fling": i % 2 ? 1 : -1 } as React.CSSProperties}
              >
                <i className="slot" />
                <i className={`capsule ${gone ? "dud" : ""} ${hit ? "hit" : ""}`} />
                {says && <em aria-hidden="true" className={i % cols < 2 ? "left-edge" : i % cols > cols - 3 ? "right-edge" : ""}>{REASONS[stage][(i * 7 + Math.floor(i / cols) * 3) % REASONS[stage].length]}</em>}
              </button>
            );
          })}
          {sweeping && x > 0 && pass < WIN && <div className="beam" style={{ left: `${x * 100}%` }} />}
        </div>
        {!sweeping && !done && (
          <button className="text-button" onClick={sweep}>
            {open.length > 4 ? "I get it. Test all of them" : "Skip ahead and test all of them"}
          </button>
        )}
        {done && (
          <ol className="stages">
            {STAGES.map((s, i) => (
              <li key={s.name} className={i === WIN ? "win" : ""}>
                <strong>{s.n}</strong>
                <b>{i === WIN ? "became medicines" : i === 3 ? "stopped at FDA review" : `stopped at ${s.name.toLowerCase().replace(" ", "\u00a0")}`}</b>
                <span>{i === WIN ? "Drinks are on you." : s.ask}</span>
              </li>
            ))}
          </ol>
        )}
        {byHand && (
          <p className="byhand">
            <strong>You tested all 100 by hand.</strong> We don’t count
            visitors, so we can’t prove you’re the only one. But we’re
            worried about you, and impressed.{" "}
            <a href="https://www.pfizer.com/about/careers">Pfizer is hiring.</a>
          </p>
        )}
      </div>
      <div className="prose odds">
        {!(done || passed) ? (
          <p>How many do you think make it?</p>
        ) : (
        <p>
          About <strong>8 in 100</strong> make it, and the trip takes{" "}
          <a href="#s-duds">10.5 years on average.</a> The 8 have to pay for the
          other 92. Counting the flops, one study put the typical cost of
          getting a single new drug to market at{" "}
          <a href="#s-cost">
            <strong>$985 million.</strong>
          </a>{" "}
          Others say it’s more than twice that.
        </p>
        )}
      </div>
    </section>
  );
}
