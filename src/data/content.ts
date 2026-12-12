import type { SolutionContent } from "@/lib/db/schema";

const img = (n: string) => `/images/${n}.webp`;

export type SolutionSeed = {
  slug: string;
  name: string;
  shortName: string;
  summary: string;
  image: string;
  products: string[];
  content: SolutionContent;
};

export const solutionSeeds: SolutionSeed[] = [
  {
    slug: "startup-branding",
    name: "Startup Branding",
    shortName: "Startups",
    summary: "Launch-ready stationery, merch and packaging for new brands.",
    image: img("img-hero"),
    products: ["standard-business-cards", "letterheads", "custom-round-neck-t-shirts", "employee-welcome-kits", "roll-up-standees", "custom-product-labels", "premium-logo-notebooks", "promotional-stickers"],
    content: {
      heroTitle: "Launch with a brand that looks established from day one.",
      heroText: "From your first business card to your first investor meeting, get every printed touchpoint designed and produced in one place.",
      intro: "New companies need many things at once — and they all need to look like they belong to the same brand. Avora Print combines Avora Brands' in-house design team with production, so your logo, colours and messaging stay consistent across stationery, merch and launch material.",
      useCases: [
        { title: "Founders' first kit", text: "Business cards, letterheads, email-ready letterhead PDFs and a branded notebook for meetings.", image: img("img-business-cards") },
        { title: "Team & culture", text: "T-shirts, hoodies and welcome kits that make early hires feel part of something.", image: img("promo-team-apparel") },
        { title: "Launch events & demo days", text: "Roll-up standees, flyers, stickers and lanyards for pitch events and product launches.", image: img("img-standee") },
      ],
      benefits: [
        { title: "Design + print in one place", text: "Our creative team can design or refine your artwork before it goes to print." },
        { title: "Start small", text: "Many products are available in small quantities so you can test before scaling." },
        { title: "Consistent identity", text: "We keep your brand files on record so reorders always match." },
        { title: "One point of contact", text: "A single team to coordinate stationery, merch and packaging." },
      ],
      faqs: [
        { q: "We only have a logo. Can you help with the rest?", a: "Yes. Our design team can build business cards, letterheads and launch material from your logo and brand colours. Request design help on any product or use the Custom Design form." },
        { q: "Can we order small quantities first?", a: "Many products start at low minimum quantities — the minimum is shown on every product page." },
      ],
      gallery: [img("img-brand"), img("cat-business-essentials"), img("disc-corporate-gifts")],
    },
  },
  {
    slug: "restaurant-cafe-printing",
    name: "Restaurant & Cafe Printing",
    shortName: "Cafes & Restaurants",
    summary: "Menus, table tents, takeaway packaging and staff uniforms.",
    image: img("cat-restaurant"),
    products: ["menu-cards", "table-tents", "food-takeaway-boxes", "kraft-paper-bags", "custom-product-labels", "custom-uniforms", "flyers-leaflets", "custom-packing-tape"],
    content: {
      heroTitle: "Print that makes every table, takeaway and counter feel on-brand.",
      heroText: "Menus that survive service, packaging that travels well, and uniforms your team is proud to wear.",
      intro: "Food businesses go through printed material fast — menus get spills, offers change weekly and takeaway volumes grow. We help cafes, restaurants, bakeries and cloud kitchens keep everything consistent and easy to reorder.",
      useCases: [
        { title: "Dine-in", text: "Laminated menus, table tents with QR codes, coasters and danglers for offers.", image: img("cat-restaurant") },
        { title: "Takeaway & delivery", text: "Food-grade boxes, kraft bags, sticker seals and thank-you cards for delivery orders.", image: img("pc-kraft-bags") },
        { title: "Staff & storefront", text: "Aprons, caps, uniforms, signage and window graphics.", image: img("cat-retail") },
      ],
      benefits: [
        { title: "Wipe-clean finishes", text: "Lamination options that stand up to busy service." },
        { title: "Food-grade materials", text: "Food-safe board options for packaging that touches food." },
        { title: "Easy reorders", text: "Your past orders stay in your account to reorder in a click." },
        { title: "Seasonal menu help", text: "Our designers can update prices and dishes when your menu changes." },
      ],
      faqs: [
        { q: "Can you update our existing menu design?", a: "Yes — share your current menu and the changes, and our design team will prepare a proof for approval before printing." },
        { q: "Is your food packaging food-safe?", a: "We offer food-grade board options for packaging in direct contact with food. Mention your use case and our team will recommend the right material." },
      ],
      gallery: [img("pc-flyers"), img("cat-packaging"), img("pc-circle-labels")],
    },
  },
  {
    slug: "ecommerce-packaging",
    name: "E-commerce Packaging",
    shortName: "E-commerce",
    summary: "Mailer boxes, labels, inserts and tape for D2C brands.",
    image: img("pop-packaging"),
    products: ["ecommerce-mailer-boxes", "custom-product-boxes", "custom-product-labels", "thank-you-cards", "custom-packing-tape", "corrugated-shipping-boxes", "printed-pouches", "hang-tags"],
    content: {
      heroTitle: "Turn every delivery into a brand moment.",
      heroText: "Mailer boxes, labels, inserts and tape designed for D2C brands that care about the unboxing.",
      intro: "For online brands, the package is the storefront. We help D2C and marketplace sellers design packaging that protects products, looks great on camera and stays within budget as you scale.",
      useCases: [
        { title: "Unboxing experience", text: "Printed mailers, tissue, stickers and thank-you cards that customers share.", image: img("pc-tissue") },
        { title: "Product packaging", text: "Folding cartons, pouches and labels for retail-ready products.", image: img("labels-packaging") },
        { title: "Shipping", text: "Corrugated boxes and branded tape for safe, recognisable deliveries.", image: img("cat-labels") },
      ],
      benefits: [
        { title: "Structural guidance", text: "We help choose box style and board strength for your product." },
        { title: "Mockups before production", text: "See your design on a digital mockup before you approve." },
        { title: "Scales with you", text: "Start with smaller runs and move to bulk pricing as volumes grow." },
        { title: "Matching inserts", text: "Labels, cards and tape that match the box design." },
      ],
      faqs: [
        { q: "Do you provide box dielines?", a: "Yes. Once you confirm a size and style, our team shares a dieline for your designer — or our designers can create the artwork for you." },
        { q: "What is the minimum order for custom boxes?", a: "Minimums depend on box style and printing method. Each product page shows the starting quantity; request a quote for exact pricing." },
      ],
      gallery: [img("disc-packaging"), img("cat-packaging"), img("pc-circle-labels")],
    },
  },
  {
    slug: "corporate-office-printing",
    name: "Corporate Office Printing",
    shortName: "Corporate Offices",
    summary: "Stationery, ID cards, signage and employee kits for offices.",
    image: img("about-hero"),
    products: ["standard-business-cards", "letterheads", "pvc-id-cards", "printed-lanyards", "employee-welcome-kits", "office-name-plates", "acrylic-logo-signs", "corporate-diaries"],
    content: {
      heroTitle: "Everything your office prints, managed by one reliable partner.",
      heroText: "Business cards for new joiners, ID cards, signage, diaries and welcome kits — with brand consistency across teams.",
      intro: "Admin, HR and marketing teams juggle many printing vendors. Avora Print brings business stationery, employee merchandise and office signage together with clear quotations and a single point of contact.",
      useCases: [
        { title: "HR & onboarding", text: "Welcome kits, ID cards, lanyards and business cards for every new joiner.", image: img("disc-corporate-gifts") },
        { title: "Office branding", text: "Reception acrylic signs, name plates, wayfinding and wall graphics.", image: img("contact-office2") },
        { title: "Everyday stationery", text: "Letterheads, envelopes, folders, notepads and diaries.", image: img("disc-business-stationery") },
      ],
      benefits: [
        { title: "Brand guidelines respected", text: "We keep approved templates on file so new orders match." },
        { title: "GST invoices", text: "Add your company GSTIN at checkout for business invoices." },
        { title: "Bulk & recurring orders", text: "Quotations for annual requirements and repeat orders." },
        { title: "Design support", text: "Templates for new employee cards can be prepared by our team." },
      ],
      faqs: [
        { q: "Can you print business cards for several employees at once?", a: "Yes. Share a spreadsheet of names and details with your approved template, and we will prepare proofs for each card." },
        { q: "Do you provide GST invoices?", a: "Yes. Enter your company name and GSTIN at checkout and they appear on your invoice." },
      ],
      gallery: [img("cat-business-essentials"), img("pc-id-cards"), img("pop-marketing-signs")],
    },
  },
  {
    slug: "education-campus-printing",
    name: "Education & Campus Printing",
    shortName: "Education",
    summary: "Certificates, ID cards, notebooks, reports and campus merch.",
    image: img("pc-certificate"),
    products: ["certificate-printing", "pvc-id-cards", "custom-notebooks", "project-report-printing", "thesis-printing-binding", "custom-round-neck-t-shirts", "posters", "academic-posters"],
    content: {
      heroTitle: "Printing for schools, colleges and student communities.",
      heroText: "From admissions brochures to convocation certificates, fest T-shirts and thesis binding.",
      intro: "Educational institutions print all year: prospectuses, ID cards, certificates, event material and merchandise. Students need reports and theses printed correctly the first time. We support both.",
      useCases: [
        { title: "Institutions", text: "Prospectus booklets, ID cards, certificates, notebooks and signage.", image: img("pc-id-cards") },
        { title: "Students", text: "Project reports, thesis binding and research posters.", image: img("why-without") },
        { title: "Clubs & fests", text: "Fest T-shirts, hoodies, badges, posters and standees.", image: img("cat-events") },
      ],
      benefits: [
        { title: "Print exactly what you send", text: "Documents are printed from your final PDF without changes." },
        { title: "Batch ID cards", text: "Variable-data printing for names, photos and roll numbers." },
        { title: "Merch for every size", text: "Size-mix ordering for team and fest apparel." },
        { title: "Certificate finishing", text: "Textured stock and foil seals for convocations." },
      ],
      faqs: [
        { q: "What file format should I use for a thesis?", a: "Upload a final PDF with fonts embedded. Check margins required by your university before uploading." },
        { q: "Can you print student ID cards with photos?", a: "Yes. Share the design and a spreadsheet with photo file names; we prepare proofs before printing the batch." },
      ],
      gallery: [img("pc-certificate"), img("pc-posters"), img("cat-stationery")],
    },
  },
  {
    slug: "events-promotions",
    name: "Events & Promotions",
    shortName: "Events",
    summary: "Standees, banners, badges, lanyards and giveaways.",
    image: img("cat-events"),
    products: ["roll-up-standees", "vinyl-banners", "printed-lanyards", "button-badges", "flyers-leaflets", "cotton-tote-bags", "event-invitations", "promotional-stickers"],
    content: {
      heroTitle: "Make your event impossible to miss.",
      heroText: "Stall branding, standees, badges, lanyards and giveaways — coordinated and delivered for the big day.",
      intro: "Events have fixed dates and many moving parts. Share your event date early and our team will plan artwork, proofs and production so everything arrives on time.",
      useCases: [
        { title: "Exhibition stalls", text: "Roll-up standees, backdrops, table covers and brochures.", image: img("img-standee") },
        { title: "Delegates", text: "ID badges, lanyards, notebooks, pens and tote bags.", image: img("pc-id-cards") },
        { title: "Giveaways", text: "Stickers, badges, T-shirts and branded merchandise.", image: img("cat-stickers") },
      ],
      benefits: [
        { title: "Date-driven planning", text: "Tell us your event date and we plan proofing and production around it." },
        { title: "One coordinated order", text: "Print and merchandise from a single team." },
        { title: "Design on short notice", text: "Our creative team can adapt your campaign artwork across formats." },
        { title: "Bulk quotations", text: "Clear quotations for multi-item event requirements." },
      ],
      faqs: [
        { q: "How early should we order for an event?", a: "As early as possible. Share your event date in the bulk enquiry form and our team will confirm a realistic schedule before you order." },
      ],
      gallery: [img("cat-events"), img("pc-flex-banner"), img("pc-posters")],
    },
  },
  {
    slug: "retail-fashion-branding",
    name: "Retail & Fashion Branding",
    shortName: "Retail & Fashion",
    summary: "Hang tags, bags, labels, signage and in-store POS.",
    image: img("cat-retail"),
    products: ["hang-tags", "kraft-paper-bags", "custom-product-labels", "thank-you-cards", "window-graphics", "danglers", "custom-packing-tape", "acrylic-logo-signs"],
    content: {
      heroTitle: "Brand every shelf, tag and shopping bag.",
      heroText: "Hang tags, carry bags, labels and in-store displays for boutiques, fashion labels and retail stores.",
      intro: "In retail and fashion, small details — a well-made tag, a sturdy bag, a clean window display — signal quality. We help boutiques and labels get those details right.",
      useCases: [
        { title: "Product branding", text: "Hang tags, woven-look labels, stickers and tissue.", image: img("cat-packaging") },
        { title: "Checkout", text: "Paper bags, thank-you cards and loyalty cards.", image: img("pc-kraft-bags") },
        { title: "In-store", text: "Danglers, window graphics, standees and acrylic signs.", image: img("cat-retail") },
      ],
      benefits: [
        { title: "Premium finishes", text: "Foil, emboss and spot UV options for luxury details." },
        { title: "Coordinated sets", text: "Tags, bags and labels designed as one family." },
        { title: "Seasonal campaigns", text: "Fast artwork updates for sales and new collections." },
        { title: "Store rollouts", text: "Quotations for multi-store signage and POS." },
      ],
      faqs: [{ q: "Can you match our brand Pantone colours?", a: "For offset jobs we can print to Pantone references. Digital jobs are printed in CMYK; our team will advise on the closest match." }],
      gallery: [img("cat-retail"), img("pc-kraft-bags"), img("cat-labels")],
    },
  },
  {
    slug: "retail-store-printing",
    name: "Retail Store Printing",
    shortName: "Retail Businesses",
    summary: "Shelf talkers, price labels, carry bags and store signage.",
    image: img("cat-retail"),
    products: ["barcode-mrp-labels", "danglers", "kraft-paper-bags", "window-graphics", "posters", "discount-loyalty-cards", "directional-signs", "vinyl-banners"],
    content: {
      heroTitle: "Retail print that helps customers find, choose and come back.",
      heroText: "Price and barcode labels, shelf danglers, offer posters, carry bags and loyalty cards for supermarkets, pharmacies and neighbourhood stores.",
      intro: "Busy stores need print that works hard: clear pricing, visible offers, durable labels and bags customers reuse. We supply recurring retail print with consistent branding across counters and branches.",
      useCases: [
        { title: "Pricing & compliance", text: "Barcode, MRP and shelf labels on rolls or sheets.", image: img("cat-stickers") },
        { title: "Offers & visibility", text: "Danglers, posters, window graphics and banners for promotions.", image: img("cat-retail") },
        { title: "Checkout & loyalty", text: "Carry bags, loyalty cards and bill books.", image: img("pc-kraft-bags") },
      ],
      benefits: [
        { title: "Recurring supply", text: "Reorder labels and bags from your account in a few clicks." },
        { title: "Multi-branch consistency", text: "One approved design used across every store." },
        { title: "Fast offer updates", text: "Our designers adapt offer artwork for each campaign." },
        { title: "Bulk quotations", text: "Better pricing for regular volumes." },
      ],
      faqs: [{ q: "Can you print barcode labels from our product list?", a: "Yes. Share a spreadsheet with codes and prices; we generate barcodes and send a proof before printing." }],
      gallery: [img("cat-retail"), img("cat-stickers"), img("pc-posters")],
    },
  },
  {
    slug: "hospitality-printing",
    name: "Hospitality Printing",
    shortName: "Hotels & Hospitality",
    summary: "Room collateral, signage, amenities packaging and uniforms.",
    image: img("hamper-clients"),
    products: ["branded-notepads", "office-name-plates", "directional-signs", "custom-uniforms", "luxury-rigid-boxes", "custom-product-labels", "menu-cards", "corporate-gift-hampers"],
    content: {
      heroTitle: "Hospitality print that feels as considered as your service.",
      heroText: "In-room stationery, wayfinding, amenities packaging, menus and staff uniforms for hotels and resorts.",
      intro: "Guests notice the details — notepads by the bed, the welcome card, signage that's easy to follow. We help hotels, resorts and service apartments deliver a consistent branded experience.",
      useCases: [
        { title: "In-room", text: "Notepads, welcome cards, door hangers and amenity labels.", image: img("pc-notepads") },
        { title: "Property", text: "Wayfinding, room numbers, acrylic signs and display boards.", image: img("cat-signage") },
        { title: "F&B and gifting", text: "Menus, table tents, welcome hampers and packaging.", image: img("hamper-clients") },
      ],
      benefits: [
        { title: "Premium stock", text: "Textured and heavy papers for a luxury feel." },
        { title: "Consistent rollouts", text: "Matching collateral across properties." },
        { title: "Design support", text: "Templates prepared by our in-house team." },
        { title: "Reorder-friendly", text: "Past orders saved for quick replenishment." },
      ],
      faqs: [{ q: "Can you supply for multiple properties?", a: "Yes. Share the list of properties and quantities in a bulk enquiry and our team will prepare a consolidated quotation." }],
      gallery: [img("hamper-clients"), img("contact-office2"), img("pc-notepads")],
    },
  },
  {
    slug: "salon-beauty-printing",
    name: "Salon & Beauty Business Printing",
    shortName: "Salon & Spa",
    summary: "Price lists, gift vouchers, labels and loyalty cards.",
    image: img("img-graphic"),
    products: ["standard-business-cards", "discount-loyalty-cards", "custom-product-labels", "menu-cards", "custom-uniforms", "printed-pouches", "kraft-paper-bags", "posters"],
    content: {
      heroTitle: "Beautiful print for beauty, salon and spa brands.",
      heroText: "Service menus, gift vouchers, loyalty cards, product labels and retail bags that match your aesthetic.",
      intro: "Salons, spas and beauty brands live on presentation. We help you create elegant service menus, appointment and loyalty cards, product labels for retail shelves and packaging that feels premium.",
      useCases: [
        { title: "Front desk", text: "Service menus, price lists, appointment and loyalty cards.", image: img("img-graphic") },
        { title: "Retail products", text: "Labels, pouches, cartons and bags for in-house products.", image: img("labels-packaging") },
        { title: "Promotions", text: "Gift vouchers, flyers and posters for offers.", image: img("pc-posters") },
      ],
      benefits: [
        { title: "Elegant finishes", text: "Soft-touch lamination and foil highlights." },
        { title: "Waterproof labels", text: "Vinyl labels suited to bottles and jars." },
        { title: "Design help", text: "Our designers can create a matching set of collateral." },
        { title: "Small runs", text: "Order the quantity you need for each campaign." },
      ],
      faqs: [{ q: "Which label material suits cosmetic bottles?", a: "Waterproof vinyl or transparent labels work best for products that may get wet. Our team can recommend options based on your container." }],
      gallery: [img("img-graphic"), img("pc-circle-labels"), img("pc-foil-card")],
    },
  },
];

