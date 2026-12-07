"use client";

import { useState } from "react";
import {
  circuitPresets,
  getPresetById,
  moveGuideStep,
  resetGuideStep,
  selectCircuitPreset,
  type CircuitLabSelection,
} from "../../lib/circuits/presets";
import CircuitPresetSelector from "./CircuitPresetSelector";
import CircuitTheoryCard from "./CircuitTheoryCard";
import CircuitGuidePanel from "./CircuitGuidePanel";
import CircuitSimulatorFrame from "./CircuitSimulatorFrame";

export default function CircuitLab() {
  const [selection, setSelection] = useState<CircuitLabSelection>({
    selectedPresetId: circuitPresets[0].id,
    guideStepIndex: resetGuideStep(),
  });
  const preset = getPresetById(selection.selectedPresetId);

  const moveStep = (direction: -1 | 1) => {
    setSelection((current) => {
      const currentPreset = getPresetById(current.selectedPresetId);
      return {
        ...current,
        guideStepIndex: moveGuideStep(
          current.guideStepIndex,
          direction,
          currentPreset.guideSteps.length,
        ),
      };
    });
  };

  return (
    <div className="flex h-[80vh] min-h-[620px] flex-col gap-3">
      <CircuitPresetSelector
        presets={circuitPresets}
        selectedId={selection.selectedPresetId}
        onSelect={(presetId) =>
          setSelection((current) => selectCircuitPreset(current, presetId))
        }
      />

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[260px_minmax(0,1fr)_240px]">
        <CircuitTheoryCard preset={preset} />
        <CircuitSimulatorFrame
          key={selection.selectedPresetId}
          title={preset.title}
          url={preset.url}
        />
        <CircuitGuidePanel
          preset={preset}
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
    </div>
  );
}
