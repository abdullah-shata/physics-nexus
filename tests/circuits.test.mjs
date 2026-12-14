import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  circuitPresets,
  getPresetById,
  getSimulatorFrameStatus,
  moveGuideStep,
  resetGuideStep,
  selectCircuitPreset,
} from "../lib/circuits/presets.ts";
import {
  buildLocalCircuitUrl,
  filterCatalogItems,
  parseSetupList,
} from "../lib/circuits/catalog.ts";
import { resolveCircuitAnalysis } from "../lib/circuits/theory.ts";

test("five presets retain verified Falstad destinations and matching theory", () => {
  assert.equal(circuitPresets.length, 5);
  assert.deepEqual(
    circuitPresets.map(({ title, url }) => ({ title, url })),
    [
      { title: "Ohm's Law", url: "/circuitjs/circuitjs.html?startCircuit=ohms.txt&hideMenu=true&hideSidebar=true&hideInfoBox=true" },
      { title: "Voltage Divider", url: "/circuitjs/circuitjs.html?startCircuit=voltdivide.txt&hideMenu=true&hideSidebar=true&hideInfoBox=true" },
      { title: "Capacitor", url: "/circuitjs/circuitjs.html?startCircuit=cap.txt&hideMenu=true&hideSidebar=true&hideInfoBox=true" },
      { title: "Wheatstone Bridge", url: "/circuitjs/circuitjs.html?startCircuit=wheatstone.txt&hideMenu=true&hideSidebar=true&hideInfoBox=true" },
      { title: "LRC Circuit", url: "/circuitjs/circuitjs.html?startCircuit=lrc.txt&hideMenu=true&hideSidebar=true&hideInfoBox=true" },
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
  assert.match(preset.url, /startCircuit=voltdivide\.txt/);
  assert.match(preset.theory.formula, /Vout/);
  assert.ok(preset.guideSteps.length > 0);
});

test("iframe timeout, retry, and load state transitions", () => {
  assert.equal(getSimulatorFrameStatus("loading", "timeout"), "slow");
  assert.equal(getSimulatorFrameStatus("ready", "timeout"), "ready");
  assert.equal(getSimulatorFrameStatus("slow", "retry"), "loading");
  assert.equal(getSimulatorFrameStatus("loading", "load"), "ready");
});

test("setuplist parser loads all local circuits and filters by category and search", () => {
  const raw = fs.readFileSync(
    path.resolve("public/circuitjs/circuitjs1/setuplist.txt"),
    "utf8",
  );
  const catalog = parseSetupList(raw);
  assert.ok(catalog.categories.length >= 10);
  assert.ok(catalog.items.length >= 199);

  const lrcItem = catalog.items.find((item) => item.filename === "lrc.txt");
  assert.ok(lrcItem);
  assert.equal(lrcItem.title, "LRC Circuit");
  assert.equal(lrcItem.category, "Basics");
  assert.equal(
    lrcItem.url,
    buildLocalCircuitUrl("lrc.txt"),
  );
  assert.match(lrcItem.url, /^\/circuitjs\/circuitjs\.html\?startCircuit=lrc\.txt&hideMenu=true&hideSidebar=true&hideInfoBox=true$/);

  const filtered = filterCatalogItems(catalog.items, "555 Timer Chip", "monostable");
  assert.ok(filtered.length >= 1);
  assert.ok(filtered.every((item) => item.category === "555 Timer Chip"));
});

test("dynamic theory resolver maps presets and catalog circuits to matching laws and proofs", () => {
  const preset = getPresetById("lrc");
  const presetAnalysis = resolveCircuitAnalysis(preset, null);
  assert.equal(presetAnalysis.title, "LRC Circuit");
  assert.match(presetAnalysis.governingLaw, /Resonance/);
  assert.ok(presetAnalysis.derivationSteps.length >= 3);

  const monostable = resolveCircuitAnalysis(preset, {
    id: "555monostable",
    filename: "555monostable.txt",
    title: "Monostable Multivibrator",
    category: "555 Timer Chip",
    url: buildLocalCircuitUrl("555monostable.txt"),
  });
  assert.equal(monostable.formula, "T = 1.1 · R · C");
  assert.match(monostable.governingLaw, /555 Timer/);

  const inverter = resolveCircuitAnalysis(preset, {
    id: "amp-invert",
    filename: "amp-invert.txt",
    title: "Inverting Amplifier",
    category: "Op-Amps",
    subcategory: "Amplifiers",
    url: buildLocalCircuitUrl("amp-invert.txt"),
  });
  assert.match(inverter.formula, /-R_f \/ R_in/);
  assert.equal(inverter.category, "Op-Amps · Amplifiers");
});

test("catalog items such as Inductors in Parallel route to their own circuit files, never Ohm's Law", () => {
  const raw = fs.readFileSync(
    path.resolve("public/circuitjs/circuitjs1/setuplist.txt"),
    "utf8",
  );
  const catalog = parseSetupList(raw);
  const indpar = catalog.items.find((item) => item.title === "Inductors in Parallel");
  assert.ok(indpar);
  assert.equal(indpar.filename, "indpar.txt");
  assert.match(indpar.url, /startCircuit=indpar\.txt/);
  assert.doesNotMatch(indpar.url, /ohms\.txt/);

  const analysis = resolveCircuitAnalysis(getPresetById("ohms-law"), indpar);
  assert.equal(analysis.title, "Inductors in Parallel");
  assert.notEqual(analysis.title, "Ohm's Law");

  for (const item of catalog.items) {
    const filePath = path.resolve("public/circuitjs/circuitjs1/circuits", item.filename);
    assert.ok(fs.existsSync(filePath), `Missing circuit file: ${item.filename}`);
    if (item.filename !== "ohms.txt") {
      assert.doesNotMatch(item.url, /startCircuit=ohms\.txt/);
    }
  }
});
