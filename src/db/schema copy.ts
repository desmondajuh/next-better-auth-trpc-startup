import { InferSelectModel, relations } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  timestamp,
  boolean,
  integer,
  decimal,
  pgEnum,
  uuid,
  uniqueIndex,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { ThemeVariant } from "@/types/theme";

// ============================================================================
// ENUMS
// ============================================================================

export const USER_ROLES = [
  "admin",
  "owner",
  "member",
  "manager",
  "user",
] as const;
export type UserRole = (typeof USER_ROLES)[number];
export const userRoleEnum = pgEnum("user_role", USER_ROLES);

export const RESTAURANT_ROLES = [
  "owner",
  "admin",
  "manager",
  "member",
] as const;
export type RestaurantRole = (typeof RESTAURANT_ROLES)[number];
export const restaurantRoleEnum = pgEnum("restaurant_role", RESTAURANT_ROLES);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);

export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];

// ============================================================================
// CORE TABLES
// ============================================================================

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("emailVerified").default(false),
  image: text("image"),
  role: userRoleEnum("role").default("member").notNull(),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  avatar: varchar("avatar", { length: 255 }),
  avatarKey: text("avatar_key"),
  bannerUrl: text("banner_url"),
  bannerKey: text("banner_key"),
  hasCompletedOnboarding: boolean("has_completed_onboarding").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  impersonatedBy: text("impersonated_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  telegramId: text("telegram_id"),
  telegramUsername: text("telegram_username"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  idToken: text("id_token"),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================================
// RESTAURANT & CATEGORY TABLES
// ============================================================================

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("categories_name_idx").on(t.name)],
);

export const restaurants = pgTable("restaurants", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description").default("").notNull(),
  categoryId: uuid("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  establishmentType: text("establishment_type").default("restaurant"),
  cuisine: varchar("cuisine", { length: 100 }).default("all").notNull(),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 255 }),
  website: varchar("website", { length: 255 }),
  coverImage: varchar("cover_image", { length: 255 }),
  thumbnailUrl: text("thumbnail_url"),
  thumbnailKey: text("thumbnail_key"),
  logo: varchar("logo", { length: 255 }),
  logoKey: text("logo_key"),
  rating: decimal("rating", { precision: 3, scale: 1 }).default("0"),
  reviewCount: integer("review_count").default(0),
  deliveryTime: varchar("delivery_time", { length: 50 }).default("0").notNull(),
  deliveryFee: decimal("delivery_fee", { precision: 10, scale: 2 })
    .default("0.00")
    .notNull(),
  currency: varchar("currency", { length: 5 }).default("NGN").notNull(),
  isNew: boolean("is_new").default(true),
  isActive: boolean("is_active").default(true),
  foundedYear: integer("founded_year"),
  story: text("story"),
  qrCode: text("qrCode"),
  telegramChatId: text("telegramChatId"),
  telegramBotToken: text("telegramBotToken"),
  whatsappPhoneNumber: text("whatsappPhoneNumber"),
  pushNotificationEnabled: boolean("pushNotificationEnabled").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ============================================================================
// MENU SYSTEM - IMPROVED MULTI-MENU SUPPORT
// ============================================================================

/**
 * MasterMenu: Different menu menu items to help prefill menus when creating new
 * Examples: To be used by AI or trpc endpoint to auto populate tables when needed
 */
