package flowserver

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func testServer(t *testing.T) *httptest.Server {
	t.Helper()
	app := App{Name: "TestFlow", Slug: "testflow", Version: "9.9.9", Port: 8099,
		FS: fstest.MapFS{
			"index.html": {Data: []byte("<h1>hi</h1>")},
			"js/app.js":  {Data: []byte("export {}")},
			"main.go":    {Data: []byte("package main")},
		},
		Roots: []string{"index.html", "js"}}
	h, err := Handler(app, t.TempDir(), app.FS)
	if err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(h)
	t.Cleanup(srv.Close)
	return srv
}

func get(t *testing.T, url string) (int, string) {
	t.Helper()
	r, err := http.Get(url)
	if err != nil {
		t.Fatal(err)
	}
	defer r.Body.Close()
	b, _ := io.ReadAll(r.Body)
	return r.StatusCode, string(b)
}

func do(t *testing.T, method, url, body string) int {
	t.Helper()
	req, _ := http.NewRequest(method, url, strings.NewReader(body))
	r, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	r.Body.Close()
	return r.StatusCode
}

func TestHealthReportsVersion(t *testing.T) {
	s := testServer(t)
	code, body := get(t, s.URL+"/api/health")
	if code != 200 || !strings.Contains(body, `"version":"9.9.9"`) {
		t.Fatalf("health: %d %s", code, body)
	}
}

func TestServesOnlyAppRoots(t *testing.T) {
	s := testServer(t)
	if code, _ := get(t, s.URL+"/js/app.js"); code != 200 {
		t.Fatalf("app file: %d", code)
	}
	if code, _ := get(t, s.URL+"/main.go"); code != 404 {
		t.Fatalf("main.go must not be served, got %d", code)
	}
}

func TestProjectRoundTripAndBadIDs(t *testing.T) {
	s := testServer(t)
	if c := do(t, "PUT", s.URL+"/api/projects/bid_1", `{"project":{"id":"bid_1","meta":{"name":"Deck"}},"summary":{"total":100}}`); c != 200 {
		t.Fatalf("put: %d", c)
	}
	if code, body := get(t, s.URL+"/api/projects/bid_1"); code != 200 || !strings.Contains(body, "Deck") {
		t.Fatalf("get: %d %s", code, body)
	}
	if _, body := get(t, s.URL+"/api/projects"); !strings.Contains(body, `"name":"Deck"`) {
		t.Fatalf("list: %s", body)
	}
	if c := do(t, "PUT", s.URL+"/api/projects/..%2Fescape", `{"project":{}}`); c == 200 {
		t.Fatal("path-escaping id was accepted")
	}
	if c := do(t, "PUT", s.URL+"/api/library", `not json`); c != 400 {
		t.Fatalf("bad library body: %d", c)
	}
	if c := do(t, "DELETE", s.URL+"/api/projects/bid_1", ""); c != 200 {
		t.Fatalf("delete: %d", c)
	}
}
