import { RPC_URL } from "./config";

export class RpcError extends Error {
  constructor(message: string, readonly kind: "network" | "query") {
    super(message);
  }
}

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));

interface AbciResponse {
  result?: {
    response?: {
      ResponseBase?: { Data?: string | null; Error?: unknown };
      Data?: string | null;
      Error?: unknown;
    };
  };
  error?: { message?: string; data?: string };
}

async function query(path: string, payload: string): Promise<string> {
  let res: Response;
  try {
    res = await fetch(RPC_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "abci_query", params: { path, data: b64(payload) } }),
    });
  } catch {
    throw new RpcError("Could not reach the Onyx RPC.", "network");
  }
  if (!res.ok) throw new RpcError(`The RPC answered with status ${res.status}.`, "network");
  let json: AbciResponse;
  try {
    json = (await res.json()) as AbciResponse;
  } catch {
    throw new RpcError("The RPC returned something that is not JSON.", "network");
  }
  if (json.error) throw new RpcError(json.error.data || json.error.message || "RPC error", "query");
  const r = json.result?.response;
  const err = r?.ResponseBase?.Error ?? r?.Error;
  if (err) throw new RpcError(describeError(err), "query");
  const data = r?.ResponseBase?.Data ?? r?.Data ?? "";
  return data ? unb64(data) : "";
}

function describeError(e: unknown): string {
  if (typeof e === "string") return e;
  try {
    return JSON.stringify(e);
  } catch {
    return "The query failed.";
  }
}

/** Evaluate `pkgpath.Expression(...)` read-only. */
export const qeval = (pkg: string, expr: string) => query("vm/qeval", `${pkg}.${expr}`);

/** Call the realm's Render(path). */
export const qrender = (pkg: string, path = "") => query("vm/qrender", `${pkg}:${path}`);
