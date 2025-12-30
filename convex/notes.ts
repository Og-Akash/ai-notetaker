import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createNote = mutation({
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

    return await ctx.db.insert("notes", {
      title: args.title,
      body: args.body,
      userId,
    });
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

    return ctx.db.delete(noteId);
  },
});
