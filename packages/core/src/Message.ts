import { CreateEntityItem, Entity, EntityItem, QueryResponse } from "electrodb"

export const Message = new Entity({
  model: {
    entity: "message",
    version: "1",
    service: "contacts",
  },
  attributes: {
    threadId: {
      type: "string",
      required: true,
    },
    timestamp: {
      type: "string",
      readOnly: true,
      required: true,
      default: () => new Date().toISOString(),
      set: () => new Date().toISOString(),
    },
    email: {
      type: "string",
      required: true,
    },
    emailId: {
      type: "string",
    },
    messageId: {
      type: "string",
    },
    role: {
      type: "string",
      required: true,
      enum: ["user", "assistant", "tool"],
    },
    content: {
      type: "string",
    },
    token: {
      type: "string",
    },
    tool_calls: {
      type: "list",
      items: {
        type: "map",
        properties: {
          id: {
            type: "string",
          },
          type: {
            type: "string",
            enum: ["function"],
          },
          function: {
            type: "map",
            properties: {
              name: {
                type: "string",
              },
              arguments: {
                type: "string",
              },
            },
          },
        },
      },
    },
    tool_call_id: {
      type: "string",
    },
  },
  indexes: {
    byEmail: {
      collection: ["person", "messages"],
      pk: {
        field: "pk",
        composite: ["email"],
      },
      sk: {
        field: "sk",
        composite: ["threadId", "timestamp"],
      },
    },
    byThread: {
      index: "gsi1",
      pk: {
        field: "gsi1pk",
        composite: ["threadId"],
      },
      sk: {
        field: "gsi1sk",
        composite: ["timestamp"],
      },
    },
  },
})

export type MessageItem = EntityItem<typeof Message>
export type CreateMessageItem = CreateEntityItem<typeof Message>
export type MessageQueryResponse = QueryResponse<typeof Message>
