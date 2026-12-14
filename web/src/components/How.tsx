import { useRef, useState } from "react";
import { useScrub } from "../hooks";

type Seg = [string, string];
const STEPS: { title: string; body: string; file: string; lines: Seg[][] }[] = [
  {
    title: "An issuer vouches",
    body: "Anyone can issue claims. An issuer signs one claim per address and claim type, with an optional expiry. Only that issuer can revoke it.",
    file: "issuer, from gnokey",
    lines: [
      [["c", "// a signed transaction from the issuer's key"]],
      [["", 'Attest(subject, "kyc-basic", "verified", 0)']],
      [["c", "// one record per issuer, subject and type;"]],
      [["c", "// attesting again replaces it"]],
    ],
  },
  {
    title: "Your app picks who to believe",
    body: "Assay holds no opinion about who is trustworthy. Your realm keeps its own list of issuers, and you can change it at any time without touching Assay.",
    file: "your realm",
    lines: [
      [["k", "var"], ["", " trusted = []"], ["k", "address"], ["", "{"]],
      [["s", '    "g1ursc…964ny"'], ["", ","], ["c", "  // hackathon"]],
      [["s", '    "g1qetz…xm70"'], ["", ","], ["c", "  // issuer2"]],
      [["", "}"]],
    ],
  },
  {
    title: "One line gates the function",
    body: "The check reads the registry and passes if any trusted issuer holds a valid claim. If none does, the transaction stops with a clear message.",
    file: "your realm",
    lines: [
      [["k", "func"], ["", " Post(cur "], ["k", "realm"], ["", ", text "], ["k", "string"], ["", ") {"]],
      [["", "    assay."], ["f", "Require"], ["", "(cur.Previous().Address(), "], ["s", '"kyc-basic"'], ["", ", trusted)"]],
      [["c", "    // only vouched addresses reach this line"]],
      [["", "}"]],
    ],
  },
];

export function How() {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  useScrub(ref, (p) => setI(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length * 0.999))));
  const s = STEPS[i];
  return (
    <section className="how" id="how" ref={ref} aria-labelledby="how-title">
      <div className="how-stage">
        <div className="wrap how-grid">
          <div>
            <h2 id="how-title" className="h2">
              <span className="rise">Three moves, in this order</span>
            </h2>
            <ol className="steps">
              {STEPS.map((st, n) => (
                <li key={st.title} className={n === i ? "on" : n < i ? "past" : ""}>
                  <button type="button" onClick={() => setI(n)} aria-current={n === i ? "step" : undefined}>
                    <span className="step-n">{n + 1}</span>
                    <span>
                      <strong>{st.title}</strong>
                      <span className="step-body">{st.body}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="editor" aria-live="polite">
            <div className="editor-bar">
              <span className="dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="mono">{s.file}</span>
            </div>
            <pre className="code code-lg" key={i}>
              <code>
                {s.lines.map((line, n) => (
                  <span key={n} className="ln">
                    {line.map(([cls, text], m) => (
                      <span key={m} className={cls}>
                        {text}
                      </span>
                    ))}
                    {"\n"}
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
