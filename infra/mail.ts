import { secrets } from "./secrets"
import { bucket } from "./storage"

//TODO: how to manage Email across multiple apps?
//TODO: and with that, not change the active ruleset
export const email =
  $app.stage === "production"
    ? new sst.aws.Email("Email", {
        sender: secrets.receiveDomain.value,
        dns: sst.aws.dns({
          zone: secrets.zoneId.value,
        }),
      })
    : sst.aws.Email.get("Email", secrets.receiveDomain.value)

if ($app.stage === "production") {
  new aws.route53.Record("MXRecord", {
    zoneId: secrets.zoneId.value,
    name: secrets.receiveDomain.value,
    type: aws.route53.RecordType.MX,
    ttl: 86400,
    records: ["10 inbound-smtp.us-east-1.amazonaws.com"],
  })

  $util
    .all([secrets.sendDomain.value, secrets.receiveDomain.value])
    .apply(([send, receive]) => {
      if (send !== receive) {
        const identity = new aws.sesv2.EmailIdentity(`SendingIdentity`, {
          emailIdentity: secrets.sendDomain.value,
        })

        identity.dkimSigningAttributes.tokens.apply((tokens) => {
          tokens.map(
            (token, i) =>
              new aws.route53.Record(`CNAMERecord-${i}`, {
                zoneId: secrets.zoneId.value,
                name: $interpolate`${token}._domainkey.${secrets.sendDomain.value}`,
                type: aws.route53.RecordType.CNAME,
                ttl: 60,
                records: [`${token}.dkim.amazonses.com`],
              })
          )
        })

        new aws.ses.DomainIdentityVerification(
          `SendingVerification`,
          {
            domain: secrets.sendDomain.value,
          },
          { dependsOn: [identity] }
        )

        new aws.ses.MailFrom(
          "MailFrom",
          {
            domain: secrets.sendDomain.value,
            mailFromDomain: $interpolate`feedback-${secrets.receiveDomain.value}`,
            behaviorOnMxFailure: "UseDefaultValue",
          },
          { dependsOn: [identity] }
        )

        new aws.route53.Record("FeedbackMXRecord", {
          zoneId: secrets.zoneId.value,
          name: $interpolate`feedback-${secrets.receiveDomain.value}`,
          type: aws.route53.RecordType.MX,
          ttl: 86400,
          records: ["10 feedback-smtp.us-east-1.amazonses.com"],
        })

        new aws.route53.Record("FeedbackSPFRecord", {
          zoneId: secrets.zoneId.value,
          name: $interpolate`feedback-${secrets.receiveDomain.value}`,
          type: aws.route53.RecordType.TXT,
          ttl: 86400,
          records: ["v=spf1 include:amazonses.com ~all"],
        })
      }
    })
}

const sesRuleSet =
  $app.stage === "production"
    ? new aws.ses.ReceiptRuleSet("SESRuleSet", {
        ruleSetName: "primary-rules",
      })
    : aws.ses.ReceiptRuleSet.get("SESRuleSet", "primary-rules")

if ($app.stage === "production") {
  new aws.ses.ActiveReceiptRuleSet("ActiveSESRuleSet", {
    ruleSetName: sesRuleSet.ruleSetName,
  })
}


new aws.ses.ReceiptRule(
  "SaveToS3Rule",
  {
    name: `${$app.name}-${$app.stage}-SaveToS3Rule`,
    ruleSetName: sesRuleSet.ruleSetName,
    recipients: [
      $interpolate`${secrets.agentUserName.value}@${secrets.receiveDomain.value}`,
    ],
    enabled: true,
    scanEnabled: true,
    s3Actions: [
      {
        bucketName: bucket.name,
        position: 2,
        objectKeyPrefix: "emails/",
      },
    ],
  },
  { dependsOn: [bucket.nodes.bucket] }
)

export const topic = new sst.aws.SnsTopic("RequestInput")

new aws.sns.TopicSubscription("humanInTheLoop", {
  topic: topic.arn,
  protocol: "email", //TODO: make this a lambda?
  endpoint: secrets.humanEmail.value,
})
