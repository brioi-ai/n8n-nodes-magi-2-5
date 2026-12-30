import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validateMagi25Payload } from '../nodes/Magi25/Magi25.node.mjs'

test('workflows parse cleanly and enforce retryOnFail: false on POST /v1/videos', () => {
  for (const file of ['magi-2-5-batch-sheet-to-video.json', 'magi-2-5-multiref-pipeline.json']) {
    const wf = JSON.parse(readFileSync(new URL(`../workflows/${file}`, import.meta.url), 'utf8'))
    const submitNodes = wf.nodes.filter((n) => n.parameters?.method === 'POST' && String(n.parameters?.url).includes('/v1/videos'))
    assert.equal(submitNodes.length, 1, `${file} must have one POST /v1/videos node`)
    assert.equal(submitNodes[0].retryOnFail, false, `${file} must disable retryOnFail on POST /v1/videos`)
  }
})

test('validateMagi25Payload accepts 70 refs and calculates flat 1.6x video-ref rate', () => {
  const ref = [
    ...Array.from({ length: 50 }, (_, i) => ({ type: 'image', url: `https://example.com/${i}.png` })),
    ...Array.from({ length: 10 }, (_, i) => ({ type: 'video', url: `https://example.com/${i}.mp4` })),
    ...Array.from({ length: 10 }, (_, i) => ({ type: 'audio', url: `https://example.com/${i}.mp3` }))
  ]
  const out = validateMagi25Payload({ prompt: 'Using @图片1 and @视频1', duration: 5, aspect_ratio: '21:9', ref })
  assert.equal(out._meta.refCount, 70)
  assert.equal(out._meta.estimatedUsdMagiGroup, 0.588)
})

test('validateMagi25Payload rejects GIF images and >70 refs', () => {
  assert.throws(
    () => validateMagi25Payload({ prompt: 'test', ref: [{ type: 'image', url: 'https://example.com/a.gif' }] }),
    /GIF/
  )
  assert.throws(
    () => validateMagi25Payload({ prompt: 'test', ref: Array.from({ length: 71 }, (_, i) => ({ type: 'image', url: `https://example.com/${i}.png` })) }),
    /70 total/
  )
})
