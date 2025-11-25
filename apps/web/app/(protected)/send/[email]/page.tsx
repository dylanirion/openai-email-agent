import { type Metadata } from "next"
import { Contacts } from "@openai-email-agent/core/Contacts"
import { buildMail } from "utils/mail"

import { Form } from "./Form"

export const metadata: Metadata = {
  title: "Send",
}

type Props = {
  params: Promise<{ email?: string }>
}

export default async function Send({ params }: Props) {
  const email = decodeURIComponent((await params).email)
  const { data } = await Contacts.entities.contacts.query
    .byEmail({ email })
    .go()
  const mailContents = buildMail(data[0])
  return (
    <div className="w-full p-4">
      <Form {...mailContents} />
    </div>
  )
}
