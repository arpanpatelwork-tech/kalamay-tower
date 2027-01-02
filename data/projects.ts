/**
 * All portfolio content. The names of the two homes are working names: Hindola is a
 * swing, Chandani is moonlight, Niwas is a home. Change `name` and `slug`, add `location` or `year`, and the site follows.
 * Image ids map to source/renders/<project>/<shot>.
 */
export type Category = "Residential" | "Workplace" | "Furniture";

export type Shot = { id: string; alt: string };
export type Chapter = { id: string; title: string; text?: string; shots: Shot[] };

export type Project = {
  slug: string;
  name: string;
  category: Category;
  kind: string;
  location?: string;
  year?: string;
  headline: string;
  intro: string;
  cover: string;
  /** Colour of the sky around the tower, and of the project page. */
  sky: string;
  /** Colours sampled from the renders, left to right. */
  palette: string[];
  chapters: Chapter[];
  /** Furniture only: views of the same object, in turning order. */
  views?: { id: string; label: string; alt: string }[];
};

const shots = (project: string, list: [string, string][]): Shot[] =>
  list.map(([n, alt]) => ({ id: `${project}/${n}`, alt }));

const r1 = (...l: [string, string][]) => shots("residence-01", l);
const r2 = (...l: [string, string][]) => shots("residence-02", l);
const of = (...l: [string, string][]) => shots("office-shiv-plaza", l);

