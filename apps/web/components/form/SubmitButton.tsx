"use client"

import { type ComponentProps } from "react"
import { useFormStatus } from "react-dom"

export function SubmitButton(props: ComponentProps<"button">) {
  const { pending } = useFormStatus()
  const { children, ...rest } = props
  return (
    <button {...rest} disabled={pending}>
      {children}
    </button>
  )
}