export const masterMenu = pgTable("master_menu", {
  id: uuid("id").primaryKey().defaultRandom(),
  primaryCategory: text("primary_category"),
  secondaryCategory: text("secondary_category"),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  productCode: text("product_code"),
  price: decimal("price", { precision: 10, scale: 2 })
    .default("0.00")
    .notNull(),
  photoUrl: text("photo_url"),
  photoKey: text("photo_key"),
  isPopular: boolean("is_popular").default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * Menus: Different menu types for a restaurant
 * Examples: "VIP Menu", "Regular Menu", "Bar Menu", "Lunch Menu"
 */
export const menus = pgTable(
  "menus",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    slug: varchar("slug", { length: 255 }).notNull().default("main"), // for URL: /restaurant/menu/vip-menu
    type: varchar("type", { length: 50 }), // "vip", "regular", "bar", "lunch", etc
    isActive: boolean("is_active").default(true),
    isDefault: boolean("is_default").default(false),
    displayOrder: integer("display_order").default(0),
    // Menu-specific settings
    availableFrom: timestamp("available_from"), // Time-based availability
    availableTo: timestamp("available_to"),
    daysAvailable: text("days_available").array(), // ["monday", "tuesday", etc]
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("menu_restaurant_slug_idx").on(t.restaurantId, t.slug),
    index("menu_restaurant_idx").on(t.restaurantId),
  ],
);

// TODO: remove this its for maigration for now
export const mainCategories = pgTable("main_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url").default("default_thumbnail.png"),
  thumbnailKey: text("thumbnail_key"),
  displayOrder: integer("display_order").default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * Menu Categories: Sections within a menu
 * Examples: "Appetizers", "Main Course", "Desserts", "Drinks"
 * Supports hierarchy: DRINKS > BEER, COCKTAILS, WHISKEY, etc.
 */
export const menuCategories = pgTable(
  "menu_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    // Self-referencing for hierarchy (e.g., DRINKS > BEER)
    parentId: uuid("parent_id").references((): any => menuCategories.id, {
      onDelete: "cascade",
    }),
    mainCategoryId: uuid("main_category_id"),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    thumbnailUrl: text("thumbnail_url"),
    thumbnailKey: text("thumbnail_key"),
    displayOrder: integer("display_order").default(0),
    // Category type: "main" (DRINKS, FOOD) or "subcategory" (BEER, COCKTAILS)
    type: varchar("type", { length: 50 }).default("subcategory"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("menu_categories_restaurant_idx").on(t.restaurantId),
    index("menu_categories_parent_idx").on(t.parentId),
  ],
);

/**
 * Base Menu Items: Master list of all items a restaurant offers
 * This is the single source of truth for items
 */
export const menuItems = pgTable(
  "menu_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => menuCategories.id, {
      onDelete: "set null",
    }),

    // TODO: removes these
    ownerId: uuid("owner_id").references(() => users.id),
    primaryCategory: text("primary_category"),
    secondaryCategory: text("secondary_category"),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    image: varchar("image", { length: 255 }),

    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    productCode: text("product_code"),
    // Base price (can be overridden per menu)
    basePrice: decimal("base_price", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    photoUrl: text("photo_url"),
    photoKey: text("photo_key"),
    isAvailable: boolean("is_available").default(true),
    isPopular: boolean("is_popular").default(false),
    // Nutritional info, allergens, etc (optional)
    metadata: jsonb("metadata").$type<{
      calories?: number;
      allergens?: string[];
      spicyLevel?: number;
      isVegetarian?: boolean;
      isVegan?: boolean;
      isGlutenFree?: boolean;
      preparationTime?: number; // in minutes
      [key: string]: any;
    }>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("menu_items_restaurant_idx").on(t.restaurantId),
    index("menu_items_category_idx").on(t.categoryId),
  ],
);

/**
 * Menu Items Association: Links items to specific menus with menu-specific pricing
 * This is where you define which items appear in which menus and their prices
 */
export const menuItemsToMenus = pgTable(
  "menu_items_to_menus",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    menuId: uuid("menu_id")
      .notNull()
      .references(() => menus.id, { onDelete: "cascade" }),
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItems.id, { onDelete: "cascade" }),

    // Menu-specific pricing (overrides basePrice if set)
    price: decimal("price", { precision: 10, scale: 2 }),

    // Price variants for this item in this specific menu
    priceVariants: jsonb("price_variants")
      .$type<
        {
          id: string;
          label: string; // "Small", "Medium", "Large", "VIP", "Regular"
          price: string;
          isDefault?: boolean;
        }[]
      >()
      .default([]),

    // Item availability in this specific menu
    isAvailable: boolean("is_available").default(true),
    displayOrder: integer("display_order").default(0),

    // Menu-specific notes (e.g., "Only available in VIP menu")
    notes: text("notes"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("menu_item_to_menu_idx").on(t.menuId, t.menuItemId),
    index("menu_items_menus_menu_idx").on(t.menuId),
    index("menu_items_menus_item_idx").on(t.menuItemId),
  ],
);

