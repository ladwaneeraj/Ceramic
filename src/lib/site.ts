import { photos, type Photo } from "./images";

/* ------------------------------------------------------------------ *
 * Business facts.
 * Everything here was read off the public Google Business listing on
 * 23 August 2026, or supplied directly by the studio. Nothing is
 * invented. If a fact is not in this file, it does not appear on the
 * site.
 * ------------------------------------------------------------------ */

export const PHONE_E164 = "+919110809047";
export const PHONE_DISPLAY = "+91 91108 09047";
export const WHATSAPP_NUMBER = "919110809047";

export const LAT = 14.4716059;
export const LNG = 75.8984969;

export const site = {
  name: "Ceramic Studio",
  city: "Davanagere",
  state: "Karnataka",
  category: "Tile store",
  /** Update this if the site is published on a custom domain. */
  url: "https://ladwaneeraj.github.io/Ceramic",
  address: {
    line1: "163/1, Ekaa Towers",
    line2: "Near State Highway 76, opposite Sai International Hotel",
    locality: "Ellamma Nagar, Vinobha Nagar",
    city: "Davanagere",
    state: "Karnataka",
    postalCode: "577006",
    country: "IN",
  },
  plusCode: "FVCX+J9 Davangere, Karnataka",
  phone: { e164: PHONE_E164, display: PHONE_DISPLAY },
  google: {
    /** Canonical listing link, resolved from the listing's CID. */
    listing: "https://maps.google.com/?cid=2943190723894360750",
    directions: `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}`,
    embed: `https://www.google.com/maps?q=${LAT},${LNG}&z=17&hl=en&output=embed`,
    rating: 5.0,
    reviewCount: 6,
  },
  /**
   * Social profiles found in public search results and titled
   * "Ceramic Studio | Davangere". Confirm ownership before launch;
   * delete an entry to remove it from the footer.
   */
  social: {
    instagram: "https://www.instagram.com/ceramicstudiodvg/",
    facebook: "https://www.facebook.com/people/Ceramic-Studio/61553678405530/",
  },
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello Ceramic Studio. I saw your website and I would like to ask about tiles and surfaces for my space.",
  )}`,
} as const;

/** Straight off the Google listing. Sunday is closed. */
export const hours = [
  { day: "Monday", opens: "10:30", closes: "19:30", label: "10:30 am to 7:30 pm" },
  { day: "Tuesday", opens: "10:30", closes: "19:30", label: "10:30 am to 7:30 pm" },
  { day: "Wednesday", opens: "10:30", closes: "19:30", label: "10:30 am to 7:30 pm" },
  { day: "Thursday", opens: "10:30", closes: "19:30", label: "10:30 am to 7:30 pm" },
  { day: "Friday", opens: "10:00", closes: "19:30", label: "10:00 am to 7:30 pm" },
  { day: "Saturday", opens: "10:30", closes: "19:30", label: "10:30 am to 7:30 pm" },
  { day: "Sunday", opens: null, closes: null, label: "Closed" },
] as const;

/**
 * Real Google reviews, transcribed verbatim on 23 August 2026.
 * Three of the six reviews carry written text. The other three are
 * ratings only, so they are counted but not quoted.
 */
export const reviews = [
  {
    name: "Neeraj Ladwa",
    meta: "Local Guide",
    when: "2 years ago",
    rating: 5,
    text: "Showroom is really amazing they have a lot of variety and gave us a really good discount",
  },
  {
    name: "Suchit Rathod",
    meta: "Local Guide",
    when: "3 months ago",
    rating: 5,
    text: "Good collection",
  },
  {
    name: "Sukesh Mk",
    meta: "Google reviewer",
    when: "4 months ago",
    rating: 5,
    text: "Great Service",
  },
] as const;

/* ------------------------------------------------------------------ *
 * Content
 * ------------------------------------------------------------------ */

export type Collection = {
  slug: string;
  label: string;
  title: string;
  tagline: string;
  intro: string;
  body: string[];
  considerations: string[];
  photo: Photo;
  gallery: Photo[];
};

export const collections: Collection[] = [
  {
    slug: "floor",
    label: "Floor",
    title: "Floor tiles and surfaces",
    tagline: "The plane you live on.",
    intro:
      "Floors set the temperature of a room before anything else is in it. Format, finish and joint width matter more here than pattern does.",
    body: [
      "A floor is the largest single surface in most rooms, so it decides how big the space reads and how the light behaves once it lands. Large formats quieten a room by removing joint lines. Smaller formats bring rhythm back.",
      "Finish is the part people underestimate. The same tile in matt and in gloss belongs in two different houses. Come in and stand on both before you choose.",
    ],
    considerations: [
      "Room size and how much daylight reaches the floor",
      "Matt, satin or polished finish",
      "Joint width and grout tone",
      "Traffic, and whether the room opens to outside",
    ],
    photo: photos.collectionFloor,
    gallery: [photos.roomLivingA, photos.spaceLiving, photos.roomCommercialA],
  },
  {
    slug: "wall",
    label: "Wall",
    title: "Statement walls and textures",
    tagline: "One surface, doing the work of a room.",
    intro:
      "A wall is where a space is allowed to be expressive. Texture, relief and light hold attention in a way flat colour cannot.",
    body: [
      "Most rooms need one surface that carries the character and several that stay quiet. A single treated wall behind a bed, a console or a basin will change a room more than a full scheme.",
      "Texture reads differently at different times of day. Raking light across a ribbed or relief surface is the whole point, so look at samples near a window, not under a shop light.",
    ],
    considerations: [
      "Where the daylight falls, and from which side",
      "Relief depth against how close people stand",
      "How the surface turns a corner",
      "Continuity with the adjoining floor",
    ],
    photo: photos.collectionWall,
    gallery: [photos.materialPlaster, photos.roomBedroomA, photos.collectionNatural],
  },
  {
    slug: "bath",
    label: "Bath",
    title: "Bathroom surfaces and fittings",
    tagline: "Small rooms, decided by detail.",
    intro:
      "Bathrooms are the most demanding rooms to get right. Every joint is visible, every fitting sits against a surface, and the whole thing has to survive water.",
    body: [
      "The trick in a small bathroom is fewer decisions, held consistently. One family of stone across floor and wall, with the fittings chosen to sit calmly against it, will always read larger than a room that changes material three times.",
      "Bring your fittings shortlist when you visit. Surfaces and sanitaryware are chosen together, or one of them ends up compromised.",
    ],
    considerations: [
      "Wet zone and dry zone treatment",
      "Slip resistance underfoot",
      "How the surface meets the sanitaryware",
      "Niche, ledge and threshold details",
    ],
    photo: photos.collectionBath,
    gallery: [photos.roomBathA, photos.roomBathB, photos.spaceBath],
  },
  {
    slug: "natural",
    label: "Natural",
    title: "Stone-inspired and natural textures",
    tagline: "Character that was not designed by anybody.",
    intro:
      "Travertine, limestone, marble and the porcelains that interpret them. Surfaces with variation built in, so no two square metres look identical.",
    body: [
      "Natural and natural-look surfaces age well because the eye reads variation as depth rather than as a repeat. That is also the risk. Variation needs enough area to make sense, so these work best where a run is long and uninterrupted.",
      "Ask to see a run of several pieces laid together rather than a single sample. Character only shows up at scale.",
    ],
    considerations: [
      "Degree of variation across pieces",
      "Warm or cool undertone against your light",
      "How the surface will be laid out and matched",
      "Sealing and day to day upkeep",
    ],
    photo: photos.collectionNatural,
    gallery: [photos.materialStone, photos.materialMarble, photos.roomOutdoorB],
  },
  {
    slug: "living",
    label: "Living",
    title: "Tiles for living rooms and common spaces",
    tagline: "The rooms people actually sit in.",
    intro:
      "Living rooms carry furniture, rugs, art and daily traffic. The surface underneath has to hold all of it together without competing.",
    body: [
      "A common room usually wants a calm floor and one surface with character, not the reverse. Choose the floor for the furniture you already own, or intend to.",
      "Continuity between a living room and the spaces that open off it matters more than the individual choice. A single floor carried through will always feel more generous than three good floors meeting at three thresholds.",
    ],
    considerations: [
      "Tone against your existing furniture and wood",
      "Continuity into adjoining rooms",
      "How the surface reads with a rug over it",
      "Traffic and cleaning reality",
    ],
    photo: photos.collectionLiving,
    gallery: [photos.roomLivingB, photos.roomCommercialB, photos.spaceLiving],
  },
  {
    slug: "kitchen",
    label: "Kitchen",
    title: "Backsplashes and kitchen surfaces",
    tagline: "Where surfaces have to work for a living.",
    intro:
      "Kitchens are the one room where practical and beautiful are the same decision. Backsplash, floor and counter have to agree with each other and with heat, oil and water.",
    body: [
      "Backsplashes are read from close range, so texture and joint quality show. Floors here are read from standing height and take the most abuse in the house.",
      "Match the backsplash to the cabinetry first and the floor second. Cabinetry occupies more of the visual field than either surface does.",
    ],
    considerations: [
      "Cleanability behind the hob",
      "Joint count and grout tone",
      "Relationship to counter material",
      "Underfoot comfort over long periods",
    ],
    photo: photos.collectionKitchen,
    gallery: [photos.roomKitchenA, photos.roomKitchenB, photos.spaceKitchen],
  },
];

export type Material = {
  key: string;
  name: string;
  line: string;
  style: string;
  idealFor: string[];
  photo: Photo;
};

export const materials: Material[] = [
  {
    key: "marble",
    name: "Marble",
    line: "Quiet luxury with timeless character.",
    style: "Veined, reflective, formal",
    idealFor: ["Living rooms", "Bathrooms", "Feature walls"],
    photo: photos.materialMarble,
  },
  {
    key: "stone",
    name: "Stone",
    line: "Warm, grounded, honest about its origins.",
    style: "Matt, tactile, forgiving",
    idealFor: ["Entrances", "Courtyards", "Open-plan floors"],
    photo: photos.materialStone,
  },
  {
    key: "concrete",
    name: "Concrete",
    line: "Neutral ground for everything placed on it.",
    style: "Even, industrial, understated",
    idealFor: ["Modern interiors", "Commercial spaces", "Large floors"],
    photo: photos.materialConcrete,
  },
  {
    key: "terrazzo",
    name: "Terrazzo",
    line: "Pattern that lives in the material, not on it.",
    style: "Speckled, playful, hard-wearing",
    idealFor: ["Kitchens", "Bathrooms", "Hospitality interiors"],
    photo: photos.materialTerrazzo,
  },
  {
    key: "wood",
    name: "Wood",
    line: "The warmth of timber, built to take water.",
    style: "Linear, warm, directional",
    idealFor: ["Bedrooms", "Living rooms", "Bathrooms"],
    photo: photos.materialWood,
  },
  {
    key: "textured",
    name: "Textured",
    line: "Surfaces that change as the light moves.",
    style: "Relief, matt, sculptural",
    idealFor: ["Feature walls", "Facades", "Reception areas"],
    photo: photos.materialPlaster,
  },
];

export type Room = {
  key: string;
  name: string;
  note: string;
  photos: Photo[];
};

export const rooms: Room[] = [
  {
    key: "living",
    name: "Living Room",
    note: "Calm floors, one surface with character, continuity into what opens off it.",
    photos: [photos.roomLivingA, photos.roomLivingB, photos.spaceLiving],
  },
  {
    key: "bathroom",
    name: "Bathroom",
    note: "Fewer materials held consistently, with fittings chosen against the surface.",
    photos: [photos.roomBathA, photos.roomBathB, photos.spaceBath],
  },
  {
    key: "kitchen",
    name: "Kitchen",
    note: "Read from close range. Texture, joint quality and cleanability all show.",
    photos: [photos.roomKitchenA, photos.roomKitchenB, photos.spaceKitchen],
  },
  {
    key: "bedroom",
    name: "Bedroom",
    note: "Warmth underfoot and a single wall allowed to carry the room.",
    photos: [photos.roomBedroomA, photos.roomBedroomB, photos.materialWood],
  },
  {
    key: "outdoor",
    name: "Outdoor",
    note: "Grip, thermal comfort and a surface that ages in the sun without complaint.",
    photos: [photos.roomOutdoorA, photos.roomOutdoorB, photos.materialStone],
  },
  {
    key: "commercial",
    name: "Commercial",
    note: "Traffic, maintenance and first impressions, decided at the same time.",
    photos: [photos.roomCommercialA, photos.roomCommercialB, photos.collectionNatural],
  },
];

export const pillars = [
  {
    n: "01",
    title: "Curated Selection",
    body: "A working range rather than an endless one. What is on the floor is there because it holds up next to the rest of it.",
  },
  {
    n: "02",
    title: "Design Perspective",
    body: "Surfaces are chosen for a room, not from a page. We start with the space you are describing and work back to the material.",
  },
  {
    n: "03",
    title: "Material Guidance",
    body: "Finish, format, joint width, upkeep. The details that decide whether a good choice stays good three years in.",
  },
  {
    n: "04",
    title: "A Better Way to Choose",
    body: "Bring a plan, a photograph or nothing at all. Look at full pieces in real light and take samples home before you commit.",
  },
] as const;

export const nav = [
  { href: "/collections/", label: "Collections" },
  { href: "/inspiration/", label: "Inspiration" },
  { href: "/about/", label: "About" },
  { href: "/visit/", label: "Visit Studio" },
] as const;

export const fullAddressLine = `${site.address.line1}, ${site.address.line2}, ${site.address.locality}, ${site.address.city}, ${site.address.state} ${site.address.postalCode}`;
