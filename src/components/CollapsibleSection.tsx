import { ReactNode, useEffect, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import type { UiIconName } from "../constants/habitUiIcons";
import { useTheme } from "../hooks/useStyles";
import { UiIcon } from "./UiIcon";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface CollapsibleSectionProps {
  icon: UiIconName;
  iconColor?: string;
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  open?: boolean; // controlado
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

export const CollapsibleSection = ({
  icon,
  iconColor,
  title,
  summary,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  children,
}: CollapsibleSectionProps) => {
  const { colors } = useTheme();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  useEffect(() => {
    if (isControlled && onOpenChange) {
      // no-op: el consumidor controla
    }
  }, [isControlled, onOpenChange]);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const next = !open;
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: colors.border,
        borderBottomWidth: 4,
        borderBottomColor: colors.borderDark,
        marginBottom: 12,
        overflow: "hidden",
      }}
    >
      <TouchableOpacity
        onPress={toggle}
        activeOpacity={0.7}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          padding: 14,
        }}
      >
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: (iconColor || colors.primary) + "20",
            flexShrink: 0,
          }}
        >
          <UiIcon name={icon} size={16} color={iconColor || colors.primary} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "800",
              color: colors.textPrimary,
            }}
          >
            {title}
          </Text>
          {summary && (
            <Text
              style={{
                fontSize: 10,
                fontWeight: "600",
                color: colors.textSecondary,
                marginTop: 1,
              }}
              numberOfLines={1}
            >
              {summary}
            </Text>
          )}
        </View>
        <UiIcon
          name={open ? "chevronUp" : "chevronDown"}
          size={16}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {open && (
        <View
          style={{
            paddingHorizontal: 14,
            paddingBottom: 14,
            paddingTop: 4,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          {children}
        </View>
      )}
    </View>
  );
};
