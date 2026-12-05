package agent

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"opsdeck/internal/deployx"
	"opsdeck/internal/workspace"
)

func marshalView(t *testing.T, v any) string {
	t.Helper()
	b, err := json.Marshal(v)
	if err != nil {
		t.Fatalf("marshal view: %v", err)
	}
	return string(b)
}

func TestEmptyToolViewsMarshalAsArrays(t *testing.T) {
	t.Run("search", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			switch r.URL.Path {
			case "/ddg":
				w.Write([]byte(`<html><body></body></html>`))
			case "/searx/search":
				json.NewEncoder(w).Encode(map[string]any{"results": []any{}})
			}
		}))
		defer srv.Close()

		for _, tc := range []struct {
			name string
			cfg  WebConfig
		}{
			{"duckduckgo", WebConfig{Endpoints: map[string]string{"duckduckgo": srv.URL + "/ddg"}, AllowPrivate: true}},
			{"searxng", WebConfig{Search: "searxng", SearchURL: srv.URL + "/searx", AllowPrivate: true}},
		} {
			t.Run(tc.name, func(t *testing.T) {
				env := &Env{
					WS:       &workspace.Workspace{Metadata: workspace.Meta{Name: "demo"}},
					Web:      &webClient{cfg: tc.cfg},
					WebLevel: WebFetch,
				}
				tl := toolWebSearch()
				c := prepare(t, tl, env, map[string]any{"query": "no-matches-here"})
				_, view := viewOf(t, c)
				s := marshalView(t, view)
				if !strings.Contains(s, `"results":[]`) {
					t.Fatalf("expected empty results array, got %s", s)
				}
			})
		}
	})

	t.Run("logs", func(t *testing.T) {
		sc := &callScope{}
		ctx := withCallScope(context.Background(), sc)
		now := time.Now().UTC()
		renderLogs(ctx, `{job="app"}`, nil, 100, now.Add(-time.Hour), now)
		s := marshalView(t, sc.view)
		if !strings.Contains(s, `"lines":[]`) {
			t.Fatalf("expected empty lines array, got %s", s)
		}
	})

	t.Run("timeseries", func(t *testing.T) {
		sc := &callScope{}
		ctx := withCallScope(context.Background(), sc)
		now := time.Now().UTC()
		// A series whose samples are all non-finite yields zero stats, so the
		// view's series slice must still marshal as [].
		data := json.RawMessage(`{"result":[{"metric":{"__name__":"up"},"values":[[1700000000,"NaN"]]}]}`)
		renderPromRange(ctx, "up", now.Add(-time.Hour), now, "60s", data)
		s := marshalView(t, sc.view)
		if !strings.Contains(s, `"series":[]`) {
			t.Fatalf("expected empty series array, got %s", s)
		}
		pts := downsample(nil, 10)
		if ps := marshalView(t, pts); ps != "[]" {
			t.Fatalf("expected empty points array, got %s", ps)
		}
	})

	t.Run("eol", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			w.Write([]byte(`[]`))
		}))
		defer srv.Close()

		sc := &callScope{}
		ctx := withCallScope(context.Background(), sc)
		wc := &webClient{cfg: WebConfig{AllowPrivate: true}}
		if _, err := eolLookup(ctx, wc, srv.URL, "example", ""); err != nil {
			t.Fatalf("eolLookup: %v", err)
		}
		s := marshalView(t, sc.view)
		if !strings.Contains(s, `"cycles":[]`) {
			t.Fatalf("expected empty cycles array, got %s", s)
		}
	})

	t.Run("deploy", func(t *testing.T) {
		env, _, _ := deployEnv(t)
		// Restrict spec.targets to a non-matching pattern so o.Targets returns empty.
		for _, r := range env.WS.Resources {
			if r.Name == "portainer" {
				r.Spec["targets"] = []any{"no-match-*"}
			}
		}
		tl := toolDeploy()
		c := prepare(t, tl, env, map[string]any{"action": "targets", "platform": "portainer"})
		_, view := viewOf(t, c)
		s := marshalView(t, view)
		if !strings.Contains(s, `"targets":[]`) {
			t.Fatalf("expected empty targets array, got %s", s)
		}

		// Detail view with nil Services/History must marshal both as [].
		detailView := map[string]any{
			"kind":     "deploy",
			"platform": "portainer",
			"detail":   &deployx.Detail{Target: deployx.Target{ID: "1", Name: "shop"}},
		}
		ds := marshalView(t, detailView)
		for _, want := range []string{`"services":[]`, `"history":[]`} {
			if !strings.Contains(ds, want) {
				t.Fatalf("expected %s in %s", want, ds)
			}
		}
	})
}
