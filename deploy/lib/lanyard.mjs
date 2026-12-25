// Lanyard client for the creator credits with caching
import { getJson } from './http.mjs'
import { cached } from './cache.mjs'
import { TTL } from './config.mjs'

const BASE = 'https://api.lanyard.rest/v1/users/'
export const CREATOR_ID = '544047377540186114'

const FALLBACK = {
  id: CREATOR_ID,
  username: null,
  displayName: null,
  avatar: null,
  avatarHd: null,
  status: null,
  clan: null,
  live: false
}

function avatarUrl(user) {
  if (!user.avatar) return null
  const ext = user.avatar.startsWith('a_') ? 'gif' : 'png'
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}`
}

function shape(data) {
  const user = data.discord_user
  const avatar = avatarUrl(user)
  return {
    id: user.id,
    username: user.username ?? null,
    displayName: user.display_name ?? user.global_name ?? user.username ?? null,
    avatar: avatar ? `${avatar}?size=128` : null,
    avatarHd: avatar ? `${avatar}?size=512` : null,
    status: data.discord_status ?? 'offline',
    clan: user.primary_guild?.tag ?? null,
    live: true
  }
}

export async function getCreator() {
  try {
    return await cached('lanyard creator', TTL.credits, async () => {
      const body = await getJson(BASE + CREATOR_ID)
      if (!body?.success || !body.data?.discord_user) throw new Error('Lanyard profile unavailable')
      return shape(body.data)
    })
  } catch {
    return FALLBACK
  }
}
