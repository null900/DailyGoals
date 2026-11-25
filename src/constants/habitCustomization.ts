
// ═══════════════════════════════════════════════
// ICONOS DISPONIBLES (curados, organizados)
// ═══════════════════════════════════════════════
export interface IconOption {
  set: "fa5" | "mci";
  name: string;
  label: string;
}

export const HABIT_ICONS: IconOption[] = [
  // Salud / cuerpo
  { set: "fa5", name: "running", label: "Correr" },
  { set: "fa5", name: "dumbbell", label: "Gym" },
  { set: "fa5", name: "bicycle", label: "Bici" },
  { set: "mci", name: "yoga", label: "Yoga" },
  { set: "mci", name: "water", label: "Agua" },
  { set: "mci", name: "food-apple", label: "Comer bien" },
  { set: "mci", name: "sleep", label: "Dormir" },
  { set: "mci", name: "pill", label: "Medicina" },

  // Mente / estudio
  { set: "fa5", name: "book", label: "Leer" },
  { set: "mci", name: "brain", label: "Meditar" },
  { set: "fa5", name: "pencil-alt", label: "Escribir" },
  { set: "mci", name: "school", label: "Estudiar" },
  { set: "mci", name: "language-python", label: "Programar" },
  { set: "mci", name: "translate", label: "Idiomas" },

  // Trabajo / productividad
  { set: "fa5", name: "briefcase", label: "Trabajo" },
  { set: "mci", name: "target", label: "Meta" },
  { set: "mci", name: "check-circle-outline", label: "Tarea" },
  { set: "fa5", name: "clipboard-list", label: "Lista" },
  { set: "mci", name: "calendar-check", label: "Planificar" },

  // Creatividad / ocio
  { set: "fa5", name: "palette", label: "Arte" },
  { set: "fa5", name: "music", label: "Música" },
  { set: "mci", name: "guitar-acoustic", label: "Instrumento" },
  { set: "mci", name: "camera", label: "Foto" },
  { set: "fa5", name: "gamepad", label: "Jugar" },

  // Casa / vida
  { set: "fa5", name: "home", label: "Casa" },
  { set: "mci", name: "broom", label: "Limpiar" },
  { set: "mci", name: "flower", label: "Plantas" },
  { set: "mci", name: "silverware-fork-knife", label: "Cocinar" },

  // Social / finanzas
  { set: "fa5", name: "users", label: "Social" },
  { set: "fa5", name: "heart", label: "Familia" },
  { set: "fa5", name: "piggy-bank", label: "Ahorrar" },
  { set: "fa5", name: "wallet", label: "Dinero" },

  // Otros
  { set: "fa5", name: "star", label: "Favorito" },
  { set: "fa5", name: "fire", label: "Racha" },
  { set: "mci", name: "lightbulb-on", label: "Idea" },
  { set: "fa5", name: "sun", label: "Mañana" },
  { set: "fa5", name: "moon", label: "Noche" },
];

// ═══════════════════════════════════════════════
// PALETA DE 8 COLORES POR HÁBITO
// ═══════════════════════════════════════════════
export type HabitColorKey =
  | "indigo"
  | "blue"
  | "green"
  | "teal"
  | "amber"
  | "orange"
  | "pink"
  | "purple";

export interface HabitColor {
  key: HabitColorKey;
  hex: string; // color base
  hexDark: string; // sombra 3D
  hexLight: string; // fondo suave (claro)
  hexLightDark: string; // fondo suave (oscuro)
  label: string;
}

export const HABIT_COLORS: HabitColor[] = [
  {
    key: "indigo",
    hex: "#4F46E5",
    hexDark: "#3730A3",
    hexLight: "#EEF2FF",
    hexLightDark: "#1F1D3F",
    label: "Índigo",
  },
  {
    key: "blue",
    hex: "#0EA5E9",
    hexDark: "#0284C7",
    hexLight: "#E0F2FE",
    hexLightDark: "#0A2633",
    label: "Azul",
  },
  {
    key: "green",
    hex: "#10B981",
    hexDark: "#059669",
    hexLight: "#D1FAE5",
    hexLightDark: "#0F2419",
    label: "Verde",
  },
  {
    key: "teal",
    hex: "#14B8A6",
    hexDark: "#0D9488",
    hexLight: "#CCFBF1",
    hexLightDark: "#0E2A28",
    label: "Turquesa",
  },
  {
    key: "amber",
    hex: "#F59E0B",
    hexDark: "#D97706",
    hexLight: "#FEF3C7",
    hexLightDark: "#2A1F0B",
    label: "Ámbar",
  },
  {
    key: "orange",
    hex: "#F97316",
    hexDark: "#EA580C",
    hexLight: "#FFEDD5",
    hexLightDark: "#2A150A",
    label: "Naranja",
  },
  {
    key: "pink",
    hex: "#EC4899",
    hexDark: "#DB2777",
    hexLight: "#FCE7F3",
    hexLightDark: "#2A0E1E",
    label: "Rosa",
  },
  {
    key: "purple",
    hex: "#A855F7",
    hexDark: "#9333EA",
    hexLight: "#F3E8FF",
    hexLightDark: "#231036",
    label: "Púrpura",
  },
];

// Helpers: dado un key, devuelve el color en el modo actual
export const getHabitColor = (
  key: string | undefined,
  isDark: boolean,
): HabitColor => {
  const found = HABIT_COLORS.find((c) => c.key === key);
  const color = found ?? HABIT_COLORS[0];
  return color;
};

export const getHabitColorHex = (
  key: string | undefined,
  isDark: boolean,
): string => {
  const color = getHabitColor(key, isDark);
  return isDark ? color.hex : color.hex;
};

export const getHabitColorLight = (
  key: string | undefined,
  isDark: boolean,
): string => {
  const color = getHabitColor(key, isDark);
  return isDark ? color.hexLightDark : color.hexLight;
};

// ═══════════════════════════════════════════════
// CATEGORÍAS POR DEFECTO
// ═══════════════════════════════════════════════
export const DEFAULT_CATEGORIES = ["Salud", "Estudio", "Productividad"];

// ═══════════════════════════════════════════════
// ICONO Y COLOR POR DEFECTO (para hábitos antiguos)
// ═══════════════════════════════════════════════
export const DEFAULT_ICON: IconOption = HABIT_ICONS[0];
export const DEFAULT_COLOR_KEY = "indigo";

// Helper: buscar un icono por set+name
export const findIcon = (
  set: "fa5" | "mci",
  name: string,
): IconOption | undefined => {
  return HABIT_ICONS.find((i) => i.set === set && i.name === name);
};
