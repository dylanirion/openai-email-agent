import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2"
import {
  DeleteMessageCommand,
  ReceiveMessageCommand,
  SQSClient,
  type Message,
} from "@aws-sdk/client-sqs"
import { Contacts } from "@openai-email-agent/core/Contacts"
import { type Handler } from "aws-lambda"
import MailComposer from "nodemailer/lib/mail-composer/index.js"
import { type Attachment } from "nodemailer/lib/mailer"
import { Resource } from "sst"

const ses = new SESv2Client()
const s3 = new S3Client()
const sqs = new SQSClient()

const INVOCATIONRATEINMINUTES = process.env.INVOCATIONRATEINMINUTES
  ? Number(process.env.INVOCATIONRATEINMINUTES)
  : 1
const MAXSENDRATE = 0.5 // emails per second

const delayBetweenSendsMs = Math.ceil(1000 / MAXSENDRATE)

export const handler: Handler = async () => {
  const { LowPriorityQueue, HighPriorityQueue } = Resource
  let remainingCapacity = MAXSENDRATE * INVOCATIONRATEINMINUTES * 60

  let highMessagesProcessed = 0
  let lowMessagesProcessed = 0

  while (remainingCapacity > 0) {
    // Poll high priority queue
    const batchSize = Math.min(10, remainingCapacity)
    const { Messages: highMessages = [] } = await receiveMessages(
      HighPriorityQueue.url,
      batchSize
    )

    if (highMessages.length > 0) {
      await processMessages(HighPriorityQueue.url, highMessages)
      remainingCapacity -= highMessages.length
      highMessagesProcessed += highMessages.length
      continue
    }

    // Poll low priority queue with remaining capacity
    const { Messages: lowMessages = [] } = await receiveMessages(
      LowPriorityQueue.url,
      batchSize
    )
    if (lowMessages.length > 0) {
      await processMessages(LowPriorityQueue.url, lowMessages)
      remainingCapacity -= lowMessages.length
      lowMessagesProcessed += lowMessages.length
    } else {
      break
    }
  }

  console.log(
    `Processed ${highMessagesProcessed} high priority messages and ${lowMessagesProcessed} low priority messages.`
  )
}

async function receiveMessages(QueueUrl: string, MaxNumberOfMessages: number) {
  return sqs.send(
    new ReceiveMessageCommand({
      QueueUrl,
      MaxNumberOfMessages,
      WaitTimeSeconds: 1,
    })
  )
}

async function processMessages(QueueUrl: string, Messages: Message[]) {
  const sendStartTime = Date.now()

  for (const message of Messages) {
    const { ReceiptHandle, Body } = message
    try {
      if (Body) send(JSON.parse(Body))
      sqs.send(
        new DeleteMessageCommand({
          QueueUrl,
          ReceiptHandle: ReceiptHandle,
        })
      )

      const processingTime = Date.now() - sendStartTime
      const remainingDelay = delayBetweenSendsMs - processingTime

      if (remainingDelay > 0) {
        console.log(
          `Rate limiting: waiting ${remainingDelay}ms before next send`
        )
        await sleep(remainingDelay)
      }
    } catch (err) {
      console.error(`Error processing message ${message.MessageId}:`, err)
      //TODO: retry or DLQ?
    }
  }
}

async function getS3ObjectAsBase64(
  bucket: string,
  key: string
): Promise<{ filename: string; content: string; encoding: "base64" }> {
  try {
    const streamToBuffer = async (stream: ReadableStream) => {
      const chunks = []
      for await (const chunk of stream) {
        chunks.push(chunk)
      }
      return Buffer.concat(chunks)
    }

    const response = await s3.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    )

    const buffer = await streamToBuffer(response.Body as ReadableStream)
    return {
      filename: key.split("/").reverse()[0],
      content: buffer.toString("base64"),
      encoding: "base64",
    }
  } catch (error) {
    console.error("Error retrieving object from S3:", error)
    throw error
  }
}

async function buildMailData({
  from,
  subject,
  to,
  inReplyTo,
  references,
  body,
  attachments,
}: {
  from?: string
  subject: string
  to: string
  inReplyTo?: string
  references?: string[]
  body: string
  attachments?: Attachment[]
}) {
  return await new MailComposer({
    from: from,
    subject: subject,
    //TODO: showdown to convert markdown to html?
    //html: email['html_body'] ? email.html_body : '',
    text: body,
    to: [to],
    inReplyTo,
    references,
    attachments,
  })
    .compile()
    .build()
}

async function send({
  threadId,
  messageId,
  inReplyTo,
  references,
  from,
  to,
  subject,
  body,
  attachments,
}: {
  threadId: string
  messageId?: string
  inReplyTo?: string
  references?: string | string[]
  from?: string
  to: string
  subject: string
  body: string
  attachments?: { bucket: string; key: string }[]
}) {
  const rawMailData = await buildMailData({
    from: from,
    subject: subject,
    body,
    to,
    inReplyTo: inReplyTo ?? messageId,
    references: [
      ...(references
        ? Array.isArray(references)
          ? references
          : [references]
        : []),
      ...(messageId ? [messageId] : []),
    ],
    attachments: await Promise.all(
      attachments?.map(({ bucket, key }) => getS3ObjectAsBase64(bucket, key)) ??
        []
    ),
  })

  const response = await ses.send(
    new SendEmailCommand({
      Content: {
        Raw: { Data: new Uint8Array(rawMailData) },
      },
    })
  )

  const { data } = await Contacts.entities.contacts.get({ email: to }).go()

  if (data?.email && response.MessageId) {
    const { status } = (
      await Contacts.entities.threads
        .get({
          email: to,
          threadId: threadId ?? `<${response.MessageId}@email.amazonses.com>`,
        })
        .go()
    ).data ?? { data: [{}] }

    await Contacts.transaction
      .write(({ contacts, threads, messages }) => {
        const lastInteraction = new Date().toISOString()
        return [
          contacts
            .patch({
              email: data.email,
            })
            .set({ status: "contacted", lastInteraction })
            .commit(),
          threads
            .upsert({
              email: to,
              threadId:
                threadId ?? `<${response.MessageId}@email.amazonses.com>`,
            })
            .set({ lastInteraction, status })
            .commit(),
          messages
            .create({
              threadId:
                threadId ?? `<${response.MessageId}@email.amazonses.com>`,
              email: to,
              messageId: `<${response.MessageId}@email.amazonses.com>`,
              role: "assistant",
              content: body,
            })
            .commit(),
        ]
      })
      .go()
      .then(({ canceled }) => {
        if (canceled) throw new Error("Transaction failed")
      })
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
