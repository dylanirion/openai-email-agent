import Link from "next/link"
import {
  Menu,
  MenuButton,
  MenuHeading,
  MenuItem,
  MenuItems,
  MenuSection,
  MenuSeparator,
} from "@headlessui/react"
import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline"
import { type PersonItem } from "@openai-email-agent/core/Person"
import { ColumnDef } from "@tanstack/react-table"
import { SortableColumnHeader } from "components/table/SortableColumnHeader"

type Person = PersonItem & { id: string }

export const columns: ColumnDef<Person>[] = [
  {
    accessorKey: "email",
    header: ({ column }) => (
      <SortableColumnHeader column={column} header="Email" />
    ),
    cell: ({ row }) => {
      const email: string = row.getValue("email")
      return (
        <div className="flex space-x-2 text-base whitespace-nowrap text-indigo-600">
          <Link href={`/messages/${email}`}>{email}</Link>
        </div>
      )
    },
  },
  {
    accessorKey: "institution",
    header: ({ column }) => (
      <SortableColumnHeader column={column} header="Institution" />
    ),
    cell: ({ row }) => {
      const institution: string = row.getValue("institution")
      return (
        <div className="flex space-x-2 text-base whitespace-nowrap">
          {institution}
        </div>
      )
    },
  },
  {
    accessorKey: "position",
    header: ({ column }) => (
      <SortableColumnHeader column={column} header="Position" />
    ),
    cell: ({ row }) => {
      const position: string = row.getValue("position")
      return (
        <div className="flex space-x-2 text-base whitespace-nowrap">
          {position}
        </div>
      )
    },
  },
  {
    accessorKey: "department",
    header: ({ column }) => (
      <SortableColumnHeader column={column} header="Department" />
    ),
    cell: ({ row }) => {
      const department: string = row.getValue("department")
      return (
        <div className="flex space-x-2 text-base whitespace-nowrap">
          {department}
        </div>
      )
    },
  },
  {
    accessorKey: "firstName",
    header: ({ column }) => (
      <SortableColumnHeader column={column} header="First Name" />
    ),
    cell: ({ row }) => {
      const firstName: string = row.getValue("firstName")
      return (
        <div className="flex space-x-2 text-base whitespace-nowrap">
          {firstName}
        </div>
      )
    },
  },
  {
    accessorKey: "lastName",
    header: ({ column }) => (
      <SortableColumnHeader column={column} header="Last Name" />
    ),
    cell: ({ row }) => {
      const lastName: string = row.getValue("lastName")
      return (
        <div className="flex space-x-2 text-base whitespace-nowrap">
          {lastName}
        </div>
      )
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const { email } = row.original

      return (
        <Menu>
          <MenuButton className="h-8 w-8 cursor-pointer">
            <span className="sr-only">Open menu</span>
            <EllipsisHorizontalIcon />
          </MenuButton>
          <MenuItems
            className="min-w-24 rounded-md border border-gray-300 bg-white p-1 text-sm/6 [--anchor-gap:var(--spacing-1)] focus:outline-none"
            anchor="bottom end"
          >
            <MenuSection>
              <MenuHeading className="font-medium">Actions</MenuHeading>
              <MenuItem>
                <Link className="block" href={`/send/${email}`}>
                  Send
                </Link>
              </MenuItem>
              <MenuSeparator className="my-1 h-px bg-black" />
              <MenuItem>
                <Link className="block" href="#">
                  Edit
                </Link>
              </MenuItem>
              <MenuItem>
                <Link className="block" href="#">
                  Delete
                </Link>
              </MenuItem>
            </MenuSection>
          </MenuItems>
        </Menu>
      )
    },
  },
]
