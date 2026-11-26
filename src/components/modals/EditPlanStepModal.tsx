import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../hooks/useStyles";
import { PlanStep } from "../../types";
import { DatePickerField } from "../DatePickerField";
import { UiIcon } from "../UiIcon";

interface EditPlanStepModalProps {
  visible: boolean;
  step: PlanStep | null;
  onClose: () => void;
  onSave: (step: PlanStep) => void;
}

export const EditPlanStepModal = ({
  visible,
  step,
  onClose,
  onSave,
}: EditPlanStepModalProps) => {
  const { colors } = useTheme();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState<string | undefined>(undefined);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (step) {
      setTitle(step.title);
      setDate(step.dueDate);
      setNote(step.note ?? "");
    }
  }, [step]);

  const handleSave = () => {
    if (!step || !title.trim()) return;
    onSave({
      ...step,
      title: title.trim(),
      dueDate: date,
      note: note.trim() || undefined,
    });
  };

  if (!step) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={styles.kav}
          behavior={Platform.OS === "android" ? "height" : "padding"}
        >
          <View
            style={[styles.card, { backgroundColor: colors.surfaceElevated }]}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.header}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>
                  Editar paso
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.closeBtn, { backgroundColor: colors.bgApp }]}
                >
                  <UiIcon name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                TÍTULO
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
                value={title}
                onChangeText={setTitle}
              />

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                FECHA LÍMITE
              </Text>
              <DatePickerField
                value={date}
                onChange={setDate}
                placeholder="Sin fecha límite"
              />

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                NOTA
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
                value={note}
                onChangeText={setNote}
                multiline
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
                <Text style={styles.saveText}>Guardar cambios</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.6)",
  },
  kav: {
    flex: 1,
    justifyContent: "flex-end",
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 30,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 16, fontWeight: "900" },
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
    minHeight: 60,
    textAlignVertical: "top",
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
