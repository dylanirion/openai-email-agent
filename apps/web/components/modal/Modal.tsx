"use client"

import { ComponentProps } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogPanel } from "@headlessui/react"

export function Modal(props: Omit<ComponentProps<"div">, "onClose" | "role">) {
  const { className, children, ...rest } = props
  const router = useRouter()
  return (
    <Dialog
      as="div"
      open={true}
      className="relative z-10"
      onClose={() => router.back()}
      {...rest}
    >
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex w-screen items-center justify-center overflow-y-auto p-4">
        <div className="flex min-h-full min-w-2/3 items-start justify-center p-4 text-center">
          <DialogPanel className={className}>{children}</DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
