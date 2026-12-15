// One place that points transformers.js at files shipped with the app, so nothing is fetched from the internet:
// model weights come from /models/ (public/models/), the ONNX runtime's WASM from the bundle.
import { env } from '@huggingface/transformers';
import ortMjs from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url';
import ortWasm from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = `${import.meta.env.BASE_URL}models/`;
// The service worker already keeps the runtime offline. Without this, transformers.js re-wraps the runtime's loader
// as a blob: script, which the Content-Security-Policy (rightly) blocks.
env.useWasmCache = false;
env.useBrowserCache = false; // the service worker's offline copy is enough; a second 23 MB copy is not needed
if (env.backends.onnx?.wasm) env.backends.onnx.wasm.wasmPaths = { mjs: ortMjs, wasm: ortWasm };

export { env };
