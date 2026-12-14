import { useEffect, useRef } from "react";
import { Board } from "./components/Board";
import { Checker } from "./components/Checker";
import { Cost } from "./components/Cost";
import { How } from "./components/How";
import { Integrate } from "./components/Integrate";
import { Receipts } from "./components/Receipts";
import { REPO_URL } from "./lib/config";
import { useScrollY } from "./hooks";

function Mark() {
  return (
    <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M21 44 L32 19 L43 44 M25.5 37 H38.5" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="square" />
    </svg>
  );
}

const NAV: [string, string][] = [
  ["Check", "#check"],
  ["How it works", "#how"],
  ["The run", "#receipts"],
  ["Cost", "#cost"],
  ["Build", "#build"],
];

export default function App() {
  const y = useScrollY();
  const root = useRef<HTMLDivElement>(null);

  // Section titles lift out of a mask once, as they enter the screen.
  // The heading is observed, not the clipped span, because clipped elements report no overlap.
  useEffect(() => {
    const spans = Array.from(root.current?.querySelectorAll<HTMLElement>(".rise") ?? []);
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.querySelector(".rise")?.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.4 },
    );
    spans.forEach((el) => el.parentElement && io.observe(el.parentElement));
    return () => io.disconnect();
  }, []);

  // The headline condenses a little as you scroll away from it.
  const width = Math.max(78, 132 - y * 0.06);

  return (
    <div ref={root} style={{ ["--hero-w" as string]: String(width) }}>
      <a className="skip" href="#check">
        Skip to the checker
      </a>
      <div className="progress-top" aria-hidden="true" style={{ transform: `scaleX(${Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - innerHeight))})` }} />
      <header className="nav">
        <div className="wrap nav-in">
          <a className="brand" href="#check" aria-label="Assay, back to the top">
            <Mark />
            <span>Assay</span>
          </a>
          <nav aria-label="Sections">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="roll" data-label={label}>
                <span>{label}</span>
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <Checker />
        <Board />
        <How />
        <Receipts />
        <Cost />
        <Integrate />
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <p className="foot-line">Trust is a decision each app makes for itself.</p>
          <p className="dim">
            Assay is a hackathon entry for the Gnome Tavern on Gno.land, running on the Onyx testnet. It is not audited and
            is not on mainnet.
          </p>
          <p>
            <a className="link" href={REPO_URL} target="_blank" rel="noreferrer">
              Source on GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
