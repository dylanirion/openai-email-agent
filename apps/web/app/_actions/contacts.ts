"use server"

import { redirect } from "next/navigation"
import { Contacts } from "@openai-email-agent/core/Contacts"
import { ColumnFiltersState, SortingState } from "@tanstack/react-table"

import { auth, login } from "./auth"

export async function getAllContacts(
  limit: number = 10,
  cursor: string | null = null,
  sorting: SortingState = [],
  columnFilters: ColumnFiltersState = []
) {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  //TODO: scan include entire table! messages included!
  const { data } = await Contacts.entities.contacts.scan.go({
    count: limit,
    cursor,
    params: {
      ReturnConsumedCapacity: "TOTAL",
    },
  })
  return {
    items: data.map((contact) => ({ ...contact, id: contact.email })),
    total: 1,
  }
}

export async function addContact(formData: FormData) {
  const subject = await auth()
  if (!subject) {
    await login()
  }

  const rawFormData = {
    email: formData.get("email").toString(),
    firstName: formData.get("firstName").toString(),
    lastName: formData.get("lastName").toString(),
    position: formData.get("position").toString(),
    institution: formData.get("institution").toString(),
    department: formData.get("department").toString(),
  }
  //TODO: authenticate, authorize
  await Contacts.entities.contacts.create(rawFormData).go()
  redirect("/contacts")
}
