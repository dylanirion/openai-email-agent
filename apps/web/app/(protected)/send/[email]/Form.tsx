"use client"

import { send } from "app/_actions/send"
import { Spinner } from "components/form/Spinner"
import { SubmitButton } from "components/form/SubmitButton"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

export function Form({
  from,
  to,
  subject,
  body,
}: {
  from?: string
  to?: string
  subject?: string
  body?: string
}) {
  return (
    <form
      action={
        (
          formData //withXAmzContentSha256(() =>
        ) => send(formData)
        //)
      }
      className="relative"
    >
      <Spinner />
      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
        <div className="sm:col-span-4">
          <label htmlFor="from" className="block text-sm/6 font-medium">
            From
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-gray-200 pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="from"
                name="from"
                type="text"
                className="pointer-events-none block min-w-0 grow py-1.5 pr-3 pl-1 text-base focus:outline-none sm:text-sm/6"
                defaultValue={from}
                readOnly={true}
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="to" className="block text-sm/6 font-medium">
            To
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="to"
                name="to"
                type="text"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                placeholder="person@example.com"
                autoComplete="off"
                defaultValue={to}
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-full">
          <label htmlFor="subject" className="block text-sm/6 font-medium">
            Subject
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="subject"
                name="subject"
                type="text"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                autoComplete="off"
                defaultValue={subject}
              />
            </div>
          </div>
        </div>

        <div className="col-span-full">
          <label htmlFor="body" className="block text-sm/6 font-medium">
            Body
          </label>
          <div className="mt-2">
            <textarea
              id="body"
              name="body"
              rows={12}
              className="block w-full rounded-md bg-white px-3 py-1.5 text-base outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
              defaultValue={body}
            />
          </div>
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
  )
}
