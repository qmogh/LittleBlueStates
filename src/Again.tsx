import { useState } from "react";
import { PillIcon, Tulip } from "./Tulip";
import { useSpring } from "./motion";

const ROWS: [string, string, string][] = [
  ["It was for", "chest pain", "diabetes"],
  ["It also did", "you know", "weight loss"],
  ["One molecule, two names", "Viagra and Revatio", "Wegovy and Ozempic"],
  ["Its first U.S. approval", "1998", "2017"],
  ["Main U.S. patents end", "2012, then 2020", "2032, says its maker"],
  ["Who let the generics in", "Teva’s lawyers", "In Canada, an unpaid C$250 bill"],
];

function Field() {
  const [wilt, setWilt] = useState(true);
  const droop = useSpring(wilt ? 1 : 0, 34, 4.2);
  return (
    <div className="field">
      <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {/* The patient goes last so it wilts in front of everyone. */}
        {[0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 6].map((i) => {
          const mid = i === 6;
          return (
            <g key={i} transform={`translate(${i * 100} ${424 + ((i * 37) % 24)})`}>
              <Tulip
                length={mid ? 300 : 180 + ((i * 53) % 90)}
                lean={mid ? 0 : Math.sin(i * 5) * 0.12}
                droop={mid ? droop : 0}
                color={mid ? "blue" : i % 3 === 1 ? "red" : "white"}
                bloom={0.9}
              />
            </g>
          );
        })}
      </svg>
      <button className="big-button" onClick={() => setWilt(!wilt)}>
        <PillIcon /> {wilt ? "One for the road" : "That’ll last about a week"}
      </button>
    </div>
  );
}

export function Again() {
  return (
    <section className="again">
      <div className="prose">
        <h2>If this sounds familiar, check your fridge.</h2>
      </div>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">Sildenafil</th>
            <th scope="col">Semaglutide</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([k, a, b]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="prose">
        <p>
          About that bill. Keeping a patent alive in Canada means paying a small
          yearly fee. After 2018, Novo Nordisk stopped paying the one on
          semaglutide, the drug in Ozempic. It was around C$250. The company
          says{" "}
          <a href="#s-sema">that was on purpose.</a>
        </p>
        <p>
          In April 2026, Canada became the first G7 country to approve a
          generic. In the U.S., the flower’s still in bloom.
        </p>
        <h2>So, is it a good deal?</h2>
        <p>
          Mostly, yes. Someone took an expensive swing at chest pain, missed,
          and hit something else. We overpaid for about 20 years. Now it costs
          14¢, and it’ll be cheap for as long as people have use for it, which
          looks like a while.
        </p>
        <p>
          The fights are over the fine print: how long the overpaying lasts, who
          gets to end it, and whether the savings ever reach the person at the
          counter. For Viagra that’s funny. For most drugs it isn’t.
        </p>
      </div>
      <Field />
    </section>
  );
}
