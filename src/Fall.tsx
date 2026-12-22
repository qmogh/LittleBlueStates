import { useEffect, useRef, useState, type CSSProperties } from "react";
import { calm } from "./motion";
import { Bloom, Tulip } from "./Tulip";
import { money, weekAt } from "./prices";

const TOP = weekAt("2018-09-12");
const LEDGE = weekAt("2018-09-19");
const BOTTOM = weekAt("2018-10-17");
// One pixel is one cent.
const px = (price: number) => (TOP - price) * 100;
const place = (price: number) => ({ "--y": `${px(price)}px` }) as CSSProperties;

// The survey is weekly, so every price between two dated notes is one jump.
const NOTES: { price: number; text: string; date?: string; big?: string }[] = [
  { price: TOP, date: "September 12, 2018", text: "Generic Viagra costs pharmacies $26.02. It’s been about $26 for five months." },
  { price: 21, text: "The next price report is one week away. This is that week." },
  { price: 16.02, big: "−$10", text: "Same week." },
  { price: 12, text: "You’re now passing a decent sandwich. Same week." },
  { price: 8, text: "A bad sandwich. Still the same week." },
  { price: LEDGE, date: "September 19, 2018", text: "$4.38. That took seven days." },
  { price: 2.5, text: "It holds for three more reports. Then it drops again." },
];
function when(price: number) {
  if (price > TOP - 0.3) return "Sept. 12";
  if (price > LEDGE + 0.3) return "Sept. 12 to 19";
  if (price > LEDGE - 0.6) return "Sept. 19";
  return price > BOTTOM + 0.005 ? "Oct. 10 to 17" : "Oct. 17";
}

export function Fall() {
  const line = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLDivElement>(null);
  const [price, setPrice] = useState(TOP);
  useEffect(() => {
    const update = () => {
      const fallen = line.current!.getBoundingClientRect().top - start.current!.getBoundingClientRect().top;
      setPrice(Math.max(BOTTOM, Math.min(TOP, TOP - fallen / 100)));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  const landed = price <= BOTTOM + 0.005;
  useEffect(() => {
    // Phones that can buzz get to feel it. Browsers may ignore this.
    if (landed && !calm()) navigator.vibrate?.(60);
  }, [landed]);

  return (
    <section className="fall" aria-label="The price of generic Viagra falls">
      <div className="prose">
        <h2>Everyone gets in. The price collapses.</h2>
        <p>
          It held through the summer. Then, in five weeks, it was gone. You’re
          about to fall with it, drawn to scale: every pixel you scroll is one
          cent off the price of a pill.
        </p>
      </div>
      <div className="shaft" style={{ "--drop": `${px(0)}px`, "--land": `${px(BOTTOM)}px` } as CSSProperties}>
        <div ref={start} className="start" />
        {Array.from({ length: 26 }, (_, i) => 26 - i).map((v) => (
          <div key={v} className={`rung ${v % 5 ? "" : "major"}`} style={place(v)} aria-hidden="true">
            ${v}
          </div>
        ))}
        {NOTES.map((n) => (
          <p key={n.price} className={`note ${n.date ? "dated" : ""}`} style={place(n.price)}>
            {(n.date ?? n.big) && <b className={n.big ? "big" : ""}>{n.date ?? n.big}</b>}
            {n.text}
          </p>
        ))}
        <div className="track">
          <div className="faller" ref={line}>
            <svg className={landed ? "squash" : ""} viewBox="-70 -115 140 130" aria-hidden="true" style={{ rotate: `${landed ? 96 : 150 + Math.sin(price * 1.7) * 26}deg` }}>
              <Bloom color="white" />
            </svg>
            <output aria-hidden="true">
              {money(price)}
              <span>{when(price)}</span>
            </output>
          </div>
        </div>
      </div>
      <div className={`ground ${landed ? "thump" : ""}`}>
        <div className="impact" aria-hidden="true">
          <b>thump</b>
          {[-150, -100, -56, 56, 100, 150].map((x, i) => (
            <i key={x} style={{ "--x": `${x}px`, "--h": `${-30 - ((i * 23) % 50)}px` } as CSSProperties} />
          ))}
        </div>
        <div className="prose">
          <h2>{Math.round(BOTTOM * 100)} cents.</h2>
          <p>
            From $26.02 to 65¢ in five weeks. That’s{" "}
            <strong>{(100 * (1 - BOTTOM / TOP)).toFixed(1)}% off.</strong> It
            kept sliding after that, and by the end of 2025 a pill cost 14¢.
          </p>
          <h3>Why so far, so fast?</h3>
          <p>
            Generics are all the same drug, so there’s only one way to win a
            pharmacy’s business: be cheaper than the last company. Then someone
            does it to you.
          </p>
          <p>
            It isn’t just Viagra. The FDA checked a big batch of drugs to see
            what each new company did to the price. If the brand-name pill
            started at $100, this is what the generic would cost.
          </p>
        </div>
        <Crowd />
        <div className="prose">
          <p>
            One competitor helps a little. Two is how you get $26 Viagra. Six is
            how you get pocket change, and an erection.
          </p>
        </div>
      </div>
    </section>
  );
}

export const CROWD = [
  { label: "No generics, just the brand", price: 100, bloom: 1, color: "blue" },
  { label: "1", price: 69, bloom: 1, color: "white" },
  { label: "2", price: 56, bloom: 1, color: "white" },
  { label: "4", price: 27, bloom: 1.5, color: "white" },
  { label: "6 or more", price: 5, bloom: 2.8, color: "white" },
] as const;

function Crowd() {
  return (
    <figure className="crowd">
      <figcaption>What a pharmacy pays for a $100 drug once generics show up</figcaption>
      <div>
        {CROWD.map((c) => (
          <div key={c.label}>
            <strong>{c.price === 5 ? "under $5" : `$${c.price}`}</strong>
            {/* Every flower is 360 units tall before scaling, so its height is the price. */}
            <svg viewBox="-100 -365 200 365" style={{ height: `${c.price * 0.0325}em`, fontSize: 100 }} aria-hidden="true">
              <Tulip length={360 - 100 * c.bloom} bloom={c.bloom} color={c.color} />
            </svg>
            <span>{c.label}</span>
          </div>
        ))}
      </div>
      <p className="axis">Number of companies making the generic</p>
      <small>
        Median generic price against the brand’s price before competition.{" "}
        <a href="#s-competition">FDA, 2019</a>
      </small>
    </figure>
  );
}

