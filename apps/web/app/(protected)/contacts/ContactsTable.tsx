"use client"

import { PersonItem } from "@openai-email-agent/core/Person"
import { getAllContacts } from "app/_actions/contacts"
import { DataTable } from "components/table/DataTable"
import { TablePagination } from "components/table/TablePagination"
import { TableProvider } from "components/table/TableProvider"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

import { columns } from "./Columns"

type Person = PersonItem & { id: string }

export function ContactsTable() {
  return (
    <TableProvider<Person>
      columns={columns}
      queryFn={
        (limit, cursor, sorting, columnFilters) =>
          //withXAmzContentSha256(() =>
          getAllContacts(limit, cursor, sorting, columnFilters)
        //)
      }
      defaultSort={[{ id: "email", desc: true }]}
    >
      <div className="space-y-3">
        <DataTable<Person> />
        <TablePagination<Person>
          className="bg-gray-50 p-2 text-sm font-semibold text-gray-400 ring-1 ring-gray-300 ring-inset hover:bg-gray-300 dark:bg-slate-700 dark:ring-slate-500 dark:hover:bg-slate-600"
          maxButtons={7}
        />
      </div>
    </TableProvider>
  )
}
