import { type ReactNode } from "react"

import "./globals.css"

export default async function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        <div className="min-h-full w-full">{children}</div>
      </body>
    </html>
  )
}
