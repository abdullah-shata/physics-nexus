"use client";

import { useMemo, useState } from "react";
import { MousePointer2, Cable, Square, Zap, CircleDot, Gauge, Trash2, Play, Pause, StepForward, RotateCcw } from "lucide-react";

type Props = { title: string; presetId: string };
type Tool = "Select" | "Draw Wire" | "Resistor" | "DC Voltage Source" | "Capacitor" | "Ground" | "Probe";
const tools: { name: Tool; icon: typeof MousePointer2 }[] = [
  { name: "Select", icon: MousePointer2 }, { name: "Draw Wire", icon: Cable }, { name: "Resistor", icon: Square },
  { name: "DC Voltage Source", icon: Zap }, { name: "Capacitor", icon: CircleDot }, { name: "Ground", icon: Gauge }, { name: "Probe", icon: MousePointer2 },
];
const inputClass = "w-full rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-2 text-sm font-mono text-white outline-none focus:border-cyan-500";

export default function CircuitSimulatorFrame({ title, presetId }: Props) {
  const [tool, setTool] = useState<Tool>("Select");
  const [voltage, setVoltage] = useState(0);
  const [r1, setR1] = useState(0);
  const [r2, setR2] = useState(0);
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [placed, setPlaced] = useState<{ tool: Tool; x: number; y: number }[]>([]);
  const [freeDraw, setFreeDraw] = useState(false);
  const valid = voltage > 0 && r1 > 0 && (presetId !== "ohms-law" || r2 > 0);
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
      <button type="button" title="Clear Canvas" onClick={() => { setFreeDraw(true); setPlaced([]); setStarted(false); setStep(0); }} className="flex h-10 min-w-10 items-center justify-center rounded-lg text-rose-300 hover:bg-rose-950/50"><Trash2 size={17}/></button>
    </aside>
    <div className="flex min-h-[420px] flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#111827] px-3 py-2">
        <span className="text-xs font-bold text-cyan-300">{title} · {freeDraw ? "Free Draw" : tool}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => { setFreeDraw(true); setPlaced([]); setStarted(false); setStep(0); }} className={`rounded px-2 py-1 text-[10px] ${freeDraw ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"}`}>Free Draw</button>
          {[0.5, 1, 2].map((value) => <button key={value} type="button" onClick={() => setSpeed(value)} className={`rounded px-2 py-1 text-[10px] ${speed === value ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"}`}>{value}x</button>)}
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden bg-[#0B1120]" style={{backgroundImage:"radial-gradient(#334155 1px, transparent 1px)",backgroundSize:"24px 24px"}} onClick={event=>{const rect=event.currentTarget.getBoundingClientRect();if(freeDraw&&tool!=="Select")setPlaced(items=>[...items,{tool,x:event.clientX-rect.left,y:event.clientY-rect.top}]);}}>
        {!freeDraw && <svg className="absolute inset-0 h-full w-full" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${title} circuit schematic`}><g fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M150 70H480V280H150V70"/><path d="M150 175H260M370 175H480"/><path d="M260 175V70M370 175V70M260 175V280M370 175V280"/>{presetId==="wheatstone"&&<path d="M150 70L310 175L480 70M150 280L310 175L480 280"/>}</g><g fill="#0B1120" stroke="#a78bfa" strokeWidth="3"><path d="M285 70l-12 14 24 14-24 14 24 14-24 14 12 14v35"/><path d="M285 175l-12 14 24 14-24 14 24 14-24 14 12 14v35"/>{presetId==="voltage-divider"&&<path d="M455 120l-14 10 28 10-28 10 28 10-14 10v15"/>}</g><g stroke="#fbbf24" strokeWidth="3"><circle cx="150" cy="175" r="26" fill="#111827"/><path d="M150 160v10m-5-5h10m-5 15v10"/>{presetId==="capacitor"&&<><path d="M350 155v40M365 155v40"/></>}{presetId==="lrc"&&<><path d="M400 175c0-18 28-18 28 0s28 18 28 0"/><path d="M410 70v-20h35v20"/></>}</g><g stroke="#94a3b8" strokeWidth="3"><path d="M135 280h30m-24 8h18m-12 8h6"/></g><g fill="#e2e8f0" fontSize="14" fontFamily="ui-monospace,monospace"><text x="98" y="145">+V</text><text x="296" y="115">R1</text><text x="296" y="235">R2</text><text x="490" y="165">Output</text>{presetId==="voltage-divider"&&<text x="435" y="116">R3</text>}{presetId==="capacitor"&&<text x="370" y="150">C1</text>}{presetId==="wheatstone"&&<><text x="220" y="105">R1</text><text x="385" y="105">R2</text><text x="220" y="260">R3</text><text x="385" y="260">R4</text></>}{presetId==="lrc"&&<><text x="410" y="145">L1</text><text x="438" y="225">C1</text></>}</g></svg>}
        {placed.map((part,index)=><div key={index} className="absolute rounded border border-cyan-500/70 bg-[#111827] px-2 py-1 text-[10px] text-cyan-200" style={{left:part.x,top:part.y}}>{part.tool.replace("DC Voltage Source","V source")}</div>)}
        {freeDraw&&!placed.length&&<div className="absolute inset-0 flex items-center justify-center"><div className="text-center"><p className="text-sm font-semibold text-slate-300">Blank circuit canvas</p><p className="mt-1 text-xs text-slate-500">Choose a tool, then click the grid to place it.</p></div></div>}
      </div>
      <div className="flex items-center justify-center gap-2 border-t border-slate-800 bg-[#111827] p-2"><button onClick={()=>setStarted(value=>!value)} disabled={!valid} className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">{started?<Pause size={14}/>:<Play size={14}/>} {started?"Pause":"Play"}</button><button onClick={()=>{setStarted(true);setStep(value=>value+1);}} disabled={!valid} className="rounded-lg bg-slate-800 p-2 text-slate-200 disabled:opacity-40" title="Step"><StepForward size={15}/></button><button onClick={reset} className="rounded-lg bg-slate-800 p-2 text-slate-200" title="Reset"><RotateCcw size={15}/></button><span className="text-[10px] text-slate-500">{started?`Running · step ${step}`:"Idle · configure values and press Play"}</span></div>
    </div>
    <aside className="space-y-3 border-t border-slate-800 bg-[#111827] p-3 lg:border-l lg:border-t-0"><h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Properties</h3>
      {[["Voltage (V)",voltage,setVoltage,"V"],["R1 (Ω)",r1,setR1,"Ω"],["R2 (Ω)",r2,setR2,"Ω"]].map(([label,value,setter,unit])=><label key={label as string} className="block text-[11px] text-slate-400">{label as string}<div className="mt-1 flex items-center gap-2"><input className={inputClass} type="number" min="0" step="any" value={value as number} onChange={event=>(setter as (value:number)=>void)(Number(event.target.value))}/><span className="text-xs text-slate-500">{unit as string}</span></div>{(label!=="Voltage (V)"&&(value as number)<=0)&&<span className="mt-1 block text-[10px] text-rose-400">Resistance must be greater than 0</span>}</label>)}
      {voltage<=0&&<p className="text-[10px] text-rose-400">Voltage must be greater than 0</p>}
      <div className="border-t border-slate-800 pt-3"><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">Solved readouts</h3>{readouts?<div className="space-y-2 text-[11px]">{[["Branch 1",fmt(readouts.i1,"A")],["Branch 2",fmt(readouts.i2,"A")],["Total current",fmt(readouts.total,"A")],["Power",fmt(readouts.power,"W")]].map(([name,value])=><div key={name} className="flex justify-between text-slate-400"><span>{name}</span><span className="font-mono text-emerald-300">{value}</span></div>)}</div>:<p className="text-[11px] text-slate-500">Enter positive values and start the circuit to solve.</p>}</div>
    </aside>
  </section>;
}
