import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";

interface NotificationSettingsProps {
  visible: boolean;
  onClose: () => void;
  enabled: boolean;
  hour: number;
  minute: number;
  streakWarningEnabled: boolean;
  onChange: (settings: {
    enabled: boolean;
    hour: number;
    minute: number;
    streakWarningEnabled: boolean;
  }) => void;
}

export const NotificationSettings = ({
  visible,
  onClose,
  enabled,
  hour,
  minute,
  streakWarningEnabled,
  onChange,
}: NotificationSettingsProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const [localEnabled, setLocalEnabled] = useState(enabled);
  const [localHour, setLocalHour] = useState(hour);
  const [localMinute, setLocalMinute] = useState(minute);
  const [localStreakWarning, setLocalStreakWarning] =
    useState(streakWarningEnabled);

  useEffect(() => {
    if (visible) {
      setLocalEnabled(enabled);
      setLocalHour(hour);
      setLocalMinute(minute);
      setLocalStreakWarning(streakWarningEnabled);
    }
  }, [visible, enabled, hour, minute, streakWarningEnabled]);

  const handleSave = async () => {
    try {
      onChange({
        enabled: localEnabled,
        hour: localHour,
        minute: localMinute,
        streakWarningEnabled: localStreakWarning,
      });
      onClose();
    } catch {
      Alert.alert("Error", "No se pudieron guardar los ajustes.");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={s.overlay}>
        <View style={s.modalCard}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Notificaciones</Text>
            <TouchableOpacity onPress={onClose} style={s.modalCloseBtn}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Recordatorio diario</Text>
              <Text style={s.subtitle}>
                Un recordatorio a la hora que elijas
              </Text>
            </View>
            <Switch
              value={localEnabled}
              onValueChange={setLocalEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>

          {localEnabled && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                paddingVertical: 16,
                backgroundColor: colors.bgApp,
                borderRadius: 12,
                marginTop: 10,
              }}
            >
              <TouchableOpacity
                style={[
                  s.btnIcon,
                  {
                    width: 36,
                    height: 36,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setLocalHour((h) => (h - 1 + 24) % 24)}
              >
                <Ionicons
                  name="chevron-back"
                  size={18}
                  color={colors.primary}
                />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: FontSize.xl,
                  fontWeight: FontWeight.heavy,
                  color: colors.primary,
                  fontVariant: ["tabular-nums"],
                  marginHorizontal: 8,
                }}
              >
                {String(localHour).padStart(2, "0")}:
                {String(localMinute).padStart(2, "0")}
              </Text>
              <TouchableOpacity
                style={[
                  s.btnIcon,
                  {
                    width: 36,
                    height: 36,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setLocalHour((h) => (h + 1) % 24)}
              >
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.primary}
                />
              </TouchableOpacity>
              <View style={{ width: 12 }} />
              <TouchableOpacity
                style={[
                  s.btnIcon,
                  {
                    width: 36,
                    height: 36,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setLocalMinute((m) => (m - 5 + 60) % 60)}
              >
                <Text
                  style={{
                    fontSize: FontSize.sm,
                    fontWeight: FontWeight.black,
                    color: colors.primary,
                  }}
                >
                  -5
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  s.btnIcon,
                  {
                    width: 36,
                    height: 36,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setLocalMinute((m) => (m + 5) % 60)}
              >
                <Text
                  style={{
                    fontSize: FontSize.sm,
                    fontWeight: FontWeight.black,
                    color: colors.primary,
                  }}
                >
                  +5
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Aviso de racha en peligro</Text>
              <Text style={s.subtitle}>
                A las 20:00 si no has completado nada
              </Text>
            </View>
            <Switch
              value={localStreakWarning}
              onValueChange={setLocalStreakWarning}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>

          <TouchableOpacity
            style={[s.btnPrimary, { marginTop: 20 }]}
            onPress={handleSave}
          >
            <Text style={s.btnPrimaryText}>Guardar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
