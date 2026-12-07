"use client";

import { useMemo, useRef, useState } from "react";
import { MousePointer2, Cable, Square, Zap, CircleDot, Gauge, Trash2, Play, Pause, StepForward, RotateCcw } from "lucide-react";

type Props = { title: string; presetId: string };
type Tool = "Select" | "Draw Wire" | "Resistor" | "DC Voltage Source" | "Capacitor" | "Ground" | "Probe";
const tools: { name: Tool; icon: typeof MousePointer2 }[] = [
  { name: "Select", icon: MousePointer2 }, { name: "Draw Wire", icon: Cable }, { name: "Resistor", icon: Square },
  { name: "DC Voltage Source", icon: Zap }, { name: "Capacitor", icon: CircleDot }, { name: "Ground", icon: Gauge }, { name: "Probe", icon: MousePointer2 },
];
const inputClass = "w-full rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-2 text-sm font-mono text-white outline-none focus:border-cyan-500";
type Point = { x: number; y: number };
type Wire = { from: Point; to: Point };
const snap = (value: number) => Math.round(value / 40) * 40;
const parseNumberInput = (raw: string) => {
  const normalized = raw.replace(/^(-?)0+(?=\d)/, "$1");
  return normalized === "" || normalized === "-" ? 0 : Number(normalized);
};

function PlacedSymbol({ item, index }: { item: { tool: Tool; x: number; y: number }; index: number }) {
  const stroke = "#a5f3fc";
  const label = item.tool === "Resistor" ? `R${index}` : item.tool === "Capacitor" ? `C${index}` : item.tool === "Ground" ? "GND" : item.tool === "DC Voltage Source" ? "+V" : "";
  return <g transform={`translate(${item.x} ${item.y})`} stroke={stroke} strokeWidth="4" fill="#0B1120" strokeLinejoin="round" strokeLinecap="round">
    {item.tool === "Resistor" && <><path d="M-60 0h15l10-18 20 36 20-36 20 36 10-18h15" fill="none"/><text x="-10" y="-30" stroke="none" fill="#e2e8f0" fontSize="18">{label}</text></>}
    {item.tool === "DC Voltage Source" && <><path d="M-60 0h35m50 0h35" fill="none"/><circle r="25"/><path d="M0-12v12m-6-6h12M0 4v10" fill="none"/><text x="-10" y="-35" stroke="none" fill="#e2e8f0" fontSize="18">{label}</text></>}
    {item.tool === "Capacitor" && <><path d="M-60 0h48m24 0h48M-12-22v44M12-22v44" fill="none"/><text x="-10" y="-32" stroke="none" fill="#e2e8f0" fontSize="18">{label}</text></>}
    {item.tool === "Ground" && <><path d="M0-25v25m-26 0h52m-18 10h36m-25 10h14" fill="none"/><text x="12" y="-18" stroke="none" fill="#e2e8f0" fontSize="18">{label}</text></>}
  </g>;
}

function ResistorV({ x, y, label }: { x: number; y: number; label: string }) {
  return <g><path d={`M${x} ${y - 100}v40l-18 15 36 20-36 20 36 20-36 20 18 15v50`} fill="none"/><text x={x + 26} y={y - 18} fill="#e2e8f0" stroke="none" fontSize="20" fontFamily="ui-monospace,monospace">{label}</text></g>;
}

function ResistorH({ x, y, label }: { x: number; y: number; label: string }) {
  return <g><path d={`M${x - 100} ${y}h40l20-20 20 40 20-40 20 40 20-40 20 20h40`} fill="none"/><text x={x - 18} y={y - 32} fill="#e2e8f0" stroke="none" fontSize="20" fontFamily="ui-monospace,monospace">{label}</text></g>;
}

function Source({ x, y }: { x: number; y: number }) {
  return <g><circle cx={x} cy={y} r="38" fill="#111827" stroke="#fbbf24" strokeWidth="4"/><path d={`M${x} ${y - 18}v15m-8-8h16m-8 23v14`} fill="none" stroke="#fde68a" strokeWidth="4"/><text x={x - 70} y={y - 50} fill="#e2e8f0" stroke="none" fontSize="20" fontFamily="ui-monospace,monospace">+V</text></g>;
}

