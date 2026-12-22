import { useEffect, useRef, useState, type RefObject } from "react";

export const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

// A damped spring toward `target`. Low damping gives stems their wobble.
export function useSpring(target: number, stiffness = 60, damping = 7) {
  const [value, setValue] = useState(target);
  const state = useRef({ x: target, v: 0 });
  useEffect(() => {
    const s = state.current;
    if (calm()) {
      s.x = target;
      setValue(target);
      return;
    }
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      let dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      for (; dt > 0; dt -= 0.008) {
        const h = Math.min(dt, 0.008);
        s.v += (stiffness * (target - s.x) - damping * s.v) * h;
        s.x += s.v * h;
      }
      if (Math.abs(target - s.x) < 0.001 && Math.abs(s.v) < 0.001) {
        s.x = target;
        setValue(target);
        return;
      }
      setValue(s.x);
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, stiffness, damping]);
  return value;
}

// True once the element has been seen, and stays true.
export function useSeen(ref: RefObject<Element | null>, threshold = 0.4) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return seen;
}
