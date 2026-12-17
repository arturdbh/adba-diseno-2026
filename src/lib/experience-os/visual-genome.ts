import { ThemeId, TimeAtmosphere, VisualGenome } from "./types";

/* ============================================================
   LEVEL 1 — IDENTIDAD PERMANENTE (Jamás cambia)
   Negro profundo · Contrastes brillantes · Materiales premium
   Movimiento elegante · Tipografía consistente
   ============================================================ */
export const ADBA_PERMANENT_IDENTITY: VisualGenome["permanentIdentity"] = {
  obsidianBase: "#050508",
  obsidianSurface: "#0c0e14",
  textPrimary: "#f8fafc",
  textMuted: "#94a3b8",
  typography: ["Space Grotesk", "Inter"],
  signatureElements: [
    "obsidian_glass",
    "studio_light_beams",
    "floating_smart_objects",
    "precision_hairline_borders",
  ],
};

/* ============================================================
   LEVEL 2 — 5 SEASONAL THEMES (Always filtered through ADBA DNA)
   ============================================================ */
export const SEASONAL_GENOMES: Record<ThemeId, VisualGenome> = {
  black: {
    permanentIdentity: ADBA_PERMANENT_IDENTITY,
    themeId: "black",
    editionName: "Black Edition",
    tagline: "Obsidiana · Plata · Vidrio · Luces Frías",
    accentPrimary: "#e2e8f0",
    accentSecondary: "#38bdf8",
    accentGlow: "rgba(226, 232, 240, 0.16)",
    borderGlow: "rgba(226, 232, 240, 0.22)",
    beamGradient:
      "radial-gradient(60% 50% at 50% 0%, rgba(148, 163, 184, 0.22) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 100%)",
    motionStyle: "cinematic",
    lighting: "studio",
    composition: "minimal",
  },
  creator: {
    permanentIdentity: ADBA_PERMANENT_IDENTITY,
    themeId: "creator",
    editionName: "Creator Edition",
    tagline: "Púrpura · Cian · Atmósfera Creativa",
    accentPrimary: "#22d3ee",
    accentSecondary: "#a855f7",
    accentGlow: "rgba(34, 211, 238, 0.22)",
    borderGlow: "rgba(168, 85, 247, 0.30)",
    beamGradient:
      "radial-gradient(65% 55% at 50% 0%, rgba(124, 58, 237, 0.26) 0%, rgba(6, 182, 212, 0.14) 50%, transparent 100%)",
    motionStyle: "cinematic",
    lighting: "studio",
    composition: "immersive",
  },
  industrial: {
    permanentIdentity: ADBA_PERMANENT_IDENTITY,
    themeId: "industrial",
    editionName: "Industrial Edition",
    tagline: "Grafito · Naranja Precisión · Metal",
    accentPrimary: "#f97316",
    accentSecondary: "#cbd5e1",
    accentGlow: "rgba(249, 115, 22, 0.22)",
    borderGlow: "rgba(249, 115, 22, 0.32)",
    beamGradient:
      "radial-gradient(65% 55% at 50% 0%, rgba(249, 115, 22, 0.22) 0%, rgba(148, 163, 184, 0.10) 50%, transparent 100%)",
    motionStyle: "energetic",
    lighting: "studio",
    composition: "editorial",
  },
  luxury: {
    permanentIdentity: ADBA_PERMANENT_IDENTITY,
    themeId: "luxury",
    editionName: "Luxury Edition",
    tagline: "Negro Profundo · Oro · Bronce",
    accentPrimary: "#eab308",
    accentSecondary: "#d97706",
    accentGlow: "rgba(234, 179, 8, 0.20)",
    borderGlow: "rgba(234, 179, 8, 0.30)",
    beamGradient:
      "radial-gradient(65% 55% at 50% 0%, rgba(234, 179, 8, 0.20) 0%, rgba(180, 83, 9, 0.12) 50%, transparent 100%)",
    motionStyle: "elegant",
    lighting: "soft",
    composition: "editorial",
  },
  neon: {
    permanentIdentity: ADBA_PERMANENT_IDENTITY,
    themeId: "neon",
    editionName: "Neon Edition",
    tagline: "Cian Eléctrico · Magenta · Alto Contraste",
    accentPrimary: "#06b6d4",
    accentSecondary: "#ec4899",
    accentGlow: "rgba(6, 182, 212, 0.26)",
    borderGlow: "rgba(236, 72, 153, 0.32)",
    beamGradient:
      "radial-gradient(65% 55% at 50% 0%, rgba(6, 182, 212, 0.25) 0%, rgba(236, 72, 153, 0.16) 50%, transparent 100%)",
    motionStyle: "energetic",
    lighting: "neon",
    composition: "immersive",
  },
};

export class VisualGenomeEngine {
  /**
   * Resolves the Visual Genome for a theme while strictly preserving
   * ADBA's Permanent Identity and modulating atmospheric luminance by time of day.
   */
  resolveGenome(themeId: ThemeId, atmosphere: TimeAtmosphere): VisualGenome {
    const base = SEASONAL_GENOMES[themeId] ?? SEASONAL_GENOMES.creator;

    // Rule 6: Time-of-day breathing without breaking obsidian brand DNA
    const surfaceByAtmosphere: Record<TimeAtmosphere, string> = {
      morning: "#10141f",
      afternoon: "#0c0e14",
      night: "#08090e",
    };

    return {
      ...base,
      permanentIdentity: {
        ...base.permanentIdentity,
        obsidianSurface: surfaceByAtmosphere[atmosphere],
      },
    };
  }

  /**
   * Generates CSS custom properties to hydrate the live DOM stage.
   */
  toCssVariables(genome: VisualGenome): Record<string, string> {
    return {
      "--adba-base": genome.permanentIdentity.obsidianBase,
      "--adba-surface": genome.permanentIdentity.obsidianSurface,
      "--adba-accent": genome.accentPrimary,
      "--adba-accent-secondary": genome.accentSecondary,
      "--adba-glow": genome.accentGlow,
      "--adba-border-glow": genome.borderGlow,
      "--adba-beam": genome.beamGradient,
    };
  }
}
