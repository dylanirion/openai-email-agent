"use client"

import { ReactNode, useEffect, useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline"
import { useStorage } from "hooks/useStorage"
import { cn } from "utils/cn"

const LOCALSTORAGEKEY = "openai-email-agent:Messages:SideNav:isExpanded"

//TODO: make button float on page? or prevent scrolling menu?
//TODO: what to do with small screens?
export default function SideNav({ children }: { children: ReactNode }) {
  const { getItem, setItem } = useStorage("local")

  const [isExpanded, setIsExpanded] = useState<boolean>(
    () => getItem<boolean>(LOCALSTORAGEKEY) ?? true
  )

  useEffect(() => {
    setItem(LOCALSTORAGEKEY, isExpanded)
  }, [isExpanded, setItem])

  return (
    <>
      <div
        className={cn(
          "fixed top-0 left-0 z-10 h-screen bg-slate-900 transition-all duration-300 ease-in-out",
          {
            "w-[200px]": isExpanded,
            "w-[68px]": !isExpanded,
          }
        )}
      >
        <aside
          className="group flex h-full w-full flex-col overflow-hidden"
          data-expanded={isExpanded}
        >
          {children}
        </aside>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="absolute right-[-12px] bottom-32 flex size-6 items-center justify-center rounded-full border border-slate-600 bg-slate-900 shadow-md transition-shadow duration-300 ease-in-out hover:shadow-lg"
        >
          {isExpanded ? (
            <ChevronLeftIcon className="size-4 stroke-slate-600" />
          ) : (
            <ChevronRightIcon className="size-4 stroke-slate-600" />
          )}
        </button>
      </div>
      <div
        className={cn("flex-shrink-0", {
          "w-[200px]": isExpanded,
          "w-[68px]": !isExpanded,
        })}
      />
    </>
  )
}
