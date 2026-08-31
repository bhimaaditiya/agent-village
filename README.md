<div align="center">
  <img src="assets/icon.svg" width="128" height="128" alt="Agent Village icon" />
  <h1>Agent Village</h1>
  <p><strong>A living 3D office for watching AI agents work, collaborate, and ask for help.</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite&logoColor=white" alt="Vite 5" />
    <img src="https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/License-MIT-10B981" alt="MIT License" />
  </p>
</div>

Agent Village turns agent-runtime events into a small isometric world. Characters walk between rooms, change state, display speech bubbles, and gather in collaboration spaces when something meaningful happens.

![Agent Village screenshot](docs/screenshot.png)

## Highlights

- Procedural low-poly 3D characters and office geometry — no GLTF assets required.
- A fixed nine-room office with configurable names, colors, and agent rosters.
- A Zustand event store with visible state transitions and an in-memory event feed.
- Mock events for a useful demo immediately after installation.
- Adapter boundaries for OpenClaw, Hermes, Claude Code, webhooks, or any runtime that can emit JSON events.
- Static output suitable for GitHub Pages, Cloudflare Pages, Netlify, Vercel, or any web server.

## Quick start

```bash
git clone https://github.com/SergeWinters/agent-village.git
cd agent-village
npm install
npm run dev
```

Open `http://127.0.0.1:8080`. The default `MockAdapter` will populate the village with scripted activity.

Build a production bundle with:

```bash
npm run build
npm run preview
```

The generated `dist/` folder is a self-contained static site.

## Configure the village

Edit [`src/village.config.ts`](src/village.config.ts) to change the organization name, accent color, adapter, agents, and room labels:

```ts
const config: VillageConfig = {
  organization: { name: 'My Agent Village', accent: '#5fa8ff' },
  adapter: { type: 'mock' },
  agents: [
    { id: 'orchestrator', name: 'Orchestrator', room: 'mgmt' },
    { id: 'researcher', name: 'Researcher', room: 'quiet' },
  ],
  rooms: {
    mgmt: { label: 'Orchestration', accent: 'neutral' },
    quiet: { label: 'Focus Room', accent: 'neutral' },
  },
}
```

The building is intentionally constrained to a nine-room 3×3 layout. Agents are assigned desk slots automatically, so empty rooms and multiple agents in one room both work without scene changes.

## Connect a real runtime

Adapters normalize external messages to the canonical `TypedVillageEvent` union. The repository includes:

- `MockAdapter` — deterministic local activity for demos.
- `HermesAdapter` — WebSocket client for the included HTTP-to-WebSocket bridge.
- `OpenClawAdapter` — WebSocket integration point for mapping OpenClaw events.

To run the optional bridge:

```bash
cd bridge
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python bridge.py
```

The bridge exposes `GET /health`, `GET /ws`, and `POST /event` on localhost. Keep it on a trusted network: it is a small development bridge and does not provide authentication.

Implement `AgentAdapter` from [`src/adapters/AdapterInterface.ts`](src/adapters/AdapterInterface.ts) to connect another runtime. Map incoming messages in one adapter instead of coupling the scene to provider-specific payloads.

## Event-driven behavior

The scene currently understands task starts/completions, blocked work, handoffs, tool calls, help requests, collaboration, rate limits, human input, breaks, jokes, and session lifecycle events. Add a new event type in [`src/state/eventTaxonomy.ts`](src/state/eventTaxonomy.ts) and its visual response in [`src/behavior/eventToBehavior.ts`](src/behavior/eventToBehavior.ts).

## Project layout

```text
src/
├── adapters/    # runtime integrations and the adapter contract
├── behavior/    # event-to-animation/state mapping
├── scene/       # React Three Fiber office and agents
├── state/       # roster, rooms, navigation, event taxonomy, Zustand store
├── store/       # persistence extension point
└── ui/          # sidebar, roster, and event feed
bridge/          # optional Hermes HTTP/WebSocket bridge
docs/            # screenshots and design notes
```

## Known limitations

- The office geometry and camera are intentionally fixed for the first release.
- Events live in memory; the `EventStore` interface is the extension point for persistence.
- `OpenClawAdapter` still needs provider-specific event mapping for a production bridge.
- The UI is optimized for desktop screens rather than mobile layouts.

## License

MIT — see [`LICENSE`](LICENSE).
