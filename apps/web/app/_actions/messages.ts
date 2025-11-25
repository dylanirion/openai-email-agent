"use server"

import { DynamoDBClient } from "@aws-sdk/client-dynamodb"
import { SendTaskSuccessCommand, SFNClient } from "@aws-sdk/client-sfn"
import {
  DynamoDBDocumentClient,
  QueryCommand,
  type QueryCommandInput,
} from "@aws-sdk/lib-dynamodb"
import { Contacts } from "@openai-email-agent/core/Contacts"
import {
  type MessageItem,
  type MessageQueryResponse,
} from "@openai-email-agent/core/Message"
import {
  type ThreadItem,
  type ThreadQueryResponse,
} from "@openai-email-agent/core/Thread"

import { auth, login } from "./auth"

const sfn = new SFNClient()
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient())

export async function getAllThreadsByEmail(email: string) {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  let threads: ThreadItem[] = []
  let cursor = null
  do {
    const results: ThreadQueryResponse = await Contacts.entities.threads.query
      .byEmail({
        email,
      })
      .go({
        params: { ReturnConsumedCapacity: "TOTAL" },
        cursor,
        order: "desc",
      })
    threads = [...threads, ...results.data]
    cursor = results.cursor
  } while (cursor !== null)

  return threads
}

export async function getAllMessagesByEmail(email: string) {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  let messages: MessageItem[] = []
  let cursor = null
  do {
    const results = await Contacts.entities.messages.query
      .byEmail({
        email,
      })
      .go({ params: { ReturnConsumedCapacity: "TOTAL" }, cursor })
    messages = [...messages, ...results.data]
    cursor = results.cursor
  } while (cursor !== null)

  return messages
}

export async function countOpenThreads() {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  const query = await Contacts.entities.threads.query
    .byStatus({ status: "open" })
    .params({
      params: { Select: "COUNT" },
    })

  const result = await ddb.send(new QueryCommand(query as QueryCommandInput))
  return result.Count
}

export async function getAllMessagesByThread(threadId: string) {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  let messages: MessageItem[] = []
  let cursor = null
  do {
    const results: MessageQueryResponse = await Contacts.entities.messages.query
      .byThread({
        threadId,
      })
      .go({ params: { ReturnConsumedCapacity: "TOTAL" }, cursor })
    messages = [...messages, ...results.data]
    cursor = results.cursor
  } while (cursor !== null)

  return messages
}

export async function addHumanResponse(
  email: string,
  threadId: string,
  timestamp: string,
  id: string,
  token: string,
  formData: FormData
) {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  const rawFormData = {
    response: formData.get("response").toString(),
  }
  await Contacts.entities.messages
    .patch({
      email,
      threadId,
      timestamp,
    })
    .set({
      role: "tool",
      tool_call_id: id,
      content: JSON.stringify({ result: rawFormData.response }),
    })
    .remove(["token"])
    .go()

  await sfn.send(
    new SendTaskSuccessCommand({
      taskToken: token,
      output: "{}",
    })
  )
}
