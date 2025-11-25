"use client"

import { useSearchParams } from "next/navigation"
import { MessageItem } from "@openai-email-agent/core/Message"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { addHumanResponse, getAllMessagesByEmail } from "app/_actions/messages"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "components/card/Card"
import { Spinner } from "components/form/Spinner"
import { SubmitButton } from "components/form/SubmitButton"
import { cn } from "utils/cn"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

//TODO: prettier search param?
export function Messages({ email }: { email: string }) {
  const params = useSearchParams()
  const queryClient = useQueryClient()

  const { data } = useQuery({
    queryKey: [email, "messages"],
    queryFn: () =>
      //withXAmzContentSha256(async () =>
      getAllMessagesByEmail(email),
    //),
  })

  const mutation = useMutation({
    mutationKey: [email, "messages"],
    mutationFn: ({
      formData,
      message,
    }: {
      formData: FormData
      message: {
        email: string
        threadId: string
        timestamp: string
        tool_call_id: string
        token: string
      }
    }) =>
      //withXAmzContentSha256(() =>
      addHumanResponse.bind(
        null,
        message.email,
        message.threadId,
        message.timestamp,
        message.tool_call_id,
        message.token
      )(formData),
    //),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [email, "messages"] })
    },
  })

  const threads = Array.from(
    data?.reduce((map, msg) => {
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

  const threadId = params.get("thread") ?? threads[0]
  const messages =
    data?.filter((message) => message.threadId === threadId) ?? []

  if (!messages.length)
    return (
      <div className="items-center- flex w-full justify-center p-4">
        <h3>No Messages</h3>
      </div>
    )

  const toolResults = removeToolResultsInPlace(messages)
  return (
    <div className="flex w-full flex-wrap gap-x-3 gap-y-6 p-4">
      {messages.map((message, i) => {
        const dateObj = new Date(message.timestamp)
        return !message.tool_calls ? (
          <Card
            key={i}
            className={cn("w-full border-gray-400 shadow-xl", {
              "ml-12": message.role === "user",
              "mr-12": message.role === "assistant",
            })}
          >
            <CardHeader className="px-6 py-2">
              <CardDescription>
                {`${dateObj.toLocaleTimeString("en-ZA", {
                  timeStyle: "short",
                })} ${dateObj.toLocaleDateString("en-ZA", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="whitespace-pre-wrap">
              {message.content}
            </CardContent>
          </Card>
        ) : (
          message.tool_calls.map((tool_call, j) => {
            const [result] = toolResults.filter(
              (result) => result.tool_call_id == tool_call.id
            )
            return (
              <Card
                key={j}
                className="w-1/3 border-gray-400 bg-gray-200 shadow-xl"
              >
                <CardHeader className="px-6 py-2">
                  <CardDescription>
                    {result?.token
                      ? "Respond to Assistant"
                      : `${dateObj.toLocaleTimeString("en-ZA", {
                          timeStyle: "short",
                        })} ${dateObj.toLocaleDateString("en-ZA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {result?.token ? (
                    <>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(
                          JSON.parse(tool_call.function.arguments)
                        ).map(([key, value]: [string, string | object]) => (
                          <span key={key} className="flex flex-wrap gap-1">
                            <RenderValue value={value} />
                          </span>
                        ))}
                      </div>
                      <form
                        action={(formData) =>
                          mutation.mutate({
                            formData,
                            message: result,
                          })
                        }
                        className="relative"
                      >
                        <Spinner />
                        <textarea
                          className="w-full bg-white p-2"
                          rows={3}
                          id="response"
                          name="response"
                        ></textarea>
                        <div className="flex items-center justify-end">
                          <SubmitButton
                            type="submit"
                            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                          >
                            Send
                          </SubmitButton>
                        </div>
                      </form>
                    </>
                  ) : (
                    <>
                      <div>{tool_call.function.name}</div>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(
                          JSON.parse(tool_call.function.arguments)
                        ).map(([key, value]: [string, string | object]) => (
                          <span key={key} className="flex flex-wrap gap-1">
                            <RenderValue value={value} />
                          </span>
                        ))}
                      </div>
                      <div>{result?.content ?? ""}</div>
                    </>
                  )}
                </CardContent>
              </Card>
            )
          })
        )
      })}
    </div>
  )
}

function RenderValue({ value }: { value: string | object }) {
  if (typeof value === "object" && value !== null) {
    return (
      <>
        {Object.entries(value).map(([nestedKey, nestedValue]) => (
          <span key={nestedKey}>
            <RenderValue value={nestedValue} />
          </span>
        ))}
      </>
    )
  }
  return <span>{String(value)}</span>
}

function removeToolResultsInPlace(
  arr: MessageItem[]
): Required<
  Pick<
    MessageItem,
    | "email"
    | "threadId"
    | "timestamp"
    | "role"
    | "content"
    | "tool_call_id"
    | "token"
  >
>[] {
  const removedElements = []

  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i].role === "tool") {
      const removed = arr.splice(i, 1)[0]
      removedElements.unshift(removed)
    }
  }

  return removedElements
}
