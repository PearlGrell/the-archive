import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  integer,
  timestamp,
  serial,
  pgEnum,
  jsonb,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  penname: text("penname").notNull().unique(),
  email: text("email").notNull().unique(),
  hash: text("hash").notNull(),
  salt: text("salt").notNull(),
  recoveryKey: text("recovery_key").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;

export const postTypes = pgEnum("post_types", [
  "prose",
  "poetry",
  "article",
  "essay",
]);

export const postsTable = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  readTime: integer("read_time").notNull(),
  authorId: integer("author_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  content: jsonb("content").notNull(),
  type: postTypes("type").notNull().default("essay"),
  published: boolean("published").notNull().default(false),

  likedBy: jsonb("liked_by")
    .notNull()
    .default(sql`'[]'::jsonb`),
  views: integer("views").notNull().default(0),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});


export type Post = typeof postsTable.$inferSelect;
export type NewPost = typeof postsTable.$inferInsert;

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: integer("user_id"),

  revoked: boolean("revoked").notNull().default(false),

  userAgent: text("user_agent").notNull(),
  ipAddress: text("ip_address").notNull(),
  
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type NewRefreshToken = typeof refreshTokens.$inferInsert;

export const SORT_FIELDS = {
  createdAt: postsTable.createdAt,
  readTime: postsTable.readTime,
  views: postsTable.views,
  title: postsTable.title,
};
