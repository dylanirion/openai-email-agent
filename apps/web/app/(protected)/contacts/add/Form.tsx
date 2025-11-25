"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { addContact } from "app/_actions/contacts"
import { Spinner } from "components/form/Spinner"
import { SubmitButton } from "components/form/SubmitButton"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

export function Form() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationKey: ["data"],
    mutationFn: (formData: FormData) =>
      //withXAmzContentSha256(() =>
      addContact(formData),
    //),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["data"] })
    },
    onError: (error) => {
      //TODO: do something?
      console.error(error)
    },
  })
  return (
    <form action={mutation.mutate} className="relative">
      <Spinner />
      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
        <div className="sm:col-span-4">
          <label htmlFor="email" className="block text-sm/6 font-medium">
            Email Address
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="email"
                name="email"
                type="email"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                placeholder="email@address.com"
                autoComplete="off"
                required
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="firstName" className="block text-sm/6 font-medium">
            First Name
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="firstName"
                name="firstName"
                type="text"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                placeholder="John"
                autoComplete="off"
                required
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="lastName" className="block text-sm/6 font-medium">
            Last Name
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="lastName"
                name="lastName"
                type="text"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                placeholder="Doe"
                autoComplete="off"
                required
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="position" className="block text-sm/6 font-medium">
            Position
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="position"
                name="position"
                type="test"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                autoComplete="off"
                required
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="institution" className="block text-sm/6 font-medium">
            Institution
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="institution"
                name="institution"
                type="text"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                autoComplete="off"
                required
              />
            </div>
          </div>
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="department" className="block text-sm/6 font-medium">
            Department
          </label>
          <div className="mt-2">
            <div className="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">
              <input
                id="department"
                name="department"
                type="text"
                className="block min-w-0 grow py-1.5 pr-3 pl-1 text-base placeholder:text-gray-400 focus:outline-none sm:text-sm/6"
                autoComplete="off"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end">
        <SubmitButton
          type="submit"
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Add
        </SubmitButton>
      </div>
    </form>
  )
}
