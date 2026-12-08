# family-ops-dash

Static, dependency-free dashboards. No build step, no backend.

## Layout

    index.html          hub — lists the dashboards
    shared/
      core.js           engine: config, API client, state, sync, rendering
      style.css         design tokens and components
    <id>/
      index.html        one dashboard: its manifest only

Each dashboard has a short `id` that namespaces its stored settings, so they
never collide and each can point at a different data source.

## Adding a dashboard

1. Create `<id>/index.html` (a short `id`; see shared/core.js for the manifest format)
2. Add a row to the registry in the root `index.html`

## Configuration

The data repository and access token are entered at runtime, per dashboard, and
stored only in the browser's own `localStorage`. Nothing is committed here — no
data, no credentials, no analytics. No script is loaded from another site: the one
third-party library (jsPDF 2.5.1, used by `mates/`) is a local copy in
`shared/vendor/`. Data requests go only to `api.github.com`; some pages also load
fonts from Google Fonts. Each page's content security policy enforces these limits.
