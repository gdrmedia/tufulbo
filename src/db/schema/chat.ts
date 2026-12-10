import { sqliteTable, text, integer, primaryKey, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const chatRooms = sqliteTable("chat_rooms", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // "game" | "city" | "general" | "dm"
  // Unique key: "general", "city:austin", "game:<gameId>", "dm:<userIdA>:<userIdB>" (ids sorted)
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  // DM rooms: the marketplace listing the conversation is about (latest "Message seller" click).
  listingId: text("listing_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const chatMembers = sqliteTable(
  "chat_members",
  {
    roomId: text("room_id")
      .notNull()
      .references(() => chatRooms.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lastReadAt: integer("last_read_at", { mode: "timestamp_ms" }),
  },
  (t) => [primaryKey({ columns: [t.roomId, t.userId] }), index("chat_members_user").on(t.userId)],
);

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    // Monotonic cursor for polling (max(seq)+1, assigned inside the insert transaction).
    seq: integer("seq").notNull(),
    roomId: text("room_id")
      .notNull()
      .references(() => chatRooms.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    body: text("body").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("messages_room_created").on(t.roomId, t.createdAt), uniqueIndex("messages_seq").on(t.seq)],
);

export type ChatRoom = typeof chatRooms.$inferSelect;
export type Message = typeof messages.$inferSelect;
