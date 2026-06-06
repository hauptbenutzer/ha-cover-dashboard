# Shutter Dashboard

A mobile-first UI for controlling smart-home shutter **covers**, grouped by
**floor → room**. This is a first-draft, **UI-only** prototype running on mock
data — nothing is wired to Home Assistant yet.

## Run it

No build step. Just open the file:

```sh
open index.html        # macOS
# or serve it
python3 -m http.server 8000   # then visit http://localhost:8000
```

## What's in the draft

- **Sticky header** with a live summary (open / partial / closed counts) and
  whole-house **Open all / Stop all / Close all** actions.
- **Collapsible floor sections** (Upper, Ground, Basement).
- **Room cards** with per-room quick Open/Close and a per-room average.
- **Per-cover row**: a shade glyph that fills as it closes, a state label
  (Open / 42% open / Closed), Open / Stop / Close buttons, and a position
  slider (0–100%).
- **Light / dark theme** toggle (follows system preference, remembers choice).

## Files

| File         | Purpose                                            |
| ------------ | -------------------------------------------------- |
| `index.html` | Page shell and header                              |
| `styles.css` | All styling, theme tokens, responsive layout       |
| `data.js`    | Mock home model (floors, rooms, covers, positions) |
| `app.js`     | Rendering and interaction logic                    |

## Data shape

`data.js` mirrors how this could map onto Home Assistant `cover.*` entities:
each cover has an `id`, `name`, and `position` (0 = closed, 100 = open). Floor
and room grouping is the dashboard's own structure.

## Next steps (to iterate on)

- Wire to the Home Assistant REST / WebSocket API (replace `data.js`).
- Real cover states: opening / closing / stopped, partial-position support.
- Tilt control for venetian blinds; favorites / scenes.
- Optional grouping by "all windows facing south", schedules, sun automation.
