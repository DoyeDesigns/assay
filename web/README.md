# Assay site

A live checker and walkthrough for the Assay registry on the Onyx testnet. Vite, React and TypeScript. It reads the chain through a small proxy, so the browser never makes a cross-origin request.

## Run it

```bash
cd web
npm install
npm run dev
```

Open the address Vite prints. In development, `/api/rpc` is forwarded to `https://rpc.onyx.testnets.gno.land` by `vite.config.ts`.

## Check the RPC first

```bash
bash scripts/probe.sh
```

You should see four JSON answers. The `Data` field in each is base64 of the query result.

## Deploy on Vercel

1. Import the GitHub repo.
2. Set **Root Directory** to `web`. Vercel detects Vite and serves `api/rpc.js` as a function.
3. Deploy. No environment variables are needed.

To host the static build somewhere without functions, set `VITE_RPC_URL` to an RPC URL that allows browser requests.

## Where things live

- `src/lib/config.ts`: realm paths, issuer and example addresses, repo link.
- `src/lib/assay.ts`: the read queries and the parsers for their text output.
- `src/lib/receipts.ts`: the recorded run shown in "The run, as it happened".
- `api/rpc.js`: the read-only proxy. It only forwards `abci_query` for a short list of read paths.
