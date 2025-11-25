"use client"

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Table,
} from "@tanstack/react-table"
import { useStorage } from "hooks/useStorage"
import { cn } from "utils/cn"

interface FilterVariant {
  type: "text" | "select" | "fuzzySelect"
  value: string[]
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- to match original declaration
  interface TableMeta<TData extends RowData> {
    facetCounts?: { [k: string]: Map<string, number> }
    cursor: string
  }
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- to match original declaration
  interface ColumnMeta<TData extends RowData, TValue> {
    filterVariant: FilterVariant["type"]
  }
}

interface TableProviderProps<TData extends RowData> {
  columns: ColumnDef<TData>[]
  queryFn: (
    limit: number,
    cursor: string | null,
    sorting?: SortingState,
    columnFilters?: ColumnFiltersState
  ) => Promise<{ items: TData[]; total: number }>
  defaultSort: SortingState
}

const SESSIONSTORAGEKEY = "TableProvider::Table:RowSelection"

export function TableProvider<TData extends { id: string | number }>({
  columns,
  queryFn,
  children,
  defaultSort,
}: PropsWithChildren<TableProviderProps<TData>>) {
  const pathname = usePathname()
  const router = useRouter()
  const params = useSearchParams()
  const page = parseInt(params.get("page") ?? "1") - 1
  const offset = parseInt(params.get("offset") ?? "12")
  const sorting =
    splitSortString(params.get("sort"))?.filter((sort) =>
      columns
        .map(
          (column) =>
            ("accessorKey" in column && column.accessorKey) ?? column.id
        )
        .includes(sort.id)
    ) || defaultSort
  const columnFilters =
    splitFilterString(params.get("filter"))?.filter((filter) =>
      columns
        .map(
          (column) =>
            ("accessorKey" in column && column.accessorKey) ?? column.id
        )
        .includes(filter.id)
    ) ?? []
  const pagination = { pageIndex: page, pageSize: offset }
  const { getItem, setItem } = useStorage("session")
  const [rowSelection, setRowSelection] = useState<RowSelectionState>(
    () => getItem<RowSelectionState>(SESSIONSTORAGEKEY) ?? {}
  )
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["data", { page, offset }, sorting, columnFilters],
    queryFn: ({
      meta,
    }): Promise<{
      items: TData[]
      total: number
      facetCounts?: { [k: string]: Map<string, number> }
    }> =>
      queryFn(
        offset,
        (meta?.cursor as string) ?? null,
        sorting,
        columnFilters?.map(({ id, value }) => {
          const column = columns.find(
            (column) => "accessorKey" in column && column.accessorKey === id
          ) ?? { meta: { filterVariant: "text" } }
          const { filterVariant } = column.meta ?? {}
          return { id, type: filterVariant ?? "text", value }
        })
      ),
    placeholderData: keepPreviousData,
  })

  const defaultData = useMemo<TData[]>(() => [], [])

  const table = useReactTable<TData>({
    data: data?.items ?? defaultData,
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => String(row.id),
    manualSorting: true,
    manualPagination: true,
    manualFiltering: true,
    onSortingChange: (updater) => {
      const sort = updater instanceof Function ? updater(sorting) : updater
      const updatedParams = new URLSearchParams(params.toString())
      if (isNotDefaultSort(sort, defaultSort) && sort.length !== 0) {
        updatedParams.set(
          "sort",
          `${sort.map(({ id, desc }) => `${id}:${desc ? "desc" : "asc"}`).join(";")}`
        )
        router.push(pathname + "?" + updatedParams.toString())
      } else {
        updatedParams.delete("sort")
        router.push(pathname + "?" + updatedParams.toString())
      }
    },
    onColumnFiltersChange: (updater) => {
      const filters =
        updater instanceof Function ? updater(columnFilters) : updater
      const updatedParams = new URLSearchParams(params.toString())
      if (filters.length) {
        updatedParams.set(
          "filter",
          `${filters.map(({ id, value }) => `${id}:${(value as string[]).join(",")}`).join(";")}`
        )
        router.push(pathname + "?" + updatedParams.toString())
      } else {
        updatedParams.delete("filter")
        router.push(pathname + "?" + updatedParams.toString())
      }
    },
    onPaginationChange: (updater) => {
      const { pageIndex } =
        updater instanceof Function ? updater(pagination) : updater
      const updatedParams = new URLSearchParams(params.toString())
      if (pageIndex) {
        updatedParams.set("page", String(pageIndex + 1))
        router.push(pathname + "?" + updatedParams.toString())
      } else {
        updatedParams.delete("page")
        router.push(pathname + "?" + updatedParams.toString())
      }
    },
    onRowSelectionChange: (updater) => {
      const newSelectionState =
        updater instanceof Function ? updater(rowSelection) : updater
      setItem(SESSIONSTORAGEKEY, newSelectionState)
      setRowSelection(updater)
    },
    state: {
      sorting,
      columnFilters,
      pagination,
      rowSelection,
    },
    pageCount: data?.total ? Math.ceil(data.total / offset) : -1,
    meta: {
      facetCounts: data?.facetCounts,
      cursor: data?.items.length
        ? String(data?.items[data.items.length - 1].id)
        : null,
    },
    getFacetedUniqueValues: (table, column) => () => {
      return (
        table.options.meta?.facetCounts?.[column] ?? new Map<string, number>()
      )
    },
  })

  const context = {
    table: table,
    rowSelection,
    total: data?.total ?? 0,
    isLoading,
    isFetching,
  } as TableContextProps<TData>

  return (
    <TableContext.Provider value={context}>
      <div
        className={cn({
          "cursor-wait [&_*]:cursor-wait": !isLoading && isFetching,
        })}
      >
        {children}
      </div>
    </TableContext.Provider>
  )
}

export interface TableContextProps<TData> {
  table: Table<TData>
  rowSelection: RowSelectionState
  total: number
  isLoading: boolean
  isFetching: boolean
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- allow any table data
const TableContext = createContext<TableContextProps<any> | undefined>(
  undefined
)

export function useTable<TData>() {
  const context = useContext(TableContext)

  if (context === undefined) {
    throw new Error("useTable must be used inside a TableContext")
  }

  return context as TableContextProps<TData>
}

function splitSortString(string: string | null) {
  return string
    ?.split(";")
    .map((sort) => sort?.split(":"))
    .map(([id, direction]) => ({ id, desc: direction === "desc" }))
}

function splitFilterString(string: string | null) {
  return string
    ?.split(";")
    .map((filter) => filter?.split(":"))
    .map(([id, value]) => {
      console.log(value)
      return { id, value: value.split(",") }
    })
}

function isNotDefaultSort(sort: SortingState, defaultSort: SortingState) {
  if (sort.length != defaultSort.length) return true
  return sort.some(
    ({ id, desc }, i) =>
      defaultSort[i].id !== id || defaultSort[i].desc !== desc
  )
}
