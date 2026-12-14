package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"image"
	"image/color"
	"image/jpeg"
	"image/png"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"
)

func bootCheck(t *testing.T, root string) (http.Handler, func()) {
	t.Helper()
	h, stop, err := newStudio(root, 3)
	if err != nil || h == nil || stop == nil {
		t.Fatalf("start: %v", err)
	}
	return h, stop
}
func sendCheck(h http.Handler, m, path, kind string, b []byte) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	r := httptest.NewRequest(m, path, bytes.NewReader(b))
	r.Header.Set("Content-Type", kind)
	h.ServeHTTP(w, r)
	return w
}
func photoCheck(w, h int, jpg bool) []byte {
	img := image.NewRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			if x < w/2 {
				img.Set(x, y, color.RGBA{255, 0, 0, 255})
			} else {
				img.Set(x, y, color.RGBA{0, 0, 255, 255})
			}
		}
	}
	var b bytes.Buffer
	if jpg {
		jpeg.Encode(&b, img, nil)
	} else {
		png.Encode(&b, img)
	}
	return b.Bytes()
}
func jsonCheck(w *httptest.ResponseRecorder) map[string]any {
	var v map[string]any
	if !strings.HasPrefix(w.Header().Get("Content-Type"), "application/json") || json.Unmarshal(w.Body.Bytes(), &v) != nil {
		return nil
	}
	return v
}
func submitCheck(t *testing.T, h http.Handler, b []byte, kind string) string {
	t.Helper()
	w := sendCheck(h, "POST", "/jobs", kind, b)
	id, _ := jsonCheck(w)["id"].(string)
	if w.Code != 202 || !regexp.MustCompile("^[a-zA-Z0-9_-]{1,80}$").MatchString(id) {
		t.Errorf("submit: %d, expected JSON id, got %.120s", w.Code, w.Body.String())
		return ""
	}
	return id
}
func verifyCheck(t *testing.T, h http.Handler, id string, width, height int) {
	t.Helper()
	if id == "" {
		return
	}
	url := "/jobs/" + id
	until := time.Now().Add(10 * time.Second)
	for {
		w := sendCheck(h, "GET", url, "", nil)
		s, _ := jsonCheck(w)["state"].(string)
		if w.Code != 200 || (s != "queued" && s != "running" && s != "done") {
			t.Errorf("%s status %d %.120s", id, w.Code, w.Body.String())
			return
		}
		if s == "done" {
			break
		}
		if time.Now().After(until) {
			t.Errorf("timeout: %s", id)
			return
		}
		time.Sleep(15 * time.Millisecond)
	}
	w := sendCheck(h, "GET", url+"/image", "", nil)
	img, err := png.Decode(w.Body)
	if w.Code != 200 || err != nil || !strings.HasPrefix(w.Header().Get("Content-Type"), "image/png") {
		t.Errorf("%s: not a PNG (%d, %v)", id, w.Code, err)
		return
	}
	if img.Bounds().Dx() != width || img.Bounds().Dy() != height {
		t.Errorf("%s: got %v, want %dx%d", id, img.Bounds(), width, height)
		return
	}
	r, _, b, _ := img.At(width/4, height/2).RGBA()
	rr, _, bb, _ := img.At(3*width/4, height/2).RGBA()
	if r <= b || rr >= bb {
		t.Errorf("%s: lost left red / right blue content", id)
	}
}
func TestFormats(t *testing.T) {
	h, stop := bootCheck(t, t.TempDir())
	defer stop()
	for _, c := range []struct {
		w, h, x, y int
		j          bool
	}{{320, 160, 128, 64, false}, {120, 360, 42, 128, true}, {43, 21, 43, 21, false}, {249, 249, 128, 128, true}} {
		kind := "image/png"
		if c.j {
			kind = "image/jpeg"
		}
		verifyCheck(t, h, submitCheck(t, h, photoCheck(c.w, c.h, c.j), kind), c.x, c.y)
	}
}
func TestReject(t *testing.T) {
	h, stop := bootCheck(t, t.TempDir())
	defer stop()
	for i, c := range []struct {
		b    []byte
		code int
	}{
		{nil, 400}, {[]byte("bad"), 400}, {photoCheck(4097, 1, false), 413}, {make([]byte, 2*1024*1024+1), 413}, {photoCheck(32, 32, false)[:34], 400},
	} {
		if w := sendCheck(h, "POST", "/jobs", "image/png", c.b); w.Code != c.code {
			t.Errorf("bad image #%d: got %d want %d", i, w.Code, c.code)
		}
	}
	for _, path := range []string{"/jobs/unknown", "/jobs/unknown/image"} {
		if sendCheck(h, "GET", path, "", nil).Code != 404 {
			t.Error("missing", path)
		}
	}
}
func TestParallelRestart(t *testing.T) {
	dir := t.TempDir()
	h, stop := bootCheck(t, dir)
	var wg sync.WaitGroup
	ids := make([]string, 12)
	for i := range ids {
		wg.Add(1)
		go func(i int) { defer wg.Done(); ids[i] = submitCheck(t, h, photoCheck(256, 80+2*i, false), "image/png") }(i)
	}
	wg.Wait()
	stop()
	seen := map[string]bool{}
	h2, stop2 := bootCheck(t, dir)
	defer stop2()
	for i, id := range ids {
		if seen[id] {
			t.Errorf("duplicate %q", id)
		}
		seen[id] = true
		verifyCheck(t, h2, id, 128, 40+i)
	}
	next := submitCheck(t, h2, photoCheck(64, 64, false), "image/png")
	if seen[next] {
		t.Error("id reused after restart")
	}
	verifyCheck(t, h2, next, 64, 64)
	h3, stop3 := bootCheck(t, t.TempDir())
	defer stop3()
	if next != "" && sendCheck(h3, "GET", fmt.Sprintf("/jobs/%s", next), "", nil).Code != 404 {
		t.Error("state leaked across directories")
	}
}
