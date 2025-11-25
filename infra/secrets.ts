export const secrets = {
  agentDisplayName: new sst.Secret("AGENT_DISPLAYNAME"),
  agentUserName: new sst.Secret("AGENT_USERNAME"),
  zoneId: new sst.Secret("ZONEID"),
  sendDomain: new sst.Secret("SEND_DOMAIN"),
  receiveDomain: new sst.Secret("RECEIVE_DOMAIN"),
  humanEmail: new sst.Secret("HUMAN_EMAIL"),
  openAiKey: new sst.Secret("OPENAI_API_KEY"),
}
