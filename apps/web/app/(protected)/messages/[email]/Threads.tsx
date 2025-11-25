"use client"

import Link from "next/link"
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline"
import { useQuery } from "@tanstack/react-query"
import { getAllMessagesByEmail } from "app/_actions/messages"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

export function Threads({ email }: { email: string }) {
  const { data: messages } = useQuery({
    queryKey: [email, "messages"],
    queryFn: () =>
      //withXAmzContentSha256(async () =>
      getAllMessagesByEmail(email),
    // ),
  })

  const threads = Array.from(
    messages?.reduce((map, msg) => {
      const current = map.get(msg.threadId) || "0"
      map.set(
        msg.threadId,
        new Date(msg.timestamp) > new Date(current) ? msg.timestamp : current
      )
      return map
    }, new Map<string, string>()) ?? []
  )
    .sort(([, a], [, b]) => new Date(b).getTime() - new Date(a).getTime())
    .map(([threadId]) => threadId)

  return (
    <div className="w-64 space-y-1">
      {threads.map((item, i) => (
        <Link
          key={i}
          href={`/messages/${email}?thread=${item}`}
          className="block w-full"
        >
          <div className="flex items-center space-x-2 rounded-md px-2 py-1.5">
            <ChatBubbleLeftRightIcon className="size-6 flex-shrink-0" />
            <span className="truncate">{item}</span>
          </div>
        </Link>
      ))}
    </div>
  )
}
