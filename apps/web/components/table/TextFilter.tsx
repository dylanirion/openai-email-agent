import { useCallback, useEffect, useState, type ChangeEvent } from "react"
import { useDebounce } from "hooks/useDebounce"

import { useTable } from "./TableProvider"

export function TextFilter<TData>({
  className,
  placeholder,
  column,
}: {
  className?: string
  placeholder?: string
  column: string
}) {
  const { table } = useTable<TData>()
  const [filter, setFilter] = useState<string | undefined>(undefined)
  const col = table.getColumn(column)

  const debouncedSearchFilter = useDebounce((value: string) => {
    col?.setFilterValue([value]) //TODO: do I need to strip off commas and semi-colons here?
  }, 500)

  const handleSearch = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      setFilter(e.target.value)
      debouncedSearchFilter(e.target.value)
    },
    [debouncedSearchFilter]
  )

  useEffect(() => {
    return () => {
      debouncedSearchFilter.cancel()
    }
  }, [debouncedSearchFilter])

  return (
    <input
      className={className}
      placeholder={placeholder ?? ""}
      value={filter ?? ""}
      onChange={handleSearch}
    />
  )
}
