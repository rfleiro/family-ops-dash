# family-ops-dash

Static, dependency-free dashboards. No build step, no backend.

## Layout

    index.html          hub — lists the dashboards
    shared/
      style.css         design tokens and components
      theme.js          light / dark switch
      profiles.js       child profiles and saving
    <id>/
      index.html        one app
    STANDARD.md         look and structure rules
    tools/check-apps.js checks the pages against them

Each dashboard has a short `id` that namespaces its stored settings, so they
never collide and each can point at a different data source.

## Adding a dashboard

1. Create `<id>/index.html` (a short `id`), following STANDARD.md
2. Add a row to the registry in the root `index.html`

## Configuration

The data repository and access token are entered at runtime, per dashboard, and
stored only in the browser's own `localStorage`. Nothing is committed here — no
data, no credentials, no analytics. No script is loaded from another site: the one
third-party library (jsPDF 2.5.1, used by `mates/`) is a local copy in
`shared/vendor/`. Data requests go only to `api.github.com`; some pages also load
fonts from Google Fonts. Each page's content security policy enforces these limits.

## Voice recordings (`peques/voz/`)

Every phrase the games say is a recording made with the synthetic voice Supertonic 3
(Supertone Inc., OpenRAIL-M licence, which claims no rights over the generated audio).
`node peques/data.js` lists each phrase and its file name. A phrase without a
recording falls back to the browser's voice.
