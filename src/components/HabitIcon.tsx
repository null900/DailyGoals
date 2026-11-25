import { FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { DEFAULT_ICON } from "../constants/habitCustomization";
import { Habit } from "../types";

interface HabitIconProps {
  habit: Pick<Habit, "icon" | "iconSet">;
  size?: number;
  color?: string;
}

export const HabitIcon = ({ habit, size = 24, color }: HabitIconProps) => {
  const iconSet = habit.iconSet ?? DEFAULT_ICON.set;
  const iconName = habit.icon ?? DEFAULT_ICON.name;

  if (iconSet === "mci") {
    return (
      <MaterialCommunityIcons
        name={iconName as any}
        size={size}
        color={color}
      />
    );
  }

  return <FontAwesome5 name={iconName as any} size={size} color={color} />;
};
