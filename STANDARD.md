# Look and structure standard

One standard for the hub and every app in this repo. `shared/style.css` holds the
look; this file says how to use it. `node tools/check-apps.js [app]` measures the
points marked with (c) on a phone-sized screen.

## Every page

1. Loads `shared/theme.js` in the head, then Barlow, then `shared/style.css`; both
   shared files carry `?v=` (c). The page's own `<style>` has only what no other app
   needs, and never redefines a shared colour or component.
2. Obeys the light or dark theme chosen in any other page, not only the device's (c).
3. Opens in Spanish: `<html lang="es">` (c). Other languages are a switch inside the
   app, and changing it also changes `lang`.
4. Is 760px wide at most (`--w`). An app whose content needs another width sets `--w`
   and says why next to it.
5. Uses the shared colour names: `--paper` page, `--card` block, `--chip` recess,
   `--line` border, `--ink` text, `--muted` secondary text, `--blue` action and
   selection, `--ok` / `--bad` right and wrong. `--faint` is for decoration, not text.
6. Text is at least 12px with a contrast of 4.5:1 (3:1 from 24px, or 19px bold) (c).
7. Is flat: 1px borders, corners of 10px (blocks) or 6px (controls), no shadows or
   gradients.
8. Has no emoji in the interface (c); icons are inline SVG in the text's colour.
   Exception: pictures that are the exercise itself, as in the games for
   children who can't read yet. Those carry the class `pic-ok`.

## Header

Same bar on every page: sticky, 52px, one line (c). From left to right:

    ‹ Inicio | title | child's profile | app buttons (stars, sound) | theme

- `‹ Inicio` goes to `../`; on a phone only the arrow is left.
- The title is short enough to be read whole on a phone (c).
- In games for children who can't read yet, the theme button is hidden during a game.
- Settings, language and explanations go below the header, not in it.
- Under it, one line for the saving status.

## Choosing and doing

| For | Use |
|---|---|
| Moving between views of the app | `.tabs` / `.tab`, all visible, wrapping if needed (c) |
| One option among a few | `.seg` |
| Several options at once | `.chip` |
| The view's main action | one `.btn.primary`, or `.go` if it starts a game |
| Any other action | `.btn`; `.btn.ghost` for leaving or cancelling |

- On touch screens, anything to tap is at least 40px high (c). For children who
  can't read yet, at least 60px in the games.
- No page scrolls sideways (c).
- A game has, in this order: leave and progress, question, answers, feedback. It ends
  on a result with "Otra vez" first and "Inicio" last. Right and wrong are never
  shown by colour alone.

## Children's profiles

Connection, profile choice and saving always go through `shared/profiles.js`, with
one list of children for all apps (`tablas/profiles.json` in the private repo). No
app keeps its own copy of that code or that list.

## The hub

One card per app: its name, capitalised, and one line in Spanish saying what the child
does there. Each app has one colour, used in its card and its icon.

## Exceptions

- `atlas/` keeps its wide layout, map colours and side panel. Header, theme, controls
  and dialogs follow the standard.
- Printed sheets are always black on white.

## A new app

Create `<id>/index.html` with the parts above, add its card to the hub, run the check
in both themes, and look at it at 390px and 820px wide.
