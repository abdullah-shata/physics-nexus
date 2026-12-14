"use client";

import { useEffect, useMemo, useState } from "react";
import { Layers, Search, X } from "lucide-react";
import {
  filterCatalogItems,
  type CircuitCatalog,
  type CircuitCatalogItem,
} from "../../lib/circuits/catalog";

type CircuitCatalogDrawerProps = {
  open: boolean;
  catalog: CircuitCatalog | null;
  loading: boolean;
  error: string | null;
  activeFilename?: string;
  onClose: () => void;
  onSelectCircuit: (item: CircuitCatalogItem) => void;
};

export default function CircuitCatalogDrawer({
  open,
  catalog,
  loading,
  error,
  activeFilename,
  onClose,
  onSelectCircuit,
}: CircuitCatalogDrawerProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const filteredItems = useMemo(() => {
    if (!catalog) return [];
    return filterCatalogItems(catalog.items, selectedCategory, query);
  }, [catalog, selectedCategory, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Browse all CircuitJS1 circuits"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-[#0B0F19] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F1626] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold text-white">
                CircuitJS1 Library
              </h2>
              <p className="text-[11px] text-slate-400">
                {catalog
                  ? `${catalog.items.length} offline circuits across ${catalog.categories.length} categories`
                  : "Loading local circuit catalog..."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close circuit library"
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 border-b border-slate-800 bg-[#0F1626]/70 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search circuits (e.g. 555, op-amp, rectifier, flip-flop, filter)..."
              autoFocus
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F19] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {catalog && (
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Circuit categories">
              {["All", ...catalog.categories].map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                      active
                        ? "border-emerald-400 bg-emerald-500 font-bold text-slate-950"
                        : "border-slate-700/80 bg-slate-800/70 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {loading && (
            <div className="flex h-40 items-center justify-center text-xs text-slate-400">
              Loading offline circuit catalog...
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-300">
              {error}
            </div>
          )}

          {!loading && !error && filteredItems.length === 0 && (
            <div className="flex h-40 flex-col items-center justify-center text-center text-xs text-slate-400">
              <p>No circuits match &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("All");
                }}
                className="mt-2 text-emerald-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}

          {!loading && !error && filteredItems.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {filteredItems.map((item) => {
                const active = item.filename === activeFilename;
                return (
                  <button
                    key={item.filename}
                    type="button"
                    onClick={() => {
                      onSelectCircuit(item);
                      onClose();
                    }}
                    className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-emerald-400 bg-emerald-500/15 text-white"
                        : "border-slate-800 bg-[#0F1626] text-slate-200 hover:border-emerald-500/60 hover:bg-slate-800/70"
                    }`}
                  >
                    <span className="text-xs font-semibold leading-snug">
                      {item.title}
                    </span>
                    <span className="mt-1 text-[10px] text-slate-400">
                      {item.category}
                      {item.subcategory ? ` · ${item.subcategory}` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
