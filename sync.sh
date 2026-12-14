#!/usr/bin/env bash
# filename: sync.sh  (FlowCore)
# Copy FlowCore into one Flow app. Run it from anywhere:
#
#   ./sync.sh ../RailFlow
#
# What lands in the app (plain files, committed with the app — no submodules,
# so a normal clone, GitHub Pages and the Go build all just work):
#   vendor/flowcore/   the web part (served with the app, like three.js)
#   tools/flowcore/    the servers (flowserve.py + the Go flowserver package; never served)
#                      The Go package becomes part of the app's own module:
#                      import "github.com/meistro57/<app>/tools/flowcore/flowserver"
#
# Edit FlowCore here, never the copies: the app's test/flowcore.test.mjs fails
# when a copy drifts from the version it was synced at.
set -euo pipefail

src="$(cd "$(dirname "$0")" && pwd)"
app="${1:?usage: sync.sh <path-to-app-repo>}"
app="$(cd "$app" && pwd)"
ver="$(tr -d '[:space:]' < "$src/VERSION")"

[ -f "$app/index.html" ] || { echo "sync.sh: $app has no index.html — is that a Flow app?" >&2; exit 1; }

rm -rf "$app/vendor/flowcore" "$app/tools/flowcore"
mkdir -p "$app/vendor/flowcore" "$app/tools/flowcore"

cp -r "$src/web/." "$app/vendor/flowcore/"
cp "$src/server/flowserve.py" "$app/tools/flowcore/"
mkdir -p "$app/tools/flowcore/flowserver"
cp "$src/server/flowserver/flowserver.go" "$app/tools/flowcore/flowserver/"

for d in vendor/flowcore tools/flowcore; do
  echo "$ver" > "$app/$d/VERSION"
  cat > "$app/$d/README.md" <<EOF
# FlowCore $ver — synced copy

Do not edit these files here. They are copied from FlowCore
(https://github.com/meistro57/FlowCore) by \`sync.sh\`. Change FlowCore, then re-sync.
EOF
done

# fingerprint of the copied files, so the app's test can tell a hand edit from a sync
( cd "$app" && find vendor/flowcore tools/flowcore -type f ! -name MANIFEST -print0 | sort -z | xargs -0 sha256sum ) > "$app/vendor/flowcore/MANIFEST"

echo "FlowCore $ver synced into $app"
echo "  vendor/flowcore/  (web)    tools/flowcore/  (servers)"
