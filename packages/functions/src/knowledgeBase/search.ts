// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="../../../../.sst/platform/config.d.ts" />

import { secrets } from "../../../../infra/secrets"

const ecrRepository = new aws.ecr.Repository("SearchKBContainerImages", {
  name: `${$app.name}-${$app.stage}-images/knowledgebase`,
})

new aws.ecr.LifecyclePolicy("ContainerImagesKBLifecycle", {
  repository: ecrRepository.name,
  policy: `{
    "rules": [
        {
            "rulePriority": 1,
            "description": "Expire untagged images older than 14 days",
            "selection": {
                "tagStatus": "untagged",
                "countType": "sinceImagePushed",
                "countUnit": "days",
                "countNumber": 14
            },
            "action": {
                "type": "expire"
            }
        }
    ]
  }
  `,
})

const authToken = aws.ecr.getAuthorizationTokenOutput({
  registryId: ecrRepository.registryId,
})

const image = new dockerbuild.Image("SearchKBImage", {
  tags: [$util.interpolate`${ecrRepository.repositoryUrl}:latest`],
  context: {
    location: "../../packages/functions/src/knowledgeBase",
  },
  cacheFrom: [
    {
      registry: {
        ref: $util.interpolate`${ecrRepository.repositoryUrl}:latest`,
      },
    },
  ],
  cacheTo: [
    {
      inline: {},
    },
  ],
  platforms: ["linux/amd64"],
  push: true,
  registries: [
    {
      address: ecrRepository.repositoryUrl,
      password: authToken.password,
      username: authToken.userName,
    },
  ],
})

const role = new aws.iam.Role(`SearchKBRole`, {
  name: `${$app.name}-${$app.stage}-SearchKBRole`,
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({
    Service: "lambda.amazonaws.com",
  }),
  /*
    inlinePolicies: [
      {
        policy: bucket.properties.arn.apply((arn) =>
          aws.iam
            .getPolicyDocument({
              version: "2012-10-17",
              statements: [
                {
                  effect: "Allow",
                  actions: ["s3:GetObject", "s3:PutObject"],
                  resources: [`${arn}/*`],
                },
              ],
            })
            .then((doc) => doc.json)
        ),
      },
    ],
    */
  managedPolicyArns: [
    "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
  ],
})

const logGroup = new aws.cloudwatch.LogGroup("SearchKBLog", {
  name: `/aws/lambda/${$app.name}-${$app.stage}-SearchKBFunction`,
  retentionInDays: 3,
})

export const search = new aws.lambda.Function("SearchKB", {
  name: `${$app.name}-${$app.stage}-SearchKBFunction`,
  packageType: "Image",
  imageUri: image.ref.apply((ref) => ref?.replace(":latest", "")),
  architectures: ["x86_64"],
  memorySize: 2048,
  role: role.arn,
  loggingConfig: {
    logFormat: "Text",
    logGroup: logGroup.name,
  },
  timeout: 90,
  environment: {
    variables: {
      OPENAI_API_KEY: secrets.openAiKey.value,
    },
  },
})
