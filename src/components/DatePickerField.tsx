import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../hooks/useStyles";
import { UiIcon } from "./UiIcon";

interface DatePickerFieldProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
}

const parseDate = (s?: string): Date => {
  if (!s) return new Date();
  return new Date(s + "T00:00:00");
};

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const displayDate = (s: string): string => {
  const d = parseDate(s);
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

export const DatePickerField = ({
  value,
  onChange,
  placeholder = "Sin fecha",
}: DatePickerFieldProps) => {
  const { colors } = useTheme();
  const [show, setShow] = useState(false);

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === "android") setShow(false);
    if (event.type === "dismissed") {
      setShow(false);
      return;
    }
    if (date) {
      onChange(formatDate(date));
      if (Platform.OS === "ios") setShow(false);
    }
  };

  return (
    <View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TouchableOpacity
          onPress={() => setShow(true)}
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            padding: 10,
            borderRadius: 10,
            borderWidth: 1.5,
            borderColor: colors.border,
            backgroundColor: colors.bgApp,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <UiIcon
              name="calendar"
              size={16}
              color={value ? colors.primary : colors.textSecondary}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "700",
                color: value ? colors.textPrimary : colors.textSecondary,
              }}
            >
              {value ? displayDate(value) : placeholder}
            </Text>
          </View>
          <UiIcon name="chevronDown" size={14} color={colors.textSecondary} />
        </TouchableOpacity>
        {value && (
          <TouchableOpacity
            onPress={() => onChange(undefined)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: colors.dangerLight,
              borderWidth: 1.5,
              borderColor: colors.danger + "50",
            }}
          >
            <UiIcon name="close" size={16} color={colors.danger} />
          </TouchableOpacity>
        )}
      </View>

      {show && (
        <DateTimePicker
          value={parseDate(value)}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleChange}
        />
      )}
    </View>
  );
};
