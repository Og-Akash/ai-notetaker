import { google } from "@ai-sdk/google";
import { generateText, streamText } from "ai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge"; // REQUIRED for streaming

export async function POST(req: NextRequest) {
  const { msg } = await req.json();

  const result = generateText({
    //@ts-ignore
    model: google("gemini-2.5-flash"),
    messages: [
      {
        role: "user",
        content: msg,
      },
    ],
  });

  // ✅ correct response type
  const response = (await result).content;
  return NextResponse.json(response);
}
