# Project context: balcony makeover business (Gurugram)

This is the single source of truth for future work in this folder. Update it whenever a decision changes.
Last aligned: 11 Dec 2026, after the founders' final alignment decisions (see "Final decisions" below). Next step: the founders finalise branding and send a separate implementation prompt. **No further extensive research or implementation until then.**

## Final decisions (11 Dec 2026)
These override anything below or in `research/` that conflicts.
1. **Scope:** balconies only, 3–5 km around Sector 44, Gurugram.
2. **Positioning:** lifestyle-led, attainable luxury, personalised interior design. **Don't assume affluent residents are price-insensitive.**
3. **Pricing:** flexible until Founder 2 validates vendor costs. **Keep an affordable entry-level transformation in the mix;** don't eliminate it prematurely.
4. **Sequence:** build a lean, high-converting landing page **before** launching ads. Development is not a barrier.
5. **Reference:** Good Theory stays the primary website reference. Claude has creative freedom to improve the design, copy, branding and conversion experience, while staying original.
6. **Channels:** direct calls and WhatsApp are **both prominent**. Don't commit to a single primary channel before testing.
7. **Visits:** free home visits after basic qualification.
8. **Personalised visualisations** are a differentiator to explore, done **manually at first** (no complex AI feature).
9. **No operational promises before validation:** no 24-hour visits, no one-day installation, no guarantees in copy or ads.
10. **Creative:** original, realistic AI-generated balcony concepts with appropriate disclosure.
11. **Tracking MVP:**
    - automatic CTA click events (call, WhatsApp, form)
    - CRM-based QualifiedLead events, via the Conversions API
    - Advanced call tracking and fuller downstream events come later.
12. **Budget:** ₹3–5k is an initial demand-validation budget, not proof of profitability.
13. **Operations:** Founder 2 owns installation partners and vendor costing.
14. **Learning:** real customer conversations will reshape positioning, pricing and acquisition. Expect to iterate.

## Who does what
- **Founder 1:** branding, marketing, ads, customer acquisition, technology.
- **Founder 2 (operations):** lives in Sector 44, Gurugram. Handles calls, design consultations, home visits, vendor coordination and fulfilment. Happy to take calls all day.
- **ChatGPT:** product, branding and marketing strategist.
- **Claude (this repo):** technical implementer, research agent, creative production. Expected to challenge assumptions.

## What we are building (decided)
- **A lifestyle-driven balcony transformation brand**, not a gardening or landscaping business.
- **Emotional outcome:** an ordinary balcony becomes someone's favourite space at home.
- **The positioning combines:**
  - aspirational personal spaces
  - professional, personalised design
  - hassle-free, end-to-end execution
  - attainable luxury
