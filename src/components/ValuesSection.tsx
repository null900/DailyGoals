import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTheme } from "../hooks/useStyles";
import { Habit } from "../types";
import { UiIcon } from "./UiIcon";

interface ValuesSectionProps {
  habit: Habit;
  onUpdate: (updated: Habit) => void;
}

export const ValuesSection = ({ habit, onUpdate }: ValuesSectionProps) => {
  const { colors } = useTheme();
  const [value, setValue] = useState(
    habit.values?.lastValue !== undefined ? String(habit.values.lastValue) : "",
  );

  const unit = habit.values?.unit ?? "kg";

  const handleSave = () => {
    const n = parseFloat(value.replace(",", "."));
    if (isNaN(n)) return;
    onUpdate({
      ...habit,
      values: { unit, lastValue: n },
    });
  };

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginTop: 8,
          alignItems: "center",
        }}
      >
        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder="--"
          placeholderTextColor={colors.textSecondary}
          keyboardType="decimal-pad"
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.bgApp,
            borderWidth: 1.5,
            borderColor: colors.border,
            color: colors.textPrimary,
            fontSize: 14,
            fontWeight: "800",
          }}
        />
        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 10,
            backgroundColor: colors.bgApp,
            borderWidth: 1.5,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "800",
              color: colors.textSecondary,
            }}
          >
            {unit}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleSave}
          style={{
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 10,
            backgroundColor: colors.primary,
          }}
        >
          <UiIcon name="check" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>

      {habit.values?.lastValue !== undefined && (
        <View
          style={{
            marginTop: 10,
            padding: 10,
            borderRadius: 10,
            backgroundColor: colors.bgApp,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
          }}
        >
          <UiIcon name="values" size={14} color={colors.primary} />
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: colors.textPrimary,
            }}
          >
            Último valor:{" "}
            <Text style={{ color: colors.primary, fontWeight: "900" }}>
              {habit.values.lastValue} {unit}
            </Text>
          </Text>
        </View>
      )}
    </View>
  );
};
