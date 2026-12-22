import { useEffect, useRef, useState } from "react";
import snapshot from "./data/sildenafil-2024.json";
import miamiStory from "./data/story/02-miami.json";
import { path, projection, topologyStates } from "./geo";
import { Bloom } from "./Tulip";
import "./explorer.css";

type BrandKey = "generic" | "viagra" | "revatio";
type ViewKey =
  | "genericShare"
  | "claims"
  | "per1000"
  | "costPerClaim"
  | "seniorShare";
type State = {
  fips: string;
  code: string;
  name: string;
  claims: number;
  fills30Day: number;
  drugCost: number;
  age65Plus: { claims: number };
  brands: Record<BrandKey, { claims: number }>;
};
type YearData = { year: number; states: State[] };
type ProviderAggregate = {
  claims: number;
  providers: number;
};
type ProviderState = {
  code: string;
  cities: Array<ProviderAggregate & { city: string }>;
  specialties: Array<ProviderAggregate & { specialty: string }>;
};
type ProviderCityPoint = {
  year: number;
  state: string;
  city: string;
  latitude: number;
  longitude: number;
};

type MapView = { scale: number; x: number; y: number };

const yearly = snapshot.yearly as YearData[];
const years = yearly.map(({ year }) => year);
// The city layers are much larger than the state map. Fetch only the selected period.
function useProviders(code: string | undefined, year: number) {
  const [details, setDetails] = useState<{
    year: number;
    state: ProviderState;
    points: ProviderCityPoint[];
  }>();
  useEffect(() => {
    if (!code) return;
    let active = true;
    const states =
      year === 2024
        ? import("./data/provider-footprint-2024.json").then(
            (m) => m.default.states,
          )
        : import("./data/provider-footprint-history.json").then(
            (m) => m.default.yearly.find((y) => y.year === year)?.states,
          );
    Promise.all([states, import("./data/provider-city-coordinates-2024.json")])
      .then(([rows, locations]) => {
        const state = rows?.find((row) => row.code === code);
        if (active && state)
          setDetails({
            year,
            state,
            points: locations.default.cities.filter(
              (c) => c.state === code && c.year === year,
            ),
          });
      })
      .catch(() => {
        if (active) setDetails(undefined);
      });
    return () => {
      active = false;
    };
  }, [code, year]);
  return details?.year === year && details.state.code === code
    ? details
    : undefined;
}

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
});
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const defaultMapView: MapView = { scale: 1, x: 0, y: 0 };
// Claims per 1,000 Part D enrollees (sql/02-miami.sql → state_rates).
const per1000ByYear = new Map<number, Map<string, number>>();
for (const row of miamiStory.outputs.state_rates as Array<{
  year: number;
  state: string;
  claims_per_1000: number;
}>) {
  if (!per1000ByYear.has(row.year)) per1000ByYear.set(row.year, new Map());
  per1000ByYear.get(row.year)!.set(row.state, row.claims_per_1000);
}

const viewLabels: Record<ViewKey, string> = {
  per1000: "Claims per 1,000 enrollees",
  genericShare: "Generic share",
  claims: "Total claims",
  costPerClaim: "Cost per claim",
  seniorShare: "Share for ages 65+",
};

function share(state: State, brand: BrandKey) {
  return state.claims ? state.brands[brand].claims / state.claims : 0;
}
function seniorShare(state: State) {
  return state.claims ? state.age65Plus.claims / state.claims : 0;
}
function costPerClaim(state: State) {
  return state.claims ? state.drugCost / state.claims : 0;
}
function formatValue(value: number, view: ViewKey) {
  return view === "genericShare" || view === "seniorShare"
    ? percent.format(value)
    : view === "costPerClaim"
      ? dollars.format(value)
      : view === "per1000"
        ? value.toFixed(1)
        : number.format(value);
}
function valueFor(state: State, view: ViewKey, year: number) {
  return view === "genericShare"
    ? share(state, "generic")
    : view === "seniorShare"
      ? seniorShare(state)
      : view === "costPerClaim"
        ? costPerClaim(state)
        : view === "per1000"
          ? (per1000ByYear.get(year)?.get(state.code) ?? 0)
          : state.claims;
}
// White to Viagra blue. Shares run 0 to 100%; the rest run 0 to the top state.
const isShare = (view: ViewKey) =>
  view === "genericShare" || view === "seniorShare";
