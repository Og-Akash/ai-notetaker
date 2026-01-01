import { v } from "convex/values";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Doc } from "./_generated/dataModel";

export const createNoteWithEmbedding = internalMutation({
  args: {
    title: v.string(),
    body: v.string(),
    userId: v.id("users"),
    embedding: v.array(
      v.object({ content: v.string(), embedding: v.array(v.float64()) })
    ),
  },
  returns: v.id("notes"),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be a valid user to create note.");
    }

    const noteId = await ctx.db.insert("notes", {
      title: args.title,
      body: args.body,
      userId,
    });

    for (const embeddingData of args.embedding) {
      await ctx.db.insert("notesEmbeddings", {
        content: embeddingData.content,
        embedding: embeddingData.embedding,
        noteId,
        userId: args.userId,
      });
    }

    return noteId;
  },
});

export const getUserNote = query({
  args: {},
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be a valid user to get notes.");
    }

    return await ctx.db
      .query("notes")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect(); // to return the data from db
  },
});

export const deleteNote = mutation({
  args: {
    noteId: v.id("notes"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const { noteId } = args;

    if (!userId) {
      throw new Error("Must be a valid user to delete note.");
    }

    if (!noteId) {
      throw new Error("Note id must be provided");
    }

    const note = await ctx.db.get(args.noteId);

    if (!note) {
      throw new Error("No note found.");
    }

    if (note._id !== noteId) {
      throw new Error("You are not allowed to delete this note");
    }

    await ctx.db.delete(noteId);

    const embeddings = await ctx.db
      .query("notesEmbeddings")
      .withIndex("by_noteId", (e) => e.eq("noteId", args.noteId))
      .collect();

    // delete all the embedding realted to the note
    for (const embeddingData of embeddings) {
      await ctx.db.delete(embeddingData._id);
    }
  },
});

export const findNotesByEmbeddingsIds = internalQuery({
  args: {
    embeddingIds: v.array(v.id("notesEmbeddings")),
  },
  handler: async (ctx, args) => {
    const embeddings = [];

    for (const id of args.embeddingIds) {
      const embedding = await ctx.db.get(id);
      if (embedding !== null) {
        embeddings.push(embedding);
      }
    }

    const uniqueEmbeddingNoteIds = [
      ...new Set(embeddings.map((embed) => embed.noteId)),
    ];

    // get note ids from the unique embeddings
    const results: Doc<"notes">[] = [];
    for (const noteId of uniqueEmbeddingNoteIds) {
      const note = await ctx.db.get(noteId);
      if (note !== null) {
        results.push(note);
      }
    }

    return results;
  },
});
