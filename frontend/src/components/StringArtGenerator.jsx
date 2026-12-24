import React, { useEffect, useMemo, useRef } from "react";
import { buildCatalogSelection, buildInquiryMessage } from "../data/selectionState";

export default function StringArtGenerator({ preset = "", productTitle = "Custom Piece", selection = {} }) {
  const containerRef = useRef(null);
  const resolvedSelection = useMemo(() => buildCatalogSelection({ ...selection, subcategoryId: preset === "kit-200" ? "kit-200" : selection.subcategoryId, categoryId: preset === "kit-200" ? "diy-kits" : selection.categoryId, pinPreset: preset === "kit-200" ? 200 : selection.pinPreset }), [preset, selection]);
  const inquiryText = useMemo(() => buildInquiryMessage(productTitle, resolvedSelection), [productTitle, resolvedSelection]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;
    if (preset === "kit-200") {
      const url = new URL(window.location.href);
      url.searchParams.set("preset", "kit-200");
      window.history.replaceState({}, "", url.toString());
    }
    window.__sc03KitPreview = { brand: "String Creations 03", preset: preset || "custom", selection: resolvedSelection, inquiryText };
    const workerUrl = new URL("/stringart-worker.js", window.location.origin).toString();
    el.dataset.workerUrl = workerUrl;
  }, [preset, resolvedSelection, inquiryText]);

  return (
    <div ref={containerRef} className="space-y-4" data-testid="string-art-generator">
      <div id="status" className="text-sm text-ink-soft">String Creations 03 Generator ready - {resolvedSelection.categoryLabel} &gt; {resolvedSelection.subcategoryLabel} ({resolvedSelection.pinPreset} pins, {resolvedSelection.frameLabel}).</div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="relative aspect-square bg-canvas-deep border border-ink/15">
          <canvas id="canvasOutput" className="w-full h-full" />
        </div>
        <div className="relative aspect-square bg-canvas-deep border border-ink/15">
          <canvas id="canvasOutput2" className="w-full h-full" />
          <canvas id="canvasOutput2Pins" className="w-full h-full absolute inset-0 pointer-events-none" />
        </div>
      </div>
      <div id="drawStatus" className="text-xs text-ink-soft" data-inquiry={inquiryText} />
      <textarea id="pinsOutput" readOnly className="hidden" />
      <div id="showPins" className="hidden" />
      <div id="incrementalDrawing" className="hidden" />
      <div id="incrementalCurrentStep" className="hidden" />
      <button id="regenerateButton" type="button" className="hidden">Regenerate</button>
      <div id="kitPresetNote" className="hidden" />
      <div id="kitCompatibilityTitle" />
      <div id="kitCompatibilityText" />
      <button id="applyKitPreset" type="button" className="hidden">Apply 200-Pin Kit</button>
    </div>
  );
}