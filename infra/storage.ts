export const bucket = new sst.aws.Bucket("EmailContents", {
  transform: {
    bucket: {
      forceDestroy: true,
    },
    policy: (args) => {
      args.policy = sst.aws.iamEdit(args.policy, (policy) => {
        policy.Statement.push({
          Effect: "Allow",
          Principal: { Service: "ses.amazonaws.com" },
          Action: "s3:PutObject",
          Resource: $interpolate`arn:aws:s3:::${args.bucket}/emails/*`,
        })
      })
    },
  },
})

new aws.s3.BucketLifecycleConfigurationV2("EmailContentsLifecycle", {
  bucket: bucket.nodes.bucket.id,
  rules: [
    {
      id: "daily",
      expiration: {
        days: 1,
      },
      noncurrentVersionExpiration: {
        noncurrentDays: 1,
      },
      filter: {
        prefix: "emails/",
      },
      status: "Enabled",
    },
  ],
})

new aws.s3.BucketNotification(
  "BucketNotification",
  {
    bucket: bucket.name,
    eventbridge: true,
  },
  { dependsOn: [bucket.nodes.bucket] }
)

export const table =
  $app.stage === "production"
    ? new sst.aws.Dynamo("Contacts", {
        fields: {
          pk: "string",
          sk: "string",
          gsi1pk: "string",
          gsi1sk: "string",
          gsi2pk: "string",
          gsi2sk: "string",
          gsi3pk: "string",
          gsi3sk: "string",
        },
        primaryIndex: { hashKey: "pk", rangeKey: "sk" },
        globalIndexes: {
          gsi1: { hashKey: "gsi1pk", rangeKey: "gsi1sk" },
          gsi2: { hashKey: "gsi2pk", rangeKey: "gsi2sk" },
          gsi3: { hashKey: "gsi3pk", rangeKey: "gsi3sk" },
        },
      })
    : sst.aws.Dynamo.get(
        "Contacts",
        `${$app.name}-production-ContactsTable-nukndoch`
      )
