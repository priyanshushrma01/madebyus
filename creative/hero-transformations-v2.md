# Hero transformations v2: Google Flow brief

Goal: 2–3 more striking but believable "after" images for the hero slider. Each one reuses an existing "before" so the architecture, camera angle and dimensions match exactly.

**Status:** ready to run. Generation uses Flow credits, and downloading the results needs a founder's go-ahead (CLAUDE.md spending rule).

## How to generate (keeps geometry consistent)
1. In Flow, use **image-to-image / "Ingredients"** with the existing *before* image as the reference. Don't use a text-only prompt.
2. Same aspect ratio as the original: 3:4 portrait (864×1152 output, or higher).
3. Generate 4 variations per concept. Pick the one where these are unchanged:
   - AC unit
   - railing
   - door frame
   - tower view
   - floor plane
4. Run it through the watermark-clean pipeline (`creative/flow-clean/`), export WebP at quality 82, and add it to `web/src/config/images.ts`.

## Fixed constraints (add to every prompt)
> Keep the exact same balcony architecture, camera position, lens, framing, walls, AC unit, railing, sliding door and view of the neighbouring towers as the reference photo. Only change the furnishing, flooring, lighting and plants. Everything sits inside the balcony: nothing on or hanging outside the railing, no enclosure, no grills, no drilling-heavy fixtures. Realistic Gurugram high-rise apartment, photographed on a phone at eye level, natural colours, not CGI.

## Concepts

### 1. Golden-hour lounge (reference: `web/public/images/before-evening.webp`; 1K original among `creative/flow-originals/evening_*.png`)
> Transform this balcony into a warm golden-hour lounge: a low L-shaped teak sofa with linen cushions along the solid wall, a round jute rug over interlocking wooden deck tiles, a small travertine coffee table with two cups of chai, tall potted areca palms and a fiddle-leaf fig in terracotta planters inside the railing, plug-in warm string lights draped along the ceiling edge, two rattan lanterns glowing on the floor. Soft sunset light, inviting and lived-in.

### 2. Garden café for two (reference: `web/public/images/before-cafe.webp`)
> Transform this small balcony into a garden café for two: a black metal bistro table with two cane chairs, a freestanding wooden plant ladder covered in trailing pothos and ferns against the solid wall, wooden deck tiles, a woven runner, a rattan pendant-style table lamp, a small herb trough on the floor. Early-evening blue hour with warm lamp light, a coffee pot and croissants on the table.

### 3. Morning reading retreat (reference: `web/public/images/before-green.webp`)
> Transform this balcony into a calm morning reading retreat: a cushioned daybed bench along the solid wall with a knitted throw, a cane armchair, a low side table with books and a mug, layered greenery (monstera, snake plants, a small olive tree) in matte planters inside the railing, light oak deck tiles, a cream flat-weave rug, a slim floor lamp. Bright soft morning sunlight, airy and fresh.

## Disclosure
On the site these sit under the footer disclosure: design concepts, not completed projects. In paid ads, label them "AI concept" until legal advises otherwise.
