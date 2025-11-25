import { type Metadata } from "next"

import { Form } from "./Form"

export const metadata: Metadata = {
  title: "Add Contact",
}

//TODO: feedback
export default function AddContact() {
  return <Form />
}
