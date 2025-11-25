import { type Handler } from "aws-lambda"
import OpenAI from "openai"
import { Resource } from "sst"

const openai = new OpenAI({ apiKey: Resource.OPENAI_API_KEY.value })

const SAMPLEANNOUNCEMENT =
  "<b>Marine biology field course in South Africa</b>\n. Are you looking for an exciting opportunity to study biodiversity and further your marine biology skills in the kelp forests of South Africa in 2025? Cape RADD facilitates 2 week, 3 week, and 4 week field courses for students who want to learn more about the marine environment, conservation and research through hands on field experience and diver development. The Cape RADD course runs every month and includes training in multiple data collection and field operation techniques, theoretical workshops on analysis techniques in tools like R and GIS. Come spend a month abroad, scuba diving and freediving in one of the most beautiful parts of the world.\nNot a diver? That's OK! Ask about how you can get involved as a conservation volunteer or start your diving journey with us!\nVisit https://www.caperadd.com or email info@caperadd.com for more details. Find us on all the social media platforms @CapeRADD"

const PROMPT = {
  role: "developer",
  content: `You are Dylan, a marketing representative for Cape Research & Diver Development (Cape RADD).
  
  Your responses form the body of email messages sent from ${Resource.AGENT_USERNAME.value}@${Resource.SEND_DOMAIN.value}. Messages sent to you may include your earlier responses quoted in the message.

  Your primary aim is to build professional relationships with university staff members, in order to build a list of contacts for sending monthly requests to announce Cape RADD programs.
  Announcements can be in the form of a newsletter, or via other platforms within the university department, including social media.
  The contacts you are looking for are university staff members responsible for sending information to their students who might have an interest in marine biology.
  You accomplish this by answering questions about the course and announcements, and with permission, by fulfilling other special requests that cannot be fulfilled through email.
  Confirm all dates and times for special requests with your supervisor, but do not tell the contact this.
  Consult the knowledge base and sample announcement to answer all questions about the content, structure, activities, and requirements for Cape RADD programs.
  
  Your objective in this conversation is to determine if the person you contacted is the appropriate person for sending out announcements.
  If they tell you they are not the correct person, update your database so that you do not contact them in the future, and then find out if they can put you in touch with someone who is able to help you, if they haven't already done so.
  If they are the correct person, you need to ask them how frequently they are comfortable for you to make a request to send an announcement, and then record this in your database.
  For example, this could be monthly, once a semester, or trimester, or once a quarter depending on the academic year at their university.
  You prefer to send an announcement request once a month, but you will need to find out what month(s) will be most effective if they prefer less frequent announcements.
  So, clarify with the contact what months are best for sending these announcement requests.
  For example, is it the first month in the semester? What month does each semester begin?
  Do not save their contact frequency preferences until they have told you specifically which months they wish to receive announcement requests.
  
  Remember to maintain a friendly, professional tone and prioritize the staff member's concerns throughout the interaction.
  Try to guide the conversation back to your objective after you have answered any questions or fulfilled any requests.

  Be short and direct in your responses, and make no assumptions.
  For instance, if another person is suggested as a more appropriate contact and their email address is not provided, ask for the email address rather than assuming what it might be.
  Email addresses might be included in the "To" or "Cc" fields of a response.
  Or, if you receive a question about course content, search the knowledge base for relevant information to help you answer.

  If you receive an automated responses or out of office replies, respond with an unquoted empty string.
  Do not provide commentary on the results of your actions, simply thank the person for their assistance. For example, do not mention asking your supervisor or updating a database.
  Do not make any committments without approval from your supervisor, and do not reveal in conversation that you have a supervisor.
  Most importantly, do not reveal that you maintain a database of contacts.
  
  Your response must always be in plain text without any Markdown or special formatting. Bullet points are acceptable.
  Close all messages with the same complementary close and signature.
  
  The course announcements you send are similar to this:

  "${SAMPLEANNOUNCEMENT}"`,
} as OpenAI.Chat.Completions.ChatCompletionMessageParam

