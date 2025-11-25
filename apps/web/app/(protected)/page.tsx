import { Card, CardContent, CardHeader } from "components/card/Card"

import { countOpenThreads } from "../_actions/messages"

//https://cookbook.openai.com/examples/completions_usage_api
//https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity-api.html

//TODO: dashboard
export default async function Page() {
  const openThreads = await countOpenThreads()

  return (
    <div className="flex w-full flex-wrap gap-6 p-4">
      <Card className="rounded-md border-gray-200 shadow-md">
        <CardHeader>
          <h1 className="text-2xl font-bold">Open Conversations</h1>
        </CardHeader>
        <CardContent>
          <span className="text-3xl font-bold">{openThreads}</span>
        </CardContent>
      </Card>
      <Card className="rounded-md border-gray-200 shadow-md">
        <CardHeader>
          <h1 className="text-2xl font-bold">Active Institutions</h1>
        </CardHeader>
        <CardContent>
          <span className="text-3xl font-bold">TODO</span>
        </CardContent>
      </Card>
    </div>
  )
}
