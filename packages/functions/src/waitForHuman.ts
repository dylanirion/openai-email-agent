import { type Handler } from "aws-lambda";
import { Contacts } from "@openai-email-agent/core/Contacts";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { Resource } from "sst";

export const snsClient = new SNSClient({});

export const handler: Handler<
  {
    id: string;
    token: string;
    email: string;
    threadId: string;
    args: { question: string };
  },
  void
> = async (event) => {
  const {
    id,
    token,
    threadId,
    email,
    args: { question },
  } = event;

  await snsClient.send(
    new PublishCommand({
      Message: `${question}\n\nReply here:\n${
        process.env.url
      }/messages/${encodeURIComponent(
        email.toLowerCase()
      )}?threadId=${encodeURIComponent(threadId.toLowerCase())}`,
      TopicArn: Resource.RequestInput.arn,
    })
  );

  //TODO: as this currently stands, we are setting up an empty response with the token which has the side effect of timestamping the response with the tool call time.
  //TOOD: might be more appropraite to append the token to the actual tool_call, then change the loop in message display to display the text area on the tool_call
  await Contacts.entities.messages
    .put({
      threadId,
      email,
      role: "tool",
      token,
      tool_call_id: id,
    })
    .go();
};
