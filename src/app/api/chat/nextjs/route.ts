import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, streamText } from "ai";
import { NextRequest, NextResponse } from "next/server";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const {messages} = await req.json();
  // console.log(messages)
  const result = streamText({
    model: google("gemma-3-12b-it"),
    messages: await convertToModelMessages(messages),
    // prompt: body.prompt
  });

  return result.toUIMessageStreamResponse();
}
