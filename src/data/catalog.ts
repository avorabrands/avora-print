import { templates as T, boxFields, packagingFilters, type Template } from "./templates";
import type { ProductOption } from "@/lib/db/schema";

/* ------------------------------------------------------------------ */
/* Category tree                                                        */
/* ------------------------------------------------------------------ */

export type CategorySeed = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  banner?: string;
  featured?: boolean;
  children: { slug: string; name: string; image: string; description: string }[];
};

const img = (n: string) => `/images/${n}.webp`;

export const categoryTree: CategorySeed[] = [
  {
    slug: "business-stationery",
    name: "Business Stationery",
    tagline: "Business cards, letterheads and office essentials",
    description:
      "Professional business stationery printed on quality stock — business cards, letterheads, envelopes, bill books, ID cards and more, designed to keep your brand consistent at every touchpoint.",
    image: img("disc-business-stationery"),
    banner: img("cat-business-essentials"),
    featured: true,
    children: [
      { slug: "business-cards", name: "Business Cards", image: img("img-business-cards"), description: "Standard, premium, foil, metallic and transparent business cards that leave a lasting first impression." },
      { slug: "letterheads", name: "Letterheads", image: img("img-letterhead"), description: "Branded letterheads on crisp bond and premium paper for proposals, invoices and official letters." },
      { slug: "envelopes", name: "Envelopes", image: img("pc-envelopes"), description: "Custom printed envelopes in DL, C5 and C4 sizes that match your letterheads." },
      { slug: "bill-books", name: "Bill Books", image: img("why-with"), description: "Numbered invoice and bill books in duplicate or triplicate carbonless paper." },
      { slug: "notepads", name: "Notepads", image: img("pc-notepads"), description: "Branded tear-off notepads for desks, meetings and hotel rooms." },
      { slug: "notebooks", name: "Notebooks", image: img("cat-stationery"), description: "Custom notebooks with printed or embossed covers for teams and events." },
      { slug: "company-folders", name: "Company Folders", image: img("cat-business-essentials"), description: "Printed document folders that keep company paperwork organised and on-brand." },
      { slug: "presentation-folders", name: "Presentation Folders", image: img("disc-business-stationery"), description: "Pocket folders with card slots for proposals, sales kits and press packs." },
      { slug: "rubber-stamps", name: "Rubber Stamps", image: img("stationery-stamps"), description: "Self-inking and pre-inked company stamps, seals and signature stamps." },
      { slug: "id-cards", name: "ID Cards", image: img("pc-id-cards"), description: "PVC employee and student ID cards with photos, barcodes and QR codes." },
      { slug: "lanyards", name: "Lanyards", image: img("disc-premium-embellishment"), description: "Printed lanyards with hooks and card holders for offices and events." },
      { slug: "calendars", name: "Calendars", image: img("why-with"), description: "Desk and wall calendars featuring your brand all year long." },
      { slug: "diaries", name: "Diaries", image: img("pc-notepads"), description: "Hard-bound and wiro diaries with custom covers for teams and clients." },
    ],
  },
  {
    slug: "marketing-promotions",
    name: "Marketing & Promotions",
    tagline: "Brochures, flyers, posters and event print",
    description:
      "Marketing print that gets noticed — brochures, flyers, posters, standees, menu cards and promotional stickers for launches, campaigns and events.",
    image: img("cat-marketing"),
    banner: img("cat-events"),
    featured: true,
    children: [
      { slug: "brochures", name: "Brochures", image: img("img-brochure"), description: "Bi-fold and tri-fold brochures that tell your story clearly." },
      { slug: "flyers", name: "Flyers", image: img("pc-flyers"), description: "Single sheet flyers and leaflets for promotions, offers and door-to-door campaigns." },
      { slug: "posters", name: "Posters", image: img("pc-posters"), description: "Vivid posters in A3, A2 and larger formats for stores, events and offices." },
      { slug: "banners", name: "Banners", image: img("pc-flex-banner"), description: "Indoor and outdoor banners for launches, shopfronts and events." },
      { slug: "standees", name: "Standee Printing", image: img("img-standee"), description: "Roll-up and flex standees for exhibitions, lobbies and retail counters." },
      { slug: "promotional-stickers", name: "Promotional Stickers", image: img("cat-stickers"), description: "Branded stickers for giveaways, packaging and campaigns." },
      { slug: "danglers", name: "Danglers", image: img("cat-retail"), description: "Hanging point-of-sale danglers that draw attention to in-store offers." },
      { slug: "table-tents", name: "Table Tents", image: img("cat-restaurant"), description: "Tent cards for restaurant tables, reception desks and events." },
      { slug: "menu-cards", name: "Menu Cards", image: img("pc-flyers"), description: "Durable laminated menus for cafes, restaurants and cloud kitchens." },
      { slug: "event-invitations", name: "Event Invitations", image: img("cat-events"), description: "Invitations for launches, corporate events and celebrations." },
      { slug: "button-badges", name: "Button Badges", image: img("cat-events"), description: "Pin-back button badges for campaigns, events and merchandise." },
      { slug: "promotional-cards", name: "Promotional Cards", image: img("promo-visiting-cards-2"), description: "Discount cards, loyalty cards and coupons for your customers." },
    ],
  },
  {
    slug: "packaging-labels",
    name: "Packaging & Labels",
    tagline: "Boxes, bags, labels and unboxing essentials",
    description:
      "Custom packaging that protects your products and elevates the unboxing — boxes, mailers, paper bags, pouches, product labels, hang tags and thank-you cards.",
    image: img("cat-packaging"),
    banner: img("pop-packaging"),
    featured: true,
    children: [
      { slug: "custom-packaging-boxes", name: "Custom Packaging Boxes", image: img("disc-packaging"), description: "Printed product boxes in your size, material and finish." },
      { slug: "rigid-boxes", name: "Rigid Boxes", image: img("about-cta"), description: "Luxury rigid boxes for premium products, gifting and kits." },
      { slug: "folding-cartons", name: "Folding Cartons", image: img("labels-packaging"), description: "Lightweight folding cartons for cosmetics, food and retail products." },
      { slug: "shipping-boxes", name: "Shipping Boxes", image: img("cat-labels"), description: "Sturdy corrugated shipping boxes with your branding." },
      { slug: "mailer-boxes", name: "Mailer Boxes", image: img("pc-tissue"), description: "E-commerce mailer boxes designed for a memorable unboxing." },
      { slug: "food-packaging", name: "Food Packaging Boxes", image: img("cat-restaurant"), description: "Food-grade boxes for takeaway, bakeries and cloud kitchens." },
      { slug: "cake-boxes", name: "Cake Boxes", image: img("cat-restaurant"), description: "Branded cake and pastry boxes with windows and inserts." },
      { slug: "paper-bags", name: "Paper Bags", image: img("pc-kraft-bags"), description: "Kraft and art paper bags with rope or twisted handles." },
      { slug: "pouches", name: "Pouches", image: img("cat-labels"), description: "Printed stand-up and zipper pouches for food, coffee and cosmetics." },
      { slug: "product-labels", name: "Product Labels", image: img("pc-circle-labels"), description: "Waterproof and paper labels for bottles, jars and boxes." },
      { slug: "barcode-labels", name: "Barcode Labels", image: img("cat-stickers"), description: "Barcode and MRP labels for retail and inventory." },
      { slug: "hang-tags", name: "Hang Tags", image: img("cat-packaging"), description: "Swing tags for apparel, gifts and handmade products." },
      { slug: "thank-you-cards", name: "Thank You Cards", image: img("cat-packaging"), description: "Insert cards that turn every order into a personal moment." },
      { slug: "packing-tape", name: "Packing Tape", image: img("cat-labels"), description: "Custom printed BOPP and paper tape for branded shipping." },
    ],
  },
  {
    slug: "apparel-merchandise",
    name: "Apparel & Merchandise",
    tagline: "T-shirts, hoodies, caps and bags",
    description:
      "Custom apparel and merchandise for teams, events and brands — T-shirts, polos, hoodies, caps, tote bags and uniforms with print or embroidery.",
    image: img("cat-apparel"),
    banner: img("promo-team-apparel"),
    featured: true,
    children: [
      { slug: "round-neck-t-shirts", name: "Round Neck T-Shirts", image: img("disc-apparel"), description: "Comfortable cotton T-shirts with your logo or artwork." },
      { slug: "polo-t-shirts", name: "Polo T-Shirts", image: img("pop-apparel"), description: "Smart collared polos for teams, staff and corporate events." },
      { slug: "hoodies", name: "Hoodies", image: img("pc-hoodies"), description: "Warm fleece hoodies with print or embroidery." },
      { slug: "sweatshirts", name: "Sweatshirts", image: img("pc-hoodies"), description: "Crew-neck sweatshirts for teams, colleges and merchandise drops." },
      { slug: "caps", name: "Caps", image: img("pc-caps"), description: "Embroidered and printed caps for teams and promotions." },
      { slug: "tote-bags", name: "Tote Bags", image: img("pc-totes"), description: "Cotton and canvas tote bags for events, retail and gifting." },
      { slug: "backpacks", name: "Backpacks", image: img("cat-apparel"), description: "Branded laptop backpacks for employees and conferences." },
      { slug: "laptop-sleeves", name: "Laptop Sleeves", image: img("cat-corporate-gifts"), description: "Padded laptop sleeves with your logo." },
      { slug: "custom-uniforms", name: "Custom Uniforms", image: img("promo-team-apparel"), description: "Uniforms for staff, hospitality and retail teams." },
    ],
  },
  {
    slug: "corporate-gifts",
    name: "Corporate Gifts",
    tagline: "Welcome kits, hampers and branded gifts",
    description:
      "Thoughtful corporate gifts that people actually use — employee welcome kits, festive hampers, drinkware, pens, notebooks and awards, branded for your company.",
    image: img("disc-corporate-gifts"),
    banner: img("cat-corporate-gifts"),
    featured: true,
    children: [
      { slug: "gift-hampers", name: "Corporate Gift Hampers", image: img("hamper-employees"), description: "Curated festive and occasion hampers for employees and clients." },
      { slug: "welcome-kits", name: "Employee Welcome Kits", image: img("disc-corporate-gifts"), description: "Onboarding kits that make new joiners feel part of the team." },
      { slug: "branded-mugs", name: "Branded Mugs", image: img("disc-drinkware"), description: "Ceramic and enamel mugs printed with your brand." },
      { slug: "water-bottles", name: "Water Bottles", image: img("disc-drinkware"), description: "Steel and insulated bottles with engraving or print." },
      { slug: "pens", name: "Pens", image: img("disc-corporate-gifts"), description: "Metal and eco pens with laser-engraved logos." },
      { slug: "corporate-notebooks", name: "Notebooks", image: img("cat-corporate-gifts"), description: "Premium notebooks with debossed or printed logos." },
      { slug: "desk-accessories", name: "Desk Accessories", image: img("stationery-stamps"), description: "Pen stands, desk organisers and coasters for the workspace." },
      { slug: "keychains", name: "Keychains", image: img("disc-corporate-gifts"), description: "Metal, acrylic and leather keychains with your logo." },
      { slug: "mousepads", name: "Mousepads", image: img("about-services"), description: "Printed mousepads for teams and promotions." },
      { slug: "gift-sets", name: "Gift Sets", image: img("disc-corporate-gifts"), description: "Boxed gift sets combining bottles, notebooks and pens." },
      { slug: "awards-trophies", name: "Awards & Trophies", image: img("disc-awards-trophies"), description: "Crystal, acrylic and metal awards for recognition events." },
    ],
  },
  {
    slug: "photo-gifts",
    name: "Photo Gifts",
    tagline: "Frames, canvas, mugs and keepsakes",
    description:
      "Turn your favourite moments into keepsakes — photo frames, canvas prints, photo mugs, photo books, magnets and personalised gifts.",
    image: img("disc-photo-gifts"),
    banner: img("pop-photo-gifts"),
    featured: true,
    children: [
      { slug: "photo-frames", name: "Photo Frames", image: img("cat-gifts"), description: "Acrylic and wooden photo frames for homes and desks." },
      { slug: "canvas-prints", name: "Canvas Prints", image: img("pc-canvas"), description: "Gallery-wrapped canvas prints for walls that tell your story." },
      { slug: "photo-mugs", name: "Photo Mugs", image: img("cat-gifts"), description: "Mugs printed with your photos and messages." },
      { slug: "photo-books", name: "Photo Books", image: img("pop-photo-gifts"), description: "Hardcover photo books for weddings, travel and milestones." },
      { slug: "photo-albums", name: "Photo Albums & Prints", image: img("pc-photo-prints"), description: "Photo prints and albums in classic sizes." },
      { slug: "photo-plaques", name: "Photo Plaques", image: img("hamper-family"), description: "Tabletop photo plaques for gifting and memories." },
      { slug: "personalised-gifts", name: "Personalised Gifts", image: img("personalised-gifts"), description: "Bottles, keychains and gifts personalised with names and photos." },
      { slug: "fridge-magnets", name: "Fridge Magnets", image: img("pc-magnets"), description: "Photo and promotional fridge magnets." },
    ],
  },
  {
    slug: "documents-education",
    name: "Documents & Education",
    tagline: "Reports, thesis, binding and certificates",
    description:
      "Document and academic printing for students, institutions and offices — project reports, thesis printing, binding, certificates, booklets and manuals.",
    image: img("pc-certificate"),
    banner: img("why-without"),
    children: [
      { slug: "project-reports", name: "Project Reports", image: img("why-without"), description: "Project reports printed and bound to university requirements." },
      { slug: "thesis-printing", name: "Thesis Printing", image: img("pc-certificate"), description: "Thesis and dissertation printing with hardcover gold-foil binding." },
      { slug: "spiral-binding", name: "Spiral Binding", image: img("why-without"), description: "Spiral and wiro binding for documents, manuals and notes." },
      { slug: "hardcover-binding", name: "Hardcover Binding", image: img("pc-certificate"), description: "Case-bound hardcover binding with foil-stamped titles." },
      { slug: "certificates", name: "Certificates", image: img("pc-certificate"), description: "Certificates on premium textured paper with foil seals." },
      { slug: "booklets", name: "Booklets", image: img("img-brochure"), description: "Saddle-stitched and perfect-bound booklets and catalogues." },
      { slug: "manuals", name: "Manuals", image: img("why-without"), description: "Product manuals, SOPs and training handbooks." },
      { slug: "presentation-documents", name: "Presentation Documents", image: img("img-letterhead"), description: "Pitch decks and proposals printed and bound for meetings." },
      { slug: "academic-posters", name: "Academic Posters", image: img("pc-posters"), description: "Research and conference posters in A1 and A0 sizes." },
    ],
  },
  {
    slug: "signage-displays",
    name: "Signage & Displays",
    tagline: "Acrylic signs, name plates and standees",
    description:
      "Signage that guides and impresses — acrylic signs, office name plates, directional signage, roll-up standees, flex banners, window graphics and display boards.",
    image: img("cat-signage"),
    banner: img("pop-marketing-signs"),
    children: [
      { slug: "acrylic-signage", name: "Acrylic Signage", image: img("pop-marketing-signs"), description: "Premium acrylic logo signs and wall displays." },
      { slug: "office-name-plates", name: "Office Name Plates", image: img("contact-office2"), description: "Name plates for doors, cabins and reception desks." },
      { slug: "directional-signage", name: "Directional Signage", image: img("cat-signage"), description: "Wayfinding signs for offices, hospitals and campuses." },
      { slug: "roll-up-standees", name: "Roll-up Standees", image: img("img-standee"), description: "Portable roll-up banners for exhibitions and lobbies." },
      { slug: "flex-banners", name: "Flex Banners", image: img("pc-flex-banner"), description: "Weather-resistant flex banners for outdoor promotions." },
      { slug: "vinyl-stickers", name: "Vinyl Stickers", image: img("cat-stickers"), description: "Vinyl wall, floor and glass stickers." },
      { slug: "window-graphics", name: "Window Graphics", image: img("cat-retail"), description: "Frosted and printed window graphics for shopfronts." },
      { slug: "display-boards", name: "Display Boards", image: img("about-hero"), description: "Sunboard and foam board displays for walls and events." },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Products                                                             */
/* ------------------------------------------------------------------ */

export type ProductSeed = {
  slug: string;
  name: string;
  cat: string;
  also?: string[];
  images: string[];
  short: string;
  desc: string;
  tpl: Template;
  bestseller?: boolean;
  featured?: boolean;
  pop?: number;
  tags?: string[];
  requiresArtwork?: boolean;
};

const qf = (key: string, label: string, choices: string[], help?: string): ProductOption => ({
  key,
  label,
  type: "select",
  required: true,
  help,
  choices: choices.map((c) => ({ value: c.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: c })),
});

const sizeA = (): [string, string, number?][] => [
  ["a5", "A5 (148 × 210 mm)", 0.6],
  ["a4", "A4 (210 × 297 mm)"],
];

export const productSeeds: ProductSeed[] = [
  /* ---------------- Business cards ---------------- */
  { slug: "standard-business-cards", name: "Standard Business Cards", cat: "business-cards", images: ["img-business-cards", "promo-visiting-cards", "pc-laminated-card"], short: "Classic 300–400 GSM cards with matte or gloss lamination.", desc: "Our most popular business card. Choose your paper, lamination and corner style, and print single or double-sided in rich CMYK colour. A dependable everyday card for professionals, startups and growing teams.", tpl: T.businessCard(), bestseller: true, featured: true, pop: 100, tags: ["visiting cards", "business cards"] },
  { slug: "premium-laminated-business-cards", name: "Premium Laminated Business Cards", cat: "business-cards", images: ["pc-laminated-card", "img-business-cards"], short: "Thick cards with soft-touch or gloss lamination for a luxurious feel.", desc: "Laminated business cards on heavier board with a velvety soft-touch or high-gloss finish that resists scuffs and moisture.", tpl: T.businessCard(), pop: 70, tags: ["visiting cards"] },
  { slug: "rounded-corner-business-cards", name: "Rounded Corner Business Cards", cat: "business-cards", images: ["pc-rounded-card", "img-business-cards"], short: "Soft rounded corners for a modern, friendly look.", desc: "Business cards with precisely rounded corners — great for creative studios, cafes and consumer brands.", tpl: T.businessCard({ roundedOnly: true }), pop: 55 },
  { slug: "square-business-cards", name: "Square Business Cards", cat: "business-cards", images: ["pc-square-card", "img-business-cards"], short: "A distinctive 2.5 × 2.5 in square format.", desc: "Stand out with a square card that feels different in hand. Ideal for designers, boutiques and personal brands.", tpl: T.specialtyCard(4.5, "Square 2.5 × 2.5 in, 350 GSM"), pop: 40 },
  { slug: "foil-business-cards", name: "Foil Business Cards", cat: "business-cards", images: ["pc-foil-card", "img-business-cards"], short: "Gold, silver or rose-gold foil on premium black or white board.", desc: "Hot-foil stamped business cards that catch the light. Choose foil areas such as your logo or name; our team prepares the foil layer from your artwork.", tpl: T.specialtyCard(12, "Hot foil stamping on 400 GSM board"), pop: 65, featured: true },
  { slug: "metallic-business-cards", name: "Metallic Business Cards", cat: "business-cards", images: ["pc-metallic-card"], short: "Brushed gold and silver metallic-finish cards.", desc: "Metallic-finish cards with a brushed sheen — a memorable choice for luxury, jewellery and premium services.", tpl: T.specialtyCard(18, "Metallic finish board"), pop: 35 },
  { slug: "transparent-business-cards", name: "Transparent Business Cards", cat: "business-cards", images: ["pc-transparent-card"], short: "Frosted or clear PVC cards that are impossible to ignore.", desc: "Durable, water-resistant transparent PVC cards with white or colour print.", tpl: T.specialtyCard(22, "Frosted / clear PVC"), pop: 30 },
  { slug: "slim-mini-business-cards", name: "Slim Mini Business Cards", cat: "business-cards", images: ["pc-mini-card", "img-business-cards"], short: "A sleek 3.5 × 1.5 in slim format.", desc: "Slim cards for minimal brands, salons and boutiques.", tpl: T.specialtyCard(3.5, "Slim 3.5 × 1.5 in, 350 GSM"), pop: 25 },
  { slug: "qr-code-business-cards", name: "QR Code Business Cards", cat: "business-cards", images: ["pc-qr-card", "img-business-cards"], short: "Connect print to digital with a scannable QR code.", desc: "Add a QR code linking to your website, WhatsApp, portfolio or digital profile. We check every code scans correctly before printing.", tpl: T.businessCard(), pop: 45 },

  /* ---------------- Stationery ---------------- */
  { slug: "letterheads", name: "Letterheads", cat: "letterheads", images: ["img-letterhead", "disc-business-stationery", "cat-stationery"], short: "A4 letterheads on 100 GSM bond or premium paper.", desc: "Official letterheads that make every proposal, quotation and letter look professional. Laser-printer compatible paper available on request.", tpl: T.paperSheet({ sizes: [["a4", "A4 (210 × 297 mm)"]], base: 9, label: "sheets" }), pop: 80, tags: ["letterhead", "stationery"] },
  { slug: "custom-envelopes", name: "Custom Envelopes", cat: "envelopes", images: ["pc-envelopes", "cat-stationery"], short: "DL, C5 and C4 envelopes printed with your logo.", desc: "Printed envelopes that match your letterheads — for invoices, invitations and official mailers.", tpl: T.paperSheet({ sizes: [["dl", "DL (110 × 220 mm)"], ["c5", "C5 (162 × 229 mm)", 1.2], ["c4", "C4 (229 × 324 mm)", 1.8]], base: 14, label: "envelopes" }), pop: 45 },
  { slug: "bill-books", name: "Bill Books", cat: "bill-books", images: ["why-with", "why-without"], short: "Numbered duplicate and triplicate bill books.", desc: "Carbonless (NCR) invoice books, delivery challans and receipt books with serial numbering and perforation.", tpl: T.quote({ fields: [qf("format", "Format", ["Duplicate (2-part)", "Triplicate (3-part)"]), qf("size", "Size", ["A5", "A4", "1/3 A4"]), qf("binding", "Binding", ["Pad (gummed top)", "Book with cover"])], min: 5, presets: [5, 10, 25, 50], label: "books", specs: [{ label: "Paper", value: "Carbonless NCR" }, { label: "Numbering", value: "Serial numbering available" }] }), pop: 40 },
  { slug: "branded-notepads", name: "Branded Notepads", cat: "notepads", images: ["pc-notepads", "cat-stationery"], short: "Tear-off notepads with 50 or 100 sheets.", desc: "Desk notepads with your branding on every sheet — perfect for offices, hotels, events and real-estate sites.", tpl: T.paperSheet({ sizes: [["a6", "A6 (105 × 148 mm)", 0.6], ["a5", "A5 (148 × 210 mm)"]], base: 85, minQty: 25, label: "pads" }), pop: 40 },
  { slug: "custom-notebooks", name: "Custom Notebooks", cat: "notebooks", also: ["corporate-gifts", "documents-education"], images: ["cat-stationery", "pc-notepads", "disc-corporate-gifts"], short: "Printed-cover notebooks with ruled or plain pages.", desc: "Notebooks with a full-colour printed cover and ruled, dotted or plain inner pages. A practical giveaway for events, colleges and onboarding kits.", tpl: T.booklet(95, "notebooks"), bestseller: true, pop: 75, tags: ["notebooks", "diaries"] },
  { slug: "company-folders", name: "Company Document Folders", cat: "company-folders", images: ["cat-business-essentials", "disc-business-stationery"], short: "Printed folders for documents and certificates.", desc: "Sturdy folders printed with your branding for HR documents, certificates and client files.", tpl: T.paperSheet({ sizes: [["a4", "A4 folder (fits A4 sheets)"]], base: 48, minQty: 50, label: "folders" }), pop: 30 },
  { slug: "presentation-folders", name: "Presentation Folders", cat: "presentation-folders", images: ["disc-business-stationery", "cat-business-essentials"], short: "Pocket folders with business card slots.", desc: "Professional presentation folders with inside pockets and a business card slit — ideal for proposals and sales kits.", tpl: T.paperSheet({ sizes: [["a4", "A4 pocket folder"]], base: 65, minQty: 50, label: "folders" }), pop: 35 },
  { slug: "self-inking-rubber-stamps", name: "Self-Inking Rubber Stamps", cat: "rubber-stamps", images: ["stationery-stamps"], short: "Company, address and signature stamps.", desc: "Durable self-inking and pre-inked stamps for company seals, addresses, signatures and approvals.", tpl: T.quote({ fields: [qf("type", "Stamp type", ["Self-inking", "Pre-inked", "Wooden handle"]), qf("size", "Impression size", ["38 × 14 mm", "47 × 18 mm", "58 × 22 mm", "Round 40 mm"]), qf("ink", "Ink colour", ["Blue", "Black", "Red", "Violet"])], min: 1, presets: [1, 2, 5], label: "stamps" }), pop: 35 },
  { slug: "pvc-id-cards", name: "PVC ID Cards", cat: "id-cards", images: ["pc-id-cards", "disc-premium-embellishment"], short: "Printed PVC ID cards with photo and QR code.", desc: "Credit-card-size PVC ID cards for employees, students and visitors. Upload your design and photo data sheet, and we will match every card.", tpl: T.accessory({ base: 45, min: 10, presets: [10, 25, 50, 100, 250], label: "cards", print: [["single", "Single-sided print"], ["double", "Double-sided print", 12]], material: "PVC 760 micron" }), bestseller: false, pop: 60, tags: ["id cards"] },
  { slug: "printed-lanyards", name: "Printed Lanyards", cat: "lanyards", images: ["disc-premium-embellishment", "pc-id-cards"], short: "Sublimation-printed lanyards with hooks.", desc: "Full-colour lanyards in 12, 16 or 20 mm widths with metal hooks and optional card holders.", tpl: T.accessory({ base: 38, min: 25, presets: [25, 50, 100, 250, 500], label: "lanyards", print: [["sublimation", "Full-colour sublimation"], ["screen", "Screen print (1 colour)", -6]], material: "Polyester satin" }), pop: 45 },
  { slug: "desk-calendars", name: "Desk Calendars", cat: "calendars", images: ["why-with"], short: "Tent-style desk calendars with 12–13 leaves.", desc: "Desk calendars with a sturdy board stand and wiro binding — on clients' desks all year.", tpl: T.booklet(140, "calendars"), pop: 30 },
  { slug: "corporate-diaries", name: "Corporate Diaries", cat: "diaries", also: ["corporate-gifts"], images: ["pc-notepads", "cat-corporate-gifts"], short: "Hard-bound dated and undated diaries.", desc: "Premium diaries with PU leather or printed covers, logo debossing and branded inner pages.", tpl: T.quote({ fields: [qf("cover", "Cover", ["PU leather (deboss)", "Printed hard cover", "Fabric cover"]), qf("format", "Format", ["Dated diary", "Undated planner", "Ruled notebook"]), qf("size", "Size", ["A5", "B5"])], min: 25, presets: [25, 50, 100, 250], label: "diaries", material: "PU leather / board" }), pop: 40 },

  /* ---------------- Marketing ---------------- */
  { slug: "tri-fold-brochures", name: "Tri-fold Brochures", cat: "brochures", images: ["img-brochure", "cat-marketing"], short: "A4 tri-fold brochures on 130–250 GSM paper.", desc: "Explain your services, menu or product range in a compact tri-fold. Printed in full colour and folded to perfection.", tpl: T.paperSheet({ sizes: [["a4-trifold", "A4 tri-fold"], ["a4-bifold", "A4 bi-fold", 1], ["a3-bifold", "A3 bi-fold", 1.9]], base: 22, label: "brochures" }), bestseller: true, pop: 70, tags: ["brochure", "pamphlet"] },
  { slug: "flyers-leaflets", name: "Flyers & Leaflets", cat: "flyers", images: ["pc-flyers", "cat-marketing"], short: "A5 and A4 flyers for offers and campaigns.", desc: "Affordable flyers for promotions, menus and announcements — printed single or double-sided.", tpl: T.paperSheet({ sizes: sizeA(), base: 12, label: "flyers" }), pop: 65, tags: ["flyer", "pamphlet", "leaflet"] },
  { slug: "posters", name: "Posters", cat: "posters", also: ["documents-education"], images: ["pc-posters", "cat-marketing"], short: "A3 to A0 posters in vivid colour.", desc: "Photo-quality posters on gloss or matte paper for shops, offices and events.", tpl: T.largeFormat({ sizes: [["a3", "A3 (297 × 420 mm)", 0.5], ["a2", "A2 (420 × 594 mm)"], ["a1", "A1 (594 × 841 mm)", 1.8], ["a0", "A0 (841 × 1189 mm)", 3.2]], base: 180, material: "170 GSM art paper" }), pop: 50 },
  { slug: "vinyl-banners", name: "Vinyl Banners", cat: "banners", images: ["pc-flex-banner", "pop-marketing-signs"], short: "Indoor and outdoor banners with eyelets.", desc: "Durable banners with hemmed edges and eyelets for launches, shopfronts and events.", tpl: T.largeFormat({ sizes: [["3x2", "3 × 2 ft", 0.6], ["4x3", "4 × 3 ft"], ["6x3", "6 × 3 ft", 1.5], ["8x4", "8 × 4 ft", 2.7]], base: 420, material: "Star flex" }), pop: 40 },
  { slug: "flex-standee", name: "Flex Standee", cat: "standees", images: ["img-standee", "cat-events"], short: "Standee prints with stand, ready to display.", desc: "Eye-level standees for lobbies, counters and exhibition stalls.", tpl: T.largeFormat({ sizes: [["2.5x6", "2.5 × 6 ft"], ["3x6", "3 × 6 ft", 1.2]], base: 1600, material: "Flex with aluminium stand", label: "standees" }), pop: 45 },
  { slug: "promotional-stickers", name: "Promotional Stickers", cat: "promotional-stickers", images: ["cat-stickers", "pc-circle-labels"], short: "Logo and campaign stickers on paper or vinyl.", desc: "Stickers for laptops, packaging, giveaways and campaigns — kiss-cut in any shape.", tpl: T.sticker(3.2), bestseller: false, pop: 60, tags: ["stickers"] },
  { slug: "danglers", name: "Danglers", cat: "danglers", images: ["cat-retail"], short: "Hanging POS danglers for retail offers.", desc: "Double-sided danglers with thread to hang from ceilings and shelves.", tpl: T.paperSheet({ sizes: [["a5", "A5 (148 × 210 mm)", 0.7], ["a4", "A4 (210 × 297 mm)"], ["custom-die", "Custom die-cut shape", 1.4]], base: 30, minQty: 50, label: "danglers" }), pop: 20 },
  { slug: "table-tents", name: "Table Tents", cat: "table-tents", images: ["cat-restaurant"], short: "Tent cards for tables and counters.", desc: "Freestanding tent cards for menus, QR codes and offers.", tpl: T.paperSheet({ sizes: [["4x6", "4 × 6 in (folded)"], ["5x7", "5 × 7 in (folded)", 1.3]], base: 26, minQty: 25, label: "tents" }), pop: 25 },
  { slug: "menu-cards", name: "Menu Cards", cat: "menu-cards", images: ["pc-flyers", "cat-restaurant"], short: "Laminated menus for cafes and restaurants.", desc: "Wipe-clean menu cards in single sheet, bi-fold or tri-fold formats.", tpl: T.paperSheet({ sizes: [["a4", "A4 single sheet"], ["a4-bifold", "A4 bi-fold", 1.7], ["a3-bifold", "A3 bi-fold", 2.6]], base: 45, minQty: 10, label: "menus" }), pop: 40 },
  { slug: "event-invitations", name: "Event Invitations", cat: "event-invitations", images: ["cat-events", "pc-foil-card"], short: "Invitation cards with optional envelopes.", desc: "Invitations for launches, conferences, weddings and celebrations on premium textured stock.", tpl: T.paperSheet({ sizes: [["5x7", "5 × 7 in"], ["a5", "A5", 1.1], ["square", "6 × 6 in square", 1.1]], base: 28, minQty: 25, label: "invitations" }), pop: 30 },
  { slug: "button-badges", name: "Button Badges", cat: "button-badges", images: ["cat-events"], short: "Pin-back badges in 44 mm and 58 mm.", desc: "Glossy button badges with safety pins — perfect for campaigns and events.", tpl: T.accessory({ base: 22, min: 25, presets: [25, 50, 100, 250], label: "badges", print: [["44mm", "44 mm round"], ["58mm", "58 mm round", 6]], material: "Tin plate" }), pop: 25 },
  { slug: "discount-loyalty-cards", name: "Discount & Loyalty Cards", cat: "promotional-cards", images: ["promo-visiting-cards-2", "pc-laminated-card"], short: "Coupons, loyalty and membership cards.", desc: "Reward regulars with stamp cards, membership cards and printed coupons.", tpl: T.businessCard(), pop: 20 },

  /* ---------------- Packaging & labels ---------------- */
  { slug: "custom-product-boxes", name: "Custom Product Boxes", cat: "custom-packaging-boxes", images: ["disc-packaging", "cat-packaging", "pop-packaging"], short: "Printed boxes in your size, board and finish.", desc: "Custom printed product boxes for D2C brands, cosmetics, electronics and gifting. Share your size and quantity and our packaging team will send a quotation with a structural mockup.", tpl: T.quote({ fields: boxFields, min: 100, presets: [100, 250, 500, 1000, 2500], label: "boxes", material: "Duplex / kraft / corrugated", printing: "Offset CMYK + Pantone", finishes: "Matte, gloss, foil, spot UV", filters: packagingFilters }), bestseller: true, featured: true, pop: 85, tags: ["packaging", "boxes"] },
  { slug: "luxury-rigid-boxes", name: "Luxury Rigid Boxes", cat: "rigid-boxes", also: ["corporate-gifts"], images: ["about-cta", "disc-packaging", "cat-packaging"], short: "Magnetic and lid-base rigid boxes.", desc: "Premium rigid boxes wrapped in printed or textured paper with magnetic closures, foam inserts and ribbon pulls.", tpl: T.quote({ fields: [qf("style", "Box style", ["Magnetic flap", "Lid & base", "Drawer (sliding)", "Book style"]), ...boxFields.slice(0, 1), qf("insert", "Insert", ["No insert", "Foam insert", "Paperboard insert", "Satin lining"]), boxFields[3]], min: 50, presets: [50, 100, 250, 500], label: "boxes", material: "Rigid greyboard", filters: packagingFilters }), pop: 55 },
  { slug: "folding-cartons", name: "Folding Cartons", cat: "folding-cartons", images: ["labels-packaging", "cat-packaging"], short: "Tuck-end cartons for retail products.", desc: "Folding cartons for cosmetics, supplements, food and FMCG with tuck-end or crash-lock bottoms.", tpl: T.quote({ fields: boxFields, min: 250, presets: [250, 500, 1000, 5000], label: "cartons", filters: packagingFilters }), pop: 30 },
  { slug: "corrugated-shipping-boxes", name: "Corrugated Shipping Boxes", cat: "shipping-boxes", images: ["cat-labels", "pop-packaging"], short: "3-ply and 5-ply printed shipping boxes.", desc: "Strong corrugated shipping boxes with 1–2 colour branding for e-commerce and logistics.", tpl: T.quote({ fields: [boxFields[0], qf("ply", "Board strength", ["3-ply", "5-ply"]), boxFields[2]], min: 100, presets: [100, 250, 500, 1000], label: "boxes", filters: packagingFilters }), pop: 40 },
  { slug: "ecommerce-mailer-boxes", name: "E-commerce Mailer Boxes", cat: "mailer-boxes", images: ["pc-tissue", "disc-packaging", "pop-packaging"], short: "Roll-end mailers for a memorable unboxing.", desc: "Self-locking mailer boxes printed inside and out — ideal for D2C subscriptions and gift boxes.", tpl: T.quote({ fields: boxFields, min: 100, presets: [100, 250, 500, 1000], label: "boxes", filters: packagingFilters }), pop: 60, tags: ["mailer box", "ecommerce packaging"] },
  { slug: "food-takeaway-boxes", name: "Food Takeaway Boxes", cat: "food-packaging", images: ["cat-restaurant"], short: "Food-grade boxes for takeaways and bakeries.", desc: "Food-grade printed boxes for burgers, pizzas, sweets and cloud kitchens.", tpl: T.quote({ fields: [boxFields[0], qf("material", "Material", ["Food-grade SBS board", "Kraft food board", "Corrugated (pizza)"]), boxFields[2]], min: 250, presets: [250, 500, 1000, 2500], label: "boxes", filters: packagingFilters }), pop: 30 },
  { slug: "cake-boxes", name: "Cake Boxes", cat: "cake-boxes", images: ["cat-restaurant"], short: "Cake and pastry boxes with optional windows.", desc: "Sturdy printed cake boxes in 0.5 kg to 2 kg sizes with optional windows and bases.", tpl: T.quote({ fields: [qf("size", "Cake size", ["0.5 kg", "1 kg", "2 kg", "Pastry (single)"]), qf("window", "Window", ["No window", "PET window"]), boxFields[2]], min: 100, presets: [100, 250, 500], label: "boxes", filters: packagingFilters }), pop: 20 },
  { slug: "kraft-paper-bags", name: "Kraft Paper Bags", cat: "paper-bags", also: ["apparel-merchandise"], images: ["pc-kraft-bags", "cat-packaging", "cat-restaurant"], short: "Branded paper bags with rope or twisted handles.", desc: "Eco-friendly kraft and white paper bags for retail, events and gifting.", tpl: T.quote({ fields: [qf("size", "Size", ["Small (8 × 10 × 4 in)", "Medium (10 × 12 × 4 in)", "Large (12 × 16 × 5 in)"]), qf("paper", "Paper", ["Brown kraft", "White kraft", "Art paper (laminated)"]), qf("handle", "Handle", ["Twisted paper", "Rope", "Ribbon", "Die-cut"]), qf("print", "Print", ["1 colour", "2 colours", "Full colour"])], min: 100, presets: [100, 250, 500, 1000], label: "bags", filters: packagingFilters }), bestseller: false, pop: 55 },
  { slug: "printed-pouches", name: "Printed Stand-up Pouches", cat: "pouches", images: ["cat-labels", "labels-packaging"], short: "Zipper pouches for food, coffee and cosmetics.", desc: "Custom printed stand-up pouches with zippers and tear notches.", tpl: T.quote({ fields: [qf("size", "Size", ["100 g", "250 g", "500 g", "1 kg"]), qf("material", "Material", ["Matte BOPP", "Kraft with window", "Metallised", "Transparent"]), qf("zipper", "Zipper", ["With zipper", "Without zipper"])], min: 500, presets: [500, 1000, 2500, 5000], label: "pouches" }), pop: 30 },
  { slug: "custom-product-labels", name: "Custom Product Labels", cat: "product-labels", also: ["marketing-promotions"], images: ["pc-circle-labels", "labels-packaging", "cat-labels"], short: "Waterproof labels for bottles, jars and boxes.", desc: "Product labels in any shape on paper, vinyl, kraft or transparent stock — supplied on sheets or rolls.", tpl: T.sticker(3.6), bestseller: true, featured: true, pop: 80, tags: ["labels", "stickers"] },
  { slug: "barcode-mrp-labels", name: "Barcode & MRP Labels", cat: "barcode-labels", images: ["cat-stickers"], short: "Barcode, MRP and inventory labels on rolls.", desc: "Thermal-friendly barcode and MRP labels for retail compliance and inventory.", tpl: T.sticker(1.8), pop: 20 },
  { slug: "hang-tags", name: "Hang Tags", cat: "hang-tags", also: ["apparel-merchandise"], images: ["cat-packaging", "cat-labels"], short: "Swing tags with strings for apparel and gifts.", desc: "Hang tags on 350–400 GSM board with punched holes and optional strings.", tpl: T.specialtyCard(4.2, "350–400 GSM board with hole punch"), pop: 30 },
  { slug: "thank-you-cards", name: "Thank You Cards", cat: "thank-you-cards", images: ["cat-packaging", "disc-packaging"], short: "Insert cards for orders and gifts.", desc: "Personal thank-you cards to include with every order — add a discount code or QR for reviews.", tpl: T.businessCard(), pop: 35 },
  { slug: "custom-packing-tape", name: "Custom Packing Tape", cat: "packing-tape", images: ["cat-labels", "cat-packaging"], short: "Printed BOPP tape with your logo.", desc: "Brand every shipment with printed tape in 1–2 colours.", tpl: T.quote({ fields: [qf("width", "Width", ["48 mm", "72 mm"]), qf("base", "Tape colour", ["Brown", "Transparent", "White"]), qf("print", "Print", ["1 colour", "2 colours"])], min: 36, presets: [36, 72, 144], label: "rolls" }), pop: 20 },

  /* ---------------- Apparel ---------------- */
  { slug: "custom-round-neck-t-shirts", name: "Custom Round Neck T-Shirts", cat: "round-neck-t-shirts", images: ["disc-apparel", "roundneck-ganapati", "ganesh-tshirt", "cat-apparel"], short: "Cotton T-shirts with DTF, screen print or embroidery.", desc: "Soft, durable round-neck T-shirts printed with your logo or artwork. Choose fabric, colour and print method — perfect for teams, events, colleges and merchandise.", tpl: T.apparel(349), bestseller: true, featured: true, pop: 95, tags: ["t-shirt", "tshirt", "apparel"] },
  { slug: "custom-polo-t-shirts", name: "Custom Polo T-Shirts", cat: "polo-t-shirts", images: ["pop-apparel", "polo-ganapati-1", "ganesh-polo-frontback", "promo-team-apparel"], short: "Collared polos with embroidered or printed logos.", desc: "Smart polo T-shirts for corporate teams, staff uniforms and events.", tpl: T.apparel(549, { fabric: ["220 GSM cotton pique", "Dry-fit polyester", "Cotton-poly blend"] }), bestseller: false, pop: 70 },
  { slug: "custom-hoodies", name: "Custom Hoodies", cat: "hoodies", images: ["pc-hoodies", "cat-apparel"], short: "Fleece hoodies with print or embroidery.", desc: "Warm, heavyweight hoodies for teams, colleges and brand merchandise.", tpl: T.apparel(899, { fabric: ["300 GSM fleece", "350 GSM premium fleece"], colours: [["black", "#171717"], ["navy", "#0A2344"], ["grey-melange", "#B8BCC2"], ["white", "#FFFFFF"]] }), pop: 55 },
  { slug: "custom-sweatshirts", name: "Custom Sweatshirts", cat: "sweatshirts", images: ["pc-hoodies"], short: "Crew-neck sweatshirts in cotton fleece.", desc: "Comfortable crew-neck sweatshirts for team merchandise and winter wear.", tpl: T.apparel(749, { fabric: ["280 GSM fleece", "320 GSM premium fleece"] }), pop: 35 },
  { slug: "custom-caps", name: "Custom Caps", cat: "caps", images: ["pc-caps", "cat-apparel"], short: "Embroidered and printed baseball caps.", desc: "Adjustable caps with embroidered or printed logos for teams and promotions.", tpl: T.accessory({ base: 249, colours: [["white", "#FFFFFF"], ["navy", "#0A2344"], ["black", "#171717"], ["beige", "#D9CBB0"]], print: [["embroidery", "Front embroidery"], ["print", "Front print", -30]], min: 10, label: "caps", material: "Cotton twill", gst: 12 }), pop: 45 },
  { slug: "cotton-tote-bags", name: "Cotton Tote Bags", cat: "tote-bags", also: ["corporate-gifts"], images: ["pc-totes", "pop-packaging"], short: "Natural cotton and canvas totes.", desc: "Reusable tote bags for events, retail and gifting with screen or DTF print.", tpl: T.accessory({ base: 189, colours: [["natural", "#EFE6D2"], ["black", "#171717"], ["navy", "#0A2344"]], print: [["screen", "Screen print (1 colour)"], ["dtf", "Full-colour DTF", 40]], min: 25, label: "bags", material: "Cotton canvas", gst: 12 }), pop: 50, tags: ["tote", "bag"] },
  { slug: "laptop-backpacks", name: "Branded Laptop Backpacks", cat: "backpacks", also: ["corporate-gifts"], images: ["cat-apparel", "cat-corporate-gifts"], short: "Laptop backpacks with embroidered or printed logos.", desc: "Durable backpacks with padded laptop compartments for employees and conferences.", tpl: T.quote({ fields: [qf("model", "Model", ["Everyday 15.6 in", "Executive anti-theft", "Travel 20 L"]), qf("branding", "Branding", ["Embroidery", "Screen print", "Rubber patch"])], min: 25, presets: [25, 50, 100], label: "backpacks" }), pop: 30 },
  { slug: "laptop-sleeves", name: "Laptop Sleeves", cat: "laptop-sleeves", images: ["cat-corporate-gifts"], short: "Padded sleeves for 13–15.6 in laptops.", desc: "Neoprene and felt laptop sleeves with printed logos.", tpl: T.accessory({ base: 399, min: 25, label: "sleeves", material: "Neoprene / felt", print: [["print", "Full-colour print"], ["patch", "Leather patch", 60]] }), pop: 15 },
  { slug: "custom-uniforms", name: "Custom Uniforms", cat: "custom-uniforms", images: ["promo-team-apparel", "pop-apparel"], short: "Uniforms for hospitality, retail and staff teams.", desc: "Shirts, aprons, chef coats and staff uniforms tailored to your brand. Share requirements and our team will send fabric options and a quotation.", tpl: T.quote({ fields: [qf("type", "Uniform type", ["Shirts", "T-shirts / polos", "Aprons", "Chef coats", "Jackets"]), qf("branding", "Branding", ["Embroidery", "Print", "Both"])], min: 10, presets: [10, 25, 50, 100], label: "pieces" }), pop: 25 },

  /* ---------------- Corporate gifts ---------------- */
  { slug: "corporate-gift-hampers", name: "Corporate Gift Hampers", cat: "gift-hampers", images: ["hamper-employees", "hamper-clients", "hamper-customers", "hamper-family"], short: "Curated hampers for festivals and milestones.", desc: "Branded gift hampers for Diwali, New Year, client appreciation and milestones. We curate, brand and pack each hamper — share your budget per hamper for a tailored quotation.", tpl: T.quote({ fields: [qf("occasion", "Occasion", ["Diwali / festive", "New Year", "Client appreciation", "Employee milestone", "Other"]), qf("budget", "Budget per hamper", ["Under ₹1,000", "₹1,000–2,500", "₹2,500–5,000", "Above ₹5,000"])], min: 10, presets: [10, 25, 50, 100, 250], label: "hampers" }), featured: true, pop: 85, tags: ["hamper", "diwali", "gift"] },
  { slug: "employee-welcome-kits", name: "Employee Welcome Kits", cat: "welcome-kits", images: ["disc-corporate-gifts", "cat-corporate-gifts", "img-hero"], short: "Onboarding kits with bottle, notebook, pen and more.", desc: "Welcome kits that make day one memorable — choose from bottles, notebooks, T-shirts, mugs and accessories, packed in a branded box.", tpl: T.quote({ fields: [qf("items", "Kit size", ["Essential (3 items)", "Standard (5 items)", "Premium (7+ items)"]), qf("box", "Packaging", ["Branded rigid box", "Kraft mailer box", "Tote bag"])], min: 10, presets: [10, 25, 50, 100], label: "kits" }), pop: 80, tags: ["welcome kit", "onboarding"] },
  { slug: "branded-ceramic-mugs", name: "Branded Ceramic Mugs", cat: "branded-mugs", images: ["disc-drinkware", "disc-corporate-gifts"], short: "330 ml mugs with full-wrap print.", desc: "Glossy ceramic mugs printed with your brand — dishwasher-safe sublimation print.", tpl: T.accessory({ base: 249, colours: [["white", "#FFFFFF"], ["black", "#171717"], ["inner-blue", "#0B68AB"]], print: [["wrap", "Full-wrap sublimation"], ["logo", "Logo print (one side)", -20]], min: 6, presets: [6, 12, 25, 50, 100], label: "mugs", material: "Ceramic 330 ml", gst: 12 }), pop: 60, tags: ["mug"] },
  { slug: "insulated-water-bottles", name: "Insulated Water Bottles", cat: "water-bottles", images: ["disc-drinkware", "disc-corporate-gifts", "personalised-gifts"], short: "Steel bottles with laser-engraved logos.", desc: "Double-walled stainless steel bottles that keep drinks hot or cold, branded by laser engraving or UV print.", tpl: T.accessory({ base: 599, colours: [["navy", "#0A2344"], ["black", "#171717"], ["white", "#FFFFFF"], ["silver", "#C0C4C9"]], min: 10, label: "bottles", material: "Stainless steel 750 ml", gst: 18 }), bestseller: false, pop: 60 },
  { slug: "metal-pens", name: "Engraved Metal Pens", cat: "pens", images: ["disc-corporate-gifts"], short: "Metal ball pens with laser engraving.", desc: "Smooth-writing metal pens engraved with your logo, available with gift boxes.", tpl: T.accessory({ base: 149, min: 25, presets: [25, 50, 100, 250], label: "pens", material: "Metal", print: [["engrave", "Laser engraving"], ["engrave-box", "Engraving + gift box", 60]] }), pop: 35 },
  { slug: "premium-logo-notebooks", name: "Premium Logo Notebooks", cat: "corporate-notebooks", images: ["cat-corporate-gifts", "disc-corporate-gifts", "pc-notepads"], short: "PU leather notebooks with debossed logos.", desc: "A5 notebooks with elastic closures, ribbon markers and debossed or foiled logos.", tpl: T.accessory({ base: 349, colours: [["navy", "#0A2344"], ["black", "#171717"], ["tan", "#A0703F"]], print: [["deboss", "Blind deboss"], ["foil", "Foil deboss", 35], ["uv", "UV colour print", 20]], min: 25, label: "notebooks", material: "PU leather A5", gst: 12 }), pop: 70 },
  { slug: "desk-organisers", name: "Desk Organisers", cat: "desk-accessories", images: ["stationery-stamps"], short: "Pen stands and organisers with your logo.", desc: "Wooden and acrylic desk organisers and pen stands branded for your team.", tpl: T.accessory({ base: 399, min: 10, label: "pieces", material: "Wood / acrylic" }), pop: 20 },
  { slug: "logo-keychains", name: "Logo Keychains", cat: "keychains", images: ["disc-corporate-gifts", "personalised-gifts", "cat-gifts"], short: "Metal and acrylic keychains.", desc: "Keychains engraved or printed with your logo — a compact everyday giveaway.", tpl: T.accessory({ base: 129, min: 25, presets: [25, 50, 100, 250], label: "keychains", material: "Metal / acrylic" }), pop: 30 },
  { slug: "printed-mousepads", name: "Printed Mousepads", cat: "mousepads", images: ["about-services"], short: "Full-colour rubber-base mousepads.", desc: "Smooth fabric-top mousepads with non-slip rubber base.", tpl: T.accessory({ base: 199, min: 10, label: "mousepads", material: "Fabric + rubber", print: [["print", "Full-colour sublimation"]] }), pop: 20 },
  { slug: "executive-gift-sets", name: "Executive Gift Sets", cat: "gift-sets", images: ["disc-corporate-gifts", "cat-corporate-gifts"], short: "Boxed sets with bottle, diary and pen.", desc: "Elegant boxed gift sets that combine a bottle, notebook, pen and keychain with your branding.", tpl: T.quote({ fields: [qf("set", "Set", ["Bottle + diary + pen", "Diary + pen + keychain", "Bottle + mug + diary", "Custom combination"]), qf("box", "Box", ["Black rigid box", "Navy rigid box", "Kraft box"])], min: 10, presets: [10, 25, 50, 100], label: "sets" }), bestseller: true, pop: 75 },
  { slug: "awards-trophies", name: "Awards & Trophies", cat: "awards-trophies", images: ["disc-awards-trophies"], short: "Crystal, acrylic and metal awards.", desc: "Recognition awards with engraved or UV-printed details for annual days and events.", tpl: T.quote({ fields: [qf("material", "Material", ["Crystal", "Acrylic", "Metal & wood"]), qf("height", "Height", ["6 in", "8 in", "10 in", "12 in"])], min: 1, presets: [1, 5, 10, 25], label: "awards" }), pop: 40 },

  /* ---------------- Photo gifts ---------------- */
  { slug: "acrylic-photo-frames", name: "Acrylic Photo Frames", cat: "photo-frames", images: ["cat-gifts", "hamper-family", "disc-photo-gifts"], short: "Crystal-clear acrylic frames with stands.", desc: "Your photo printed on glossy acrylic with a tabletop stand or wall mount.", tpl: T.photo({ sizes: [["6x8", "6 × 8 in", 0.6], ["8x10", "8 × 10 in"], ["12x15", "12 × 15 in", 1.7]], base: 899, material: "5 mm acrylic" }), bestseller: false, pop: 55 },
  { slug: "canvas-prints", name: "Canvas Prints", cat: "canvas-prints", images: ["pc-canvas", "pop-photo-gifts"], short: "Gallery-wrapped canvas on wooden frames.", desc: "Museum-style canvas prints stretched over wooden frames, ready to hang.", tpl: T.photo({ sizes: [["12x16", "12 × 16 in", 0.7], ["16x20", "16 × 20 in"], ["20x30", "20 × 30 in", 1.6], ["24x36", "24 × 36 in", 2.2]], base: 1499, material: "Poly-cotton canvas" }), pop: 50 },
  { slug: "photo-mugs", name: "Photo Mugs", cat: "photo-mugs", images: ["cat-gifts", "disc-photo-gifts", "personalised-gifts"], short: "Ceramic mugs with your photos.", desc: "Personalised mugs printed with photos and messages — a gift for every occasion.", tpl: T.photo({ sizes: [["330ml", "330 ml classic"], ["magic", "Magic (colour-changing)", 1.4]], base: 349, material: "Ceramic" }), bestseller: true, pop: 75, tags: ["mug", "photo gift"] },
  { slug: "hardcover-photo-books", name: "Hardcover Photo Books", cat: "photo-books", images: ["pop-photo-gifts", "pc-photo-prints"], short: "Lay-flat photo books for weddings and travel.", desc: "Hardcover photo books on premium photo paper. Send your photos and our designers can lay them out for you.", tpl: T.photo({ sizes: [["8x8", "8 × 8 in, 20 pages"], ["12x12", "12 × 12 in, 20 pages", 1.8]], base: 1999, material: "Photo paper, hard cover" }), pop: 40 },
  { slug: "photo-prints", name: "Photo Prints", cat: "photo-albums", images: ["pc-photo-prints"], short: "Classic 4 × 6 to 8 × 10 photo prints.", desc: "Photo lab prints on lustre or gloss paper.", tpl: T.photo({ sizes: [["4x6", "4 × 6 in", 0.2], ["5x7", "5 × 7 in", 0.35], ["8x10", "8 × 10 in"]], base: 120, material: "Photo paper", min: 1 }), pop: 30 },
  { slug: "photo-plaques", name: "Photo Plaques", cat: "photo-plaques", images: ["hamper-family", "cat-gifts"], short: "Wooden tabletop photo plaques.", desc: "Photo printed on MDF plaques with a built-in stand.", tpl: T.photo({ sizes: [["6x8", "6 × 8 in"], ["8x10", "8 × 10 in", 1.4]], base: 699, material: "MDF wood" }), pop: 25 },
  { slug: "personalised-gift-set", name: "Personalised Gift Set", cat: "personalised-gifts", images: ["personalised-gifts", "disc-photo-gifts"], short: "Bottle, mug and keychain with a name or photo.", desc: "A ready-to-gift set personalised with a name, message or photo.", tpl: T.photo({ sizes: [["set-3", "3-piece set"], ["set-4", "4-piece set with box", 1.3]], base: 1299, material: "Mixed" }), pop: 35 },
  { slug: "photo-fridge-magnets", name: "Photo Fridge Magnets", cat: "fridge-magnets", images: ["pc-magnets"], short: "Glossy photo magnets in sets.", desc: "Photo and promotional fridge magnets — great for events, real estate and restaurants.", tpl: T.photo({ sizes: [["2.5x3.5", "2.5 × 3.5 in"], ["3x3", "3 × 3 in", 1]], base: 99, material: "Flexible magnet", min: 4 }), pop: 30 },

  /* ---------------- Documents ---------------- */
  { slug: "project-report-printing", name: "Project Report Printing", cat: "project-reports", images: ["why-without", "img-letterhead"], short: "Reports printed and bound to college format.", desc: "Print your project report with soft or hard binding. Upload a final PDF; we print exactly what you send.", tpl: T.documentPrint(220, "Spiral or soft binding"), pop: 30 },
  { slug: "thesis-printing-binding", name: "Thesis Printing & Binding", cat: "thesis-printing", also: ["hardcover-binding"], images: ["pc-certificate", "why-without"], short: "Hardcover thesis with gold-foil title.", desc: "Thesis and dissertation printing with case-bound hardcover and foil-stamped spine and cover.", tpl: T.documentPrint(650, "Hardcover with gold foil"), pop: 30 },
  { slug: "spiral-binding", name: "Spiral Binding", cat: "spiral-binding", images: ["why-without"], short: "Print and spiral-bind documents.", desc: "Spiral binding with clear front and coloured back covers.", tpl: T.documentPrint(120, "Spiral with PVC covers"), pop: 25 },
  { slug: "hardcover-binding", name: "Hardcover Binding", cat: "hardcover-binding", images: ["pc-certificate"], short: "Case-bound books with foil titles.", desc: "Durable hardcover binding for records, reports and archives.", tpl: T.documentPrint(550, "Hardcover case binding"), pop: 15 },
  { slug: "certificate-printing", name: "Certificate Printing", cat: "certificates", images: ["pc-certificate"], short: "Certificates on textured or parchment paper.", desc: "Certificates of achievement, participation and appreciation on premium stock, with optional foil seals.", tpl: T.paperSheet({ sizes: [["a4", "A4 (210 × 297 mm)"], ["letter", "Letter (8.5 × 11 in)"]], base: 35, minQty: 10, label: "certificates" }), pop: 40 },
  { slug: "booklets-catalogues", name: "Booklets & Catalogues", cat: "booklets", images: ["img-brochure", "cat-marketing"], short: "Saddle-stitched or perfect-bound booklets.", desc: "Product catalogues, company profiles and event booklets.", tpl: T.booklet(65), pop: 40 },
  { slug: "manuals-handbooks", name: "Manuals & Handbooks", cat: "manuals", images: ["why-without"], short: "SOPs, manuals and training handbooks.", desc: "Print product manuals and handbooks in A5 or A4 with durable binding.", tpl: T.booklet(55, "copies"), pop: 15 },
  { slug: "presentation-printing", name: "Presentation Printing", cat: "presentation-documents", images: ["img-letterhead", "disc-business-stationery"], short: "Pitch decks and proposals, bound and ready.", desc: "Colour presentation printing with wiro binding and clear covers for meetings.", tpl: T.documentPrint(180, "Wiro with clear cover"), pop: 15 },
  { slug: "academic-posters", name: "Academic & Research Posters", cat: "academic-posters", images: ["pc-posters"], short: "Conference posters in A1 and A0.", desc: "Research posters printed on matte paper or fabric for conferences.", tpl: T.largeFormat({ sizes: [["a1", "A1 (594 × 841 mm)"], ["a0", "A0 (841 × 1189 mm)", 1.8]], base: 450, material: "Matte poster paper" }), pop: 15 },

  /* ---------------- Signage ---------------- */
  { slug: "acrylic-logo-signs", name: "Acrylic Logo Signs", cat: "acrylic-signage", images: ["pop-marketing-signs", "cat-signage", "contact-office2"], short: "UV-printed or 3D acrylic reception signs.", desc: "Premium acrylic logo signs with standoff mounts for receptions, cabins and stores. Share your wall size and we will propose dimensions and a quotation.", tpl: T.quote({ fields: [qf("type", "Type", ["UV-printed flat acrylic", "3D raised letters", "Backlit LED"]), qf("size", "Approx. size", ["2 × 1 ft", "3 × 1.5 ft", "4 × 2 ft", "Custom"]), qf("install", "Installation", ["Delivery only", "Delivery + installation (where available)"])], min: 1, presets: [1, 2, 5], label: "signs", material: "Acrylic", filters: { material: ["Acrylic"], printing: ["UV print"] } }), bestseller: false, pop: 45 },
  { slug: "office-name-plates", name: "Office Name Plates", cat: "office-name-plates", images: ["contact-office2", "about-hero"], short: "Door and desk name plates.", desc: "Acrylic, brushed metal and wooden name plates for cabins and desks.", tpl: T.accessory({ base: 699, min: 1, presets: [1, 5, 10, 25], label: "plates", material: "Acrylic / metal", print: [["uv", "UV print"], ["engrave", "Engraving", 150]] }), pop: 35 },
  { slug: "directional-signs", name: "Directional Signs", cat: "directional-signage", images: ["cat-signage"], short: "Wayfinding signs for offices and campuses.", desc: "Consistent wayfinding systems for offices, hospitals, schools and malls.", tpl: T.quote({ fields: [qf("type", "Type", ["Wall-mounted", "Hanging", "Projecting", "Floor stand"]), qf("material", "Material", ["Acrylic", "ACP", "Sunboard"])], min: 1, presets: [1, 5, 10, 25], label: "signs" }), pop: 20 },
  { slug: "roll-up-standees", name: "Roll-up Standees", cat: "roll-up-standees", also: ["marketing-promotions"], images: ["img-standee", "cat-events"], short: "Portable roll-up banners with carry bag.", desc: "Aluminium roll-up stand with printed banner and carry bag — sets up in a minute.", tpl: T.largeFormat({ sizes: [["2.5x6", "2.5 × 6 ft"], ["3x6", "3 × 6 ft", 1.15]], base: 2200, material: "Matte PVC banner", label: "standees" }), pop: 60, tags: ["standee", "roll up"] },
  { slug: "outdoor-flex-banners", name: "Outdoor Flex Banners", cat: "flex-banners", images: ["pc-flex-banner"], short: "Weather-resistant flex for outdoor use.", desc: "Flex banners priced per piece in standard sizes — custom sizes on request.", tpl: T.largeFormat({ sizes: [["4x3", "4 × 3 ft"], ["6x4", "6 × 4 ft", 2], ["10x4", "10 × 4 ft", 3.3]], base: 380, material: "Star flex" }), pop: 30 },
  { slug: "vinyl-wall-stickers", name: "Vinyl Wall & Glass Stickers", cat: "vinyl-stickers", images: ["cat-stickers", "cat-retail"], short: "Printed vinyl for walls, floors and glass.", desc: "Removable or permanent vinyl graphics with lamination.", tpl: T.largeFormat({ sizes: [["2x2", "2 × 2 ft", 0.5], ["4x3", "4 × 3 ft"], ["6x4", "6 × 4 ft", 2]], base: 650, material: "Printed vinyl" }), pop: 20 },
  { slug: "window-graphics", name: "Window Graphics", cat: "window-graphics", images: ["cat-retail"], short: "Frosted and printed window films.", desc: "Shopfront window graphics, privacy frosting and one-way vision films.", tpl: T.quote({ fields: [qf("type", "Type", ["Frosted vinyl", "Full-colour print", "One-way vision"]), qf("area", "Approx. area", ["Up to 20 sq ft", "20–50 sq ft", "50–100 sq ft", "100+ sq ft"])], min: 1, presets: [1], label: "jobs" }), pop: 20 },
  { slug: "sunboard-display-boards", name: "Sunboard Display Boards", cat: "display-boards", images: ["about-hero", "cat-signage"], short: "Printed sunboard for walls and events.", desc: "Lightweight printed sunboard and foam boards for posters, photo walls and events.", tpl: T.largeFormat({ sizes: [["a3", "A3", 0.4], ["2x3", "2 × 3 ft"], ["3x4", "3 × 4 ft", 1.8]], base: 750, material: "5 mm sunboard" }), pop: 20 },
];