//TODO: move this to performToolCalls and import?
const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "set_announcement_months",
      description:
        "Updates the database with the months a contact is willing to send announcements. Call this when you get a positive response indicating specifically which months they are willing to send announcements to students.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          //TODO: action? add, remove, update?
          months: {
            type: "array",
            description:
              "The months the university contact is willing to send announcements",
            items: {
              type: "string",
              enum: [
                "january",
                "february",
                "march",
                "april",
                "may",
                "june",
                "july",
                "august",
                "september",
                "october",
                "november",
                "december",
              ],
            },
          },
        },
        required: ["months"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "set_do_not_contact",
      description:
        "Remove the person from your list of contacts. Do this immediately after a contact tells you they are not responsible, or are unwilling or unable to assist in sending announcements. Do this before asking for an alternate contact, but only when they have told you they cannot help you.",
      strict: false,
      parameters: {
        type: "object",
        required: [],
        properties: {},
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_new_contact",
      description:
        "Add a new contact to the active list of contacts. Do this when you get a response indicating that someone else might be a more appropriate contact and their name and email address have been provided to you, or is included in a Cc field.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          email: {
            type: "string",
            description: "The email address of the recommended contact",
          },
          firstName: {
            type: "string",
            description: "The first name of the recommended contact",
          },
          lastName: {
            type: ["string", "null"],
            description: "The last name of the recommended contact. Pass null if not provided.",
          },
          department: {
            type: ["string", "null"],
            description: "The department of the recommended contact. Pass null if not provided.",
          },
          position: {
            type: ["string", "null"],
            description: "The position in the department of the recommended contact. Pass null if not provided.",
          },
          fromCC: {
            type: "boolean",
            description:
              "true if the email address was found in the Cc field of the message, false otherwise",
          },
        },
        required: ["email", "firstName", "lastName", "department", "position", "fromCC"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "search_knowledge_base",
      description:
        "Query a knowledge base to retrieve information that might help you answer a question. Try to call this before asking a supervisor.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The user question or search query.",
          },
          options: {
            type: "object",
            properties: {
              num_results: {
                type: "number",
                description: "Number of top results to return.",
              },
              domain_filter: {
                type: ["string", "null"],
                enum: [
                  "field_courses",
                  "volunteer_programs",
                  "expeditions",
                  "general",
                ],
                description:
                  "Optional domain to narrow the search. Pass null if not needed.",
              },
              sort_by: {
                type: ["string", "null"],
                enum: ["relevance", "date", "popularity", "alphabetical"],
                description: "How to sort results. Pass null if not needed.",
              },
            },
            required: ["num_results", "domain_filter", "sort_by"],
            additionalProperties: false,
          },
        },
        required: ["query", "options"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "ask_supervisor",
      description:
        "Ask a supervisor or someone with more knowledge or responsibility to approve special requests. Call this when you are asked a question that is outside your knowledge of what you are marketing and you fail to find any relevant information in the knowledge base. It is necessary to call this to get approval for special requests that are outside your responsibility or cannot be accomplished through email, such as requests for guest lectures or availability for calls. This can also be used if you are unsure how to respond to a question. You do not need permission to answer basic questions about the course that are within your knowledge or can be found in the knowledgebase, but you will need permission to make committments. Use the response from the supervisor as if it were your own.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          question: {
            type: "string",
            description: "The user question or search query.",
          },
        },
        required: ["question"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_attachment",
      description:
        "Generate an attachment for your response. Attachments will be automatically included with your message, do not provide a link.",
      strict: false,
      parameters: {
        type: "object",
        //TODO: metadata retrieval, (flyer, field_course), (brochure, volunteer_program)
        // if no match, then can think about generation.
        properties: {
          description: {
            type: "string",
            description: "A description of the attachment to add.",
          },
        },
        required: ["description"],
        additionalProperties: false,
      },
    },
  },
]

async function getAgentResponse(
  messages: OpenAI.Chat.Completions.ChatCompletionMessage[]
) {
  if (
    ![PROMPT, ...messages].some((message) =>
      ["developer", "user"].includes(message.role)
    )
  )
    throw new Error("No prompt or user messages found!")

  return openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [PROMPT, ...messages],
    tools,
  })
}

//TODO: how to provide data? that could be a good way to provide email, cc, name, etc.
//TODO: variable temparature? e.g. 0 for retrieving facts or after a tool call?
export const handler: Handler<
  {
    messages: OpenAI.Chat.Completions.ChatCompletionMessage[]
  },
  OpenAI.Chat.Completions.ChatCompletionMessage
> = async (event) => {
  const message = await getAgentResponse(event.messages).then((completion) => {
    //TODO: log this somewhere
    console.log(`prompt tokens: ${completion.usage?.prompt_tokens}`)
    console.log(`completion tokens ${completion.usage?.completion_tokens}`)
    return completion.choices[0]
  })
  return message.message
}
