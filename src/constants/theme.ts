import "@/global.css";

export const LIGHT_COLORS = {
  primary: "#4F46E5",
  primaryDark: "#3730A3",
  primaryLight: "#EEF2FF",
  onPrimary: "#FFFFFF",
  accent: "#0EA5E9",
  accentDark: "#0284C7",
  accentLight: "#E0F2FE",
  onAccent: "#FFFFFF",
  bgApp: "#F1F5F9",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  surfaceBento: "#FFFFFF",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  border: "#E2E8F0",
  borderDark: "#CBD5E1",
  success: "#10B981",
  successDark: "#059669",
  successLight: "#F0FDF4",
  successBorder: "#BBF7D0",
  danger: "#EF4444",
  dangerDark: "#B91C1C",
  dangerLight: "#FEE2E2",
  warning: "#F59E0B",
  warningDark: "#D97706",
  warningLight: "#FEF3C7",
  salud: "#10B981",
  estudio: "#6366F1",
  productividad: "#0EA5E9",
  heat0: "#E2E8F0",
  heat1: "#C7D2FE",
  heat2: "#818CF8",
  heat3: "#4F46E5",
  heat4: "#10B981",
  overlay: "rgba(15, 23, 42, 0.6)",
  shadow: "rgba(15, 23, 42, 0.15)",
  glowPrimary: "rgba(99, 102, 241, 0.25)",
  glowAccent: "rgba(249, 115, 22, 0.15)",
  gradientStart: "#EEF2FF",
  gradientEnd: "#FFFFFF",
  bentoBorder: "rgba(99, 102, 241, 0.15)",
  bentoHover: "rgba(99, 102, 241, 0.05)",
};

export const DARK_COLORS: typeof LIGHT_COLORS = {
  primary: "#7C7FFF",
  primaryDark: "#5B5FE0",
  primaryLight: "#1F1D3F",
  onPrimary: "#0F172A",
  accent: "#4DD9FF",
  accentDark: "#00B8E6",
  accentLight: "#0A2633",
  onAccent: "#0F172A",
  bgApp: "#0A0B0F",
  surface: "#15171E",
  surfaceElevated: "#1E2028",
  surfaceBento: "#141720",
  textPrimary: "#E8EAED",
  textSecondary: "#8B8F9A",
  border: "#252831",
  borderDark: "#353945",
  success: "#4ADE80",
  successDark: "#22C55E",
  successLight: "#0F2419",
  successBorder: "#1A3D2B",
  danger: "#F87171",
  dangerDark: "#EF4444",
  dangerLight: "#2A1215",
  warning: "#FBBF24",
  warningDark: "#F59E0B",
  warningLight: "#2A1F0B",
  salud: "#4ADE80",
  estudio: "#818CF8",
  productividad: "#4DD9FF",
  heat0: "#1E2028",
  heat1: "#3730A3",
  heat2: "#6366F1",
  heat3: "#8B8FFF",
  heat4: "#4ADE80",
  overlay: "rgba(0, 0, 0, 0.75)",
  shadow: "rgba(0, 0, 0, 0.4)",
  glowPrimary: "rgba(124, 127, 255, 0.35)",
  glowAccent: "rgba(251, 191, 36, 0.25)",
  gradientStart: "#1F1D3F",
  gradientEnd: "#15171E",
  bentoBorder: "rgba(124, 127, 255, 0.2)",
  bentoHover: "rgba(124, 127, 255, 0.08)",
};

// ═══════════════════════════════════════════════════════
// TEMAS DE RECOMPENSA
// ═══════════════════════════════════════════════════════

// Nivel 3 — Cyber Azul (oscuro, azul neón)
export const CYBER_BLUE_COLORS: typeof LIGHT_COLORS = {
  primary: "#3B82F6",
  primaryDark: "#1D4ED8",
  primaryLight: "#0B1E3A",
  onPrimary: "#FFFFFF",
  accent: "#22D3EE",
  accentDark: "#06B6D4",
  accentLight: "#052A33",
  onAccent: "#050A14",
  bgApp: "#050A14",
  surface: "#0B1424",
  surfaceElevated: "#101E33",
  surfaceBento: "#0A1626",
  textPrimary: "#E0F2FE",
  textSecondary: "#7DA2C4",
  border: "#152A45",
  borderDark: "#1E3A5F",
  success: "#34D399",
  successDark: "#10B981",
  successLight: "#04291F",
  successBorder: "#0A4A38",
  danger: "#F87171",
  dangerDark: "#EF4444",
  dangerLight: "#2A1215",
  warning: "#FBBF24",
  warningDark: "#F59E0B",
  warningLight: "#2A1F0B",
  salud: "#34D399",
  estudio: "#60A5FA",
  productividad: "#22D3EE",
  heat0: "#101E33",
  heat1: "#1E3A5F",
  heat2: "#2563EB",
  heat3: "#3B82F6",
  heat4: "#22D3EE",
  overlay: "rgba(0, 8, 20, 0.8)",
  shadow: "rgba(0, 0, 0, 0.5)",
  glowPrimary: "rgba(59, 130, 246, 0.4)",
  glowAccent: "rgba(34, 211, 238, 0.3)",
  gradientStart: "#0B1E3A",
  gradientEnd: "#0B1424",
  bentoBorder: "rgba(59, 130, 246, 0.25)",
  bentoHover: "rgba(59, 130, 246, 0.08)",
};

