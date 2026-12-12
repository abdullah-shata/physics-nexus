export type CircuitCatalogItem = {
  id: string;
  filename: string;
  title: string;
  category: string;
  subcategory?: string;
  url: string;
};

export type CircuitCatalog = {
  categories: string[];
  items: CircuitCatalogItem[];
};

export function buildLocalCircuitUrl(filename: string): string {
  return `/circuitjs/circuitjs.html?startCircuit=${encodeURIComponent(filename)}&hideMenu=true&hideSidebar=true&hideInfoBox=true`;
}

/**
 * Parses CircuitJS1's `setuplist.txt` format (`+Category`, `-` close, `>file.txt Title`).
 * Groups entries by their top-level category while preserving nested subcategory labels.
 */
export function parseSetupList(rawText: string): CircuitCatalog {
  const stack: string[] = [];
  const categories: string[] = [];
  const categorySet = new Set<string>();
  const items: CircuitCatalogItem[] = [];
  const seenFilenames = new Set<string>();

  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    if (line.startsWith("+")) {
      const name = line.slice(1).trim();
      if (name) {
        stack.push(name);
        if (stack.length === 1 && !categorySet.has(name)) {
          categorySet.add(name);
          categories.push(name);
        }
      }
      continue;
    }

    if (line === "-") {
      if (stack.length > 0) stack.pop();
      continue;
    }

    const match = line.match(/^>?(\S+\.txt)\s+(.+)$/i);
    if (!match) continue;

    const filename = match[1];
    const title = match[2].trim();
    if (seenFilenames.has(filename)) continue;
    seenFilenames.add(filename);

    const category = stack[0] ?? "General";
    if (!categorySet.has(category)) {
      categorySet.add(category);
      categories.push(category);
    }
    const subcategory = stack.length > 1 ? stack.slice(1).join(" / ") : undefined;

    items.push({
      id: filename.replace(/\.txt$/i, ""),
      filename,
      title,
      category,
      subcategory,
      url: buildLocalCircuitUrl(filename),
    });
  }

  return { categories, items };
}

export function filterCatalogItems(
  items: CircuitCatalogItem[],
  category: string,
  query: string,
): CircuitCatalogItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    if (category !== "All" && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.filename.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      (item.subcategory?.toLowerCase().includes(normalizedQuery) ?? false)
    );
  });
}
