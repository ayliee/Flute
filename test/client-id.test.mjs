import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { getTrack } from '../lib/soundcloud.mjs'
import { installFakeNetwork, soundcloud, json, clientIdCalls } from './helpers.mjs'

const START = 1_800_000_000_000
const MINUTE = 60_000
const state = { home: true, clientId: 'firstclient1111', accepts: 'firstclient1111' }
const trackApi = (url) => json({ id: Number(url.pathname.split('/').pop()), title: 'Track', user: { id: 1, username: 'u' } })

test('client id: a failed rescrape keeps the last good id, and a 401 rescrapes at most once a minute', async () => {
  mock.timers.enable({ apis: ['Date'], now: START })
  const net = installFakeNetwork(soundcloud(state, trackApi))
  try {
    assert.equal((await getTrack(101)).id, 101)
    assert.equal(clientIdCalls(net), 1)

    state.home = false
    mock.timers.tick(61 * MINUTE)
    assert.equal((await getTrack(102)).id, 102, 'the old id still works when the scrape fails')
    assert.equal(clientIdCalls(net), 2)

    state.home = true
    state.clientId = 'secondclient2222'
    state.accepts = 'secondclient2222'
    assert.equal((await getTrack(103)).id, 103, 'a 401 forces a rescrape')
    assert.equal(clientIdCalls(net), 3)

    state.clientId = 'thirdclient3333'
    state.accepts = 'thirdclient3333'
    await assert.rejects(getTrack(104), err => err.status === 401)
    assert.equal(clientIdCalls(net), 3, 'no second rescrape within the same minute')

    mock.timers.tick(MINUTE + 1000)
    assert.equal((await getTrack(105)).id, 105, 'a rescrape is allowed again after a minute')
    assert.equal(clientIdCalls(net), 4)
  } finally {
    mock.timers.reset()
    net.restore()
  }
})
