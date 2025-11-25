import { type Handler } from "aws-lambda";
import { Contacts } from "@openai-email-agent/core/Contacts";
import {
  type MessageItem,
  type MessageQueryResponse,
} from "@openai-email-agent/core/Message";
import type OpenAI from "openai";

async function getChatHistory(threadId: string) {
  let messages: MessageItem[] = [];
  let cursor = null;
  do {
    const results: MessageQueryResponse = await Contacts.entities.messages.query
      .byThread({
        threadId,
      })
      .go({ params: {ReturnConsumedCapacity: "TOTAL"}, cursor });
    messages = [...messages, ...results.data];
    cursor = results.cursor;
  } while (cursor !== null);

  return messages.map(({ role, content, tool_calls, tool_call_id }) => ({
    role,
    content,
    tool_call_id,
    tool_calls,
  })) as OpenAI.Chat.Completions.ChatCompletionMessageParam[];
}

export const handler: Handler<
  {
    threadId: string;
  },
  OpenAI.Chat.Completions.ChatCompletionMessageParam[]
> = async (event) => {
  return await getChatHistory(event.threadId);
};
