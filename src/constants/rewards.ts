import { ThemePreference } from "../types";

export interface ThemeReward {
  level: number;
  themeKey: Exclude<ThemePreference, "system">;
  title: string;
  description: string;
}

export const THEME_REWARDS: ThemeReward[] = [
  {
    level: 3,
    themeKey: "cyberBlue",
    title: "Tema Cyber Azul",
    description:
      "Fondo oscuro con acentos azul neón. Para los que van a fondo.",
  },
  {
    level: 5,
    themeKey: "zen",
    title: "Tema Zen",
    description: "Verdes suaves y luz natural. Calma para tu día a día.",
  },
  {
    level: 8,
    themeKey: "forestNight",
    title: "Tema Bosque Nocturno",
    description:
      "Verde esmeralda profundo con acentos lima. Naturaleza de noche.",
  },
  {
    level: 12,
    themeKey: "sunset",
    title: "Tema Atardecer",
    description: "Violeta crepuscular y dorado cálido. Como ver el sol caer.",
  },
  {
    level: 15,
    themeKey: "neonPink",
    title: "Tema Neón Rosa",
    description:
      "Rosas y magentas eléctricos. Para los que no pasan desapercibidos.",
  },
];

export const getRewardForLevel = (level: number): ThemeReward | null =>
  THEME_REWARDS.find((r) => r.level === level) ?? null;
