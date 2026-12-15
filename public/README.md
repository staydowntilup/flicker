# Flicker — public folder with transitions

This is a drop-in replacement for the `public/` folder in your Media Guide app.
It is the same folder as the app you already have — same pages, same
posters (42 in `images/media/`, 15 in `images/mcu/`), same MCU page —
with transitions added in `style.css` only. No other file was changed.

## How to add it

1. In your project, rename your current folder to `public-old` (just in case).
2. Copy this whole folder in as `public/` in its place.
3. Run the app as normal: `npm install` (first time only), then `node server.js`.

## What the transitions do

- Pages fade in and rise slightly on load.
- Poster tiles rise up one after another, like cards being dealt.
- Hovering a tile lifts it, grows the poster slightly, and deepens its shadow.
- Buttons, nav links, chips and rows change colour smoothly instead of snapping.
- Toast messages slide up; the rating bar on detail pages fills smoothly.
- The home hero image settles in with a slow zoom.

If someone has "reduce motion" turned on in their system settings, all
transitions and animations are switched off automatically.
