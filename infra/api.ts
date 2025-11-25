import { search } from "../packages/functions/src/knowledgeBase/search"
import { topic } from "./mail"
import { lowPriority } from "./queue"
import { secrets } from "./secrets"
import { bucket, table } from "./storage"

//import { web } from "./web";

const region = aws.config.requireRegion()

const wait = new sst.aws.Function("Wait", {
  handler: "packages/functions/src/wait.handler",
})

const read = new sst.aws.Function("Read", {
  handler: "packages/functions/src/read.handler",
  link: [table, bucket],
})

const getChatHistory = new sst.aws.Function("GetChatHistory", {
  handler: "packages/functions/src/getChatHistory.handler",
  link: [table],
})

const chat = new sst.aws.Function("Chat", {
  handler: "packages/functions/src/chat.handler",
  link: [secrets.openAiKey, secrets.agentUserName, secrets.sendDomain],
})

const logToolCalls = new sst.aws.Function("LogToolCalls", {
  handler: "packages/functions/src/logToolCalls.handler",
  link: [table],
})

const doToolCall = new sst.aws.Function("DoToolCall", {
  handler: "packages/functions/src/doToolCall.handler",
  link: [table],
})

const logToolResult = new sst.aws.Function("LogToolResult", {
  handler: "packages/functions/src/logToolResult.handler",
  link: [table],
})

const waitForHuman = new sst.aws.Function("WaitForHuman", {
  handler: "packages/functions/src/waitForHuman.handler",
  link: [table, topic],
  environment: {
    url:
      $app.stage === "production"
        ? "https://d2tnursg13j6o6.cloudfront.net/"
        : "http://localhost:3000", //TODO!!
  },
})

const getAttachment = new sst.aws.Function("GetAttachment", {
  handler: "packages/functions/src/getAttachment.handler",
  link: [bucket],
})

const sfnRole = new aws.iam.Role("sfnRole", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({
    Service: `states.${region}.amazonaws.com`,
  }),
})

new aws.iam.RolePolicy("sfnRolePolicy", {
  role: sfnRole.id,
  policy: {
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Action: ["lambda:InvokeFunction"],
        Resource: [
          wait.arn,
          read.arn,
          getChatHistory.arn,
          chat.arn,
          logToolCalls.arn,
          doToolCall.arn,
          search.arn,
          waitForHuman.arn,
          getAttachment.arn,
          logToolResult.arn,
        ],
      },
      {
        Effect: "Allow",
        Action: ["sqs:SendMEssage"],
        Resource: [lowPriority.arn],
      },
    ],
  },
})