/* ------------------------------------------------------------------ */

export const faqSeeds: { question: string; answer: string; topic: string; showOnHome?: boolean }[] = [
  { topic: "Orders", showOnHome: true, question: "Is there a minimum order quantity?", answer: "Yes, minimums depend on the product and printing method. The minimum quantity is shown in the quantity selector on every product page. For larger runs, use Bulk Orders to get a custom quotation." },
  { topic: "Customisation", showOnHome: true, question: "Can I customise sizes, materials and finishes?", answer: "Each product page lists the options available for that product — such as paper, finish, size, colour or print method. If you need something not listed, use Request Custom Design or Bulk Orders and our team will check feasibility." },
  { topic: "Artwork", showOnHome: true, question: "Which design file formats can I upload?", answer: "You can upload PDF, PNG, JPG/JPEG, SVG, AI and EPS files up to the size limit shown on the upload box. Print-ready PDFs with 3 mm bleed and fonts outlined or embedded give the best results." },
  { topic: "Artwork", showOnHome: true, question: "I don't have a design. Can you help?", answer: "Yes. Avora Print is backed by Avora Brands' in-house creative team. Choose 'Request design help' on a product or submit the Custom Design form with your requirements and references." },
  { topic: "Artwork", showOnHome: true, question: "Will I see a proof before printing?", answer: "Our team reviews every uploaded file. When changes are needed or a design is created for you, we send a digital proof. Production starts only after you approve the proof where approval is required." },
  { topic: "Payment", showOnHome: true, question: "What payment methods do you accept?", answer: "Online payments are processed securely through Razorpay and support UPI, credit and debit cards, net banking and wallets where available. We never store your card details." },
  { topic: "Delivery", showOnHome: true, question: "Do you deliver across India?", answer: "We ship to serviceable pincodes across India through our courier partners. Delivery charges and options are shown at checkout before you pay." },
  { topic: "Orders", showOnHome: true, question: "How do bulk and corporate orders work?", answer: "Submit the Bulk Orders form with your product, quantity, delivery location and date. Our team reviews it, may call to clarify, and sends a quotation. You can also message us on WhatsApp." },
  { topic: "Support", showOnHome: true, question: "What if my order arrives damaged or misprinted?", answer: "Contact us within 48 hours of delivery with photos of the issue and your order number. If the product is damaged in transit or differs from the approved proof, we will arrange a reprint or replacement as per our Return & Replacement Policy." },
  { topic: "Orders", question: "How can I track my order?", answer: "Use Track Order with your order number and the email or phone used at checkout, or view the timeline in My Account → Orders." },
  { topic: "Orders", question: "Can I reorder something I bought before?", answer: "Yes. Open the order in My Account and choose Reorder to add the same products and options to your cart. You can upload new artwork if needed." },
  { topic: "Payment", question: "Do you provide GST invoices?", answer: "Yes. Add your company name and GSTIN at checkout to receive a GST invoice." },
  { topic: "Artwork", question: "What resolution should my images be?", answer: "Use 300 DPI at the final print size. Low-resolution images can print blurry; our team will flag this during artwork review." },
  { topic: "Delivery", question: "Can I change my delivery address after ordering?", answer: "Contact us as soon as possible. We can usually update the address before the order is dispatched." },
];

