import { Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../hooks/useStyles";
import { UiIcon, UiIconName } from "./UiIcon";

interface FloatingDockProps {
  active: "habits" | "stats";
  onSelect: (tab: "habits" | "stats") => void;
  onAdd: () => void;
}

export const FloatingDock = ({
  active,
  onSelect,
  onAdd,
}: FloatingDockProps) => {
  const { colors } = useTheme();

  return (
    <View
      style={{
        position: "absolute",
        bottom: 16,
        left: 20,
        right: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.surface,
        borderRadius: 28,
        borderWidth: 1.5,
        borderColor: colors.border,
        paddingHorizontal: 8,
        paddingVertical: 8,
        shadowColor: colors.primary,
        shadowOpacity: 0.2,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 12,
      }}
    >
      <DockButton
        active={active === "habits"}
        icon="plan"
        label="Hábitos"
        onPress={() => onSelect("habits")}
      />

      <TouchableOpacity
        onPress={onAdd}
        activeOpacity={0.85}
        style={{
          width: 48,
          height: 48,
          borderRadius: 16,
          backgroundColor: colors.primary,
          justifyContent: "center",
          alignItems: "center",
          borderWidth: 2,
          borderColor: colors.primaryDark,
          shadowColor: colors.primary,
          shadowOpacity: 0.5,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 8,
          marginHorizontal: 6,
        }}
      >
        <UiIcon name="plus" size={24} color={colors.onPrimary} />
      </TouchableOpacity>

      <DockButton
        active={active === "stats"}
        icon="stats"
        label="Stats"
        onPress={() => onSelect("stats")}
      />
    </View>
  );
};

const DockButton = ({
  active,
  icon,
  label,
  onPress,
}: {
  active: boolean;
  icon: UiIconName;
  label: string;
  onPress: () => void;
}) => {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 18,
        backgroundColor: active ? colors.primaryLight : "transparent",
      }}
    >
      <UiIcon
        name={icon}
        size={18}
        color={active ? colors.primary : colors.textSecondary}
      />
      <Text
        style={{
          fontSize: 12,
          fontWeight: "800",
          color: active ? colors.primary : colors.textSecondary,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};
