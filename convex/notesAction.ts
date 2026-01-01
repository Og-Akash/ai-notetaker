"use node";

import { v } from "convex/values";
import { action, internalAction } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { generateEmedding, generateEmeddings } from "../src/lib/embeddings";
import { internal } from "./_generated/api";
import { Doc, Id } from "./_generated/dataModel";

export const createNote = action({
  args: {
    title: v.string(),
    body: v.string(),
  },
  returns: v.id("notes"),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be a valid user to create note.");
    }

    const text = `${args.title}\n\n${args.body}`;
    const embedding = await generateEmeddings(text);

    const noteId: Id<"notes"> = await ctx.runMutation(
      internal.notes.createNoteWithEmbedding,
      {
        embedding,
        title: args.title,
        body: args.body,
        userId,
      }
    );

    return noteId;
  },
});

export const findReleventNotes = internalAction({
  args: {
    query: v.string(),
    userId: v.id("users"),
  },
  handler: async (ctx, args): Promise<Array<Doc<"notes">>> => {
    const embededQuery = await generateEmedding(args.query);

    // Convex vector similarity search
    const vectors = await ctx.vectorSearch("notesEmbeddings", "by_embedding", {
      vector: embededQuery,
      filter: (q) => q.eq("userId", args.userId),
    });

    console.log("simiar vectors results -> ", {
        query: args.query,
        vectors
    })

    // filter most relevent embeddings
    const embeddingIds = vectors
      .filter((vec) => vec._score > 0.3)
      .map((vec) => vec._id);

    const notes = await ctx.runQuery(internal.notes.findNotesByEmbeddingsIds, {
      embeddingIds,
    });

    console.log("Related notes: ", notes)

    return notes;
  },
});
