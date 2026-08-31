# Agent Village — Design Spec

**Date:** 2026-05-13
**Author:** Drake (with Claude)
**Status:** Approved for autonomous v1 implementation
**Target build time:** 8 hours

---

## 1. What this is

A 3D isometric web dashboard where AI agents are visualized as Sims-like characters living and working in a corporate office. Designed as a clonable open-source product — `git clone && npm install && npm run dev` and you have a working agent village. Plug in your agent runtime via the adapter interface (OpenClaw, Claude Code, Hermes, custom webhook, or scripted mock).

The 3D scene is the surface; the event-driven architecture underneath means every visible action is a real event, so a v2 persistence plugin can capture and query the data later without re-architecting.

---

## 2. Goals & non-goals

### Primary goals
- **Visual showpiece** suitable for a wall monitor — beautiful 3D isometric office, business-casual agents, glass partitions, polished concrete, daylight ambient
- **Distributable** as an open-source repo — clone, configure one YAML, run
- **Event-driven** end-to-end — every animation comes from a real adapter event, never scripted
- **Adapter-pluggable** — `MockAdapter` (scripted demo) ships with v1; `OpenClawAdapter` is wired in after research on day 2

### Secondary goals
- **Glanceable ops awareness** — see at a glance who is working, blocked, collaborating, on break, asking for human input
- **Visible cross-agent collaboration** — when one agent asks another for help, they walk to the **Collaboration Room** together; this is the loudest visual event

### Non-goals (v1)
- Persistent event store / database
- Cross-session analytics or query UI
- Authentication / multi-tenant
- Real-time multi-viewer (WebSocket fanout to multiple clients)
- Custom 3D asset authoring pipeline (we consume free packs only)
- Mobile-responsive layout (desktop monitor target only)

---

## 3. Constraints

- **Build time:** 8 hours, single-developer autonomous run
- **Branding:** Generic — no organization-specific colors, logos, or copy
- **Asset budget:** $0 — Quaternius / Kenney CC0 packs only, with procedural fallback if any asset fails to load
- **Deps:** No backend service, no database, no auth. Pure static site.

---

## 4. Stack

| Layer | Choice | Why |
|---|---|---|
| Bundler | Vite 5+ | Fast HMR, simple static build |
| Framework | React 18 + TypeScript | Component model, type safety, ecosystem |
| 3D | React Three Fiber (R3F) + Three.js | Declarative R3F maps to React patterns |
| 3D helpers | @react-three/drei | `OrthographicCamera`, `MapControls`, `Environment`, `ContactShadows`, `Html` (speech bubbles), `useGLTF`, `Float` |
| State | Zustand | Tiny, no provider boilerplate, plays well with R3F |
| Styling | Tailwind CSS | Utility-first, fits the chrome UI |
| Animation (DOM) | Framer Motion | Speech-bubble enter/exit, HUD transitions |
| Animation (3D) | GSAP or @react-spring/three (whichever ships first) | Smooth tweens for walks and camera moves |
| Assets | Quaternius "Ultimate Modular Characters" + Kenney "Furniture Kit" | CC0, lowpoly, ship-ready |

**Fallback if Quaternius assets fail to load**: procedural agent = capsule (body) + sphere (head) + two dot-eye decals via small flat disks. Still on-brand for the look.

---

