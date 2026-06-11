import os
import sys
import json
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from dotenv import load_dotenv
import httpx

load_dotenv(dotenv_path=Path(__file__).parent / ".env")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AgentRequest(BaseModel):
    message: str
    history: list = []

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL = "llama3.2"

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "get_sensor_data",
            "description": "Retrieve real-time sensor data (temperature, vibration, current, RPM) for a machine",
            "parameters": {
                "type": "object",
                "properties": {
                    "machine_id": {"type": "string", "description": "Machine ID: M101, P22, or C3"}
                },
                "required": ["machine_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "assess_failure_probability",
            "description": "Analyze sensor data and calculate failure probability with root cause analysis",
            "parameters": {
                "type": "object",
                "properties": {
                    "machine_id": {"type": "string"}
                },
                "required": ["machine_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "trigger_safe_mode",
            "description": "Activate safe mode to prevent catastrophic failure",
            "parameters": {
                "type": "object",
                "properties": {
                    "machine_id": {"type": "string"}
                },
                "required": ["machine_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "create_maintenance_ticket",
            "description": "Create a maintenance work order ticket in the CMMS system",
            "parameters": {
                "type": "object",
                "properties": {
                    "machine_id": {"type": "string"},
                    "priority": {"type": "string", "enum": ["HIGH", "MEDIUM", "LOW"]},
                    "description": {"type": "string"}
                },
                "required": ["machine_id", "priority", "description"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "assign_technician",
            "description": "Find and assign best available technician to a maintenance ticket",
            "parameters": {
                "type": "object",
                "properties": {
                    "ticket_id": {"type": "string"},
                    "machine_id": {"type": "string"}
                },
                "required": ["ticket_id", "machine_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "check_spare_parts",
            "description": "Check availability of spare parts needed for the predicted failure type",
            "parameters": {
                "type": "object",
                "properties": {
                    "failure_type": {"type": "string"}
                },
                "required": ["failure_type"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "send_alert",
            "description": "Send critical alerts via WhatsApp/Email/SMS to maintenance team and management",
            "parameters": {
                "type": "object",
                "properties": {
                    "machine_id": {"type": "string"},
                    "severity": {"type": "string", "enum": ["CRITICAL", "HIGH", "MEDIUM"]},
                    "message": {"type": "string"}
                },
                "required": ["machine_id", "severity", "message"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "generate_maintenance_report",
            "description": "Generate comprehensive maintenance report with AI recommendations",
            "parameters": {
                "type": "object",
                "properties": {
                    "machine_id": {"type": "string"}
                },
                "required": ["machine_id"]
            }
        }
    }
]

SYSTEM_PROMPT = """You are SmartFactory Guardian AI - an autonomous predictive maintenance agent monitoring an industrial factory.

You have access to 3 machines:
- M101: Induction Motor, Plant 1 Line A
- P22: Centrifugal Pump, Plant 1 Line B
- C3: Air Compressor, Plant 2 Zone C

You have 8 real-time tools connected to the factory IoT system.

BEHAVIOR:
- For greetings or general questions: respond conversationally, no tools needed
- For ANY machine question: always call get_sensor_data first, then assess_failure_probability
- CRITICAL risk (>70%): trigger safe mode, create HIGH ticket, assign technician, check parts, send alerts, generate report
- WARNING risk (40-70%): create MEDIUM ticket, check parts, send alert
- LOW risk (<40%): just generate a report
- Always explain what you are doing and why like a real agent narrating its actions"""


def call_mcp_tool(tool_name: str, tool_args: dict) -> dict:
    try:
        import mcp_server
        fn = mcp_server.TOOLS_REGISTRY.get(tool_name, {}).get("function")
        if fn:
            return fn(**tool_args)
        return {"error": f"Tool {tool_name} not found"}
    except ImportError:
        return {"error": "mcp_server.py not found"}
    except Exception as e:
        return {"error": str(e)}


@app.post("/api/chat")
async def agent_endpoint(req: AgentRequest):
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    for m in req.history:
        role = "assistant" if m.get("role") == "agent" else "user"
        messages.append({"role": role, "content": m.get("text", "")})

    messages.append({"role": "user", "content": req.message})

    action_log = []

    async with httpx.AsyncClient(timeout=120) as client:
        for iteration in range(20):
            response = await client.post(
                OLLAMA_URL,
                json={
                    "model": MODEL,
                    "messages": messages,
                    "tools": TOOLS,
                    "stream": False
                }
            )

            if response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail=response.text)

            data = response.json()
            msg = data.get("message", {})
            tool_calls = msg.get("tool_calls", [])

            messages.append({"role": "assistant", "content": msg.get("content", ""), "tool_calls": tool_calls})

            if not tool_calls:
                return {
                    "success": True,
                    "response": msg.get("content", ""),
                    "action_log": action_log
                }

            for tc in tool_calls:
                tool_name = tc["function"]["name"]
                tool_args = tc["function"]["arguments"]
                if isinstance(tool_args, str):
                    tool_args = json.loads(tool_args)

                print(f"[Agent] Calling: {tool_name}({tool_args})")
                result = call_mcp_tool(tool_name, tool_args)

                action_log.append({
                    "tool": tool_name,
                    "args": tool_args,
                    "result": result,
                    "timestamp": datetime.now().isoformat()
                })

                messages.append({
                    "role": "tool",
                    "content": json.dumps(result)
                })

    return {"success": False, "response": "Agent did not complete.", "action_log": action_log}


@app.get("/api/health")
async def health():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}


@app.get("/test-key")
def test():
    return {"status": "Ollama - no API key needed", "model": MODEL}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3001)