/**
 * Restaurant Tables: Physical or virtual tables
 * Each table can be linked to a specific menu
 */
export const restaurantTables = pgTable(
  "restaurant_tables",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    defaultMenuId: uuid("default_menu_id").references(() => menus.id, {
      onDelete: "set null",
    }), // Which menu this table uses by default
    tableNumber: varchar("table_number").notNull(),
    label: varchar("label"), // "Garden Table", "VIP Section"
    capacity: integer("capacity"),
    location: varchar("location", { length: 100 }),
    isActive: boolean("is_active").default(true),
    qrCode: text("qr_code"), // Generated QR code for this table
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("table_restaurant_number_idx").on(
      t.restaurantId,
      t.tableNumber,
    ),
    index("tables_restaurant_idx").on(t.restaurantId),
  ],
);

// ============================================================================
// ORDERS & ORDER ITEMS
// ============================================================================

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    menuId: uuid("menu_id").references(() => menus.id, {
      onDelete: "set null",
    }), // Which menu was used
    tableId: uuid("table_id").references(() => restaurantTables.id, {
      onDelete: "set null",
    }),
    tableNumber: varchar("table_number"),
    orderNumber: integer("order_number").notNull(),
    customerName: varchar("customer_name", { length: 255 }),
    customerPhone: varchar("customer_phone", { length: 50 }),
    customerEmail: varchar("customer_email", { length: 255 }),
    status: orderStatusEnum("status").default("pending").notNull(),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    tax: decimal("tax", { precision: 10, scale: 2 }).default("0.00"),
    total: decimal("total", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("orders_restaurant_idx").on(t.restaurantId),
    index("orders_status_idx").on(t.status),
  ],
);

// TODO: drop this table before updating
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItems.id, { onDelete: "restrict" }),
    menuItemName: varchar("menu_item_name", { length: 255 })
      .notNull()
      .default(""), // Snapshot
    quantity: integer("quantity").notNull().default(1),
    unitPrice: decimal("unit_price", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(), // Price at time of order
    selectedVariant: text("selected_variant"), // If customer selected a variant
    total: decimal("total", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

// ============================================================================
// USER-RESTAURANT RELATIONSHIPS
// ============================================================================

export const userRestaurants = pgTable(
  "user_restaurants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    role: restaurantRoleEnum("role").default("member").notNull(),
    permissions: text("permissions").array(),
    invitedBy: uuid("invited_by").references(() => users.id),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("user_restaurant_idx").on(t.userId, t.restaurantId),
    index("user_restaurants_user_idx").on(t.userId),
    index("user_restaurants_restaurant_idx").on(t.restaurantId),
  ],
);

export const restaurantInvitations = pgTable(
  "restaurant_invitations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    invitedBy: uuid("invited_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 255 }).notNull(),
    role: restaurantRoleEnum("role").default("member").notNull(),
    token: uuid("token").defaultRandom().unique().notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    isAccepted: boolean("is_accepted").default(false),
    acceptedAt: timestamp("accepted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("invitations_restaurant_idx").on(t.restaurantId),
    index("invitations_email_idx").on(t.email),
  ],
);

// ============================================================================
// THEMING
// ============================================================================

