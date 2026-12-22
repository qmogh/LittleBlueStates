import { useEffect, useRef, useState } from "react";
import { annual, money } from "./prices";

// One drawn tablet for each generic in the rounded ratio. The faint outlines
// hold the scale steady as the reader moves between years.
function PillCount({ count }: { count: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    const pill = new Image();
    const draw = () => {
      ctx.clearRect(0, 0, 1250, 1150);
      for (let i = 0; i < annual.at(-1)!.brand_multiple!; i++) {
        ctx.save();
        ctx.translate((i % 25) * 50 + 25, 1125 - Math.floor(i / 25) * 50);
        if (i < count) {
          ctx.rotate(Math.sin(i * 177.21) * 1.12);
          ctx.drawImage(pill, -26, -26, 52, 52);
        } else {
          ctx.strokeStyle = "#ffffff38";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, 2 * Math.PI);
          ctx.stroke();
        }
        ctx.restore();
      }
    };
    pill.onload = draw;
    pill.src = "./art/white.webp";
    return () => {
      pill.onload = null;
    };
  }, [count]);
  return (
    <canvas
      aria-hidden="true"
      ref={canvas}
      className="pile"
      width="1250"
      height="1150"
    />
  );
}

export function Comparison() {
  const [index, setIndex] = useState(() =>
    matchMedia("(prefers-reduced-motion: reduce)").matches
      ? annual.length - 1
      : 0,
  );
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const changed = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || changed.current) return;
        setIndex(0);
        setPlaying(true);
        observer.disconnect();
      },
      { threshold: 0.52 },
    );
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (index === annual.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex((i) => i + 1), 520);
    return () => clearTimeout(timer);
  }, [playing, index]);

  const { year, brand_multiple, generic_100mg, viagra_100mg } = annual[index];
  return (
    <section ref={frame} className="comparison">
      <div className="count-wrap">
        <div className="equation">
          <div className="mono">What pharmacies paid in {year}</div>
          <h2>
            One <img alt="" src="./art/blue.webp" /> Viagra
            <br />
            cost about as much as
          </h2>
          <strong>{brand_multiple}</strong>
          <p>generic tablets.</p>
          <div className="time-control">
            <button
              type="button"
              onClick={() => {
                changed.current = true;
                if (index === annual.length - 1) setIndex(0);
                setPlaying(!playing);
              }}
              aria-label={
                playing
                  ? "Pause the comparison"
                  : "Play the comparison year by year"
              }
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d={
                    playing ? "M5 4H9V18H5ZM13 4H17V18H13Z" : "M6 3L19 11L6 19Z"
                  }
                />
              </svg>
            </button>
            <input
              type="range"
              aria-label="Compare annual pharmacy costs"
              min={0}
              max={annual.length - 1}
              value={index}
              aria-valuetext={`${year}. One Viagra cost about as much as ${brand_multiple} generic tablets.`}
              onChange={(e) => {
                changed.current = true;
                setPlaying(false);
                setIndex(+e.target.value);
              }}
            />
            <output>{year}</output>
          </div>
          <div className="unit-costs">
            Viagra {money(viagra_100mg!)} &nbsp; / &nbsp; Generic{" "}
            {money(generic_100mg!)}
          </div>
        </div>
        <PillCount count={brand_multiple!} />
        <p className="count-note">
          Each white pill stands for one 100 mg generic tablet. We used the
          average cost of each version that year and rounded the pill count to
          the nearest whole tablet. <a href="#data">How we calculated it</a>
        </p>
      </div>
    </section>
  );
}

const competitors = [
  { producers: "1", price: 69 },
  { producers: "2", price: 56 },
  { producers: "4", price: 27 },
  { producers: "6+", price: 5 },
];

export function Competition() {
  return (
    <section className="prose competition">
      <h2>What happens when six companies make the same pill?</h2>
      <p>
        The first company to sell a generic can win a pharmacy’s business by
        beating the brand’s price. By the time a sixth company comes along, it’s
        competing with five other generics.
      </p>
      <p>
        The FDA studied what pharmacies paid for prescription drugs before and
        after generics went on sale. Here’s how the results would look for a
        drug that originally cost a pharmacy $100.
      </p>
      <p>
        With one generic manufacturer, the typical price for the generic worked
        out to <strong>$69.</strong> With two, it fell to <strong>$56.</strong>{" "}
        With six or more, it was <strong>under $5.</strong>
      </p>
      <figure className="crowd">
        <figcaption>
          What a $100 drug cost pharmacies after it went generic
        </figcaption>
        <div className="mono">
          <span>Generic makers</span>
          <span>Generic cost</span>
        </div>
        {competitors.map(({ producers, price }) => (
          <div className="bar-row" key={producers}>
            <strong>{producers}</strong>
            <div>
              <i style={{ width: price + "%" }} />
              {price === 5 ? "Under " : ""}${price}
            </div>
          </div>
        ))}
        <small>
          The FDA reported the median discount for each group of drugs. We
          applied those discounts to a $100 example. The last bar stops at $5
          because the study reported a discount of more than 95%.{" "}
          <a href="#competition">FDA study, 2019</a>
        </small>
      </figure>
      <p>
        Every price so far comes from the pharmacy’s side of the counter. How
        much of that discount shows up on the price tag?
      </p>
    </section>
  );
}
