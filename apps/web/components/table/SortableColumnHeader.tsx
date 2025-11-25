import { MouseEvent } from "react"
import { ChevronUpDownIcon } from "@heroicons/react/24/outline"
import type { Column } from "@tanstack/react-table"

export function SortableColumnHeader<TData, TValue>({
  column,
  header,
}: {
  column: Column<TData, TValue>
  header: string
}) {
  const handleSortChange = (e: MouseEvent) => {
    e.preventDefault()
    const { getToggleSortingHandler } = column
    const toggleSorting = getToggleSortingHandler()
    toggleSorting && toggleSorting(e)
  }

  return (
    <button
      className="inline-flex items-center text-left text-sm font-medium uppercase"
      onClick={handleSortChange}
    >
      {header}
      <span className="sr-only">Sort</span>
      <ChevronUpDownIcon className="size-5" aria-hidden="true" />
    </button>
  )
}
