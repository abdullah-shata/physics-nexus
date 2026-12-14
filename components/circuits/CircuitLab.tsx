"use client";

import { useEffect, useMemo, useState } from "react";
import {
  circuitPresets,
  getPresetById,
  moveGuideStep,
  resetGuideStep,
  selectCircuitPreset,
  type CircuitLabSelection,
} from "../../lib/circuits/presets";
import {
  parseSetupList,
  type CircuitCatalog,
  type CircuitCatalogItem,
} from "../../lib/circuits/catalog";
import { resolveCircuitAnalysis } from "../../lib/circuits/theory";
import CircuitPresetSelector from "./CircuitPresetSelector";
import CircuitCatalogDrawer from "./CircuitCatalogDrawer";
import CircuitTheoryCard from "./CircuitTheoryCard";
import CircuitGuidePanel from "./CircuitGuidePanel";
import CircuitSimulatorFrame from "./CircuitSimulatorFrame";

export default function CircuitLab() {
  const [selection, setSelection] = useState<CircuitLabSelection>({
    selectedPresetId: circuitPresets[0].id,
    guideStepIndex: resetGuideStep(),
  });
  const [activeCatalogItem, setActiveCatalogItem] = useState<CircuitCatalogItem | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalog, setCatalog] = useState<CircuitCatalog | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/circuitjs/circuitjs1/setuplist.txt")
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load catalog (${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (cancelled) return;
        setCatalog(parseSetupList(text));
        setCatalogLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCatalogError(err instanceof Error ? err.message : "Failed to load catalog");
        setCatalogLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const preset = getPresetById(selection.selectedPresetId);
  const analysis = useMemo(
    () => resolveCircuitAnalysis(preset, activeCatalogItem),
    [preset, activeCatalogItem],
  );

  const activeUrl = activeCatalogItem ? activeCatalogItem.url : preset.url;
  const activeTitle = analysis.title;

  const moveStep = (direction: -1 | 1) => {
    setSelection((current) => ({
      ...current,
      guideStepIndex: moveGuideStep(
        current.guideStepIndex,
        direction,
        analysis.guideSteps.length,
      ),
    }));
  };

  const handleSelectPreset = (presetId: string) => {
    setActiveCatalogItem(null);
    setSelection((current) => selectCircuitPreset(current, presetId));
  };

  const handleSelectCatalogCircuit = (item: CircuitCatalogItem) => {
    const matchingPreset = circuitPresets.find((candidate) => {
      try {
        const parsed = new URL(candidate.url, "http://localhost");
        return parsed.searchParams.get("startCircuit") === item.filename;
      } catch {
        return false;
      }
    });
    if (matchingPreset) {
      handleSelectPreset(matchingPreset.id);
      return;
    }
    setActiveCatalogItem(item);
    setSelection((current) => ({
      ...current,
      guideStepIndex: resetGuideStep(),
    }));
  };

  return (
    <div className="flex h-[82vh] min-h-[640px] flex-col gap-3">
      <CircuitPresetSelector
        presets={circuitPresets}
        selectedId={activeCatalogItem ? null : selection.selectedPresetId}
        activeCustomTitle={activeCatalogItem?.title}
        catalogCount={catalog?.items.length}
        onSelect={handleSelectPreset}
        onOpenCatalog={() => setCatalogOpen(true)}
      />

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[270px_minmax(0,1fr)_270px]">
        <CircuitTheoryCard analysis={analysis} />
        <CircuitSimulatorFrame
          key={activeUrl}
          title={activeTitle}
          url={activeUrl}
        />
        <CircuitGuidePanel
          analysis={analysis}
          stepIndex={selection.guideStepIndex}
          onPrevious={() => moveStep(-1)}
          onNext={() => moveStep(1)}
          onReset={() =>
            setSelection((current) => ({
              ...current,
              guideStepIndex: resetGuideStep(),
            }))
          }
        />
      </div>

      <CircuitCatalogDrawer
        open={catalogOpen}
        catalog={catalog}
        loading={catalogLoading}
        error={catalogError}
        activeFilename={activeCatalogItem?.filename}
        onClose={() => setCatalogOpen(false)}
        onSelectCircuit={handleSelectCatalogCircuit}
      />
    </div>
  );
}