export const themes = pgTable(
  "themes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    primaryColor: varchar("primary_color", { length: 7 }).notNull(),
    secondaryColor: varchar("secondary_color", { length: 7 }).notNull(),
    accentColor: varchar("accent_color", { length: 7 }).notNull(),
    backgroundColor: varchar("background_color", { length: 7 }).notNull(),
    textColor: varchar("text_color", { length: 7 }).notNull(),
    fontFamily: varchar("font_family", { length: 100 }).notNull(),
    fontWeight: varchar("font_weight", { length: 20 }).default("normal"),
    variant: varchar("variant", { length: 50 })
      .$type<ThemeVariant>()
      .default("default")
      .notNull(),
    isActive: boolean("is_active").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (t) => [index("themes_restaurant_idx").on(t.restaurantId)],
);

export const themePresets = pgTable("theme_presets", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }).default("general").notNull(),
  primaryColor: varchar("primary_color", { length: 7 }).notNull(),
  secondaryColor: varchar("secondary_color", { length: 7 }).notNull(),
  accentColor: varchar("accent_color", { length: 7 }).notNull(),
  backgroundColor: varchar("background_color", { length: 7 }).notNull(),
  textColor: varchar("text_color", { length: 7 }).notNull(),
  fontFamily: varchar("font_family", { length: 100 }).notNull(),
  variant: varchar("variant", { length: 50 })
    .$type<ThemeVariant>()
    .default("default")
    .notNull(),
  fontWeight: varchar("font_weight", { length: 20 }).default("normal"),
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  previewImage: varchar("preview_image", { length: 255 }),
  tags: text("tags"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================================================
// LANDING PAGES
// ============================================================================

export const restaurantLandingPages = pgTable("restaurant_landing_pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  heroMode: varchar("hero_mode", { length: 20 }).default("single").notNull(),
  heroImage: text("hero_image"),
  heroImageKey: text("hero_image_key"),
  heroTitle: text("hero_title"),
  heroSubtitle: text("hero_subtitle"),
  heroCtaText: text("hero_cta_text").default("View Menu"),
  heroCtaLink: text("hero_cta_link").default("/menu"),
  heroSecondaryCtaText: text("hero_secondary_cta_text"),
  heroSecondaryCtaLink: text("hero_secondary_cta_link"),
  heroSlides: jsonb("hero_slides")
    .$type<
      {
        image: string;
        imageKey?: string;
        title: string;
        subtitle?: string;
        primaryCta?: { label: string; href: string };
        secondaryCta?: { label: string; href: string };
      }[]
    >()
    .default([]),
  sliderAutoplay: boolean("slider_autoplay").default(true),
  sliderInterval: integer("slider_interval").default(6000),
  sliderShowIndicators: boolean("slider_show_indicators").default(true),
  sliderShowNavigation: boolean("slider_show_navigation").default(false),
  logo: text("logo"),
  logoKey: text("logo_key"),
  icon: text("icon"),
  iconKey: text("icon_key"),
  aboutTitle: text("about_title").default("About Us"),
  aboutDescription: text("about_description"),
  aboutImage: text("about_image"),
  aboutImageKey: text("about_image_key"),
  features: jsonb("features")
    .$type<{ icon?: string; title: string; description: string }[]>()
    .default([]),
  gallery: jsonb("gallery")
    .$type<{ url: string; key?: string; caption?: string; alt?: string }[]>()
    .default([]),
  videos: jsonb("videos").$type<{
    heroVideo?: {
      url: string;
      thumbnail?: string;
      type: "youtube" | "vimeo" | "upload";
    };
    aboutVideo?: {
      url: string;
      thumbnail?: string;
      type: "youtube" | "vimeo" | "upload";
    };
    galleryVideos?: Array<{
      url: string;
      thumbnail?: string;
      caption?: string;
      type: "youtube" | "vimeo" | "upload";
    }>;
  }>(),
  testimonials: jsonb("testimonials")
    .$type<
      {
        id: string;
        name: string;
        role?: string;
        avatar?: string;
        rating: number;
        comment: string;
        date?: string;
        platform?: "google" | "facebook" | "instagram" | "custom";
        verified?: boolean;
      }[]
    >()
    .default([]),
  googleMapsUrl: text("google_maps_url"),
  operatingHours: jsonb("operating_hours").$type<{
    monday?: { open: string; close: string; closed?: boolean };
    tuesday?: { open: string; close: string; closed?: boolean };
    wednesday?: { open: string; close: string; closed?: boolean };
    thursday?: { open: string; close: string; closed?: boolean };
    friday?: { open: string; close: string; closed?: boolean };
    saturday?: { open: string; close: string; closed?: boolean };
    sunday?: { open: string; close: string; closed?: boolean };
  }>(),
  socialMedia: jsonb("social_media")
    .$type<{
      facebook?: string;
      instagram?: string;
      twitter?: string;
      tiktok?: string;
      youtube?: string;
      whatsapp?: string;
    }>()
    .default({}),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  metaKeywords: text("meta_keywords"),
  isPublished: boolean("is_published").default(false),
  showMenu: boolean("show_menu").default(true),
  showGallery: boolean("show_gallery").default(true),
  showAbout: boolean("show_about").default(true),
  showContact: boolean("show_contact").default(true),
  showTestimonials: boolean("show_testimonials").default(true),
  showVideo: boolean("show_video").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================================
// ANALYTICS & TRACKING
// ============================================================================

export const menuViews = pgTable(
  "menu_views",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    menuId: uuid("menu_id").references(() => menus.id, {
      onDelete: "set null",
    }),
    menuItemId: uuid("menu_item_id").references(() => menuItems.id, {
      onDelete: "set null",
    }),
    visitorId: text("visitor_id"),
    sessionId: text("session_id"),
    viewedAt: timestamp("viewed_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("menu_views_restaurant_idx").on(t.restaurantId),
    index("menu_views_item_idx").on(t.menuItemId),
    index("menu_views_date_idx").on(t.viewedAt),
  ],
);

// ============================================================================
// REVIEWS & EVENTS
// ============================================================================

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerName: varchar("customer_name", { length: 255 }).notNull(),
    customerEmail: varchar("customer_email", { length: 255 }).notNull(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    orderId: uuid("order_id").references(() => orders.id, {
      onDelete: "set null",
    }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("reviews_restaurant_idx").on(t.restaurantId)],
);

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    date: timestamp("date").notNull(),
    time: varchar("time", { length: 50 }).notNull(),
    location: text("location").notNull(),
    image: varchar("image", { length: 255 }),
    price: decimal("price", { precision: 10, scale: 2 }).default("0.00"),
    isFeatured: boolean("is_featured").default(false),
    hasTicketsAvailable: boolean("has_tickets_available").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("events_restaurant_idx").on(t.restaurantId)],
);