export const projects: Project[] = [
  {
    slug: "hindola-niwas",
    name: "Hindola Niwas",
    category: "Residential",
    kind: "Residential interior",
    headline: "A house arranged around a swing.",
    intro:
      "A timber swing hangs on brass chains between the living room and the dining table. It belongs to both, and everything else in the house takes its bearings from there.",
    cover: "residence-01/06",
    sky: "#c9492d",
    palette: ["#4a2f20", "#5d83a6", "#a24a3a", "#d9930f", "#8fa68c", "#23254f", "#d8ccb4"],
    chapters: [
      {
        id: "entrance",
        title: "Entrance",
        text: "Dark stone, a brass relief and two vertical lights. The console below repeats the arch that returns all through the house.",
        shots: r1(
          ["02", "Entrance console with a brass Buddha and lotus relief on dark stone"],
          ["01", "Fluted timber door beside the entrance console"],
        ),
      },
      {
        id: "living",
        title: "Living",
        text: "Blue seating and terracotta armchairs under a stepped timber cornice. One tall marigold panel carries the strongest colour in the room.",
        shots: r1(
          ["09", "Living room with terracotta armchairs, the swing and the dining room beyond"],
          ["05", "Blue sofas, a low stone table and the swing in the foreground"],
          ["08", "Arched stone niche with brass shelving beside the television wall"],
          ["06", "The swing seen head-on with the seating group behind"],
          ["04", "Living room looking across to the dining table"],
          ["07", "Marigold panel with a sculpted figure between artwork and armchairs"],
        ),
      },
      {
        id: "dining",
        title: "Dining",
        text: "Nine plates on the wall, and nine openings cut into the ceiling above the table.",
        shots: r1(
          ["10", "Dining table on axis with a wall of nine plates and a perforated ceiling"],
          ["14", "Dining room looking back to the living room"],
          ["13", "Fluted timber bar canopy in front of the dining table"],
        ),
      },
      {
        id: "kitchen",
        title: "Kitchen",
        text: "Sage cabinets behind a bar fronted in flowered panels, its corners held up by turned timber spheres.",
        shots: r1(
          ["11", "Sage green kitchen and breakfast bar seen from the dining table"],
          ["12", "Kitchen tall units with red bar stools in the foreground"],
        ),
      },
      {
        id: "blue-bedroom",
        title: "Blue bedroom",
        text: "An indigo headboard, and arches inlaid into white wardrobe doors.",
        shots: r1(
          ["18", "Bedroom with arched timber inlays in white wardrobes and an indigo headboard"],
          ["17", "Bed with patterned indigo headboard and three botanical prints"],
          ["20", "White marble television wall with a rounded corner and patterned arch"],
          ["16", "Bed seen head-on with a dark stone band behind the headboard"],
          ["19", "Wardrobes with brass handles set into timber arches"],
          ["15", "Television console with rounded timber ends"],
          ["21", "Patterned arch beside the marble television wall"],
        ),
      },
      {
        id: "scallop-bedroom",
        title: "Scalloped bedroom",
        text: "Five upholstered panels of different heights make the headboard.",
        shots: r1(
          ["24", "Bedroom with a stepped, scalloped grey headboard and embroidered wardrobe doors"],
          ["22", "Bed and patterned rug seen from the window side"],
          ["23", "Headboard panels in front of a patterned wall"],
          ["25", "Wardrobe with arched fabric insets"],
          ["26", "Low timber console below the television"],
          ["27", "Television wall with a fine brass line"],
        ),
      },
      {
        id: "green-bedroom",
        title: "Green bedroom",
        text: "Quieter: a sage bed, block-printed shutters and a small collection of framed insects.",
        shots: r1(
          ["30", "Sage green bed with block-print wardrobe shutters behind"],
          ["28", "Green bed beneath five framed insect prints"],
          ["29", "Bed seen head-on between printed shutters and curtains"],
          ["31", "Dressing mirror beside printed wardrobe shutters"],
          ["32", "Flowing line drawing on a pale wall beside a timber door"],
        ),
      },
      {
        id: "thresholds",
        title: "Thresholds",
        text: "An arched door filled with rows of brass, and a strip of flowers at hand height.",
        shots: r1(
          ["35", "Timber door with an arched brass screen and a floral inset"],
          ["34", "The brass-screened door seen from further back"],
          ["33", "Full-height timber wardrobe with brass details"],
        ),
      },
    ],
  },
  {
    slug: "chandani-niwas",
    name: "Chandani Niwas",
    category: "Residential",
    kind: "Residential interior",
    headline: "One timber line, from the stair to the last bedroom.",
    intro:
      "Timber frames the windows, screens the stair and wraps the kitchen bar. The walls and floors stay pale so that line is the thing you follow.",
    cover: "residence-02/01",
    sky: "#2b2d63",
    palette: ["#6b4326", "#55545f", "#cfc6b6", "#171616", "#a4532f", "#b6b0a6", "#7d5a3c"],
    chapters: [
      {
        id: "living",
        title: "Living",
        text: "A long grey sofa turns the corner below two framed windows. Slats rise with the stair and light runs down their edge.",
        shots: r2(
          ["01", "Living room with a corner sofa and a slatted timber stair screen"],
          ["02", "Corner sofa beneath two timber-framed windows"],
          ["03", "Television wall with a mural and a carved timber console"],
          ["04", "View from the living room through to kitchen and dining"],
        ),
      },
      {
        id: "stair",
        title: "Stair and basin",
        text: "Shelves hang on rods beside the steps. Next to them, a mirror with no straight edge.",
        shots: r2(["05", "Suspended timber shelves by the stair, beside a marble basin with a free-form mirror"]),
      },
      {
        id: "kitchen",
        title: "Kitchen",
        text: "Black glass above, warm grey below, copper in the grooves between drawers.",
        shots: r2(
          ["09", "Kitchen counter with black glass cabinets and the dining room beyond"],
          ["06", "L-shaped kitchen with a timber bar"],
          ["08", "Tall kitchen units with the living room beyond"],
          ["07", "Curved white breakfast counter facing the tall units"],
        ),
      },
      {
        id: "dining",
        title: "Dining",
        shots: r2(["10", "Dining table set for a meal, with the basin and kitchen behind"]),
      },
      {
        id: "moon-bedroom",
        title: "Moon bedroom",
        text: "The edge of a moon rises behind slatted timber and a five-part headboard.",
        shots: r2(["20", "Bedroom with a moon mural, slatted timber wall and quilted headboard panels"]),
      },
      {
        id: "leaf-bedroom",
        title: "Leaf bedroom",
        shots: r2(
          ["16", "Bed with a blue-grey headboard under a carved leaf panel"],
          ["17", "Writing desk and television console beside full-height curtains"],
          ["19", "Carved leaf panel above the bed"],
          ["18", "Console with fluted front and a geometric artwork"],
        ),
      },
      {
        id: "line-bedroom",
        title: "Line bedroom",
        shots: r2(
          ["12", "Bedroom with pale panelled wall and a framed line print"],
          ["14", "Terracotta and timber wardrobe beside a floating console"],
          ["15", "Floating console that curves into a corner shelf"],
        ),
      },
    ],
  },
  {
    slug: "office-shiv-plaza",
    name: "Office, Shiv Plaza",
    category: "Workplace",
    kind: "Office interior",
    location: "Shiv Plaza",
    headline: "One room, and a desk with a city painted on it.",
    intro:
      "A single narrow room holds a place to wait, a place to talk and a wall of storage. The ceiling curves down into the walls, and light follows the curve.",
    cover: "office-shiv-plaza/07",
    sky: "#14707a",
    palette: ["#43281b", "#c9b79c", "#1f6a74", "#b3262b", "#e0a51f", "#46526a", "#8d8a4f"],
    chapters: [
      {
        id: "plan",
        title: "From above",
        text: "Entrance and seating at one end, storage at the other, the desk across the middle.",
        shots: of(["08", "The office seen from directly above"], ["06", "The glazed timber front of the office"]),
      },
      {
        id: "room",
        title: "The room",
        text: "A large painted chariot scene covers one wall, held in a timber frame that continues overhead.",
        shots: of(
          ["07", "The whole office from the entrance side, with the curved, lit ceiling"],
          ["01", "Desk with two chairs, chariot mural and back-lit storage wall"],
          ["02", "View from the seating area towards the desk"],
          ["04", "The desk looking back to the glazed front"],
          ["03", "Linear pendant over the desk with the mural behind"],
        ),
      },
      {
        id: "desk",
        title: "The desk",
        text: "A timber frame stands free of its blue storage boxes. The front is a skyline in red and petrol.",
        shots: of(
          ["09", "Desk front with a painted city skyline"],
          ["10", "Underside of the desk with blue and yellow drawer units"],
          ["05", "The working side of the desk"],
        ),
      },
      {
        id: "storage",
        title: "Storage",
        text: "The same frame again, with yellow trays on top of blue drawers.",
        shots: of(["11", "Storage wall with lit cabinets above and blue drawers below"]),
      },
      {
        id: "seating",
        title: "Seating",
        shots: of(["12", "Sofa, two cane-backed chairs and a low table by the window"]),
      },
    ],
  },
  {
    slug: "chair-01",
    name: "Chair 01",
    category: "Furniture",
    kind: "Furniture",
    headline: "Arms that fold into legs.",
    intro:
      "A bent timber frame, a floating back panel and brass at the joints, where each arm turns down to become a leg.",
    cover: "chair-01/front",
    sky: "#8fb3a4",
    palette: ["#5a3626", "#6f8287", "#c9b6b1", "#c98a2e", "#2f5138", "#571c33", "#4f86bd"],
    chapters: [],
    views: [
      { id: "chair-01/front", label: "Front", alt: "Chair 01 from the front" },
      { id: "chair-01/angle", label: "Three-quarter", alt: "Chair 01 from a three-quarter angle" },
      { id: "chair-01/side", label: "Side", alt: "Chair 01 from the side" },
    ],
  },
  {
    slug: "chair-02",
    name: "Chair 02",
    category: "Furniture",
    kind: "Furniture",
    headline: "A curve you can lean into.",
    intro:
      "The back and arms are one continuous bow, carried on splayed timber legs with thin brass rods between them.",
    cover: "chair-02/angle",
    sky: "#eda593",
    palette: ["#6b4a35", "#6d7a73", "#c6afaa", "#7c979c", "#c88a55", "#1d1b1a", "#e6e3df"],
    chapters: [],
    views: [
      { id: "chair-02/front", label: "Front", alt: "Chair 02 from the front" },
      { id: "chair-02/angle", label: "Three-quarter", alt: "Chair 02 from a three-quarter angle" },
      { id: "chair-02/side", label: "Side", alt: "Chair 02 from the side" },
    ],
  },
];

