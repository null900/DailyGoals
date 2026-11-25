import {
    FontAwesome5,
    Ionicons,
    MaterialCommunityIcons,
} from "@expo/vector-icons";
import { UI_ICONS, UiIconName } from "../constants/habitUiIcons";

interface UiIconProps {
  name: UiIconName;
  size?: number;
  color?: string;
}

export const UiIcon = ({ name, size = 20, color = "#000" }: UiIconProps) => {
  const def = UI_ICONS[name];
  if (!def) return null;

  if (def.set === "fa5") {
    return <FontAwesome5 name={def.name} size={size} color={color} />;
  }
  if (def.set === "mci") {
    return <MaterialCommunityIcons name={def.name} size={size} color={color} />;
  }
  return <Ionicons name={def.name} size={size} color={color} />;
};

export type { UiIconName } from "../constants/habitUiIcons";
