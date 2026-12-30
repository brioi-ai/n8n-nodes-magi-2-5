export const ALLOWED_ASPECT_RATIOS = ['16:9', '9:16', '21:9', '4:3', '1:1', '3:4']
export const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp'])
export const ALLOWED_VIDEO_EXTS = new Set(['.mp4', '.mov'])
export const ALLOWED_AUDIO_EXTS = new Set(['.mp3', '.wav'])

function extOf(url) {
  const clean = String(url || '').split('?')[0].split('#')[0]
  const dot = clean.lastIndexOf('.')
  return dot >= 0 ? clean.slice(dot).toLowerCase() : ''
}

export function validateMagi25Payload({ prompt, duration = 5, aspect_ratio = '16:9', ref = [] }) {
  if (!prompt || !String(prompt).trim()) throw new Error('prompt is required')
  if (!Number.isInteger(duration) || duration < 4 || duration > 30) {
    throw new Error('duration must be an integer between 4 and 30')
  }
  if (!ALLOWED_ASPECT_RATIOS.includes(aspect_ratio)) {
    throw new Error(`aspect_ratio must be one of ${ALLOWED_ASPECT_RATIOS.join(', ')}`)
  }
  if (!Array.isArray(ref)) throw new Error('ref must be an array')
  if (ref.length > 70) throw new Error(`MAGI-2.5 accepts at most 70 total references (got ${ref.length})`)

  const counts = { image: 0, video: 0, audio: 0 }
  for (const item of ref) {
    if (!item || !counts.hasOwnProperty(item.type) || !item.url) {
      throw new Error(`Invalid ref item: ${JSON.stringify(item)}`)
    }
    counts[item.type] += 1
    const ext = extOf(item.url)
    if (item.type === 'image' && ext && !ALLOWED_IMAGE_EXTS.has(ext)) {
      throw new Error(`MAGI-2.5 rejects image format "${ext}" (use JPEG, PNG, or WebP; GIF unsupported)`)
    }
    if (item.type === 'video' && ext && !ALLOWED_VIDEO_EXTS.has(ext)) {
      throw new Error(`Unsupported reference video format "${ext}" (use MP4 or MOV)`)
    }
    if (item.type === 'audio' && ext && !ALLOWED_AUDIO_EXTS.has(ext)) {
      throw new Error(`Unsupported reference audio format "${ext}" (use MP3 or WAV)`)
    }
  }
  if (counts.image > 50) throw new Error(`Max 50 reference images allowed (got ${counts.image})`)
  if (counts.video > 10) throw new Error(`Max 10 reference videos allowed (got ${counts.video})`)
  if (counts.audio > 10) throw new Error(`Max 10 reference audio clips allowed (got ${counts.audio})`)

  const hasVideoRef = counts.video > 0
  const estimatedUsd = Number((duration * 0.0735 * (hasVideoRef ? 1.6 : 1)).toFixed(6))
  return {
    model: 'magi-2.5',
    prompt: String(prompt),
    duration,
    aspect_ratio,
    ...(ref.length ? { ref } : {}),
    _meta: { hasVideoRef, refCount: ref.length, estimatedUsdMagiGroup: estimatedUsd }
  }
}

export class Magi25 {
  description = {
    displayName: 'Brioi MAGI-2.5 Video',
    name: 'brioiMagi25',
    group: ['transform'],
    version: 1,
    description: 'Generate 4-30s 1080p native-audio video with up to 70 multimodal refs via Brioi MAGI-2.5 API',
    defaults: { name: 'Brioi MAGI-2.5' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'brioiApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        default: 'submit',
        options: [
          { name: 'Submit Video Job (POST /v1/videos)', value: 'submit' },
          { name: 'Poll Video Task (GET /v1/videos/{id})', value: 'poll' },
          { name: 'Preflight & Cost Estimate (Offline)', value: 'preflight' }
        ]
      },
      { displayName: 'Prompt', name: 'prompt', type: 'string', default: '' },
      { displayName: 'Duration (4-30s)', name: 'duration', type: 'number', default: 5 },
      {
        displayName: 'Aspect Ratio',
        name: 'aspectRatio',
        type: 'options',
        default: '16:9',
        options: ALLOWED_ASPECT_RATIOS.map((v) => ({ name: v, value: v }))
      },
      { displayName: 'References JSON Array', name: 'refsJson', type: 'json', default: '[]' },
      { displayName: 'Task ID (for Poll)', name: 'taskId', type: 'string', default: '' }
    ]
  }
}
