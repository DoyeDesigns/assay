#!/usr/bin/env bash
# Checks that the public Onyx RPC answers the exact queries the site makes.
# Run it from WSL and paste the full output back if anything looks wrong.
RPC="${RPC:-https://rpc.onyx.testnets.gno.land}"
REALM="gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/assay/v0"
ISSUER="g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny"
POSTER="g1w9sw6p02z7eczr3ar2pa3w6a5hgt5c2rvp5zhr"

q() { # path, data
  local b64
  b64=$(printf '%s' "$2" | base64 -w0)
  echo "--- $1  $2"
  curl -sS -m 20 -X POST "$RPC" -H 'content-type: application/json' \
    -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"abci_query\",\"params\":{\"path\":\"$1\",\"data\":\"$b64\"}}"
  echo
}

q vm/qeval   "$REALM.Stats()"
q vm/qeval   "$REALM.IsValidFrom(\"$POSTER\", \"kyc-basic\", \"$ISSUER\")"
q vm/qeval   "$REALM.Get(\"$POSTER\", \"kyc-basic\", \"$ISSUER\")"
q vm/qrender "gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/vouchboard/v0:"
