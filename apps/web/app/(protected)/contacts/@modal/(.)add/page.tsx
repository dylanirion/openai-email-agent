import { Form } from "app/(protected)/contacts/add/Form"
import { Modal } from "components/modal/Modal"

export default function Page() {
  return (
    <Modal className="w-full overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl">
      <Form />
    </Modal>
  )
}
