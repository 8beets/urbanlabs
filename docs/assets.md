# Visual assets

## Typography

All text uses Zilla Slab by Typotheque for Mozilla, distributed under the SIL Open Font License 1.1. The Latin WOFF2 subsets (weights 400 and 700) are served from `public/fonts/`; the full license is in `public/fonts/OFL.txt`. Retrieved from [Google Fonts](https://fonts.google.com/specimen/Zilla+Slab) on 2026-12-28. No external font requests are made when browsing, and `font-display: swap` keeps text visible while the font loads.

## Topic drawings and favicon

The flat SVG drawings in `src/components/TopicArt.astro` and `public/icons/favicon.svg` were made for this project and share its license. The drawings are decorative (`aria-hidden`), and the topic name is always next to them. A new topic needs a drawing there and a colour in `src/styles/global.css`. Topics share seven colours, so colour is never the only way to tell them apart.

The wordmark is HTML text. The earlier generated logo is no longer used; its original stays in `docs/brand/learnaprop-logo-original.png` for reference.

## GitHub footer icon

`public/icons/github.svg` is GitHub's `mark-github-16` from [Primer Octicons](https://github.com/primer/octicons/blob/main/icons/mark-github-16.svg). It is served locally alongside a visible, localized repository link. The MIT copyright and permission notice are preserved in `public/icons/OCTICONS-LICENSE.txt`.

## Leaflet maps

The directory and centre pages bundle [Leaflet](https://leafletjs.com/) under its
BSD 2-Clause license. The full notice is included at
[`public/licenses/leaflet.txt`](../public/licenses/leaflet.txt). OpenStreetMap tiles
retain visible [OpenStreetMap attribution](https://www.openstreetmap.org/copyright)
and follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
