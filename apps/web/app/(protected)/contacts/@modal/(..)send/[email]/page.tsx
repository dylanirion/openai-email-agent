import { Contacts } from "@openai-email-agent/core/Contacts"
import { Form } from "app/(protected)/send/[email]/Form"
import { Modal } from "components/modal/Modal"
import { buildMail } from "utils/mail"

type Props = {
  params: Promise<{ email?: string }>
}

export default async function Page({ params }: Props) {
  const email = decodeURIComponent((await params).email)
  const { data } = await Contacts.entities.contacts.query
    .byEmail({ email })
    .go()
  const mailContents = buildMail(data[0])
  return (
    <Modal className="w-full overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl">
      <Form {...mailContents} />
    </Modal>
  )
}
