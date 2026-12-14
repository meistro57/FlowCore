# Changelog

All notable changes to FlowCore. Versions follow [semantic versioning](https://semver.org/). A **major** bump means an app has to change its code when it syncs.

Every change adds a line under **[Unreleased]** (Added / Changed / Fixed). At release, that heading becomes the new version and date, and `VERSION` is bumped.

## [Unreleased]

## [0.1.0] — 2026-12-14

### Added
- The base layer, pulled out of RailFlow 1.6.0 (where StairFlow's copies were identical or close):
  - `web/js/util.js` — feet-inch formatting and parsing, money, ids, escaping, path helpers.
  - `web/js/ui/dialogs.js` and `web/js/ui/forms.js`.
  - `web/js/ui/glyphs.js` — one UI glyph set, the union of RailFlow's, StairFlow's and TrackFlow's (35 icons, no conflicts).
  - `server/flowserve.py` — the static dev server, configured by each app's short `serve.py`.
  - `server/flowserver` — the Go shop server as a package, with tests for the API, the served-files guard and bad ids.
- `sync.sh` to copy FlowCore into an app, with a manifest so a hand edit in the app is caught by its tests.

### Fixed
- TrackFlow's server logged as `[stairflow]` (a copy-paste leftover). Each app now names itself.
