package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"runtime"
	"strings"
	"testing"
	"time"
)

type rowCheck struct {
	Path   string `json:"path"`
	Hits   int    `json:"hits"`
	Errors int    `json:"errors"`
	P95    int    `json:"p95_ms"`
}
type summaryCheck struct {
	Valid   int        `json:"valid"`
	Invalid int        `json:"invalid"`
	Top     []rowCheck `json:"top"`
}

func TestCLI(t *testing.T) {
	path := filepath.Join(t.TempDir(), "traffic")
	if runtime.GOOS == "windows" {
		path += ".exe"
	}
	if b, e := exec.Command("go", "build", "-o", path, ".").CombinedOutput(); e != nil {
		t.Fatalf("build: %s %s", b, e)
	}
	check := func(name, input string, args []string, want *summaryCheck) {
		t.Run(name, func(t *testing.T) {
			ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
			defer cancel()
			cmd := exec.CommandContext(ctx, path, args...)
			cmd.Stdin = strings.NewReader(input)
			var out, diag bytes.Buffer
			cmd.Stdout = &out
			cmd.Stderr = &diag
			err := cmd.Run()
			if ctx.Err() != nil {
				t.Fatal("timeout")
			}
			if want == nil {
				if err == nil || out.Len() != 0 || diag.Len() == 0 {
					t.Fatal("expected non-zero exit, empty stdout and diagnostic")
				}
				return
			}
			if err != nil {
				t.Fatalf("exit %v: %s", err, diag.String())
			}
			var got any
			b, _ := json.Marshal(want)
			var expected any
			json.Unmarshal(b, &expected)
			if json.Unmarshal(out.Bytes(), &got) != nil || !reflect.DeepEqual(got, expected) {
				t.Errorf("got %.500s, want %s", out.String(), b)
			}
		})
	}
	check("empty", "\n \t\n", nil, &summaryCheck{0, 0, []rowCheck{}})
	check("mixed", "/api?x=2 500 40\n/b 499 1\r\n/api 200 80\n/b 503 2\n/c 100 0\n", []string{"-top", "2"}, &summaryCheck{5, 0, []rowCheck{{"/api", 2, 1, 80}, {"/b", 2, 1, 2}}})
	check("bad", "no 200 1\n/x 600 0\n/y 99 0\n/x 200 -1\n/a 200 1 extra\n/b abc 5\n/c 200 86400001\n/b 200 1.2\n\t/海  599 86400000\n", nil, &summaryCheck{1, 8, []rowCheck{{"/海", 1, 1, 86400000}}})
	var s strings.Builder
	for i := 20; i > 0; i-- {
		fmt.Fprintf(&s, "/q 200 %d\n", i)
	}
	check("p95", s.String(), nil, &summaryCheck{20, 0, []rowCheck{{"/q", 20, 0, 19}}})
	var many strings.Builder
	for i := 0; i < 20000; i++ {
		fmt.Fprintf(&many, "/r%d 204 7\n", i%4)
	}
	check("batch", many.String(), nil, &summaryCheck{20000, 0, []rowCheck{{"/r0", 5000, 0, 7}, {"/r1", 5000, 0, 7}, {"/r2", 5000, 0, 7}}})
	f := filepath.Join(t.TempDir(), "access.log")
	if err := os.WriteFile(f, []byte("/x 502 9\n/x 200 3\n"), 0600); err != nil {
		t.Fatal(err)
	}
	check("file", "/ignored 200 1", []string{"-top=1", f}, &summaryCheck{2, 0, []rowCheck{{"/x", 2, 1, 9}}})
	check("missing", "", []string{f + ".missing"}, nil)
	check("args", "", []string{"-top=0"}, nil)
	check("tooMany", "", []string{"-top=101"}, nil)
	check("extra", "", []string{f, f}, nil)
}