// ============================================================================
// MEDIA & ASSETS
// ============================================================================

export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    restaurantId: uuid("restaurant_id").references(() => restaurants.id, {
      onDelete: "cascade",
    }),
    url: text("url").notNull(),
    key: text("key").notNull().unique(),
    filename: text("filename").notNull(),
    filesize: integer("filesize").notNull(),
    mimeType: text("mime_type").notNull(),
    width: integer("width"),
    height: integer("height"),
    alt: text("alt"),
    caption: text("caption"),
    title: text("title"),
    uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("media_user_idx").on(t.userId),
    index("media_restaurant_idx").on(t.restaurantId),
  ],
);

// ============================================================================
// SUBSCRIPTIONS & PAYMENTS
// ============================================================================

export const currencies = pgTable("currencies", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 3 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  symbol: varchar("symbol", { length: 10 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  isDefault: boolean("is_default").notNull().default(false),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 })
    .notNull()
    .default("1.0000"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const subscriptionPlans = pgTable("subscription_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  maxRestaurants: integer("max_restaurants").notNull().default(1),
  currencyPrices: jsonb("currency_prices"),
  baseCurrency: varchar("base_currency", { length: 3 })
    .notNull()
    .default("USD"),
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 })
    .notNull()
    .default("0.00"),
  yearlyPrice: decimal("yearly_price", { precision: 10, scale: 2 })
    .notNull()
    .default("0.00"),
  features: text("features"),
  isActive: boolean("is_active").default(true),
  isPopular: boolean("is_popular").default(false),
  planCode: varchar("plan_code", { length: 255 }).unique(),
  interval: varchar("interval", { length: 20 }).notNull().default("monthly"),
  allowCustomDuration: boolean("allow_custom_duration")
    .notNull()
    .default(false),
  minDuration: integer("min_duration").notNull().default(1),
  maxDuration: integer("max_duration").notNull().default(12),
  fixedDuration: integer("fixed_duration").notNull().default(12),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  planId: uuid("plan_id")
    .notNull()
    .references(() => subscriptionPlans.id),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).default(
    "0.00",
  ),
  customerCode: varchar("customer_code", { length: 255 }),
  subscriptionCode: varchar("subscription_code", { length: 255 }).unique(),
  planCode: varchar("plan_code", { length: 255 }),
  status: varchar("status", { length: 50 }).notNull().default("inactive"),
  durationMonths: integer("duration_months").notNull().default(3),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  cancelledAt: timestamp("cancelled_at"),
  cancelReason: text("cancel_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subscriptionId: uuid("subscription_id").references(() => subscriptions.id),
  reference: varchar("reference", { length: 255 }).notNull().unique(),
  transactionId: varchar("transaction_id", { length: 255 }).unique(),
  amount: decimal("amount", { precision: 10, scale: 2 })
    .default("0.00")
    .notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  channel: varchar("channel", { length: 50 }),
  durationMonths: integer("duration_months").notNull(),
  metadata: jsonb("metadata"),
  paystackResponse: jsonb("paystack_response"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const adminPushSubscriptions = pgTable("admin_push_subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id),
  endpoint: text("endpoint").notNull(),
  keys: jsonb("keys").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================================
// RELATIONS
// ============================================================================

export const usersRelations = relations(users, ({ many }) => ({
  restaurants: many(restaurants),
  userRestaurants: many(userRestaurants, {
    relationName: "userRestaurantUser",
  }),
  sentInvitations: many(restaurantInvitations, { relationName: "invitedBy" }),
}));

export const restaurantsRelations = relations(restaurants, ({ one, many }) => ({
  owner: one(users, {
    fields: [restaurants.ownerId],
    references: [users.id],
  }),
  userRestaurants: many(userRestaurants),
  invitations: many(restaurantInvitations),
  menus: many(menus),
  menuCategories: many(menuCategories),
  menuItems: many(menuItems),
  orders: many(orders),
  events: many(events),
  reviews: many(reviews),
  tables: many(restaurantTables),
}));

export const menusRelations = relations(menus, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [menus.restaurantId],
    references: [restaurants.id],
  }),
  menuItemsToMenus: many(menuItemsToMenus),
  tables: many(restaurantTables),
  orders: many(orders),
}));

