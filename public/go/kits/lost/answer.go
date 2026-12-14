package main

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Item struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

func reply(w http.ResponseWriter, code int, i Item) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	if err := json.NewEncoder(w).Encode(i); err != nil {
		log.Print(err)
	}
}
func newHandler() http.Handler {
	var mu sync.Mutex
	items := map[int]Item{}
	m := http.NewServeMux()
	m.HandleFunc("POST /items", func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1024))
		var big *http.MaxBytesError
		if errors.As(err, &big) {
			w.WriteHeader(413)
			return
		}
		var req struct{ Name string }
		if err != nil || json.Unmarshal(body, &req) != nil || strings.TrimSpace(req.Name) == "" {
			w.WriteHeader(400)
			return
		}
		mu.Lock()
		i := Item{len(items) + 1, strings.TrimSpace(req.Name)}
		items[i.ID] = i
		mu.Unlock()
		reply(w, 201, i)
	})
	m.HandleFunc("GET /items/{id}", func(w http.ResponseWriter, r *http.Request) {
		id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			w.WriteHeader(404)
			return
		}
		mu.Lock()
		i, ok := items[id]
		mu.Unlock()
		if !ok {
			w.WriteHeader(404)
			return
		}
		reply(w, 200, i)
	})
	return m
}
func main() {
	s := http.Server{Addr: "127.0.0.1:8080", Handler: newHandler(), ReadTimeout: 5 * time.Second, WriteTimeout: 5 * time.Second, IdleTimeout: 30 * time.Second}
	log.Fatal(s.ListenAndServe())
}
