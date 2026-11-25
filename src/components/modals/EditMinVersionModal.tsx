import { useEffect, useState } from "react";
import {
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useTheme } from "../../hooks/useStyles";
import { UiIcon } from "../UiIcon";

interface EditMinVersionModalProps {
  visible: boolean;
  initialMinutes: number;
  onClose: () => void;
  onSave: (minutes: number) => void;
}

export const EditMinVersionModal = ({
  visible,
  initialMinutes,
  onClose,
  onSave,
}: EditMinVersionModalProps) => {
  const { colors } = useTheme();
  const [minutes, setMinutes] = useState(String(initialMinutes));

  useEffect(() => {
    if (visible) setMinutes(String(initialMinutes));
  }, [visible, initialMinutes]);

  const handleSave = () => {
    const n = parseInt(minutes, 10);
    if (!n || n < 1 || n > 60) return;
    onSave(n);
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
                Versión corta
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Plan B para días con poco tiempo
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.bgApp }]}
            >
              <UiIcon name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View
            style={{
              padding: 10,
              borderRadius: 10,
              backgroundColor: colors.primaryLight,
              marginBottom: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <UiIcon name="minVersion" size={16} color={colors.primary} />
            <Text
              style={{
                flex: 1,
                fontSize: 11,
                fontWeight: "600",
                color: colors.primary,
                lineHeight: 16,
              }}
            >
              Da la mitad de XP pero mantiene la racha.
            </Text>
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            MINUTOS DE LA VERSIÓN CORTA
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.bgApp,
                color: colors.textPrimary,
                borderColor: colors.border,
              },
            ]}
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="numeric"
            placeholder="5"
            placeholderTextColor={colors.textSecondary}
            autoFocus
          />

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
  label: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    fontSize: 13,
    fontWeight: "700",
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
