import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// 운세 저장
export const save = mutation({
    args: {
        name: v.string(),
        birthDate: v.string(),
        topic: v.string(),
        result: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Called save without authentication present");
        }

        const newHoroscopeId = await ctx.db.insert("horoscopes", {
            userId: identity.subject, // Clerk User ID
            name: args.name,
            birthDate: args.birthDate,
            topic: args.topic,
            result: args.result,
            createdAt: Date.now(),
        });

        return newHoroscopeId;
    },
});

// 내 운세 목록 조회
export const list = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return []; // 비로그인 시 빈 배열 반환
        }

        const horoscopes = await ctx.db
            .query("horoscopes")
            .withIndex("by_user", (q) => q.eq("userId", identity.subject))
            .order("desc") // 최신순 정렬
            .collect();

        return horoscopes;
    },
});