- **Sell the design outcome**, not a list of plants, furniture and flooring.
- **Supporting functional benefits, never the headline:** plants chosen to survive, drainage and no drips, pigeons, society and RWA rules, rental-friendly.
- **Audience hypothesis:** working couples, busy professionals and apartment homeowners who like good design but lack the time, skill or motivation to do it themselves.
- **Reference brand:** [Good Theory](https://www.thegoodtheory.com/). See `research/good-theory-teardown.md`.
  - Use its patterns as inspiration only. **Never copy its code, text, names, images or brand assets.**
  - It serves the same radius, so our page must look and read clearly different.

## Constraints
- **Service area at launch:** 3–5 km around Sector 44, Gurugram (see `research/sector44-service-area.md`).
  - Core: DLF Phase 4, Sectors 27–31, 41–43, 52–54, Sushant Lok 1, South City 1.
  - This is an ultra-affluent area (₹17–70k/sq ft) with many rented homes.
- **Pricing is not final.** Hypotheses:
  - Refresh ₹10–15k
  - Complete lifestyle ₹25–35k
  - Premium ₹50–75k
  - Founder 2 is validating vendor costs before we commit.
- **Launch:** landing page first, then a lean validation with **₹3,000–5,000** of ad spend inside the radius. Scale only on lead quality, conversations, bookings and real unit economics.
- **Success metric:** profitable customer acquisition, measured as cost per qualified lead and cost per booking, not cost per lead.
- **Free home visits** only after basic qualification.
- **Stack:** Next.js, TypeScript, PostgreSQL.

## Implementation status (11 Dec 2026)
- **Code lives in `web/`:** Next.js 16, Tailwind 4, Neon or PGlite. See `web/README.md`.
- **Built:**
  - landing page
  - enquiry form, WhatsApp and call CTAs (order set in `site.ctaOrder`)
  - admin CRM at `/admin`
  - Pixel and Conversions API with CRM-triggered events and an event log
- **Brand:** "Made by Us" (renamed from the temporary "Nook" on 12 Dec 2026). Domain: https://madebyuswithlove.com. Business phone and WhatsApp: +91 98187 13771 (`BUSINESS_PHONE` in `web/src/config/site.ts`). No public email yet.
- **Repo:** https://github.com/priyanshushrma01/madebyus. It is **public by the founders' choice (12 Dec 2026)**, including research and strategy notes. Never commit secrets, lead data or `.env` files. Hosting plan: Vercel + Neon.
- **Imagery:** 18 Google Flow concept images in `web/public/images` (WebP). Watermark-free versions are in `creative/flow-clean/`, generated from the 1K PNG originals in `creative/flow-originals/`.
- **CRO iteration (11 Dec 2026, founders' brief):**
  - **Hero:** the before/after slider now sits in the hero (Good Theory pattern).
  - **Sections merged:** personalised design and process are one section, moved up. Lifestyle and inspiration are one carousel. The designer section is gone.
  - **Length:** the mobile page is about 47% shorter.
  - **Copy:** speaks as "our team". Public service area is "Gurugram".
  - **Form:** name, phone, society/sector (now required) and an optional budget in bands <₹15k, 15–25k, 25–50k, 50k+, not sure.
  - **Tracking:** EnquiryOpen, EnquirySubmit and Lead, each with placement and design.
  - **Admin:** the 3–5 km radius is kept internally in `serviceArea` / `locationFit()` in `web/src/config/site.ts`, shown as an "In radius" badge.
- **Visual redesign (11 Dec 2026, founders' brief):**
  - **Palette:** "Evergreen & Terracotta", chosen from three explored directions (`creative/visual-directions/`). Forest green is the brand colour, terracotta the single action colour, with sage, ivory, sand and amber. Tokens are in `web/src/app/globals.css`.
  - **Primary CTA:** "Book a free home visit". Contextual CTAs (slider, gallery, process, budget) all open the same enquiry sheet, and its heading changes with the CTA.
  - **Hero:** headline, before/after slider and CTA fit the first mobile screen. The default pair is the evening lounge.
  - **Gallery:** eight lifestyle "moments" in one carousel.
  - **Motion:** a once-per-session brand entrance (about 1.1s, never blocks taps), word-by-word hero reveal, scroll reveals through one observer (`Motion.tsx`), a marquee, the slider hint sweep, sheet transitions and a success animation. All of it respects reduced motion.
- **Final refinements (12 Dec 2026):**
  - **Copy:** no "eligible homes" wording in marketing. The free home visit is promoted confidently; qualification happens on the call. No rental or rented-home offer or FAQ. The slider and gallery carry no "Illustrative design concept" labels; the footer disclosure remains.
  - **Slider:** rests at 30% before and 70% after. The hero image height is capped so the primary CTA stays in the first screen at 360×640.
  - **Budget section:** Refresh / Makeover / Signature picker, no prices. The choice flows into the form, WhatsApp, CAPI custom data and the CRM column `leads.scope`.
  - **Colours:** terracotta deepened to #ad5230 for AA contrast.
  - **Sticky bar:** hides while the sheet is open or a field has focus.
  - **Hero transformations:** v2 is briefed in `creative/hero-transformations-v2.md`.
- **Landing page finalised (12 Dec 2026, founders):** focus now moves to ad creatives, production readiness and customer acquisition. Avoid further page changes unless they fix a bug or data shows a problem.
  - **Evening lounge "after":** replaced with the golden-hour version, `after-evening-golden.webp` (1K original `creative/flow-originals/evening_v2_golden.png`). It is also used in the process story. The old `after-evening.webp` is kept but unused.
  - **Remaining hero concepts:** the café and reading-retreat concepts weren't generated because the Flow free quota ran out. The founders chose not to wait or upgrade.
  - **Hero slider frame:** adaptive. 4:3 on short phones (≤ about 700px tall); on tall phones it keeps up to 8:9; 4:5 on desktop. The primary CTA is above the fold from 360×640 upward (not at 320×568).
  - **Clipped sections** use `overflow-clip`, not `overflow-hidden`. Tapping a partly hidden design chip used to scroll the hero sideways.
  - **Budget cards:** the selected card fills forest green with an amber tick, and the others dim. The button reads "Get my {Level} estimate".
  - **Consent banner:** a compact bar flush to the bottom edge that never covers the hero CTA. The sticky bar lifts above it while it is open.
- **Meta ad creatives, round 1 (12 Dec 2026):** live site is https://madebyuswithlove.com.
  - **What exists:** six ready-to-test ads in `creative/ads/` (see its README for briefs, Meta copy and the test plan), plus `creative-testing-sheet.csv`.
  - **How they're built:** rendered by `creative/ads/_engine` (HTML pages, then headless Chrome, then ffmpeg) from the website concept images.
  - **Audio:** music and sound effects are synthesised by us and wholly owned.
  - **Voiceover:** none yet. A Hinglish VO script for ad 03 is ready to record; AI VO needs an account with commercial rights.
  - **Ads:** see Meta setup below (V2 01v2 and 03v2c live since 13 Dec).
- **Meta ad creatives V2 (12 Dec 2026):** `creative/ads/v2/` (see its README). V1 is kept.
  - **What changed:** real moving footage from Google Flow, faster cuts, larger text, sticker CTAs over live shots, and two Hinglish hooks for ad 03.
  - **Flow video:** Veo 3.1 Lite in Frames mode (image-to-video), 720p, 8s, 10 credits each; the free tier has 50 credits/day.
    - Clips are in `creative/ads/_footage/` (originals, 30fps frame sequences, ambience WAVs).
    - The browser pane doesn't save Flow downloads, so clips were fetched from Flow's signed download URL.
    - Uploading our own "before" photo requires a founder to accept Flow's image-rights prompt.
  - **Hinglish AI voiceover (12 Dec):**
    - **Kokoro-82M (local, Apache-2.0):** intelligible but a clearly non-native accent, so not ad-ready. A test cut is in `v2/03-…`.
    - **Indic Parler-TTS (13 Dec):** access accepted by a founder. Its "Rohit" voice is the clearest AI option by speech recognition. A founder chose it on 13 Dec. Ad 03 was retimed to the voice: **03v2c** is hook A (18 s, `?vo=rohit`) and **03v2d** is hook B (`?hook=b&vo=rohit`). Both are ready to test against the captions-only 03v2a/b.
    - **Default recommendation:** the founder records the VO.
  - **AI tags:** the founders asked (12 Dec) to remove "AI design concept" text from all ads. V2 has none. Claude flagged the ASCI/Meta disclosure risk and Flow watermark/commercial-terms questions; legal read still pending.
  - **Ads:** 01v2 and 03v2c went live on 13 Dec 2026 (see Meta setup).
- **Disclosure, a founders' decision that changes an earlier rule:**
  - "AI concept" badges and "AI" wording were removed from the site.
  - The Gemini sparkle watermark was removed from the site images.
  - What remains: the footer disclosure only ("digitally created design concepts, not photographs of completed projects"). The gallery line was removed on 12 Dec.
  - **Claude flagged:** ASCI's AI-ad guidance may still require explicit AI disclosure in ads. Get a legal read before running paid ads with these images, and keep "AI concept" labels in Meta ads until then.
  - Never present any concept as a completed project.
- **Before/after pairs:** may be fully AI-generated if the pair is disclosed as an illustrative concept (see the disclosure note above). A real "before" photo is preferred once one exists.
- **V3 ad creatives: parked as drafts (13 Dec 2026).** `creative/ads/v3/` has two music-led cuts of the relatable Hinglish reel (03v3a/b). Paused pending a Gemini TTS female voice and Flow credits (Google AI Plus upgrade); the before/after, chai and working-couples V3 ads aren't made yet.
- **Meta setup (13 Dec 2026):**
  - **Business portfolio:** "Made by Us", ID 1948395819191659 (the old empty Remmedi portfolio, renamed; the portfolio limit was reached).
  - **Facebook Page:** "Made by Us", ID 61597188465176. Profile picture is the Instagram logo (`creative/instagram/out/logo-a.png`) and the cover is `facebook-cover.png` (both set 14 Dec). Instagram: @madebyus.balcony (see below).
  - **Ad account:** "Made by Us - Ads", ID 1483389856502311, INR, Asia/Kolkata. **No payment method** on purpose.
  - **Pixel / dataset:** "Made by Us - Website", ID 2077078923004643. Meta's own automatic CAPI is off, so only our server sends CAPI events.
  - **Vercel production env:** `NEXT_PUBLIC_META_PIXEL_ID` and `META_CAPI_TOKEN` are set. Tokens come from Events Manager → Settings → Generate access token; copying inside the browser pane doesn't reach the Mac clipboard. A CAPI token can't read the Pixel, so test it by sending events, not with a Graph GET.
  - **Verified 13 Dec:** PageView, WhatsAppClick, CallClick, EnquiryOpen, EnquirySubmit and Lead arrive from browser and server with the same event IDs, and Meta deduplicates them. A repeat enquiry from a phone already in the CRM sends no Lead (by design). `META_TEST_EVENT_CODE` is removed, so events are live.
  - **Test leads to delete in `/admin`:** "TEST Claude deploy check" (+91 90000 00001) and "CAPI Test" (+91 90000 00002).
  - **Domain:** madebyuswithlove.com verified in the portfolio (13 Dec) via the `facebook-domain-verification` meta tag in `web/src/app/layout.tsx`. Keep that tag.
  - **Campaign PUBLISHED 13 Dec 2026** (founder approved; both ads "Processing" in Meta review at publish time): "MBU | Leads | Test 1 | Sector 44 5km | V2 video" (ID 52567977094543), Leads objective, Advantage+ leads campaign, campaign budget **₹200/day** (founder's choice, 13 Dec: the account holds about ₹1,000 of funds; Meta may spend up to ₹350 on a day, at most ₹1,400 a week).
    - **Ad set** 52567977094743 "Sector 44 5km | 25-55 | Advantage+ | Website Lead": conversion location Website, Pixel event Lead, one 5 km pin on "Sector-44, Gurgaon", minimum age 25 (suggested 25–55), Advantage+ audience, Advantage+ placements.
    - **Ad 1** 52567977094943 "01v2 | Before-after reveal | 9x16 14s": V2 video uploaded, README copy, headline "Book a free home visit", description "Balcony makeovers in Gurugram. Visuals are design concepts.", CTA Book now. Page Made by Us, URL https://madebyuswithlove.com/ with `utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`. Meta AI media, Advantage+ creative enhancements and "Add video effects" off.
    - **Ad 2** 52567980415743 "03v2c | Hinglish VO Rohit | 9x16 18s": the Rohit voiceover cut `MBU_03v2c_wasted-space-hinglish_VO-rohit_9x16_18s.mp4` (founder's choice, 13 Dec, over the captions-only 03v2a), original crops, the 03 Hinglish copy ("WFH break" → "shaam ke sukoon"), headline "Free home visit · Gurugram", same description, URL and UTMs, CTA Book now. Meta AI media, creative enhancements and video effects off.
    - **Ad 05** 52568358237743 "05 | Before-after Let's fix this | 9x16 12s" (published 15 Dec 2026, founder approved): the founder's Insta reel (real-looking "before", "Let's fix this..." → "Now THIS is a balcony"), with the 1.2 s blank white tail cut. A duplicate of Ad 1, so same copy, headline, description, URL/UTMs, CTA, identity and defaults. File: `creative/ads/founder/MBU_05_…mp4`.
    - **Ad 06** 52568358237543 "06 | Favourite place to do nothing | 9x16 18s": **left as a draft** (founder's choice). It shows planters on the railing (breaks the RWA product rule), ends with "Link in bio ↑" (wrong for a paid ad), carries the Gemini ✦ watermark, and still has Ad 1's "Same balcony…" copy. Re-cut before publishing. File: `creative/ads/founder/MBU_06_…mp4` (compressed from 28 MB).
    - With 05 live there are 3 active ads on ₹200/day; consider pausing 01v2 (lowest delivery) if spend spreads too thin.
    - Still on by default in both ads (presentation only, footage untouched): Relevant comments, Reveal details over time, Show spotlights.
    - Only 2 ads, because ₹200/day split 4 ways is too thin to learn from. The founder uploaded the V1 01 video by mistake once; it sits unused in the media library.
    - **AI disclosure:** the founder chose to publish **without** Meta's "made or edited with AI" box (13 Dec), against Claude's recommendation; the description line "Visuals are design concepts." is the only disclosure. Legal read still pending.
    - **Instagram:** @madebyus.balcony created 13 Dec 2026 (@madebyuswithlove was taken), Business account, category Interior Design Studio, bio and business phone set. Kit (logo, 9 posts, captions) in `creative/instagram/`. Website link must be added from the mobile app. Added to the portfolio (IG ID 17841479760793020), connected to the ad account, and set as the Instagram identity on both ads (republished 13 Dec). Profile photo, website link and first posts uploaded by the founder (14 Dec); later posts are 3:4.
    - Meta defaulted the ad set to WhatsApp messaging on **+91 70424 11732**, which is not the business number; it was switched to Website. Watch for that default on new ad sets.
    - **Tracking fix (14 Dec 2026):** the first day of ads (about ₹23, 9 link clicks) sent Meta **no events**. `consentMode: "banner"` blocked the Pixel and CAPI until a visitor tapped Accept, and ad visitors never did, so the Lead-optimised ad set was learning blind. On the founder's decision, switched to `consentMode: "notice"`: tracking is on by default and "No thanks" opts out. Deployed and verified (browser PageView plus the server copy, with `_fbc`/`_fbp` set). DPDP opt-out vs opt-in belongs in the pending legal read. Treat ad data before 14 Dec as unusable.
    - **After publishing:** watch Meta review, then judge on cost per qualified lead and bookings (not CPL) after about 5 days / ₹1,000. Still to do: rotate the CAPI token (exposed in chat), delete the two test leads in `/admin`.
  - **Deploys:** production was deployed from the local folder with `vercel --prod`; `.vercelignore` keeps `creative/` and `research/` (about 700 MB) out of the upload.

## Planned build (original plan)
1. Mobile-first, high-converting landing page with strong imagery, emotional copy and minimal friction.
2. Lightweight mobile lead-management dashboard: leads, call notes, qualification, visits, quotes, sales.
3. Meta Pixel and Conversions API, **kept lightweight for the MVP:**
   - automatic CTA click events (call_click, whatsapp_click, form submit)
   - a QualifiedLead event sent through the Conversions API when a lead's CRM status changes
   - deduplication via `event_id`
   - consent
   - a simple event delivery log
   - basic attribution (UTMs, fbc/fbp)
   - **Later:** VisitCompleted, QuoteSent, Purchase, call tracking (connected calls vs clicks), ctwa_clid.
4. Ad creatives in Google Flow: original, realistic AI concepts and before/after visualisations with disclosure.
5. Conversion journeys: direct call and WhatsApp are both prominent, plus a short callback form, a free design consultation, and photo submission for a manually made personalised concept. **No single primary CTA until testing.**

## Rules for all work
- **AI imagery:** on the site, the footer disclosure only. In ads, the founders removed "AI concept" labels (12 Dec 2026). Get a legal read on ASCI/Meta disclosure before spending, and consider Meta's own AI-disclosure toggle. Never present one as a completed customer project. ASCI's AI ad guidelines took effect around late Dec 2026, and a disclaimer doesn't cure a misleading ad.
  - A "before" must be a real balcony photo we have the right to use; the "after" is the labelled concept.
  - Concepts must respect real Gurugram balcony constraints: grills or railings, AC unit, 4–8 ft depth, facing towers.
- **Claims:** no AQI, air-purification or health claims. No promises of visit speed, install duration or guarantees until Founder 2 has validated them operationally.
- **Product constraint:** no planters on or hanging outside balcony edges (May 2025 RWA advisory). No drilling, no enclosures, no grills unless the RWA has approved in writing.
- **Spending:** don't spend money, buy domains, launch ads, sign in to accounts or use paid generation credits without explicit founder approval.
- **Evidence:** tag research as [V] verified on the source page, [S] search snippet or listing, or [E] estimate.

## Research files
- `research/phase1-research-and-strategy.md`: competitors, customers, unit economics, funnels, creative, Flow workflow. Some conclusions are superseded by `research/phase1.5-alignment.md`.
- `research/phase1.5-alignment.md`: what changed after the founders' direction, open disagreements and decisions still pending.
- `research/good-theory-teardown.md`: the reference-brand teardown.
- `research/sector44-service-area.md`: societies, demographics, Meta geo-targeting, RWA constraints.
- `research/unit_economics_model.py`: package cost and margin model with estimated inputs. Replace them with vendor quotes.
- Shareable Claude doc of Phase 1: https://claude.ai/artifact/7qoRbj2n2b2m7vLfz7CZed

## Known blockers
- **Google Flow** needs a founder to sign in to Google in the browser pane. India outputs carry a visible watermark except on Ultra 20×. Commercial terms are unconfirmed.
- **Claude in Chrome** extension kept rejecting its own tabs. The built-in browser works.
- **Reddit and Instagram** can't be read by Claude's tools. Customer-voice research there is manual.
