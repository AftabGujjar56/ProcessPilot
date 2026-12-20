import { useEffect, useMemo, useState } from "react";
import {
  Activity, Cpu, HardDrive, MemoryStick, List, GitBranch, Gauge, ShieldAlert,
  LayoutDashboard, RefreshCw, Search, Play, Server, ChevronRight, CircleHelp
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar
} from "recharts";
import { apiGet, apiPost, API_BASE } from "./api";
import "./App.css";

const nav = [
  ["Overview", LayoutDashboard], ["Processes", List], ["CPU Scheduling", Cpu],
  ["Memory Management", MemoryStick], ["Deadlock Management", ShieldAlert]
];

function App() {
  const [page, setPage] = useState("Overview");
  const [health, setHealth] = useState(null);
  const [processes, setProcesses] = useState([]);
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  async function refresh() {
    setError("");
    try {
      const [h, p] = await Promise.all([
        apiGet("/api/system/health"),
        apiGet("/api/processes")
      ]);
      setHealth(h);
      setProcesses(Array.isArray(p) ? p : p.processes || []);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message + " — check API address and FastAPI CORS settings.");
    } finally { setLoading(false); }
  }

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (page === "Processes") apiGet("/api/process-tree").then(setTree).catch(() => setTree([]));
  }, [page]);

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Activity size={20}/></div><div><b>ProcessPilot</b><small>LINUX SYSTEM CONSOLE</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(([label, Icon]) => <button key={label} className={page === label ? "nav-item active" : "nav-item"} onClick={() => setPage(label)}><Icon size={17}/><span>{label}</span>{page === label && <ChevronRight size={15} className="nav-chevron"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="connection"><span className="live-dot"/><div><b>API connection</b><small>{API_BASE}</small></div></div><small className="version">ProcessPilot · v1.0</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">LINUX / RESOURCE MANAGEMENT</div><h1>{page}</h1></div><div className="top-actions"><span className="server-tag"><span className="live-dot"/> EC2 INSTANCE</span><button className="icon-button" onClick={refresh} title="Refresh data"><RefreshCw size={16}/></button></div></header>
      {error && <div className="error-banner"><ShieldAlert size={17}/><span>{error}</span></div>}
      {loading ? <div className="empty-state">Connecting to ProcessPilot API…</div> :
        page === "Overview" ? <Overview health={health} processes={processes} onNavigate={setPage}/> :
        page === "Processes" ? <Processes processes={processes} tree={tree}/> :
        page === "CPU Scheduling" ? <Scheduling/> :
        page === "Memory Management" ? <Memory/> : <Deadlock/>}
      <footer className="footer"><span>ProcessPilot · Operating Systems Project</span><span>{lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString()}` : "Waiting for telemetry"}</span></footer>
    </main>
  </div>;
}

function Metric({ label, value, unit, icon: Icon, sub, tone = "" }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={17}/></span></div><div className="metric-value">{value ?? "—"}<small>{unit}</small></div><div className={`metric-sub ${tone}`}>{sub}</div></div>;
}
function GaugeBar({ label, value }) {
  const n = Number(value || 0);
  return <div className="gauge-row"><div className="gauge-head"><span>{label}</span><b>{n.toFixed(1)}%</b></div><div className="track"><div className={`fill ${n >= 90 ? "critical" : n >= 75 ? "warning" : ""}`} style={{width:`${Math.min(n,100)}%`}}/></div></div>;
}
function Overview({ health, processes, onNavigate }) {
  const [history, setHistory] = useState([]);
  useEffect(() => {
    if (!health) return;
    setHistory(old => [...old, {time:new Date().toLocaleTimeString(), cpu:health.cpu?.usage_percent || 0, memory:health.memory?.usage_percent || 0}].slice(-18));
  }, [health?.timestamp]);
  const status = health?.system_status || "Unknown";
  return <div className="content">
    <div className="section-heading"><div><h2>System overview</h2><p>Live telemetry collected from the Linux host.</p></div><span className={`status-pill ${status.toLowerCase()}`}><i/>{status}</span></div>
    <div className="metrics-grid">
      <Metric label="CPU UTILIZATION" value={health?.cpu?.usage_percent?.toFixed(1)} unit="%" icon={Cpu} sub="Current host usage"/>
      <Metric label="MEMORY USED" value={health?.memory?.used_gb?.toFixed(2)} unit="GB" icon={MemoryStick} sub={`${health?.memory?.usage_percent ?? 0}% of total`}/>
      <Metric label="DISK USED" value={health?.disk?.used_gb?.toFixed(2)} unit="GB" icon={HardDrive} sub={`${health?.disk?.usage_percent ?? 0}% of root filesystem`}/>
      <Metric label="PROCESSES" value={health?.process_count ?? processes.length} unit="" icon={GitBranch} sub="Processes visible to backend"/>
    </div>
    <div className="two-col">
      <section className="panel"><div className="panel-head"><div><h3>Resource utilization</h3><p>Current CPU, memory and disk load</p></div><Gauge size={18}/></div>
        <GaugeBar label="CPU" value={health?.cpu?.usage_percent}/><GaugeBar label="Memory" value={health?.memory?.usage_percent}/><GaugeBar label="Disk" value={health?.disk?.usage_percent}/>
        <div className="resource-foot"><span>RAM available <b>{health?.memory?.available_gb ?? "—"} GB</b></span><span>Disk free <b>{health?.disk?.free_gb ?? "—"} GB</b></span></div>
      </section>
      <section className="panel"><div className="panel-head"><div><h3>Utilization trend</h3><p>Samples collected while this page is open</p></div><Activity size={18}/></div>
        <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={history}><CartesianGrid strokeDasharray="3 3" stroke="#253143"/><XAxis dataKey="time" tick={{fill:"#7f8da3",fontSize:10}} hide/><YAxis domain={[0,100]} tick={{fill:"#7f8da3",fontSize:10}}/><Tooltip contentStyle={{background:"#101a29",border:"1px solid #2b394d",borderRadius:8}}/><Area type="monotone" dataKey="cpu" name="CPU %" stroke="#65a8ff" fill="#65a8ff" fillOpacity={0.12}/><Area type="monotone" dataKey="memory" name="Memory %" stroke="#46c7a1" fill="#46c7a1" fillOpacity={0.08}/></AreaChart></ResponsiveContainer></div>
      </section>
    </div>
    <section className="panel"><div className="panel-head"><div><h3>Top processes by memory</h3><p>Largest resident memory consumers</p></div><button className="text-button" onClick={()=>onNavigate("Processes")}>View all processes <ChevronRight size={14}/></button></div><ProcessTable rows={[...processes].sort((a,b)=>(b.memory_mb||0)-(a.memory_mb||0)).slice(0,6)}/></section>
  </div>;
}
function ProcessTable({rows}) {
  return <div className="table-wrap"><table><thead><tr><th>PID</th><th>PROCESS</th><th>USER</th><th>STATE</th><th>CPU</th><th>MEMORY</th><th>THREADS</th></tr></thead><tbody>{rows.map((p,i)=><tr key={p.pid ?? i}><td className="mono">{p.pid}</td><td className="process-name">{p.name}</td><td>{p.username || "—"}</td><td><span className="state">{p.status || "—"}</span></td><td>{Number(p.cpu_percent||0).toFixed(1)}%</td><td>{Number(p.memory_mb||0).toFixed(1)} MB</td><td>{p.thread_count ?? "—"}</td></tr>)}</tbody></table>{!rows.length&&<div className="table-empty">No process data available.</div>}</div>;
}
function Processes({processes,tree}) {
  const [query,setQuery]=useState("");
  const [view,setView]=useState("table");
  const filtered=useMemo(()=>processes.filter(p=>`${p.pid} ${p.name} ${p.username}`.toLowerCase().includes(query.toLowerCase())),[processes,query]);
  return <div className="content"><div className="section-heading"><div><h2>Process monitor</h2><p>Live process information reported by psutil.</p></div><div className="toggle"><button className={view==="table"?"selected":""} onClick={()=>setView("table")}>Table</button><button className={view==="tree"?"selected":""} onClick={()=>setView("tree")}>Hierarchy</button></div></div>
    {view==="table"?<section className="panel"><div className="toolbar"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search PID, process or user…"/></div><span className="muted">{filtered.length} processes</span></div><ProcessTable rows={filtered}/></section>:<section className="panel"><div className="panel-head"><div><h3>Process hierarchy</h3><p>Parent-child relationships returned by /api/process-tree</p></div></div><TreeView nodes={tree}/></section>}
  </div>;
}
function TreeView({nodes,depth=0}) {
  if(!Array.isArray(nodes))return null;
  return <div className="tree-list">{nodes.map(n=><div key={n.pid}><div className="tree-node" style={{marginLeft:depth*19}}><span className="tree-line"/><b>{n.name}</b><span className="muted">PID {n.pid}</span><span className="state">{n.status}</span></div><TreeView nodes={n.children||[]} depth={depth+1}/></div>)}</div>;
}
function Scheduling() {
  const [algorithm,setAlgorithm]=useState("fcfs");
  const [rows,setRows]=useState([{pid:"P1",arrival_time:0,burst_time:5},{pid:"P2",arrival_time:1,burst_time:3},{pid:"P3",arrival_time:2,burst_time:1}]);
  const [quantum,setQuantum]=useState(2);
  const [result,setResult]=useState(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  function change(i,k,v){setRows(old=>old.map((r,j)=>i===j?{...r,[k]:k==="pid"?v:Number(v)}:r));}
  async function run(){setBusy(true);setError("");setResult(null);try{const path=algorithm==="rr"?"/api/scheduler/round-robin":`/api/scheduler/${algorithm}`;const body=algorithm==="rr"?{processes:rows,time_quantum:Number(quantum)}:rows;setResult(await apiPost(path,body));}catch(e){setError(e.message);}finally{setBusy(false);}}
  const gantt=result?.gantt_chart||[];
  const maxTime=Math.max(1,...gantt.map(x=>Number(x.end)||0));
  return <div className="content"><div className="section-heading"><div><h2>CPU scheduling simulator</h2><p>Compare non-preemptive scheduling and time-sliced execution.</p></div></div>
    <div className="sim-layout"><section className="panel"><div className="panel-head"><div><h3>Simulation input</h3><p>Define process arrival and CPU burst times.</p></div></div>
      <div className="algorithm-tabs">{[["fcfs","FCFS"],["sjf","SJF"],["rr","Round Robin"]].map(([v,l])=><button key={v} className={algorithm===v?"selected":""} onClick={()=>{setAlgorithm(v);setResult(null);}}>{l}</button>)}</div>
      <div className="input-table"><div className="input-head"><span>PROCESS</span><span>ARRIVAL</span><span>BURST</span><span/></div>{rows.map((r,i)=><div className="input-row" key={i}><input value={r.pid} onChange={e=>change(i,"pid",e.target.value)}/><input type="number" min="0" value={r.arrival_time} onChange={e=>change(i,"arrival_time",e.target.value)}/><input type="number" min="1" value={r.burst_time} onChange={e=>change(i,"burst_time",e.target.value)}/><button className="remove" onClick={()=>setRows(old=>old.filter((_,j)=>j!==i))}>×</button></div>)}</div>
      <button className="secondary-button" onClick={()=>setRows(old=>[...old,{pid:`P${old.length+1}`,arrival_time:0,burst_time:4}])}>+ Add process</button>
      {algorithm==="rr"&&<label className="field-label">TIME QUANTUM<input type="number" min="1" value={quantum} onChange={e=>setQuantum(e.target.value)}/></label>}
      <button className="primary-button" disabled={busy||!rows.length} onClick={run}><Play size={15}/>{busy?"Running…":"Run simulation"}</button>
      {error&&<div className="inline-error">{error}</div>}
    </section>
    <section className="panel result-panel"><div className="panel-head"><div><h3>Execution result</h3><p>Timeline and calculated process metrics.</p></div></div>
      {!result?<div className="placeholder"><Cpu size={28}/><b>No simulation yet</b><span>Choose an algorithm and run the simulation.</span></div>:<>
        <div className="result-metrics"><div><small>AVG. WAITING</small><b>{Number(result.average_waiting_time||0).toFixed(2)}</b></div><div><small>AVG. TURNAROUND</small><b>{Number(result.average_turnaround_time||0).toFixed(2)}</b></div></div>
        <div className="gantt-wrap"><b className="subheading">Gantt chart</b><div className="gantt">{gantt.map((g,i)=><div className="gantt-item" key={i} style={{flexGrow:Math.max(.2,Number(g.end)-Number(g.start)),flexBasis:0}}><b>{g.pid}</b><small>{g.start}–{g.end}</small></div>)}</div><div className="gantt-end"><span>0</span><span>{maxTime}</span></div></div>
        <ProcessResults rows={result.results||[]}/>
      </>}
    </section></div>
  </div>;
}
function ProcessResults({rows}) {return <div className="table-wrap compact"><table><thead><tr><th>PID</th><th>START</th><th>COMPLETE</th><th>WAIT</th><th>TURNAROUND</th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}><td>{r.pid}</td><td>{r.start_time}</td><td>{r.completion_time}</td><td>{r.waiting_time}</td><td>{r.turnaround_time}</td></tr>)}</tbody></table></div>}
function Memory() {
  const [algo,setAlgo]=useState("fifo");const [ref,setRef]=useState("1, 2, 3, 1, 4, 2");const [frames,setFrames]=useState(3);const [result,setResult]=useState(null);const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  async function run(){setBusy(true);setError("");try{const reference_string=ref.split(",").map(x=>Number(x.trim()));if(reference_string.some(x=>!Number.isInteger(x)||x<0))throw Error("Enter comma-separated non-negative page numbers.");setResult(await apiPost(`/api/memory/${algo}`,{reference_string,frame_count:Number(frames)}));}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <div className="content"><div className="section-heading"><div><h2>Memory management</h2><p>Simulate page replacement when physical frames are full.</p></div></div>
    <div className="sim-layout"><section className="panel"><div className="panel-head"><div><h3>Simulation input</h3><p>Set the page reference string and frame count.</p></div></div><div className="algorithm-tabs"><button className={algo==="fifo"?"selected":""} onClick={()=>setAlgo("fifo")}>FIFO</button><button className={algo==="lru"?"selected":""} onClick={()=>setAlgo("lru")}>LRU</button></div>
      <label className="field-label">PAGE REFERENCE STRING<input value={ref} onChange={e=>setRef(e.target.value)} placeholder="1, 2, 3, 1, 4, 2"/></label><label className="field-label">NUMBER OF FRAMES<input type="number" min="1" value={frames} onChange={e=>setFrames(e.target.value)}/></label><button className="primary-button" disabled={busy} onClick={run}><Play size={15}/>{busy?"Running…":"Run simulation"}</button>{error&&<div className="inline-error">{error}</div>}
    </section><section className="panel"><div className="panel-head"><div><h3>Page replacement result</h3><p>Frame state after each requested page.</p></div></div>
      {!result?<div className="placeholder"><MemoryStick size={28}/><b>No simulation yet</b><span>Run FIFO or LRU to see page faults and hits.</span></div>:<>
        <div className="result-metrics"><div><small>PAGE FAULTS</small><b>{result.page_faults}</b></div><div><small>PAGE HITS</small><b>{result.page_hits}</b></div><div><small>HIT RATIO</small><b>{((result.page_hits/(result.page_hits+result.page_faults||1))*100).toFixed(1)}%</b></div></div>
        <div className="frame-history">{(result.history||[]).map((step,i)=><div className="frame-step" key={i}><small>PAGE {step.requested_page}</small><div className="frame-cells">{step.frames.map((f,j)=><span key={j}>{f}</span>)}</div><span className={step.result==="Hit"?"hit":"fault"}>{step.result}</span></div>)}</div>
      </>}
    </section></div>
  </div>;
}
function Deadlock() {
  const [mode,setMode]=useState("bankers");const [available,setAvailable]=useState("3, 3, 2");const [allocation,setAllocation]=useState("0,1,0; 2,0,0; 3,0,2; 2,1,1; 0,0,2");const [maximum,setMaximum]=useState("7,5,3; 3,2,2; 9,0,2; 2,2,2; 4,3,3");const [request,setRequest]=useState("0,0,0; 0,0,0; 0,0,0; 0,0,0; 0,0,0");const [result,setResult]=useState(null);const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  const parseVector=s=>s.split(",").map(x=>Number(x.trim()));const parseMatrix=s=>s.split(";").map(row=>parseVector(row.trim()));
  async function run(){setBusy(true);setError("");try{const a=parseVector(available),alloc=parseMatrix(allocation);const body=mode==="bankers"?{available:a,allocation:alloc,maximum:parseMatrix(maximum)}:{available:a,allocation:alloc,request:parseMatrix(request)};setResult(await apiPost(mode==="bankers"?"/api/deadlock/bankers":"/api/deadlock/detection",body));}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <div className="content"><div className="section-heading"><div><h2>Deadlock management</h2><p>Evaluate resource allocation safety and outstanding requests.</p></div></div>
    <div className="sim-layout"><section className="panel"><div className="panel-head"><div><h3>Resource allocation input</h3><p>Comma-separated vectors; semicolon-separated matrix rows.</p></div></div><div className="algorithm-tabs"><button className={mode==="bankers"?"selected":""} onClick={()=>{setMode("bankers");setResult(null)}}>Banker's Algorithm</button><button className={mode==="detection"?"selected":""} onClick={()=>{setMode("detection");setResult(null)}}>Detection</button></div>
      <label className="field-label">AVAILABLE RESOURCES<input value={available} onChange={e=>setAvailable(e.target.value)}/></label><label className="field-label">ALLOCATION MATRIX<textarea rows="4" value={allocation} onChange={e=>setAllocation(e.target.value)}/></label>
      {mode==="bankers"?<label className="field-label">MAXIMUM MATRIX<textarea rows="4" value={maximum} onChange={e=>setMaximum(e.target.value)}/></label>:<label className="field-label">REQUEST MATRIX<textarea rows="4" value={request} onChange={e=>setRequest(e.target.value)}/></label>}
      <button className="primary-button" disabled={busy} onClick={run}><Play size={15}/>{busy?"Analyzing…":"Analyze resources"}</button>{error&&<div className="inline-error">{error}</div>}
    </section><section className="panel"><div className="panel-head"><div><h3>Analysis result</h3><p>Safety status and execution sequence.</p></div></div>
      {!result?<div className="placeholder"><ShieldAlert size={28}/><b>No analysis yet</b><span>Submit resource matrices to analyze the state.</span></div>:<>
        <div className={`analysis-status ${result.safe===true||result.deadlock_detected===false?"safe":"unsafe"}`}><b>{result.safe===true?"SAFE STATE":result.safe===false?"UNSAFE STATE":result.deadlock_detected?"DEADLOCK DETECTED":"NO DEADLOCK DETECTED"}</b><span>{result.algorithm}</span></div>
        {result.safe_sequence&&<div className="sequence"><small>SAFE SEQUENCE</small><b>{result.safe_sequence.join("  →  ")}</b></div>}
        {result.completed_order&&<div className="sequence"><small>COMPLETED ORDER</small><b>{result.completed_order.join("  →  ")}</b></div>}
        {result.deadlocked_processes&&<div className="sequence"><small>DEADLOCKED PROCESSES</small><b>{result.deadlocked_processes.join(", ")||"None"}</b></div>}
        {result.need&&<div className="sequence"><small>NEED MATRIX</small><pre>{JSON.stringify(result.need,null,2)}</pre></div>}
        <div className="sequence"><small>FULL RESPONSE</small><pre>{JSON.stringify(result,null,2)}</pre></div>
      </>}
    </section></div>
  </div>;
}

export default App;
