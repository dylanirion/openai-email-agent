import type { Metadata } from "next"
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query"
import { getAllMessagesByEmail } from "app/_actions/messages"
import SideNav from "components/nav/AltSideNav"

//import { withXAmzContentSha256 } from "utils/fetchInterceptor"

import { Messages } from "./Messages"
import { Threads } from "./Threads"

type Props = {
  params: Promise<{ email: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const email = decodeURIComponent((await params).email)

  return {
    title: `Messages - ${email}`,
  }
}

export default async function MessagesPage({ params }: Props) {
  const queryClient = new QueryClient()
  const email = decodeURIComponent((await params).email)

  await queryClient.prefetchQuery({
    queryKey: [email, "messages"],
    queryFn: () =>
      //withXAmzContentSha256(() =>
      getAllMessagesByEmail(email),
    //),
  })

  return (
    <div className="flex h-screen flex-col">
      <SideNav title={email}>
        <div className="px-2 pb-4">
          <HydrationBoundary state={dehydrate(queryClient)}>
            <Threads email={email} />
          </HydrationBoundary>
        </div>
      </SideNav>
      <main className="flex-1 overflow-auto">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Messages email={email} />
        </HydrationBoundary>
      </main>
    </div>
  )
}