function GroundSymbol({ x, y }: { x: number; y: number }) {
  return <g stroke="#cbd5e1" strokeWidth="4"><path d={`M${x} ${y}v20m-28 0h56m-20 12h40m-28 12h16`}/><text x={x + 42} y={y + 24} fill="#e2e8f0" fontSize="18" fontFamily="ui-monospace,monospace" stroke="none">GND</text></g>;
}

function PresetSchematic({ presetId, started, voltage, r1, r2 }: { presetId: string; started: boolean; voltage: number; r1: number; r2: number }) {
  const common = { fill: "none", stroke: "#38bdf8", strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const labelStyle = { fill: "#e2e8f0", fontFamily: "ui-monospace,monospace", fontSize: 20 };
  if (presetId === "ohms-law") return <g {...common}>
    <path d="M180 90H820M180 510H820M180 90V252M180 328V510M380 90V210M380 410V510M680 90V210M680 410V510"/><Source x={180} y={290}/>
    <ResistorV x={380} y={310} label="R1"/><ResistorV x={680} y={310} label="R2"/><GroundSymbol x={500} y={510}/>
    {started && <g><rect x="320" y="420" width="120" height="38" rx="10" fill="#0f172a" stroke="#334155"/><text x="336" y="446" style={labelStyle}>{(voltage / r1 * 1000).toPrecision(3)} mA</text><rect x="620" y="420" width="120" height="38" rx="10" fill="#0f172a" stroke="#334155"/><text x="636" y="446" style={labelStyle}>{(voltage / r2 * 1000).toPrecision(3)} mA</text></g>}
  </g>;
  if (presetId === "voltage-divider") return <g {...common}>
    <path d="M180 100H600M600 500H180V328M180 252V100M600 300H780"/><Source x={180} y={290}/><ResistorV x={600} y={200} label="R1"/><ResistorV x={600} y={400} label="R2"/><circle cx="600" cy="300" r="7" fill="#fbbf24"/><text x="630" y="288" style={labelStyle}>Vout</text><GroundSymbol x={500} y={500}/>
  </g>;
  if (presetId === "capacitor") return <g {...common}>
    <path d="M180 100H330M530 100H780V260M780 300V500H180V328M180 252V100"/><Source x={180} y={290}/><ResistorH x={430} y={100} label="R1"/><path d="M750 260H810M750 300H810" stroke="#fbbf24"/><text x="820" y="290" style={labelStyle}>C1</text><GroundSymbol x={500} y={500}/>
  </g>;
  if (presetId === "wheatstone") return <g {...common}>
    <path d="M180 100H820M180 500H820M180 100V252M180 328V500M360 100V100M640 100V100M360 300H400M600 300H640"/><Source x={180} y={290}/><ResistorV x={360} y={200} label="R1"/><ResistorV x={640} y={200} label="R2"/><ResistorV x={360} y={400} label="R3"/><ResistorV x={640} y={400} label="R4"/><ResistorH x={500} y={300} label="Rg"/><GroundSymbol x={820} y={500}/>
  </g>;
  return <g {...common}>
    <path d="M180 100H330M530 100H780V200M780 400V500H440M400 500H180V328M180 252V100M560 500V535"/><Source x={180} y={290}/><ResistorH x={430} y={100} label="R1"/><path d="M780 200c-50 20-50 40 0 60s50 40 0 60 50 40 0 60" fill="none" stroke="#a78bfa" strokeWidth="4"/><text x="820" y="300" style={labelStyle}>L1</text><path d="M400 480v40m40-40v40" stroke="#fbbf24" strokeWidth="4"/><text x="420" y="455" style={labelStyle}>C1</text><GroundSymbol x={560} y={535}/>
  </g>;
}

export default function CircuitSimulatorFrame({ title, presetId }: Props) {
  const [tool, setTool] = useState<Tool>("Select");
  const [voltage, setVoltage] = useState(0);
  const [r1, setR1] = useState(0);
  const [r2, setR2] = useState(0);
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [placed, setPlaced] = useState<{ tool: Tool; x: number; y: number }[]>([]);
  const [wires, setWires] = useState<Wire[]>([]);
  const [pendingWire, setPendingWire] = useState<Point | null>(null);
  const wireStartRef = useRef<Point | null>(null);
  const [freeDraw, setFreeDraw] = useState(false);
  const valid = voltage > 0 && r1 > 0 && r2 > 0;
  const readouts = useMemo(() => {
    if (!started || !valid) return null;
    const i1 = voltage / r1;
    const i2 = voltage / r2;
    return { i1, i2, total: i1 + i2, power: voltage * (i1 + i2) };
  }, [started, valid, voltage, r1, r2]);
  const fmt = (value: number, unit: string) => {
    if (unit === "A" && value > 0 && value < 1) return `${(value * 1000).toPrecision(3)} mA`;
    if (unit === "Ω" && value >= 1000) return `${(value / 1000).toPrecision(3)} kΩ`;
    return `${Number(value.toPrecision(4))} ${unit}`;
  };
  const reset = () => { setStarted(false); setStep(0); };

  return <section className="grid min-h-0 grid-cols-1 overflow-hidden rounded-xl border border-slate-800 bg-[#111827] lg:grid-cols-[52px_minmax(0,1fr)_235px]">
    <aside className="flex gap-1 overflow-x-auto border-b border-slate-800 bg-[#0B1120] p-1.5 lg:flex-col lg:border-b-0 lg:border-r">
      {tools.map(({ name, icon: Icon }) => <button key={name} type="button" title={name} aria-pressed={tool === name} onClick={() => setTool(name)} className={`flex h-10 min-w-10 items-center justify-center rounded-lg ${tool === name ? "bg-cyan-500/20 text-cyan-300" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}><Icon size={17}/></button>)}
      <button type="button" title="Clear Canvas" onClick={() => { setFreeDraw(true); setPlaced([]); setWires([]); setPendingWire(null); setStarted(false); setStep(0); }} className="flex h-10 min-w-10 items-center justify-center rounded-lg text-rose-300 hover:bg-rose-950/50"><Trash2 size={17}/></button>
    </aside>
    <div className="flex min-h-[420px] flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#111827] px-3 py-2">
        <span className="text-xs font-bold text-cyan-300">{title} · {freeDraw ? "Free Draw" : tool}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => { setFreeDraw(true); setPlaced([]); setWires([]); setPendingWire(null); setStarted(false); setStep(0); }} className={`rounded px-2 py-1 text-[10px] ${freeDraw ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"}`}>Free Draw</button>
          {[0.5, 1, 2].map((value) => <button key={value} type="button" onClick={() => setSpeed(value)} className={`rounded px-2 py-1 text-[10px] ${speed === value ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"}`}>{value}x</button>)}
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden bg-[#0B1120]" style={{ backgroundImage: "radial-gradient(#334155 1px, transparent 1px)", backgroundSize: "40px 40px" }}>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 600" preserveAspectRatio="none" role="img" aria-label={freeDraw ? "Free draw circuit canvas" : `${title} circuit schematic`}
          onPointerDown={event => {
            if (!freeDraw || tool !== "Draw Wire") return;
            const rect = event.currentTarget.getBoundingClientRect();
            wireStartRef.current = { x: snap((event.clientX - rect.left) * 1000 / rect.width), y: snap((event.clientY - rect.top) * 600 / rect.height) };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={event => {
            const start = wireStartRef.current;
            if (!start) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const end = { x: snap((event.clientX - rect.left) * 1000 / rect.width), y: snap((event.clientY - rect.top) * 600 / rect.height) };
            if (Math.hypot(end.x - start.x, end.y - start.y) >= 40) { setWires(current => [...current, { from: start, to: end }]); setPendingWire(null); }
            else if (pendingWire) { setWires(current => [...current, { from: pendingWire, to: end }]); setPendingWire(null); }
            else setPendingWire(end);
            wireStartRef.current = null;
          }}
          onClick={event => {
            if (!freeDraw || tool === "Select" || tool === "Draw Wire" || tool === "Probe") return;
            const rect = event.currentTarget.getBoundingClientRect();
            setPlaced(current => [...current, { tool, x: snap((event.clientX - rect.left) * 1000 / rect.width), y: snap((event.clientY - rect.top) * 600 / rect.height) }]);
          }}>
          {!freeDraw && <PresetSchematic presetId={presetId} started={started} voltage={voltage} r1={r1} r2={r2} />}
          {freeDraw && <g stroke="#38bdf8" strokeWidth="5" strokeLinecap="round">
            {wires.map((wire, index) => <g key={`wire-${index}`}><line x1={wire.from.x} y1={wire.from.y} x2={wire.to.x} y2={wire.to.y} /><circle cx={wire.from.x} cy={wire.from.y} r="7" fill="#0B1120"/><circle cx={wire.to.x} cy={wire.to.y} r="7" fill="#0B1120"/></g>)}
            {pendingWire && <circle cx={pendingWire.x} cy={pendingWire.y} r="9" fill="#34d399"/>}
          </g>}
          {freeDraw && placed.map((part, index) => <PlacedSymbol key={`part-${index}`} item={part} index={placed.slice(0, index + 1).filter(candidate => candidate.tool === part.tool).length} />)}
        </svg>
        {freeDraw && !placed.length && !wires.length && <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><div className="text-center"><p className="text-sm font-semibold text-slate-300">Blank circuit canvas</p><p className="mt-1 text-xs text-slate-500">Choose a tool and click the grid. Drag or click twice to draw a wire.</p></div></div>}
      </div>
      <div className="flex items-center justify-center gap-2 border-t border-slate-800 bg-[#111827] p-2"><button onClick={()=>setStarted(value=>!value)} disabled={!valid} className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">{started?<Pause size={14}/>:<Play size={14}/>} {started?"Pause":"Play"}</button><button onClick={()=>{setStarted(true);setStep(value=>value+1);}} disabled={!valid} className="rounded-lg bg-slate-800 p-2 text-slate-200 disabled:opacity-40" title="Step"><StepForward size={15}/></button><button onClick={reset} className="rounded-lg bg-slate-800 p-2 text-slate-200" title="Reset"><RotateCcw size={15}/></button><span className="text-[10px] text-slate-500">{started?`Running · step ${step}`:"Idle · configure values and press Play"}</span></div>
    </div>
    <aside className="space-y-3 border-t border-slate-800 bg-[#111827] p-3 lg:border-l lg:border-t-0"><h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Properties</h3>
      {[["Voltage (V)",voltage,setVoltage,"V"],["R1 (Ω)",r1,setR1,"Ω"],["R2 (Ω)",r2,setR2,"Ω"]].map(([label,value,setter,unit])=><label key={label as string} className="block text-[11px] text-slate-400">{label as string}<div className="mt-1 flex items-center gap-2"><input className={inputClass} type="number" min="0" step="any" value={value as number} onChange={event=>(setter as (value:number)=>void)(parseNumberInput(event.target.value))}/><span className="text-xs text-slate-500">{unit as string}</span></div>{(label!=="Voltage (V)"&&(value as number)<=0)&&<span className="mt-1 block text-[10px] text-rose-400">Resistance must be greater than 0</span>}</label>)}
      {voltage<=0&&<p className="text-[10px] text-rose-400">Voltage must be greater than 0</p>}
      <div className="border-t border-slate-800 pt-3"><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">Solved readouts</h3>{readouts?<div className="space-y-2 text-[11px]">{[["Branch 1",fmt(readouts.i1,"A")],["Branch 2",fmt(readouts.i2,"A")],["Total current",fmt(readouts.total,"A")],["Power",fmt(readouts.power,"W")]].map(([name,value])=><div key={name} className="flex justify-between text-slate-400"><span>{name}</span><span className="font-mono text-emerald-300">{value}</span></div>)}</div>:<p className="text-[11px] text-slate-500">Enter positive values and start the circuit to solve.</p>}</div>
    </aside>
  </section>;
}