// Nivel 5 — Zen / Bosque claro (verdes suaves)
export const ZEN_COLORS: typeof LIGHT_COLORS = {
  primary: "#4D7C5F",
  primaryDark: "#3A5F47",
  primaryLight: "#E8F0EA",
  onPrimary: "#FFFFFF",
  accent: "#7BAE8C",
  accentDark: "#5C8F6E",
  accentLight: "#EFF6F1",
  onAccent: "#FFFFFF",
  bgApp: "#F4F7F2",
  surface: "#FFFFFF",
  surfaceElevated: "#FBFDF9",
  surfaceBento: "#FFFFFF",
  textPrimary: "#2D3A2E",
  textSecondary: "#6B7D6D",
  border: "#DCE5D9",
  borderDark: "#C2CFBE",
  success: "#5C8F6E",
  successDark: "#3A5F47",
  successLight: "#EFF6F1",
  successBorder: "#C8DEC9",
  danger: "#C2685A",
  dangerDark: "#A04E42",
  dangerLight: "#F8E8E5",
  warning: "#C99A4B",
  warningDark: "#A67C36",
  warningLight: "#FAF1E0",
  salud: "#5C8F6E",
  estudio: "#6B7D8C",
  productividad: "#7BAE8C",
  heat0: "#DCE5D9",
  heat1: "#C2DEC9",
  heat2: "#8FBF9F",
  heat3: "#5C8F6E",
  heat4: "#4D7C5F",
  overlay: "rgba(30, 40, 30, 0.5)",
  shadow: "rgba(45, 58, 46, 0.12)",
  glowPrimary: "rgba(77, 124, 95, 0.2)",
  glowAccent: "rgba(123, 174, 140, 0.15)",
  gradientStart: "#E8F0EA",
  gradientEnd: "#FFFFFF",
  bentoBorder: "rgba(77, 124, 95, 0.15)",
  bentoHover: "rgba(77, 124, 95, 0.05)",
};

// Nivel 8 — Bosque Nocturno (oscuro, verde esmeralda)
export const FOREST_COLORS: typeof LIGHT_COLORS = {
  primary: "#34D399",
  primaryDark: "#059669",
  primaryLight: "#0A2A1F",
  onPrimary: "#052E16",

  accent: "#A3E635",
  accentDark: "#65A30D",
  accentLight: "#1A2A0A",
  onAccent: "#1A2E05",

  bgApp: "#0A1410",
  surface: "#0F1F19",
  surfaceElevated: "#142A22",
  surfaceBento: "#0C1915",

  textPrimary: "#E7F5EF",
  textSecondary: "#8FB8A8",

  border: "#1A3329",
  borderDark: "#254A3C",

  success: "#4ADE80",
  successDark: "#22C55E",
  successLight: "#0A2A1F",
  successBorder: "#1A4A38",

  danger: "#F87171",
  dangerDark: "#EF4444",
  dangerLight: "#2A1215",

  warning: "#FBBF24",
  warningDark: "#F59E0B",
  warningLight: "#2A1F0B",

  salud: "#4ADE80",
  estudio: "#A3E635",
  productividad: "#34D399",

  heat0: "#142A22",
  heat1: "#1A4A38",
  heat2: "#059669",
  heat3: "#34D399",
  heat4: "#A3E635",

  overlay: "rgba(5, 15, 10, 0.8)",
  shadow: "rgba(0, 0, 0, 0.5)",

  glowPrimary: "rgba(52, 211, 153, 0.4)",
  glowAccent: "rgba(163, 230, 53, 0.3)",
  gradientStart: "#0A2A1F",
  gradientEnd: "#0F1F19",
  bentoBorder: "rgba(52, 211, 153, 0.25)",
  bentoHover: "rgba(52, 211, 153, 0.08)",
};

// Nivel 12 — Atardecer (violeta/púrpura + dorado)
export const SUNSET_COLORS: typeof LIGHT_COLORS = {
  primary: "#F46B45",
  primaryDark: "#C2410C",
  primaryLight: "#3A1530",
  onPrimary: "#FFFFFF",

  accent: "#EEA849",
  accentDark: "#D97706",
  accentLight: "#2E1F0A",
  onAccent: "#1F1205",

  bgApp: "#14091D",
  surface: "#231030",
  surfaceElevated: "#2E1038",
  surfaceBento: "#1A0A24",

  textPrimary: "#FFF8F3",
  textSecondary: "#D8BFD8",

  border: "#3A1A3F",
  borderDark: "#5C1C3E",

  success: "#4ADE80",
  successDark: "#22C55E",
  successLight: "#0F2419",
  successBorder: "#1A3D2B",

  danger: "#F87171",
  dangerDark: "#EF4444",
  dangerLight: "#2A1215",

  warning: "#FBBF24",
  warningDark: "#F59E0B",
  warningLight: "#2A1F0B",

  salud: "#4ADE80",
  estudio: "#EEA849",
  productividad: "#F46B45",

  heat0: "#2E1038",
  heat1: "#5C1C3E",
  heat2: "#C2410C",
  heat3: "#F46B45",
  heat4: "#EEA849",

  overlay: "rgba(20, 9, 29, 0.85)",
  shadow: "rgba(0, 0, 0, 0.5)",

  glowPrimary: "rgba(244, 107, 69, 0.35)",
  glowAccent: "rgba(238, 168, 73, 0.25)",
  gradientStart: "#2E1038",
  gradientEnd: "#231030",
  bentoBorder: "rgba(244, 107, 69, 0.2)",
  bentoHover: "rgba(244, 107, 69, 0.08)",
};

