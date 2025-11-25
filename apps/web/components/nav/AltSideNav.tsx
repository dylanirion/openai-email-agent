import { PropsWithChildren } from "react"
import { ScrollArea } from "components/scroll/ScrollArea"
import { cn } from "utils/cn"

export default function SideNav({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  return (
    <div className="group hover:text-gray-200">
      <div className="relative z-20 h-16 border-b border-gray-400 p-4 shadow-md">
        <span className="text-lg font-bold">{title}</span>
      </div>
      <div className="fixed top-0 bottom-0 left-0 z-10 pt-16 group-hover:border-slate-600 group-hover:bg-slate-900">
        <div
          className={cn(
            "transition-color h-full w-0 border-r border-transparent transition-opacity duration-300 ease-in-out group-hover:w-full"
          )}
        >
          <ScrollArea className="h-full">{children}</ScrollArea>
        </div>
      </div>
    </div>
  )
}
