import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

const bigintId = () =>
  bigint("id", { mode: "number" }).primaryKey().generatedByDefaultAsIdentity();

export const CHALAN_STATUSES = [
  "Pending",
  "Success",
  "Cancelled",
  "Failed",
] as const;

export const TRUCK_TYPES = ["Open", "Covered"] as const;

/* ---------- Trucks ---------- */

export const trucks = pgTable(
  "trucks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: createdAt(),
    isActive: boolean("is_active").notNull().default(true),
    rating: smallint("rating"),

    truckNumber: text("truck_number").unique(),
    truckSize: numeric("truck_size", { precision: 5, scale: 2, mode: "number" }),
    truckLoadCapacity: numeric("truck_load_capacity", {
      precision: 8,
      scale: 2,
      mode: "number",
    }),
    truckType: text("truck_type", { enum: TRUCK_TYPES }),
    truckRotation: text("truck_rotation").array().notNull().default([]),
    truckModel: text("truck_model"),
    truckCompany: text("truck_company"),
    truckColor: text("truck_color"),
    truckCabinetColor: text("truck_cabinet_color"),
    specialIdentity: text("special_identity"),

    // Vercel Blob pathnames
    truckImages: text("truck_images").array().notNull().default([]),
    truckDocumentImages: text("truck_document_images")
      .array()
      .notNull()
      .default([]),

    driverName: text("driver_name"),
    driverPhoneNumber: text("driver_phone_number"),
    driverAddress: text("driver_address"),
    driverAddressDivision: text("driver_address_division"),
    driverAddressDistrict: text("driver_address_district"),

    ownerName: text("owner_name"),
    ownerPhoneNumber: text("owner_phone_number"),
    ownerAddress: text("owner_address"),
    ownerAddressDivision: text("owner_address_division"),
    ownerAddressDistrict: text("owner_address_district"),

    // Kept from the old system for reference. Not shown in the app.
    lastLocation: text("last_location").array(),
  },
  (t) => [check("trucks_rating_check", sql`${t.rating} between 1 and 5`)],
);

/** One row per call to a driver. The newest row is the truck's last call. */
export const truckCalls = pgTable(
  "truck_calls",
  {
    id: bigintId(),
    truckId: uuid("truck_id")
      .notNull()
      .references(() => trucks.id, { onDelete: "cascade" }),
    calledAt: timestamp("called_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    // Where the truck was. Empty when the driver did not say.
    division: text("division"),
    district: text("district"),
    area: text("area"),
    note: text("note"),
  },
  (t) => [
    index("truck_calls_truck_called_idx").on(t.truckId, t.calledAt.desc()),
  ],
);

/* ---------- Clients, products, mokams ---------- */

export const products = pgTable("products", {
  id: bigintId(),
  createdAt: createdAt(),
  productName: text("product_name").notNull(),
});

export const mokams = pgTable("mokams", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: createdAt(),
  name: text("name"),
  phone: text("phone"),
  division: text("division"),
  district: text("district"),
  address: text("address"),
  productIds: bigint("product_ids", { mode: "number" })
    .array()
    .notNull()
    .default([]),
});

export const clients = pgTable("clients", {
  id: bigintId(),
  createdAt: createdAt(),
  clientName: text("client_name").notNull(),
  clientPhoneNumber: text("client_phone_number"),
  clientAddress: text("client_address"),
  rotation: text("rotation").array().notNull().default([]),
  mokamIds: uuid("mokam_ids").array().notNull().default([]),
});

/* ---------- Chalans ---------- */

export const chalans = pgTable(
  "chalans",
  {
    id: bigintId(),
    createdAt: createdAt(),
    date: date("date"),
    // Empty on old chalans that never had a status.
    status: text("status", { enum: CHALAN_STATUSES }),
    isDraft: boolean("is_draft").notNull().default(false),

    clientId: bigint("client_id", { mode: "number" }).references(
      () => clients.id,
      { onDelete: "set null" },
    ),
    productId: bigint("product_id", { mode: "number" }).references(
      () => products.id,
      { onDelete: "set null" },
    ),
    truckId: uuid("truck_id").references(() => trucks.id, {
      onDelete: "set null",
    }),

    receiverName: text("receiver_name"),
    receiverPhoneNumber: text("receiver_phone_number"),
    destination: text("destination").notNull(),
    destinationDetails: text("destination_details"),

    truckSize: numeric("truck_size", { precision: 5, scale: 2, mode: "number" }),
    truckLoadCapacity: numeric("truck_load_capacity", {
      precision: 8,
      scale: 2,
      mode: "number",
    }),
    quantity: numeric("quantity", { precision: 10, scale: 2, mode: "number" }),
    numberOfBags: numeric("number_of_bags", {
      precision: 10,
      scale: 2,
      mode: "number",
    }),

    // Whole taka
    chargeAmount: integer("charge_amount"),
    advancedAmount: integer("advanced_amount"),
    commissionAmount: integer("commission_amount"),
    dueAmount: integer("due_amount"),
  },
  (t) => [
    index("chalans_client_idx").on(t.clientId),
    index("chalans_truck_idx").on(t.truckId),
    index("chalans_date_idx").on(t.date),
  ],
);

/* ---------- Better Auth ---------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});
