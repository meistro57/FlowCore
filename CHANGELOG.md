# Changelog

All notable changes to FlowCore. Versions follow [semantic versioning](https://semver.org/). A **major** bump means an app has to change its code when it syncs.

Every change adds a line under **[Unreleased]** (Added / Changed / Fixed). At release, that heading becomes the new version and date, and `VERSION` is bumped.

## [Unreleased]

### Added
- Added version/changelog and Issues links to the showcase header, with a wrapping mobile navigation.
- Added PlanFlow to the product catalogue with its branded artwork, verified browser app, source and Issues links; listed it as an independent tool.
- Standalone Flow product-family showcase in `docs/`, with product browsing, browser-demo and repository links, and an animated engineering illustration. The shared library and sync paths are unchanged.

## [0.1.0] — 2026-12-14

### Added
- The base layer, pulled out of RailFlow 1.6.0 (where StairFlow's copies were identical or close):
  - `web/js/util.js` — feet-inch formatting and parsing, money, ids, escaping, path helpers.
  - `web/js/ui/dialogs.js` and `web/js/ui/forms.js`.
  - `web/js/ui/glyphs.js` — one UI glyph set, the union of RailFlow's and StairFlow's icons (35, no conflicts; a few spares came from TrackFlow's set and are unused for now).
  - `server/flowserve.py` — the static dev server, configured by each app's short `serve.py`.
  - `server/flowserver` — the Go shop server as a package, with tests for the API, the served-files guard and bad ids.
- `sync.sh` to copy FlowCore into an app, with a manifest so a hand edit in the app is caught by its tests.

### Changed
- Each app now names itself in the server log (passed in by the app's `serve.py`), so copies can't log under another app's name.
