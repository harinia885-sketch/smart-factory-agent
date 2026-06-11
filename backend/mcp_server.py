"""
SmartFactory Guardian AI - MCP Server
Model Context Protocol Server with all maintenance tools
"""

import json
import asyncio
import random
from datetime import datetime, timedelta
from typing import Any
import sys

# ============================================================
# SIMULATED DATABASE / SENSOR DATA
# ============================================================

MACHINES = {
    "M101": {
        "name": "Motor M101",
        "type": "Induction Motor",
        "location": "Plant 1 – Line A",
        "asset_id": "M101-AX12",
        "zone": "B",
        "sensors": {
            "temperature": 85.6,
            "vibration": 9.2,
            "current": 12.6,
            "speed_rpm": 1490
        },
        "risk_score": 87,
        "status": "CRITICAL",
        "predicted_failure": "Bearing Failure",
        "time_to_failure_hours": 36
    },
    "P22": {
        "name": "Pump P22",
        "type": "Centrifugal Pump",
        "location": "Plant 1 – Line B",
        "asset_id": "P22-BX05",
        "zone": "A",
        "sensors": {
            "temperature": 62.3,
            "vibration": 5.1,
            "current": 8.4,
            "speed_rpm": 2200
        },
        "risk_score": 45,
        "status": "WARNING",
        "predicted_failure": "Seal Wear",
        "time_to_failure_hours": 120
    },
    "C3": {
        "name": "Compressor C3",
        "type": "Air Compressor",
        "location": "Plant 2 – Zone C",
        "asset_id": "C3-CX09",
        "zone": "C",
        "sensors": {
            "temperature": 58.1,
            "vibration": 3.8,
            "current": 15.2,
            "speed_rpm": 1800
        },
        "risk_score": 30,
        "status": "WARNING",
        "predicted_failure": "Pressure Valve",
        "time_to_failure_hours": 200
    }
}

TECHNICIANS = [
    {"id": "T001", "name": "Ravi Kumar", "role": "Senior Technician", "available": True, "specialization": "Motors"},
    {"id": "T002", "name": "Kumar S", "role": "Technician", "available": True, "specialization": "Pumps"},
    {"id": "T003", "name": "Priya N", "role": "Operator", "available": False, "specialization": "General"},
    {"id": "T004", "name": "Suresh B", "role": "Helper", "available": True, "specialization": "General"},
]

SPARE_PARTS = {
    "BEG-A12": {"name": "Bearing A12", "quantity": 4, "status": "Available", "cost": 2500},
    "MB-B7":   {"name": "Motor Belt B7", "quantity": 0, "status": "Out of Stock", "cost": 850},
    "VS-V3":   {"name": "Vibration Sensor V3", "quantity": 6, "status": "Available", "cost": 4200},
    "TS-T2":   {"name": "Temperature Sensor T2", "quantity": 10, "status": "Available", "cost": 1800},
    "SL-S1":   {"name": "Seal Kit S1", "quantity": 3, "status": "Available", "cost": 3200},
}

TICKET_COUNTER = [1028]
CREATED_TICKETS = []

# ============================================================
# MCP TOOL IMPLEMENTATIONS
# ============================================================

def get_sensor_data(machine_id: str) -> dict:
    """Tool 1: Retrieve real-time sensor data for a machine"""
    machine = MACHINES.get(machine_id.upper())
    if not machine:
        return {"error": f"Machine {machine_id} not found", "available_machines": list(MACHINES.keys())}
    
    # Add slight randomness to simulate live data
    sensors = machine["sensors"].copy()
    sensors["temperature"] += round(random.uniform(-0.5, 0.5), 1)
    sensors["vibration"] += round(random.uniform(-0.1, 0.1), 1)
    sensors["timestamp"] = datetime.now().isoformat()
    
    return {
        "machine_id": machine_id,
        "machine_name": machine["name"],
        "location": machine["location"],
        "sensor_readings": sensors,
        "thresholds": {
            "temperature_normal": "< 70°C",
            "vibration_normal": "< 5 mm/s",
            "current_normal": "8-11 A"
        },
        "anomalies_detected": sensors["temperature"] > 70 or sensors["vibration"] > 5
    }


