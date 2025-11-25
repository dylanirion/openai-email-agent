import { email } from "./mail"

export const auth = new sst.aws.Auth("Auth", {
  issuer: {
    handler: "packages/functions/src/auth/auth.handler",
    link: [email],
  },
})
