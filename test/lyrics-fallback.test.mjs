import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { lyricsQueryFor } from '../lib/soundcloud.mjs'
import { findLyrics } from '../lib/lrclib.mjs'
import { installFakeNetwork, json } from './helpers.mjs'

const songs = new Set(['Yellow|Coldplay', 'Live in the Dark|Somebody', 'Fix You|Coldplay'])
let network
let down = false

before(() => {
  network = installFakeNetwork((url) => {
    if (down) return json({ message: 'down' }, 503)
    if (url.pathname === '/api/search') return json([])
    const track = url.searchParams.get('track_name')
    const artist = url.searchParams.get('artist_name')
    if (!songs.has(`${track}|${artist}`)) return json({ message: 'not found' }, 404)
    return json({ id: 1, trackName: track, artistName: artist, plainLyrics: 'x' })
  })
})

after(() => network.restore())

const run = (title, uploader, publisher = null) => findLyrics(lyricsQueryFor({
  title,
  publisher: publisher ? { artist: publisher } : null,
  artist: { name: uploader },
  duration: 200
}))

const asked = () => network.calls
  .filter(u => u.pathname === '/api/get')
  .map(u => `${u.searchParams.get('track_name')}|${u.searchParams.get('artist_name')}`)

test('an unknown suffix falls back to the left side as the song', async () => {
  network.calls.length = 0
  const lyrics = await run('Yellow - Kygo Remix', 'Coldplay')
  assert.equal(lyrics.found, true)
  assert.equal(lyrics.trackName, 'Yellow')
  assert.deepEqual(asked(), ['Kygo Remix|Yellow', 'Yellow|Coldplay'])
})

test('a publisher that does not match the left side still gets the fallback', async () => {
  const lyrics = await run('Yellow - Tiesto Remix', 'label', 'Coldplay')
  assert.equal(lyrics.trackName, 'Yellow')
})

test('a title mistaken for a version tag falls back to the right side as the song', async () => {
  const lyrics = await run('Somebody - Live in the Dark', 'reuploader')
  assert.equal(lyrics.trackName, 'Live in the Dark')
})

test('a first hit is not retried', async () => {
  network.calls.length = 0
  await run('Coldplay - Fix You', 'someone')
  assert.deepEqual(asked(), ['Fix You|Coldplay'])
})

test('no match on either reading reports not found', async () => {
  assert.equal((await run('Nobody - Nothing', 'x')).found, false)
})

test('an lrclib outage is thrown and does not try the other reading', async () => {
  down = true
  network.calls.length = 0
  await assert.rejects(run('Outage - Song', 'x'))
  assert.ok(asked().every(q => q === 'Song|Outage'))
  down = false
})
