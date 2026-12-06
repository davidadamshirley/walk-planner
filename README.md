# Walk Planner

Free-first city walking plans: pick a city, 1–5 days, pace and interests, get lettered stops, Free/Paid tags, a Leaflet map per day and a Google Maps walking link.

**Live demo:** https://davidadamshirley.github.io/walk-planner/

![screenshot](docs/screenshot.png)

## Features
- Sample mode (default, no key): bundled example plans for Lisbon (2 days) and Vilnius (1 day), clearly labelled example data with approximate coordinates of public landmarks.
- Live mode: Grok returns strict JSON. Code validates it and enforces: A = start point, letters B, C… in order, max one Paid stop per day (violations are flagged, not hidden), max 10 stops per day.
- Google Maps walking link per day: `https://www.google.com/maps/dir/?api=1&origin=…&destination=…&waypoints=…|…&travelmode=walking`. Google allows up to 9 waypoints on many platforms; the 10-stop cap (8 waypoints) keeps links within that.
- Leaflet 1.9.4 map per day with lettered circle pins and a polyline in stop order; OpenStreetMap attribution.
- Export the plan as JSON or KML.
- Responsive, light/dark friendly.

## Run locally
```
python3 -m http.server
```
then open http://localhost:8000

## How live mode works
- Default source: `POST https://api.x.ai/v1/responses` with the `web_search` tool (model `grok-4.7`, configurable) so opening hours and free-entry info can be looked up; citations are listed when returned.
- Toggle "Chat completions" to use `POST https://api.x.ai/v1/chat/completions` instead. This uses model knowledge (cutoff May 2026), not live data, and is labelled so.
- The start point is a public landmark (Grok's choice or yours). Never enter a home address.

## Privacy
Your API key is kept in memory and goes only from your browser directly to api.x.ai. "Remember on this device" optionally stores it in localStorage. Nothing is committed or sent elsewhere.

## Limitations
- Live calls could not be tested by the author without a key; the parsing is defensive but unverified against real replies.
- Coordinates and opening hours from Grok can be wrong. Always verify opening hours and routes before you go.
- Distances shown are Grok's estimate plus a straight-line calculation, not real walking distance.
- OSM public tile servers are for light use.

## Licence
MIT, © 2026 David Adam Shirley. Built with Grok (xAI API) · [@xdas83](https://x.com/xdas83) · [portfolio](https://davidadamshirley.github.io/portfolio/)
