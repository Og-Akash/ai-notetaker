import {createGoogleGenerativeAI} from "@ai-sdk/google"

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
})

export const notedModel = google("gemini-1.5-flash")

export const embeddingModel = google.embedding("gemini-embedding-001")