def assess_failure_probability(machine_id: str) -> dict:
    """Tool 2: Analyze sensor data and assess failure probability using AI logic"""
    machine = MACHINES.get(machine_id.upper())
    if not machine:
        return {"error": f"Machine {machine_id} not found"}
    
    sensors = machine["sensors"]
    risk_factors = []
    
    if sensors["temperature"] > 80:
        risk_factors.append(f"Temperature {sensors['temperature']}°C is 35% above normal range")
    if sensors["vibration"] > 7:
        risk_factors.append(f"Vibration {sensors['vibration']} mm/s is 42% higher than normal")
    if sensors["current"] > 12:
        risk_factors.append(f"Current {sensors['current']}A shows abnormal fluctuation")
    
    return {
        "machine_id": machine_id,
        "machine_name": machine["name"],
        "risk_score": machine["risk_score"],
        "failure_probability_percent": machine["risk_score"],
        "predicted_failure_type": machine["predicted_failure"],
        "estimated_time_to_failure_hours": machine["time_to_failure_hours"],
        "risk_factors": risk_factors,
        "root_cause": f"High probability of {machine['predicted_failure']}",
        "confidence_percent": 94,
        "recommendation": "Immediate maintenance required" if machine["risk_score"] > 70 else "Schedule preventive maintenance"
    }


def create_maintenance_ticket(machine_id: str, priority: str, description: str) -> dict:
    """Tool 3: Create a maintenance work order ticket"""
    machine = MACHINES.get(machine_id.upper())
    if not machine:
        return {"error": f"Machine {machine_id} not found"}
    
    TICKET_COUNTER[0] += 1
    ticket_id = f"TKT-{TICKET_COUNTER[0]}"
    scheduled_time = (datetime.now() + timedelta(hours=2)).strftime("%d %b %Y %I:%M %p")
    
    ticket = {
        "ticket_id": ticket_id,
        "machine_id": machine_id,
        "machine_name": machine["name"],
        "location": machine["location"],
        "priority": priority.upper(),
        "description": description,
        "predicted_failure": machine["predicted_failure"],
        "created_at": datetime.now().isoformat(),
        "scheduled_time": scheduled_time,
        "status": "OPEN",
        "estimated_downtime_hours": 4,
        "estimated_cost_inr": 45000
    }
    CREATED_TICKETS.append(ticket)
    
    return {
        "success": True,
        "ticket": ticket,
        "message": f"Maintenance ticket {ticket_id} created successfully for {machine['name']}"
    }


def assign_technician(ticket_id: str, machine_id: str) -> dict:
    """Tool 4: Find and assign the best available technician"""
    machine = MACHINES.get(machine_id.upper())
    if not machine:
        return {"error": f"Machine {machine_id} not found"}
    
    # Find best available technician
    available = [t for t in TECHNICIANS if t["available"]]
    if not available:
        return {"error": "No technicians available", "ticket_id": ticket_id}
    
    # Prefer specialized technician
    machine_type = machine["type"]
    specialized = [t for t in available if "Motor" in machine_type and t["specialization"] == "Motors"]
    assigned = specialized[0] if specialized else available[0]
    
    return {
        "success": True,
        "ticket_id": ticket_id,
        "assigned_technician": assigned,
        "estimated_arrival_minutes": 15,
        "message": f"Technician {assigned['name']} assigned to ticket {ticket_id}",
        "contact": f"+91-98765-{random.randint(10000,99999)}"
    }


def check_spare_parts(failure_type: str) -> dict:
    """Tool 5: Check spare parts availability for the predicted failure"""
    # Map failure types to required parts
    parts_needed = {
        "Bearing Failure": ["BEG-A12", "MB-B7"],
        "Seal Wear": ["SL-S1"],
        "Pressure Valve": ["VS-V3", "TS-T2"],
    }
    
    required_part_ids = parts_needed.get(failure_type, ["BEG-A12"])
    parts_status = []
    
    for part_id in required_part_ids:
        part = SPARE_PARTS.get(part_id, {})
        parts_status.append({
            "part_id": part_id,
            "name": part.get("name", "Unknown"),
            "quantity_available": part.get("quantity", 0),
            "status": part.get("status", "Unknown"),
            "unit_cost_inr": part.get("cost", 0)
        })
    
    all_available = all(p["quantity_available"] > 0 for p in parts_status)
    
    return {
        "failure_type": failure_type,
        "parts_checked": parts_status,
        "all_parts_available": all_available,
        "procurement_needed": [p for p in parts_status if p["quantity_available"] == 0],
        "total_parts_cost_inr": sum(p["unit_cost_inr"] for p in parts_status),
        "recommendation": "Ready for maintenance" if all_available else "Order missing parts immediately"
    }


