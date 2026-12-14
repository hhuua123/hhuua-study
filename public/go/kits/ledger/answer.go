package main

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"strconv"
	"strings"
)

func report(in io.Reader, out io.Writer) error {
	r := csv.NewReader(in)
	r.FieldsPerRecord = 2
	head, err := r.Read()
	if err != nil || head[0] != "category" || head[1] != "cents" {
		return fmt.Errorf("invalid header")
	}
	sums := map[string]int64{}
	for row := 2; ; row++ {
		v, err := r.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			return fmt.Errorf("record %d: %w", row, err)
		}
		name := strings.TrimSpace(v[0])
		n, err := strconv.ParseInt(v[1], 10, 64)
		if name == "" || err != nil || n < 0 || n > 1000000000 {
			return fmt.Errorf("invalid record %d", row)
		}
		if sums[name] > 1<<63-1-n {
			return fmt.Errorf("overflow at %d", row)
		}
		sums[name] += n
	}
	return json.NewEncoder(out).Encode(sums)
}

func main() {
	if err := report(os.Stdin, os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
