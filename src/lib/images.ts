/**
 * Every image on this site is licence-free interior and material photography
 * from Pexels. None of it depicts the Ceramic Studio showroom. It is used as
 * design reference for the surfaces and finishes the studio works with, and
 * the site says so wherever it could otherwise be mistaken for the real room.
 */
export type Photo = {
  readonly src: string;
  readonly alt: string;
  readonly credit: string;
  readonly source: string;
};

const p = (
  id: number,
  alt: string,
  credit: string,
  source: string,
): Photo => ({
  src: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`,
  alt,
  credit,
  source,
});

export const photos = {
  heroPrimary: p(
    33685861,
    "Wide modern interior with polished large-format marble flooring and warm wood wall panelling in soft daylight",
    "Essentia Media",
    "https://www.pexels.com/photo/modern-minimalist-interior-with-marble-and-wood-33685861/",
  ),
  heroHall: p(
    35215422,
    "Minimal hallway with veined marble floor, beige walls and a high ceiling under warm ambient light",
    "eran design",
    "https://www.pexels.com/photo/modern-elegant-interior-with-marble-accents-35215422/",
  ),
  heroStair: p(
    33685863,
    "Contemporary interior with marble-clad walls and an open wooden staircase in neutral daylight",
    "Essentia Media",
    "https://www.pexels.com/photo/elegant-modern-interior-with-marble-facade-33685863/",
  ),
  introHall: p(
    8146200,
    "Empty hallway with white walls, pale wood flooring and marble accents under recessed lighting",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/an-empty-hallway-8146200/",
  ),
  introDining: p(
    32756109,
    "Empty dining room with tables and chairs on a wooden floor, lit by warm wall sconces",
    "Luiz Silva",
    "https://www.pexels.com/photo/elegantly-lit-empty-dining-room-interior-32756109/",
  ),
  collectionFloor: p(
    15273824,
    "Overhead view of a polished marble tile floor laid in a geometric pattern in white, beige and grey",
    "Magda Ehlers",
    "https://www.pexels.com/photo/marble-tiles-on-floor-indoors-15273824/",
  ),
  collectionWall: p(
    37264178,
    "Backlit marble panel wall arranged in a geometric grid, warm light glowing through the stone",
    "Ariel Sebasthian",
    "https://www.pexels.com/photo/illuminated-marble-panel-wall-design-37264178/",
  ),
  collectionBath: p(
    6587893,
    "Contemporary bathroom with marble-clad walls and floor and a clean white bathtub",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/stylish-interior-of-bathroom-with-bathtub-6587893/",
  ),
  collectionNatural: p(
    10839468,
    "Sunlit natural stone colonnade with repeating arches receding into the distance",
    "Bilal Izaddin",
    "https://www.pexels.com/photo/brown-and-white-hallway-with-white-walls-10839468/",
  ),
  collectionLiving: p(
    6207822,
    "Spacious living room in white and beige with large sofas and a low table under natural light",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/luxury-living-room-with-modern-light-furniture-6207822/",
  ),
  collectionKitchen: p(
    7671236,
    "Minimal kitchen with a marbled stone wall, wooden dining table and ceramic tableware",
    "Ivan S",
    "https://www.pexels.com/photo/dining-set-furniture-in-the-kitchen-area-7671236/",
  ),
  materialMarble: p(
    6952650,
    "Macro close-up of a beige marble surface showing fine natural veining",
    "Eva Bronzini",
    "https://www.pexels.com/photo/close-up-shot-of-a-marble-6952650/",
  ),
  materialStone: p(
    12106848,
    "Extreme close-up of a beige natural stone surface with a granular, porous texture",
    "Engin Akyurt",
    "https://www.pexels.com/photo/marble-stone-floor-texture-12106848/",
  ),
  materialConcrete: p(
    7909441,
    "Macro close-up of a smooth neutral grey concrete surface with subtle mottled texture",
    "Arthur Campanholo",
    "https://www.pexels.com/photo/a-grey-concrete-surface-7909441/",
  ),
  materialTerrazzo: p(
    4977440,
    "Close-up of a polished terrazzo surface with white and grey stone chips set in a smooth matrix",
    "Karola G",
    "https://www.pexels.com/photo/close-up-of-marble-surface-4977440/",
  ),
  materialWood: p(
    36299688,
    "Macro close-up of natural wood grain showing flowing organic growth lines",
    "Jonathan Borba",
    "https://www.pexels.com/photo/natural-wood-texture-with-unique-grain-patterns-36299688/",
  ),
  materialPlaster: p(
    12998745,
    "Close-up of a beige plaster wall with an uneven, hand-troweled texture",
    "Sora NoAo",
    "https://www.pexels.com/photo/close-up-photo-of-a-beige-painted-concrete-wall-12998745/",
  ),
  roomLivingA: p(
    8092165,
    "Bright minimal living room with a beige sofa and a classic armchair in warm natural light",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/couch-in-apartment-interior-design-8092165/",
  ),
  roomLivingB: p(
    7045853,
    "Open-plan living area with a grey sofa, beige curtains and a wooden table",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/large-soft-bed-and-gray-sofa-in-spacious-contemporary-apartment-7045853/",
  ),
  roomBathA: p(
    8089171,
    "Minimal bathroom with a freestanding bathtub and glass shower against stone-toned walls",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/an-interior-of-a-bathroom-8089171/",
  ),
  roomBathB: p(
    6444240,
    "Bathroom with marble walls, a white bathtub, ceramic basin and a large mirror",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/modern-bathroom-with-white-bathtub-6444240/",
  ),
  roomKitchenA: p(
    8146322,
    "Empty kitchen with warm wooden cabinetry, a stone-topped counter and large windows",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/brown-and-white-counter-in-the-kitchen-8146322/",
  ),
  roomKitchenB: p(
    7836570,
    "Airy minimal kitchen with wood accents and pale cabinetry in natural daylight",
    "Stanislav Kondratiev",
    "https://www.pexels.com/photo/a-clean-kitchen-7836570/",
  ),
  roomBedroomA: p(
    36411723,
    "Bedroom in a neutral beige and taupe palette with a made bed and simple bedside furniture",
    "Elias Storm",
    "https://www.pexels.com/photo/elegant-bedroom-decor-with-neutral-tones-36411723/",
  ),
  roomBedroomB: p(
    6903157,
    "Modern bedroom with an unmade bed beside a curtained window in warm daylight",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/stylish-bedroom-with-unmade-bed-near-window-with-curtains-6903157/",
  ),
  roomOutdoorA: p(
    39009170,
    "Stone-paved outdoor terrace with a dry stone wall, loungers and planting",
    "Arlind D",
    "https://www.pexels.com/photo/luxurious-outdoor-patio-with-stone-wall-and-loungers-39009170/",
  ),
  roomOutdoorB: p(
    29702282,
    "Sunlit courtyard with rustic stone walls, stone paving and wooden seating",
    "Ahmet COTUR",
    "https://www.pexels.com/photo/charming-mediterranean-courtyard-with-rustic-architecture-29702282/",
  ),
  roomCommercialA: p(
    37532766,
    "Restaurant interior with terrazzo and wood flooring, upholstered seating and pendant lighting",
    "Misbaa eri",
    "https://www.pexels.com/photo/modern-chic-interior-of-upscale-restaurant-37532766/",
  ),
  roomCommercialB: p(
    8135504,
    "Hotel reception lounge with a brown sofa, marble coffee table and grey curtains",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/empty-old-fashioned-style-interior-with-brown-sofa-and-gray-curtains-8135504/",
  ),
  spaceLiving: p(
    7045703,
    "Living room with beige armchairs around a glass table and large windows in warm daylight",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/spacious-lounge-with-large-windows-and-cozy-armchairs-with-table-7045703/",
  ),
  spaceBath: p(
    7045352,
    "Bathroom with wood panelling and marble accents, a white basin and a white bathtub",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/an-interior-of-a-modern-bathroom-7045352/",
  ),
  spaceKitchen: p(
    7045356,
    "Kitchen counter with wooden cabinetry, black fittings and built-in appliances",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/an-interior-of-a-modern-kitchen-counter-7045356/",
  ),
  slabs: p(
    30112371,
    "Rows of large granite and marble slabs stood upright on racks in a stone facility",
    "Deane Bayas",
    "https://www.pexels.com/photo/collection-of-granite-and-marble-slabs-in-factory-30112371/",
  ),
  samples: p(
    4249585,
    "Flat lay of marble and natural stone tile samples in white, beige, brown and grey",
    "Edward Jenner",
    "https://www.pexels.com/photo/white-and-brown-wall-decor-4249585/",
  ),
  textureLight: p(
    4705833,
    "Light beige marble surface with soft natural veining",
    "Karola G",
    "https://www.pexels.com/photo/texture-of-light-marble-granite-tile-4705833/",
  ),
  texturePlaster: p(
    4709462,
    "Off-white plaster wall surface with fine granular texture and gentle beige undertones",
    "Karola G",
    "https://www.pexels.com/photo/close-up-of-a-white-wall-4709462/",
  ),
  social: p(
    6032416,
    "Contemporary home interior with a marble floor, warm wooden kitchen cabinetry and bright natural light",
    "Max Vakhtbovych",
    "https://www.pexels.com/photo/simple-interior-of-contemporary-multistory-apartment-6032416/",
  ),
} as const satisfies Record<string, Photo>;

export const allPhotos: readonly Photo[] = Object.values(photos);
