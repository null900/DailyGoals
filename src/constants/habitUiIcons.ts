import {
    FontAwesome5,
    Ionicons,
    MaterialCommunityIcons,
} from "@expo/vector-icons";
import { ComponentProps } from "react";

type FA5Name = ComponentProps<typeof FontAwesome5>["name"];
type MCIName = ComponentProps<typeof MaterialCommunityIcons>["name"];
type IoniconsName = ComponentProps<typeof Ionicons>["name"];

export type UiIconName =
  | "milestone"
  | "plan"
  | "journal"
  | "minVersion"
  | "reminders"
  | "values"
  | "resist"
  | "tools"
  | "nextStep"
  | "perfectDay"
  | "trophy"
  | "calendar"
  | "menu"
  | "check"
  | "plus"
  | "arrowLeft"
  | "arrowRight"
  | "pencil"
  | "close"
  | "lock"
  | "lockOpen"
  | "chevronDown"
  | "chevronUp"
  | "clock"
  | "flame"
  | "layers"
  | "stats";

type IconDef =
  | { set: "fa5"; name: FA5Name }
  | { set: "mci"; name: MCIName }
  | { set: "ionicons"; name: IoniconsName };

export const UI_ICONS: Record<UiIconName, IconDef> = {
  milestone: { set: "mci", name: "target" },
  plan: { set: "mci", name: "clipboard-list-outline" },
  journal: { set: "mci", name: "notebook-outline" },
  minVersion: { set: "mci", name: "lightning-bolt" },
  reminders: { set: "mci", name: "bell-outline" },
  values: { set: "mci", name: "chart-line" },
  resist: { set: "mci", name: "shield-outline" },
  tools: { set: "mci", name: "tools" },
  nextStep: { set: "mci", name: "arrow-right-bold" },
  perfectDay: { set: "mci", name: "party-popper" },
  trophy: { set: "mci", name: "trophy-outline" },
  calendar: { set: "mci", name: "calendar" },
  menu: { set: "mci", name: "dots-vertical" },
  check: { set: "ionicons", name: "checkmark" },
  plus: { set: "ionicons", name: "add" },
  arrowLeft: { set: "ionicons", name: "arrow-back" },
  arrowRight: { set: "ionicons", name: "arrow-forward" },
  pencil: { set: "ionicons", name: "pencil" },
  close: { set: "ionicons", name: "close" },
  lock: { set: "ionicons", name: "lock-closed" },
  lockOpen: { set: "ionicons", name: "lock-open" },
  chevronDown: { set: "ionicons", name: "chevron-down" },
  chevronUp: { set: "ionicons", name: "chevron-up" },
  clock: { set: "ionicons", name: "time-outline" },
  flame: { set: "ionicons", name: "flame" },
  layers: { set: "mci", name: "layers" },
  stats: { set: "mci", name: "chart-bar" },
};
