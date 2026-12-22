import { useEffect, useRef, useState } from "react";
import { history, money, weeks, type PricePoint } from "./prices";

const dropStart = weeks.findIndex((p) => p.date === "2018-09-12");
const dropEnd = weeks.findIndex((p) => p.date === "2018-10-17");
const scenes = [
  {
    series: history.filter((p) => p.date < "2018"),
    ticks: [0, 20, 40, 60, 80],
  },
  {
    series: history.filter((p) => p.date < "2018-09"),
    ticks: [0, 20, 40, 60, 80],
  },
  { series: weeks, ticks: [0, 10, 20, 30] },
  { series: history, ticks: [0, 20, 40, 60, 80, 100] },
];

function label(date: string, weekly: boolean) {
  return new Date(date + "T12:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: weekly ? "numeric" : undefined,
    year: "numeric",
    timeZone: "UTC",
  });
}

function pointSummary(point: PricePoint, weekly: boolean) {
  return [
    label(point.date, weekly),
    point.brand && "Viagra " + money(point.brand),
    point.generic && "Generic " + money(point.generic),
  ]
    .filter(Boolean)
    .join(", ");
}

function Plot({ scene }: { scene: number }) {
  const { series, ticks } = scenes[scene];
  const weekly = scene === 2;
  const last = series.length - 1;
  const defaultDate = weekly
    ? "2018-10-17"
    : scene === 1
      ? "2018-04-01"
      : series[last].date;
  const [index, setIndex] = useState(() =>
    series.findIndex((p) => p.date === defaultDate),
  );
  const selected = series[index];
  const plot = useRef<HTMLDivElement>(null);
  const [{ width, height }, setSize] = useState({ width: 600, height: 380 });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize(entry.contentRect),
    );
    observer.observe(plot.current!);
    return () => observer.disconnect();
  }, []);

  const small = width < 480;
  const left = small ? 42 : 50;
  const right = width - (small ? 18 : 25);
  const top = 18;
  const bottom = height - 32;
  const x = (i: number) => left + (i * (right - left)) / last;
  const y = (value: number) =>
    bottom - (value / ticks.at(-1)!) * (bottom - top);
  const paths = (["brand", "generic"] as const).filter((k) =>
    series.some((p) => p[k] != null),
  );

  return (
    <figure className="prices">
      <figcaption className="mono">
        <span>Cost to pharmacies · 100 mg</span>
        <time>{label(selected.date, weekly)}</time>
      </figcaption>
      <div className="readouts">
        {paths.map((k) => (
          <div key={k} className={k}>
            <img
              alt=""
              src={`./art/${k === "brand" ? "blue" : "white"}.webp`}
            />
            <span>{k === "brand" ? "Viagra" : "Generic"}</span>
            <strong>{selected[k] == null ? "—" : money(selected[k])}</strong>
          </div>
        ))}
      </div>
      <div ref={plot} className="plot">
        <svg
          aria-hidden="true"
          width="100%"
          height="100%"
          viewBox={`0 0 ${width} ${height}`}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={left}
                x2={right}
                y1={y(tick)}
                y2={y(tick)}
                className="gridline"
              />
              <text x={left - 10} y={y(tick) + 4} textAnchor="end">
                ${tick}
              </text>
            </g>
          ))}
          {series.map((p, i) => {
            if (
              weekly
                ? i % 9 !== 0
                : i % (scene === 3 ? (small ? 36 : 24) : 12) !== 0
            )
              return null;
            return (
              <text key={i} x={x(i)} y={height - 8} textAnchor="middle">
                {weekly
                  ? label(p.date, true).split(",")[0]
                  : p.date.slice(0, 4)}
              </text>
            );
          })}
          {weekly && (
            <>
              <rect
                x={x(dropStart)}
                width={x(dropEnd) - x(dropStart)}
                y={top}
                height={bottom - top}
                fill="var(--red)"
                opacity=".1"
              />
              <g className="hand">
                <text
                  x={x(dropEnd - 2) + 6}
                  y={y(20)}
                  transform={`rotate(-6 ${x(dropEnd - 2) + 6} ${y(20)})`}
                >
                  5 weeks
                </text>
                <path
                  d={`M ${x(dropEnd - 1)} ${y(19)} q 20 6 14 30 l -5 -9 m 5 9 9 -8`}
                />
              </g>
            </>
          )}
          {scene === 0 && height > 195 && (
            <g className="hand">
              <text
                x={left + 10}
                y={y(60)}
                transform={`rotate(-5 ${left + 10} ${y(60)})`}
              >
                {money(series[0].brand!)} in 2014
              </text>
              <path
                d={`M ${left + 39} ${y(58)} Q ${left + 7} ${y(55)} ${left + 4} ${y(28) - 12} l -6 -10 m 6 10 9 -8`}
              />
            </g>
          )}
          {scene === 1 && (
            <g className="hand">
              <text x={x(last) - 20} y={y(26) + 40} textAnchor="end">
                First generic price
              </text>
              <path
                d={`M ${x(last - 4) - 50} ${y(26) + 22} q 29 3 38 -20 l -10 6 m 10 -6 -1 11`}
              />
            </g>
          )}
          {scene === 3 && height > 195 && (
            <g className="hand">
              <text x={right - 6} y={y(50)} textAnchor="end">
                Brand-name Viagra
              </text>
              <path
                d={`M ${right - 64} ${y(50) - 25} q 35 -5 38 -25 l -9 7 m 9 -7 4 10`}
              />
            </g>
          )}
          {paths.map((k) => {
            const value = selected[k];
            return (
              <g className={k} key={k}>
                <polyline
                  className="price-line"
                  pathLength="1"
                  points={series
                    .map((p, i) => (p[k] == null ? "" : x(i) + "," + y(p[k])))
                    .join(" ")}
                />
                {value != null && (
                  <circle
                    cx={x(index)}
                    cy={y(value)}
                    r="6"
                    fill="currentColor"
                    stroke="var(--sky)"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}
          <line
            x1={x(index)}
            x2={x(index)}
            y1={top}
            y2={bottom}
            stroke="currentColor"
            strokeDasharray="3 5"
            opacity=".45"
          />
        </svg>
        <input
          type="range"
          min={0}
          max={last}
          value={index}
          style={{ left: left - 8, width: right - left + 16 }}
          aria-label={
            weekly
              ? "Browse weekly generic costs"
              : "Browse monthly tablet costs"
          }
          aria-valuetext={pointSummary(selected, weekly)}
          onChange={(e) => setIndex(+e.target.value)}
        />
      </div>
      <div className="plot-foot">
        <a href="#data">Pharmacy cost data</a>
        <span>← Drag to see prices →</span>
      </div>
    </figure>
  );
}

export function Chart({ stage }: { stage: number }) {
  return (
    <div className="chart-frame">
      <Plot key={stage} scene={stage} />
    </div>
  );
}
