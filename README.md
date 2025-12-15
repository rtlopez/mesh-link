# mesh-core-fwd monorepo

Monorepo with three packages:

- `backend` — Node.js + TypeScript + Express server (serves frontend build, SSE `/sse`, POST `/notify`).
- `frontend` — Vite + React + TypeScript app (connects to SSE).
- `agent` — CLI TypeScript app that sends notifications to backend `/notify`.

Quick start

```bash
# install dependencies
npm run bootstrap

# run frontend dev server
npm run start:frontend

# in another terminal run backend (dev)
npm run start:backend

# run agent (example)
npm run start:agent
```

Backend default port: 3000
Frontend dev: 5173
