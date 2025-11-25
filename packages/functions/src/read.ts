import { simpleParser } from "mailparser";
import { type Handler } from "aws-lambda";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Contacts } from "@openai-email-agent/core/Contacts";

const client = new S3Client({});

//TODO: add choice step after this to check for references header and proceed to agent or forward to human?
//TODO: should this also only write to ddb if email exists? probably not, if email comes from forwarded message.
//TODO: it would be nice to be able to "intervene" as human but allow AI to resume conversation?
//TODO: add contact if not exists?

//TODO: strip out original message from email content if reply?
export const handler: Handler<
  {
    detail: { object: { key: string }; bucket: { name: string } };
  },
  {
    messageId: string | null;
    inReplyTo: string | null;
    references: string | string[] | null;
    from: string;
    subject: string | null;
    body: string | null;
  }
> = async (event) => {
  const key = event.detail.object.key;
  const bucket = event.detail.bucket.name;

  const response = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );

  const content = await response.Body?.transformToString();
  const { messageId, from, to, cc, subject, text, inReplyTo, references } =
    content ? await simpleParser(content) : {};

  if (from?.value.length && from.value[0].address && messageId ) {
    const threadId = references ? Array.isArray(references) ? references[0] : references : messageId;
    await Contacts.entities.messages
      .put({
        threadId,
        email: from.value[0].address,
        emailId: key,
        messageId: messageId,
        role: "user",
        content: `From: ${from.value[0].address}\nTo: ${
          Array.isArray(to)
            ? to.map((address) => address.value[0].address).join(", ")
            : to?.value[0].address
        }\n${
          cc
            ? "Cc: " +
              (Array.isArray(cc)
                ? cc.map((address) => address.value[0].address).join(", ")
                : cc?.value[0].address) +
              "\n"
            : ""
        }\n${text}`,
      })
      .go();

    return {
      threadId,
      messageId: messageId ?? null,
      inReplyTo: inReplyTo ?? null,
      references: references ?? null,
      from: from.value[0].address,
      subject: subject ?? null,
      body: text ?? null,
    };
  } else {
    throw new Error("Error reading email content");
  }
};
