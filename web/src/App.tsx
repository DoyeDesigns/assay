import { useEffect, useRef } from "react";
import { Board } from "./components/Board";
import { Checker } from "./components/Checker";
import { Cost } from "./components/Cost";
import { How } from "./components/How";
import { Integrate } from "./components/Integrate";
import { Receipts } from "./components/Receipts";
import { REPO_URL } from "./lib/config";

function Mark() {
  return (
    <svg viewBox="28 28 201 201" width="26" height="26" aria-hidden="true">
      <path d="M72.8 28 H168.8 V149.6 L124 194.4 H28 V72.8 Z" fill="#e3b04b" />
      <path d="M132.8 62 H228.8 V183.6 L184 228.4 H88 V106.8 Z" fill="#8fd3c1" />
      <path d="M132.8 62 H168.8 V149.6 L124 194.4 H88 V106.8 Z" fill="#efe9da" />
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
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // The progress bar is moved directly, so scrolling never re-renders the page.
  useEffect(() => {
    let raf = 0;
    let max = 1;
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const draw = () => {
      raf = 0;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, window.scrollY / max).toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    measure();
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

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

  return (
    <div ref={root}>
      <a className="skip" href="#check">
        Skip to the checker
      </a>
      <div className="progress-top" aria-hidden="true" ref={bar} />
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
