import { stateMachine } from "./api"
import { auth } from "./auth"
import { highPriority, lowPriority } from "./queue"
import { secrets } from "./secrets"
import { table } from "./storage"

// https://github.com/sst/sst/issues/4684
/*
let oac = {} as aws.cloudfront.OriginAccessControl
if ($app.stage === "production") {
  oac = new aws.cloudfront.OriginAccessControl("OAC", {
    name: `${$app.name}-${$app.stage}-OAC`,
    description: "Next.Js OAC",
    originAccessControlOriginType: "lambda",
    signingBehavior: "always",
    signingProtocol: "sigv4",
  })
}
*/

export const web = new sst.aws.Nextjs("Web", {
  path: "apps/web",
  link: [
    auth,
    table,
    lowPriority,
    highPriority,
    secrets.agentDisplayName,
    secrets.agentUserName,
    secrets.sendDomain,
    secrets.openAiKey,
  ],
  transform: {
    server: (args) => {
      /*
      if ($app.stage === "production") {
        args.url = {
          authorization: "iam",
        }
      }
      */
      args.permissions = [
        {
          actions: ["states:SendTaskSuccess"],
          resources: [stateMachine.arn],
        },
      ]
    },
    /*
    ...($app.stage === "production" && {
      imageOptimization: {
        url: {
          authorization: "iam",
        },
      },
    }),
    ...($app.stage === "production" && {
      cdn: (args) => {
        args.origins = [...args.origins].map((origin) => {
          if (origin.originId !== "s3") {
            return { ...origin, originAccessControlId: oac.id }
          }
          return origin
        })
      },
    }),
    */
  },
})

/*
if ($app.stage === "production") {
  new aws.lambda.Permission("OACPermissionServer", {
    action: "lambda:InvokeFunctionUrl",
    principal: "cloudfront.amazonaws.com",
    function: web.nodes.server!.nodes.function.name,
    functionUrlAuthType: "AWS_IAM",
    sourceArn: web.nodes.cdn?.nodes.distribution.arn,
  })

  new aws.lambda.Permission(
    "OACPermissionImage",
    {
      action: "lambda:InvokeFunctionUrl",
      principal: "cloudfront.amazonaws.com",
      function: `${$app.name}-${$app.stage}-WebImageOptimizerFunction-vanaxckx`, // Hacky workaround because the nodes output contains server lambda but not imageOptimizer.
      functionUrlAuthType: "AWS_IAM",
      sourceArn: web.nodes.cdn?.nodes.distribution.arn,
    },
    { dependsOn: [web] }
  )
}
*/
