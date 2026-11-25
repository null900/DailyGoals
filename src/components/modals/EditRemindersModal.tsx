import { useEffect, useState } from "react";
import {
  Modal,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../hooks/useStyles";
import { RemindersConfig } from "../../types";
import { TimePickerField } from "../TimePickerField";
import { UiIcon } from "../UiIcon";

interface EditRemindersModalProps {
  visible: boolean;
  initial: RemindersConfig;
  onClose: () => void;
  onSave: (config: RemindersConfig) => void;
}

export const EditRemindersModal = ({
  visible,
  initial,
  onClose,
  onSave,
}: EditRemindersModalProps) => {
  const { colors } = useTheme();
  const [dailyEnabled, setDailyEnabled] = useState(initial.dailyEnabled);
  const [dailyTime, setDailyTime] = useState<string | undefined>(
    initial.dailyTime,
  );
  const [dayBeforeEnabled, setDayBeforeEnabled] = useState(
    initial.dayBeforeEnabled,
  );

  useEffect(() => {
    if (visible) {
      setDailyEnabled(initial.dailyEnabled);
      setDailyTime(initial.dailyTime);
      setDayBeforeEnabled(initial.dayBeforeEnabled);
    }
  }, [visible, initial]);

  const handleSave = () => {
    onSave({
      dailyEnabled,
      dailyTime: dailyTime || "19:00",
      dayBeforeEnabled,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View
          style={[styles.card, { backgroundColor: colors.surfaceElevated }]}
        >
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Avisos
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Recordatorios configurables
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.bgApp }]}
            >
              <UiIcon name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                Recordatorio diario
              </Text>
              <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                Un empujón a la hora que elijas
              </Text>
            </View>
            <Switch
              value={dailyEnabled}
              onValueChange={setDailyEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>

          {dailyEnabled && (
            <View style={{ marginTop: 10 }}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                HORA
              </Text>
              <TimePickerField
                value={dailyTime}
                onChange={(v) => setDailyTime(v ?? "19:00")}
              />
            </View>
          )}

          <View
            style={[
              styles.row,
              { marginTop: 12, borderBottomColor: colors.border },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                Aviso si ayer no lo completé
              </Text>
              <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                Un recordatorio extra al día siguiente
              </Text>
            </View>
            <Switch
              value={dayBeforeEnabled}
              onValueChange={setDayBeforeEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>

          <TouchableOpacity
            onPress={handleSave}
            style={[
              styles.saveBtn,
              {
                backgroundColor: colors.primary,
                borderBottomColor: colors.primaryDark,
              },
            ]}
          >
            <Text style={styles.saveText}>Guardar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.6)",
    justifyContent: "flex-end",
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 30,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: { fontSize: 16, fontWeight: "900" },
  subtitle: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  rowTitle: { fontSize: 13, fontWeight: "800" },
  rowDesc: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  label: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 12,
  },
  saveBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
    borderBottomWidth: 3,
  },
  saveText: { color: "#FFF", fontWeight: "900", fontSize: 13 },
});
