import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    horoscopes: defineTable({
        userId: v.string(),
        name: v.string(),
        birthDate: v.string(),
        topic: v.string(),
        result: v.string(),
        createdAt: v.number(),
    }).index("by_user", ["userId"]),
});
