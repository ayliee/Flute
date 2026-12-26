import { test } from 'node:test'
import assert from 'node:assert/strict'
import { queued } from '../lib/stealth.mjs'

const settle = () => new Promise(resolve => setImmediate(resolve))

test('no more than six requests run at once for one host', async () => {
  let active = 0
  let peak = 0
  const finish = []
  const jobs = Array.from({ length: 10 }, (_, i) => queued('one.example', () => new Promise(resolve => {
    active++
    peak = Math.max(peak, active)
    finish.push(() => { active--; resolve(i) })
  })))
  await settle()
  assert.equal(peak, 6)
  assert.equal(finish.length, 6)
  while (finish.length) {
    finish.shift()()
    await settle()
  }
  assert.deepEqual(await Promise.all(jobs), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  assert.equal(peak, 6)
})

test('queued requests start first in first out', async () => {
  const started = []
  const finish = []
  const jobs = Array.from({ length: 8 }, (_, i) => queued('fifo.example', () => new Promise(resolve => {
    started.push(i)
    finish.push(() => resolve(i))
  })))
  await settle()
  while (finish.length) {
    finish.shift()()
    await settle()
  }
  await Promise.all(jobs)
  assert.deepEqual(started, [0, 1, 2, 3, 4, 5, 6, 7])
})

test('a failed request frees its slot', async () => {
  const outcomes = []
  const jobs = Array.from({ length: 7 }, (_, i) => queued('fail.example', async () => {
    if (i < 6) throw new Error(`job ${i} failed`)
    return 'seventh ran'
  }).then(value => outcomes.push(value), () => outcomes.push('failed')))
  await Promise.all(jobs)
  assert.equal(outcomes.filter(x => x === 'failed').length, 6)
  assert.ok(outcomes.includes('seventh ran'))
})

test('hosts have separate limits', async () => {
  let active = 0
  const release = []
  for (let i = 0; i < 6; i++) {
    queued('busy.example', () => new Promise(resolve => { active++; release.push(resolve) }))
  }
  let other = false
  queued('idle.example', async () => { other = true })
  await settle()
  assert.equal(active, 6)
  assert.equal(other, true)
  release.forEach(fn => fn())
})