function fillFor(value: number, max: number, view: ViewKey) {
  const t = isShare(view) ? value : Math.sqrt(value / max);
  return `color-mix(in srgb, var(--blue) ${(100 * t).toFixed(1)}%, white)`;
}
function nationalShare(states: State[], brand: BrandKey) {
  const claims = states.reduce((sum, state) => sum + state.claims, 0);
  return (
    states.reduce((sum, state) => sum + state.brands[brand].claims, 0) / claims
  );
}

function TrendChart({ stateSeries }: { stateSeries: State[] }) {
  const width = 300;
  const height = 165;
  const pad = { top: 34, right: 18, bottom: 24, left: 4 };
  const x = (index: number) =>
    pad.left +
    index * ((width - pad.left - pad.right) / (stateSeries.length - 1));
  const y = (value: number) =>
    height - pad.bottom - value * (height - pad.top - pad.bottom);
  const points = stateSeries
    .map((state, index) => `${x(index)},${y(share(state, "generic"))}`)
    .join(" ");
  const nationalPoints = yearly
    .map(
      ({ states }, index) =>
        `${x(index)},${y(nationalShare(states, "generic"))}`,
    )
    .join(" ");
  return (
    <div className="trend">
      <h3>Generic share of claims</h3>
      <div className="chart-label">
        <span>
          <i className="state-dot" />
          {stateSeries[0].name}
        </span>
        <span>
          <i className="nation-dot" />
          All states
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Generic sildenafil share over time"
      >
        <line
          x1="0"
          x2={width}
          y1={y(0.5)}
          y2={y(0.5)}
          className="chart-guide"
        />
        <text x="2" y={y(0.5) - 4}>
          50% generic
        </text>
        <polyline points={nationalPoints} className="national-line" />
        <polyline points={points} className="stem-edge" />
        <polyline points={points} className="state-line" />
        <g
          transform={`translate(${x(stateSeries.length - 1)} ${y(share(stateSeries.at(-1)!, "generic"))}) scale(.3)`}
        >
          <Bloom color="white" />
        </g>
        {stateSeries.map((_, index) => (
          <text
            key={years[index]}
            x={x(index)}
            y={height - 4}
            textAnchor={
              index === 0
                ? "start"
                : index === stateSeries.length - 1
                  ? "end"
                  : "middle"
            }
          >
            {index === 0 || index === stateSeries.length - 1
              ? years[index]
              : ""}
          </text>
        ))}
      </svg>
    </div>
  );
}

function ProviderFootprint({
  footprint,
  activeCity,
  onCitySelect,
}: {
  footprint: ProviderState;
  activeCity: string | null;
  onCitySelect: (city: string) => void;
}) {
  const cities = footprint.cities.slice(0, 5);
  const specialties = footprint.specialties.slice(0, 4);
  const cityMax = cities[0]?.claims ?? 1;

  return (
    <section className="provider-footprint">
      <div className="provider-footprint-heading">
        <h3>Top cities, by claims</h3>
      </div>
      <div className="city-list">
        {cities.map((city) => (
          <button
            key={city.city}
            className={city.city === activeCity ? "active" : ""}
            onClick={() => onCitySelect(city.city)}
            aria-pressed={city.city === activeCity}
          >
            <span className="city-dot" />
            <span className="city-name">{city.city}</span>
            <i>
              <b style={{ width: `${(city.claims / cityMax) * 100}%` }} />
            </i>
            <strong>{number.format(city.claims)}</strong>
          </button>
        ))}
      </div>
      {activeCity && (
        <p className="city-detail">
          {activeCity}:{" "}
          {number.format(
            cities.find((city) => city.city === activeCity)?.claims ?? 0,
          )}{" "}
          claims from{" "}
          {number.format(
            cities.find((city) => city.city === activeCity)?.providers ?? 0,
          )}{" "}
          providers
        </p>
      )}
      <h3>Who prescribed it</h3>
      <div className="specialty-list">
        {specialties.map((specialty) => (
          <span key={specialty.specialty}>
            {specialty.specialty} <b>{number.format(specialty.claims)}</b>
          </span>
        ))}
      </div>
    </section>
  );
}

