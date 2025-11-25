import { Contacts } from "@openai-email-agent/core/Contacts"
import { type Handler } from "aws-lambda"

export const handler: Handler<
  {
    email: string
    threadId: string
    toolCall: {
      id: string
    }
    result: string
  },
  void
> = async (event) => {
  const {
    threadId,
    email,
    toolCall: { id },
    result,
  } = event
  await Contacts.entities.messages
    .put({
      threadId,
      email,
      role: "tool",
      tool_call_id: id,
      content: JSON.stringify({ result: result }),
    })
    .go()
}
