import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import { Alert, Modal, Text, TouchableOpacity, View } from "react-native";
import { useStyles, useTheme } from "../../hooks/useStyles";
import { Habit, UserState } from "../../types";
import { exportData, importData } from "../../utils/exportImport";

interface DataManagementModalProps {
  visible: boolean;
  onClose: () => void;
  habits: Habit[];
  user: UserState;
  onImport: (habits: Habit[], user: UserState) => void;
}

export const DataManagementModal = ({
  visible,
  onClose,
  habits,
  user,
  onImport,
}: DataManagementModalProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    try {
      setBusy(true);
      await exportData(habits, user);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo exportar.");
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    try {
      setBusy(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const data = await importData(result.assets[0].uri);

      Alert.alert(
        "Importar datos",
        `Se importarán ${data.habits.length} hábitos. Se sobrescribirán los datos actuales. ¿Continuar?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Importar",
            style: "destructive",
            onPress: () => {
              onImport(data.habits, data.user);
              onClose();
              Alert.alert("¡Listo!", "Datos importados correctamente.");
            },
          },
        ],
      );
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo importar.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={s.overlay}>
        <View style={s.modalCard}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Datos</Text>
            <TouchableOpacity onPress={onClose} style={s.modalCloseBtn}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={[s.subtitle, { marginBottom: 16 }]}>
            Exporta tu progreso como respaldo o impórtalo en otro dispositivo.
          </Text>

          <TouchableOpacity
            style={[s.btnPrimary, busy && { opacity: 0.5 }]}
            onPress={handleExport}
            disabled={busy}
          >
            <Ionicons name="cloud-download" size={20} color="#FFF" />
            <Text style={s.btnPrimaryText}>Exportar mis datos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              s.btnSecondary,
              { marginTop: 10, borderColor: colors.primary },
              busy && { opacity: 0.5 },
            ]}
            onPress={handleImport}
            disabled={busy}
          >
            <Ionicons name="cloud-upload" size={20} color={colors.primary} />
            <Text style={[s.btnSecondaryText, { color: colors.primary }]}>
              Importar desde archivo
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
