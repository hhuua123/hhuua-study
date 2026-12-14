package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
)

func call(h http.Handler, method, path, body string) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	r := httptest.NewRequest(method, path, strings.NewReader(body))
	r.Header.Set("Content-Type", "application/json")
	h.ServeHTTP(w, r)
	return w
}
func TestRoundTrip(t *testing.T) {
	h := newHandler()
	for _, c := range []struct {
		method, url, body string
		code              int
	}{
		{"GET", "/items/1", "", 404}, {"POST", "/items", `{"name":" 伞 "}`, 201}, {"GET", "/items/1", "", 200}, {"GET", "/items/2", "", 404},
		{"POST", "/items", `{"name":" "}`, 400}, {"POST", "/items", "{", 400}, {"POST", "/items", strings.Repeat("x", 1025), 413}, {"DELETE", "/items/1", "", 405},
	} {
		w := call(h, c.method, c.url, c.body)
		if w.Code != c.code {
			t.Errorf("%s %s: want %d got %d", c.method, c.url, c.code, w.Code)
		}
		if c.code < 300 {
			var v struct {
				ID   int
				Name string
			}
			if !strings.HasPrefix(w.Header().Get("Content-Type"), "application/json") || json.Unmarshal(w.Body.Bytes(), &v) != nil || v.ID != 1 || v.Name != "伞" {
				t.Errorf("expected JSON item #1 伞, got %s", w.Body.String())
			}
		}
	}
	if call(newHandler(), "GET", "/items/1", "").Code != 404 {
		t.Error("state leaked across instances")
	}
}
func TestConcurrent(t *testing.T) {
	h := newHandler()
	var wg sync.WaitGroup
	ids := make(chan int, 40)
	for i := 0; i < 40; i++ {
		wg.Add(1)
		go func(i int) {
			defer wg.Done()
			name := fmt.Sprint(i)
			w := call(h, "POST", "/items", fmt.Sprintf(`{"name":"%d"}`, i))
			var v struct {
				ID   int
				Name string
			}
			if w.Code != 201 || json.Unmarshal(w.Body.Bytes(), &v) != nil || v.Name != name {
				t.Error("create", i)
				return
			}
			ids <- v.ID
			got := call(h, "GET", fmt.Sprintf("/items/%d", v.ID), "")
			var stored struct{ Name string }
			if got.Code != 200 || json.Unmarshal(got.Body.Bytes(), &stored) != nil || stored.Name != name {
				t.Error("lookup", i)
			}
		}(i)
	}
	wg.Wait()
	close(ids)
	seen := map[int]bool{}
	for id := range ids {
		if seen[id] || id < 1 || id > 40 {
			t.Error("invalid id", id)
		}
		seen[id] = true
	}
}
