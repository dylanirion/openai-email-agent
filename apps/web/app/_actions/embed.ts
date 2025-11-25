"use server"

import OpenAI from "openai"
import { Resource } from "sst"

import { auth, login } from "./auth"

const openai = new OpenAI({ apiKey: Resource.OPENAI_API_KEY.value })

export async function getEmbedding(formData: FormData) {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  const response = await openai.embeddings.create({
    input: formData.get("input") as string,
    model: "text-embedding-3-large",
  })
  return response.data[0].embedding
}
