"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import {
  getSimulatorFrameStatus,
  type SimulatorFrameStatus,
} from "../../lib/circuits/presets";
import {
  BLANK_CIRCUIT_URL,
  exportActiveCircuitText,
  getSimRunningState,
  resetSimulation,
  setSidebarSlider,
  toggleSimRunning,
  triggerMenuPath,
  type DrawToolOption,
} from "../../lib/circuits/iframeBridge";
import CircuitControlToolbar from "./CircuitControlToolbar";
import CircuitExportModal from "./CircuitExportModal";

type CircuitSimulatorFrameProps = {
  title: string;
  url: string;
};

const LOAD_TIMEOUT_MS = 12000;

export default function CircuitSimulatorFrame({ title, url }: CircuitSimulatorFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [status, setStatus] = useState<SimulatorFrameStatus>("loading");
  const [controlsReady, setControlsReady] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState(55);
  const [currentSpeed, setCurrentSpeed] = useState(50);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportedText, setExportedText] = useState("");

  const effectiveUrl = cleared ? BLANK_CIRCUIT_URL : url;

  useEffect(() => {
    if (status !== "loading") return;

    const timeoutId = window.setTimeout(() => {
      setStatus((current) => getSimulatorFrameStatus(current, "timeout"));
    }, LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [attempt, status, effectiveUrl]);

  useEffect(() => {
    if (status !== "ready") return;

    let cancelled = false;
    const intervalId = window.setInterval(() => {
      if (cancelled) return;
      const doc = iframeRef.current?.contentDocument ?? null;
      const running = getSimRunningState(doc);
      const hasMenu = Boolean(doc?.querySelector(".gwt-MenuBar-horizontal"));
      if (running !== null && hasMenu) {
        setIsRunning(running);
        setControlsReady(true);
        window.clearInterval(intervalId);
      }
    }, 100);

    const stopPollingId = window.setTimeout(() => {
      window.clearInterval(intervalId);
    }, 6000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.clearTimeout(stopPollingId);
    };
  }, [status, attempt, effectiveUrl]);

  const retry = () => {
    setControlsReady(false);
    setStatus((current) => getSimulatorFrameStatus(current, "retry"));
    setAttempt((current) => current + 1);
  };

  const getIframeDoc = () => iframeRef.current?.contentDocument ?? null;

  const handleToggleRun = () => {
    const next = toggleSimRunning(getIframeDoc());
    if (next !== null) setIsRunning(next);
  };

  const handleReset = () => {
    resetSimulation(getIframeDoc());
  };

  const handleSimSpeedChange = (value: number) => {
    setSimSpeed(value);
    setSidebarSlider(getIframeDoc(), 0, value / 100);
  };

  const handleCurrentSpeedChange = (value: number) => {
    setCurrentSpeed(value);
    setSidebarSlider(getIframeDoc(), 1, value / 100);
  };

  const handleSelectDrawTool = (tool: DrawToolOption) => {
    setActiveToolId(tool.id);
    void triggerMenuPath(getIframeDoc(), tool.menuPath);
  };

  const handleClearCanvas = () => {
    setActiveToolId(null);
    setControlsReady(false);
    setIsRunning(true);
    setStatus("loading");
    setCleared(true);
    setAttempt((current) => current + 1);
  };

  const handleExportText = async () => {
    const text = await exportActiveCircuitText(
      iframeRef.current?.contentWindow ?? null,
      effectiveUrl,
    );
    setExportedText(text);
    setExportModalOpen(true);
  };

  return (
    <section className="flex min-h-[460px] flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0B0F19]">
      <CircuitControlToolbar
        isReady={controlsReady}
        isRunning={isRunning}
        simSpeed={simSpeed}
        currentSpeed={currentSpeed}
        activeToolId={activeToolId}
        onToggleRun={handleToggleRun}
        onReset={handleReset}
        onSimSpeedChange={handleSimSpeedChange}
        onCurrentSpeedChange={handleCurrentSpeedChange}
        onSelectDrawTool={handleSelectDrawTool}
        onClearCanvas={handleClearCanvas}
        onExportText={() => void handleExportText()}
      />

      <div className="relative min-h-[400px] flex-1 overflow-hidden bg-white">
        <iframe
          ref={iframeRef}
          key={`${effectiveUrl}-${attempt}`}
          src={effectiveUrl}
          title={`${title} — Falstad Circuit Simulator`}
          className="h-full min-h-[400px] w-full border-0"
          onLoad={() => setStatus((current) => getSimulatorFrameStatus(current, "load"))}
        />

        {status === "loading" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/75">
            <div className="rounded-lg border border-slate-700 bg-[#0F1626] px-4 py-3 text-center">
              <div className="mx-auto mb-2 h-5 w-5 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
              <p className="text-xs text-slate-300">Loading circuit simulator...</p>
            </div>
          </div>
        )}

        {status === "slow" && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 p-6">
            <div className="max-w-sm rounded-xl border border-amber-500/30 bg-[#0F1626] p-5 text-center">
              <p className="text-sm font-bold text-amber-300">Simulator taking longer than usual</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Retry loading the embedded simulator or open it in a new tab.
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
                  href={effectiveUrl}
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
      </div>

      <CircuitExportModal
        open={exportModalOpen}
        title={cleared ? "Blank Circuit" : title}
        circuitText={exportedText}
        onClose={() => setExportModalOpen(false)}
      />
    </section>
  );
}
