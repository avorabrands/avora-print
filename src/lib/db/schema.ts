import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  serial,
  uuid,
  primaryKey,
  index,
  uniqueIndex,
  numeric,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/* Shared JSON types                                                    */
/* ------------------------------------------------------------------ */

export type ImageRef = { url: string; alt: string };
export type Spec = { label: string; value: string };

/** One selectable value of a product option. Price effects are optional. */
export type OptionChoice = {
  value: string;
  label: string;
  /** Added to the per-unit price (INR). */
  unitDelta?: number;
  /** Multiplies the per-unit base price (e.g. 1.2 = +20%). */
  multiplier?: number;
  /** One-time charge added once per line (setup, die, plate). */
  flat?: number;
  hint?: string;
  swatch?: string;
};

export type ProductOption = {
  key: string;
  label: string;
  type: "select" | "radio" | "swatch";
  required?: boolean;
  help?: string;
  choices: OptionChoice[];
};

export type QuantityConfig = {
  min: number;
  max?: number;
  step?: number;
  presets?: number[];
  unitLabel?: string;
};

/** Unit price is taken from the highest tier whose min <= quantity. */
export type PricingConfig = {
  tiers: { min: number; unitPrice: number }[];
  setupFee?: number;
};

export type ProductFilters = {
  material?: string[];
  size?: string[];
  printing?: string[];
  finish?: string[];
  orientation?: string[];
};

export type Address = {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  company?: string;
  gstin?: string;
};

/* ------------------------------------------------------------------ */
/* Users, sessions                                                      */
/* ------------------------------------------------------------------ */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    company: text("company"),
    gstin: text("gstin"),
    passwordHash: text("password_hash").notNull(),
    /** Google account id ("sub") for "Continue with Google". Null for email-only accounts. */
    googleSub: text("google_sub"),
    /** customer | admin | manager | designer | support */
    role: text("role").notNull().default("customer"),
    isActive: boolean("is_active").notNull().default(true),
    resetTokenHash: text("reset_token_hash"),
    resetExpires: timestamp("reset_expires", { withTimezone: true }),
    marketingOptIn: boolean("marketing_opt_in").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email), uniqueIndex("users_google_sub_idx").on(t.googleSub)],
);

export const sessions = pgTable(
  "sessions",
  {
    /** sha256 of the opaque cookie token */
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    userAgent: text("user_agent"),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  label: text("label").notNull().default("Office"),
  data: jsonb("data").$type<Address>().notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Catalogue                                                            */
/* ------------------------------------------------------------------ */

export const categories = pgTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    parentId: integer("parent_id"),
    tagline: text("tagline"),
    description: text("description"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    image: text("image"),
    bannerImage: text("banner_image"),
    sortOrder: integer("sort_order").notNull().default(0),
    isFeatured: boolean("is_featured").notNull().default(false),
    showInNav: boolean("show_in_nav").notNull().default(true),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("categories_slug_idx").on(t.slug), index("categories_parent_idx").on(t.parentId)],
);

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id),
    shortDescription: text("short_description").notNull().default(""),
    description: text("description").notNull().default(""),
    images: jsonb("images").$type<ImageRef[]>().notNull().default([]),
    specs: jsonb("specs").$type<Spec[]>().notNull().default([]),
    material: text("material"),
    printingTechnology: text("printing_technology"),
    finishes: text("finishes"),
    /** Free text such as "3–5 working days after artwork approval". Null = not shown. */
    productionTime: text("production_time"),
    options: jsonb("options").$type<ProductOption[]>().notNull().default([]),
    quantity: jsonb("quantity").$type<QuantityConfig>().notNull().default({ min: 1 }),
    /** configured = price calculator; quote = quotation only */
    priceMode: text("price_mode").notNull().default("quote"),
    pricing: jsonb("pricing").$type<PricingConfig | null>(),
    gstRate: numeric("gst_rate", { precision: 5, scale: 2 }).notNull().default("18"),
    filters: jsonb("filters").$type<ProductFilters>().notNull().default({}),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    requiresArtwork: boolean("requires_artwork").notNull().default(true),
    allowArtworkLater: boolean("allow_artwork_later").notNull().default(true),
    /** null = not stock-tracked (made to order) */
    stock: integer("stock"),
    /** active | draft | archived */
    status: text("status").notNull().default("active"),
    isBestseller: boolean("is_bestseller").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    popularity: integer("popularity").notNull().default(0),
    salesCount: integer("sales_count").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("products_slug_idx").on(t.slug),
    index("products_category_idx").on(t.categoryId),
    index("products_status_idx").on(t.status),
  ],
);

