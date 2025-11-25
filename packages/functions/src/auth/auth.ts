import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2"
import { issuer } from "@openauthjs/openauth"
import { CodeProvider } from "@openauthjs/openauth/provider/code"
import { CodeUI } from "@openauthjs/openauth/ui/code"
import { handle } from "hono/aws-lambda"
import { subjects } from "./subjects"

const client = new SESv2Client()

const app = issuer({
  subjects,
  // Remove after setting custom domain
  allow: async () => true,
  providers: {
    code: CodeProvider(
      CodeUI({
        copy: {
          code_info: "We'll send a pin code to your email",
        },
        mode: "email",
        sendCode: async (claims, code) => {
          await client.send(
            new SendEmailCommand({
              FromEmailAddress: '"Cape RADD" <no-reply@caperadd.com>',
              Destination: {
                ToAddresses: [claims.email],
              },
              Content: {
                Simple: {
                  Subject: {
                    Data: "Login",
                  },
                  Body: {
                    Text: {
                      Data: code,
                    },
                  },
                },
              },
            })
          )
        },
      })
    ),
  },
  success: async (ctx, value) => {
    //TODO
    if (value.provider === "code" && value.claims.email.split('@').pop() === "caperadd.com") {
      return ctx.subject("user", {
        //id: await getUser(value.claims.email)
        id: value.claims.email
      })
    }
    throw new Error("Invalid provider")
  },
})

export const handler = handle(app)
