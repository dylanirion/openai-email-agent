import { ComponentProps } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline"
import { cn } from "utils/cn"

import { useTable } from "./TableProvider"

interface PaginationProps {
  maxButtons: number
}

//TODO: data-attribute for "current" styling
//TODO: conditional rounding (if ring is present in className?)
export function TablePagination<TData>({
  className,
  maxButtons,
}: PaginationProps & ComponentProps<"ul">) {
  const { table, rowSelection, total, isLoading } = useTable<TData>()
  const {
    getPageCount,
    getCanPreviousPage,
    getCanNextPage,
    previousPage,
    nextPage,
    setPageIndex,
    getState,
  } = table
  const { pageIndex, pageSize } = getState().pagination
  const pageCount = getPageCount()
  const showAllButtons = pageCount <= maxButtons
  const showHeadButtons = pageIndex < maxButtons - 3
  const showTailButtons = pageIndex > pageCount - 5
  const firstItem = pageIndex * pageSize + 1
  const lastItem = Math.min((pageIndex + 1) * pageSize, total)

  const renderPageButtons = () => {
    if (showAllButtons) {
      return Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (
        <PageButton
          key={page}
          className={className}
          currentPage={pageIndex + 1}
          page={page}
          onClick={() => setPageIndex(page - 1)}
        />
      ))
    }

    const buttons = []
    // always show page 1 (index 0)
    buttons.push(
      <PageButton
        key={1}
        className={className}
        currentPage={pageIndex + 1}
        page={1}
        onClick={() => setPageIndex(0)}
      />
    )

    if (showHeadButtons) {
      for (let i = 2; i <= maxButtons - 2; i++) {
        buttons.push(
          <PageButton
            key={i}
            className={className}
            currentPage={pageIndex + 1}
            page={i}
            onClick={() => setPageIndex(i - 1)}
          />
        )
      }
      buttons.push(<EllipsisButton key="ellipsis" className={className} />)
    } else if (showTailButtons) {
      buttons.push(<EllipsisButton key="ellipsis1" className={className} />)
      for (let i = pageCount - maxButtons + 3; i < pageCount; i++) {
        buttons.push(
          <PageButton
            key={i}
            className={className}
            currentPage={pageIndex + 1}
            page={i}
            onClick={() => setPageIndex(i - 1)}
          />
        )
      }
    } else {
      buttons.push(<EllipsisButton key="ellipsis1" className={className} />)
      for (let i = pageIndex - 1; i <= pageIndex + 1; i++) {
        buttons.push(
          <PageButton
            key={i + 1}
            className={className}
            currentPage={pageIndex + 1}
            page={i + 1}
            onClick={() => setPageIndex(i)}
          />
        )
      }
      buttons.push(<EllipsisButton key="ellipsis2" className={className} />)
    }
    // always show last page
    buttons.push(
      <PageButton
        key={pageCount}
        className={className}
        currentPage={pageIndex + 1}
        page={pageCount}
        onClick={() => setPageIndex(pageCount - 1)}
      />
    )

    return buttons
  }

  return (
    <>
      {pageCount > 1 && (
        <nav className={cn("w-full sm:hidden")} aria-label="Pagination">
          <ul className="flex items-center justify-between">
            <li>
              <PaginationButton
                className={cn(className, "rounded-md")}
                onClick={previousPage}
                disabled={!getCanPreviousPage()}
              >
                <span className="px-2">Previous</span>
              </PaginationButton>
            </li>
            <li>
              <PaginationButton
                className={cn(className, "rounded-md")}
                onClick={nextPage}
                disabled={!getCanNextPage()}
              >
                <span className="px-2">Next</span>
              </PaginationButton>
            </li>
          </ul>
        </nav>
      )}
      <div
        className={cn(
          "hidden sm:flex sm:flex-1 sm:items-center sm:justify-between"
        )}
      >
        {!isLoading && !!total && (
          <div>
            <p className="text-sm">
              Showing <span className="font-medium">{firstItem}</span> to{" "}
              <span className="font-medium">{lastItem}</span> of{" "}
              <span className="font-medium">{total}</span> results
              {Object.entries(rowSelection).length > 0 && (
                <>
                  <span>, </span>
                  <span className="font-medium">
                    {Object.entries(rowSelection).length}
                  </span>
                  <span> selected</span>
                </>
              )}
            </p>
          </div>
        )}
        {pageCount > 1 && (
          <nav aria-label="Pagination">
            <ul className="isolate inline-flex -space-x-px rounded-md shadow-sm">
              <li>
                <PaginationButton
                  onClick={previousPage}
                  disabled={!getCanPreviousPage()}
                  className={cn(className, "rounded-l-md")}
                  aria-label="Previous"
                >
                  <ChevronLeftIcon className="size-5" aria-hidden="true" />
                </PaginationButton>
              </li>
              {renderPageButtons()}
              <li>
                <PaginationButton
                  onClick={nextPage}
                  disabled={!getCanNextPage()}
                  className={cn(className, "rounded-r-md")}
                  aria-label="Next"
                >
                  <ChevronRightIcon className="size-5" aria-hidden="true" />
                </PaginationButton>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </>
  )
}

function PageButton({
  className,
  currentPage,
  page,
  onClick,
}: {
  page: number
  currentPage: number
} & ComponentProps<"button">) {
  const isCurrentPage = currentPage === page
  return (
    <li>
      <PaginationButton
        className={cn(className, {
          //TODO: better solution for ring-0?
          "z-10 bg-indigo-600 text-white ring-0": isCurrentPage, //TODO: swap this for data-[current] or aria-current?
        })}
        onClick={onClick}
        disabled={isCurrentPage}
        //data-current={isCurrentPage}
        aria-current={isCurrentPage ? "page" : undefined}
      >
        <span className="px-2">{page}</span>
      </PaginationButton>
    </li>
  )
}

function EllipsisButton({ className }: ComponentProps<"li">) {
  return (
    <li className={cn("pointer-events-none", className)}>
      <span className="px-2">...</span>
    </li>
  )
}

function PaginationButton({
  className,
  onClick,
  disabled,
  children,
  "aria-label": ariaLabel,
}: ComponentProps<"button">) {
  return (
    <button
      className={cn(className, "relative focus:z-20 focus:outline-offset-0", {
        "pointer-events-none": disabled,
      })}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}
