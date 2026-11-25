import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Habit, UserState } from "../types";

interface BackupData {
  version: number;
  exportedAt: string;
  habits: Habit[];
  user: UserState;
}

const BACKUP_VERSION = 1;

export const exportData = async (
  habits: Habit[],
  user: UserState,
): Promise<void> => {
  const backup: BackupData = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    habits,
    user,
  };

  const json = JSON.stringify(backup, null, 2);
  const filename = `dailygoals-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  // Nueva API: File + Paths.cache
  const file = new File(Paths.cache, filename);
  file.write(json);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      dialogTitle: "Exportar mis datos",
    });
  } else {
    throw new Error("Compartir no está disponible en este dispositivo");
  }
};

export const importData = async (
  fileUri: string,
): Promise<{ habits: Habit[]; user: UserState }> => {
  // Nueva API: leer archivo desde URI
  const file = new File(fileUri);
  const json = file.textSync(); // o await file.text()
  const parsed = JSON.parse(json) as BackupData;

  if (!parsed.habits || !parsed.user) {
    throw new Error("Archivo de backup inválido");
  }

  return {
    habits: parsed.habits,
    user: parsed.user,
  };
};
