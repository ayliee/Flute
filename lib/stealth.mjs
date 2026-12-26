// Browser identity and a per host queue for outbound requests
import { randomUUID } from 'node:crypto'

// One fixed identity. The user agent and the client hints below must change together
const AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
const anonymousId = randomUUID()

export function browserHeaders(extra = {}) {
  return {
    'user-agent': AGENT,
    'accept-language': 'en-US,en;q=0.9',
    'referer': 'https://soundcloud.com/',
    'origin': 'https://soundcloud.com',
    'cookie': `sc_anonymous_id=${anonymousId}`,
    'sec-ch-ua': '"Not A(Brand";v="99", "Chromium";v="121", "Google Chrome";v="121"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    ...extra
  }
}

const LIMIT = 6
const lanes = new Map()

function lane(host) {
  if (!lanes.has(host)) lanes.set(host, { active: 0, waiting: [] })
  return lanes.get(host)
}

function drain(host) {
  const current = lane(host)
  while (current.active < LIMIT && current.waiting.length) {
    const job = current.waiting.shift()
    current.active++
    Promise.resolve()
      .then(job.task)
      .then(job.resolve, job.reject)
      .finally(() => {
        current.active--
        drain(host)
      })
  }
}

export function queued(host, task) {
  return new Promise((resolve, reject) => {
    lane(host).waiting.push({ task, resolve, reject })
    drain(host)
  })
}
