import { Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../hooks/useStyles";
import { Habit } from "../types";

interface RemindersSectionProps {
  habit: Habit;
  onEdit: () => void;
}

export const RemindersSection = ({ habit, onEdit }: RemindersSectionProps) => {
  const { colors } = useTheme();
  const r = habit.reminders;

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingVertical: 10,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "800",
              color: colors.textPrimary,
            }}
          >
            Recordatorio diario
          </Text>
          <Text
            style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}
          >
            {r?.dailyEnabled ? `A las ${r.dailyTime}` : "Desactivado"}
          </Text>
        </View>
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: r?.dailyEnabled ? colors.success : colors.border,
          }}
        />
      </View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingVertical: 10,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "800",
              color: colors.textPrimary,
            }}
          >
            Aviso si ayer no lo completé
          </Text>
          <Text
            style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}
          >
            {r?.dayBeforeEnabled ? "Activado" : "Desactivado"}
          </Text>
        </View>
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: r?.dayBeforeEnabled
              ? colors.success
              : colors.border,
          }}
        />
      </View>

      <TouchableOpacity
        onPress={onEdit}
        style={{
          marginTop: 8,
          paddingVertical: 10,
          borderRadius: 10,
          backgroundColor: colors.primaryLight,
          alignItems: "center",
        }}
      >
        <Text
          style={{ fontSize: 12, fontWeight: "800", color: colors.primary }}
        >
          Configurar avisos
        </Text>
      </TouchableOpacity>
    </View>
  );
};