/** Products can also appear in secondary categories (e.g. Notebooks in Corporate Gifts). */
export const productCategories = pgTable(
  "product_categories",
  {
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.categoryId] })],
);

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  orderId: uuid("order_id"),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull(),
  title: text("title"),
  body: text("body").notNull(),
  /** pending | approved | rejected — only approved, order-verified reviews are shown */
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const wishlist = pgTable(
  "wishlist",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] })],
);

/* ------------------------------------------------------------------ */
/* Files (artwork, references, proofs)                                  */
/* ------------------------------------------------------------------ */

export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  /** guest cart token so guests can upload before login */
  guestToken: text("guest_token"),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  storageKey: text("storage_key").notNull(),
  /** artwork | reference | enquiry | proof | product-image */
  purpose: text("purpose").notNull().default("artwork"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Cart                                                                 */
/* ------------------------------------------------------------------ */

export const carts = pgTable(
  "carts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    guestToken: text("guest_token"),
    couponCode: text("coupon_code"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("carts_user_idx").on(t.userId), index("carts_guest_idx").on(t.guestToken)],
);

export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  cartId: uuid("cart_id")
    .notNull()
    .references(() => carts.id, { onDelete: "cascade" }),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  options: jsonb("options").$type<Record<string, string>>().notNull().default({}),
  quantity: integer("quantity").notNull(),
  artworkFileIds: jsonb("artwork_file_ids").$type<string[]>().notNull().default([]),
  /** upload | later | design-service */
  artworkMode: text("artwork_mode").notNull().default("upload"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Coupons                                                              */
/* ------------------------------------------------------------------ */

export const coupons = pgTable(
  "coupons",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    description: text("description"),
    /** percent | fixed */
    type: text("type").notNull(),
    value: numeric("value", { precision: 10, scale: 2 }).notNull(),
    minOrder: numeric("min_order", { precision: 10, scale: 2 }).notNull().default("0"),
    maxDiscount: numeric("max_discount", { precision: 10, scale: 2 }),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    usageLimit: integer("usage_limit"),
    perUserLimit: integer("per_user_limit"),
    usedCount: integer("used_count").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    /** show on the public /offers page */
    isPublic: boolean("is_public").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("coupons_code_idx").on(t.code)],
);

/* ------------------------------------------------------------------ */
/* Orders                                                               */
/* ------------------------------------------------------------------ */

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderNumber: text("order_number").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    customerName: text("customer_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    company: text("company"),
    gstin: text("gstin"),
    shippingAddress: jsonb("shipping_address").$type<Address>().notNull(),
    billingAddress: jsonb("billing_address").$type<Address>(),
    deliveryMethod: text("delivery_method").notNull(),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    discount: numeric("discount", { precision: 12, scale: 2 }).notNull().default("0"),
    tax: numeric("tax", { precision: 12, scale: 2 }).notNull(),
    shipping: numeric("shipping", { precision: 12, scale: 2 }).notNull(),
    total: numeric("total", { precision: 12, scale: 2 }).notNull(),
    couponCode: text("coupon_code"),
    /** order lifecycle status — see ORDER_STATUSES */
    status: text("status").notNull().default("placed"),
    /** pending | paid | failed | refunded | cod */
    paymentStatus: text("payment_status").notNull().default("pending"),
    /** razorpay | pay-on-approval */
    paymentMethod: text("payment_method").notNull(),
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    /** cart the order was created from; its items are cleared once payment is confirmed */
    sourceCartId: uuid("source_cart_id"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    /** prevents duplicate orders from double submits */
    checkoutKey: text("checkout_key"),
    customerNotes: text("customer_notes"),
    trackingCarrier: text("tracking_carrier"),
    trackingNumber: text("tracking_number"),
    trackingUrl: text("tracking_url"),
    invoiceNumber: text("invoice_number"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("orders_number_idx").on(t.orderNumber),
    uniqueIndex("orders_checkout_key_idx").on(t.checkoutKey),
    uniqueIndex("orders_rzp_idx").on(t.razorpayOrderId),
    index("orders_user_idx").on(t.userId),
  ],
);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  productName: text("product_name").notNull(),
  productSlug: text("product_slug"),
  image: text("image"),
  options: jsonb("options").$type<{ label: string; value: string }[]>().notNull().default([]),
  optionValues: jsonb("option_values").$type<Record<string, string>>().notNull().default({}),
  quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 12, scale: 4 }).notNull(),
  lineTotal: numeric("line_total", { precision: 12, scale: 2 }).notNull(),
  gstRate: numeric("gst_rate", { precision: 5, scale: 2 }).notNull(),
  artworkFileIds: jsonb("artwork_file_ids").$type<string[]>().notNull().default([]),
  artworkMode: text("artwork_mode").notNull().default("upload"),
  /** awaiting | in-review | proof-sent | approved | changes-requested */
  artworkStatus: text("artwork_status").notNull().default("awaiting"),
  notes: text("notes"),
});

