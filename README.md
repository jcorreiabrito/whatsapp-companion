# Production Local-First AI WhatsApp Companion (João's AI Proxy & Assistant)

An open-source, local-first AI companion for personal WhatsApp accounts built with Node.js, Fastify, TypeScript, Prisma (SQLite), Ollama local LLM execution, and Next.js.

## Key Features

- **Privacy-First & Local LLM**: 100% local processing via Ollama (`llama3.1`, `qwen2.5`, `gemma2`). No cloud LLM APIs.
- **João AI Persona & Guardrails**: Talks naturally as João without repeating AI disclaimers (relying on WhatsApp "About" status). Strictly enforces safety guardrails (no binding promises, no financial commitments, no invented facts).
- **Automated Escalation Engine**: Semantic and heuristic detection of sadness, grief, medical emergencies, financial requests, or conflicts. Immediately freezes AI auto-replies for silent human takeover and dispatches alerts.
- **1-Click Control Room & Takeover**: Web-based control panel displaying live conversations, QR code authentication, relationship health analytics, and instant 1-Click "Take Over" toggle button.
- **Long-Term Memory & Vector Search**: Cosine similarity semantic memory search over stored preferences, events, hobbies, travel, and inside jokes.
- **Multi-Channel Notifications**: Real-time alert dispatching to Discord webhooks, Telegram, ntfy.sh, OS Desktop alerts, and Email.
- **Proactive Scheduler**: Cron-based automated messages for birthdays, holidays, weekly check-ins, and reminders while respecting quiet hours.

## Monorepo Architecture

```
/
├── apps/
│   ├── server/       # Fastify REST API + WebSockets + Chat Orchestrator
│   └── dashboard/    # Next.js App Router + Tailwind CSS Glassmorphism Control Center
└── packages/
    ├── shared/       # Domain interfaces, Zod schemas, Result monad & error classes
    ├── config/       # Environment validation (dotenv + Zod)
    ├── database/     # Prisma client (SQLite) & Repository Pattern
    ├── memory/       # Ollama embeddings, cosine similarity & conversation summarizer
    ├── ai/           # Ollama client, Persona engine, Escalation engine, AI Tools
    ├── whatsapp/     # whatsapp-web.js wrapper, QR generation, media STT handler
    ├── notifications/# Multi-channel alerts (Discord, Telegram, ntfy, Desktop, Email)
    └── scheduler/    # Cron-based proactive message dispatcher
```

## Quick Start

### 1. Prerequisites
- Node.js >= 20 LTS
- [Ollama](https://ollama.com/) running locally (`http://localhost:11434`) with model pulled:
  ```bash
  ollama pull llama3.1
  ollama pull nomic-embed-text
  ```

### 2. Setup & Installation
```bash
git clone https://github.com/your-username/whatsapp-companion.git
cd whatsapp-companion

# Install dependencies
npm install

# Push database schema (SQLite)
npm run db:push

# Generate Prisma client
npm run db:generate
```

### 3. Run in Development Mode
```bash
# Start Fastify backend server
npm run dev:server

# Start Next.js admin dashboard
npm run dev:dashboard
```

Open `http://localhost:3000` to access the Control Room. Scan the displayed WhatsApp QR Code using your personal WhatsApp account.

### 4. Running via Docker Compose
```bash
docker compose up --build
```

## Testing
Execute full Vitest unit and integration test suite across all packages:
```bash
npm test
```
