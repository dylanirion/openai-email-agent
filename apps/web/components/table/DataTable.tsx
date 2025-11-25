"use client"

import { flexRender } from "@tanstack/react-table"
import { Skeleton } from "components/skeleton/Skeleton"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table"
import { useTable } from "./TableProvider"

export function DataTable<TData>() {
  const { table, isLoading } = useTable<TData>()
  const { rows } = table.getRowModel()
  const columns = table.getAllColumns()
  const { pageSize } = table.getState().pagination

  return (
    <>
      {!isLoading ? (
        <div className="overflow-hidden rounded-md border border-gray-300">
          <Table>
            <TableHeader className="bg-gray-50">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="bg-white">
              {rows?.length ? (
                rows.map((row, i) => (
                  <TableRow
                    key={`${row.id}_${i}`}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      ) : (
        <DataTableSkeleton rows={pageSize} />
      )}
    </>
  )
}

export function DataTableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="w-full overflow-hidden rounded-md border border-gray-300">
      <Table>
        <TableHeader className="bg-gray-50">
          <TableRow>
            {[...Array(4).keys()].map((i) => (
              <TableHead key={i}></TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="bg-white">
          {[...Array(rows).keys()].map((i) => (
            <TableRow key={i}>
              {["w-1/8", "w-1/2", "w-1/4", "w-1/8"].map((td, j) => (
                <TableCell key={j} className={td}>
                  <Skeleton className={"h-6 w-full"} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
