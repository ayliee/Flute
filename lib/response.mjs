// HTTP response helpers with CDN cache headers
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': 'content-type'
}

function cacheHeaders(cdnSeconds) {
  if (cdnSeconds <= 0) return { 'cache-control': 'no-store' }
  const stale = cdnSeconds * 2
  return {
    'cache-control': `public, max-age=${cdnSeconds}, s-maxage=${cdnSeconds}, stale-while-revalidate=${stale}`,
    'vercel-cdn-cache-control': `public, s-maxage=${cdnSeconds}, stale-while-revalidate=${stale}`
  }
}

function send(res, body, type, status, cdnSeconds, extra = {}) {
  res.writeHead(status, { 'content-type': type, ...CORS, ...cacheHeaders(cdnSeconds), ...extra })
  res.end(body)
}

export function sendJson(res, data, status = 200, cdnSeconds = 0, extra = {}) {
  send(res, JSON.stringify(data), 'application/json; charset=utf-8', status, cdnSeconds, extra)
}

export function sendHtml(res, html, status = 200, cdnSeconds = 0) {
  send(res, html, 'text/html; charset=utf-8', status, cdnSeconds)
}

export function sendError(res, message, status = 500, extra = {}) {
  sendJson(res, { error: message }, status, 0, extra)
}

export function sendOptions(res) {
  res.writeHead(204, { ...CORS })
  res.end()
}