export const menuCategoriesRelations = relations(
  menuCategories,
  ({ one, many }) => ({
    restaurant: one(restaurants, {
      fields: [menuCategories.restaurantId],
      references: [restaurants.id],
    }),
    // Parent category (for sub-categories)
    parent: one(menuCategories, {
      fields: [menuCategories.parentId],
      references: [menuCategories.id],
      relationName: "categoryHierarchy",
    }),
    // Child categories (for main categories)
    children: many(menuCategories, {
      relationName: "categoryHierarchy",
    }),
    menuItems: many(menuItems),
  }),
);

export const menuItemsRelations = relations(menuItems, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [menuItems.restaurantId],
    references: [restaurants.id],
  }),
  category: one(menuCategories, {
    fields: [menuItems.categoryId],
    references: [menuCategories.id],
  }),
  menuItemsToMenus: many(menuItemsToMenus),
  orderItems: many(orderItems),
}));

export const menuItemsToMenusRelations = relations(
  menuItemsToMenus,
  ({ one }) => ({
    menu: one(menus, {
      fields: [menuItemsToMenus.menuId],
      references: [menus.id],
    }),
    menuItem: one(menuItems, {
      fields: [menuItemsToMenus.menuItemId],
      references: [menuItems.id],
    }),
  }),
);