## 5. Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Application                       │
│                                                             │
│  ┌─────────────┐    ┌──────────────────────────────────┐   │
│  │  Adapter    │    │     Zustand Village Store        │   │
│  │  (Mock /    │──▶ │  - agents: AgentState[]          │   │
│  │   OpenClaw) │    │  - events: VillageEvent[]   ◀────┼─┐ │
│  └─────────────┘    │  - bubbles: SpeechBubble[]       │ │ │
│                     │  - cameraTarget: Vector3 | null  │ │ │
│                     └──────────────┬───────────────────┘ │ │
│                                    │                     │ │
│           ┌────────────────────────┼────────────────┐    │ │
│           ▼                        ▼                ▼    │ │
│   ┌──────────────┐         ┌──────────────┐  ┌────────┐  │ │
│   │ R3F Canvas   │         │ HUD Sidebar  │  │ Event  │  │ │
│   │ Village.tsx  │         │ AgentList +  │  │ Store  │──┘ │
│   │ Building     │         │ EventFeed    │  │(noop or│    │
│   │ Rooms        │         └──────────────┘  │ plugin)│    │
│   │ Agents       │                           └────────┘    │
│   │ Speech (Html)│                                         │
│   └──────────────┘                                         │
└─────────────────────────────────────────────────────────────┘
```

**Data flow:** Adapter receives external events → normalizes to `VillageEvent` → dispatches to Zustand store → React/R3F components react → agent state machine drives 3D animations + bubble emissions.

**EventStore plugin slot:** Same store callback that updates Zustand also calls `eventStore.append(event)`. Default implementation is a no-op. v2 plugins (SQLite, D1, Postgres) implement the same interface.

---

## 6. Project structure

```
agent-village/
├── README.md
├── HANDOFF.md                  # what's built, how to run, open items
├── docs/
│   └── specs/
│       └── 2026-05-13-agent-village-design.md
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── index.html
├── village.config.yaml         # the single customer-edited file
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css               # tailwind + tiny base styles
│   ├── config.ts               # loads + validates village.config.yaml
│   ├── scene/
│   │   ├── Village.tsx         # top-level R3F Canvas wrapper
│   │   ├── Stage.tsx           # lights, env, shadows, ground
│   │   ├── Building.tsx        # walls, glass partitions, no roof
│   │   ├── Room.tsx            # one labeled room with desks
│   │   ├── Furniture.tsx       # desks, chairs, plants
│   │   ├── Agent.tsx           # one agent: body + head + eyes + bobbing
│   │   ├── SpeechBubble.tsx    # Drei <Html> with Framer Motion
│   │   └── CameraRig.tsx       # orthographic + 4-angle rotation + optional follow
│   ├── state/
│   │   ├── villageStore.ts     # Zustand store (single source of truth)
│   │   ├── eventTaxonomy.ts    # all event types + behavior bindings
│   │   └── waypoints.ts        # NavGraph of room/hallway nodes
│   ├── behavior/
│   │   ├── agentMachine.ts     # FSM: idle/working/walking/blocked/collab/break
│   │   └── eventToBehavior.ts  # event → state transition + bubble
│   ├── adapters/
│   │   ├── AdapterInterface.ts # the contract
│   │   ├── MockAdapter.ts      # scripted realistic day
│   │   └── OpenClawAdapter.ts  # stub — filled in day 2
│   ├── store/
│   │   ├── EventStore.ts       # interface
│   │   └── NoopStore.ts        # default
│   └── ui/
│       ├── Sidebar.tsx
│       ├── AgentRoster.tsx
│       ├── EventFeed.tsx
│       └── AdapterStatusPill.tsx
└── public/
    └── assets/
        ├── models/              # GLTFs (if Quaternius wires up cleanly)
        └── env/                 # optional HDRI