export const stateMachine = new aws.sfn.StateMachine("stateMachine", {
  name: `${$app.name}-${$app.stage}-StateMachine`,
  roleArn: sfnRole.arn,
  definition: $util.jsonStringify({
    StartAt: "Calculate Wait",
    States: {
      "Calculate Wait": {
        Type: "Task",
        Resource: wait.arn,
        ResultPath: "$.wait",
        Next: "Wait",
      },
      Wait: {
        Type: "Wait",
        ...($app.stage === "production"
          ? { SecondsPath: "$.wait" }
          : { Seconds: 0 }),
        Next: "Read Email",
      },
      "Read Email": {
        Type: "Task",
        Resource: read.arn,
        Assign: {
          mail: {
            "threadId.$": "$.threadId",
            "messageId.$": "$.messageId",
            "inReplyTo.$": "$.inReplyTo",
            "references.$": "$.references",
            "from.$": "$.from",
            "subject.$": "$.subject",
          },
          attachments: null,
        },
        ResultPath: "$",
        Next: "Get Chat History",
      },
      "Get Chat History": {
        Type: "Task",
        Resource: getChatHistory.arn,
        InputPath: "$mail",
        ResultPath: "$",
        Next: "Chat With Agent",
      },
      "Chat With Agent": {
        Type: "Task",
        Resource: chat.arn,
        Parameters: {
          "messages.$": "$",
        },
        ResultPath: "$",
        Next: "Handle Response",
      },
      "Handle Response": {
        Type: "Choice",
        Choices: [
          {
            Variable: "$.tool_calls",
            IsPresent: true,
            Next: "Log Tool Calls",
          },
          {
            Variable: "$.content",
            IsPresent: false,
            Next: "Forward To Human",
          },
          {
            Variable: "$.content",
            StringEquals: "",
            Next: "Forward To Human",
          },
          {
            Variable: "$.content",
            IsNull: false,
            Next: "Transform Response",
          },
        ],
        Default: "Forward To Human",
      },
      "Log Tool Calls": {
        Type: "Task",
        Resource: logToolCalls.arn,
        Parameters: {
          "threadId.$": "$mail.threadId",
          "email.$": "$mail.from",
          "tool_calls.$": "$.tool_calls",
        },
        ResultPath: null,
        Next: "Loop Over Tool Calls",
      },
      "Loop Over Tool Calls": {
        Type: "Map",
        ItemsPath: "$.tool_calls",
        ItemSelector: {
          "toolCall.$": "$$.Map.Item.Value",
          "threadId.$": "$mail.threadId",
          "email.$": "$mail.from",
        },
        ResultPath: "$",
        ItemProcessor: {
          ProcessorConfig: {
            Mode: "INLINE",
          },
          StartAt: "Handle Tool Call",
          States: {
            "Handle Tool Call": {
              Type: "Choice",
              Choices: [
                {
                  Variable: "$.toolCall.function.name",
                  StringEquals: "search_knowledge_base",
                  Next: "Search Knowledge Base",
                },
                {
                  Variable: "$.toolCall.function.name",
                  StringEquals: "ask_supervisor",
                  Next: "Wait For Human",
                },
                {
                  Variable: "$.toolCall.function.name",
                  StringEquals: "generate_attachment",
                  Next: "Generate Attachment",
                },
              ],
              Default: "Do Tool Call",
            },
            "Search Knowledge Base": {
              Type: "Task",
              Resource: search.arn,
              Parameters: {
                "args.$": "States.StringToJson($.toolCall.function.arguments)",
              },
              ResultPath: "$.result",
              Next: "Log Tool Result",
            },
            "Wait For Human": {
              Type: "Task",
              Resource: "arn:aws:states:::lambda:invoke.waitForTaskToken",
              Parameters: {
                FunctionName: waitForHuman.arn,
                Payload: {
                  "id.$": "$.toolCall.id",
                  "token.$": "$$.Task.Token",
                  "threadId.$": "$.threadId",
                  "email.$": "$.email",
                  "args.$":
                    "States.StringToJson($.toolCall.function.arguments)",
                },
              },
              End: true,
            },
            "Generate Attachment": {
              //TODO: this could be an agent that generates a website that gets converted into a pdf.
              Type: "Task",
              Resource: getAttachment.arn,
              ResultPath: "$.result",
              Next: "Log Tool Result",
            },
            "Do Tool Call": {
              Type: "Task",
              Resource: doToolCall.arn,
              ResultPath: "$.result",
              Next: "Log Tool Result",
            },
            "Log Tool Result": {
              Type: "Task",
              Resource: logToolResult.arn,
              ResultPath: null,
              End: true,
            },
          },
        },
        Next: "Handle Attachments",
      },
      "Handle Attachments": {
        Type: "Pass",
        InputPath: "$[?(@.toolCall.function.name == 'generate_attachment')]",
        Assign: {
          "attachments.$": "$[*].result.attachment",
        },
        Next: "Get Chat History",
      },
      "Transform Response": {
        Type: "Pass",
        Parameters: {
          "threadId.$": "$mail.threadId",
          "messageId.$": "$mail.messageId",
          "inReplyTo.$": "$mail.inReplyTo",
          "references.$": "$mail.references",
          "to.$": "$mail.from",
          from: $interpolate`"${secrets.agentDisplayName.value}" <${secrets.agentUserName.value}@${secrets.sendDomain.value}>`,
          "subject.$": "$mail.subject",
          "body.$": "$.content",
          "attachments.$": "$attachments",
        },
        Next: "Queue Response",
      },
      "Queue Response": {
        Type: "Task",
        Resource: "arn:aws:states:::sqs:sendMessage",
        Parameters: {
          QueueUrl: lowPriority.url,
          "MessageGroupId.$":
            "States.ArrayGetItem(States.StringSplit($.to, '@'), 1)",
          "MessageDeduplicationId.$":
            "States.Hash(States.Format('{}{}{}', $.to, $.subject, $.body), 'MD5')",
          "MessageBody.$": "States.JsonToString($)",
        },
        End: true,
      },
      //TODO: implement this
      //What should this do actually? take over the conversation?
      "Forward To Human": {
        Type: "Pass",
        End: true,
      },
    },
  }),
})

const eventRule = new aws.cloudwatch.EventRule("newS3ObjectRule", {
  eventPattern: $util.jsonStringify({
    source: ["aws.s3"],
    "detail-type": ["Object Created"],
    detail: {
      bucket: {
        name: [bucket.name],
      },
      object: {
        key: [{ prefix: "emails/" }],
      },
    },
  }),
})

const role = new aws.iam.Role(
  `EventBridgeRole`,
  {
    name: `${$app.name}-${$app.stage}-EventBridgeRole`,
    assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({
      Service: "events.amazonaws.com",
    }),
    inlinePolicies: [
      {
        policy: stateMachine.arn.apply((arn) =>
          aws.iam
            .getPolicyDocument({
              version: "2012-10-17",
              statements: [
                {
                  effect: "Allow",
                  actions: ["states:StartExecution"],
                  resources: [arn],
                },
              ],
            })
            .then((doc) => doc.json)
        ),
      },
    ],
  },
  { dependsOn: [stateMachine] }
)

new aws.cloudwatch.EventTarget("ruleTarget", {
  rule: eventRule.name,
  arn: stateMachine.arn,
  roleArn: role.arn,
})
