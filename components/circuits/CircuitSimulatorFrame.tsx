"use client";

import { useEffect, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import {
  getSimulatorFrameStatus,
  type SimulatorFrameStatus,
} from "../../lib/circuits/presets";

type CircuitSimulatorFrameProps = {
  title: string;
  url: string;
};

const LOAD_TIMEOUT_MS = 12000;

export default function CircuitSimulatorFrame({ title, url }: CircuitSimulatorFrameProps) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<SimulatorFrameStatus>("loading");

  useEffect(() => {
    if (status !== "loading") return;

    const timeoutId = window.setTimeout(() => {
      setStatus((current) => getSimulatorFrameStatus(current, "timeout"));
    }, LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [attempt, status, url]);

  const retry = () => {
    setStatus((current) => getSimulatorFrameStatus(current, "retry"));
    setAttempt((current) => current + 1);
  };

  return (
    <section className="relative min-h-[420px] flex-1 overflow-hidden rounded-xl border border-slate-800 bg-white">
      <iframe
        key={`${url}-${attempt}`}
        src={url}
        title={`${title} — Falstad Circuit Simulator`}
        className="h-full min-h-[420px] w-full border-0"
        onLoad={() => setStatus((current) => getSimulatorFrameStatus(current, "load"))}
      />

      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/75">
          <div className="rounded-lg border border-slate-700 bg-[#0F1626] px-4 py-3 text-center">
            <div className="mx-auto mb-2 h-5 w-5 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
            <p className="text-xs text-slate-300">Loading Falstad simulator...</p>
          </div>
        </div>
      )}

      {status === "slow" && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 p-6">
          <div className="max-w-sm rounded-xl border border-amber-500/30 bg-[#0F1626] p-5 text-center">
            <p className="text-sm font-bold text-amber-300">Simulator taking longer than usual</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              This may be a slow network or external-page response. Retry the embedded page or open it in a new tab.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={retry}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in new tab
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