```

---

## 7. World & art direction

### Building
- **Single floor.** 30 × 20 world units.
- **Floor:** polished gray concrete. `<meshStandardMaterial color="#d6d6d8" roughness=0.4 metalness=0.05>`
- **Walls:** matte gray. `color="#b8b8bc" roughness=0.8`. **Half-height (waist-level)** for room dividers so iso can see in from any angle. Outer walls full-height.
- **Glass partitions:** between rooms. `<meshPhysicalMaterial transmission=0.6 thickness=0.1 roughness=0.05 ior=1.4 color="#dde6ee" opacity=0.4 transparent />`. If transmission costs FPS, fallback to translucent standard material.
- **No ceiling.** Camera always looks straight in.
- **Camera-near wall clipping:** track camera `yaw`, hide the material on walls whose normal points toward the camera. Implemented as a simple selector in each wall component subscribed to `useThree(({ camera }) => camera.rotation.y)`.

### Lighting
- `<Environment preset="city">` from Drei — gives realistic IBL for free
- One `<directionalLight>` at `[10, 15, 8]` for sun + soft shadow
- `<ContactShadows>` at floor height — cheap, beautiful under every agent and desk

### Agents
- **Try first**: Quaternius "Ultimate Modular Characters" pack, business-casual variant (blazer + slacks)
- **Fallback**: procedural — capsule body (`color` per agent), sphere head, two small dark dots as eyes (planes or sprites parented to head)
- Each agent has 8 unique color variations (skin tone × outfit color) deterministically derived from `agent.id` hash
- Idle: `<Float speed={2} floatIntensity={0.06}>` for subtle hover-bob
- Walking: position lerp along waypoint path + sinusoidal head bob

### Rooms (configurable in YAML; defaults below)
| Room | Position | Size | Accent | Purpose |
|---|---|---|---|---|
| MGMT | top-left | 8 × 6 | gray | strategy, routing |
| Engineering | top-center | 10 × 6 | gray | code, build, debug |
| Operations | top-right | 6 × 6 | gray | monitoring |
| Marketing | bottom-left | 6 × 6 | gray | copy, outreach |
| Sales | bottom-center | 6 × 6 | gray | leads, pitch |
| Reception | left-middle | 6 × 5 | gray | front door, `human_input_required` events |
| **Collaboration Room** | **center** | **10 × 6** | **warm yellow accent** | **multi-agent work** |
| **Break Room** | right-middle | 6 × 8 | green accent | solo recharge |

### Furniture (per-room)
- Desks per agent (Kenney furniture pack or simple boxes)
- Small plant for life
- Collab Room: large central table + whiteboard prop
- Break Room: couch + coffee machine prop

---

## 8. Agent system

### State machine
```
                 ┌──────────┐
                 │   idle   │◀──────────────┐
                 └────┬─────┘               │
        task.start    │                     │
                 ┌────▼─────┐               │
                 │ working  │───────────────┤
                 └────┬─────┘  task.complete│
   task.blocked       │                     │
                 ┌────▼─────┐               │
                 │ blocked  │───────────────┤
                 └────┬─────┘               │
   requests_help      │                     │
                 ┌────▼─────────┐           │
                 │  walking →   │           │
                 │  collab_room │           │
                 └────┬─────────┘           │
                      ▼                     │
                 ┌──────────────┐           │
                 │ collaborating│───────────┤
                 └──────────────┘  done     │
                                            │
                 (on_break, rate_limited,   │
                  cost_threshold, human_in, ┘
                   session_end → ...)
```

### Movement
- `NavGraph` is a hand-defined dict: room centers + hallway intersection nodes
- Pathfinding: BFS on the graph (we have ~12 nodes — A* unnecessary)
- Walking: `useFrame` ticks position along the path with constant speed (1.5 units/sec); arrived → fire `state.transition('idle' or destination state)`
- Head bob: `position.y += sin(t * 8) * 0.04`

---

## 9. Event taxonomy

| Event | Visible behavior | Bubble | Priority |
|---|---|---|---|
| `task.start` | sit at desk, idle | — | low |
| `task.complete` | stand briefly, ✅ bubble, sit | yes | normal |
| `task.blocked` | pacing in room, ❓ bubble | yes | normal |
| `task.handoff` | walk to recipient's desk, hand-over animation, return | yes (📤) | normal |
| `agent.thinking` | 💭 pulse above head, no text | — | low |
| `tool.call_started` | brief icon flash (🔍 🛠️ 📂) | — | low |
| `agent.requests_help` | walk to Collab Room, target invited | yes (💬) | high |
| `agent.collab_session` | multiple agents in Collab Room, head-tilts | — | low |
| `agent.overwhelmed` | spinning-head animation, 🌀 bubble | yes | high |
| `agent.rate_limited` | slumped sit, ⚠️ bubble | yes | high |
| `agent.cost_threshold_hit` | 💸 bubble | yes | normal |
| `agent.human_input_required` | walk to Reception, wave, 🙋 pulsing bubble | yes | urgent |
| `agent.on_break` | walk to Break Room, sit | — | low |
| `agent.joke` (opt-in tool) | 😄 bubble with joke text | yes | low |
| `session.start` | walk in front door to desk | — | low |
| `session.end` | walk out front door, fade | yes (👋) | normal |

Speech bubble rules:
- Max 1 visible bubble per agent at a time (newer replaces older)
- Auto-dismiss after 6s, or 3s if `low` priority
- Stagger emit time when multiple events fire same frame (avoid speech-bubble pileup)
- Throttle `agent.thinking` and `tool.call_started` to max 1/sec per agent

---

## 10. Adapter interface

```typescript
// src/adapters/AdapterInterface.ts

export interface AgentAdapter {
  readonly name: string
  readonly capabilities: AdapterCapabilities

  connect(): Promise<void>
  disconnect(): Promise<void>

  /** Subscribe to events from the underlying agent runtime. */
  onEvent(callback: (event: VillageEvent) => void): () => void

