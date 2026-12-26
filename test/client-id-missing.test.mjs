import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getTrack } from '../lib/soundcloud.mjs'
import { installFakeNetwork, soundcloud, json } from './helpers.mjs'

test('client id: an error is thrown when no good id has ever been found', async () => {
  const state = { home: false, clientId: 'unused0000', accepts: 'unused0000' }
  const net = installFakeNetwork(soundcloud(state, () => json({})))
  try {
    await assert.rejects(getTrack(201))
  } finally {
    net.restore()
  }
})
