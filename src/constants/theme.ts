import "@/global.css";

export const LIGHT_COLORS = {
  // ─── Primarios (índigo) ───
  primary: "#4F46E5",
  primaryDark: "#3730A3",
  primaryLight: "#EEF2FF",

  // ─── Acento (cian) ───
  accent: "#0EA5E9",
  accentDark: "#0284C7",
  accentLight: "#E0F2FE",

  // ─── Fondos ───
  bgApp: "#F1F5F9",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  surfaceBento: "#FFFFFF",

  // ─── Texto ───
  textPrimary: "#0F172A",
  textSecondary: "#64748B",

  // ─── Bordes ───
  border: "#E2E8F0",
  borderDark: "#CBD5E1",

  // ─── Semánticos ───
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

  // ─── Categorías ───
  salud: "#10B981",
  estudio: "#6366F1",
  productividad: "#0EA5E9",

  // ─── Heatmap ───
  heat0: "#E2E8F0",
  heat1: "#C7D2FE",
  heat2: "#818CF8",
  heat3: "#4F46E5",
  heat4: "#10B981",

  // ─── Overlay ───
  overlay: "rgba(15, 23, 42, 0.6)",
  shadow: "rgba(15, 23, 42, 0.15)",

  // ─── Neo-Bento: glow & gradientes ───
  glowPrimary: "rgba(99, 102, 241, 0.25)",
  glowAccent: "rgba(249, 115, 22, 0.15)",
  gradientStart: "#EEF2FF",
  gradientEnd: "#FFFFFF",
  bentoBorder: "rgba(99, 102, 241, 0.15)",
  bentoHover: "rgba(99, 102, 241, 0.05)",
};

export const DARK_COLORS: typeof LIGHT_COLORS = {
  // ─── Primarios (índigo vibrante) ───
  primary: "#7C7FFF",
  primaryDark: "#5B5FE0",
  primaryLight: "#1F1D3F",

  // ─── Acento (cian eléctrico) ───
  accent: "#4DD9FF",
  accentDark: "#00B8E6",
  accentLight: "#0A2633",

  // ─── Fondos ───
  bgApp: "#0A0B0F",
  surface: "#15171E",
  surfaceElevated: "#1E2028",
  surfaceBento: "#141720",

  // ─── Texto ───
  textPrimary: "#E8EAED",
  textSecondary: "#8B8F9A",

  // ─── Bordes ───
  border: "#252831",
  borderDark: "#353945",

  // ─── Semánticos ───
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

  // ─── Categorías ───
  salud: "#4ADE80",
  estudio: "#818CF8",
  productividad: "#4DD9FF",

  // ─── Heatmap ───
  heat0: "#1E2028",
  heat1: "#3730A3",
  heat2: "#6366F1",
  heat3: "#8B8FFF",
  heat4: "#4ADE80",

  // ─── Overlay ───
  overlay: "rgba(0, 0, 0, 0.75)",
  shadow: "rgba(0, 0, 0, 0.4)",

  // ─── Neo-Bento: glow & gradientes ───
  glowPrimary: "rgba(124, 127, 255, 0.35)",
  glowAccent: "rgba(251, 191, 36, 0.25)",
  gradientStart: "#1F1D3F",
  gradientEnd: "#15171E",
  bentoBorder: "rgba(124, 127, 255, 0.2)",
  bentoHover: "rgba(124, 127, 255, 0.08)",
};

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
