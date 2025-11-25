"use server"

import { createHash } from "crypto"
import { redirect } from "next/navigation"
import { SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs"
import { Contacts } from "@openai-email-agent/core/Contacts"
import { Resource } from "sst"

import { auth, login } from "./auth"

const sqs = new SQSClient({})

//TODO: maybe high priority, or direct send for single messages, low for bulk?
export async function send(formData: FormData) {
  const subject = await auth()
  if (!subject) {
    login()
  }

  const rawFormData = {
    from: formData.get("from").toString(),
    to: formData.get("to").toString(),
    subject: formData.get("subject").toString(),
    body: formData.get("body").toString(),
  }
  //TODO: should validate data, maybe only allow sending to names in the database
  await queue(
    Resource.LowPriorityQueue.url,
    rawFormData.to.split("@")[1],
    createHash("md5")
      .update(rawFormData.to + rawFormData.subject + rawFormData.body)
      .digest("hex"),
    JSON.stringify(rawFormData)
  )
  //TODO: message might not be sent from queue yet...
  redirect(`/messages/${rawFormData.to}`)
}

async function queue(
  QueueUrl: string,
  MessageGroupId: string,
  MessageDeduplicationId: string,
  MessageBody: string
) {
  return await sqs.send(
    new SendMessageCommand({
      QueueUrl,
      MessageGroupId,
      MessageDeduplicationId,
      MessageBody,
    })
  )
}
