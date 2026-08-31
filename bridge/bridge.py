"""
Hermes ↔ Agent Village Bridge
===============================
Recibe eventos HTTP POST de Hermes y los retransmite por WebSocket
a los clientes del Agent Village conectados.

Arrancar: python bridge.py
Puerto WS:  18790
Puerto HTTP: 18791
"""

import asyncio
import json
import time
from aiohttp import web

connected_clients: set = set()

# ── WebSocket handler ────────────────────────────────────────
async def ws_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    connected_clients.add(ws)
    print(f"[bridge] Client connected. Total: {len(connected_clients)}")
    try:
        async for msg in ws:
            pass  # no se esperan mensajes del frontend
    finally:
        connected_clients.discard(ws)
        print(f"[bridge] Client disconnected. Total: {len(connected_clients)}")
    return ws


# ── HTTP POST: recibe eventos de Hermes ─────────────────────
async def post_event(request):
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"error": "invalid json"}, status=400)

    event_type = data.get("type", "unknown")
    print(f"[bridge] Event received: {event_type}  |  clients: {len(connected_clients)}")

    payload = json.dumps(data)
    dead = set()
    for ws in connected_clients:
        try:
            await ws.send_str(payload)
        except Exception:
            dead.add(ws)
    connected_clients.difference_update(dead)

    return web.json_response({
        "ok": True,
        "relayed_to": len(connected_clients),
        "timestamp": time.time(),
    })


# ── Health check ────────────────────────────────────────────
async def health(request):
    return web.json_response({
        "status": "ok",
        "clients": len(connected_clients),
    })


# ── App ─────────────────────────────────────────────────────
app = web.Application()
app.router.add_get("/ws", ws_handler)
app.router.add_post("/event", post_event)
app.router.add_get("/health", health)

if __name__ == "__main__":
    print("[bridge] Starting Hermes↔Village Bridge...")
    print("[bridge]   WebSocket : ws://localhost:18790/ws")
    print("[bridge]   HTTP POST : http://localhost:18791/event")
    web.run_app(app, host="127.0.0.1", port=18791)
