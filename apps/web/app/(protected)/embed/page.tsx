import { type Metadata } from "next"

import { Form } from "./Form"

export const metadata: Metadata = {
  title: "Embed",
}

type Props = {
  params: Promise<{ email?: string }>
}

export default async function Embed({ params }: Props) {
  return (
    <div className="w-full p-4">
      <Form />
    </div>
  )
}
