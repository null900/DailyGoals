import { DayLog } from "../types";

export const todayKey = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const yesterdayKey = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
};

export const lastNDays = (n: number): string[] => {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(todayKey(d));
  }
  return out;
};

export const xpForLevel = (level: number): number => 100 + (level - 1) * 50;

export const upsertTodayLog = (
  history: DayLog[],
  completed: number,
  total: number,
  xpEarned: number,
  wasRestDay?: boolean,
): DayLog[] => {
  const today = todayKey();
  const idx = history.findIndex((h) => h.date === today);

  if (idx === -1) {
    return [
      ...history,
      { date: today, completed, total, xpEarned, wasRestDay },
    ];
  }

  const copy = [...history];
  copy[idx] = {
    date: today,
    completed,
    total,
    xpEarned,
    wasRestDay: wasRestDay ?? copy[idx].wasRestDay,
  };
  return copy;
};

// Devuelve true si puede usar un día de descanso hoy
// Regla: 1 por semana (7 días desde el último uso)
export const canUseRestDay = (lastRestDayDate: string | null): boolean => {
  if (!lastRestDayDate) return true;
  const today = new Date();
  const last = new Date(lastRestDayDate);
  const diffDays = Math.floor(
    (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24),
  );
  return diffDays >= 7;
};