function ProviderCityDots({
  footprint,
  points,
  zoom,
  activeCity,
  onCitySelect,
}: {
  footprint: ProviderState;
  points: ProviderCityPoint[];
  zoom: number;
  activeCity: string | null;
  onCitySelect: (city: string) => void;
}) {
  const cities = footprint.cities.slice(0, 5);
  const cityMax = cities[0]?.claims ?? 1;

  return (
    <g
      className="practice-dots"
      aria-label="Reported prescriber practice cities"
    >
      {cities.map((city) => {
        const cityPoint = points.find((point) => point.city === city.city);
        const point = cityPoint
          ? projection([cityPoint.longitude, cityPoint.latitude])
          : null;
        if (!point) return null;
        return (
          <circle
            key={city.city}
            cx={point[0]}
            cy={point[1]}
            r={(6 + 9 * Math.sqrt(city.claims / cityMax)) / zoom}
            className={
              city.city === activeCity ? "practice-dot active" : "practice-dot"
            }
            vectorEffect="non-scaling-stroke"
            role="button"
            tabIndex={0}
            aria-label={`${city.city}: ${number.format(city.claims)} reported claims from ${number.format(city.providers)} providers`}
            onClick={(event) => {
              event.stopPropagation();
              onCitySelect(city.city);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onCitySelect(city.city);
              }
            }}
          >
            <title>{`${city.city}: ${number.format(city.claims)} reported claims`}</title>
          </circle>
        );
      })}
    </g>
  );
}

