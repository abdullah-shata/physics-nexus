import assert from "node:assert/strict";
import test from "node:test";
import {
  circuitPresets,
  getPresetById,
  getSimulatorFrameStatus,
  moveGuideStep,
  resetGuideStep,
  selectCircuitPreset,
} from "../lib/circuits/presets.ts";

test("five presets retain verified Falstad destinations and matching theory", () => {
  assert.equal(circuitPresets.length, 5);
  assert.deepEqual(
    circuitPresets.map(({ title, url }) => ({ title, url })),
    [
      { title: "Ohm's Law", url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=ohms.txt" },
      { title: "Voltage Divider", url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=voltdivide.txt" },
      { title: "Capacitor", url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=cap.txt" },
      { title: "Wheatstone Bridge", url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=wheatstone.txt" },
      { title: "LRC Circuit", url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=lrc.txt" },
    ],
  );

  for (const preset of circuitPresets) {
    assert.equal(getPresetById(preset.id).id, preset.id);
    assert.ok(preset.theory.formula);
    assert.ok(preset.theory.referenceConditions);
    assert.ok(preset.theory.expectation);
    assert.ok(preset.guideSteps.length >= 3);
    const guide = preset.guideSteps
      .map(({ instruction }) => instruction)
      .join(" ")
      .toLowerCase();
    assert.match(guide, /probe|trace|meter/);
    assert.match(guide, /add ammeter/);
  }
});

test("voltage divider uses the divider formula and is not mislabeled", () => {
  const preset = getPresetById("voltage-divider");
  assert.equal(preset.title, "Voltage Divider");
  assert.equal(preset.theory.formula, "Vout = Vin × R2 / (R1 + R2)");
});

test("preset theory includes values from the verified default circuits", () => {
  assert.match(getPresetById("ohms-law").theory.expectation, /50 mA.*5 mA/);
  assert.match(getPresetById("voltage-divider").theory.expectation, /5 V midpoint/);
  assert.match(getPresetById("capacitor").theory.referenceConditions, /τ = RC = 20 ms/);
  assert.match(getPresetById("wheatstone").theory.expectation, /0 A/);
  assert.match(getPresetById("lrc").theory.referenceConditions, /f₀ ≈ 41\.1 Hz/);
});

test("guide navigation clamps at boundaries and preset reset starts at step one", () => {
  const preset = getPresetById("ohms-law");
  assert.equal(moveGuideStep(0, -1, preset.guideSteps.length), 0);
  assert.equal(moveGuideStep(0, 1, preset.guideSteps.length), 1);
  assert.equal(moveGuideStep(preset.guideSteps.length - 1, 1, preset.guideSteps.length), preset.guideSteps.length - 1);
  assert.equal(moveGuideStep(99, 1, preset.guideSteps.length), preset.guideSteps.length - 1);
  assert.equal(moveGuideStep(99, -1, preset.guideSteps.length), preset.guideSteps.length - 2);
  assert.equal(resetGuideStep(), 0);
});

test("preset guides explain available circuit controls", () => {
  const capacitorGuide = getPresetById("capacitor").guideSteps
    .map(({ instruction }) => instruction)
    .join(" ")
    .toLowerCase();
  const lrcGuide = getPresetById("lrc").guideSteps
    .map(({ instruction }) => instruction)
    .join(" ")
    .toLowerCase();

  assert.match(capacitorGuide, /switch/);
  assert.match(capacitorGuide, /resistor/);
  assert.match(lrcGuide, /frequency/);
});

test("selecting a preset updates the reference and resets the guide", () => {
  const selection = selectCircuitPreset(
    { selectedPresetId: "ohms-law", guideStepIndex: 2 },
    "voltage-divider",
  );
  const preset = getPresetById(selection.selectedPresetId);

  assert.equal(selection.guideStepIndex, 0);
  assert.equal(preset.title, "Voltage Divider");
  assert.match(preset.url, /startCircuit=voltdivide\.txt$/);
  assert.match(preset.theory.formula, /Vout/);
  assert.ok(preset.guideSteps.length > 0);
});

test("iframe timeout, retry, and load state transitions", () => {
  assert.equal(getSimulatorFrameStatus("loading", "timeout"), "slow");
  assert.equal(getSimulatorFrameStatus("ready", "timeout"), "ready");
  assert.equal(getSimulatorFrameStatus("slow", "retry"), "loading");
  assert.equal(getSimulatorFrameStatus("loading", "load"), "ready");
});
