import { useState } from "react";
import { BOARD, GNOWEB, PACKAGE, REALM, REPO_URL } from "../lib/config";

const SNIPPET = `import assay "${REALM}"

var trusted = []address{"g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny"}

func Post(cur realm, text string) {
    assay.Require(cur.Previous().Address(), "kyc-basic", trusted)
    // your logic
}`;

const gw = (p: string) => `${GNOWEB}/${p.replace("gno.land/", "")}`;

export function Integrate() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <section className="build wrap" id="build" aria-labelledby="build-title">
      <div className="build-grid">
        <div>
          <h2 id="build-title" className="h2">
            <span className="rise">Use it in your realm today</span>
          </h2>
          <p className="lede narrow">
            Import the registry, list the issuers you believe, and gate the function. The same registry serves every
            app on Gno.land, so a claim made once can be believed by many.
          </p>
          <ul className="links">
            <li>
              <a href={gw(REALM)} target="_blank" rel="noreferrer">
                Assay registry on Onyx
              </a>
            </li>
            <li>
              <a href={gw(PACKAGE)} target="_blank" rel="noreferrer">
                Data model package
              </a>
            </li>
            <li>
              <a href={gw(BOARD)} target="_blank" rel="noreferrer">
                Vouchboard, the demo app
              </a>
            </li>
            <li>
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                Source and the five-minute guide
              </a>
            </li>
          </ul>
        </div>
        <div className="editor">
          <div className="editor-bar">
            <span className="dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="mono">myapp/myapp.gno</span>
            <button type="button" className="btn-quiet small" onClick={() => void copy()}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="code code-lg">
            <code>{SNIPPET}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
