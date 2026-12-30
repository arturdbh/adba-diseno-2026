"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { LocateFixed, MapPin, Minus, Navigation, Plus } from "lucide-react";

/* ============================================================
   ADBA STUDIO MAP — MAPA INTERACTIVO OSCURO A MEDIDA (SIN IFRAME FEO)
   - Tiles retina CartoDB Dark Matter (@2x) calibrados a nuestra paleta
     Azul Pizarra Nocturno (#0a1019) + Azul Hielo (#7dd3fc), y vista
     Satélite 3D (Esri World Imagery) con un clic.
   - Cero recuadros blancos de Google, cero claves API, 0 KB de librerías
     pesadas; arrastre táctil/mouse suave, zoom interactivo y pin ADBA.
   ============================================================ */

const ADBA_LAT = 19.4149864;
const ADBA_LNG = -99.1418625;
const TILE_SIZE = 256;

const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=19.4149864,-99.1418625&destination_place_id=ChIJBcYIc9z-0YURY_G7P8RQDBE";

function latLngToWorldPx(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

interface AdbaStudioMapProps {
  mode?: "dark" | "satellite";
  heightClassName?: string;
}

export function AdbaStudioMap({
  mode = "dark",
  heightClassName = "h-[300px] sm:h-[360px]",
}: AdbaStudioMapProps) {
  const [zoom, setZoom] = useState(16);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ ptrX: number; ptrY: number; panX: number; panY: number } | null>(
    null
  );

  const centerWorld = useMemo(() => latLngToWorldPx(ADBA_LAT, ADBA_LNG, zoom), [zoom]);

  // View center in world pixels (shifted by user drag pan)
  const viewCenterX = centerWorld.x - pan.x;
  const viewCenterY = centerWorld.y - pan.y;

  // Render a clean 7x5 tile grid around the current view center (covers any desktop/mobile width smoothly)
  const tiles = useMemo(() => {
    const maxTile = Math.pow(2, zoom);
    const centerTileX = Math.floor(viewCenterX / TILE_SIZE);
    const centerTileY = Math.floor(viewCenterY / TILE_SIZE);
    const list: {
      key: string;
      url: string;
      left: number;
      top: number;
    }[] = [];

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const tx = centerTileX + dx;
        const ty = centerTileY + dy;
        if (ty < 0 || ty >= maxTile) continue;
        const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
        const url =
          mode === "dark"
            ? `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`
            : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${wrappedX}`;

        list.push({
          key: `${mode}-${zoom}-${tx}-${ty}`,
          url,
          left: tx * TILE_SIZE - viewCenterX,
          top: ty * TILE_SIZE - viewCenterY,
        });
      }
    }
    return list;
  }, [mode, zoom, viewCenterX, viewCenterY]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      ptrX: e.clientX,
      ptrY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.ptrX;
    const dy = e.clientY - dragStartRef.current.ptrY;
    setPan({
      x: Math.max(-420, Math.min(420, dragStartRef.current.panX + dx)),
      y: Math.max(-280, Math.min(280, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const zoomIn = useCallback(() => {
    setZoom((z) => {
      if (z >= 18) return z;
      setPan((p) => ({ x: p.x * 2, y: p.y * 2 }));
      return z + 1;
    });
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => {
      if (z <= 14) return z;
      setPan((p) => ({ x: p.x / 2, y: p.y / 2 }));
      return z - 1;
    });
  }, []);

  const recenter = useCallback(() => {
    setZoom(16);
    setPan({ x: 0, y: 0 });
  }, []);

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full overflow-hidden rounded-[18px] border border-[#c8e0f8]/18 bg-[#0a1019] select-none touch-none ${heightClassName} ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Slippy Tile Layer — Midnight Slate tuned CartoDB Dark Matter or Satellite */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2"
        style={{
          filter:
            mode === "dark"
              ? "invert(94%) grayscale(85%) sepia(26%) hue-rotate(176deg) saturate(190%) brightness(82%) contrast(112%)"
              : "brightness(88%) contrast(108%) saturate(110%)",
        }}
      >
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.url}
            alt=""
            width={TILE_SIZE}
            height={TILE_SIZE}
            draggable={false}
            loading="lazy"
            decoding="async"
            style={{
              position: "absolute",
              left: `${t.left}px`,
              top: `${t.top}px`,
              width: `${TILE_SIZE}px`,
              height: `${TILE_SIZE}px`,
              maxWidth: "none",
            }}
          />
        ))}
      </div>

      {/* Subtle Midnight-Slate Atmospheric Vignette blending map into page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 42%, rgba(10, 16, 25, 0.78) 100%)",
          boxShadow: "inset 0 0 0 1px rgba(125, 211, 252, 0.16)",
        }}
      />

      {/* Custom Animated Glacier-Ice ADBA Pin at exact Taller coordinates */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 z-10"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
        }}
      >
        <div className="relative -translate-x-1/2 -translate-y-1/2">
          {/* Pulsing Radar Rings */}
          <span className="absolute -inset-5 animate-ping rounded-full bg-[#7dd3fc]/25 [animation-duration:2.8s]" />
          <span className="absolute -inset-2.5 rounded-full bg-[#7dd3fc]/20 blur-[3px]" />

          {/* Glowing Core Pin */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#f1f7ff] bg-[#0a1019]/95 text-[#7dd3fc] shadow-[0_0_24px_rgba(125,211,252,0.75)]">
            <MapPin className="h-5 w-5 fill-[#7dd3fc]/25 text-[#7dd3fc]" />
          </div>

          {/* Crisp Floating Label next to Pin */}
          <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#7dd3fc]/40 bg-[#0d1624]/92 px-3 py-1 text-[11px] font-bold tracking-tight text-[#f4f8fd] shadow-[0_10px_28px_rgba(3,8,16,0.85)] backdrop-blur-md">
            ADBA Diseño · Col. Obrera
          </div>
        </div>
      </div>

      {/* Top-Left Frosted Glass Studio Location Card (replaces ugly Google white box!) */}
      <div className="absolute left-3 top-3 z-20 max-w-[260px] rounded-2xl border border-[#c8e0f8]/20 bg-[#0d1624]/82 p-3 text-left shadow-[0_16px_38px_rgba(3,8,16,0.75)] backdrop-blur-xl sm:left-4 sm:top-4 sm:max-w-[290px] sm:p-3.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#7dd3fc] shadow-[0_0_8px_#7dd3fc]" />
          <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7dd3fc]">
            Taller Propio · CDMX
          </p>
        </div>
        <p className="font-display mt-1 text-xs font-bold text-[#f4f8fd] sm:text-sm">
          Arte Digital · ADBA Diseño
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-[#9aa9bc]">
          José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc · Lun–Vie 11:00–18:30
        </p>
        <a
          href={GOOGLE_MAPS_DIRECTIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#f1f7ff] px-3 py-1 text-[11px] font-bold text-[#0a1019] transition hover:bg-white"
        >
          <Navigation className="h-3 w-3" />
          <span>Abrir ruta en Google Maps</span>
        </a>
      </div>

      {/* Top-Right Frosted Glass Zoom & Recenter Controls */}
      <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5 sm:right-4 sm:top-4">
        <button
          type="button"
          onClick={zoomIn}
          aria-label="Acercar mapa"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#c8e0f8]/20 bg-[#0d1624]/82 text-[#f4f8fd] backdrop-blur-xl transition hover:border-[#7dd3fc]/60 hover:bg-[#1a2940]"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={zoomOut}
          aria-label="Alejar mapa"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#c8e0f8]/20 bg-[#0d1624]/82 text-[#f4f8fd] backdrop-blur-xl transition hover:border-[#7dd3fc]/60 hover:bg-[#1a2940]"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={recenter}
          aria-label="Centrar en ADBA Diseño"
          title="Centrar en ADBA Diseño"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#c8e0f8]/20 bg-[#0d1624]/82 text-[#7dd3fc] backdrop-blur-xl transition hover:border-[#7dd3fc]/60 hover:bg-[#1a2940]"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>

      {/* Discreet Attribution */}
      <div className="pointer-events-none absolute bottom-2 right-3 z-20 rounded-full bg-[#0a1019]/75 px-2.5 py-0.5 text-[9px] text-[#9aa9bc]/80 backdrop-blur-sm">
        {mode === "dark" ? "© OpenStreetMap" : "© Esri World Imagery"} · Arrastra para explorar
      </div>
    </div>
  );
}
