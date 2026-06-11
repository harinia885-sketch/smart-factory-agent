import { useState, useEffect, useRef } from "react";

const styles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', sans-serif; background: #0a0e1a; color: #e2e8f0; }
  .sf-app { min-height: 100vh; background: #0a0e1a; }

  /* Header */
  .sf-header {
    background: #0d1117; border-bottom: 1px solid #1e2d4a;
    padding: 10px 20px; display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
  }
  .sf-logo { display: flex; align-items: center; gap: 10px; }
  .sf-logo-icon { width: 36px; height: 36px; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 18px; }
  .sf-logo-text h1 { font-size: 15px; font-weight: 700; color: #fff; }
  .sf-logo-text p { font-size: 10px; color: #64748b; }
  .sf-alert-banner { background: #7f1d1d; border: 1px solid #dc2626; border-radius: 6px; padding: 6px 14px; display: flex; align-items: center; gap: 8px; font-size: 12px; }
  .sf-alert-banner .dot { width: 8px; height: 8px; background: #ef4444; border-radius: 50%; animation: pulse 1s infinite; }
  .sf-live-badge { background: #14532d; color: #4ade80; border: 1px solid #16a34a; border-radius: 20px; padding: 4px 12px; font-size: 11px; font-weight: 600; }

  /* Layout */
  .sf-body { display: flex; height: calc(100vh - 57px); }
  .sf-sidebar { width: 200px; background: #0d1117; border-right: 1px solid #1e2d4a; padding: 10px 0; flex-shrink: 0; overflow-y: auto; }
  .sf-nav-item { padding: 10px 16px; font-size: 12px; color: #64748b; display: flex; align-items: center; gap: 8px; cursor: pointer; transition: all .2s; }
  .sf-nav-item:hover { background: #1a1f35; color: #94a3b8; }
  .sf-nav-item.active { background: #1e3a5f; color: #60a5fa; border-left: 3px solid #3b82f6; }
  .sf-nav-badge { background: #dc2626; color: #fff; border-radius: 10px; padding: 1px 6px; font-size: 10px; margin-left: auto; }
  .sf-main { flex: 1; overflow-y: auto; padding: 16px; }

  /* Cards */
  .sf-card { background: #111827; border: 1px solid #1e2d4a; border-radius: 10px; padding: 14px; }
  .sf-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
  .sf-card-title { font-size: 12px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: .5px; }
  .sf-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
  .sf-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 12px; }
  .sf-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 12px; }
  .sf-stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-bottom: 14px; }
  .sf-stat { background: #111827; border: 1px solid #1e2d4a; border-radius: 8px; padding: 10px 12px; }
  .sf-stat-label { font-size: 10px; color: #64748b; margin-bottom: 4px; }
  .sf-stat-value { font-size: 20px; font-weight: 700; }
  .sf-stat-sub { font-size: 10px; color: #475569; margin-top: 2px; }

  /* Colors */
  .green { color: #4ade80; } .red { color: #f87171; } .yellow { color: #fbbf24; }
  .blue { color: #60a5fa; } .purple { color: #a78bfa; } .orange { color: #fb923c; }

  /* Badges */
  .badge { border-radius: 4px; padding: 2px 8px; font-size: 10px; font-weight: 700; display: inline-block; }
  .badge-critical { background: #7f1d1d; color: #fca5a5; border: 1px solid #dc2626; }
  .badge-warning  { background: #78350f; color: #fcd34d; border: 1px solid #f59e0b; }
  .badge-ok       { background: #14532d; color: #4ade80; border: 1px solid #16a34a; }
  .badge-medium   { background: #1e3a5f; color: #93c5fd; border: 1px solid #3b82f6; }
  .badge-high     { background: #7f1d1d; color: #fca5a5; border: 1px solid #dc2626; }
  .badge-low      { background: #14532d; color: #4ade80; border: 1px solid #16a34a; }
  .badge-open     { background: #78350f; color: #fcd34d; }
  .badge-closed   { background: #14532d; color: #4ade80; }
  .badge-progress { background: #1e3a5f; color: #93c5fd; }

  /* Table */
  .sf-table { width: 100%; border-collapse: collapse; }
  .sf-table th { font-size: 10px; color: #475569; padding: 8px 10px; text-align: left; border-bottom: 1px solid #1e2d4a; font-weight: 600; text-transform: uppercase; }
  .sf-table td { font-size: 12px; color: #e2e8f0; padding: 10px; border-bottom: 1px solid #1e2d4a; }
  .sf-table tr:hover td { background: #1a1f35; }
  .sf-table tr:last-child td { border-bottom: none; }

  /* Machine cards */
  .machine-card { background: #111827; border: 1px solid #1e2d4a; border-radius: 10px; padding: 14px; cursor: pointer; transition: all .2s; }
  .machine-card:hover { border-color: #3b82f6; transform: translateY(-2px); }
  .machine-card.critical { border-color: #dc2626; }
  .machine-card.warning  { border-color: #f59e0b; }
  .machine-icon { width: 48px; height: 48px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 10px; }
  .risk-bar { height: 6px; background: #1e2d4a; border-radius: 3px; overflow: hidden; margin: 8px 0; }
  .risk-fill { height: 100%; border-radius: 3px; transition: width 1s ease; }

  /* Chat */
  .sf-chat-messages { overflow-y: auto; padding: 10px; max-height: 400px; }
  .sf-msg { margin-bottom: 10px; }
  .sf-msg-user { display: flex; justify-content: flex-end; }
  .sf-msg-user .sf-bubble { background: #1e3a5f; color: #bfdbfe; border-radius: 12px 12px 2px 12px; padding: 8px 12px; font-size: 12px; max-width: 80%; }
  .sf-msg-agent { display: flex; gap: 8px; align-items: flex-start; }
  .sf-avatar { width: 28px; height: 28px; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .sf-msg-agent .sf-bubble { background: #1a1f35; color: #e2e8f0; border-radius: 2px 12px 12px 12px; padding: 8px 12px; font-size: 12px; max-width: 85%; line-height: 1.7; }
  .sf-msg-agent .sf-bubble h2, .sf-msg-agent .sf-bubble h3 { font-size: 13px; margin: 6px 0 4px; color: #60a5fa; }
  .sf-msg-agent .sf-bubble strong { color: #fbbf24; }
  .sf-typing { display: flex; gap: 4px; padding: 10px; }
  .sf-typing span { width: 6px; height: 6px; background: #60a5fa; border-radius: 50%; animation: bounce 1.2s infinite; }
  .sf-typing span:nth-child(2) { animation-delay: .2s; }
  .sf-typing span:nth-child(3) { animation-delay: .4s; }
  .sf-chat-input { display: flex; gap: 8px; padding: 10px; border-top: 1px solid #1e2d4a; }
  .sf-input { flex: 1; background: #0d1117; border: 1px solid #1e2d4a; border-radius: 8px; padding: 8px 12px; color: #e2e8f0; font-size: 12px; outline: none; }
  .sf-input:focus { border-color: #3b82f6; }
  .sf-send-btn { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-size: 12px; cursor: pointer; font-weight: 600; }
  .sf-send-btn:disabled { opacity: .5; cursor: not-allowed; }

  /* Quick actions */
  .sf-quick-actions { display: flex; gap: 6px; flex-wrap: wrap; padding: 8px 10px; }
  .sf-qa-btn { background: #1a1f35; border: 1px solid #2d3748; border-radius: 16px; padding: 4px 10px; font-size: 11px; color: #94a3b8; cursor: pointer; transition: all .2s; }
  .sf-qa-btn:hover { background: #1e2d4a; color: #60a5fa; border-color: #3b82f6; }

  /* Action log */
  .sf-action-item { display: flex; align-items: flex-start; gap: 8px; padding: 6px 0; border-bottom: 1px solid #1e2d4a; }
  .sf-action-item:last-child { border-bottom: none; }
  .sf-action-dot { width: 8px; height: 8px; background: #4ade80; border-radius: 50%; margin-top: 4px; flex-shrink: 0; }

  /* Sensor row */
  .sf-sensor-row { display: flex; align-items: center; gap: 8px; padding: 8px 0; border-bottom: 1px solid #1e2d4a; }
  .sf-sensor-row:last-child { border-bottom: none; }
  .sf-sensor-icon { width: 28px; height: 28px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }

  /* Page title */
  .page-title { font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .page-sub { font-size: 12px; color: #64748b; margin-bottom: 16px; }

  /* Buttons */
  .btn { border-radius: 6px; padding: 6px 14px; font-size: 12px; cursor: pointer; font-weight: 600; border: none; }
  .btn-primary { background: #3b82f6; color: #fff; }
  .btn-danger  { background: #dc2626; color: #fff; }
  .btn-success { background: #16a34a; color: #fff; }
  .btn-ghost   { background: #1a1f35; color: #94a3b8; border: 1px solid #1e2d4a; }
  .btn:hover { opacity: .85; }

  /* Sparkline */
  .sparkline { flex: 1; height: 28px; }

  /* Alert item */
  .alert-item { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 8px; margin-bottom: 8px; border: 1px solid; }
  .alert-critical { background: #1f0707; border-color: #7f1d1d; }
  .alert-warning  { background: #1a1007; border-color: #78350f; }
  .alert-info     { background: #071a1f; border-color: #1e3a5f; }

  /* Technician card */
  .tech-card { background: #111827; border: 1px solid #1e2d4a; border-radius: 10px; padding: 14px; display: flex; align-items: center; gap: 12px; }
  .tech-avatar { width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #0d1117; }
  ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 2px; }

  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
  @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
`;

// ── Data ───────────────────────────────────────────────────────────────────
const MACHINES_DATA = [
  { id: "M101", name: "Motor M101", type: "Induction Motor", location: "Plant 1 – Line A", zone: "B", risk: 87, status: "CRITICAL", failure: "Bearing Failure", ttf: 36, temp: 85.6, vib: 9.2, current: 12.6, rpm: 1490, icon: "⚙️" },
  { id: "P22",  name: "Pump P22",   type: "Centrifugal Pump", location: "Plant 1 – Line B", zone: "A", risk: 45, status: "WARNING",  failure: "Seal Wear",      ttf: 120, temp: 62.3, vib: 5.1, current: 8.4,  rpm: 2200, icon: "💧" },
  { id: "C3",   name: "Compressor C3", type: "Air Compressor", location: "Plant 2 – Zone C", zone: "C", risk: 30, status: "WARNING",  failure: "Pressure Valve",  ttf: 200, temp: 58.1, vib: 3.8, current: 15.2, rpm: 1800, icon: "🔧" },
  { id: "CV4",  name: "Conveyor CV4", type: "Belt Conveyor", location: "Plant 1 – Line C", zone: "A", risk: 15, status: "OK", failure: "None", ttf: 500, temp: 42.0, vib: 2.1, current: 6.8, rpm: 900, icon: "📦" },
  { id: "HX5",  name: "Heat Exchanger HX5", type: "Heat Exchanger", location: "Plant 2 – Zone A", zone: "A", risk: 22, status: "OK", failure: "None", ttf: 400, temp: 55.0, vib: 1.8, current: 9.1, rpm: 0, icon: "🌡️" },
  { id: "FN6",  name: "Fan FN6", type: "Industrial Fan", location: "Plant 1 – Zone D", zone: "D", risk: 10, status: "OK", failure: "None", ttf: 600, temp: 38.0, vib: 1.2, current: 4.5, rpm: 3200, icon: "💨" },
];

const ALERTS_DATA = [
  { id: "ALT-001", time: "14:31", machine: "Motor M101", text: "High Vibration detected — 9.2 mm/s", sev: "CRITICAL", ack: false },
  { id: "ALT-002", time: "14:21", machine: "Pump P22",   text: "Temperature rising — 62.3°C", sev: "WARNING", ack: false },
  { id: "ALT-003", time: "14:15", machine: "Compressor C3", text: "Pressure valve anomaly detected", sev: "WARNING", ack: true },
  { id: "ALT-004", time: "14:05", machine: "Motor M87",  text: "Overload detected — 15A", sev: "CRITICAL", ack: false },
  { id: "ALT-005", time: "13:50", machine: "Motor M101", text: "Temperature spike — 85.6°C", sev: "CRITICAL", ack: true },
  { id: "ALT-006", time: "13:30", machine: "Pump P22",   text: "Seal wear pattern detected", sev: "WARNING", ack: true },
];

const TICKETS_DATA = [
  { id: "TKT-1025", machine: "Motor M101", priority: "HIGH",   status: "OPEN",       tech: "Ravi Kumar", created: "Today 14:31", scheduled: "Today 16:00", issue: "Bearing Failure — 87% risk" },
  { id: "TKT-1026", machine: "Pump P22",   priority: "MEDIUM", status: "IN PROGRESS",tech: "Kumar S",    created: "Today 14:21", scheduled: "Today 18:00", issue: "Seal Wear — 45% risk" },
  { id: "TKT-1027", machine: "Compressor C3", priority: "MEDIUM", status: "OPEN",    tech: "Unassigned", created: "Today 14:15", scheduled: "Tomorrow",   issue: "Pressure Valve — 30% risk" },
  { id: "TKT-1028", machine: "Conveyor CV4", priority: "LOW",  status: "CLOSED",     tech: "Suresh B",   created: "Yesterday",   scheduled: "Done",        issue: "Routine belt inspection" },
];

const TECHNICIANS_DATA = [
  { id: "T001", name: "Ravi Kumar",  role: "Senior Technician", spec: "Motors",  available: true,  tickets: 2, avatar: "👨‍🔧" },
  { id: "T002", name: "Kumar S",     role: "Technician",        spec: "Pumps",   available: true,  tickets: 1, avatar: "👷" },
  { id: "T003", name: "Priya N",     role: "Operator",          spec: "General", available: false, tickets: 0, avatar: "👩‍🔧" },
  { id: "T004", name: "Suresh B",    role: "Helper",            spec: "General", available: true,  tickets: 1, avatar: "🧑‍🔧" },
];

const PARTS_DATA = [
  { id: "BEG-A12", name: "Bearing A12",        qty: 4,  status: "Available",    cost: 2500,  for: "Motors" },
  { id: "MB-B7",   name: "Motor Belt B7",       qty: 0,  status: "Out of Stock", cost: 850,   for: "Motors" },
  { id: "VS-V3",   name: "Vibration Sensor V3", qty: 6,  status: "Available",    cost: 4200,  for: "All" },
  { id: "TS-T2",   name: "Temperature Sensor T2",qty: 10, status: "Available",   cost: 1800,  for: "All" },
  { id: "SL-S1",   name: "Seal Kit S1",          qty: 3,  status: "Available",   cost: 3200,  for: "Pumps" },
  { id: "PV-P2",   name: "Pressure Valve P2",    qty: 0,  status: "Out of Stock", cost: 5500, for: "Compressors" },
];

// ── Sparkline ──────────────────────────────────────────────────────────────
function Sparkline({ color = "#60a5fa" }) {
  const data = [35,42,38,45,40,48,44,50,46,52,48,55,50,58,54,60,56,62,58,65];
  const w = 80, h = 28;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v,i) => `${(i/(data.length-1))*w},${h-((v-min)/(max-min+1))*(h-4)-2}`).join(" ");
  return <svg width={w} height={h} style={{overflow:"visible"}}><polyline points={pts} fill="none" stroke={color} strokeWidth="1.5"/></svg>;
}

// ── Overview Page ──────────────────────────────────────────────────────────
function OverviewPage({ onNavigate, sensorTick }) {
  const liveTemp = (85.6 + Math.sin(sensorTick * 0.5) * 0.8).toFixed(1);
  const liveVib  = (9.2  + Math.sin(sensorTick * 0.7) * 0.2).toFixed(1);
  const liveCurr = (12.6 + Math.sin(sensorTick * 0.3) * 0.4).toFixed(1);
  return (
    <div>
      <div className="page-title">Command Center</div>
      <div className="page-sub">Real-time factory health overview</div>
      <div className="sf-stats">
        {[
          { label: "Total Machines", value: "250", sub: "All locations", cls: "blue" },
          { label: "Healthy",        value: "220", sub: "88%",           cls: "green" },
          { label: "Warning",        value: "20",  sub: "8%",            cls: "yellow" },
          { label: "Critical",       value: "10",  sub: "4%",            cls: "red" },
          { label: "Downtime Avoided", value: "18.6h", sub: "This month", cls: "purple" },
          { label: "Cost Saved",     value: "₹24.5L", sub: "This month", cls: "green" },
        ].map((s,i) => (
          <div key={i} className="sf-stat">
            <div className="sf-stat-label">{s.label}</div>
            <div className={`sf-stat-value ${s.cls}`}>{s.value}</div>
            <div className="sf-stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="sf-grid-3">
        {/* Most Critical */}
        <div className="sf-card">
          <div className="sf-card-header"><span style={{color:"#f87171"}}>⚠️</span><span className="sf-card-title">Most Critical Machine</span></div>
          <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:12}}>
            <div style={{width:56,height:56,background:"#1e3a5f",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>⚙️</div>
            <div>
              <div style={{fontSize:16,fontWeight:700,color:"#fff"}}>Motor M101 <span className="badge badge-critical">CRITICAL</span></div>
              <div style={{fontSize:11,color:"#64748b",marginTop:4}}>Plant 1 – Line A · Induction Motor</div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
            {[{v:"87%",l:"Risk Score",c:"red"},{v:"36h",l:"Time to Failure",c:"yellow"},{v:"94%",l:"Confidence",c:"green"}].map((m,i)=>(
              <div key={i} style={{background:"#0d1117",borderRadius:6,padding:"8px",textAlign:"center"}}>
                <div style={{fontSize:20,fontWeight:800,color:`var(--${m.c},${m.c==="red"?"#f87171":m.c==="yellow"?"#fbbf24":"#4ade80"})`}}>{m.v}</div>
                <div style={{fontSize:9,color:"#475569",textTransform:"uppercase"}}>{m.l}</div>
              </div>
            ))}
          </div>
          <div style={{padding:"6px 10px",background:"#1f0707",border:"1px solid #7f1d1d",borderRadius:6,marginBottom:8}}>
            <div style={{fontSize:10,color:"#64748b"}}>Predicted Failure</div>
            <div style={{fontSize:13,color:"#f87171",fontWeight:700}}>Bearing Failure</div>
          </div>
          <button className="btn btn-danger" style={{width:"100%"}} onClick={()=>onNavigate("machines")}>View All Machines →</button>
        </div>

        {/* Live Sensors */}
        <div className="sf-card">
          <div className="sf-card-header"><span style={{color:"#4ade80"}}>📈</span><span className="sf-card-title">Live Sensor Data — M101</span><span style={{marginLeft:"auto",fontSize:10,color:"#4ade80"}}>● Live</span></div>
          {[
            {icon:"🌡️",bg:"#7f1d1d",label:"Temperature",val:`${liveTemp} °C`,color:"#f87171",sc:"#ef4444"},
            {icon:"📳",bg:"#78350f",label:"Vibration",  val:`${liveVib} mm/s`,color:"#fbbf24",sc:"#f59e0b"},
            {icon:"⚡",bg:"#1e3a5f",label:"Current",    val:`${liveCurr} A`,  color:"#60a5fa",sc:"#3b82f6"},
            {icon:"⚙️",bg:"#14532d",label:"Speed",      val:"1490 RPM",       color:"#4ade80",sc:"#22c55e"},
          ].map((s,i)=>(
            <div key={i} className="sf-sensor-row">
              <div className="sf-sensor-icon" style={{background:s.bg}}>{s.icon}</div>
              <div style={{flex:1,fontSize:11,color:"#94a3b8"}}>{s.label}</div>
              <Sparkline color={s.sc}/>
              <div style={{fontSize:13,fontWeight:700,color:s.color,minWidth:80,textAlign:"right"}}>{s.val}</div>
            </div>
          ))}
        </div>

        {/* Recent Alerts */}
        <div className="sf-card">
          <div className="sf-card-header"><span>🔔</span><span className="sf-card-title">Recent Alerts</span>
            <button className="btn btn-ghost" style={{marginLeft:"auto",padding:"3px 10px",fontSize:11}} onClick={()=>onNavigate("alerts")}>View All</button>
          </div>
          {ALERTS_DATA.slice(0,5).map((a,i)=>(
            <div key={i} style={{display:"flex",gap:8,alignItems:"center",padding:"7px 0",borderBottom:"1px solid #1e2d4a"}}>
              <div style={{fontSize:10,color:"#475569",width:36}}>{a.time}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:11,color:"#e2e8f0",fontWeight:600}}>{a.machine}</div>
                <div style={{fontSize:10,color:"#64748b"}}>{a.text}</div>
              </div>
              <span className={`badge badge-${a.sev.toLowerCase()}`}>{a.sev}</span>
            </div>
          ))}
          <button className="btn btn-ghost" style={{width:"100%",marginTop:8}} onClick={()=>onNavigate("alerts")}>View All Alerts →</button>
        </div>
      </div>

      <div className="sf-grid-2">
        {/* Work Orders */}
        <div className="sf-card">
          <div className="sf-card-header"><span>📋</span><span className="sf-card-title">Active Work Orders</span>
            <button className="btn btn-ghost" style={{marginLeft:"auto",padding:"3px 10px",fontSize:11}} onClick={()=>onNavigate("workorders")}>View All</button>
          </div>
          <table className="sf-table">
            <thead><tr><th>Ticket</th><th>Machine</th><th>Priority</th><th>Status</th><th>Technician</th></tr></thead>
            <tbody>
              {TICKETS_DATA.filter(t=>t.status!=="CLOSED").map((t,i)=>(
                <tr key={i}>
                  <td style={{color:"#60a5fa",fontWeight:600}}>{t.id}</td>
                  <td>{t.machine}</td>
                  <td><span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                  <td><span className={`badge badge-${t.status==="OPEN"?"open":t.status==="IN PROGRESS"?"progress":"closed"}`}>{t.status}</span></td>
                  <td style={{color:"#94a3b8"}}>{t.tech}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI Agent Actions */}
        <div className="sf-card">
          <div className="sf-card-header"><span style={{color:"#4ade80"}}>🤖</span><span className="sf-card-title">AI Agent Actions</span></div>
          {[
            {time:"14:31:02",text:"Anomaly detected in Motor M101"},
            {time:"14:31:05",text:"Failure probability calculated (87%)"},
            {time:"14:31:07",text:"Safe mode activated — load 40%"},
            {time:"14:31:09",text:"Ticket TKT-1025 created (HIGH)"},
            {time:"14:31:12",text:"Technician Ravi Kumar assigned"},
            {time:"14:31:15",text:"Spare parts checked — Belt B7 low"},
            {time:"14:31:18",text:"Alert sent to 3 recipients"},
            {time:"14:31:20",text:"Maintenance report generated"},
          ].map((item,i)=>(
            <div key={i} className="sf-action-item">
              <div className="sf-action-dot"/>
              <div style={{flex:1,fontSize:11,color:"#94a3b8"}}>{item.text}</div>
              <div style={{fontSize:10,color:"#475569"}}>{item.time}</div>
              <div style={{marginLeft:6,fontSize:10,background:"#14532d",color:"#4ade80",borderRadius:3,padding:"1px 5px",fontWeight:700}}>Done</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Machines Page ──────────────────────────────────────────────────────────
function MachinesPage({ onSelectMachine }) {
  const [filter, setFilter] = useState("ALL");
  const filtered = filter === "ALL" ? MACHINES_DATA : MACHINES_DATA.filter(m => m.status === filter);
  return (
    <div>
      <div className="page-title">Machines</div>
      <div className="page-sub">All monitored equipment — {MACHINES_DATA.length} machines</div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        {["ALL","CRITICAL","WARNING","OK"].map(f=>(
          <button key={f} className={`btn ${filter===f?"btn-primary":"btn-ghost"}`} onClick={()=>setFilter(f)}>{f}</button>
        ))}
      </div>
      <div className="sf-grid-3">
        {filtered.map((m,i)=>(
          <div key={i} className={`machine-card ${m.status.toLowerCase()}`} onClick={()=>onSelectMachine(m)}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div className="machine-icon" style={{background:"#1e3a5f"}}>{m.icon}</div>
              <span className={`badge badge-${m.status.toLowerCase()==="ok"?"ok":m.status.toLowerCase()}`}>{m.status}</span>
            </div>
            <div style={{fontSize:15,fontWeight:700,color:"#fff",marginBottom:4}}>{m.name}</div>
            <div style={{fontSize:11,color:"#64748b",marginBottom:8}}>{m.type} · {m.location}</div>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#94a3b8",marginBottom:4}}>
              <span>Risk Score</span><span style={{color:m.risk>70?"#f87171":m.risk>40?"#fbbf24":"#4ade80",fontWeight:700}}>{m.risk}%</span>
            </div>
            <div className="risk-bar">
              <div className="risk-fill" style={{width:`${m.risk}%`,background:m.risk>70?"#ef4444":m.risk>40?"#f59e0b":"#4ade80"}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:10}}>
              <div style={{background:"#0d1117",borderRadius:6,padding:"6px 8px"}}>
                <div style={{fontSize:9,color:"#475569"}}>Temperature</div>
                <div style={{fontSize:13,fontWeight:700,color:m.temp>70?"#f87171":"#4ade80"}}>{m.temp}°C</div>
              </div>
              <div style={{background:"#0d1117",borderRadius:6,padding:"6px 8px"}}>
                <div style={{fontSize:9,color:"#475569"}}>Vibration</div>
                <div style={{fontSize:13,fontWeight:700,color:m.vib>5?"#f87171":"#4ade80"}}>{m.vib} mm/s</div>
              </div>
            </div>
            {m.status!=="OK" && (
              <div style={{marginTop:8,padding:"4px 8px",background:"#1f0707",borderRadius:4,fontSize:10,color:"#f87171"}}>
                ⚠ {m.failure} · {m.ttf}h to failure
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Machine Detail Page ────────────────────────────────────────────────────
function MachineDetailPage({ machine, onBack }) {
  return (
    <div>
      <button className="btn btn-ghost" style={{marginBottom:16}} onClick={onBack}>← Back to Machines</button>
      <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:16}}>
        <div style={{width:56,height:56,background:"#1e3a5f",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>{machine.icon}</div>
        <div>
          <div style={{fontSize:20,fontWeight:700,color:"#fff"}}>{machine.name} <span className={`badge badge-${machine.status.toLowerCase()==="ok"?"ok":machine.status.toLowerCase()}`}>{machine.status}</span></div>
          <div style={{fontSize:12,color:"#64748b"}}>{machine.type} · {machine.location} · Zone {machine.zone}</div>
        </div>
      </div>
      <div className="sf-grid-3" style={{marginBottom:12}}>
        {[
          {label:"Risk Score",value:`${machine.risk}%`,color:machine.risk>70?"#f87171":machine.risk>40?"#fbbf24":"#4ade80"},
          {label:"Time to Failure",value:`${machine.ttf}h`,color:"#fbbf24"},
          {label:"Predicted Failure",value:machine.failure,color:"#fb923c"},
        ].map((s,i)=>(
          <div key={i} className="sf-card" style={{textAlign:"center"}}>
            <div style={{fontSize:11,color:"#64748b",marginBottom:6}}>{s.label}</div>
            <div style={{fontSize:22,fontWeight:800,color:s.color}}>{s.value}</div>
          </div>
        ))}
      </div>
      <div className="sf-grid-2">
        <div className="sf-card">
          <div className="sf-card-header"><span>📡</span><span className="sf-card-title">Sensor Readings</span></div>
          {[
            {icon:"🌡️",bg:"#7f1d1d",label:"Temperature",val:`${machine.temp}°C`,threshold:"< 70°C",ok:machine.temp<=70},
            {icon:"📳",bg:"#78350f",label:"Vibration",  val:`${machine.vib} mm/s`,threshold:"< 5 mm/s",ok:machine.vib<=5},
            {icon:"⚡",bg:"#1e3a5f",label:"Current",    val:`${machine.current} A`,threshold:"8-11 A",ok:machine.current<=11},
            {icon:"⚙️",bg:"#14532d",label:"Speed",      val:`${machine.rpm} RPM`,threshold:"Normal",ok:true},
          ].map((s,i)=>(
            <div key={i} className="sf-sensor-row">
              <div className="sf-sensor-icon" style={{background:s.bg}}>{s.icon}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:11,color:"#94a3b8"}}>{s.label}</div>
                <div style={{fontSize:9,color:"#475569"}}>Threshold: {s.threshold}</div>
              </div>
              <div style={{fontSize:15,fontWeight:700,color:s.ok?"#4ade80":"#f87171"}}>{s.val}</div>
              <span className={`badge badge-${s.ok?"ok":"critical"}`} style={{marginLeft:8}}>{s.ok?"OK":"HIGH"}</span>
            </div>
          ))}
        </div>
        <div className="sf-card">
          <div className="sf-card-header"><span>🤖</span><span className="sf-card-title">AI Recommendations</span></div>
          {machine.status==="CRITICAL" ? (
            <>
              <div style={{padding:"8px 12px",background:"#1f0707",border:"1px solid #7f1d1d",borderRadius:6,marginBottom:10}}>
                <div style={{fontSize:11,color:"#f87171",fontWeight:700}}>🚨 Immediate Action Required</div>
                <div style={{fontSize:11,color:"#94a3b8",marginTop:4}}>Machine will fail within {machine.ttf} hours without intervention</div>
              </div>
              {["Stop machine and inspect bearing immediately","Replace worn bearing components","Check lubrication system","Monitor temperature every 30 minutes","Keep replacement bearing on standby"].map((r,i)=>(
                <div key={i} style={{display:"flex",gap:8,padding:"5px 0",borderBottom:"1px solid #1e2d4a",fontSize:12,color:"#94a3b8"}}>
                  <span style={{color:"#60a5fa"}}>→</span>{r}
                </div>
              ))}
            </>
          ) : (
            ["Schedule preventive maintenance","Monitor vibration levels","Check seal integrity","Lubrication service due soon"].map((r,i)=>(
              <div key={i} style={{display:"flex",gap:8,padding:"5px 0",borderBottom:"1px solid #1e2d4a",fontSize:12,color:"#94a3b8"}}>
                <span style={{color:"#4ade80"}}>✓</span>{r}
              </div>
            ))
          )}
          <div style={{marginTop:10,padding:"8px 12px",background:"#0d1117",borderRadius:6}}>
            <div style={{fontSize:10,color:"#64748b"}}>Cost Impact</div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
              <span style={{fontSize:11,color:"#94a3b8"}}>Repair now:</span>
              <span style={{fontSize:12,fontWeight:700,color:"#4ade80"}}>₹45,000</span>
            </div>
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <span style={{fontSize:11,color:"#94a3b8"}}>If fails:</span>
              <span style={{fontSize:12,fontWeight:700,color:"#f87171"}}>₹2,40,000</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Alerts Page ────────────────────────────────────────────────────────────
function AlertsPage() {
  const [alerts, setAlerts] = useState(ALERTS_DATA);
  const ack = (id) => setAlerts(prev => prev.map(a => a.id===id ? {...a,ack:true} : a));
  return (
    <div>
      <div className="page-title">Alerts</div>
      <div className="page-sub">{alerts.filter(a=>!a.ack).length} unacknowledged alerts</div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        <div style={{padding:"8px 16px",background:"#7f1d1d",border:"1px solid #dc2626",borderRadius:8,fontSize:12,color:"#fca5a5"}}>🔴 Critical: {alerts.filter(a=>a.sev==="CRITICAL"&&!a.ack).length}</div>
        <div style={{padding:"8px 16px",background:"#78350f",border:"1px solid #f59e0b",borderRadius:8,fontSize:12,color:"#fcd34d"}}>🟡 Warning: {alerts.filter(a=>a.sev==="WARNING"&&!a.ack).length}</div>
        <div style={{padding:"8px 16px",background:"#14532d",border:"1px solid #16a34a",borderRadius:8,fontSize:12,color:"#4ade80"}}>✅ Acknowledged: {alerts.filter(a=>a.ack).length}</div>
      </div>
      {alerts.map((a,i)=>(
        <div key={i} className={`alert-item alert-${a.sev.toLowerCase()}`} style={{opacity:a.ack?0.6:1}}>
          <div style={{fontSize:20}}>{a.sev==="CRITICAL"?"🚨":"⚠️"}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,color:"#fff"}}>{a.machine} — {a.text}</div>
            <div style={{fontSize:11,color:"#64748b",marginTop:2}}>{a.id} · {a.time} · {a.ack?"Acknowledged":"Pending"}</div>
          </div>
          <span className={`badge badge-${a.sev.toLowerCase()}`}>{a.sev}</span>
          {!a.ack && <button className="btn btn-success" style={{fontSize:11,padding:"4px 10px"}} onClick={()=>ack(a.id)}>Acknowledge</button>}
          {a.ack && <span style={{fontSize:11,color:"#4ade80"}}>✓ ACK</span>}
        </div>
      ))}
    </div>
  );
}

// ── Work Orders Page ───────────────────────────────────────────────────────
function WorkOrdersPage() {
  const [tickets, setTickets] = useState(TICKETS_DATA);
  const close = (id) => setTickets(prev => prev.map(t => t.id===id ? {...t,status:"CLOSED"} : t));
  return (
    <div>
      <div className="page-title">Work Orders</div>
      <div className="page-sub">{tickets.filter(t=>t.status!=="CLOSED").length} active tickets</div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        {[["OPEN","open"],["IN PROGRESS","progress"],["CLOSED","closed"]].map(([s])=>(
          <div key={s} style={{padding:"6px 14px",background:"#111827",border:"1px solid #1e2d4a",borderRadius:6,fontSize:12,color:"#94a3b8"}}>
            {s}: {tickets.filter(t=>t.status===s).length}
          </div>
        ))}
      </div>
      <div className="sf-card">
        <table className="sf-table">
          <thead><tr><th>Ticket ID</th><th>Machine</th><th>Issue</th><th>Priority</th><th>Status</th><th>Technician</th><th>Scheduled</th><th>Action</th></tr></thead>
          <tbody>
            {tickets.map((t,i)=>(
              <tr key={i}>
                <td style={{color:"#60a5fa",fontWeight:700}}>{t.id}</td>
                <td>{t.machine}</td>
                <td style={{color:"#94a3b8",fontSize:11}}>{t.issue}</td>
                <td><span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                <td><span className={`badge badge-${t.status==="OPEN"?"open":t.status==="IN PROGRESS"?"progress":"closed"}`}>{t.status}</span></td>
                <td style={{color:"#94a3b8"}}>{t.tech}</td>
                <td style={{color:"#64748b",fontSize:11}}>{t.scheduled}</td>
                <td>{t.status!=="CLOSED" && <button className="btn btn-success" style={{fontSize:10,padding:"3px 8px"}} onClick={()=>close(t.id)}>Close</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Technicians Page ───────────────────────────────────────────────────────
function TechniciansPage() {
  return (
    <div>
      <div className="page-title">Technicians</div>
      <div className="page-sub">{TECHNICIANS_DATA.filter(t=>t.available).length} available now</div>
      <div className="sf-grid-2">
        {TECHNICIANS_DATA.map((t,i)=>(
          <div key={i} className="tech-card">
            <div className="tech-avatar" style={{background:t.available?"#14532d":"#1e2d4a"}}>{t.avatar}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:700,color:"#fff"}}>{t.name}</div>
              <div style={{fontSize:11,color:"#64748b"}}>{t.role} · Specialization: {t.spec}</div>
              <div style={{display:"flex",gap:8,marginTop:6}}>
                <span className={`badge badge-${t.available?"ok":"warning"}`}>{t.available?"Available":"Busy"}</span>
                <span style={{fontSize:11,color:"#94a3b8"}}>{t.tickets} active ticket{t.tickets!==1?"s":""}</span>
              </div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:10,color:"#64748b"}}>ID</div>
              <div style={{fontSize:12,color:"#60a5fa",fontWeight:700}}>{t.id}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Inventory Page ─────────────────────────────────────────────────────────
function InventoryPage() {
  return (
    <div>
      <div className="page-title">Spare Parts Inventory</div>
      <div className="page-sub">{PARTS_DATA.filter(p=>p.qty===0).length} items out of stock</div>
      <div className="sf-card">
        <table className="sf-table">
          <thead><tr><th>Part ID</th><th>Name</th><th>Quantity</th><th>Status</th><th>Unit Cost</th><th>Used For</th></tr></thead>
          <tbody>
            {PARTS_DATA.map((p,i)=>(
              <tr key={i}>
                <td style={{color:"#60a5fa",fontWeight:700}}>{p.id}</td>
                <td style={{fontWeight:600}}>{p.name}</td>
                <td style={{color:p.qty===0?"#f87171":p.qty<=3?"#fbbf24":"#4ade80",fontWeight:700,fontSize:14}}>{p.qty}</td>
                <td><span className={`badge badge-${p.qty===0?"critical":p.qty<=3?"warning":"ok"}`}>{p.status}</span></td>
                <td style={{color:"#94a3b8"}}>₹{p.cost.toLocaleString()}</td>
                <td style={{color:"#64748b",fontSize:11}}>{p.for}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {PARTS_DATA.filter(p=>p.qty===0).length>0 && (
        <div style={{marginTop:12,padding:"12px 16px",background:"#1f0707",border:"1px solid #dc2626",borderRadius:8}}>
          <div style={{fontSize:13,fontWeight:700,color:"#f87171",marginBottom:6}}>🚨 Order Required</div>
          {PARTS_DATA.filter(p=>p.qty===0).map((p,i)=>(
            <div key={i} style={{fontSize:12,color:"#fca5a5"}}>• {p.name} ({p.id}) — Out of stock, used for {p.for}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Reports Page ───────────────────────────────────────────────────────────
function ReportsPage() {
  return (
    <div>
      <div className="page-title">Maintenance Reports</div>
      <div className="page-sub">AI-generated reports for all machines</div>
      {MACHINES_DATA.filter(m=>m.status!=="OK").map((m,i)=>(
        <div key={i} className="sf-card" style={{marginBottom:12}}>
          <div className="sf-card-header">
            <span>{m.icon}</span>
            <span className="sf-card-title">{m.name} — Report</span>
            <span className={`badge badge-${m.status.toLowerCase()==="ok"?"ok":m.status.toLowerCase()}`} style={{marginLeft:"auto"}}>{m.status}</span>
          </div>
          <div className="sf-grid-3" style={{marginBottom:10}}>
            <div style={{background:"#0d1117",borderRadius:6,padding:"8px 10px"}}>
              <div style={{fontSize:10,color:"#64748b"}}>Risk Score</div>
              <div style={{fontSize:18,fontWeight:700,color:m.risk>70?"#f87171":"#fbbf24"}}>{m.risk}%</div>
            </div>
            <div style={{background:"#0d1117",borderRadius:6,padding:"8px 10px"}}>
              <div style={{fontSize:10,color:"#64748b"}}>Time to Failure</div>
              <div style={{fontSize:18,fontWeight:700,color:"#fbbf24"}}>{m.ttf}h</div>
            </div>
            <div style={{background:"#0d1117",borderRadius:6,padding:"8px 10px"}}>
              <div style={{fontSize:10,color:"#64748b"}}>Predicted Failure</div>
              <div style={{fontSize:13,fontWeight:700,color:"#fb923c"}}>{m.failure}</div>
            </div>
          </div>
          <div style={{fontSize:11,color:"#94a3b8",lineHeight:1.8}}>
            <strong style={{color:"#60a5fa"}}>Sensor Analysis:</strong> Temperature {m.temp}°C {m.temp>70?"(ABOVE THRESHOLD)":"(normal)"} · Vibration {m.vib}mm/s {m.vib>5?"(ABOVE THRESHOLD)":"(normal)"} · Current {m.current}A<br/>
            <strong style={{color:"#60a5fa"}}>Recommendation:</strong> {m.risk>70?"Immediate shutdown and repair required.":"Schedule preventive maintenance within 48 hours."}<br/>
            <strong style={{color:"#60a5fa"}}>Cost Impact:</strong> Repair now ₹45,000 · Potential loss if ignored ₹2,40,000 · ROI 5.3x
          </div>
        </div>
      ))}
    </div>
  );
}

// ── AI Agent Chat Page ─────────────────────────────────────────────────────
function AIAgentPage({ messages, actionLog, loading, sendMessage, input, setInput }) {
  const chatEndRef = useRef(null);
  useEffect(() => { chatEndRef.current?.scrollIntoView({behavior:"smooth"}); }, [messages, loading]);

  const renderMarkdown = (text) => text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/## (.*)/g, "<h2>$1</h2>")
    .replace(/### (.*)/g, "<h3>$1</h3>")
    .replace(/\n- /g, "<br/>• ")
    .replace(/\n/g, "<br/>");

  const quickActions = [
    "Analyze Motor M101 status",
    "Check all machines",
    "Run full maintenance workflow for M101",
    "Show spare parts inventory",
    "What is the pump P22 status?",
    "Generate today's maintenance report",
  ];

  return (
    <div>
      <div className="page-title">AI Agent — Multi-Step Reasoning</div>
      <div className="page-sub">Claude AI with 8 MCP tools connected to factory IoT</div>
      <div className="sf-grid-2" style={{gridTemplateColumns:"2fr 1fr"}}>
        <div className="sf-card" style={{padding:0,overflow:"hidden"}}>
          <div style={{padding:"10px 14px",borderBottom:"1px solid #1e2d4a",display:"flex",alignItems:"center",gap:8}}>
            <span>🤖</span>
            <span className="sf-card-title">AI Agent Chat</span>
            <span style={{marginLeft:"auto",fontSize:10,color:"#4ade80"}}>● Connected to backend</span>
          </div>
          <div className="sf-quick-actions">
            {quickActions.map((qa,i)=>(
              <button key={i} className="sf-qa-btn" onClick={()=>sendMessage(qa)}>{qa}</button>
            ))}
          </div>
          <div className="sf-chat-messages">
            {messages.map((msg,i)=>(
              <div key={i} className="sf-msg">
                {msg.role==="user" ? (
                  <div className="sf-msg-user"><div className="sf-bubble">{msg.text}</div></div>
                ) : (
                  <div className="sf-msg-agent">
                    <div className="sf-avatar">🤖</div>
                    <div className="sf-bubble" dangerouslySetInnerHTML={{__html:renderMarkdown(msg.text)}}/>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="sf-msg-agent">
                <div className="sf-avatar">🤖</div>
                <div className="sf-typing"><span/><span/><span/></div>
              </div>
            )}
            <div ref={chatEndRef}/>
          </div>
          <div className="sf-chat-input">
            <input className="sf-input" placeholder="Ask the AI agent... e.g. 'Analyze Motor M101'" value={input}
              onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendMessage()} disabled={loading}/>
            <button className="sf-send-btn" onClick={()=>sendMessage()} disabled={loading||!input.trim()}>
              {loading?"...":"Send ▶"}
            </button>
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div className="sf-card">
            <div className="sf-card-header"><span style={{color:"#4ade80"}}>⚡</span><span className="sf-card-title">Tool Calls Log</span></div>
            <div style={{maxHeight:300,overflowY:"auto"}}>
              {actionLog.length===0 && <div style={{fontSize:11,color:"#475569",padding:"8px 0"}}>No tool calls yet — send a message to start</div>}
              {actionLog.map((a,i)=>(
                <div key={i} className="sf-action-item">
                  <div className="sf-action-dot"/>
                  <div style={{flex:1}}>
                    <div style={{fontSize:11,color:"#60a5fa",fontWeight:600}}>{a.tool}</div>
                    <div style={{fontSize:10,color:"#475569"}}>{JSON.stringify(a.args).slice(0,60)}</div>
                  </div>
                  <div style={{fontSize:10,color:"#475569"}}>{new Date(a.timestamp).toLocaleTimeString()}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="sf-card">
            <div className="sf-card-header"><span>🔌</span><span className="sf-card-title">MCP Tools</span></div>
            {["get_sensor_data","assess_failure_probability","trigger_safe_mode","create_maintenance_ticket","assign_technician","check_spare_parts","send_alert","generate_maintenance_report"].map((t,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"4px 0",borderBottom:"1px solid #1e2d4a",fontSize:11}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:"#4ade80"}}/>
                <span style={{color:"#94a3b8",fontFamily:"monospace"}}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function SmartFactoryApp() {
  const [activeNav, setActiveNav]   = useState("overview");
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [messages, setMessages]     = useState([{role:"agent",text:"👋 Hello! I'm **SmartFactory Guardian AI**.\n\nI'm monitoring 250 machines. **Motor M101** is CRITICAL with 87% failure probability.\n\nAsk me anything — I'll use real MCP tools to analyze your machines!"}]);
  const [input, setInput]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [actionLog, setActionLog]   = useState([]);
  const [sensorTick, setSensorTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setSensorTick(t => t + 1), 3000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;
    const userMsg = text.trim();
    setInput("");
    setMessages(prev => [...prev, {role:"user", text:userMsg}]);
    setLoading(true);
    try {
      const history = messages.map(m => ({role: m.role, text: m.text}));
      const response = await fetch("http://localhost:3001/api/agent", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({message: userMsg, history})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail?.[0]?.msg || data.detail || "Server error");
      const agentText = data?.response || JSON.stringify(data);
      if (data.action_log?.length) setActionLog(prev => [...prev, ...data.action_log].slice(-50));
      setMessages(prev => [...prev, {role:"agent", text:agentText}]);
    } catch (err) {
      setMessages(prev => [...prev, {role:"agent", text:`Error: ${err.message}\n\nMake sure backend is running:\n**python backend.py**`}]);
    }
    setLoading(false);
  };

  const navigate = (page) => {
    setActiveNav(page);
    setSelectedMachine(null);
  };

  const navItems = [
    {icon:"📊", label:"Overview",       key:"overview"},
    {icon:"⚙️", label:"Machines",       key:"machines"},
    {icon:"📡", label:"Live Monitoring",key:"live"},
    {icon:"🤖", label:"AI Analysis",    key:"ai"},
    {icon:"🔔", label:"Alerts",         key:"alerts",     badge: ALERTS_DATA.filter(a=>!a.ack).length},
    {icon:"📋", label:"Work Orders",    key:"workorders", badge: TICKETS_DATA.filter(t=>t.status==="OPEN").length},
    {icon:"👷", label:"Technicians",    key:"tech"},
    {icon:"📦", label:"Inventory",      key:"inventory",  badge: PARTS_DATA.filter(p=>p.qty===0).length},
    {icon:"📄", label:"Reports",        key:"reports"},
    {icon:"⚙️", label:"Settings",       key:"settings"},
  ];

  const renderPage = () => {
    if (activeNav==="machines" && selectedMachine) return <MachineDetailPage machine={selectedMachine} onBack={()=>setSelectedMachine(null)}/>;
    switch(activeNav) {
      case "overview":   return <OverviewPage onNavigate={navigate} sensorTick={sensorTick}/>;
      case "machines":   return <MachinesPage onSelectMachine={(m)=>{setSelectedMachine(m); setActiveNav("machines");}}/>;
      case "live":       return <OverviewPage onNavigate={navigate} sensorTick={sensorTick}/>;
      case "ai":         return <AIAgentPage messages={messages} setMessages={setMessages} actionLog={actionLog} loading={loading} sendMessage={sendMessage} input={input} setInput={setInput}/>;
      case "alerts":     return <AlertsPage/>;
      case "workorders": return <WorkOrdersPage/>;
      case "tech":       return <TechniciansPage/>;
      case "inventory":  return <InventoryPage/>;
      case "reports":    return <ReportsPage/>;
      default:           return <OverviewPage onNavigate={navigate} sensorTick={sensorTick}/>;
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="sf-app">
        {/* Header */}
        <div className="sf-header">
          <div className="sf-logo">
            <div className="sf-logo-icon">⚙️</div>
            <div className="sf-logo-text">
              <h1>SmartFactory Guardian AI</h1>
              <p>AI Predictive Maintenance Command Center</p>
            </div>
          </div>
          <div className="sf-alert-banner">
            <div className="dot"/>
            <span>⚠️ CRITICAL — Motor M101 at 87% failure risk</span>
            <button style={{background:"#991b1b",color:"#fca5a5",border:"none",borderRadius:"4px",padding:"2px 8px",fontSize:"11px",cursor:"pointer"}} onClick={()=>navigate("machines")}>
              View
            </button>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div className="sf-live-badge">● Live</div>
            <div style={{fontSize:"12px",color:"#94a3b8"}}>
              <div style={{fontWeight:700,color:"#fff"}}>{new Date().toLocaleTimeString()}</div>
              <div style={{fontSize:"10px"}}>{new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</div>
            </div>
          </div>
        </div>

        <div className="sf-body">
          {/* Sidebar */}
          <div className="sf-sidebar">
            {navItems.map(item=>(
              <div key={item.key} className={`sf-nav-item ${activeNav===item.key?"active":""}`} onClick={()=>navigate(item.key)}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge > 0 && <span className="sf-nav-badge">{item.badge}</span>}
              </div>
            ))}
            <div style={{marginTop:"auto",padding:"10px 16px",borderTop:"1px solid #1e2d4a"}}>
              <div style={{fontSize:"10px",color:"#475569",marginBottom:6}}>Version 1.0.0</div>
              <div style={{display:"flex",gap:4}}>
                {["IoT","AI","MCP","DB"].map(s=>(
                  <div key={s} style={{background:"#14532d",color:"#4ade80",borderRadius:3,padding:"1px 5px",fontSize:9,fontWeight:700}}>{s} ✓</div>
                ))}
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="sf-main">{renderPage()}</div>
        </div>
      </div>
    </>
  );
}