// Nivel 15 — Neón Rosa (oscuro, rosas/magentas)
export const NEON_PINK_COLORS: typeof LIGHT_COLORS = {
  primary: "#EC4899",
  primaryDark: "#BE185D",
  primaryLight: "#3A0F24",
  onPrimary: "#FFFFFF",

  accent: "#D946EF",
  accentDark: "#A21CAF",
  accentLight: "#2E0A33",
  onAccent: "#FFFFFF",

  bgApp: "#0F0510",
  surface: "#1A0A1C",
  surfaceElevated: "#241028",
  surfaceBento: "#160818",

  textPrimary: "#FCE7F3",
  textSecondary: "#B88FAD",

  border: "#2E142E",
  borderDark: "#45204A",

  success: "#4ADE80",
  successDark: "#22C55E",
  successLight: "#0F2419",
  successBorder: "#1A3D2B",

  danger: "#F87171",
  dangerDark: "#EF4444",
  dangerLight: "#2A1215",

  warning: "#FBBF24",
  warningDark: "#F59E0B",
  warningLight: "#2A1F0B",

  salud: "#4ADE80",
  estudio: "#D946EF",
  productividad: "#EC4899",

  heat0: "#241028",
  heat1: "#45204A",
  heat2: "#BE185D",
  heat3: "#EC4899",
  heat4: "#D946EF",

  overlay: "rgba(15, 0, 15, 0.85)",
  shadow: "rgba(0, 0, 0, 0.55)",

  glowPrimary: "rgba(236, 72, 153, 0.4)",
  glowAccent: "rgba(217, 70, 239, 0.3)",
  gradientStart: "#3A0F24",
  gradientEnd: "#1A0A1C",
  bentoBorder: "rgba(236, 72, 153, 0.25)",
  bentoHover: "rgba(236, 72, 153, 0.08)",
};

// ═══════════════════════════════════════════════════════
// MAPAS DE TEMAS
// ═══════════════════════════════════════════════════════

export const THEME_PALETTES = {
  light: LIGHT_COLORS,
  dark: DARK_COLORS,
  cyberBlue: CYBER_BLUE_COLORS,
  zen: ZEN_COLORS,
  forestNight: FOREST_COLORS,
  sunset: SUNSET_COLORS,
  neonPink: NEON_PINK_COLORS,
} as const;

export interface ThemeMeta {
  key: keyof typeof THEME_PALETTES;
  label: string;
  isDark: boolean;
  rewardLevel: number;
  preview: string;
}

export const THEME_META: ThemeMeta[] = [
  {
    key: "light",
    label: "Claro",
    isDark: false,
    rewardLevel: 0,
    preview: LIGHT_COLORS.primary,
  },
  {
    key: "dark",
    label: "Oscuro",
    isDark: true,
    rewardLevel: 0,
    preview: DARK_COLORS.primary,
  },
  {
    key: "cyberBlue",
    label: "Cyber Azul",
    isDark: true,
    rewardLevel: 3,
    preview: CYBER_BLUE_COLORS.accent,
  },
  {
    key: "zen",
    label: "Zen",
    isDark: false,
    rewardLevel: 5,
    preview: ZEN_COLORS.primary,
  },
  {
    key: "forestNight",
    label: "Bosque Nocturno",
    isDark: true,
    rewardLevel: 8,
    preview: FOREST_COLORS.primary,
  },
  {
    key: "sunset",
    label: "Atardecer",
    isDark: true,
    rewardLevel: 12,
    preview: SUNSET_COLORS.primary,
  },
  {
    key: "neonPink",
    label: "Neón Rosa",
    isDark: true,
    rewardLevel: 15,
    preview: NEON_PINK_COLORS.primary,
  },
];

export const COLORS = LIGHT_COLORS;

export const Spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  pill: 999,
} as const;

export const FontSize = {
  xxs: 8,
  xs: 10,
  sm: 11,
  md: 13,
  base: 15,
  lg: 18,
  xl: 22,
  xxl: 26,
  display: 64,
} as const;

export const FontWeight = {
  medium: "600" as const,
  bold: "700" as const,
  black: "800" as const,
  heavy: "900" as const,
};

export type ThemeColors = typeof LIGHT_COLORS;
