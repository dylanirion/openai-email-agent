"use client"

import { ChangeEvent, useActionState, useState, type MouseEvent } from "react"
import { getEmbedding } from "app/_actions/embed"
import { Spinner } from "components/form/Spinner"
import { SubmitButton } from "components/form/SubmitButton"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

export function Form() {
  const [input, setInput] = useState<string>()
  const [isCopySuccess, setCopySuccess] = useState<boolean>(false)
  const [value, formAction] = useActionState(
    (previousState: number[], formData: FormData) =>
      //withXAmzContentSha256(async () => await
      getEmbedding(formData),
    //),
    []
  )

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setInput(event.currentTarget.value)
  }

  const copyToClipboard = (event: MouseEvent<HTMLButtonElement>) => {
    if (value.length) {
      navigator.clipboard.writeText(value.join(", "))
      setCopySuccess(true)
      setTimeout(() => {
        setCopySuccess(false)
      }, 2000)
    }
  }

  return (
    <>
      <form action={formAction} className="relative">
        <Spinner />
        <div>
          <div className="mt-2">
            <textarea
              id="input"
              name="input"
              rows={12}
              className="block w-full rounded-md bg-white px-3 py-1.5 text-base outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
              value={input}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end">
          <SubmitButton
            type="submit"
            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Send
          </SubmitButton>
        </div>
      </form>
      <div className="mt-12 w-full">
        <div className="relative block w-full rounded-lg px-3 py-1.5 outline-1 -outline-offset-1 outline-gray-300">
          <input
            className="w-full rounded-md py-1.5 text-sm"
            type="text"
            value={value.join(", ")}
            readOnly
          />
          <button
            className="absolute end-2 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-md bg-indigo-600 p-2 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            onClick={copyToClipboard}
            disabled={!value.length}
          >
            {isCopySuccess ? (
              <span className="inline-flex items-center">
                <svg
                  className="me-1.5 h-3 w-3 text-blue-700"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 16 12"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M1 5.917 5.724 10.5 15 1.5"
                  />
                </svg>
                <span className="text-xs font-semibold text-blue-700">
                  Copied
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center">
                <svg
                  className="me-1.5 h-3 w-3"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 18 20"
                >
                  <path d="M16 1h-3.278A1.992 1.992 0 0 0 11 0H7a1.993 1.993 0 0 0-1.722 1H2a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2Zm-3 14H5a1 1 0 0 1 0-2h8a1 1 0 0 1 0 2Zm0-4H5a1 1 0 0 1 0-2h8a1 1 0 1 1 0 2Zm0-5H5a1 1 0 0 1 0-2h2V2h4v2h2a1 1 0 1 1 0 2Z" />
                </svg>
                <span className="text-xs font-semibold">Copy</span>
              </span>
            )}
          </button>
        </div>
      </div>
    </>
  )
}
