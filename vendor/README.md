# Voice engine files (used only when "Natural voice for everything" is set up)

- `kokoro.web.js`: kokoro-js 1.2.1 (Apache-2.0), which bundles Transformers.js 3.5.1 (Apache-2.0) and ONNX Runtime Web (MIT, Microsoft)
- `ort-wasm-simd-threaded.jsep.mjs` / `.wasm`: from `@huggingface/transformers` 3.5.1 (ONNX Runtime Web, MIT)

The voice model itself (onnx-community/Kokoro-82M-v1.0-ONNX, Apache-2.0) is downloaded from Hugging Face during setup and kept on the device.
