# FlowCore product showcase

A static catalogue of the independent Flow products. It is separate from the shared JS and Go runtime and is never included by sync.sh.

## Preview

From the FlowCore root, run `python3 -m http.server 8000 --directory docs`, then open http://localhost:8000/. No build, package install or backend is required.

## GitHub Pages

In the FlowCore repository, choose **Settings → Pages → Build and deployment → Deploy from a branch**, then select **main** and **/docs**. Save. The project URL is https://meistro57.github.io/FlowCore/. Only the docs folder is published.

## Maintenance

Each product is a plain HTML article in index.html so it stays readable even with JavaScript disabled. Give new cards a data-category and update the product and demo counts in the hero. Filter controls and matching categories are maintained in the same file. The script filters the current cards without a remote API. Keep demo URLs and descriptions in sync with the repositories; do not claim an app relies on FlowCore unless it actually does.

The copied RailFlow, StairFlow, RadiiFlow, ScanFlow and PlanFlow brand artwork comes from each upstream public repository's logo/banner. SteelFlow MRP and DrawingFlow use their public README screenshot URLs; if those fail, the site shows a local text-and-graphic fallback. Do not incorporate private shop data. The structural assembly and TrackFlow track graphic are illustrations, not exact application screenshots or engineered layouts.

The animation can be paused and honours prefers-reduced-motion. All product links remain usable without the animation or search.
