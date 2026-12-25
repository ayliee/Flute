// Browser identity and human paced outbound traffic
import { randomUUID } from 'node:crypto'

const AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:122.0) Gecko/20100101 Firefox/122.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15'
]

const session = {
  agent: AGENTS[Math.floor(Math.random() * AGENTS.length)],
  anonymousId: randomUUID()
}

export function browserHeaders(extra = {}) {
  const chromium = !session.agent.includes('Firefox')
  return {
    'user-agent': session.agent,
    'accept-language': 'en-US,en;q=0.9',
    'referer': 'https://soundcloud.com/',
    'origin': 'https://soundcloud.com',
    'cookie': `sc_anonymous_id=${session.anonymousId}`,
    ...(chromium ? {
      'sec-ch-ua': '"Not A(Brand";v="99", "Chromium";v="121", "Google Chrome";v="121"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"'
    } : {}),
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    ...extra
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

let gate = Promise.resolve()
const GAP_MIN = 90
const GAP_SPREAD = 160

export function paced(task) {
  const wait = GAP_MIN + Math.floor(Math.random() * GAP_SPREAD)
  gate = gate.then(() => sleep(wait)).catch(() => {})
  return gate.then(task)
}
