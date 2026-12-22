import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Bloom, Tulip } from "./Tulip";
import { money, weekAt } from "./prices";

const TOP = weekAt("2018-09-12");
const LEDGE = weekAt("2018-09-19");
const BOTTOM = weekAt("2018-10-17");
// One pixel is one cent.
const px = (price: number) => (TOP - price) * 100;
const place = (price: number) => ({ "--y": `${px(price)}px` }) as CSSProperties;

const NOTES: { price: number; text: string; date?: string }[] = [
  { price: TOP, date: "September 12, 2018", text: "The government’s weekly price report says generic Viagra costs pharmacies $26.02 a pill." },
  { price: 21.5, text: "You’re falling to the next report. It came out seven days later." },
  { price: 17, text: "Still the same week." },
  { price: 13, text: "You’re now passing a decent sandwich." },
  { price: 9, text: "A bad sandwich." },
  { price: LEDGE, date: "September 19", text: "$4.38. It rests here for four weeks." },
  { price: 2.4, text: "Then it falls off that, too." },
];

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

  return (
    <section className="fall" aria-label="The price of generic Viagra falls">
      <div className="prose">
        <h2>Then the head start ran out.</h2>
        <p>
          In June 2018 the other drugmakers were let in. All summer, nothing
          happened. Then this did, drawn to scale. One pixel is one cent. Mind
          the gap.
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
            {n.date && <b>{n.date}</b>}
            {n.text}
          </p>
        ))}
        <div className="track">
          <div className="faller" ref={line}>
            <svg viewBox="-70 -115 140 130" aria-hidden="true" style={{ rotate: `${landed ? 96 : 150 + Math.sin(price * 1.7) * 26}deg` }}>
              <Bloom color="white" />
            </svg>
            <output aria-hidden="true">{money(price)}</output>
          </div>
        </div>
      </div>
      <div className="ground">
        <div className="prose">
          <h2>{Math.round(BOTTOM * 100)} cents.</h2>
          <p>
            By October 17 the price was down{" "}
            <strong>{(100 * (1 - BOTTOM / TOP)).toFixed(1)}% in five weeks.</strong>{" "}
            It kept sliding, and by the end of 2025 a pill was 14¢.
          </p>
          <p>
            That’s the other half of the deal, and it needs a crowd. The FDA
            looked at what happens to prices as more companies make the same
            drug. Say it starts at $100.
          </p>
        </div>
        <Crowd />
        <div className="prose">
          <p>
            One competitor helps a little. Two is how you get $26 Viagra. Six is
            how you get pocket change.
          </p>
        </div>
      </div>
    </section>
  );
}

export const CROWD = [
  { label: "Just the brand", price: 100, bloom: 1, color: "blue" },
  { label: "1 generic", price: 69, bloom: 1, color: "white" },
  { label: "2", price: 56, bloom: 1, color: "white" },
  { label: "4", price: 27, bloom: 1.5, color: "white" },
  { label: "6 or more", price: 5, bloom: 2.8, color: "white" },
] as const;

function Crowd() {
  return (
    <figure className="crowd">
      <figcaption>Flower height is what a pharmacy pays</figcaption>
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
      <small>
        Median generic price against the brand’s price before competition.{" "}
        <a href="#s-competition">FDA, 2019</a>
      </small>
    </figure>
  );
}