/** The filters on the Projects page. Furniture shows only under its own filter, not under All. */
export const categories: Category[] = ["Residential", "Furniture"];
export const inAll = (p: Project) => p.category !== "Furniture";

/** Folder of a project in source/renders, which is also how its windows are found in the tower. */
export const folder = (p: Project) => p.cover.split("/")[0];

/** Photographs of built work, shown as the On-site section of the Projects page. */
export const onSite: Shot[] = shots("on-site", [
  ["01", "House with sage green trim, a tiled porch roof, a black steel stair and solar panels on the roof"],
  ["02", "House front with terracotta jali panels, timber pergolas and a glass balcony"],
  ["03", "The same house from the corner, with a slatted timber gate"],
  ["04", "Entrance porch with a slatted timber ceiling, a black stone step and patterned paving"],
  ["05", "Bedroom wardrobe in white with two black glass display doors and a cove light"],
  ["06", "White wardrobe with dark glass doors beside an upholstered bed"],
  ["07", "Study corner with curved white shelves above a floating desk"],
  ["08", "Room with an arched, black-barred glass panel in the door and a low television unit"],
]);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const neighbours = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] };
};

export const shotCount = (p: Project) => (p.views?.length ?? 0) + p.chapters.reduce((n, c) => n + c.shots.length, 0);

/** Every render of a project, in the order of its page. */
export const shotsOf = (p: Project): Shot[] => [...(p.views ?? []), ...p.chapters.flatMap((c) => c.shots)];

type Source = { name: string; slug?: string };
const byId = new Map<string, { shot: Shot; project: Source }>([
  ...projects.flatMap((p) => shotsOf(p).map((s) => [s.id, { shot: s, project: p as Source }] as const)),
  ...onSite.map((s) => [s.id, { shot: s, project: { name: "On-site" } }] as const),
]);
/** All renders of the project that a tower window belongs to. */
export const siblings = (id: string) => shotsOf(projects.find((p) => id.startsWith(`${folder(p)}/`))!);
export const findShot = (id: string) => byId.get(id)!;