  /** Initial roster — adapter tells the village which agents exist. */
  getAgents(): Promise<AgentSpec[]>
}

export interface AdapterCapabilities {
  agentThinking: boolean
  costThreshold: boolean
  humanInputRequired: boolean
  joke: boolean
  toolCallStreaming: boolean
}

export type VillageEvent =
  | { type: 'task.start',    agentId: string, task: { id: string, label: string } }
  | { type: 'task.complete', agentId: string, task: { id: string, label: string } }
  | { type: 'task.blocked',  agentId: string, reason: string }
  | { type: 'task.handoff',  fromId: string, toId: string, task: { id: string, label: string } }
  | { type: 'agent.thinking', agentId: string }
  | { type: 'tool.call_started', agentId: string, tool: string }
  | { type: 'agent.requests_help', fromId: string, toId: string, topic: string }
  | { type: 'agent.collab_session', agentIds: string[] }
  | { type: 'agent.overwhelmed', agentId: string }
  | { type: 'agent.rate_limited', agentId: string, retryAfter?: number }
  | { type: 'agent.cost_threshold_hit', agentId: string, amount: number }
  | { type: 'agent.human_input_required', agentId: string, prompt: string }
  | { type: 'agent.on_break', agentId: string }
  | { type: 'agent.joke', agentId: string, text: string }
  | { type: 'session.start', agentId: string }
  | { type: 'session.end', agentId: string }
```

### MockAdapter behavior
- Reads the agent roster from `village.config.yaml`
- Emits a believable schedule:
  - Average 1 event every 10–25 sec across the population
  - Bursts: occasionally 2–3 agents communicate within seconds
  - Daily rhythm: a morning "everyone starts working", lunch (5 agents converge on Break Room within 30s), afternoon push (more collaboration), end-of-day (`session.end` for some)
  - One scripted "help request" per minute on average — guaranteed cross-room movement
- Persistent: each agent's "current task" is real text generated from a small mock corpus

### OpenClawAdapter (stubbed v1, completed day 2)
- Connects to OpenClaw bridge over WebSocket (likely localhost or relay URL)
- Subscribes to the bridge's event stream
- Maps OpenClaw events to `VillageEvent` types
- Roster derived from active OpenClaw sessions

---

## 11. EventStore interface (plugin slot for v2)

```typescript
// src/store/EventStore.ts

export interface EventStore {
  append(event: VillageEvent): Promise<void>
  // v2 will add: query, prune, aggregate
}

// src/store/NoopStore.ts
export class NoopStore implements EventStore {
  async append() { /* intentionally empty */ }
}
```

v1 ships with `NoopStore` wired in. Future plugins: `@agent-village/sqlite-store`, `@agent-village/d1-store`, etc.

---

## 12. Dashboard chrome

Right sidebar, 320px wide, collapsible to icon strip:
- **Adapter status pill** at top — green/red dot, "Connected: Mock" or "Connected: OpenClaw"
- **Agent Roster** — one card per agent: avatar dot, name, current room, current state badge, last-event-time
- **Event Feed** — live timeline of last ~50 events, color-coded by type, agent name + timestamp + payload
- **Camera controls** — 4 rotation buttons (N/E/S/W), "Follow agent" mode toggle, "Reset view" button

3D canvas takes the rest of the viewport. Background: subtle gradient from `#1a1a1e` to `#0e0e12` so the office reads against it.

---

## 13. Configuration

Single YAML, validated by zod schema in `src/config.ts`:

```yaml
village:
  name: "My Agent Village"
  adapter: "mock"        # or "openclaw"
  openclaw_url: "ws://localhost:..."  # only if adapter == openclaw

rooms:
  - id: mgmt
    label: "MGMT"
    position: { x: -10, z: -7 }
    size: { w: 8, d: 6 }
  - id: engineering
    label: "Engineering"
    position: { x: 0, z: -7 }
    size: { w: 10, d: 6 }
  # ... etc

agents:
  - id: brittany
    name: "Brittany"
    room: mgmt
    look:
      skin: 2
      hair: 5
      outfit: 3
  - id: john
    name: "John"
    room: engineering
    look:
      skin: 0
      hair: 1
      outfit: 2
  # ... etc
```

A sensible default `village.config.yaml` ships with 9 agents across 6 departments, so `git clone && npm run dev` produces a fully populated village immediately.

---

