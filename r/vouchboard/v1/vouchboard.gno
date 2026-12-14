// Package vouchboard is a demo app built on Assay: a message board where only
// addresses vouched for by a trusted issuer may post.
//
// The whole integration with Assay is one line inside PostMessage:
//
//	assay.Require(author, schema, trusted)
//
// The board owner decides which issuers to trust; Assay stores the claims.
package vouchboard

import (
	"chain"
	"strconv"
	"strings"

	"gno.land/p/nt/avl/v0"

	assay "gno.land/r/g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny/assay/v1"
)

const (
	schema     = "kyc-basic" // the Assay claim this board requires
	maxTextLen = 280
	maxTrusted = 10
)

// Entry is one message on the board.
type Entry struct {
	ID     int
	Author address
	Text   string
}

var (
	owner   = address("g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny")
	trusted = []address{owner} // issuers whose claims this board accepts
	posts   = avl.NewTree()    // zero-padded id -> *Entry
	nextID  = 1
)

// cleanText reports whether a message is safe to print into the page. The
// board's Render writes each message on one markdown line, so a new line or
// any other control character could forge a second message, and brackets,
// angle brackets and backticks could add links, tags or code.
func cleanText(s string) bool {
	for i := 0; i < len(s); i++ {
		c := s[i]
		if c < 0x20 || c == 0x7f {
			return false
		}
		if c == '[' || c == ']' || c == '<' || c == '>' || c == '`' {
			return false
		}
	}
	return true
}

// PostMessage adds a message. It aborts unless the caller holds a valid claim
// under the board's schema from one of the trusted issuers.
func PostMessage(cur realm, text string) {
	author := cur.Previous().Address()

	assay.Require(author, schema, trusted) // the one-line gate

	if len(text) == 0 || len(text) > maxTextLen {
		panic("message must be 1 to 280 characters")
	}
	if !cleanText(text) {
		panic("message must be plain text on one line (no links, tags or backticks)")
	}

	id := nextID
	nextID++
	posts.Set(padID(id), &Entry{ID: id, Author: author, Text: text})
	chain.Emit("Posted",
		"id", strconv.Itoa(id),
		"author", author.String(),
	)
}

// AddTrustedIssuer lets the owner accept claims from one more issuer.
func AddTrustedIssuer(cur realm, issuer address) {
	if cur.Previous().Address() != owner {
		panic("only the owner can change trusted issuers")
	}
	if !issuer.IsValid() {
		panic("invalid issuer address")
	}
	if string(issuer) != strings.ToLower(string(issuer)) {
		panic("issuer address must be lower case")
	}
	for _, t := range trusted {
		if t == issuer {
			return
		}
	}
	if len(trusted) >= maxTrusted {
		panic("too many trusted issuers (max 10)")
	}
	trusted = append(trusted, issuer)
	chain.Emit("TrustedIssuerAdded", "issuer", issuer.String())
}

// RemoveTrustedIssuer lets the owner stop accepting claims from an issuer.
// Claims already made stay in Assay; this board just no longer counts them.
func RemoveTrustedIssuer(cur realm, issuer address) {
	if cur.Previous().Address() != owner {
		panic("only the owner can change trusted issuers")
	}
	for i, t := range trusted {
		if t == issuer {
			next := make([]address, 0, len(trusted)-1)
			next = append(next, trusted[:i]...)
			next = append(next, trusted[i+1:]...)
			trusted = next
			chain.Emit("TrustedIssuerRemoved", "issuer", issuer.String())
			return
		}
	}
	panic("issuer is not trusted by this board")
}

// TrustedIssuers returns a copy of the accepted issuers.
func TrustedIssuers() []address {
	out := make([]address, len(trusted))
	copy(out, trusted)
	return out
}

// Render is the board's web page.
func Render(path string) string {
	out := "# Vouchboard\n\n"
	out += "A demo app built on Assay. Only addresses holding a valid `" + schema + "` "
	out += "claim from a trusted issuer can post.\n\n"

	out += "Trusted issuers:\n"
	for _, t := range trusted {
		out += "- " + t.String() + "\n"
	}

	out += "\n## Latest messages\n\n"
	if posts.Size() == 0 {
		return out + "_No messages yet._\n"
	}
	posts.ReverseIterateByOffset(0, 20, func(key string, v any) bool {
		e := v.(*Entry)
		out += "- **" + e.Author.String() + "**: " + e.Text + "\n"
		return false
	})
	return out
}

// padID makes ids sort in numeric order as string keys.
func padID(n int) string {
	s := strconv.Itoa(n)
	for len(s) < 10 {
		s = "0" + s
	}
	return s
}
