package vouchboard

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

func TestCleanText(t *testing.T) {
	uassert.True(t, cleanText("hello from a vouched address"))
	uassert.True(t, cleanText("plain text with punctuation: ok, (fine) & more!"))
	uassert.False(t, cleanText("line one\n- **g1fake**: forged"))
	uassert.False(t, cleanText("carriage\rreturn"))
	uassert.False(t, cleanText("[click](https://example.com)"))
	uassert.False(t, cleanText("<b>bold</b>"))
	uassert.False(t, cleanText("use `code`"))
}

func TestRemoveTrustedIssuerOwnerOnly(cur realm, t *testing.T) {
	trusted = []address{owner}
	other := testutils.TestAddress("other")
	extra := testutils.TestAddress("extra")

	testing.SetRealm(testing.NewUserRealm(owner))
	AddTrustedIssuer(cross(cur), extra)
	uassert.Equal(t, 2, len(TrustedIssuers()))

	testing.SetRealm(testing.NewUserRealm(other))
	uassert.AbortsContains(t, cur, "only the owner", func() {
		RemoveTrustedIssuer(cross(cur), extra)
	})
	uassert.Equal(t, 2, len(TrustedIssuers()))

	testing.SetRealm(testing.NewUserRealm(owner))
	RemoveTrustedIssuer(cross(cur), extra)
	uassert.Equal(t, 1, len(TrustedIssuers()))
	uassert.AbortsContains(t, cur, "not trusted", func() {
		RemoveTrustedIssuer(cross(cur), extra)
	})

	AddTrustedIssuer(cross(cur), extra)
	uassert.Equal(t, 2, len(TrustedIssuers()))
	trusted = []address{owner}
}

func TestAddTrustedIssuerRejectsUpperCase(cur realm, t *testing.T) {
	trusted = []address{owner}
	extra := testutils.TestAddress("extra")
	upper := address(strings.ToUpper(string(extra)))

	testing.SetRealm(testing.NewUserRealm(owner))
	uassert.AbortsContains(t, cur, "lower case", func() {
		AddTrustedIssuer(cross(cur), upper)
	})
	uassert.Equal(t, 1, len(TrustedIssuers()))
}
