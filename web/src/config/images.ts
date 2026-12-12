/**
 * All site imagery in one place. Files live in /public/images.
 * While `src` is null a styled placeholder renders instead.
 *
 * `kind` is internal provenance, kept so the team always knows what is a real photo:
 *  - "concept": a digitally created design concept (Google Flow). Never presented as a completed project.
 *  - "photo": a real photo we have the rights to (e.g. a real "before" or a completed project).
 * Galleries that show concepts carry one design-concept disclosure (see page.tsx), not a badge per image.
 */

export type ImageKind = "concept" | "photo";

export type SiteImage = {
  src: string | null;
  alt: string;
  kind: ImageKind;
  /** Placeholder tint while no image exists. */
  tone?: "dusk" | "leaf" | "sand" | "stone";
};

export type Transformation = {
  id: string;
  label: string;
  caption: string;
  before: SiteImage;
  after: SiteImage;
};

/** Hero before/after pairs. The first is the default, so lead with the most striking transformation. */
export const transformations: Transformation[] = [
  {
    id: "evening",
    label: "Evening lounge",
    caption: "Deck tiles, a low sofa, warm lanterns and lush planters kept inside the railing.",
    before: {
      src: "/images/before-evening.webp",
      alt: "Before: an unused balcony with bare tiles, a drying stand and an AC unit",
      kind: "concept",
      tone: "stone",
    },
    after: {
      src: "/images/after-evening-golden.webp",
      alt: "After: the same balcony as a golden-hour lounge with a sofa, round rug, lanterns and palms",
      kind: "concept",
      tone: "dusk",
    },
  },
  {
    id: "green",
    label: "Green retreat",
    caption: "Plants chosen for the balcony's light, a lounge chair, deck tiles and a soft rug.",
    before: {
      src: "/images/before-green.webp",
      alt: "Before: a narrow, cluttered balcony with dying plants and bare tiles",
      kind: "concept",
      tone: "stone",
    },
    after: {
      src: "/images/after-green.webp",
      alt: "After: the same balcony as a green retreat with a lounge chair and potted plants",
      kind: "concept",
      tone: "leaf",
    },
  },
  {
    id: "cafe",
    label: "Coffee for two",
    caption: "A bistro set, a planted corner, a storage bench and warm evening light.",
    before: {
      src: "/images/before-cafe.webp",
      alt: "Before: a small, bare high-rise balcony with an AC unit facing another tower",
      kind: "concept",
      tone: "stone",
    },
    after: {
      src: "/images/after-cafe.webp",
      alt: "After: the same balcony as a coffee corner for two",
      kind: "concept",
      tone: "sand",
    },
  },
];

export type StyleConcept = {
  id: string;
  /** The design name carried into the enquiry and WhatsApp message. */
  name: string;
  /** The everyday moment it is designed for: we sell the feeling, not the products. */
  moment: string;
  line: string;
  image: SiteImage;
};

/** Lifestyle gallery: one carousel of moments, each a design the visitor can ask for. */
export const styles: StyleConcept[] = [
  {
    id: "chai-corner",
    name: "Chai corner",
    moment: "Chai, unhurried.",
    line: "A cushioned seat, a small table and plants around you.",
    image: { src: "/images/moment-chai.webp", alt: "A cup of chai on a round side table beside a cushioned chair on a planted balcony", kind: "concept", tone: "dusk" },
  },
  {
    id: "evening-lounge",
    name: "Evening lounge",
    moment: "Unwind after work.",
    line: "Low seating and warm light for the hours that are yours.",
    image: { src: "/images/style-evening-lounge.webp", alt: "Evening lounge balcony with low sofa, cushions and lanterns", kind: "concept", tone: "dusk" },
  },
  {
    id: "sunset-sofa",
    name: "Sunset sofa",
    moment: "Time together, every evening.",
    line: "A sofa for two, facing the view.",
    image: { src: "/images/moment-couple.webp", alt: "A couple relaxing together on a balcony sofa at sunset", kind: "concept", tone: "dusk" },
  },
  {
    id: "reading-nook",
    name: "Reading nook",
    moment: "A corner that's all yours.",
    line: "A cane chair, a throw and morning light.",
    image: { src: "/images/moment-reading.webp", alt: "Sunlit balcony reading corner with a cane chair, side table and plants", kind: "concept", tone: "leaf" },
  },
  {
    id: "family-hangout",
    name: "Family hangout",
    moment: "Friends over? Cushions out.",
    line: "Floor seating, a swing chair and room for everyone.",
    image: { src: "/images/style-family-hangout.webp", alt: "Family hangout balcony with floor cushions and a swing chair", kind: "concept", tone: "leaf" },
  },
  {
    id: "dinner-for-two",
    name: "Dinner for two",
    moment: "Dinner, under the city lights.",
    line: "A bistro table and soft lighting for slow evenings.",
    image: { src: "/images/style-dinner-for-two.webp", alt: "Balcony set for dinner for two with candles and city lights", kind: "concept", tone: "dusk" },
  },
  {
    id: "green-retreat",
    name: "Green retreat",
    moment: "Your own green escape.",
    line: "Layered greenery around one very comfortable chair.",
    image: { src: "/images/style-green-retreat.webp", alt: "Green retreat balcony with lush plants and a white lounge chair", kind: "concept", tone: "leaf" },
  },
  {
    id: "compact-calm",
    name: "Compact calm",
    moment: "Small balcony, big calm.",
    line: "Light, foldable pieces that make a narrow balcony feel bigger.",
    image: { src: "/images/style-compact-calm.webp", alt: "Narrow balcony with a folding chair and minimal planters", kind: "concept", tone: "stone" },
  },
];

export const conceptImage: SiteImage = {
  src: "/images/concept-board.webp",
  alt: "A personalised balcony design board with layout sketch, material samples and a design render",
  kind: "concept",
  tone: "sand",
};

/** "Today" image for the process story (the plain balcony). */
export const todayImage: SiteImage = {
  src: "/images/before-evening.webp",
  alt: "An ordinary, unused apartment balcony with bare tiles",
  kind: "concept",
  tone: "stone",
};

/** "Your balcony" image for the process story. */
export const finishedImage: SiteImage = {
  src: "/images/after-evening-golden.webp",
  alt: "The same balcony as a warm evening lounge",
  kind: "concept",
  tone: "dusk",
};

export const includedImage: SiteImage = {
  src: "/images/moment-reading.webp",
  alt: "Sunlit balcony reading corner with a cane chair, side table and plants",
  kind: "concept",
  tone: "leaf",
};

/** Previews for the makeover levels in the budget section, from lightest to fullest. */
export const scopeImages: Record<string, SiteImage> = {
  refresh: {
    src: "/images/style-compact-calm.webp",
    alt: "A refreshed balcony with a folding chair, a few planters and a rug",
    kind: "concept",
    tone: "stone",
  },
  makeover: {
    src: "/images/after-green.webp",
    alt: "A balcony makeover with deck tiles, a lounge chair and layered plants",
    kind: "concept",
    tone: "leaf",
  },
  signature: {
    src: "/images/style-evening-lounge.webp",
    alt: "A fully styled signature balcony lounge with custom seating and warm lighting",
    kind: "concept",
    tone: "dusk",
  },
};
