export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface HabitFormData {
  title: string;
  type: "binary" | "counter" | "timer";
  goal: string;
  unit: string;
  step: string;
  minutes: string;
}

export const validateHabitForm = (data: HabitFormData): ValidationResult => {
  const errors: Record<string, string> = {};

  // Título
  if (!data.title.trim()) {
    errors.title = "El título es obligatorio";
  } else if (data.title.trim().length > 60) {
    errors.title = "Máximo 60 caracteres";
  }

  // Counter
  if (data.type === "counter") {
    const goal = parseInt(data.goal, 10);
    const step = parseInt(data.step, 10);

    if (!Number.isFinite(goal) || goal <= 0) {
      errors.goal = "La meta debe ser mayor que 0";
    } else if (goal > 1_000_000) {
      errors.goal = "Máximo 1,000,000";
    }

    if (!Number.isFinite(step) || step <= 0) {
      errors.step = "El incremento debe ser mayor que 0";
    } else if (Number.isFinite(goal) && step > goal) {
      errors.step = "El incremento no puede superar la meta";
    }

    if (!data.unit.trim()) {
      errors.unit = "La unidad es obligatoria";
    } else if (data.unit.trim().length > 10) {
      errors.unit = "Máximo 10 caracteres";
    }
  }

  // Timer
  if (data.type === "timer") {
    const minutes = parseInt(data.minutes, 10);
    if (!Number.isFinite(minutes) || minutes <= 0) {
      errors.minutes = "La duración debe ser mayor que 0";
    } else if (minutes > 180) {
      errors.minutes = "Máximo 180 minutos (3 h)";
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
};
