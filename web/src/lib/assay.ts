import { BOARD, REALM } from "./config";
import { qeval, qrender } from "./rpc";

const q = (s: string) => JSON.stringify(s);

export interface Claim {
  issuer: string;
  subject: string;
  schema: string;
  data: string;
  issuedAt: number;
  expiry: number;
  revoked: boolean;
}

export interface IssuerVerdict {
  issuer: string;
  valid: boolean;
  found: boolean;
  claim?: Claim;
}

export interface CheckResult {
  subject: string;
  schema: string;
  ok: boolean;
  verdicts: IssuerVerdict[];
  checkedAt: number;
}

const truthy = (text: string) => /\(true bool\)\s*$/.test(text.trim());

/** Parses the text form of a qeval struct result. Returns undefined if the shape is unexpected. */
export function parseClaim(text: string): Claim | undefined {
  const first = text.trim().split("\n")[0] ?? "";
  const strings = [...first.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => {
    try {
      return JSON.parse(`"${m[1]}"`) as string;
    } catch {
      return m[1];
    }
  });
  const ints = [...first.matchAll(/\((-?\d+) int64\)/g)].map((m) => Number(m[1]));
  const bool = first.match(/\((true|false) bool\)/);
  if (strings.length < 4 || ints.length < 2 || !bool) return undefined;
  return {
    issuer: strings[0],
    subject: strings[1],
    schema: strings[2],
    data: strings[3],
    issuedAt: ints[0],
    expiry: ints[1],
    revoked: bool[1] === "true",
  };
}

export async function checkAddress(subject: string, schema: string, trusted: string[]): Promise<CheckResult> {
  const verdicts = await Promise.all(
    trusted.map(async (issuer): Promise<IssuerVerdict> => {
      const [validText, getText] = await Promise.all([
        qeval(REALM, `IsValidFrom(${q(subject)}, ${q(schema)}, ${q(issuer)})`),
        qeval(REALM, `Get(${q(subject)}, ${q(schema)}, ${q(issuer)})`),
      ]);
      const found = truthy(getText);
      return { issuer, valid: truthy(validText), found, claim: found ? parseClaim(getText) : undefined };
    }),
  );
  return { subject, schema, ok: verdicts.some((v) => v.valid), verdicts, checkedAt: Date.now() };
}

export interface Stats {
  schemas: number;
  attestations: number;
}

export async function fetchStats(): Promise<Stats> {
  const md = await qrender(REALM);
  const s = md.match(/schemas:\s*(\d+)/);
  const a = md.match(/attestations:\s*(\d+)/);
  if (!s || !a) throw new Error("Unexpected Assay render output.");
  return { schemas: Number(s[1]), attestations: Number(a[1]) };
}

export interface Board {
  trusted: string[];
  messages: { author: string; text: string }[];
}

export async function fetchBoard(): Promise<Board> {
  const md = await qrender(BOARD);
  const trustedBlock = md.split("Trusted issuers:")[1]?.split("## Latest messages")[0] ?? "";
  const trusted = [...trustedBlock.matchAll(/^- (g1[a-z0-9]+)\s*$/gm)].map((m) => m[1]);
  const msgBlock = md.split("## Latest messages")[1] ?? "";
  const messages = [...msgBlock.matchAll(/^- \*\*(g1[a-z0-9]+)\*\*: (.*)$/gm)].map((m) => ({
    author: m[1],
    text: m[2],
  }));
  return { trusted, messages };
}

export const isAddress = (s: string) => /^g1[a-z0-9]{38}$/.test(s);
