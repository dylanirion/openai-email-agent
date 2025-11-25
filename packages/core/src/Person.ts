import { CreateEntityItem, Entity, EntityItem, QueryResponse } from "electrodb"

//TODO: https://electrodb.dev/en/mutations/transact-write/#example---unique-constraint
export const Person = new Entity({
  model: {
    entity: "person",
    version: "1",
    service: "contacts",
  },
  attributes: {
    institution: {
      type: "string",
      required: true,
    },
    email: {
      type: "string",
      required: true,
    },
    firstName: {
      type: "string",
      required: true,
    },
    lastName: {
      type: "string",
      required: true,
    },
    department: {
      type: "string",
    },
    position: {
      type: "string",
    },
    title: {
      type: "string",
    },
    status: {
      type: "string",
      required: true,
      enum: ["uncontacted", "contacted"],
      default: "uncontacted",
    },
    lastInteraction: {
      type: "string",
    },
  },
  indexes: {
    byEmail: {
      collection: "person",
      pk: {
        field: "pk",
        composite: ["email"],
      },
      sk: {
        field: "sk",
        composite: ["email"],
      },
    },
    byInstitution: {
      index: "gsi1",
      pk: {
        field: "gsi1pk",
        composite: ["institution"],
      },
      sk: {
        field: "gsi1sk",
        composite: ["department", "email"],
      },
    },
    byStatus: {
      index: "gsi2",
      pk: {
        field: "gsi2pk",
        composite: ["status"],
      },
      sk: {
        field: "gsi2sk",
        composite: ["institution", "email"],
      },
    },
  },
})

export type PersonItem = EntityItem<typeof Person>
export type CreatePersonItem = CreateEntityItem<typeof Person>
export type PersonQueryResponse = QueryResponse<typeof Person>
