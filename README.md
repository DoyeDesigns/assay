# Assay

**A shared attestation registry for Gno.land.** An issuer signs a claim about an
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

Live on the Onyx testnet (`onyx-1`):

- Registry: `gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/assay/v0`
- Demo app: `gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/vouchboard/v0`

## Why

Every Gno app that needs to know "is this address a real person / a member / a
verified builder" ends up writing its own allowlist. Allowlists are not shared,
not revocable by the party that actually knows, and not portable.

Assay separates the two jobs:

- **Issuers** make claims about addresses and can revoke or expire them.
- **Consumers** (your realm) decide whose claims count, and check with one call.

A single global reputation score would force every app to agree on who is
trustworthy. Assay does not: two apps can trust different issuers for the same
claim type, and neither needs permission from the other or from Assay.

## Five-minute integration

1. Pick a claim type (schema) your app cares about, for example `kyc-basic`.
   Browse registered ones with `Stats` and `GetSchema`, or register your own
   (see "For issuers").
2. Decide who you trust: a list of up to 10 issuer addresses. Keep it in your
   realm's state, and make it editable by your realm's owner.
3. Import the registry and gate the function you want to protect:

```go
package myapp

import assay "gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/assay/v0"

const schema = "kyc-basic"

var trusted = []address{address("g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny")}

func PostMessage(cur realm, text string) {
	author := cur.Previous().Address()
	assay.Require(author, schema, trusted) // one line: aborts with a clear message if no trusted issuer has a valid claim
	// ... your logic
}
```

`Vouchboard` (`r/vouchboard/v0` in this repo) is a complete working example
with owner-managed trusted issuers, tests and a render page.

4. Test locally. Your realm imports a deployed package, so fetch it from Onyx
   instead of the default remote:

```bash
gno mod download -remote-overrides "gno.land=https://rpc.onyx.testnets.gno.land:443"
gno test -v .
```

If you prefer a boolean to an abort, use `HasValid(subject, schema, trusted)`.

## How a check works

A claim is valid when it is not revoked and either has no expiry or has not
expired yet. `HasValid` and `Require` return success if **any** of your trusted
issuers holds a valid claim for that subject and schema.

There is one live record per `(subject, schema, issuer)`. Attesting again
replaces the earlier record, so storage per triple stays bounded. Self
attestation is rejected, and only the issuer that made a claim can revoke it.

## For issuers

Writes identify you by the caller address.

```bash
# 1. register a claim type (once; names are first come, first served)
gnokey maketx call -pkgpath "gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/assay/v0" \
  -func RegisterSchema -args "kyc-basic" -args "Basic identity check passed" \
  -gas-fee 50000ugnot -gas-wanted 10000000 -max-deposit 1000000ugnot \
  -broadcast -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 <your-key>

# 2. attest (expiry is a unix timestamp in seconds, or 0 for none)
gnokey maketx call -pkgpath "gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/assay/v0" \
  -func Attest -args "<subject g1...>" -args "kyc-basic" -args "verified:demo" -args "0" \
  -gas-fee 50000ugnot -gas-wanted 10000000 -max-deposit 1000000ugnot \
  -broadcast -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 <your-key>

# 3. revoke later
#    -func Revoke -args "<subject g1...>" -args "kyc-basic"
```

Keep `data` small and non-sensitive: it is public and stored on chain
(max 256 bytes). Prefer a reference or a label over personal information.

## API (realm)

Writes (the caller is the issuer): `RegisterSchema`, `Attest`, `Revoke`.

Reads (free, callable from any realm): `GetSchema`, `Get`, `IsValidFrom`,
`HasValid`, `Require`, `BySubject` (paginated), `Stats`, `Render`.

Events: `SchemaRegistered`, `Attested` (with `replaced`), `Revoked`.

Limits: data 256 bytes, schema name 64 characters (`a-z 0-9 - _ .`),
description 200, at most 10 trusted issuers per check, pages of at most 50.

## Measured cost on Onyx

Storage is the real cost: a deposit of 100 ugnot per stored byte, locked while
the data exists and refunded when storage shrinks (revoking and re-attesting
the same record refunded the 30 bytes it had added). Figures below are the
storage deposit reported by the chain on Onyx, Dec 2026.

| Action | Storage | Deposit |
| --- | --- | --- |
| Deploy package (gas used) | n/a | 8.34M gas |
| Deploy registry realm (gas used) | n/a | 19.79M gas |
| `RegisterSchema` | 2,056 bytes | 205,600 ugnot |
| `Attest` (first example) | 2,358 bytes | 235,800 ugnot |
| `Attest` (second subject) | 3,408 bytes | 340,800 ugnot |
| `Attest` (second, independent issuer) | 3,411 bytes | 341,100 ugnot |
| `Revoke` | 30 bytes | 3,000 ugnot |
| Re-`Attest` after revoke | -30 bytes | 3,000 ugnot refunded |
| Vouchboard `AddTrustedIssuer` (consumer, not Assay) | 118 bytes | 11,800 ugnot |
| Vouchboard `PostMessage` (consumer, not Assay) | 2,048 to 2,995 bytes | 204,800 to 299,500 ugnot |

Roughly 0.2 to 0.35 GNOT of locked deposit per new attestation, depending on
the data you attach. A check (`Require`, `HasValid`) only reads state and writes
nothing.

## Layout

- `p/assay/v0`: data model and validation helpers (no state), with tests.
- `r/assay/v0`: the registry realm (state, writes, reads), with tests.
- `r/vouchboard/v0`: demo consumer that gates posting on an Assay claim.

Run the tests from each folder with `gno test -v .` (see step 4 above for the
Onyx download).

## Security and trust notes

- **Assay does not decide who is trustworthy.** If your app trusts an issuer, a
  claim from that issuer passes. Choose issuers deliberately and make the list
  owner-controlled so you can remove one.
- **Anyone can become an issuer**, and schema names are first come, first
  served. A claim only matters to apps that trust its issuer, so a stranger's
  claim does nothing unless an app lists them.
- **Claims are public.** Do not put personal data in `data`.
- **Testnet only.** This is deployed on Onyx. It has not been audited and is
  not deployed on mainnet.
- Registry code is versioned in its path (`v0`). A future breaking version
  would be a new path; consumers pick when to move.

## Status

Working on Onyx with 14 tests for the registry (4 package, 10 realm) and 5 for
the demo consumer. All three packages show as passed on the Onyx package status
board.

Demonstrated live on Onyx with Vouchboard:

1. An address with no claim is refused (`no valid 'kyc-basic' attestation`).
2. A trusted issuer attests it and it can post.
3. The issuer revokes the claim and it is refused again.
4. A second, independent issuer attests a different address. Vouchboard refuses
   it until its owner adds that issuer to the trusted list, then it can post.

Step 4 is the point of the design: the trust decision belongs to each app.

Not yet built: adapters for other registries.
