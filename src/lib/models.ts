import {createGoogleGenerativeAI} from "@ai-sdk/google"

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
})

export const notesModel = google("gemini-2.5-flash-lite")

export const embeddingModel = google.embedding("gemini-embedding-001")