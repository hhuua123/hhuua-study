package main

import (
	"bytes"
	"errors"
	"strings"
	"testing"
)

func TestBills(t *testing.T) {
	for _, c := range []struct{ input, want string }{
		{"category,cents\n", "{}"},
		{"category,cents\n船票,3\n 食品 ,0\n船票,2\n", `{"船票":5,"食品":0}`},
		{"category,cents\n\"a,b\",1000000000\n\"a,b\",1000000000\n\"a,b\",1000000000", `{"a,b":3000000000}`},
	} {
		var out bytes.Buffer
		if err := report(strings.NewReader(c.input), &out); err != nil || strings.TrimSpace(out.String()) != c.want {
			t.Errorf("%q: got %s (%v), want %s", c.input, out.String(), err, c.want)
		}
	}
}
func TestBadBill(t *testing.T) {
	for _, s := range []string{"", "cat,cents", "category,cents\na,1\nb,-2", "category,cents\nx,1.2", "category,cents\nx,1000000001", "category,cents\n ,1", "category,cents\na,1,2"} {
		var b bytes.Buffer
		if report(strings.NewReader(s), &b) == nil || b.Len() != 0 {
			t.Errorf("expected rejection without output: %q", s)
		}
	}
}

type broken struct{}

func (broken) Write([]byte) (int, error) { return 0, errors.New("disk full") }
func TestDiskFull(t *testing.T) {
	if report(strings.NewReader("category,cents\n"), broken{}) == nil {
		t.Error("write error lost")
	}
}
