# Ad creative concepts and Google Flow prompts (v1)

Status: briefs ready. Generation is waiting on a Google sign-in to Flow in the browser pane.
**Rules:**
- Every AI image or video carries "AI concept" or "AI visualisation" on the asset and "AI-generated visualisation, not a completed project" in the ad copy.
- No promises about timelines or guarantees.
- No air-quality or health claims.
- Nothing hangs outside the railing.

## Flow facts (checked 11 Dec 2026, support.google.com/flow)
- **Images cost 0 credits.** Free accounts get up to 20 a day on the top model and up to 400 a day on the lighter models.
- **Video** costs credits: Veo 3.1 Lite is 10 credits per 4–8 s clip. Free accounts get 50 credits a day, which don't roll over. Video can be unavailable around 7:30–10:30 pm IST.
- **Not documented:** visible watermark or SynthID behaviour, and whether outputs can be used commercially. Google's Terms say Google doesn't claim ownership of generated content.
  - Inspect every download for a visible mark before using it.
  - Get a quick legal read before paid ads run.
- **Plan:** use the free tier first. Buy nothing without founder approval.

## Shared realism block (append to every prompt)
> Realistic photograph, Gurugram, India, high-rise apartment balcony on roughly the 12th floor, about 5–6 ft deep and 12 ft wide. Glass-and-steel or MS railing at waist height. Split AC outdoor unit mounted on the side wall. Similar residential towers visible across. Warm Indian evening or soft morning light. Natural, lived-in, achievable with off-the-shelf furniture and planters. All planters sit on the floor inside the railing; nothing hangs outside. No enclosure, no glass walls, no text, no logos, no people's faces in focus. 35 mm lens, eye level, photorealistic, not CGI.

## Website image list (in `web/public/images`; set paths in `web/src/config/images.ts`)

| Key | Aspect | Prompt core |
|---|---|---|
| hero | 3:2 + 4:5 crop | Evening lounge: low teak-look sofa with linen cushions, deck tiles, warm string lights along the inside of the railing, two large floor planters with areca palm and snake plant, a brass lantern, chai cups on a small round table, dusk sky. |
| before-1/2/3 | 4:5 | Plain unused balcony: bare grey vitrified tiles, a steel clothes-drying stand, dusty AC unit, two dried-out plastic pots, a broom in the corner. Flat daylight. |
| after-1/2/3 | 4:5 | **Edit the matching "before"** (upload it as reference): "Keep the exact same camera angle, railing, walls, AC unit position and view. Redesign as [evening lounge / green retreat / coffee for two] …" |
| styles ×6 | 3:4 | Evening lounge, green retreat, work nook, dinner for two, compact calm, family hangout. One sentence each, as on the site. |
| moments ×3 | 4:5 | Chai cup at dusk (close-up); a couple seen from behind on a balcony sofa; a reading corner with a lamp. |
| concept | 4:5 | A designer's concept board on a table: a printed balcony render, fabric swatches, a tile sample and a plant cutting. |

**Consistency:** generate the "before" first, then the "after" as an edit of it. Reject any pair where the railing, AC unit or view changes.
**Swap later:** when Founder 2 has real balcony photos (with permission), use them as "before"s and relabel those slides "After: AI visualisation".

## Generated so far (11 Dec 2026)
- **Website set (done):**
  - hero desktop 16:9 and mobile 9:16
  - 3 before/after pairs (evening, green, cafe), made by editing the "before" in place so the geometry matches
  - 6 style concepts
  - 3 moments (chai, couple, reading)
  - concept board
- **Cost and output:** 0 credits, about 17 of 20 daily Nano Banana 3 generations. Originals are 864×1152 (hero 1344×756).
- **Watermark:** a small Gemini sparkle sits at the bottom-right of every output. Don't crop it out to hide AI origin.
- **Rejected and regenerated:** the first chai shot (pots standing on the railing ledge, which breaks the RWA rule).
- **Not yet made:** ad-specific 4:5 and 9:16 cuts for angles A, B and C. Hold them until commercial use is confirmed.

## Ad angles (start with these three)

### A. "Same balcony, different evening" (before/after)
- **Format:** a 9:16 Reel or Story (6–8 s) wiping from before to after, plus a 4:5 static split.
- **Video:** a Veo frames-to-video clip from the before frame to the after frame, with a slow push-in.
- **Hooks:**
  - "Your balcony is the most unused room in your home."
  - "Same 6×12 ft. Completely different evenings."
  - "Drying stand → favourite spot."
- **Primary text:** "Personalised balcony design and installation for homes around Sector 44 and Golf Course Road. Free design consultation. AI-generated visualisation, not a completed project."
- **CTA button:** Learn more (to the site) or Send WhatsApp message (click-to-WhatsApp test cell).

### B. "Evening chai" (favourite place at home)
- **Format:** a 4:5 static plus a 9:16 Reel with steam rising from the cups, string lights flickering, dusk.
- **Hooks:**
  - "The best seat in your home isn't the sofa."
  - "Chai tastes better out here."
  - "Ten minutes, every evening. Yours."
- **Primary text:** "We design balconies you'll actually use: seating, greenery, lighting and flooring, all handled by one team. Free consultation for Gurugram Sectors 27–54. AI concept."

### C. "Designed for your balcony" (personalised concept)
- **Format:** a 4:5 carousel. Card 1 shows a phone photo of a plain balcony; cards 2–3 show concept options; card 4 is "Talk to our designer".
- **Hooks:**
  - "Send a photo. See what your balcony could be."
  - "Not a catalogue. A design for *your* balcony."
- **Primary text:** "Our designer creates a concept for your actual space before anything is bought. Free consultation. AI visualisations shown."

**Hold for round 2:** working couples and quality time, attainable design (an entry refresh), hassle-free (one team vs four vendors), and unused space.

## Test plan for ₹3–5k
- **Shape:** one campaign, 2 ad sets at most (site form plus call/WhatsApp vs click-to-WhatsApp), angles A and B, 3–4 pins of 1–1.5 km.
- **Read-out:** use CRM statuses (Qualified, Visit scheduled), not cost per lead.
- **UTMs:** `utm_source=facebook&utm_medium=paid&utm_campaign=<angle>&utm_content=<ad>`
