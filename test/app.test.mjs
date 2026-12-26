import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from '../lib/app.mjs'
import { installFakeNetwork, soundcloud, json } from './helpers.mjs'

const NO_LIMIT = { points: 0, windowMs: 1000 }
const state = { home: true, clientId: 'appclient1234', accepts: 'appclient1234' }
const seen = []

const tracks = {
  600: { id: 600, title: 'Art', user: { id: 1, username: 'a' }, duration: 1000, artwork_url: 'https://i1.sndcdn.com/artworks-x-large.jpg' },
  601: { id: 601, title: 'Bare', user: { id: 1, username: 'a' }, duration: 1000, artwork_url: null },
  500: {
    id: 500,
    title: 'Clip and song',
    user: { id: 1, username: 'a' },
    duration: 1000,
    media: {
      transcodings: [
        { url: 'https://api-v2.soundcloud.com/media/preview', snipped: true, preset: 'mp3_0_0', format: { protocol: 'progressive', mime_type: 'audio/mpeg' } },
        { url: 'https://api-v2.soundcloud.com/media/full', snipped: false, preset: 'mp3_1_0', format: { protocol: 'hls', mime_type: 'audio/mpeg' } }
      ]
    }
  }
}

function api(url) {
  seen.push(url)
  const path = url.pathname
  if (path === '/search/tracks') return json({ collection: [] })
  if (path === '/search/playlists') return json({ collection: [{ id: 9, title: 'Mix', artwork_url: 'https://i1.sndcdn.com/artworks-p-large.jpg', user: { id: 1 } }] })
  if (path === '/media/full') return json({ url: 'https://cdn.example/full.m3u8' })
  if (path === '/media/preview') return json({ url: 'https://cdn.example/preview.mp3' })
  const id = path.match(/^\/tracks\/(\d+)$/)?.[1]
  if (id && tracks[id]) return json(tracks[id])
  return json({ error: 'not found' }, 404)
}

let server
let base
let network

before(async () => {
  network = installFakeNetwork((url) => {
    if (url.hostname === 'lrclib.net') return json({ message: 'down' }, 503)
    return soundcloud(state, api)(url)
  })
  server = createServer({ rate: NO_LIMIT })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  network.restore()
  await new Promise(resolve => server.close(resolve))
})

test('a double slash path returns 404 and the server keeps answering', async () => {
  const res = await fetch(`${base}//`)
  assert.equal(res.status, 404)
  assert.deepEqual(await res.json(), { error: 'Route not found' })
  const health = await fetch(`${base}/health`)
  assert.equal(health.status, 200)
})

test('search without a limit asks SoundCloud for 20 results', async () => {
  seen.length = 0
  const res = await fetch(`${base}/api/search?q=lofi`)
  assert.equal(res.status, 200)
  const search = seen.find(u => u.pathname === '/search/tracks')
  assert.equal(search.searchParams.get('limit'), '20')
})

test('a missing q is a 400', async () => {
  const res = await fetch(`${base}/api/search`)
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Missing q parameter')
})

test('a non numeric id is a 400', async () => {
  const res = await fetch(`${base}/api/track?id=../users/42`)
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'id must be numeric')
})

test('an LRCLIB 503 is a 502 that is never cached', async () => {
  const res = await fetch(`${base}/api/lyrics?track=Yellow&artist=Coldplay`)
  assert.equal(res.status, 502)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.equal((await res.json()).error, 'Upstream request failed')
})

test('a full stream beats the preview', async () => {
  seen.length = 0
  const res = await fetch(`${base}/api/stream?id=500`)
  assert.equal(res.status, 200)
  const { stream } = await res.json()
  assert.equal(stream.preview, false)
  assert.equal(stream.url, 'https://cdn.example/full.m3u8')
  assert.equal(seen.some(u => u.pathname === '/media/preview'), false)
})

test('track artwork is 500px and the HD copy is 1080px', async () => {
  const res = await fetch(`${base}/api/track?id=600`)
  const { track } = await res.json()
  assert.equal(track.artwork, 'https://i1.sndcdn.com/artworks-x-t500x500.jpg')
  assert.equal(track.artworkHd, 'https://i1.sndcdn.com/artworks-x-t1080x1080.jpg')
})

test('artwork is null when the track has none', async () => {
  const res = await fetch(`${base}/api/track?id=601`)
  const { track } = await res.json()
  assert.equal(track.artwork, null)
  assert.equal(track.artworkHd, null)
})

test('playlist artwork gets the same two sizes', async () => {
  const res = await fetch(`${base}/api/search?q=mix&type=playlists`)
  const { results } = await res.json()
  assert.equal(results[0].artwork, 'https://i1.sndcdn.com/artworks-p-t500x500.jpg')
  assert.equal(results[0].artworkHd, 'https://i1.sndcdn.com/artworks-p-t1080x1080.jpg')
})

test('the endpoint index shows the paging parameter each list takes', async () => {
  const { endpoints } = await (await fetch(`${base}/api`)).json()
  const find = (path) => endpoints.find(e => e.startsWith(`GET ${path}?`))
  for (const path of ['/api/track/comments', '/api/artist/tracks', '/api/artist/playlists', '/api/artist/likes']) {
    assert.match(find(path), /&cursor=$/, path)
  }
  assert.match(find('/api/search'), /&offset=$/)
})
