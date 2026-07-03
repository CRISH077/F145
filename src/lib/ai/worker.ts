/**
 * KISU AI Worker
 * ------------------------------------------------------------------
 * Runs entirely in a Web Worker so the UI never freezes during
 * model download or inference.
 *
 * Strategy: try WebGPU first (10-15x faster). If WebGPU is
 * unavailable or errors (known issue on some Android/Chrome builds
 * with SmolVLM — see huggingface/transformers.js#1205), fall back
 * to WASM automatically. The caller doesn't need to know which
 * backend ended up being used.
 * ------------------------------------------------------------------
 */
import {
  AutoProcessor,
  AutoModelForImageTextToText,
  TextStreamer,
  type Processor,
  type PreTrainedModel,
} from '@huggingface/transformers'

const MODEL_ID = 'HuggingFaceTB/SmolVLM2-256M-Video-Instruct'

let processor: Processor | null = null
let model: PreTrainedModel | null = null
let activeBackend: 'webgpu' | 'wasm' | null = null

type WorkerRequest =
  | { type: 'init' }
  | { type: 'generate'; id: string; prompt: string; imageBitmap?: ImageBitmap }

type WorkerResponse =
  | { type: 'progress'; percent: number; file?: string }
  | { type: 'ready'; backend: 'webgpu' | 'wasm' }
  | { type: 'error'; message: string }
  | { type: 'token'; id: string; text: string }
  | { type: 'done'; id: string; text: string }

function post(msg: WorkerResponse) {
  ;(self as unknown as Worker).postMessage(msg)
}

async function loadModel(device: 'webgpu' | 'wasm') {
  processor = await AutoProcessor.from_pretrained(MODEL_ID)
  model = await AutoModelForImageTextToText.from_pretrained(MODEL_ID, {
    device,
    dtype: {
      embed_tokens: device === 'webgpu' ? 'fp32' : 'q4', // fp32 embed_tokens avoids the known WebGPU crash on Android
      vision_encoder: 'q4',
      decoder_model_merged: 'q4',
    },
    progress_callback: (progress: { status: string; file?: string; progress?: number }) => {
      if (progress.status === 'progress' && typeof progress.progress === 'number') {
        post({ type: 'progress', percent: Math.round(progress.progress), file: progress.file })
      }
    },
  })
  activeBackend = device
}

async function init() {
  try {
    // Check WebGPU availability before committing to it
    const hasWebGPU = 'gpu' in navigator
    if (hasWebGPU) {
      try {
        await loadModel('webgpu')
      } catch (webgpuError) {
        console.warn('WebGPU failed, falling back to WASM:', webgpuError)
        await loadModel('wasm')
      }
    } else {
      await loadModel('wasm')
    }
    post({ type: 'ready', backend: activeBackend! })
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) })
  }
}

async function generate(id: string, prompt: string, imageBitmap?: ImageBitmap) {
  if (!processor || !model) {
    post({ type: 'error', message: 'Model not loaded yet' })
    return
  }

  try {
    const content: Array<Record<string, unknown>> = []
    if (imageBitmap) {
      content.push({ type: 'image' })
    }
    content.push({ type: 'text', text: prompt })

    const messages = [{ role: 'user', content }]
    // The installed @huggingface/transformers type defs lag behind the
    // actual runtime API for multimodal content arrays — safe to cast here.
    const text = processor.apply_chat_template(messages as never, {
      add_generation_prompt: true,
    }) as string

    const inputs = await processor(text, imageBitmap ? [imageBitmap] : undefined, {
      return_tensors: 'pt',
    })

    let fullText = ''
    const streamer = new TextStreamer(processor.tokenizer!, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (chunk: string) => {
        fullText += chunk
        post({ type: 'token', id, text: chunk })
      },
    })

    await (model as unknown as { generate: (opts: Record<string, unknown>) => Promise<unknown> }).generate({
      ...inputs,
      max_new_tokens: 512,
      streamer,
    })

    post({ type: 'done', id, text: fullText })
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) })
  }
}

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const msg = e.data
  if (msg.type === 'init') {
    await init()
  } else if (msg.type === 'generate') {
    await generate(msg.id, msg.prompt, msg.imageBitmap)
  }
}
