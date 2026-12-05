---
version: 1
slug: "src-app-locale-photos-page-tsx"
primary_target: "src/app/[locale]/photos/page.tsx"
related_targets: ["src/components/photo-gallery.tsx","src/lib/photos.ts"]
---

# Photos (/[locale]/photos)

Scope: whole new surface inside the established ardaipek.net world (stone palette, Instrument Serif headings, Geist body, amber accent). Mode: Experience.
Audience: visitors from X / the newsletter who want to see the person, not read about him.
Content: founder's own photographs from `src/lib/photos.ts`; no captions, dates or places on screen. Alt text only, from the manifest.
Constraints: no new visible copy beyond the page title; no new packages; empty manifest hides the nav link and 404s the route.
Unresolved: meta description TR/EN (founder writes it).

## Direction contract

THESIS: The photos are the page. Justified rows keep every frame at its own aspect ratio and equal height per row, read left to right; refuses the square-thumbnail grid and the column masonry that breaks reading and keyboard order.
OWN-WORLD: Site chrome unchanged (stone ground, serif h1, amber focus). Photos sit edge to edge with 6–8px gutters, square corners, stone-200/800 fill while loading. The lightbox is a near-black stone-950 room in both themes, image only, three thin stroked controls.
STORY: The visitor scans the rows, opens one frame, then pages through full screen with arrows, swipe or keys and leaves with Esc or a tap outside.
FIRST VIEWPORT: Nav and the serif "Photos" title in the 2xl column; the gallery plate steps out to 72rem and the first two or three rows fill the rest of the screen.
FORM: Justified rows (1st of: justified rows, CSS-columns masonry, single-column photo essay, editorial span grid, horizontal filmstrip). seed: none (pinned) — "Statik ve sabit bir hizalama değil, gallery image şeklinde".
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
