"use client";

import React from "react";

/* ============================================================
   ZERO-CPU ARCHITECTURAL STUDIO BACKDROP + DUAL-DEPTH BOKEH
   - Replaces the old 30fps full-screen 2D canvas pixel redraw loop
     with pure GPU-composited CSS layers (0% JS frame loop overhead!).
   - Diagonal volumetric studio light beam (Apple Keynote style) +
     faint millimeter grid + soft dual-depth cinema bokeh orbs.
   ============================================================ */

export function ArtStockCircuitCanvas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Ultra-light static millimeter studio grid (zero JS redraw!) */}
      <div className="as-studio-grid absolute inset-0" />

      {/* Soft diagonal volumetric studio light beam from top-right */}
      <div className="as-studio-beam absolute -right-[12%] -top-[18%] h-[78vh] w-[72vw] rounded-full" />

      {/* Dual-depth cinema bokeh orbs (out-of-focus foreground depth, GPU opacity/transform only) */}
      <span className="as-bokeh as-bokeh-1" />
      <span className="as-bokeh as-bokeh-2" />
      <span className="as-bokeh as-bokeh-3" />
      <span className="as-bokeh as-bokeh-4" />
    </div>
  );
}