def send_alert(recipients: list, machine_id: str, severity: str, message: str) -> dict:
    """Tool 6: Send alerts to maintenance team and management"""
    machine = MACHINES.get(machine_id.upper(), {})
    
    alert_channels = {
        "maintenance_team": "WhatsApp + Email",
        "plant_manager": "Email + SMS",
        "safety_officer": "SMS",
    }
    
    notifications_sent = []
    for recipient in recipients:
        channel = alert_channels.get(recipient, "Email")
        notifications_sent.append({
            "recipient": recipient,
            "channel": channel,
            "status": "SENT",
            "timestamp": datetime.now().isoformat()
        })
    
    return {
        "success": True,
        "alert_id": f"ALT-{random.randint(1000,9999)}",
        "machine": machine.get("name", machine_id),
        "severity": severity.upper(),
        "message": message,
        "notifications_sent": notifications_sent,
        "total_notified": len(notifications_sent)
    }


def generate_maintenance_report(machine_id: str) -> dict:
    """Tool 7: Generate comprehensive maintenance report"""
    machine = MACHINES.get(machine_id.upper())
    if not machine:
        return {"error": f"Machine {machine_id} not found"}
    
    report = {
        "report_id": f"RPT-{random.randint(10000,99999)}",
        "generated_at": datetime.now().isoformat(),
        "machine_details": {
            "id": machine_id,
            "name": machine["name"],
            "type": machine["type"],
            "location": machine["location"],
            "asset_id": machine["asset_id"]
        },
        "health_summary": {
            "current_risk_score": machine["risk_score"],
            "status": machine["status"],
            "predicted_failure": machine["predicted_failure"],
            "time_to_failure": f"{machine['time_to_failure_hours']} hours"
        },
        "sensor_analysis": machine["sensors"],
        "ai_recommendations": [
            f"Replace {machine['predicted_failure'].split()[0]} components immediately",
            "Reduce machine load by 30% until repair",
            "Monitor temperature every 30 minutes",
            "Keep replacement bearing on standby"
        ],
        "estimated_repair_cost_inr": 45000,
        "estimated_downtime_hours": 6,
        "cost_of_not_acting_inr": 240000,
        "roi_of_preventive_maintenance": "5.3x",
        "next_scheduled_maintenance": (datetime.now() + timedelta(days=30)).strftime("%d %b %Y")
    }
    
    return {"success": True, "report": report}


def trigger_safe_mode(machine_id: str) -> dict:
    """Tool 8: Trigger safe mode / auto shutdown for critical machines"""
    machine = MACHINES.get(machine_id.upper())
    if not machine:
        return {"error": f"Machine {machine_id} not found"}
    
    return {
        "success": True,
        "machine_id": machine_id,
        "machine_name": machine["name"],
        "action": "SAFE_MODE_ACTIVATED",
        "steps_executed": [
            "Load reduced to 40%",
            "Non-critical operations suspended",
            "Cooling system boosted",
            "Operator notification sent",
            "Emergency stop primed"
        ],
        "timestamp": datetime.now().isoformat(),
        "message": f"Safe mode activated for {machine['name']} — preventing catastrophic failure"
    }


# ============================================================
# MCP SERVER PROTOCOL HANDLER
# ============================================================

TOOLS_REGISTRY = {
    "get_sensor_data": {
        "function": get_sensor_data,
        "description": "Retrieve real-time sensor data (temperature, vibration, current, RPM) for a machine",
        "parameters": {"machine_id": "string - Machine ID e.g. M101, P22, C3"}
    },
    "assess_failure_probability": {
        "function": assess_failure_probability,
        "description": "Analyze sensor data and calculate failure probability with root cause",
        "parameters": {"machine_id": "string - Machine ID"}
    },
    "create_maintenance_ticket": {
        "function": create_maintenance_ticket,
        "description": "Create a maintenance work order ticket in the system",
        "parameters": {
            "machine_id": "string - Machine ID",
            "priority": "string - HIGH/MEDIUM/LOW",
            "description": "string - Problem description"
        }
    },
    "assign_technician": {
        "function": assign_technician,
        "description": "Find and assign the best available technician to a maintenance ticket",
        "parameters": {
            "ticket_id": "string - Ticket ID",
            "machine_id": "string - Machine ID"
        }
    },
    "check_spare_parts": {
        "function": check_spare_parts,
        "description": "Check availability of spare parts needed for the predicted failure type",
        "parameters": {"failure_type": "string - Predicted failure type"}
    },
    "send_alert": {
        "function": send_alert,
        "description": "Send alerts via WhatsApp/Email/SMS to maintenance team and management",
        "parameters": {
            "recipients": "list - ['maintenance_team', 'plant_manager', 'safety_officer']",
            "machine_id": "string - Machine ID",
            "severity": "string - CRITICAL/HIGH/MEDIUM",
            "message": "string - Alert message"
        }
    },
    "generate_maintenance_report": {
        "function": generate_maintenance_report,
        "description": "Generate comprehensive maintenance report with AI recommendations",
        "parameters": {"machine_id": "string - Machine ID"}
    },
    "trigger_safe_mode": {
        "function": trigger_safe_mode,
        "description": "Activate safe mode / controlled shutdown to prevent catastrophic failure",
        "parameters": {"machine_id": "string - Machine ID"}
    }
}


