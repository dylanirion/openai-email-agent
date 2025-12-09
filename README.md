This project was a pre-MCP test of an email marketing agent designed to manage a database of marketing contacts. The aim was a low-cost serverless stack, but a single-table dynamo schema probably isn't the best fit. It includes a mail queue for managing send rates.

# Reference

* https://aws.amazon.com/blogs/machine-learning/automate-qa-email-responses-with-amazon-bedrock-knowledge-bases/
* https://aws.amazon.com/blogs/machine-learning/build-an-amazon-bedrock-based-digital-lending-solution-on-aws/
* https://www.anthropic.com/research/building-effective-agents
* https://medium.com/@lorevanoudenhove/how-to-build-ai-agents-with-langgraph-a-step-by-step-guide-5d84d9c7e832
* https://github.com/merefield/discourse-chatbot

# TODO/Plan

* contact scraper
  * get list of urls from database, visit and extract name, position, email, interests
  * store in database, indexed by email, sorted by last_crawl
  * use puppeteer to generate full page screen shot and send to opan ai for parsing


* contact agent
  * check database for most recent contact at university
  * once per year, email contact and ask if they are happy to continue receiving
    * if yes, update last_contacted time
    * if no, find a new contact (ask for appropriate person, or try from list)

  * email potential contact to ask if they are the correct person
  * only run ai on reply to, otherwise forward to human?
    * if yes, ask how frequently they are happy to send announcements
      * update contact_month(s) 
    * if no, respond asking if they can direct you to the correct person
      * update last_contacted, set no_contact
      * if no recommendation, find another contact from list
* guardrails?
* strip whitespace or clamp email length? need to be aware of token limit
* model can hallucinate function args, like email addresses, if they are not provided.
* temperature?
* consider that people might forward this to the appropriate person, and CC you, or response could come from forwarded address.
* scope conversations somehow better than by email?
* maybe first check messageIds or references, then resort to looking up by email
* agent should create initial message so that we can pass context of referral somehow?
* also, how can agent know if a referral has been contacted already (in conversation)?
* reply to CC email?

* cron job to check emails and follow up?
* can a model learn to improve responses? 

* overly wordy conversations
* send queue
* https://aws.amazon.com/blogs/messaging-and-targeting/prevent-email-throttling-concurrency-limit/
* https://stackoverflow.com/questions/43107057/is-there-a-combination-available-between-aws-sqs-and-ses
* https://www.reddit.com/r/aws/comments/kv1rbp/how_to_handle_spikes_with_sqs_lambda_ses/

* https://docs.aws.amazon.com/ses/latest/dg/send-an-email-from-console.html

* react-query for all actions?
* batch send?
* restrict ip for web app
* "ExpiredTokenException: The security token included in the request is expired"
* log tokens?
* dynamo stream when new contacts is added to trigger sending
* dyanmo stream for counts
* https://aws.amazon.com/blogs/database/obtaining-item-counts-in-amazon-dynamodb/#:~:text=By%20using%20a%20Lambda%20function,deletions)%20in%20the%20source%20table.

* ses sender reputation and rates on dashboard

* https://cookbook.openai.com/examples/how_to_combine_gpt4o_with_rag_outfit_assistant
* https://cookbook.openai.com/examples/embedding_wikipedia_articles_for_search
* https://cookbook.openai.com/examples/question_answering_using_embeddings
* https://cookbook.openai.com/examples/vector_databases/pinecone/using_vision_modality_for_rag_with_pinecone

```bash
npx sst secret set AGENT_DISPLAYNAME '<Display Name>' [--stage <stagename>] [--fallback]
npx sst secret set AGENT_USERNAME '<username>' [--stage <stagename>] [--fallback]
npx sst secret set SEND_DOMAIN '<example.com>' [--stage <stagename>] [--fallback]
npx sst secret set RECEIVE_DOMAIN '<ses.example.com>' [--stage <stagename>] [--fallback]
npx sst secret set HUMAN_EMAIL '<real@email.com>' [--stage <stagename>] [--fallback]
npx sst secret set OPENAI_API_KEY '<example api key>' [--stage <stagename>] [--fallback]
```