/* ------------------------------------------------------------------ */

export const pageSeeds: { slug: string; title: string; body: string }[] = [
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    body: `Last updated: please review and update this policy before launch.

## Where we deliver
We ship to serviceable pincodes across India through courier partners. If a pincode is not serviceable, our team will contact you to arrange an alternative.

## When your order ships
Printed products are made to order. Production begins after payment is confirmed and, where required, after you approve your artwork proof. Production time varies by product and quantity; where configured, an estimate is shown on the product page.

## Delivery charges
Delivery charges are calculated at checkout based on the delivery method selected. Any free-delivery threshold, if offered, is shown in the cart.

## Tracking
Once dispatched, the courier name and tracking number are added to your order. You can follow progress in My Account or on the Track Order page.

## Delays
Courier delays, public holidays and events outside our control can affect delivery times. We will keep you informed if we expect a delay.`,
  },
  {
    slug: "return-policy",
    title: "Return & Replacement Policy",
    body: `Last updated: please review and update this policy before launch.

Because every product is printed to your specification, we cannot accept returns for change of mind. We do stand behind our work.

## Eligible for replacement or reprint
- Products damaged during transit.
- Products that differ materially from the approved proof (wrong text, wrong colours outside normal print tolerance, wrong product).
- Missing items from your order.

## How to raise a request
- Contact us within 48 hours of delivery.
- Share your order number and clear photos of the issue and the packaging.
- Our team will review and respond with a resolution.

## Not eligible
- Errors present in artwork or text that you approved.
- Minor colour variation between screen and print, and between print runs.
- Low-resolution images supplied by the customer after we flagged them.

## Refunds
Approved refunds are processed to the original payment method. Timelines depend on your bank and payment provider.`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    body: `Last updated: please have this policy reviewed before launch.

Avora Print is operated by Avora Brands. This policy explains what we collect and how we use it.

## Information we collect
- Contact details you provide: name, email, phone number and addresses.
- Order details, artwork and files you upload.
- Enquiries and messages you send us.
- Basic technical information such as browser type, needed to run the website securely.

## How we use it
- To process orders, print your products and deliver them.
- To send order updates, proofs and invoices.
- To respond to enquiries and provide support.
- To send newsletters only if you subscribe; you can unsubscribe at any time.

## Payments
Payments are processed by Razorpay. We do not store your card details.

## Your files
Uploaded artwork is used only to fulfil your order and is accessible only to you and our authorised team.

## Your choices
You can update your profile and addresses in My Account, or contact us to request deletion of your account data, subject to legal record-keeping requirements.

## Contact
Questions about privacy? Write to us at the email listed on our Contact page.`,
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    body: `Last updated: please have these terms reviewed before launch.

## Orders
By placing an order you confirm that you have the right to use all artwork, logos and content supplied. Orders are accepted once payment is confirmed or, for quotation orders, once the quotation is accepted.

## Artwork and proofs
You are responsible for checking spelling, content and layout in your artwork and in any proof we send. Production starts after approval where approval is required.

## Pricing
Prices are shown in Indian Rupees. Taxes and delivery charges are shown at checkout. Quotations are valid for the period stated on the quotation.

## Colour and tolerances
Printed colours may vary slightly from on-screen colours and between print runs. Cutting and folding have small mechanical tolerances.

## Cancellations
Orders can be cancelled before production begins. Once production has started, cancellation may not be possible.

## Liability
Our liability is limited to the value of the affected order.

## Contact
For questions about these terms, contact us through the Contact page.`,
  },
  {
    slug: "about",
    title: "About Avora Print",
    body: `Avora Print is the printing and customisation arm of Avora Brands — a creative studio that builds brands through design, websites, video and print.`,
  },
];

