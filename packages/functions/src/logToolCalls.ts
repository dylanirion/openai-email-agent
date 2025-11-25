import { Contacts } from "@openai-email-agent/core/Contacts"
import { type Handler } from "aws-lambda"
import type OpenAI from "openai"

export const handler: Handler<
  {
    email: string
    threadId: string
    tool_calls: OpenAI.Chat.Completions.ChatCompletionMessageToolCall[]
  },
  void
> = async (event) => {
  //TODO: ideally this is a step function Dynamo Task, but schema is pretty complex
  const { threadId, email, tool_calls } = event
  await Contacts.entities.messages
    .put({
      threadId,
      email,
      role: "assistant",
      tool_calls,
    })
    .go()
}