export const restaurantTablesRelations = relations(
  restaurantTables,
  ({ one, many }) => ({
    restaurant: one(restaurants, {
      fields: [restaurantTables.restaurantId],
      references: [restaurants.id],
    }),
    defaultMenu: one(menus, {
      fields: [restaurantTables.defaultMenuId],
      references: [menus.id],
    }),
    orders: many(orders),
  }),
);

export const ordersRelations = relations(orders, ({ one, many }) => ({
  items: many(orderItems),
  restaurant: one(restaurants, {
    fields: [orders.restaurantId],
    references: [restaurants.id],
  }),
  menu: one(menus, {
    fields: [orders.menuId],
    references: [menus.id],
  }),
  table: one(restaurantTables, {
    fields: [orders.tableId],
    references: [restaurantTables.id],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  menuItem: one(menuItems, {
    fields: [orderItems.menuItemId],
    references: [menuItems.id],
  }),
}));

export const userRestaurantsRelations = relations(
  userRestaurants,
  ({ one }) => ({
    user: one(users, {
      fields: [userRestaurants.userId],
      references: [users.id],
      relationName: "userRestaurantUser",
    }),
    restaurant: one(restaurants, {
      fields: [userRestaurants.restaurantId],
      references: [restaurants.id],
    }),
    invitedByUser: one(users, {
      fields: [userRestaurants.invitedBy],
      references: [users.id],
      relationName: "invitedBy",
    }),
  }),
);

export const restaurantInvitationsRelations = relations(
  restaurantInvitations,
  ({ one }) => ({
    restaurant: one(restaurants, {
      fields: [restaurantInvitations.restaurantId],
      references: [restaurants.id],
    }),
    invitedByUser: one(users, {
      fields: [restaurantInvitations.invitedBy],
      references: [users.id],
      relationName: "invitedBy",
    }),
  }),
);

export const eventsRelations = relations(events, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [events.restaurantId],
    references: [restaurants.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [reviews.restaurantId],
    references: [restaurants.id],
  }),
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
}));

export const themesRelations = relations(themes, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [themes.restaurantId],
    references: [restaurants.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
  plan: one(subscriptionPlans, {
    fields: [subscriptions.planId],
    references: [subscriptionPlans.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
  subscription: one(subscriptions, {
    fields: [payments.subscriptionId],
    references: [subscriptions.id],
  }),
}));

export const subscriptionPlansRelations = relations(
  subscriptionPlans,
  ({ many }) => ({
    subscriptions: many(subscriptions),
  }),
);

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type User = typeof users.$inferSelect;
export type Restaurant = typeof restaurants.$inferSelect;
export type RestaurantLandingPage = typeof restaurantLandingPages.$inferSelect;
export type RestaurantInsert = typeof restaurants.$inferInsert;
export type UserRestaurant = typeof userRestaurants.$inferSelect;
export type RestaurantInvitation = typeof restaurantInvitations.$inferSelect;
export type Menu = typeof menus.$inferSelect;
export type MenuCategory = InferSelectModel<typeof menuCategories>;
export type MenuItem = InferSelectModel<typeof menuItems>;
export type MenuItemToMenu = InferSelectModel<typeof menuItemsToMenus>;
export type Theme = InferSelectModel<typeof themes>;
export type ThemePresets = InferSelectModel<typeof themePresets>;
export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type RestaurantTable = typeof restaurantTables.$inferSelect;

export type RestaurantWithUsers = Restaurant & {
  userRestaurants: (UserRestaurant & { user: User })[];
};

export type UserWithRestaurants = User & {
  userRestaurants: (UserRestaurant & { restaurant: Restaurant })[];
};

export type MenuWithItems = Menu & {
  menuItemsToMenus: (MenuItemToMenu & {
    menuItem: MenuItem & { category: MenuCategory | null };
  })[];
};
