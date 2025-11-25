import { email } from "./mail"
import { bucket, table } from "./storage"

export const lowPriority =
  $app.stage === "production"
    ? new sst.aws.Queue("LowPriorityQueue", {
        fifo: true,
      })
    : sst.aws.Queue.get(
        "LowPriorityQueue",
        $interpolate`https://sqs.${aws.getRegionOutput().name}.amazonaws.com/${aws.getCallerIdentityOutput({}).accountId}/openai-email-agent-production-LowPriorityQueueQueue-zsbbdtnc.fifo`
      )

export const highPriority =
  $app.stage === "production"
    ? new sst.aws.Queue("HighPriorityQueue", {
        fifo: true,
      })
    : sst.aws.Queue.get(
        "HighPriorityQueue",
        $interpolate`https://sqs.${aws.getRegionOutput().name}.amazonaws.com/${aws.getCallerIdentityOutput({}).accountId}/openai-email-agent-production-HighPriorityQueueQueue-eetcckze.fifo`
      )

if ($app.stage === "production") {
  const invocationRateInMinutes = 2
  const send = new sst.aws.Function("Send", {
    handler: "packages/functions/src/send.handler",
    link: [table, email, bucket, lowPriority, highPriority],
    environment: {
      INVOCATIONRATEINSECONDS: String(invocationRateInMinutes),
    },
    logging: {
      retention: "3 days",
    },
  })
  new sst.aws.Cron("MailQueueScheduler", {
    function: send.arn,
    schedule: `rate(${invocationRateInMinutes} minutes)`,
  })
}
