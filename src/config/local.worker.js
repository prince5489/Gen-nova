import { pipeline, env } from '@huggingface/transformers'

env.allowLocalModels = false
env.backends.onnx.wasm.numThreads = 1
let generator
self.onmessage = async ({ data }) => {
  try {
    generator ??= await pipeline('text-generation', 'HuggingFaceTB/SmolLM2-135M-Instruct', {
      revision: '12fd25f77366fa6b3b4b768ec3050bf629380bac',
      device: 'wasm', dtype: 'q4',
      progress_callback: event => {
        if (event.status === 'progress' && event.file.endsWith('.onnx') && event.total) {
          self.postMessage({ status: 'Downloading model · ' + Math.round(event.progress) + '%' })
        }
      },
    })
    self.postMessage({ status: 'Generating on this device…' })
    const [answer] = await generator(data, { max_new_tokens: 192, do_sample: false })
    const text = answer.generated_text.at(-1).content.trim()
    if (!text) throw new Error('Empty answer')
    self.postMessage({ text })
  } catch {
    self.postMessage({ error: 'Could not run the local model. Check your network and available memory, or choose OpenRouter in Settings.' })
  }
}
