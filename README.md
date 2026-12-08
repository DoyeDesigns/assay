# Assay

A shared attestation registry for Gno.land. An issuer signs a claim about an
address ("this address passed check X"). There is no global score: each app
chooses which issuers it trusts and asks one question.

```go
import assay "gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/assay/v0"

var trusted = []address{address("g1...issuer...")}

func Mint(cur realm) {
	assay.Require(cur.Previous().Address(), "kyc-basic", trusted) // aborts unless a trusted issuer vouches
	// ... the rest of your logic
}
```

## Layout

- `p/assay/v0`: data model and validation helpers (no state), with tests.
- `r/assay/v0`: the registry realm (state, writes, reads), with tests.

## API (realm)

Writes (the caller is the issuer): `RegisterSchema`, `Attest`, `Revoke`.
Reads (free, callable from any realm): `GetSchema`, `Get`, `IsValidFrom`,
`HasValid`, `Require`, `BySubject`, `Stats`, `Render`.

Limits: data 256 bytes, schema name 64 chars, at most 10 trusted issuers per
check, pages of at most 50. One live record per (subject, schema, issuer);
re-attesting replaces it, so storage stays bounded.
