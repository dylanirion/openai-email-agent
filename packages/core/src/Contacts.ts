import { DynamoDBClient } from "@aws-sdk/client-dynamodb"
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb"
import { Service, type ElectroEvent } from "electrodb"
import { Resource } from "sst"

import { Message } from "./Message"
import { Person } from "./Person"
import { Preference } from "./Preference"
//import { Institution } from "./Institution";
import { Thread } from "./Thread"

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}))

export const Contacts = new Service(
  {
    contacts: Person,
    preferences: Preference,
    //institutions: Institution,
    threads: Thread,
    messages: Message,
  },
  { client, table: Resource.Contacts.name, logger }
)

function logger(event: ElectroEvent) {
  if (event.type === "results")
    if (event.results.ConsumedCapacity)
      console.log(
        `Consumed Capacity: ${event.results.ConsumedCapacity.CapacityUnits}`
      )
}
