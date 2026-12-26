// Fake upstream network for the tests, local sockets still pass through
const realFetch = globalThis.fetch

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } })
}

export function installFakeNetwork(route) {
  const calls = []
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(input instanceof Request ? input.url : String(input))
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return realFetch(input, init)
    calls.push(url)
    const reply = await route(url, init)
    if (!reply) throw new Error(`Unmocked request to ${url.href}`)
    return reply
  }
  return {
    calls,
    restore() {
      globalThis.fetch = realFetch
    }
  }
}

// state.clientId is what the homepage bundle exposes, state.accepts is what the API honours
export function soundcloud(state, api) {
  return (url) => {
    if (url.hostname === 'soundcloud.com') {
      if (!state.home) return new Response('', { status: 404 })
      return new Response('<script src="https://a-v2.sndcdn.com/assets/app.js"></script>', { headers: { 'content-type': 'text/html' } })
    }
    if (url.hostname === 'a-v2.sndcdn.com') return new Response(`window.config={client_id:"${state.clientId}"}`)
    if (url.hostname === 'api-v2.soundcloud.com') {
      if (url.searchParams.get('client_id') !== state.accepts) return json({ error: 'unauthorised' }, 401)
      return api(url)
    }
    return undefined
  }
}

export function clientIdCalls(net) {
  return net.calls.filter(u => u.hostname === 'soundcloud.com' && u.pathname === '/').length
}
