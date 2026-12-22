import { useEffect, useRef, useState } from "react";
import { PillIcon } from "./Tulip";
import { calm, useSeen } from "./motion";
import { at, latest, money, sales } from "./prices";

const COUNT = latest.brand_multiple!;
const us = (year: number) => sales.find((r) => r.year === year)!.viagra_us_musd;

// Small position-based physics: gravity, walls, and circles that refuse to overlap.
// ponytail: fixed 6 solver passes, fine for ~600 pills; raise it if the pile looks squashy.
function pour(canvas: HTMLCanvasElement, onCount: (n: number) => void) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  const r = Math.sqrt((W * H * 0.6) / (COUNT * Math.PI));
  const X = new Float32Array(COUNT), Y = new Float32Array(COUNT);
  const PX = new Float32Array(COUNT), PY = new Float32Array(COUNT);
  let n = 0;
  let still = 0;
  let frame = 0;

  function add() {
    X[n] = PX[n] = W * (0.5 + 0.42 * Math.sin(n * 0.21)) + (n % 5) - 2;
    X[n] = PX[n] = Math.max(r, Math.min(W - r, X[n]));
    Y[n] = -r - (n % 6) * r * 2.1;
    PY[n] = Y[n] - 5;
    n++;
  }
  function solve() {
    const cell = r * 2;
    const cols = Math.ceil(W / cell) + 1;
    for (let pass = 0; pass < 6; pass++) {
      const grid = new Map<number, number[]>();
      for (let i = 0; i < n; i++) {
        X[i] = Math.max(r, Math.min(W - r, X[i]));
        Y[i] = Math.min(H - r, Y[i]);
        const key = Math.floor(Y[i] / cell) * cols + Math.floor(X[i] / cell);
        const bucket = grid.get(key);
        if (bucket) bucket.push(i);
        else grid.set(key, [i]);
      }
      for (let i = 0; i < n; i++) {
        const cy = Math.floor(Y[i] / cell), cx = Math.floor(X[i] / cell);
        for (let gy = cy - 1; gy <= cy + 1; gy++)
          for (let gx = cx - 1; gx <= cx + 1; gx++)
            for (const j of grid.get(gy * cols + gx) ?? []) {
              if (j <= i) continue;
              const dx = X[j] - X[i], dy = Y[j] - Y[i];
              const d = Math.hypot(dx, dy) || 0.01;
              if (d >= r * 2) continue;
              const push = (r * 2 - d) / 2 / d;
              X[i] -= dx * push; Y[i] -= dy * push;
              X[j] += dx * push; Y[j] += dy * push;
            }
      }
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.strokeStyle = "#1d1238";
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.arc(X[i], Y[i], r * 0.92, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.stroke();
      const a = i * 2.4;
      ctx.beginPath();
      ctx.moveTo(X[i] - Math.cos(a) * r * 0.45, Y[i] - Math.sin(a) * r * 0.45);
      ctx.lineTo(X[i] + Math.cos(a) * r * 0.45, Y[i] + Math.sin(a) * r * 0.45);
      ctx.strokeStyle = "#b9bedd";
      ctx.stroke();
      ctx.strokeStyle = "#1d1238";
    }
  }
  function advance() {
    if (n < COUNT) {
      for (let k = 0; k < 4 && n < COUNT; k++) add();
      onCount(n);
    }
    let moved = 0;
    for (let i = 0; i < n; i++) {
      const vx = (X[i] - PX[i]) * 0.97, vy = (Y[i] - PY[i]) * 0.97;
      PX[i] = X[i]; PY[i] = Y[i];
      X[i] += Math.max(-r, Math.min(r, vx));
      Y[i] += Math.max(-r, Math.min(r * 1.4, vy + 0.45));
    }
    solve();
    for (let i = 0; i < n; i++) moved = Math.max(moved, Math.abs(X[i] - PX[i]) + Math.abs(Y[i] - PY[i]));
    still = n === COUNT && moved < 0.35 ? still + 1 : 0;
  }
  function tick() {
    advance();
    draw();
    frame = still < 30 ? requestAnimationFrame(tick) : 0;
  }
  function kick(e: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const mx = e.clientX - box.left, my = e.clientY - box.top;
    for (let i = 0; i < n; i++) {
      const dx = X[i] - mx, dy = Y[i] - my;
      const d = Math.hypot(dx, dy) || 1;
      if (d > r * 7) continue;
      PX[i] -= (dx / d) * r * 1.1;
      PY[i] -= (dy / d) * r * 0.8 - r;
    }
    still = 0;
    if (!frame) frame = requestAnimationFrame(tick);
  }
  if (calm()) {
    for (let i = 0; i < 700; i++) advance();
    draw();
  } else {
    frame = requestAnimationFrame(tick);
    canvas.addEventListener("pointerdown", kick);
  }
  return () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener("pointerdown", kick);
  };
}

export function Pile() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const seen = useSeen(canvas, 0.35);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (seen) return pour(canvas.current!, setCount);
  }, [seen]);
  return (
    <section className="pile">
      <div className="prose">
        <h2>Real Viagra did not get the memo.</h2>
        <p>
          With a 14¢ version on the shelf, you’d expect the blue one to get
          cheaper. It went up. By December 2025, pharmacies were paying{" "}
          <strong>{money(at("2025-12").brand!)}</strong> for one.
        </p>
      </div>
      <figure>
        <div className="one">
          <PillIcon />
          <p>
            In {latest.year}, one Viagra cost a pharmacy as much as{" "}
            <strong>{count || COUNT}</strong> generics.
          </p>
        </div>
        <p className="jar">Generic Viagra. Same drug, same 100 mg.</p>
        <canvas ref={canvas} role="img" aria-label={`A pile of ${COUNT} white generic tablets`} />
        <small>
          They’re all there. Poke them. <a href="#s-pile">How we counted</a>
        </small>
      </figure>
      <div className="prose">
        <p>
          Economists have an explanation. Everyone who cares about the price
          leaves, so the only people left are the ones who don’t. You can charge
          those people quite a lot.
        </p>
        <p>
          There just aren’t many of them. Pfizer’s U.S. Viagra sales went from{" "}
          <strong>${us(2017)} million</strong> in 2017 to{" "}
          <strong>${us(2019)} million</strong> two years later.
        </p>
      </div>
    </section>
  );
}
