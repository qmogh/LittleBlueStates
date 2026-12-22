import type { ReactNode } from "react";

const INK = "#1d1238";
export const FLOWERS = {
  red: ["#ff5533", "#d93315"],
  blue: ["#3a66ff", "#1a3fd6"],
  white: ["#ffffff", "#d9dcef"],
} as const;
export type Flower = keyof typeof FLOWERS;

// Walk up the stem, bending a little more at every step. droop 0 stands, 1 hangs.
export function stem(length: number, droop: number, lean = 0) {
  const n = 24;
  let x = 0;
  let y = 0;
  let angle = 0;
  const points = ["0,0"];
  for (let i = 1; i <= n; i++) {
    angle = lean + droop * 2.85 * (i / n) ** 2.2;
    x += (length / n) * Math.sin(angle);
    y -= (length / n) * Math.cos(angle);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return { points: points.join(" "), x, y, angle: (angle * 180) / Math.PI };
}

export function Bloom({ color = "red" }: { color?: Flower }) {
  const [light, dark] = FLOWERS[color];
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      <path d="M0 0C-24-30-18-78 0-100C18-78 24-30 0 0Z" fill={dark} />
      <path d="M0 2C-44 2-52-44-37-94C-18-82-2-60 2-34Z" fill={light} />
      <path d="M0 2C44 2 52-44 37-94C18-82 2-60-2-34Z" fill={light} />
      <path d="M0 3C-29 3-34-42 0-78C34-42 29 3 0 3Z" fill={light} />
      <path
        d="M-9-14C-15-28-11-42-4-52"
        fill="none"
        stroke={color === "white" ? "#b9bedd" : "#ffffff"}
        strokeOpacity=".75"
        strokeLinecap="round"
      />
    </g>
  );
}

// Origin is the foot of the stem. Upright, the whole flower is `length + 100 * bloom` tall.
export function Tulip({
  length = 260,
  droop = 0,
  lean = 0,
  color = "red",
  bloom = 1,
  leaves = true,
  leafAt = 0,
}: {
  length?: number;
  droop?: number;
  lean?: number;
  color?: Flower;
  bloom?: number;
  leaves?: boolean;
  leafAt?: number;
}) {
  const s = stem(length, droop, lean);
  const k = length / 260;
  const sag = 1 - Math.max(0, droop) * 0.45;
  return (
    <g>
      <polyline points={s.points} fill="none" stroke={INK} strokeWidth={15 * bloom} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={s.points} fill="none" stroke="#17a062" strokeWidth={8.5 * bloom} strokeLinecap="round" strokeLinejoin="round" />
      {leaves && (
        <g fill="#17a062" stroke={INK} strokeWidth={3.5 / k} strokeLinejoin="round" transform={`translate(0 ${-leafAt}) scale(${k} ${k * sag})`}>
          <path d="M0-12C-18-60-70-96-84-170C-38-150-4-100 0-12Z" />
          <path d="M0-4C10-50 60-70 82-128C36-116 2-74 0-4Z" fill="#0f854f" />
        </g>
      )}
      <g transform={`translate(${s.x} ${s.y}) rotate(${s.angle}) scale(${bloom})`}>
        <Bloom color={color} />
      </g>
    </g>
  );
}

export function Vase({ water, children }: { water: string; children: ReactNode }) {
  const glass = "M-34-150V-104C-34-78-62-66-62-30V-8Q-62 6-48 6H48Q62 6 62-8V-30C62-66 34-78 34-104V-150";
  return (
    <g>
      <path d="M-34-104C-34-78-62-66-62-30V-8Q-62 6-48 6H48Q62 6 62-8V-30C62-66 34-78 34-104Z" fill={water} style={{ transition: "fill 1.6s" }} />
      {children}
      <path d={glass} fill="#ffffff" fillOpacity=".22" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M-42-150H42" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M-47-28C-46-48-32-58-27-74" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

// The branded one: a rounded diamond, about 60 x 42, centred on the origin.
export function BluePill() {
  const top = "M-27-3Q-32-7-26-11L-6-21Q0-24 6-21L26-11Q32-7 27-3L6 9Q0 12-6 9Z";
  return (
    <g stroke={INK} strokeWidth="2.6" strokeLinejoin="round">
      <path d="M-30-7V1Q-29 5-26 7L-6 18Q0 21 6 18L26 7Q29 5 30 1V-7Z" fill="#1a3fd6" />
      <path d={top} fill="#4a76ff" />
      <path d="M-17-8L-3-15" stroke="#fff" strokeOpacity=".8" strokeLinecap="round" fill="none" />
    </g>
  );
}

export function PillIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-34 -27 68 51" aria-hidden="true">
      <BluePill />
    </svg>
  );
}
