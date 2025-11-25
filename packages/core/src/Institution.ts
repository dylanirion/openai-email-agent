import { CreateEntityItem, Entity, EntityItem, QueryResponse } from "electrodb"
import { v4 as uuid } from "uuid"

//TODO: hierarchical structure?
//https://aws.amazon.com/blogs/database/model-hierarchical-automotive-component-data-using-amazon-dynamodb/
export const Institution = new Entity({
  model: {
    entity: "department",
    version: "1",
    service: "contacts",
  },
  attributes: {
    institutionId: {
      type: "string",
      default: () => uuid(),
    },
    departmentId: {
      type: "string",
      default: () => uuid(),
    },
    institution: {
      type: "string",
    },
    department: {
      type: "string",
    },
    facultyDirectoryUrl: {
      type: "string",
    },
    //TODO: variable for whether department has marine bio?
    country: {
      type: "string",
    },
    stateOrProvince: {
      type: "string",
    },
    city: {
      type: "string",
    },
  },
  indexes: {
    byInstitution: {
      pk: {
        field: "pk",
        composite: ["institutionId"],
      },
      sk: {
        field: "sk",
        composite: ["departmentId"],
      },
    },
  },
})

export type DepartmentItem = EntityItem<typeof Institution>
export type CreateDepartmentItem = CreateEntityItem<typeof Institution>
export type DepartmentQueryResponse = QueryResponse<typeof Institution>
