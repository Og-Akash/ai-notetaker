import { embed, embedMany } from "ai";
import { embeddingModel } from "./models";

export function generateChunk(input: string) {
  return input
    .split("\n\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function generateEmeddings(
  value: string
): Promise<Array<{ content: string; embedding: number[] }>> {
  const chunks = generateChunk(value);

  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: chunks,
  });

  return embeddings.map((embedding, idx) => ({
    content: chunks[idx],
    embedding,
  }));
}

export async function generateEmedding(value: string): Promise<number[]> {
  const { embedding } = await embed({
    model: embeddingModel,
    value,
  });

  return embedding;
}
