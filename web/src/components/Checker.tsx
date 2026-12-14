import { useEffect, useRef, useState } from "react";
import { checkAddress, CheckResult, isAddress, IssuerVerdict } from "../lib/assay";
import { ISSUERS, PRESETS, REALM, SCHEMA, labelFor, short } from "../lib/config";
import { RpcError } from "../lib/rpc";
import { Stamp, Verdict } from "./Stamp";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; result: CheckResult }
  | { kind: "error"; message: string };

const when = (unix: number) => (unix ? new Date(unix * 1000).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "never");

function status(v: IssuerVerdict): { text: string; tone: "good" | "bad" | "none" } {
  if (v.valid) return { text: "Valid claim", tone: "good" };
  if (!v.found) return { text: "No claim", tone: "none" };
  if (v.claim?.revoked) return { text: "Revoked", tone: "bad" };
  return { text: "Expired", tone: "bad" };
}

export function Checker() {
  const [subject, setSubject] = useState(PRESETS[0].addr);
  const [trusted, setTrusted] = useState<string[]>([ISSUERS[0].addr]);
  const [custom, setCustom] = useState("");
  const [customErr, setCustomErr] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [runKey, setRunKey] = useState(0);
  const [thump, setThump] = useState(false);
  const seq = useRef(0);
  const [retry, setRetry] = useState(0);

  const subjectOk = isAddress(subject.trim());

  useEffect(() => {
    if (!subjectOk || trusted.length === 0) {
      setState({ kind: "idle" });
      return;
    }
    const mine = ++seq.current;
    setState({ kind: "loading" });
    const t = setTimeout(async () => {
      try {
        // Dev-only shortcut for checking the layout without a node: ?demo=valid or ?demo=invalid
        const demo = import.meta.env.DEV ? new URLSearchParams(location.search).get("demo") : null;
        const result: CheckResult = demo
          ? {
              subject: subject.trim(),
              schema: SCHEMA,
              ok: demo === "valid",
              checkedAt: Date.now(),
              verdicts: trusted.map((issuer, i) => ({
                issuer,
                valid: demo === "valid" && i === 0,
                found: demo === "valid" && i === 0,
                claim:
                  demo === "valid" && i === 0
                    ? { issuer, subject: subject.trim(), schema: SCHEMA, data: "verified:demo", issuedAt: 1796600000, expiry: 0, revoked: false }
                    : undefined,
              })),
            }
          : await checkAddress(subject.trim(), SCHEMA, trusted);
        if (mine !== seq.current) return;
        setState({ kind: "done", result });
        setRunKey((k) => k + 1);
        setThump(true);
        setTimeout(() => setThump(false), 520);
      } catch (e) {
        if (mine !== seq.current) return;
        setState({
          kind: "error",
          message: e instanceof RpcError ? e.message : "Something went wrong while asking Onyx.",
        });
      }
    }, 280);
    return () => clearTimeout(t);
  }, [subject, subjectOk, trusted, retry]);

  const toggle = (addr: string) =>
    setTrusted((t) => (t.includes(addr) ? t.filter((x) => x !== addr) : [...t, addr]));

  const addCustom = () => {
    const a = custom.trim();
    if (!isAddress(a)) return setCustomErr("That is not a Gno address. It starts with g1 and is 40 characters long.");
    if (trusted.includes(a)) return setCustomErr("That issuer is already on the list.");
    if (trusted.length >= 10) return setCustomErr("A check can trust at most 10 issuers.");
    setCustomErr("");
    setCustom("");
    setTrusted((t) => [...t, a]);
  };

  const verdict: Verdict =
    state.kind === "loading" ? "loading" : state.kind === "done" ? (state.result.ok ? "valid" : "invalid") : "idle";
  const stamper = state.kind === "done" ? state.result.verdicts.find((v) => v.valid)?.issuer : undefined;
  const extraIssuers = trusted.filter((a) => !ISSUERS.some((k) => k.addr === a));
  const visitorHint =
    state.kind === "done" && !state.result.ok && subject.trim() === PRESETS[0].addr && !trusted.includes(ISSUERS[1].addr);

  return (
    <section className="check" id="check" aria-labelledby="check-title">
      <div className="wrap check-grid">
        <div className="check-copy">
          <h1 id="check-title" className="display">
            <span className="hero-line">Your app chooses</span> <span className="hero-line">who it trusts.</span>
          </h1>
          <p className="lede">
            Assay is a shared registry of claims on Gno.land. Issuers vouch for addresses. Your realm lists the issuers it
            believes and asks one question. Try it on the live Onyx deployment.
          </p>

          <form className="bench" onSubmit={(e) => e.preventDefault()}>
            <label className="field">
              <span className="field-label">Address to check</span>
              <input
                className="input mono"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                spellCheck={false}
                autoComplete="off"
                aria-invalid={subject.trim() !== "" && !subjectOk}
                aria-describedby="subject-help"
              />
              <span id="subject-help" className={`help ${subject.trim() !== "" && !subjectOk ? "help-bad" : ""}`}>
                {subject.trim() !== "" && !subjectOk ? "Enter a full address that starts with g1." : "Pick one below or paste your own."}
              </span>
            </label>
            <div className="chips" role="group" aria-label="Example addresses">
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.addr + p.name}
                  className="chip"
                  aria-pressed={subject.trim() === p.addr}
                  onClick={() => setSubject(p.addr)}
                  title={p.note}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <fieldset className="field issuers">
              <legend className="field-label">Issuers this app trusts</legend>
              <div className="chips">
                {ISSUERS.map((k) => (
                  <button
                    type="button"
                    key={k.addr}
                    className={`chip chip-switch ${k.name === "issuer2" && visitorHint ? "chip-nudge" : ""}`}
                    aria-pressed={trusted.includes(k.addr)}
                    onClick={() => toggle(k.addr)}
                    title={k.note}
                  >
                    <span className="dot" aria-hidden="true" />
                    {k.name}
                  </button>
                ))}
                {extraIssuers.map((a) => (
                  <button type="button" key={a} className="chip chip-switch" aria-pressed="true" onClick={() => toggle(a)} title="Remove this issuer">
                    <span className="dot" aria-hidden="true" />
                    <span className="mono">{short(a)}</span>
                  </button>
                ))}
              </div>
              <div className="add">
                <input
                  className="input mono"
                  placeholder="Add another issuer address"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())}
                  spellCheck={false}
                  aria-label="Add another issuer address"
                />
                <button type="button" className="btn-quiet" onClick={addCustom}>
                  Add issuer
                </button>
              </div>
              {customErr && <span className="help help-bad">{customErr}</span>}
            </fieldset>
          </form>
        </div>

        <div className="check-bench">
          <div className={`plate ${thump ? "thump" : ""} plate-${verdict}`}>
            <div className="plate-head">
              <span>Claim: {SCHEMA}</span>
              <span className="mono">{subjectOk ? short(subject.trim()) : "no address"}</span>
            </div>
            <div className="stamp-wrap">
              <Stamp verdict={verdict} mark={stamper} runKey={runKey} />
              {verdict === "valid" && <span className="ripple" key={runKey} aria-hidden="true" />}
              {verdict === "invalid" && <span className="ripple ripple-bad" key={runKey} aria-hidden="true" />}
            </div>
            <div className="plate-msg" aria-live="polite">
              {state.kind === "idle" && <p>{trusted.length === 0 ? "Trust at least one issuer to run a check." : "Enter an address to test it."}</p>}
              {state.kind === "loading" && <p>Asking the Onyx testnet…</p>}
              {state.kind === "error" && (
                <p className="err">
                  {state.message}{" "}
                  <button type="button" className="link" onClick={() => setRetry((n) => n + 1)}>
                    Try again
                  </button>
                </p>
              )}
              {state.kind === "done" && (
                <p>
                  {state.result.ok
                    ? `${labelFor(stamper!) ?? short(stamper!)} vouches for this address, and this app trusts them.`
                    : "None of the issuers this app trusts has a valid claim for this address."}
                </p>
              )}
            </div>
          </div>

          {state.kind === "done" && (
            <ul className="rows" aria-label="Result for each trusted issuer">
              {state.result.verdicts.map((v) => {
                const s = status(v);
                return (
                  <li key={v.issuer} className={`row row-${s.tone}`}>
                    <div>
                      <strong>{labelFor(v.issuer) ?? short(v.issuer)}</strong>
                      <span className="mono dim"> {short(v.issuer)}</span>
                    </div>
                    <div className="row-status">{s.text}</div>
                    {v.claim && (
                      <div className="row-detail mono">
                        “{v.claim.data}” · issued {when(v.claim.issuedAt)} · expires {when(v.claim.expiry)}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {visitorHint && (
            <p className="nudge">Visitor holds a claim from issuer2. Switch issuer2 on to see the answer change.</p>
          )}

          <pre className="code" aria-label="The equivalent call in Gno">
            <code>
              <span className="c">// the same question, as your realm would ask it</span>
              {"\n"}
              <span className="k">var</span> trusted = []<span className="k">address</span>
              {"{"}
              {trusted.length === 0 ? "" : "\n"}
              {trusted.map((a) => (
                <span key={a}>
                  {"    "}
                  <span className="s">"{short(a)}"</span>,{labelFor(a) ? <span className="c"> // {labelFor(a)}</span> : null}
                  {"\n"}
                </span>
              ))}
              {"}"}
              {"\n\n"}
              assay.<span className="f">Require</span>(caller, <span className="s">"{SCHEMA}"</span>, trusted)
            </code>
          </pre>
          <p className="fine">
            Read live from <span className="mono">{REALM.replace("gno.land/r/", "").replace(/^(g1.{5}).*?(.{5}\/)/, "$1…$2")}</span> on onyx-1.
          </p>
        </div>
      </div>
    </section>
  );
}
