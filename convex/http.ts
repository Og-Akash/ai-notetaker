import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { httpAction } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { convertToModelMessages, stepCountIs, streamText, tool, UIMessage } from "ai";
import { z } from "zod";
import { internal } from "./_generated/api";

import {createGoogleGenerativeAI} from "@ai-sdk/google"

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
})

const notesModel = google("gemini-2.5-flash")

const http = httpRouter();

auth.addHttpRoutes(http);

http.route({
  path: "/api/chat",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const userId = await getAuthUserId(ctx);

    if (!userId) {
      return Response.json(
        {
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }
    // get the messages array from the FE
    const { messages }: { messages: UIMessage[] } = await req.json();
    // get last 10 messages
    const lastMessages = messages.slice(-10);

    const result = streamText({
      model: notesModel,
      system: `
      You are a helpful assistant that can only and only search through the user's notes.
      Use the information from the notes to answer questions and provide insights.
      If the requested information is not available, respond with "Sorry, I can't find that information in your notes".
      You can use markdown formatting like links, bullet points, numbered lists, and bold text.
      Provide links to relevant notes using this relative URL structure (omit the base URL): '/notes?noteId=<note-id>'.
      Keep your responses concise and to the point.
      If any other type of question asked from the user (e.g., What is the wather of delhi / Give me a python code) You just respond - I'm  and helpful notes assistant, i can only answer related to your notes.
      IMPORTANT: After using the findRelevantNotes tool, always provide a natural summary response based on the retrieved notes. Do not show the raw tool output structure.
       `,
      messages: await convertToModelMessages(lastMessages), // convert ui messages to model messages
      tools: {
        findRelevantNotes: tool({
          description: "Retrieve relevant notes based on User's query.",
          inputSchema: z.object({
            query: z.string().describe("user's query"),
          }),
          execute: async ({ query }) => {
            const relevantNotes = await ctx.runAction(
              internal.notesAction.findReleventNotes,
              {
                query,
                userId,
              }
            );

            return relevantNotes.map((note) => ({
              id: note._id,
              creationTime: note._creationTime,
              title: note.title,
              body: note.body,
            }));
          },
        }),
      },
      stopWhen: stepCountIs(5),
      onError(error) {
        console.log("Some error occured while getting the response.", error);
      },
    });

    return result.toUIMessageStreamResponse({
      headers: new Headers({
        "Access-Control-Allow-Origin": "*",
        Vary: "origin",
      }),
    });
  }),
});

http.route({
  path: "/api/chat",
  method: "OPTIONS",
  handler: httpAction(async (_, request) => {
    const headers = request.headers;
    if (
      headers.get("Origin") !== null &&
      headers.get("Access-Control-Request-Method") !== null &&
      headers.get("Access-Control-Request-Headers") !== null
    ) {
      return new Response(null, {
        headers: new Headers({
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "Content-Type, Digest, Authorization",
          "Access-Control-Max-Age": "86400",
        }),
      });
    } else {
      return new Response();
    }
  }),
});

export default http;
