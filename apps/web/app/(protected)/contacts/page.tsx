import { Suspense } from "react"
import { type Metadata } from "next"
import Link from "next/link"
import { QueryClient } from "@tanstack/react-query"
import { getAllContacts } from "app/_actions/contacts"
import { DataTableSkeleton } from "components/table/DataTable"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

import { ContactsTable } from "./ContactsTable"

export const metadata: Metadata = {
  title: "Contacts",
}

export default async function AllContactsPage() {
  const queryClient = new QueryClient()
  await queryClient.prefetchQuery({
    queryKey: [
      "data",
      { offset: 12, page: 0 },
      [{ desc: true, id: "email" }],
      [],
    ],
    queryFn: () =>
      //withXAmzContentSha256(() =>
      getAllContacts(12, "null", [{ desc: true, id: "email" }], []),
    //),
  })

  return (
    <>
      <div className="mb-6 flex items-center justify-end">
        <Link
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          href="/contacts/add"
        >
          Add
        </Link>
      </div>
      <Suspense fallback={<DataTableSkeleton rows={12} />}>
        <ContactsTable />
      </Suspense>
    </>
  )
}
