import { useState } from "react";
import cash from "./data/story/06-cash.json";
import { PillIcon } from "./Tulip";
import { whole } from "./prices";

const FIRST = 985_000_000;
const NEXT = cash.outputs.costplus.find((r) => r.strength === "100mg")!.price_per_unit;
const cents = (NEXT * 100).toFixed(1) + "¢";
const SHOWN = 60;

export function Press() {
  const [made, setMade] = useState(1);
  const add = (n: number) => setMade((m) => m + n);
  const extra = (made - 1) * NEXT;
  return (
    <section className="press">
      <div className="prose">
        <h2>Meet pill no. 1 and pill no. 2.</h2>
      </div>
      <div className="line">
        <div className="first">
          <PillIcon />
          <strong>${whole(FIRST)}</strong>
          <p>
            <b>Pill no. 1.</b> The lab, the trials, the ten years and the 92
            drugs that didn’t work.
          </p>
        </div>
        <div className="second">
          <PillIcon />
          <strong>{cents}</strong>
          <p>
            <b>Pill no. 2.</b> Some powder and a machine.
          </p>
        </div>
      </div>
      <div className="maker">
        <div className="belt" aria-hidden="true">
          {Array.from({ length: Math.min(made - 1, SHOWN) }, (_, i) => (
            <PillIcon key={i} />
          ))}
        </div>
        <div className="buttons">
          <button className="big-button" onClick={() => add(1)}>
            Make another
          </button>
          <button className="big-button" onClick={() => add(1000)}>
            Make 1,000
          </button>
        </div>
        <p role="status">
          {made === 1 ? (
            "You’ve made one pill. It was the expensive one."
          ) : (
            <>
              You’ve made <b>{whole(made)}</b> pills. All the ones after the
              first added{" "}
              <b>{extra < 1 ? `${(extra * 100).toFixed(1)}¢` : `$${extra.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</b>{" "}
              to the bill.
            </>
          )}
        </p>
        <small>
          {cents} is what an online pharmacy charges for one 100 mg generic
          today, before fees. <a href="#s-cost">Where these numbers come from</a>
        </small>
      </div>
      <div className="prose">
        <p>
          That’s the strange thing about medicine. Nearly all of the cost is in
          figuring out <em>which</em> pill to make. Once you’ve done that, a
          rival can skip the billion-dollar part, start at pill no. 2, and sell
          it for a nickel.
        </p>
        <p className="pull">So who’d ever pay for pill no. 1?</p>
      </div>
    </section>
  );
}