def handle_mcp_request(request: dict) -> dict:
    """Handle MCP JSON-RPC style requests"""
    method = request.get("method")
    params = request.get("params", {})
    req_id = request.get("id", 1)
    
    if method == "tools/list":
        tools = []
        for name, info in TOOLS_REGISTRY.items():
            tools.append({
                "name": name,
                "description": info["description"],
                "inputSchema": {
                    "type": "object",
                    "properties": {k: {"type": "string", "description": v} 
                                   for k, v in info["parameters"].items()}
                }
            })
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": tools}}
    
    elif method == "tools/call":
        tool_name = params.get("name")
        tool_args = params.get("arguments", {})
        
        if tool_name not in TOOLS_REGISTRY:
            return {"jsonrpc": "2.0", "id": req_id, 
                    "error": {"code": -32601, "message": f"Tool {tool_name} not found"}}
        
        try:
            result = TOOLS_REGISTRY[tool_name]["function"](**tool_args)
            return {
                "jsonrpc": "2.0", "id": req_id,
                "result": {
                    "content": [{"type": "text", "text": json.dumps(result, indent=2)}],
                    "isError": False
                }
            }
        except Exception as e:
            return {
                "jsonrpc": "2.0", "id": req_id,
                "result": {
                    "content": [{"type": "text", "text": json.dumps({"error": str(e)})}],
                    "isError": True
                }
            }
    
    elif method == "initialize":
        return {
            "jsonrpc": "2.0", "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "capabilities": {"tools": {}},
                "serverInfo": {
                    "name": "smartfactory-guardian-mcp",
                    "version": "1.0.0"
                }
            }
        }
    
    return {"jsonrpc": "2.0", "id": req_id, 
            "error": {"code": -32601, "message": f"Unknown method: {method}"}}


async def run_stdio_server():
    """Run MCP server over stdio (standard MCP transport)"""
    print("SmartFactory MCP Server started", file=sys.stderr)
    
    while True:
        try:
            line = await asyncio.get_event_loop().run_in_executor(None, sys.stdin.readline)
            if not line:
                break
            
            request = json.loads(line.strip())
            response = handle_mcp_request(request)
            print(json.dumps(response), flush=True)
            
        except json.JSONDecodeError as e:
            print(json.dumps({"jsonrpc": "2.0", "id": None, 
                             "error": {"code": -32700, "message": f"Parse error: {e}"}}), flush=True)
        except Exception as e:
            print(f"Server error: {e}", file=sys.stderr)


def run_http_server(port=8080):
    """Run MCP server over HTTP for testing (bonus mode)"""
    from http.server import HTTPServer, BaseHTTPRequestHandler
    
    class MCPHandler(BaseHTTPRequestHandler):
        def do_POST(self):
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            
            try:
                request = json.loads(body)
                response = handle_mcp_request(request)
                response_bytes = json.dumps(response).encode()
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', len(response_bytes))
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(response_bytes)
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode())
        
        def do_OPTIONS(self):
            self.send_response(200)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.end_headers()
        
        def log_message(self, format, *args):
            print(f"[MCP Server] {format % args}", file=sys.stderr)
    
    server = HTTPServer(('0.0.0.0', port), MCPHandler)
    print(f"[MCP Server] HTTP mode running on http://0.0.0.0:{port}", file=sys.stderr)
    server.serve_forever()


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "stdio"
    if mode == "http":
        port = int(sys.argv[2]) if len(sys.argv) > 2 else 8080
        run_http_server(port)
    else:
        asyncio.run(run_stdio_server())