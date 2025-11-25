import { type ReactNode } from "react"
import { QueryProvider } from "contexts/Query"

import { auth, login } from "../_actions/auth"

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode
}) {
  const subject = await auth()
  if (!subject) await login()

  return <QueryProvider>{children}</QueryProvider>
}
