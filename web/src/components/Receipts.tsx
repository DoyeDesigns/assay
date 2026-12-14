import { useEffect, useRef } from "react";
import { RECEIPTS } from "../lib/receipts";
import { useScrub } from "../hooks";

const gnot = (ugnot: number) => `${(ugnot / 1_000_000).toFixed(ugnot % 10000 === 0 && Math.abs(ugnot) >= 10000 ? 2 : 3)} GNOT`;

export function Receipts() {
  const scene = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  const maxShift = useRef(0);
  useEffect(() => {
    const measure = () => {
      const t = track.current;
      maxShift.current = t ? Math.max(0, t.scrollWidth - (t.parentElement?.clientWidth ?? 0)) : 0;
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useScrub(scene, (p) => {
    const t = track.current;
    if (!t) return;
    t.style.transform = `translate3d(${(-maxShift.current * p).toFixed(1)}px,0,0)`;
    if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(3)})`;
  });

  return (
    <section className="reel" id="receipts" ref={scene} aria-labelledby="reel-title">
      <div className="reel-stage">
        <div className="wrap reel-head">
          <h2 id="reel-title" className="h2">
            <span className="rise">The run, as it happened</span>
          </h2>
          <p className="lede narrow">
            Every card below is a real step on the Onyx testnet from 8 December 2026. Scroll to move through them.
            Two of the steps were refused by the chain, so they have no transaction.
          </p>
        </div>
        <div className="reel-view">
          <div className="reel-track" ref={track}>
            {RECEIPTS.map((r, n) => (
              <article key={r.title} className={`receipt receipt-${r.outcome}`}>
                <header>
                  <span className="receipt-n">{n + 1}</span>
                  <span className="receipt-state">{r.outcome === "refused" ? "Refused" : "Recorded"}</span>
                </header>
                <h3>{r.title}</h3>
                <p>{r.detail}</p>
                <dl>
                  {r.height ? (
                    <>
                      <dt>Block</dt>
                      <dd className="mono">{r.height.toLocaleString()}</dd>
                    </>
                  ) : null}
                  {r.bytes !== undefined ? (
                    <>
                      <dt>Storage</dt>
                      <dd className="mono">
                        {r.bytes > 0 ? "+" : ""}
                        {r.bytes.toLocaleString()} bytes · {r.deposit! > 0 ? "" : "refund "}
                        {gnot(Math.abs(r.deposit!))}
                      </dd>
                    </>
                  ) : null}
                  {r.hash ? (
                    <>
                      <dt>Tx</dt>
                      <dd className="mono hash" title={r.hash}>
                        {r.hash.slice(0, 18)}…
                      </dd>
                    </>
                  ) : null}
                  {!r.hash && (
                    <>
                      <dt>Tx</dt>
                      <dd className="mono dim">none, stopped before recording</dd>
                    </>
                  )}
                </dl>
              </article>
            ))}
          </div>
        </div>
        <div className="wrap">
          <div className="progress" aria-hidden="true">
            <span ref={bar} />
          </div>
        </div>
      </div>
    </section>
  );
}
