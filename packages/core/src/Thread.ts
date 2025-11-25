import { Entity, EntityItem, QueryResponse, CreateEntityItem } from "electrodb";

export const Thread = new Entity({
  model: {
    entity: "thread",
    version: "1",
    service: "contacts",
  },
  attributes: {
    threadId: {
      type: "string",
      required: true,
    },
    email: {
      type: "string",
      required: true,
    },
    status: {
      type: "string",
      enum: ["open", "closed"],
      required: true,
      default: () => "open",
    },
    lastInteraction: {
      type: "string",
      required: true,
      default: () => new Date().toISOString(),
    },
  },
  indexes: {
    byEmail: {
      pk: {
        field: "pk",
        composite: ["email"],
      },
      sk: {
        field: "sk",
        composite: ["threadId"],
      },
    },
    byStatus: {
      index: "gsi1",
      pk: {
        field: "gsi1pk",
        composite: ["status"],
      },
      sk: {
        field: "gsi1sk",
        composite: ["lastInteraction"],
      },
    },
  },
});

export type ThreadItem = EntityItem<typeof Thread>;
export type CreateThreadItem = CreateEntityItem<typeof Thread>;
export type ThreadQueryResponse = QueryResponse<typeof Thread>;
