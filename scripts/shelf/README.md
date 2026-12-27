# The shelf on the landing page

`components/landing/shelf/pictures` is a finished picture. To change a name, a
colour or the order of the books:

1. Edit `shelf.ts`, and the list of widths at the top of `bake.mjs`.
2. Put a page that renders `<Bake />` (`Bake.tsx`) in `app/` and open it in
   `next dev`. In the console, `await bakeSpine("L", 0, 1.5)` gives the first
   book left of the gap as a PNG address, `"R"` the ones to its right. Save them
   as `drawn/L0.png`, `drawn/L1.png`, `drawn/R0.png` and so on.
3. `node scripts/shelf/slot.mjs` works out the light inside the gap (about a
   minute), then `node scripts/shelf/bake.mjs` writes the pictures.
4. Delete the page and `drawn/`.
