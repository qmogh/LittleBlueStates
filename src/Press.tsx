import { useState } from "react";
import { PillIcon } from "./Tulip";
import { whole } from "./prices";

const FIRST = 985_000_000;
// Our estimate of what one 100 mg tablet costs to make, after Hill et al. (2018):
// 140 mg of sildenafil citrate at about $69/kg, as much again in filler at
// $2.63/kg, and a cent to press, coat and pack it. Rounded to the cent.
const NEXT = Math.round(100 * (0.00014 * 68.7 + 0.00014 * 2.63 + 0.01)) / 100;
const cents = Math.round(NEXT * 100) + "¢";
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
            <b>Pill no. 1.</b> What it costs to develop: the lab, the
            trials, the ten years and all the drugs that didn’t work.
          </p>
        </div>
        <div className="second">
          <PillIcon />
          <strong>~{cents}</strong>
          <p>
            <b>Pill no. 2.</b> What it costs to make: some powder and a
            machine.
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
              first added about{" "}
              <b>{extra < 1 ? `${Math.round(extra * 100)}¢` : `$${extra.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</b>{" "}
              to the bill.
            </>
          )}
        </p>
        <small>
          {cents} is our estimate for the ingredients plus pressing and
          packing one tablet. <a href="#s-cost">How we got it</a>
        </small>
      </div>
      <div className="prose">
        <p>
          That’s the strange thing about medicine. Nearly all of the cost is in
          figuring out <em>which</em> pill to make. Once you’ve done that, a
          rival can skip the billion-dollar part, start at pill no. 2, and sell
          it for pennies.
        </p>
        <p className="pull">So who’d ever pay for pill no. 1?</p>
      </div>
    </section>
  );
}
