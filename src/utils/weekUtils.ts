// Devuelve la fecha del lunes de la semana actual en formato YYYY-MM-DD
export const weekStartKey = (d: Date = new Date()): string => {
  const date = new Date(d);
  const day = date.getDay();
  // Lunes = 1, domingo = 0. Queremos que el lunes sea inicio.
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day2 = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day2}`;
};

// Dado un hábito semanal, devuelve si ya cumplió su meta esta semana
export const isWeeklyGoalMet = (
  completionsThisWeek: number,
  targetPerWeek?: number,
): boolean => {
  if (!targetPerWeek) return completionsThisWeek > 0;
  return completionsThisWeek >= targetPerWeek;
};
