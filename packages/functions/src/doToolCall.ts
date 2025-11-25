import { Contacts } from "@openai-email-agent/core/Contacts"
import { type Handler } from "aws-lambda"
import type OpenAI from "openai"

export const handler: Handler<
  {
    email: string
    threadId: string
    toolCall: OpenAI.Chat.Completions.ChatCompletionMessageToolCall
  },
  string | 
  {
    success: boolean,
    reason: string,
  }
> = async (event) => {
  const { email, threadId, toolCall } = event
  const { function: fn } = toolCall

  console.log(`${fn.name} ${fn.arguments}`)
  const {
    data: {
      //TODO: departments should be enum?
      contacts: [{institution, department, position, status}],
      preferences: existing,
    },
  } = await Contacts.collections.person({ email }).go()

  if (fn.name === "set_announcement_months") {
    const { months }: { months: string[] } = JSON.parse(fn.arguments)
    const toAdd = months.filter(
      (month) => !existing.map(({ month }) => month).includes(month)
    )
    const toRemove = existing
      .filter(({ month }) => !months.includes(month))
      .map(({ month }) => month)

    return await Contacts.transaction
      .write(({ preferences, threads }) => [
        ...toAdd.map((month) =>
          preferences
            .put({
              email,
              month,
              institution,
            })
            .commit()
        ),
        ...toRemove.map((month) =>
          preferences
            .delete({
              email,
              month,
            })
            .commit()
        ),
        threads.patch({ email, threadId }).set({ status: "closed" }).commit(),
      ])
      .go()
      .then(() => "success")
      .catch((e) => {
        console.log(e)
        return "failed"
      })
  }
  if (fn.name === "set_do_not_contact") {
    //TODO: "do not contact" inferred from "contacted" && thread closed?
    return await Contacts.transaction
      .write(({ preferences, threads }) => [
        ...existing.map(({ month }) =>
          preferences
            .delete({
              email,
              month,
            })
            .commit()
        ),
        threads.patch({ email, threadId }).set({ status: "closed" }).commit(),
      ])
      .go()
      .then(() => "success")
      .catch((e) => {
        console.log(e)
        return "failed"
      })
  }
  //TODO: log threadId as "source"
  if (fn.name === "add_new_contact") {
    const {
      email: newEmail,
      firstName,
      lastName,
      department: dept,
      position: pos,
      fromCC,
    }: {
      email: string
      firstName: string
      lastName: string | null
      department: string | null
      position: string | null
      fromCC: boolean
    } = JSON.parse(fn.arguments)

    if (status === "contacted") {
      return Contacts.entities.threads
        .patch({ email, threadId })
        .set({ status: "closed" })
        .go()
        .then(() => ({
          success: false,
          reason: "Already contacted",
        }))
        .catch((e) => {
          console.log(e)
          return "failed"
        })
    }

    //TODO: trigger new email if not previously contacted or included in CC
    return await Contacts.transaction
      .write(({ contacts, threads }) => [
        //TODO: this will always create a new entry because of dataAdded index
        contacts
          .create({
            email: newEmail,
            firstName,
            lastName: lastName ?? "",
            institution,
            department: dept ?? department,
            position: pos ?? position ?? undefined,
          })
          .commit(),
        threads.patch({ email, threadId }).set({ status: "closed" }).commit(),
      ])
      .go()
      .then(() => "success")
      .catch((e) => {
        console.log(e)
        return "failed"
      })
  }

  return "success"
}
