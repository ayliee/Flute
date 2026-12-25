// Vercel serverless entrypoint
import { handler } from '../server.mjs'

export default function vercelHandler(req, res) {
  const url = new URL(req.url, 'http://localhost')
  if (url.searchParams.has('__path')) {
    const path = url.searchParams.get('__path')
    url.searchParams.delete('__path')
    url.pathname = '/' + path
    req.url = url.pathname + url.search
  }
  return handler(req, res)
}
