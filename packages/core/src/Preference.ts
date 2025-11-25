import { CreateEntityItem, Entity, EntityItem, QueryResponse } from "electrodb"

export const Preference = new Entity({
  model: {
    entity: "preference",
    version: "1",
    service: "contacts",
  },
  attributes: {
    email: {
      type: "string",
      required: true,
    },
    month: {
      type: "string",
      enum: ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
      required: true,
    },
    institution: {
      type: "string",
      required: true,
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
        composite: ["month"],
      },
    },
    byMonth: {
      index: "gsi1",
      pk: {
        field: "gsi1pk",
        composite: ["month"],
      },
      sk: {
        field: "gsi1sk",
        composite: ["email"],
      },
    },
    byInstitution: {
      index: "gsi2",
      pk: {
        field: "gsi2pk",
        composite: ["institution"],
      },
      sk: {
        field: "gsi2sk",
        composite: ["email"],
      },
    },
  },
})

export type PreferenceItem = EntityItem<typeof Preference>
export type CreatePreferenceItem = CreateEntityItem<typeof Preference>
export type PreferenceQueryResponse = QueryResponse<typeof Preference>
