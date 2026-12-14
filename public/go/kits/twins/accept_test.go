package main

import (
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"testing"
)

func TestTree(t *testing.T) {
	root := t.TempDir()
	if err := os.Mkdir(filepath.Join(root, "sub"), 0700); err != nil {
		t.Fatal(err)
	}
	files := map[string]string{"a": "12", "b": "21", "c": "12", "sub/d": "", "z": "", "sub/e": "12", "only": "x"}
	for p, v := range files {
		if err := os.WriteFile(filepath.Join(root, p), []byte(v), 0600); err != nil {
			t.Fatal(err)
		}
	}
	os.Symlink(filepath.Join(root, "a"), filepath.Join(root, "alias"))
	want := [][]string{{"a", "c", "sub/e"}, {"sub/d", "z"}}
	for _, n := range []int{1, 3, 32} {
		got, err := duplicates(root, n)
		if err != nil || !reflect.DeepEqual(got, want) {
			t.Errorf("workers %d: got %v %v, want %v", n, got, err, want)
		}
	}
	for p, v := range files {
		b, err := os.ReadFile(filepath.Join(root, p))
		if err != nil || string(b) != v {
			t.Error("changed", p)
		}
	}
}
func TestEdges(t *testing.T) {
	root := t.TempDir()
	if _, err := duplicates(filepath.Join(root, "missing"), 1); err == nil {
		t.Error("missing path")
	}
	for _, n := range []int{0, -1, 33} {
		if _, err := duplicates(root, n); err == nil {
			t.Error("bad workers", n)
		}
	}
	if g, err := duplicates(root, 2); err != nil || len(g) != 0 {
		t.Error("empty directory")
	}
	for i := 0; i < 200; i++ {
		if err := os.WriteFile(filepath.Join(root, fmt.Sprint(i)), []byte{byte(i % 5)}, 0600); err != nil {
			t.Fatal(err)
		}
	}
	if g, err := duplicates(root, 4); err != nil || len(g) != 5 || len(g[0]) != 40 {
		t.Error("batch", err)
	}
}
