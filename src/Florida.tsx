import miami from "./data/story/02-miami.json";
import snapshot from "./data/sildenafil-2024.json";
import { path, topologyStates } from "./geo";
import { BluePill } from "./Tulip";
import { whole } from "./prices";

const YEAR = 2015;
const share = miami.outputs.florida_share.find((r) => r.year === YEAR)!;
const plans = (area: string) =>
  miami.outputs.plan_coverage.find((r) => r.plan_year === 2019 && r.area === area)!.covering_share;
const pct = (v: number, d = 0) => (100 * v).toFixed(d) + "%";
const codes = new Map(snapshot.states.map((s) => [s.code, s.fips]));

// Hand out exactly 100 pills: whole numbers first, then the largest leftovers.
const states = miami.outputs.state_rates
  .filter((r) => r.year === YEAR)
  .map((r) => {
    const exact = (100 * (r.viagra_claims ?? 0)) / share.us_viagra_claims;
    return { code: r.state, n: Math.floor(exact), rest: exact % 1 };
  })
  .sort((a, b) => b.rest - a.rest);
const spare = 100 - states.reduce((sum, s) => sum + s.n, 0);
states.slice(0, spare).forEach((s) => s.n++);

const pills = states
  .filter((s) => s.n)
  .sort((a, b) => a.n - b.n)
  .flatMap(({ code, n }) => {
    const shape = topologyStates.features.find((f) => String(f.id).padStart(2, "0") === codes.get(code));
    // The projection has no Puerto Rico, so its pill floats in the ocean.
    let [cx, cy] = shape ? path.centroid(shape) : [NaN, NaN];
    if (Number.isNaN(cx)) [cx, cy] = [905, 585];
    if (code === "FL") cx += 14;
    return Array.from({ length: n }, (_, i) => ({
      code,
      x: cx + 8.6 * Math.sqrt(i) * Math.cos(i * 2.4),
      y: cy + 6.6 * Math.sqrt(i) * Math.sin(i * 2.4),
    }));
  });

export function Florida() {
  return (
    <section className="florida">
      <div className="prose">
        <h2>Meanwhile, in Florida</h2>
        <p>
          Since 2007, Medicare’s standard drug benefit has been banned from
          paying for erection pills. In {YEAR}, Medicare drug plans processed{" "}
          <strong>{whole(share.us_viagra_claims)}</strong> Viagra prescriptions
          and refills anyway.
        </p>
        <p>Here are 100 pills to stand in for all of them.</p>
      </div>
      <figure>
        <svg viewBox="60 20 900 620" role="group" aria-label={`Of every 100 Medicare Viagra prescriptions in ${YEAR}, 93 were written in Florida, 3 in New York and 1 each in four other places.`}>
          {topologyStates.features.map((f) => (
            <path key={String(f.id)} d={path(f) ?? undefined} className={String(f.id) === "12" ? "fl" : ""} />
          ))}
          {pills.map((p, i) => (
            <g key={i} transform={`translate(${p.x} ${p.y})`} className={p.code === "PR" ? "adrift" : ""} {...(p.code === "PR" && { tabIndex: 0, role: "img", "aria-label": "Puerto Rico" })}>
              <g transform="scale(.33)">
                <BluePill />
              </g>
              {/* The big invisible circle makes it easy to hover or tap. */}
              {p.code === "PR" && (
                <>
                  <circle r="38" fill="transparent" />
                  <text y="32" textAnchor="middle">(Puerto Rico)</text>
                </>
              )}
            </g>
          ))}
        </svg>
        <div className="tally">
          <strong>{Math.round(100 * share.fl_share_of_viagra)}</strong>
          <p>of every 100 came from Florida, home to {pct(share.fl_share_of_partd_enrollees, 1)} of the people in Medicare drug plans. It’s under there somewhere.</p>
        </div>
        <small>
          <a href="#s-florida">Source</a>
        </small>
      </figure>
      <div className="prose">
        <p>
          The ban has a side door. Private companies run Medicare drug plans,
          and they’re allowed to throw in extras. Around Miami, Viagra was the
          extra. In 2019, the first year we could check,{" "}
          <strong>{pct(plans("Miami-Dade"))}</strong> of plans sold in
          Miami-Dade covered Viagra or its generic. In the rest of the country,{" "}
          <strong>{pct(plans("Rest of US"), 1)}</strong> did.
        </p>
        <p>
          It’s a silly example of something that isn’t. Whether you can afford a
          drug depends on the drug, and also on your plan, your zip code and how
          hard someone was competing for you.
        </p>
      </div>
    </section>
  );
}
