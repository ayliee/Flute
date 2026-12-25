// HTTP response helpers with CDN cache headers
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': 'content-type'
}

export function sendJson(res, data, status = 200, cdnSeconds = 0) {
  const body = JSON.stringify(data)
  const headers = { 'content-type': 'application/json; charset=utf-8', ...CORS }
  if (cdnSeconds > 0) {
    const stale = cdnSeconds * 2
    headers['cache-control'] = `public, max-age=${cdnSeconds}, s-maxage=${cdnSeconds}, stale-while-revalidate=${stale}`
    headers['vercel-cdn-cache-control'] = `public, s-maxage=${cdnSeconds}, stale-while-revalidate=${stale}`
  } else {
    headers['cache-control'] = 'no-store'
  }
  res.writeHead(status, headers)
  res.end(body)
}

export function sendHtml(res, html, status = 200, cdnSeconds = 0) {
  const headers = { 'content-type': 'text/html; charset=utf-8', ...CORS }
  if (cdnSeconds > 0) {
    headers['cache-control'] = `public, max-age=${cdnSeconds}, s-maxage=${cdnSeconds}, stale-while-revalidate=${cdnSeconds * 2}`
    headers['vercel-cdn-cache-control'] = `public, s-maxage=${cdnSeconds}, stale-while-revalidate=${cdnSeconds * 2}`
  }
  res.writeHead(status, headers)
  res.end(html)
}

export function sendError(res, message, status = 500) {
  sendJson(res, { error: message }, status, 0)
}

export function sendOptions(res) {
  res.writeHead(204, { ...CORS })
  res.end()
}
