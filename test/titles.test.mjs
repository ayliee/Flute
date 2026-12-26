import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lyricsQueryFor } from '../lib/soundcloud.mjs'

const cases = [
  ['Coldplay', 'Coldplay', 'Yellow - Remastered 2011', 'Yellow', 'Coldplay'],
  [null, 'Coldplay', 'Yellow - Live in Buenos Aires', 'Yellow', 'Coldplay'],
  [null, 'SomeReuploader', 'Coldplay - Yellow (Official Video)', 'Yellow', 'Coldplay'],
  [null, 'SomeReuploader', 'Wings - Live and Let Die', 'Live and Let Die', 'Wings'],
  ['Coldplay', 'Coldplay', 'Coldplay - Yellow', 'Yellow', 'Coldplay']
]

for (const [publisher, uploader, title, track, artist] of cases) {
  test(`"${title}" by ${uploader} searches ${track} by ${artist}`, () => {
    const query = lyricsQueryFor({
      title,
      publisher: publisher ? { artist: publisher } : null,
      artist: { name: uploader },
      duration: 200
    })
    assert.equal(query.track, track)
    assert.equal(query.artist, artist)
    assert.equal(query.duration, 200)
  })
}