## 14. Phased build plan (8 hours)

| Phase | Time | What ships |
|---|---|---|
| **1 — Scaffold** | 60m | Vite + React + TS + Tailwind + R3F + Drei installed. App renders. Empty `<Canvas>` with orthographic iso camera, `MapControls` (4-angle rotation only), `<Environment preset="city">`, ground plane, single placeholder cube. |
| **2 — Building shell** | 60m | Concrete floor, outer walls, all 8 room dividers (waist-height + glass), labels on each room. Camera-near wall clipping. |
| **3 — Agents & desks** | 90m | Furniture in rooms. Agents loaded from `village.config.yaml`, placed at desks. Procedural look (capsule + sphere + dots) first; swap to Quaternius if time permits. Idle bob. |
| **4 — NavGraph + walking** | 60m | Hand-defined waypoint graph. BFS path-find. `useFrame` walk animation. Test: trigger from console — `useVillage.walkTo('brittany', 'collab_room')`. |
| **5 — State machine + MockAdapter** | 90m | Agent FSM. `MockAdapter` emitting believable scripted events. Event taxonomy wired end-to-end. Zustand store populated. |
| **6 — Speech bubbles + chrome** | 60m | Drei `<Html>` bubbles with Framer Motion enter/exit. Right sidebar: AgentRoster, EventFeed, AdapterStatusPill. |
| **7 — Polish** | 30m | Color grading, contact shadows tuned, sky/env tweak, hover highlight on agent. README screenshots. |
| **8 — Docs & handoff** | 30m | README.md (run instructions, screenshot, config doc), HANDOFF.md (what's built, what's open for day 2 OpenClaw work). Final commit. |

Commit at the end of every phase so the git log reads as a clean phase-by-phase trail.

---

## 15. Asset choices & fallbacks

| Asset | First choice | Fallback if blocked |
|---|---|---|
| Agent body | Quaternius Modular Characters | Capsule + sphere + dot eyes (procedural) |
| Desks/chairs | Kenney Furniture Kit | `<boxGeometry>` rectangles |
| Plants | Quaternius Nature Pack | Cone + cylinder |
| Walk animation | Mixamo "Walking" + skin | Position lerp + sin head-bob |
| HDRI env | Poly Haven `royal_esplanade` | Drei `<Environment preset="city">` |
| Speech bubble | Drei `<Html>` + Tailwind | Sprite-based with canvas-rendered text |

Each fallback is good enough that the demo still looks great. **Never block a phase on a single asset.**

---

## 16. References

### Bruno Simon — Three.js Journey
- **Foundations**: 03 First Project · 06 Cameras · 26 Code structuring · 53–55 R3F basics
- **Scene & lighting**: 14 Lights · 15 Shadows · 56 Drei · 58 Environment & Staging
- **Assets**: 21 Imported models · 59 Load models · 47 Loading progress
- **Interaction**: 22 Raycaster · 62 Mouse Events · 48 Mixing HTML & WebGL
- **Polish**: 45 Post-processing · 46 Performance tips · 25 Realistic render
- **Game loop**: 66 Create a game

### Research informing the product positioning
- Anthropic — *How we built our multi-agent research system* (2024) — multi-agent quality gain vs token cost
- Cognition — *Don't Build Multi-Agents* (2024) — context-loss in handoffs
- MultiAgentBench (arXiv 2503.01935) — coordination only helps under specific structural conditions
- *Single-Agent LLMs Outperform Multi-Agent under Equal Thinking Token Budgets* (arXiv 2604.02460)

---

## 17. Open items for day 2 (new machine)

- Research OpenClaw's event surface (WebSocket protocol, event names, payload shapes)
- Implement `OpenClawAdapter` against the real API
- Map OpenClaw event types → `VillageEvent` types
- Test pairing flow via Clawket-style bridge if applicable

---

## 18. Future hooks (v2+)

- `EventStore` plugin: `@agent-village/sqlite-store`, `@agent-village/d1-store`
- Multi-day timeline / scrub-back through event history
- Adapter pack: ClaudeCodeAdapter, HermesAdapter, GenericWebhookAdapter
- Per-agent personality (outfit, hairstyle, gait variants)
- Click-to-zoom on agent (was a v1 stretch goal; deferred)
- Mobile responsive layout
- Self-hosted relay (similar to Clawket's model) for multi-viewer

---

*End of spec.*