export default function Explorer() {
  const [year, updateYear] = useState(2024);
  function setYear(value: number) {
    updateYear(value);
    setSelectedCity(null);
  }
  const [view, setView] = useState<ViewKey>("per1000");
  const [selectedFips, setSelectedFips] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [manualMapView, setManualMapView] = useState<MapView>(defaultMapView);
  const manualMapViewRef = useRef(manualMapView);
  const touchPoints = useRef(new Map<number, { x: number; y: number }>());
  const touchGesture = useRef<{
    center: { x: number; y: number };
    distance: number;
    view: MapView;
  } | null>(null);
  const [hoveredFips, setHoveredFips] = useState<string | null>(null);
  const current = yearly.find((item) => item.year === year) ?? yearly.at(-1)!;
  const byFips = new Map(current.states.map((state) => [state.fips, state]));
  const selected = selectedFips ? byFips.get(selectedFips) : undefined;
  const providers = useProviders(selected?.code, year);
  const selectedSeries = selected
    ? yearly
        .map(
          ({ states }) => states.find((state) => state.fips === selected.fips)!,
        )
        .filter(Boolean)
    : [];
  const max = Math.max(
    ...current.states.map((state) => valueFor(state, view, year)),
  );
  const nationalGeneric = nationalShare(current.states, "generic");
  const hovered = hoveredFips ? byFips.get(hoveredFips) : undefined;
  const crossover = selectedSeries.findIndex(
    (state) => share(state, "generic") >= 0.5,
  );
  const rank = selected
    ? 1 +
      current.states.filter(
        (state) => valueFor(state, view, year) > valueFor(selected, view, year),
      ).length
    : 0;
  const claimIntensity = selected?.claims
    ? selected.fills30Day / selected.claims
    : 0;
  const nationalClaims = current.states.reduce(
    (sum, state) => sum + state.claims,
    0,
  );
  const nationalSeniorShare =
    current.states.reduce((sum, state) => sum + state.age65Plus.claims, 0) /
    nationalClaims;
  const nationalCostPerClaim =
    current.states.reduce((sum, state) => sum + state.drugCost, 0) /
    nationalClaims;
  const selectedShape =
    selected && selected.code !== "PR"
      ? topologyStates.features.find(
          (shape) => String(shape.id).padStart(2, "0") === selected.fips,
        )
      : undefined;
  const [centerX, centerY] = selectedShape
    ? path.centroid(selectedShape)
    : [480, 310];
  const [[minX, minY], [maxX, maxY]] = selectedShape
    ? path.bounds(selectedShape)
    : [
        [0, 0],
        [960, 620],
      ];
  const zoom = selectedShape
    ? Math.min(
        9,
        Math.max(1.65, Math.min(650 / (maxX - minX), 470 / (maxY - minY))),
      )
    : 1;
  const mapTransform = selectedShape
    ? `translate(480 310) scale(${zoom}) translate(${-centerX} ${-centerY})`
    : "translate(480 310) scale(1.2) translate(-480 -310)";
  const minManualMapScale = selectedShape ? 1 / zoom : 1;
  const zoomProgress = selectedShape
    ? (manualMapView.scale - minManualMapScale) / (1 - minManualMapScale)
    : 1;
  const autoMapOffset = selectedShape
    ? { x: 480 - zoom * centerX, y: 310 - zoom * centerY }
    : { x: 0, y: 0 };
  const manualMapOffset = {
    x:
      manualMapView.x -
      (1 - zoomProgress) * manualMapView.scale * autoMapOffset.x,
    y:
      manualMapView.y -
      (1 - zoomProgress) * manualMapView.scale * autoMapOffset.y,
  };
  const updateMapView = (next: MapView) => {
    manualMapViewRef.current = next;
    setManualMapView(next);
  };
  const mapPoint = (event: {
    clientX: number;
    clientY: number;
    currentTarget: SVGSVGElement;
  }) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * 960,
      y: ((event.clientY - bounds.top) / bounds.height) * 620,
    };
  };
  const zoomMapAt = (point: { x: number; y: number }, factor: number) => {
    const currentView = manualMapViewRef.current;
    const scale = Math.min(
      5,
      Math.max(minManualMapScale, currentView.scale * factor),
    );
    if (selectedShape && factor < 1 && scale <= minManualMapScale + 0.001) {
      setSelectedFips(null);
      setSelectedCity(null);
      resetMapView();
      return;
    }
    const ratio = scale / currentView.scale;
    updateMapView({
      scale,
      x: point.x - ratio * (point.x - currentView.x),
      y: point.y - ratio * (point.y - currentView.y),
    });
  };
  const resetMapView = () => updateMapView(defaultMapView);
  const chooseState = (fips: string | null) => {
    setSelectedFips(fips);
    setSelectedCity(null);
    resetMapView();
  };
  const twoTouchPoints = () => [...touchPoints.current.values()].slice(0, 2);

  return (
    <section className="switchboard" aria-label="State map explorer">
      <div className="switch-header">
        <h2>Find your state</h2>
        <p>
          Each prescription or refill counts as one claim, grouped by where the
          prescriber works. The map includes all uses of sildenafil, including
          treatment for high blood pressure in the lungs.
        </p>
        <select
          aria-label="Prescriber location"
          value={selectedFips ?? ""}
          onChange={(e) => chooseState(e.target.value || null)}
        >
          <option value="">All locations</option>
          {current.states.map((s) => (
            <option key={s.fips} value={s.fips}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="year-control">
        <button
          onClick={() => setYear(year - 1)}
          disabled={year === years[0]}
          aria-label="Previous year"
        >
          ←
        </button>
        <input
          type="range"
          min={years[0]}
          max={years.at(-1)}
          value={year}
          onChange={(event) => setYear(Number(event.target.value))}
          aria-label="Data year"
        />
        <button
          onClick={() => setYear(year + 1)}
          disabled={year === years.at(-1)}
          aria-label="Next year"
        >
          →
        </button>
        <strong>{year}</strong>
      </div>
      <div className="view-picker" role="group" aria-label="Map view">
        {(Object.keys(viewLabels) as ViewKey[]).map((key) => (
          <button
            key={key}
            onClick={() => setView(key)}
            aria-pressed={key === view}
            className={key === view ? "active" : ""}
          >
            {viewLabels[key]}
          </button>
        ))}
      </div>
      <div className="explorer">
        <div className="map-wrap">
          <div className="map-frame">
            <div className="map-controls" aria-label="Map controls">
              <button
                onClick={() => zoomMapAt({ x: 480, y: 310 }, 1.25)}
                aria-label="Zoom in"
              >
                +
              </button>
              <button
                onClick={() => zoomMapAt({ x: 480, y: 310 }, 0.8)}
                aria-label="Zoom out"
              >
                −
              </button>
              <button
                onClick={() => chooseState(null)}
                aria-label="Reset map view"
              >
                ↺
              </button>
            </div>
            <svg
              viewBox="0 0 960 620"
              role="group"
              aria-label={`United States map showing ${viewLabels[view]} in ${year}`}
              onPointerDown={(event) => {
                if (event.pointerType !== "touch") return;

                touchPoints.current.set(event.pointerId, mapPoint(event));
                if (touchPoints.current.size === 2) {
                  const [first, second] = twoTouchPoints();
                  touchGesture.current = {
                    center: {
                      x: (first.x + second.x) / 2,
                      y: (first.y + second.y) / 2,
                    },
                    distance: Math.hypot(
                      first.x - second.x,
                      first.y - second.y,
                    ),
                    view: manualMapViewRef.current,
                  };
                }
              }}
              onPointerMove={(event) => {
                if (!touchPoints.current.has(event.pointerId)) return;
                touchPoints.current.set(event.pointerId, mapPoint(event));
                const gesture = touchGesture.current;
                if (!gesture || touchPoints.current.size !== 2) return;
                event.preventDefault();
                const [first, second] = twoTouchPoints();
                const center = {
                  x: (first.x + second.x) / 2,
                  y: (first.y + second.y) / 2,
                };
                const scale = Math.min(
                  5,
                  Math.max(
                    minManualMapScale,
                    gesture.view.scale *
                      (Math.hypot(first.x - second.x, first.y - second.y) /
                        gesture.distance),
                  ),
                );
                if (scale <= minManualMapScale + 0.001) {
                  setSelectedFips(null);
                  setSelectedCity(null);
                  resetMapView();
                  return;
                }
                const ratio = scale / gesture.view.scale;
                updateMapView({
                  scale,
                  x: center.x - ratio * (gesture.center.x - gesture.view.x),
                  y: center.y - ratio * (gesture.center.y - gesture.view.y),
                });
              }}
              onPointerUp={(event) => {
                touchPoints.current.delete(event.pointerId);
                touchGesture.current = null;
              }}
              onPointerCancel={(event) => {
                touchPoints.current.delete(event.pointerId);
                touchGesture.current = null;
              }}
              onClick={() => {
                chooseState(null);
              }}
            >
              <g
                className="manual-map-layer"
                transform={`translate(${manualMapOffset.x} ${manualMapOffset.y}) scale(${manualMapView.scale})`}
              >
                <g className="map-layer" transform={mapTransform}>
                  {topologyStates.features.map((shape) => {
                    const state = byFips.get(String(shape.id).padStart(2, "0"));
                    if (!state || state.code === "PR") return null;
                    const value = valueFor(state, view, year);
                    return (
                      <path
                        key={state.fips}
                        d={path(shape) ?? undefined}
                        className={`state ${state.fips === selected?.fips ? "selected" : ""}`}
                        style={{ fill: fillFor(value, max, view) }}
                        tabIndex={-1}
                        role="button"
                        aria-label={`${state.name}: ${formatValue(value, view)}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          chooseState(state.fips);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            chooseState(state.fips);
                          }
                        }}
                        onMouseEnter={() => setHoveredFips(state.fips)}
                        onMouseLeave={() => setHoveredFips(null)}
                        onFocus={() => setHoveredFips(state.fips)}
                        onBlur={() => setHoveredFips(null)}
                      />
                    );
                  })}
                  {providers && (
                    <ProviderCityDots
                      footprint={providers.state}
                      points={providers.points}
                      zoom={zoom * manualMapView.scale}
                      activeCity={selectedCity}
                      onCitySelect={setSelectedCity}
                    />
                  )}
                </g>
              </g>
            </svg>
            <div className="legend">
              {isShare(view) ? "0%" : "0"}
              <i />
              {isShare(view) ? "100%" : formatValue(max, view)}
            </div>
            {hovered && hovered.fips !== selected?.fips && (
              <div className="tooltip">
                <strong>{hovered.name}</strong>
                {formatValue(valueFor(hovered, view, year), view)}
              </div>
            )}
          </div>
        </div>
        {selected ? (
          <aside className="receipt" key={`${selected.fips}-${year}`}>
            <p className="receipt-label">Sildenafil claims in {year}</p>
            <div className="state-heading">
              <h2>{selected.name}</h2>
            </div>
            <p className="receipt-lede">
              {crossover >= 0 ? (
                <>
                  In <strong>{years[crossover]}</strong>, generics accounted for
                  at least half of reported sildenafil claims here for the first
                  time in this data set.
                </>
              ) : (
                "Generics accounted for less than half of sildenafil claims in every year shown."
              )}{" "}
              In {year}, Viagra accounted for{" "}
              <strong>{percent.format(share(selected, "viagra"))}</strong> of
              claims.
            </p>
            <TrendChart stateSeries={selectedSeries} />
            <div className="stat-grid">
              <div>
                <span>Claims</span>
                <strong>{number.format(selected.claims)}</strong>
              </div>
              <div>
                <span>Ages 65+</span>
                <strong>{percent.format(seniorShare(selected))}</strong>
              </div>
              <div>
                <span>Average cost per claim</span>
                <strong>{dollars.format(costPerClaim(selected))}</strong>
              </div>
              <div>
                <span>30-day supplies per claim</span>
                <strong>{claimIntensity.toFixed(1)}</strong>
              </div>
            </div>
            <div className="brand-mix">
              <h3>Which pill</h3>
              {(["generic", "viagra", "revatio"] as BrandKey[]).map((brand) => (
                <div key={brand} className={brand}>
                  <label>
                    {brand === "generic"
                      ? "Generic sildenafil"
                      : brand[0].toUpperCase() + brand.slice(1)}
                  </label>
                  <i>
                    <b style={{ width: `${share(selected, brand) * 100}%` }} />
                  </i>
                  <strong>{percent.format(share(selected, brand))}</strong>
                </div>
              ))}
            </div>
            {providers && (
              <ProviderFootprint
                footprint={providers.state}
                activeCity={selectedCity}
                onCitySelect={setSelectedCity}
              />
            )}
            <p className="rank-note">
              No. {rank} of {current.states.length} for{" "}
              {viewLabels[view][0].toLowerCase() + viewLabels[view].slice(1)}.
            </p>
          </aside>
        ) : (
          <aside className="receipt federal-receipt" key={`federal-${year}`}>
            <p className="receipt-label">Sildenafil claims in {year}</p>
            <div className="state-heading">
              <h2>United States</h2>
            </div>
            <div className="stat-grid">
              <div>
                <span>Claims</span>
                <strong>{number.format(nationalClaims)}</strong>
              </div>
              <div>
                <span>Generic share</span>
                <strong>{percent.format(nationalGeneric)}</strong>
              </div>
              <div>
                <span>Ages 65+</span>
                <strong>{percent.format(nationalSeniorShare)}</strong>
              </div>
              <div>
                <span>Average cost per claim</span>
                <strong>{dollars.format(nationalCostPerClaim)}</strong>
              </div>
            </div>
            <div className="brand-mix">
              <h3>Which pill</h3>
              {(["generic", "viagra", "revatio"] as BrandKey[]).map((brand) => (
                <div key={brand} className={brand}>
                  <label>
                    {brand === "generic"
                      ? "Generic sildenafil"
                      : brand[0].toUpperCase() + brand.slice(1)}
                  </label>
                  <i>
                    <b
                      style={{
                        width: `${nationalShare(current.states, brand) * 100}%`,
                      }}
                    />
                  </i>
                  <strong>
                    {percent.format(nationalShare(current.states, brand))}
                  </strong>
                </div>
              ))}
            </div>
            <p className="rank-note">
              Totals include D.C. and Puerto Rico. Choose Puerto Rico in the
              location menu to see its figures.
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}
