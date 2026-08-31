"""
Hermes → Village Bridge Event Emitter
======================================
Dispara eventos desde Hermes al Agent Village.
Llamar desde cualquier script de Hermes o desde la línea de comandos.

Uso:
  python emit_event.py task.start samantha "Analizando datos"
  python emit_event.py agent.thinking samantha
  python emit_event.py agent.requests_help samantha coder "Optimizar consulta SQL"
  python emit_event.py task.handoff samantha researcher "Informe mercado"
  python emit_event.py tool.call_started samantha "web_search"
  python emit_event.py agent.on_break samantha
  python emit_event.py session.start samantha
"""
import json
import sys
import urllib.request

BRIDGE_URL = "http://127.0.0.1:18791/event"

# ── Map short type to full event payload ───────────────────
def build_payload(args):
    event_type = args[0]
    agent_id = args[1]

    payload = {"type": event_type, "agentId": agent_id}

    if event_type == "task.start":
        payload["taskLabel"] = args[2] if len(args) > 2 else "Tarea"
    elif event_type == "task.complete":
        payload["taskLabel"] = args[2] if len(args) > 2 else "Tarea completada"
    elif event_type == "task.blocked":
        payload["reason"] = args[2] if len(args) > 2 else "Esperando input"
    elif event_type == "task.handoff":
        payload["toId"] = args[2] if len(args) > 2 else "unknown"
        payload["taskLabel"] = args[3] if len(args) > 3 else "Handoff"
    elif event_type == "agent.requests_help":
        payload["toId"] = args[2] if len(args) > 2 else "unknown"
        payload["topic"] = args[3] if len(args) > 3 else "Ayuda general"
    elif event_type == "agent.collab_session":
        payload["agentIds"] = args[2:] if len(args) > 2 else [agent_id]
    elif event_type == "agent.human_input_required":
        payload["prompt"] = args[2] if len(args) > 2 else "Input requerido"
    elif event_type == "agent.joke":
        payload["text"] = args[2] if len(args) > 2 else "¿Por qué el programador usa gafas? ¡Porque no ve C#!"
    elif event_type == "agent.cost_threshold_hit":
        payload["amount"] = float(args[2]) if len(args) > 2 else 5.0
    elif event_type == "tool.call_started":
        payload["tool"] = args[2] if len(args) > 2 else "unknown"

    return payload


def emit(payload):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(BRIDGE_URL, data=data, method="POST",
                                 headers={"Content-Type": "application/json"})
    try:
        resp = urllib.request.urlopen(req, timeout=5)
        result = json.loads(resp.read())
        print(f"✓ Evento '{payload['type']}' enviado a {result.get('relayed_to', 0)} clientes")
        return True
    except Exception as e:
        print(f"✗ Error: {e}")
        return False


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Uso: python emit_event.py <type> <agentId> [args...]")
        print()
        print("Eventos disponibles (con ejemplos humanos):")
        print("  task.start <agent> <label>")
        print("    ej: task.start samantha \"Preparando comparativa cloud\"")
        print("  task.complete <agent> <label>")
        print("    ej: task.complete samantha \"¡Comparativa lista!\"")
        print("  task.blocked <agent> <reason>")
        print("    ej: task.blocked samantha \"Esperando datos de Azure...\"")
        print("  task.handoff <agent> <toAgent> <label>")
        print("    ej: task.handoff samantha researcher \"Investiga precios GCP\"")
        print("  agent.thinking <agent>")
        print("  tool.call_started <agent> <tool>")
        print("    ej: tool.call_started samantha \"Buscando precios AWS en ec2instances.info\"")
        print("  agent.requests_help <agent> <toAgent> <topic>")
        print("    ej: agent.requests_help samantha coder \"Revisa estos números\"")
        print("  agent.collab_session <agent> <agent2> [agent3...]")
        print("  agent.overwhelmed <agent>")
        print("  agent.rate_limited <agent>")
        print("  agent.cost_threshold_hit <agent> <amount>")
        print("  agent.human_input_required <agent> <prompt>")
        print("    ej: agent.human_input_required samantha \"¿AWS o Azure para este cliente?\"")
        print("  agent.on_break <agent>")
        print("  agent.joke <agent> [text]")
        print("  session.start <agent>")
        print("  session.end <agent>")
        sys.exit(1)

    payload = build_payload(sys.argv[1:])
    emit(payload)
