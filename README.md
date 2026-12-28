# Gen Nova

A React and Vite chat app deployed at https://gen-nova.onrender.com/.

Use Node 22.12+ or 24. Run `npm ci`, then `npm run dev`. Run `npm run lint`, `npm test` and `npm run build` before publishing. Render serves `dist` from the main branch.

The first local message downloads quantized HuggingFaceTB/SmolLM2-135M-Instruct and a WebAssembly runtime. The browser processes local messages in a worker. This small model is best for short questions. Download time and available memory vary by device.

For optional cloud chat, enter your own OpenRouter key in Settings. Reload to forget it. OpenRouter receives the last 11 messages and any current attachment and selects a free model. Availability and rate limits vary. Never put credentials in Vite environment variables. Voice input uses browser speech recognition where supported.

Up to 50 conversations stay in local browser storage. Images are not saved. Delete individual chats from the sidebar.
