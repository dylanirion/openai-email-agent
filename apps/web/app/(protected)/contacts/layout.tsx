import { ReactNode } from "react"

export default function Layout({
  children,
  modal,
}: {
  children: ReactNode
  modal: ReactNode
}) {
  return (
    <div className="w-full p-4">
      {children}
      {modal}
    </div>
  )
}
