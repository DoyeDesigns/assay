import { useCallback, useEffect, useState } from "react";
import { Board as BoardData, fetchBoard, fetchStats, Stats } from "../lib/assay";
import { BOARD, GNOWEB, labelFor, short } from "../lib/config";

export function Board() {
  const [board, setBoard] = useState<BoardData | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setErr("");
    try {
      const [b, s] = await Promise.all([fetchBoard(), fetchStats()]);
      setBoard(b);
      setStats(s);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load the board.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="board wrap" id="board" aria-labelledby="board-title">
      <div className="board-head">
        <h2 id="board-title" className="h2">
          <span className="rise">One app, running on it now</span>
        </h2>
        <p className="lede narrow">
          Vouchboard is a message board that only lets vouched addresses post. It holds no list of its own people. It asks
          Assay, and keeps a short list of issuers it believes.
        </p>
      </div>
      <div className="board-grid">
        <div className="panel">
          <h3 className="h3">Issuers Vouchboard trusts</h3>
          {err && <p className="err">{err}</p>}
          {!board && !err && <p className="dim">Loading from Onyx…</p>}
          {board && board.trusted.length === 0 && <p className="dim">No issuers listed.</p>}
          <ul className="plain">
            {board?.trusted.map((a) => (
              <li key={a}>
                <strong>{labelFor(a) ?? "issuer"}</strong> <span className="mono dim">{short(a)}</span>
              </li>
            ))}
          </ul>
          <div className="stats">
            <div>
              <span className="big">{stats?.attestations ?? "–"}</span>
              <span className="dim">claims on record</span>
            </div>
            <div>
              <span className="big">{stats?.schemas ?? "–"}</span>
              <span className="dim">claim types</span>
            </div>
          </div>
        </div>
        <div className="panel">
          <h3 className="h3">Latest messages</h3>
          {board && board.messages.length === 0 && <p className="dim">No messages yet.</p>}
          <ul className="plain msgs">
            {board?.messages.map((m, i) => (
              <li key={i}>
                <span className="mono dim">{labelFor(m.author) ?? short(m.author)}</span>
                <span>{m.text}</span>
              </li>
            ))}
          </ul>
          <div className="actions">
            <button type="button" className="btn-quiet" onClick={() => void load()} disabled={busy}>
              {busy ? "Refreshing…" : "Refresh"}
            </button>
            <a className="link" href={`${GNOWEB}/${BOARD.replace("gno.land/", "")}`} target="_blank" rel="noreferrer">
              Open on gno.land
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
