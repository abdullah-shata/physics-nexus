export const BLANK_CIRCUIT_TEXT = "$ 1 0.000005 10.20027730826997 50 5 50\n";
export const BLANK_CIRCUIT_URL =
  "/circuitjs/circuitjs.html?cct=%24+1+0.000005+10.20027730826997+50+5+50%0A&hideMenu=true&hideSidebar=true&hideInfoBox=true";

export type DrawToolOption = {
  id: string;
  label: string;
  menuPath: string[];
};

export const DRAW_TOOL_OPTIONS: DrawToolOption[] = [
  { id: "wire", label: "Wire", menuPath: ["Draw", "Add Wire"] },
  { id: "resistor", label: "Resistor", menuPath: ["Draw", "Add Resistor"] },
  { id: "capacitor", label: "Capacitor", menuPath: ["Draw", "Passive Components", "Add Capacitor"] },
  { id: "inductor", label: "Inductor", menuPath: ["Draw", "Passive Components", "Add Inductor"] },
  { id: "voltage", label: "Voltage Source", menuPath: ["Draw", "Inputs and Sources", "Add Voltage Source (2-terminal)"] },
  { id: "ground", label: "Ground", menuPath: ["Draw", "Inputs and Sources", "Add Ground"] },
  { id: "switch", label: "Switch", menuPath: ["Draw", "Passive Components", "Add Switch"] },
  { id: "diode", label: "Diode", menuPath: ["Draw", "Active Components", "Add Diode"] },
  { id: "opamp", label: "Op-Amp", menuPath: ["Draw", "Active Components", "Add Op Amp (- on top)"] },
  { id: "led", label: "LED", menuPath: ["Draw", "Outputs and Labels", "Add LED"] },
  { id: "scope", label: "Scope / Probe", menuPath: ["Draw", "Outputs and Labels", "Add Scope Probe"] },
];

function findCheckboxInput(doc: Document): HTMLInputElement | null {
  const spans = doc.querySelectorAll("span.gwt-CheckBox");
  for (const span of spans) {
    if (span.textContent?.toLowerCase().includes("stopped")) {
      return span.querySelector('input[type="checkbox"]');
    }
  }
  return doc.querySelector('span.gwt-CheckBox input[type="checkbox"]');
}

export function getSimRunningState(doc: Document | null): boolean | null {
  if (!doc) return null;
  const input = findCheckboxInput(doc);
  if (!input) return null;
  return !input.checked;
}

export function toggleSimRunning(doc: Document | null): boolean | null {
  if (!doc) return null;
  const input = findCheckboxInput(doc);
  if (!input) return null;
  input.click();
  return !input.checked;
}

export function resetSimulation(doc: Document | null): boolean {
  if (!doc) return false;
  const buttons = doc.querySelectorAll("button.gwt-Button");
  for (const btn of buttons) {
    if (btn.textContent?.trim().toLowerCase() === "reset") {
      (btn as HTMLButtonElement).click();
      return true;
    }
  }
  return false;
}

export function setSidebarSlider(
  doc: Document | null,
  sliderIndex: 0 | 1,
  ratio: number,
): boolean {
  if (!doc) return false;
  const sidebarTables = doc.querySelectorAll("table");
  let sliders: NodeListOf<HTMLCanvasElement> | null = null;
  for (const table of sidebarTables) {
    if (table.querySelector("button.gwt-Button")) {
      sliders = table.querySelectorAll("canvas");
      break;
    }
  }
  if (!sliders || sliders.length <= sliderIndex) return false;

  const canvas = sliders[sliderIndex];
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0) return false;

  const clamped = Math.min(1, Math.max(0, ratio));
  const padding = 8;
  const clientX = rect.left + padding + clamped * Math.max(1, rect.width - padding * 2);
  const clientY = rect.top + rect.height / 2;

  const win = doc.defaultView ?? window;
  for (const type of ["mousedown", "mousemove", "mouseup"] as const) {
    canvas.dispatchEvent(
      new win.MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX,
        clientY,
        button: 0,
        buttons: type === "mouseup" ? 0 : 1,
      }),
    );
  }
  return true;
}

function normalizeMenuText(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}

function findMenuItem(root: ParentNode, targetLabel: string): HTMLElement | null {
  const target = normalizeMenuText(targetLabel);
  const items = root.querySelectorAll(".gwt-MenuItem");
  let partialMatch: HTMLElement | null = null;

  for (const el of items) {
    const text = normalizeMenuText(el.textContent);
    if (text === target) return el as HTMLElement;
    if (text.startsWith(target) && !partialMatch) {
      partialMatch = el as HTMLElement;
    }
  }
  return partialMatch;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function triggerMenuPath(
  doc: Document | null,
  path: string[],
): Promise<boolean> {
  if (!doc || path.length === 0) return false;
  const menuBar = doc.querySelector(".gwt-MenuBar-horizontal");
  if (!menuBar) return false;

  const win = doc.defaultView ?? window;
  doc.documentElement.classList.add("bridging-menu");

  try {
    const topItem = findMenuItem(menuBar, path[0]);
    if (!topItem) return false;
    topItem.click();

    for (let i = 1; i < path.length; i += 1) {
      await waitMs(25);
      const popups = doc.querySelectorAll(".gwt-MenuBarPopup");
      let found: HTMLElement | null = null;
      // Search newest popup first
      for (let p = popups.length - 1; p >= 0; p -= 1) {
        found = findMenuItem(popups[p], path[i]);
        if (found) break;
      }
      if (!found) return false;

      found.dispatchEvent(new win.MouseEvent("mouseover", { bubbles: true, cancelable: true }));
      found.click();
    }
    return true;
  } finally {
    await waitMs(40);
    // Close any open GWT popup so it never lingers on screen
    const popups = doc.querySelectorAll(".gwt-MenuBarPopup");
    for (const popup of popups) {
      (popup as HTMLElement).style.display = "none";
    }
    doc.dispatchEvent(
      new win.KeyboardEvent("keydown", {
        key: "Escape",
        code: "Escape",
        keyCode: 27,
        bubbles: true,
      }),
    );
    doc.documentElement.classList.remove("bridging-menu");
  }
}

export async function exportActiveCircuitText(
  win: Window | null,
  activeUrl: string,
): Promise<string> {
  const api = (win as (Window & { CircuitJS1?: { exportCircuit?: () => string } }) | null)
    ?.CircuitJS1;
  if (api && typeof api.exportCircuit === "function") {
    const exported = api.exportCircuit();
    if (exported && exported.trim().length > 0) {
      return exported;
    }
  }

  try {
    const parsed = new URL(activeUrl, window.location.origin);
    const cct = parsed.searchParams.get("cct");
    if (cct) return cct;

    const startCircuit = parsed.searchParams.get("startCircuit");
    if (startCircuit) {
      const res = await fetch(`/circuitjs/circuitjs1/circuits/${encodeURIComponent(startCircuit)}`);
      if (res.ok) {
        return await res.text();
      }
    }
  } catch {
    // Fall through to blank circuit text
  }

  return BLANK_CIRCUIT_TEXT;
}