/** Every status change is recorded here; the tracking timeline reads only from this table. */
export const orderEvents = pgTable(
  "order_events",
  {
    id: serial("id").primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: text("status"),
    note: text("note"),
    /** false = internal note for staff only */
    isPublic: boolean("is_public").notNull().default(true),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("order_events_order_idx").on(t.orderId)],
);

export const proofs = pgTable("proofs", {
  id: serial("id").primaryKey(),
  orderItemId: integer("order_item_id")
    .notNull()
    .references(() => orderItems.id, { onDelete: "cascade" }),
  fileId: uuid("file_id")
    .notNull()
    .references(() => files.id),
  version: integer("version").notNull().default(1),
  message: text("message"),
  /** pending | approved | changes-requested */
  status: text("status").notNull().default("pending"),
  customerComment: text("customer_comment"),
  respondedAt: timestamp("responded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerOrderId: text("provider_order_id"),
    providerPaymentId: text("provider_payment_id"),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    status: text("status").notNull(),
    method: text("method"),
    raw: jsonb("raw"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("payments_provider_payment_idx").on(t.providerPaymentId)],
);

export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull(),
  type: text("type").notNull(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Enquiries (bulk, design, contact, support, solutions)                */
/* ------------------------------------------------------------------ */

export const enquiries = pgTable(
  "enquiries",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull(),
    /** bulk | design | contact | support | solution | corporate */
    type: text("type").notNull(),
    name: text("name").notNull(),
    business: text("business"),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    category: text("category"),
    productInterest: text("product_interest"),
    quantity: text("quantity"),
    deliveryLocation: text("delivery_location"),
    requiredBy: text("required_by"),
    message: text("message"),
    details: jsonb("details").$type<Record<string, string>>().notNull().default({}),
    fileIds: jsonb("file_ids").$type<string[]>().notNull().default([]),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    orderNumber: text("order_number"),
    /** new | contacted | quoted | won | lost | closed */
    status: text("status").notNull().default("new"),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    quoteAmount: numeric("quote_amount", { precision: 12, scale: 2 }),
    quoteDetails: text("quote_details"),
    quoteValidUntil: text("quote_valid_until"),
    source: text("source"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("enquiries_ref_idx").on(t.reference), index("enquiries_type_idx").on(t.type)],
);

export const enquiryNotes = pgTable("enquiry_notes", {
  id: serial("id").primaryKey(),
  enquiryId: integer("enquiry_id")
    .notNull()
    .references(() => enquiries.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  note: text("note").notNull(),
  followUpAt: text("follow_up_at"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("newsletter_email_idx").on(t.email)],
);

/* ------------------------------------------------------------------ */
/* Content                                                              */
/* ------------------------------------------------------------------ */

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  topic: text("topic").notNull().default("General"),
  sortOrder: integer("sort_order").notNull().default(0),
  showOnHome: boolean("show_on_home").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
});

export const pages = pgTable("pages", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  /** lightweight markdown: ## headings, - lists, paragraphs */
  body: text("body").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  /** hero | promo */
  placement: text("placement").notNull().default("promo"),
  eyebrow: text("eyebrow"),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  image: text("image").notNull(),
  ctaLabel: text("cta_label"),
  ctaHref: text("cta_href"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
});

export type SolutionContent = {
  heroTitle: string;
  heroText: string;
  intro: string;
  useCases: { title: string; text: string; image?: string }[];
  benefits: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  gallery: string[];
};

export const solutions = pgTable(
  "solutions",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    shortName: text("short_name").notNull(),
    summary: text("summary").notNull(),
    image: text("image").notNull(),
    content: jsonb("content").$type<SolutionContent>().notNull(),
    productSlugs: jsonb("product_slugs").$type<string[]>().notNull().default([]),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
  },
  (t) => [uniqueIndex("solutions_slug_idx").on(t.slug)],
);

export const activityLog = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  actorName: text("actor_name"),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type User = typeof users.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
export type Solution = typeof solutions.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
export type Banner = typeof banners.$inferSelect;
