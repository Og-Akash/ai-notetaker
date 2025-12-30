import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req) {
  const { msg } = await req.json();

  const stream = streamText({
    model: openai("gpt-4.1"),
    messages: [{ role: "user", content: msg }],
  });

  return stream.toAIStreamResponse(); // works reliably
}
