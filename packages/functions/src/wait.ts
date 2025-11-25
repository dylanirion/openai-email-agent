import { type Handler } from "aws-lambda"

const OPEN = 6
const CLOSE = 18

export const handler: Handler = async () => {
  //TODO: ratelimit, etc?
  return calculateWaitTime()
}

function calculateWaitTime() {
  const now = new Date()
  const sastTime = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Johannesburg",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).format(now)

  // Parse current hour and minute
  const [currentHour, currentMinute] = sastTime.split(":").map(Number)

  // Check if we are in business hours
  if (currentHour >= OPEN && currentHour < CLOSE) {
    // random wait between 10 mins and 1 hr
    return Math.floor(Math.random() * 3000) + 600
  } else {
    // Calculate seconds until next 09:00
    let targetDate = new Date(now)
    targetDate.setUTCHours(targetDate.getUTCHours() + 2)

    if (currentHour >= 18) {
      targetDate.setDate(targetDate.getDate() + 1)
    }

    targetDate = new Date(targetDate.setHours(9, 0, 0, 0))

    const diffSeconds = Math.floor((targetDate - now) / 1000)
    return diffSeconds > 0 ? diffSeconds : 86400 + diffSeconds // Add a day if negative
  }
}
