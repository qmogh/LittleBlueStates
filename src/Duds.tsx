import { useRef, useState } from "react";
import cash from "./data/story/06-cash.json";

// BIO/QLS/Informa 2011–2020 phase transition rates (52.0, 28.9, 57.8, 90.6%),
// applied to 100 drugs and rounded.
export const STAGES = [
  { n: 48, name: "Stopped after phase 1", ask: "Is it safe?", line: "Didn’t make it past the first safety tests." },
  { n: 37, name: "Stopped after phase 2", ask: "Does it do anything?", line: "Safe enough. Didn’t do enough." },
  { n: 6, name: "Stopped after phase 3", ask: "Does it work in a crowd?", line: "Made it to the giant, expensive trial. Then stopped." },
  { n: 1, name: "Never approved", ask: "Does the FDA agree?", line: "Finished every trial. The FDA application went nowhere." },
  { n: 8, name: "Became a medicine", ask: "", line: "It’s a medicine! Get this one a tulip." },
];
const WIN = STAGES.length - 1;

function deal() {
  const deck = STAGES.flatMap((s, i) => Array<number>(s.n).fill(i));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const costplus = cash.outputs.costplus.find((r) => r.strength === "100mg")!;

export function Duds() {
  const [deck] = useState(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [all, setAll] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  const last = open.length ? deck[open.at(-1)!] : null;
  const wins = open.filter((i) => deck[i] === WIN).length;

  return (
    <section className="duds">
      <div className="prose">
        <h2>Your turn. Find a drug that works.</h2>
        <p>
          You run a drug company now. Congratulations. These are 100 drugs
          about to be tested in people for the first time. They all looked
          great in the lab.
        </p>
      </div>
      <div className="lab">
        <p className="verdict" role="status">
          {all ? (
            "That’s a normal decade."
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
        </p>
        {all ? (
          <div className="stages" ref={result} tabIndex={-1}>
            {STAGES.map((s, i) => (
              <div key={s.name} className={i === WIN ? "win" : ""}>
                <p>
                  <strong>{s.n}</strong> {s.name}
                  {s.ask && <em>{s.ask}</em>}
                </p>
                <div>
                  {Array.from({ length: s.n }, (_, j) => (
                    <i key={j} className={`capsule ${i === WIN ? "hit" : "dud"}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="capsules">
            {deck.map((stage, i) => {
              const shown = open.includes(i);
              return (
                <button
                  key={i}
                  disabled={shown}
                  aria-label={shown ? `Drug ${i + 1}: ${STAGES[stage].name}` : `Test drug ${i + 1}`}
                  onClick={() => setOpen([...open, i])}
                >
                  <i className={`capsule ${shown ? (stage === WIN ? "hit" : "dud") : ""}`} style={{ rotate: `${((i * 47) % 70) - 35}deg` }} />
                </button>
              );
            })}
          </div>
        )}
        {!all && (
          <button
            className="text-button"
            onClick={() => {
              setAll(true);
              requestAnimationFrame(() => result.current?.focus({ preventScroll: true }));
            }}
          >
            {open.length > 4 ? "I get it. Test all of them" : "Skip ahead and test all of them"}
          </button>
        )}
      </div>
      <div className="prose">
        <p>
          About <strong>8 in 100</strong> make it, and the trip takes{" "}
          <a href="#s-duds">10.5 years on average.</a> Somebody has to pay for
          the other 92. Counting the flops, one study put the typical cost of
          getting a single new drug to market at{" "}
          <a href="#s-cost">
            <strong>$985 million.</strong>
          </a>{" "}
          Others say it’s more than twice that.
        </p>
        <p>
          And once you finally have one? Copies are practically free. An online
          pharmacy will sell you 100 mg of the drug in Viagra for{" "}
          <strong>{(costplus.price_per_unit * 100).toFixed(1)}¢</strong> before
          fees.
        </p>
        <p className="pull">
          So the first pill costs a billion dollars and the second one costs a
          nickel. Who’d ever pay for the first?
        </p>
      </div>
    </section>
  );
}
