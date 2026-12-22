<p align="center">
  <img src="docs/flowcore-banner.svg" alt="FlowCore — Shared tools for steel fabrication estimators" width="100%">
</p>

# FlowCore

**[Explore the Flow product family →](https://meistro57.github.io/FlowCore/)** · [Showcase maintenance](docs/SHOWCASE.md)

FlowCore is the shared foundation for [RailFlow](https://github.com/meistro57/RailFlow) and [StairFlow](https://github.com/meistro57/StairFlow), also shared by [RadiiFlow](https://github.com/meistro57/RadiiFlow). It gives the estimators a common way to handle feet and inches, build forms and share bids and parts libraries across a shop network.

**Fix it once, sync it into each estimator.** A change to fractional rounding, for example, lives in one place. Each app ships with its own copy and can run independently.

[TrackFlow](https://github.com/meistro57/TrackFlow), the slot-car track planner, and [PlanFlow](https://github.com/meistro57/PlanFlow), the structural plan intelligence workspace, stay standalone.

## What's in it

| Part | Path | Used by |
|---|---|---|
| Feet-inch formatting and parsing (`ftIn`, `inch`, `parseLen`), money, ids, escaping, path helpers | `web/js/util.js` | every app |
| Dialog, toast, confirm, export box | `web/js/ui/dialogs.js` | every app |
| Form kit with `data-bind` paths | `web/js/ui/forms.js` | estimators |
| The 24×24 UI glyph set (union of every app's icons) | `web/js/ui/glyphs.js` | every app |
| Static dev server (no Go needed) | `server/flowserve.py` | every app |
| Shop server: shared bids + library over the LAN, plain JSON files | `server/flowserver/` (Go) | estimators |

Lengths are **inches** in this layer.

Coming next, the **estimating layer** for RailFlow, StairFlow and RadiiFlow: rates, parts and sections libraries, shop-data import, settings and branding, proposal, 3D viewer.

## Using it in an app

```bash
./sync.sh ../RailFlow
```

That copies plain files into the app — no submodules, so a normal clone, GitHub Pages and the Go build all work:

- `vendor/flowcore/` — the web part, served with the app like three.js
- `tools/flowcore/` — the servers, never served

The app keeps its old paths as one-line shims (`js/util.js` → `export * from '../vendor/flowcore/js/util.js';`), so its own imports don't change. Its `test/flowcore.test.mjs` fails if anyone hand-edits the synced copy.

The app's `serve.py` and `main.go` shrink to a few lines of config:

```python
run(name='RailFlow', slug='railflow', port=8090, root=HERE,
    roots={'index.html', 'css', 'js', 'vendor', 'fonts'}, saves='Bids save in each browser.')
```

```go
//go:embed index.html css js vendor fonts
var webFS embed.FS

func main() {
	flowserver.Run(flowserver.App{Name: "RailFlow Estimator", Slug: "railflow", Version: version,
		Port: 8090, FS: webFS, Roots: []string{"index.html", "css", "js", "vendor", "fonts"}})
}
```

importing the synced copy as part of the app's own module — `import "github.com/meistro57/railflow/tools/flowcore/flowserver"`. No `go.mod` changes, no download. (A `replace` directive would clash with the app's `vendor/` folder, which Go treats as module vendoring.)

## Ports

RailFlow 8090 · StairFlow 8091 · RadiiFlow 8092 (TrackFlow, standalone, uses 8093)

## Rules

- Change FlowCore here, then sync. Never edit `vendor/flowcore` or `tools/flowcore` inside an app.
- Every change gets a line under `## [Unreleased]` in `CHANGELOG.md`. Bump `VERSION` at release.
- `npm test` runs the JS tests (Node 18+, no installs) and the Go tests.
- No shop data — prices, supplier databases, logos — ever.
- Dimensions shown to users are imperial feet-inches with fractions.

MIT licensed.
