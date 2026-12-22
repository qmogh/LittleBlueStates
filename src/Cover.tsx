import { useEffect, useRef, useState } from "react";
import { BluePill, PillIcon, Tulip, Vase } from "./Tulip";
import { calm, useSeen, useSpring } from "./motion";

export function Cover() {
  const [dosed, setDosed] = useState(false);
  const [up, setUp] = useState(false);
  const [settled, setSettled] = useState(false);
  const droop = useSpring(up ? 0 : 1, 34, 4.2);

  function dose() {
    setDosed(true);
    setTimeout(() => setUp(true), calm() ? 0 : 900);
    // Explain it once the flower is up but still swaying.
    setTimeout(() => setSettled(true), calm() ? 0 : 1750);
  }

  return (
    <header className="cover" id="top">
      <h1 aria-label="What Goes Up">
        <span>What</span>
        <span>Goes</span>
        <span
          className="up"
          style={{ transform: `translateY(${droop * 0.03}em) rotate(${droop * 15}deg)` }}
        >
          Up
        </span>
      </h1>
      <svg className="hero" viewBox="-190 -500 480 515" role="img" aria-label={up ? "A tulip standing tall in a vase of blue water" : "A wilted tulip hanging over the side of a vase"}>
        <Vase water={dosed ? "#8fb0ff" : "#e9f3ff"}>
          <Tulip length={360} droop={droop} color="red" bloom={1.12} leafAt={138} />
        </Vase>
        {dosed && (
          <g className="plop">
            <g transform="scale(.62)">
              <BluePill />
            </g>
          </g>
        )}
      </svg>
      <div className="dek">
        <p className="lede">
          A serious story about why medicine costs what it does, starring the
          least serious medicine we could find.
        </p>
        <p className="by">By Amogh Chaubey</p>
        {!settled && (
          <button className="big-button" onClick={dose} disabled={dosed}>
            <PillIcon /> {dosed ? "Give it a second" : "Give the flower a Viagra"}
          </button>
        )}
      </div>
      <div className="aside" role="status">
        {settled && (
          <p>
            This is real. In 1999, scientists reported that 1 mg of Viagra in
            the vase kept cut flowers from wilting for{" "}
            <a href="#s-flowers">about a week.</a> You just used 100 mg. Keep
            scrolling, it’ll be fine.
          </p>
        )}
      </div>
    </header>
  );
}

// The 1996 trial, replayed at one second per minute.
const ARMS = [
  { name: "Placebo", minutes: 1.3 },
  { name: "Viagra, 50 mg", minutes: 11.2 },
];

function Patient({ up, blue }: { up: boolean; blue: boolean }) {
  const droop = useSpring(up ? 0 : 0.92, 40, 6);
  return <Tulip length={190} droop={droop} color={blue ? "blue" : "white"} bloom={0.85} />;
}

function Trial() {
  const box = useRef<HTMLElement>(null);
  const seen = useSeen(box, 0.6);
  const [run, setRun] = useState(0);
  const [clock, setClock] = useState(0);
  const end = ARMS[1].minutes;
  const done = clock >= end;

  useEffect(() => {
    if (seen) setRun((r) => r || 1);
  }, [seen]);
  useEffect(() => {
    if (!run) return;
    if (calm()) {
      setClock(end);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min((now - start) / 1000, end);
      setClock(t);
      if (t < end) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [run, end]);

  return (
    <figure className="trial" ref={box}>
      <figcaption>The trial, sped up. One second is one minute.</figcaption>
      <div className="arms">
        {ARMS.map((arm, i) => (
          <div key={arm.name}>
            <svg viewBox="-110 -285 270 300" aria-hidden="true">
              <Patient blue={i === 1} up={run > 0 && clock < arm.minutes} />
              <path d="M-110 6H160" stroke="#1d1238" strokeWidth="4" />
            </svg>
            <strong>{Math.min(clock, arm.minutes).toFixed(1)} min</strong>
            <span>{arm.name}</span>
          </div>
        ))}
      </div>
      <button className="text-button" disabled={!done} onClick={() => setRun(run + 1)}>
        {done ? "Run it again, for science" : "Trial in progress"}
      </button>
      <small>
        Average minutes above 80% rigidity, measured by a device while 12 men
        received “visual sexual stimulation.” <a href="#s-trial">The study</a>
      </small>
    </figure>
  );
}

export function Accident() {
  return (
    <section className="prose accident">
      <h2>Nobody was trying to invent this.</h2>
      <p>
        Well, other than Giles Brindley, who you could argue made the
        precursor to Viagra. In 1983, the British professor gave an evening
        lecture in Las Vegas on treating impotence with an injection. He’d tried it on
        himself beforehand. Worried his slides weren’t making the
        point, he dropped his trousers, then waddled toward the front row so
        people could check. There was screaming.{" "}
        <a href="#s-brindley">That was the state of the art.</a>
      </p>
      <p>
        Pfizer was busy with something more respectable: chest pain. In 1991 it
        started giving people a heart drug called UK-92,480. As a heart drug,
        it was meh. It wore off so quickly that patients would have needed it
        three times a day.
      </p>
      <p>
        The healthy volunteers taking the most of it reported headaches,
        indigestion, sore muscles, and one more thing.
      </p>
      <p>After that, Pfizer ran a different kind of trial.</p>
      <Trial />
      <p>
        In March 1998 the Food and Drug Administration approved the failed
        heart drug as <strong>Viagra</strong>. By 2012 it was bringing in more
        than <strong>$2 billion a year.</strong>
      </p>
      <p>
        That isn’t how it usually goes. Viagra flunked one job and turned out
        to be spectacular at another. When most drugs flunk, there’s no second
        job. The years and the money are just gone, and nobody ever hears the
        name.
      </p>
      <p>How often does that happen? Have a go.</p>
    </section>
  );
}
