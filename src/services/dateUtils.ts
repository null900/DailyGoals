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

//export const xpForLevel = (level: number): number => 100 + (level - 1) * 50;
export const xpForLevel = (level: number): number => {
  return 10;
};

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

// ═══════════════════════════════════════════════════════
// SEMANA (lunes a domingo)
// ═══════════════════════════════════════════════════════

// Devuelve el lunes de la semana de `date` (YYYY-MM-DD).
export const startOfWeekKey = (date: Date = new Date()): string => {
  const d = new Date(date);
  const day = d.getDay(); // 0=domingo, 1=lunes...
  const diff = day === 0 ? -6 : 1 - day; // mover al lunes
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return todayKey(d);
};

// Devuelve el lunes de la semana pasada (YYYY-MM-DD).
export const startOfLastWeekKey = (date: Date = new Date()): string => {
  const d = new Date(date);
  d.setDate(d.getDate() - 7);
  return startOfWeekKey(d);
};

// Devuelve los 7 días (YYYY-MM-DD) de la semana que empieza en `mondayKey`.
export const daysOfWeek = (mondayKey: string): string[] => {
  const [y, m, d] = mondayKey.split("-").map(Number);
  const base = new Date(y, m - 1, d);
  const out: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(base);
    cur.setDate(base.getDate() + i);
    out.push(todayKey(cur));
  }
  return out;
};
