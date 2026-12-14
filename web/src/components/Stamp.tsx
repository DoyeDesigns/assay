import { short } from "../lib/config";

export type Verdict = "idle" | "loading" | "valid" | "invalid";

interface Props {
  verdict: Verdict;
  mark?: string; // issuer address that stamped it
  runKey: number; // changes on every new verdict so the slam replays
}

export function Stamp({ verdict, mark, runKey }: Props) {
  const valid = verdict === "valid";
  const invalid = verdict === "invalid";
  const hit = valid || invalid;
  const label = valid ? "ASSAYED" : invalid ? "UNMARKED" : verdict === "loading" ? "TESTING" : "READY";

  return (
    <div className={`stamp stamp-${verdict}`} key={hit ? runKey : "still"} role="img" aria-label={`Result: ${label.toLowerCase()}`}>
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs>
          <filter id="rough" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" />
          </filter>
          <path id="ring" d="M120 120 m-80 0 a80 80 0 1 1 160 0 a80 80 0 1 1 -160 0" />
        </defs>
        <g filter="url(#rough)" fill="none" stroke="currentColor">
          <circle cx="120" cy="120" r="112" strokeWidth="6" />
          <circle cx="120" cy="120" r="96" strokeWidth="2" />
          <circle cx="120" cy="120" r="58" strokeWidth="2" strokeDasharray={hit ? "0" : "3 6"} />
          <text fill="currentColor" stroke="none" fontFamily="IBM Plex Mono, monospace" fontSize="12.5" letterSpacing="3.4">
            <textPath href="#ring" startOffset="2%">
              ASSAY OFFICE · ONYX-1 · ASSAY OFFICE · ONYX-1 ·
            </textPath>
          </text>
          {valid && <path d="M92 150 L120 82 L148 150 M101 130 H139" strokeWidth="9" strokeLinecap="square" strokeLinejoin="miter" />}
          {invalid && (
            <>
              <path d="M92 150 L120 82 L148 150 M101 130 H139" strokeWidth="9" strokeLinecap="square" opacity="0.28" />
              <path d="M80 164 L160 76" strokeWidth="9" strokeLinecap="square" />
            </>
          )}
          {!hit && <path d="M92 150 L120 82 L148 150 M101 130 H139" strokeWidth="5" strokeLinecap="square" opacity="0.35" />}
        </g>
        <g filter="url(#rough)">
          <rect x="22" y="104" width="196" height="38" fill="currentColor" opacity={hit ? 1 : 0.12} transform="rotate(-4 120 123)" />
          <text
            x="120"
            y="131"
            textAnchor="middle"
            transform="rotate(-4 120 123)"
            fontFamily="Anybody, sans-serif"
            fontWeight="900"
            fontSize="27"
            letterSpacing="2"
            style={{ fontVariationSettings: '"wdth" 120' }}
            fill={hit ? "var(--cupel)" : "currentColor"}
          >
            {label}
          </text>
        </g>
        {mark && valid && (
          <text x="120" y="166" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="currentColor">
            {short(mark)}
          </text>
        )}
      </svg>
    </div>
  );
}
