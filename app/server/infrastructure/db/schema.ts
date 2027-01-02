import {
  bigint,
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const ownerTable = pgTable(
  "Owner",
  {
    did: text().primaryKey(),
    avatarCid: text(),
    description: text(),
    displayName: text(),
    handle: text(),
    handleCheckedAt: timestamp({ precision: 3 }),
    active: boolean().notNull().default(true),
    status: text(),
    createdAt: timestamp({ precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp({ precision: 3 }).notNull(),
  },
  (table) => [uniqueIndex("Owner_handle_key").on(table.handle)],
);

export const boardTable = pgTable(
  "Board",
  {
    id: serial().primaryKey(),
    ownerDid: text().notNull(),
    record: text().notNull(),
    createdAt: timestamp({ precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp({ precision: 3 }).notNull(),
  },
  (table) => [uniqueIndex("Board_ownerDid_key").on(table.ownerDid)],
);

export const moderationTable = pgTable("Moderation", {
  did: text().primaryKey(),
  level: text({ enum: ["unlisted", "hidden"] }).notNull(),
  createdAt: timestamp({ precision: 3 }).notNull().defaultNow(),
  updatedAt: timestamp({ precision: 3 }).notNull(),
});

export const authSessionTable = pgTable("AuthSession", {
  key: text().primaryKey(),
  session: text().notNull(),
});

export const authStateTable = pgTable("AuthState", {
  key: text().primaryKey(),
  state: text().notNull(),
});

export const jetstreamCursorTable = pgTable("JetstreamCursor", {
  id: integer().primaryKey().default(1),
  cursor: bigint({ mode: "number" }).notNull(),
});
