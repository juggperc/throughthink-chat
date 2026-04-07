# Throughthink Chat

A blazing fast LLM chat client built with Next.js 16, Zustand, and Radix UI. Ships with intelligent prefetching, IndexedDB persistence, and edge-runtime streaming for instant chat switching and real-time token rendering.

## Quick Start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and add your OpenRouter API key in Settings.

## Stack

- **Next.js 16** with Turbopack and App Router
- **Edge Runtime** streaming API route (zero cold-start)
- **Zustand + Immer** for immutable state with O(1) cache lookups
- **IndexedDB** (via idb-keyval) for zero-latency persistence
- **Radix UI** primitives with Shadcn-style components
- **Tailwind CSS v4** with OKLCH color system
- **react-markdown** with remark-gfm + rehype-highlight for full Markdown rendering

## Deployment

Deploys to Vercel with zero config:

```bash
pnpm build
```

Or connect your repo to Vercel for automatic deployments.

## Architecture

```
src/
├── app/
│   ├── api/chat/route.ts    # Edge streaming proxy to OpenRouter
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Entry point
│   └── globals.css          # Theme + typography
├── components/
│   ├── chat/                # Chat-specific components
│   │   ├── app-shell.tsx
│   │   ├── chat-area.tsx
│   │   ├── chat-input.tsx
│   │   ├── markdown-renderer.tsx
│   │   ├── message-bubble.tsx
│   │   ├── settings-modal.tsx
│   │   └── sidebar.tsx
│   └── ui/                  # Shadcn-style primitives
└── lib/
    ├── store.ts             # Zustand store with prefetching
    ├── storage.ts           # IndexedDB persistence layer
    ├── types.ts             # TypeScript types
    └── utils.ts             # Utilities
```
