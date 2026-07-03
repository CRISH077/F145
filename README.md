# KISU

100% offline AI assistant. Nothing-inspired monochrome design.

## Setup in Termux

```
cd kisu
npm install
npm run dev
```

Then open the URL it prints (usually `http://localhost:5173`) in your phone's browser.

## What's built so far

- Full navigation: Chat list, Chat conversation, Image, History, Settings screens
- Matches the approved mockup: pure black, white/grayscale, rounded cards
- Zustand state management
- IndexedDB storage for chats and messages (works right now, no backend)
- PWA config (installable) — icons still need to be added to `/public` (icon-192.png, icon-512.png)
- Tailwind + Inter font + Lucide icons

## AI Engine (now wired)

- Model: `HuggingFaceTB/SmolVLM2-256M-Video-Instruct`
- Runs via `@huggingface/transformers` in a Web Worker (`src/lib/ai/worker.ts`)
- Tries WebGPU first, falls back to WASM automatically (handles a known
  Android WebGPU crash with SmolVLM by using fp32 for embed_tokens on WebGPU)
- Model downloads once, then is cached offline via the browser Cache API
  (this is Transformers.js's default caching behavior)
- Chat screen streams tokens live as they're generated
- Settings screen shows live download progress

**First run needs internet** to download the ~256MB model once. After that,
it's fully offline.

## What's NOT built yet (next steps)

- Image Q&A isn't wired to the AI yet — text chat works, but the Image
  screen's camera/gallery capture still needs to be connected to
  `aiEngine.generate()` with an image bitmap
- Self-hosted Inter font files (currently loaded from Google Fonts CDN in
  `index.css` — needs to be swapped for local files before this is truly
  offline-first)
- PWA icons (192x192, 512x512)
- Export chats functionality
- OCR/Summarize/Translate quick-action buttons in chat (visible in mockup,
  not yet wired to prompts)
