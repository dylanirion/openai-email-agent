import { Resource } from "sst"

//TODO: smart "title" "lastName" if title exists
export function buildMail({
  email,
  title,
  firstName,
  lastName,
  institution,
}: {
  email?: string
  title?: string
  firstName?: string
  lastName?: string
  institution?: string
}) {
  return {
    from: `"${Resource.AGENT_DISPLAYNAME.value}" <${Resource.AGENT_USERNAME.value}@${Resource.SEND_DOMAIN.value}>`,
    to: email,
    subject: "Information about student newsletter announcements",
    body: `Hello ${firstName ?? "{FIRST NAME}"},

I'm hoping to get in touch with the person responsible for sending out newsletter type bulletins to the students in your department at ${
      institution.includes(" of ") || institution == "Ohio State University"
        ? `the ${institution}`
        : (institution ?? "{INSTITUTION}")
    }. I run a travel-study field course in South Africa for marine science students and would like to share a short blurb about our program with your students. If appropriate, could you put me in touch with the correct person for this?

Kind Regards,
Dylan Irion
Cape Research & Diver Development`,
  }
}
