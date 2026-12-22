import { useState } from "react";
import chains from "../data/manual/chain-prices.json";
import cash from "./data/story/06-cash.json";
import { money, year19 } from "./prices";

const MAX = 90;
const mail = cash.outputs.costplus.find((r) => r.strength === "100mg")!;
const medicare = cash.outputs.partd_vs_nadac.find((r) => r.year === 2024)!;

const TAGS = [
  { who: "Online pharmacy, 30 pills, shipping included", when: 2026, price: mail.total_30_tablets_shipped / 30 },
  { who: "A pharmacy, buying its own stock", when: 2019, price: year19.generic_100mg! },
  { who: "Medicare plans, any strength", when: 2024, price: medicare.partd_per_unit },
  { who: "You, at a chain, no insurance", when: 2019, price: chains.generic, you: true },
];

export function Counter() {
  const [guess, setGuess] = useState(5);
  const [shown, setShown] = useState(false);
  const off = Math.abs(chains.generic - guess);
  return (
    <section className="counter">
      <div className="prose">
        <h2>Great news! It’s 50¢. Now go buy one.</h2>
        <p>
          In 2019, one generic 100 mg pill cost a pharmacy about{" "}
          <strong>50¢</strong>. That year, what did the big chains charge, on
          average, if you walked in without insurance?
        </p>
      </div>
      <figure className={`till ${shown ? "shown" : ""}`}>
        <div className="tag" role="status">
          <span>{shown ? "The price tag said" : "I’m guessing"}</span>
          <strong>{money(shown ? chains.generic : guess)}</strong>
          <span>{shown ? (off < 3 ? "You’ve done this before." : `You said ${money(guess)}.`) : "for one pill"}</span>
        </div>
        {!shown && (
          <>
            <input type="range" min={0.5} max={MAX} step={0.5} value={guess} aria-label="Your guess, in dollars" aria-valuetext={money(guess)} onChange={(e) => setGuess(+e.target.value)} />
            <button className="big-button" onClick={() => setShown(true)}>
              Ring it up
            </button>
          </>
        )}
      </figure>
      {shown && (
        <div className="prose reveal">
          <p>
            <strong>{money(chains.generic)}</strong>, for a pill that cost
            about 50¢. Why leave it that high?
          </p>
          <p>
            Because the tag isn’t really for you. It’s for insurance companies.
            Some of their contracts say they’ll pay the price they negotiated or
            the price on the tag, whichever is lower. If a pharmacy cuts its tag
            to $5, those insurers get to pay $5 too.
          </p>
          <p>
            So the tag stays high, just in case. If you have insurance that
            covers the pill, or a coupon, you skip it. If you have neither, it’s
            your price.
          </p>
          <figure className="tags">
            <figcaption>One generic pill, four prices</figcaption>
            {TAGS.map((t) => (
              <div key={t.who} className={t.you ? "you" : ""}>
                <span>
                  {t.who} <i>{t.when}</i>
                </span>
                <b style={{ "--w": t.price / chains.generic } as React.CSSProperties}>
                  {money(t.price)}
                </b>
              </div>
            ))}
            <small>
              Different years and methods, so compare the sizes and not the
              cents. <a href="#s-retail">Details</a>
            </small>
          </figure>
          <p>
            Competition made the pill cheap. Nothing made anyone tell you.
          </p>
        </div>
      )}
    </section>
  );
}
