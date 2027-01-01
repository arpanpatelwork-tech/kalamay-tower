const hello = `?text=${encodeURIComponent("Hello Kalamay Design Studio, I would like to discuss a design project.")}`;

/** Verified business information, supplied by the studio. Edit here only. */
export const studio = {
  name: "Kalamay Design Studio",
  short: "Kalamay",
  tagline: "Spaces that speak beyond design.",
  description: "An architecture, interior and exterior design studio in Palanpur, Gujarat.",
  address: ["G4, Shiv Plaza", "Ahmedabad Highway", "Palanpur, Gujarat 385001", "India"],
  email: "info@kalamaystudio.com",
  /** The studio's own map listing, as embedded on its previous website. */
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3649.1!2d72.413262!3d24.1631026!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395ceb001d674d35%3A0xc36b48d5c8947404!2sKalamay%20design%20studio!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
  maps: "https://maps.app.goo.gl/edYgoX347rfwHBsS8",
  people: [
    {
      name: "Darshan Patel",
      phone: "+91 70463 41436",
      tel: "+917046341436",
      whatsapp: `https://wa.me/917046341436${hello}`,
    },
    {
      name: "Mayank Patel",
      phone: "+91 72288 89878",
      tel: "+917228889878",
      whatsapp: `https://wa.me/917228889878${hello}`,
    },
  ],
} as const;

export const nav = [
  { href: "/projects", label: "Projects" },
  { href: "/studio", label: "Studio" },
  { href: "/services", label: "Services" },
  { href: "/philosophy", label: "Philosophy" },
  { href: "/contact", label: "Contact" },
] as const;

export type Service = { id: string; name: string; scope: string; line: string; image?: string };

/**
 * Architecture, interiors and exteriors, with their scope, come from the studio's
 * previous website. Furniture is here because the portfolio contains it.
 */
export const services: Service[] = [
  {
    id: "architecture",
    name: "Architecture",
    scope: "Spatial planning and massing",
    line: "Floorplans that follow the way people move through a day.",
  },
  {
    id: "interiors",
    name: "Interiors",
    scope: "Bespoke millwork and light",
    line: "Homes and workplaces, drawn room by room, from the ceiling line to the drawer handle.",
    image: "residence-01/09",
  },
  {
    id: "exteriors",
    name: "Exteriors",
    scope: "Facades and screen walls",
    line: "Walls and screens that temper hard sunlight before it comes indoors.",
  },
  {
    id: "furniture",
    name: "Furniture",
    scope: "Seating, tables and storage",
    line: "Pieces designed in their own right, and for the rooms they stand in.",
    image: "chair-01/angle",
  },
];

/** The studio's six principles, in its own words (lightly shortened). */
export const principles = [
  {
    name: "Form",
    text: "Volumes shaped by necessity, proportion and quiet structural balance, not by arbitrary ornament.",
  },
  {
    name: "Function",
    text: "Floorplans drawn around natural daily movement, intuitive sightlines and seamless transitions.",
  },
  {
    name: "Material",
    text: "Honest, tactile textures: bookmatched marble, solid timber, textured lime plaster, raw structural brick.",
  },
  {
    name: "Light",
    text: "Shifting light as the primary architectural element, revealing relief and geometric shadow.",
  },
  {
    name: "Space",
    text: "Deliberate negative space that lets experience, calm reflection and family life unfold.",
  },
  {
    name: "Detail",
    text: "The quiet precision of concealed finger-pulls, shadow hairlines and crafted junctions.",
  },
] as const;
