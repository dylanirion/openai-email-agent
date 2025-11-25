// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "openai-email-agent",
      removal: input?.stage === "production" ? "retain" : "remove",
      //protect: ["production"].includes(input?.stage),
      home: "aws",
      providers: {
        aws: {
          region: process.env.AWS_REGION as $util.Input<aws.Region>,
          profile: process.env.AWS_PROFILE,
        },
        "docker-build": "0.0.10",
      },
    }
  },
  async run() {
    const readdirSync = await import("fs").then((mod) => mod.readdirSync)
    for (const value of readdirSync("./infra/")) {
      await import("./infra/" + value)
    }
  },
})
