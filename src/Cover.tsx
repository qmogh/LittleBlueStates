import { useEffect, useRef, useState, type PointerEvent } from "react";

function Masthead() {
  const [share, setShare] = useState("Share");
  const [manual, setManual] = useState(false);
  const url = window.location.href.split("#")[0];

  useEffect(() => {
    if (share === "Share") return;
    const timer = setTimeout(() => setShare("Share"), 2400);
    return () => clearTimeout(timer);
  }, [share]);

  async function shareStory() {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShare("Copied!");
    } catch {
      setManual(true);
    }
  }

  return (
    <header className="masthead">
      <a className="wordmark" href="#top">
        <svg width="34" height="28" viewBox="0 0 34 28" aria-hidden="true">
          <path
            d="M2 15Q-1 12 3 9L13 2Q17-1 21 2L31 9Q35 12 31 15L21 22Q17 25 13 22Z"
            fill="currentColor"
          />
          <path
            d="M1 17 13 25Q17 28 21 25L33 17Q33 20 30 22L21 28Q17 30 13 28L4 22Q1 20 1 17"
            fill="currentColor"
          />
          <path d="m10 17 14-10" stroke="var(--paper)" strokeWidth="2.3" />
        </svg>
        Little Blue States
      </a>
      <nav aria-label="Story">
        <a className="source-link" href="#sources">
          Sources
        </a>
        <button type="button" onClick={shareStory} aria-live="polite">
          {share}
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 13V2m-4 4 4-4 4 4M3 10v7h14v-7" />
          </svg>
        </button>
        {manual && (
          <input
            aria-label="Copy story link"
            readOnly
            value={url}
            autoFocus
            onFocus={(e) => e.target.select()}
            onBlur={() => setManual(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setManual(false);
            }}
          />
        )}
      </nav>
    </header>
  );
}

// The illustrated tablets can be pulled out of the composition and let go.
function Tablet({ art, index }: { art: string; index: number }) {
  const grab = useRef<{ id: number; x: number; y: number } | null>(null);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (grab.current?.id !== e.pointerId) return;
    const x = e.clientX - grab.current.x;
    const y = e.clientY - grab.current.y;
    e.currentTarget.style.transform = `translate(${x}px, ${y}px) rotate(${x * 0.32}deg)`;
  }

  return (
    <div
      className={`tablet pos-${index}`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.classList.add("held");
      }}
      onPointerMove={move}
      onLostPointerCapture={(e) => {
        grab.current = null;
        e.currentTarget.style.transform = "";
        e.currentTarget.classList.remove("held");
      }}
    >
      <img src={`./art/${art}.webp`} draggable={false} alt="" />
    </div>
  );
}

export function Cover() {
  return (
    <div className="cover" id="top">
      <Masthead />
      <div className="tablets" aria-hidden="true">
        {["blue", "edge", "turn", "face", "spin", "blue", "edge", "turn"].map(
          (art, i) => (
            <Tablet art={art} index={i} key={i} />
          ),
        )}
      </div>
      <div className="cover-text">
        <h1>
          The Price of
          <br />
          <em>Getting It Up</em>
        </h1>
        <p>
          How Viagra got a 50¢ generic
          <br className="small-break" /> with a $42 price tag.
        </p>
        <div className="byline">
          By <strong>Amogh Chaubey</strong>
        </div>
      </div>
      <a href="#start" className="scroll" aria-label="Scroll to the story">
        <span>Scroll to read</span>
        <svg viewBox="0 0 24 32" width="24" height="32" aria-hidden="true">
          <path
            d="M12 1v28m-9-9 9 9 9-9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
          />
        </svg>
      </a>
    </div>
  );
}
