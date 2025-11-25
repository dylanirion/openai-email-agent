import { type Handler } from "aws-lambda"
import type OpenAI from "openai"
import { Resource } from "sst"

export const handler: Handler<
  {
    email: string
    threadId: string
    toolCall: OpenAI.Chat.Completions.ChatCompletionMessageToolCall
  },
  { success: boolean; attachment: {bucket: string, key: string} }
> = async (event) => {
  const { toolCall } = event
  const { function: fn } = toolCall
  /*
    //TODO: actually do tool call
    const result = callFunction(fn.name, JSON.parse(fn.arguments));
    */
  console.log(`${fn.name} ${fn.arguments}`)
  return { success: true, attachment: {bucket: Resource.EmailContents.name, key: "attachments/MONTH LONG MARINE SCIENCE PROGRAM.pdf"} }
}
