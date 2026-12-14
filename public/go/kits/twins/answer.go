package main

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"slices"
	"sync"
)

func digest(path string) (string, error) {
	f, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer f.Close()
	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}
	return string(h.Sum(nil)), nil
}
func duplicates(root string, k int) ([][]string, error) {
	if k < 1 || k > 32 {
		return nil, fmt.Errorf("workers must be 1..32")
	}
	var paths []string
	err := filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.Type().IsRegular() {
			rel, err := filepath.Rel(root, path)
			if err != nil {
				return err
			}
			paths = append(paths, filepath.ToSlash(rel))
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	keys := make([]string, len(paths))
	errs := make([]error, len(paths))
	jobs := make(chan int)
	var wg sync.WaitGroup
	for i := 0; i < min(k, len(paths)); i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				keys[j], errs[j] = digest(filepath.Join(root, paths[j]))
			}
		}()
	}
	for i := range paths {
		jobs <- i
	}
	close(jobs)
	wg.Wait()
	groups := map[string][]string{}
	for i, key := range keys {
		if errs[i] != nil {
			return nil, errs[i]
		}
		groups[key] = append(groups[key], paths[i])
	}
	out := [][]string{}
	for _, g := range groups {
		if len(g) > 1 {
			slices.Sort(g)
			out = append(out, g)
		}
	}
	slices.SortFunc(out, func(a, b []string) int { return slices.Compare(a, b) })
	return out, nil
}
func run() error {
	if len(os.Args) != 2 {
		return fmt.Errorf("usage: twins DIR")
	}
	g, err := duplicates(os.Args[1], 4)
	if err != nil {
		return err
	}
	return json.NewEncoder(os.Stdout).Encode(g)
}
func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