/* ------------------------------------------------------------------ */

/**
 * Site settings. Contact details are taken from Avora Brands' published website.
 * Shipping and tax numbers are starting values to be confirmed in Admin → Settings.
 */
export const settingSeeds: Record<string, unknown> = {
  contact: {
    phone: "+91 90194 40645",
    whatsapp: "919019440645",
    email: "hello.avorabrands@gmail.com",
    hours: "Monday – Saturday, 9:00 AM – 6:00 PM",
    address: "HSR Layout, Bengaluru, Karnataka 560102",
    secondaryAddress: "Kuravanka, Madanapalle, Andhra Pradesh",
    instagram: "https://www.instagram.com/avorabrands",
    linkedin: "https://www.linkedin.com/company/124923992/",
  },
  announcements: [
    { text: "Premium printing for growing brands.", href: "/products" },
    { text: "Custom printing solutions delivered across India.", href: "/shipping-policy" },
    { text: "Bulk orders? Get a customised quotation.", href: "/bulk-orders" },
    { text: "Need help? Talk to our printing experts.", href: "/contact" },
  ],
  shipping: {
    methods: [
      { id: "standard", label: "Standard delivery", description: "Tracked courier to serviceable pincodes across India.", fee: 99, freeAbove: 1999, enabled: true },
      { id: "express", label: "Express delivery", description: "Priority courier where available. Our team confirms serviceability.", fee: 249, freeAbove: null, enabled: true },
      { id: "pickup", label: "Collect from studio (Bengaluru)", description: "Pick up from our HSR Layout studio by appointment.", fee: 0, freeAbove: null, enabled: true },
    ],
  },
  tax: { pricesIncludeTax: false, defaultGstRate: 18, gstin: "" },
  uploads: { maxSizeMb: 50, allowed: ["pdf", "png", "jpg", "jpeg", "svg", "ai", "eps"] },
  pricingReviewed: false,
  homepage: {
    featuredCategorySlugs: ["business-cards", "letterheads", "brochures", "product-labels", "custom-packaging-boxes", "round-neck-t-shirts", "welcome-kits", "photo-gifts", "posters", "id-cards", "notebooks", "acrylic-signage"],
    showReviews: true,
  },
};
