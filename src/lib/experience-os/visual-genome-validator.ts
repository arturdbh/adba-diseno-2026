/* ============================================================
   ADR-018 — VISUAL GENOME VALIDATOR
   Enforces ADBA's immutable brand identity across Frontend,
   Themes, and AI-Generated Assets.
   ============================================================ */

export const ADR_018_DNA = {
  primaryDark: "#050505",
  secondaryDark: "#0F172A",
  accentCyan: "#06B6D4",
  accentPurple: "#7C3AED",
  occasionalAmber: "#F59E0B",
  allowedFonts: ["Inter", "Space Grotesk"] as const,
  maxFontFamilies: 2,
  colorHierarchyPct: { dark: 70, neutral: 20, accent: 10 },
  motionBoundsMs: {
    transitionMin: 300,
    transitionMax: 700,
    sceneMin: 700,
    sceneMax: 1200,
    cinematicMax: 2500,
  },
  prohibitedPromptTerms: [
    "fantasy",
    "sci-fi",
    "gaming",
    "anime",
    "cartoon",
    "cyberpunk",
    "disco",
  ],
} as const;

export interface GenomeValidationReport {
  valid: boolean;
  violations: string[];
}

export function validateVisualGenomePrompt(promptText: string): GenomeValidationReport {
  const lower = promptText.toLowerCase();
  const violations: string[] = [];

  for (const banned of ADR_018_DNA.prohibitedPromptTerms) {
    if (lower.includes(banned)) {
      violations.push(`Prohibited style keyword detected: "${banned}" (ADR-018)`);
    }
  }

  if (!lower.includes("studio") && !lower.includes("obsidian") && !lower.includes("dark")) {
    violations.push("Prompt must explicitly anchor studio/dark obsidian lighting (ADR-018)");
  }

  return { valid: violations.length === 0, violations };
}

export function validateVisualGenomeConfig(input: {
  fonts: string[];
  transitionMs: number;
  cinematicMs?: number;
}): GenomeValidationReport {
  const violations: string[] = [];

  if (input.fonts.length > ADR_018_DNA.maxFontFamilies) {
    violations.push(`Max ${ADR_018_DNA.maxFontFamilies} font families allowed (ADR-018)`);
  }

  if (
    input.transitionMs < ADR_018_DNA.motionBoundsMs.transitionMin ||
    input.transitionMs > ADR_018_DNA.motionBoundsMs.transitionMax
  ) {
    violations.push(
      `Transition duration must stay within ${ADR_018_DNA.motionBoundsMs.transitionMin}-${ADR_018_DNA.motionBoundsMs.transitionMax}ms`
    );
  }

  if (
    typeof input.cinematicMs === "number" &&
    input.cinematicMs > ADR_018_DNA.motionBoundsMs.cinematicMax
  ) {
    violations.push(
      `Cinematic duration exceeds ${ADR_018_DNA.motionBoundsMs.cinematicMax}ms cap`
    );
  }

  return { valid: violations.length === 0, violations };
}
