import { useRef } from "react";
import { useCountUp, useSeen } from "../hooks";

function Figure({ to, decimals, unit, label, note }: { to: number; decimals: number; unit: string; label: string; note: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, 0.5);
  const v = useCountUp(to, seen);
  return (
    <div className="fig" ref={ref}>
      <div className="fig-num">
        {v.toFixed(decimals)}
        <span>{unit}</span>
      </div>
      <h3>{label}</h3>
      <p>{note}</p>
    </div>
  );
}

export function Cost() {
  return (
    <section className="cost wrap" id="cost" aria-labelledby="cost-title">
      <h2 id="cost-title" className="h2">
        <span className="rise">What it costs to keep a claim</span>
      </h2>
      <p className="lede narrow">
        Storage is the cost. Gno locks a deposit of 100 ugnot per byte and returns it when the data shrinks, so a revoked
        or replaced claim gives its deposit back. These are measured on Onyx.
      </p>
      <div className="figs">
        <Figure to={0.34} decimals={2} unit=" GNOT" label="To record a claim" note="3,411 bytes for a claim from a second issuer, locked as a deposit. About 0.24 GNOT for the first one we made." />
        <Figure to={0.003} decimals={3} unit=" GNOT" label="To revoke it" note="Revoking adds 30 bytes. Replacing a claim later returns them." />
        <Figure to={0} decimals={0} unit=" GNOT" label="To check a claim" note="Reading the registry changes nothing. Inside your own transaction, a check only adds gas." />
      </div>
    </section>
  );
}
