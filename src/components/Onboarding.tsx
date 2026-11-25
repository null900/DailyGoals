import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../constants/theme";

interface OnboardingProps {
  onFinish: (name: string) => void;
}

type Slide =
  | { type: "intro"; icon: any; title: string; description: string }
  | { type: "name" }
  | { type: "features"; icon: any; title: string; description: string };

const SLIDES: Slide[] = [
  {
    type: "intro",
    icon: "checkmark-done-circle",
    title: "Bienvenido a DailyGoals",
    description:
      "Crea hábitos, completa objetivos y sube de nivel cada día. Tu rutina, gamificada.",
  },
  { type: "name" },
  {
    type: "features",
    icon: "flame",
    title: "Construye tu racha",
    description:
      "Completa al menos un hábito al día para mantener tu racha. Los descansos no la rompen.",
  },
];

export const Onboarding = ({ onFinish }: OnboardingProps) => {
  const [index, setIndex] = useState(0);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const handleNext = () => {
    if (slide.type === "name") {
      const trimmed = name.trim();
      if (!trimmed) {
        setError("Escribe tu nombre para continuar");
        return;
      }
      if (trimmed.length > 30) {
        setError("Máximo 30 caracteres");
        return;
      }
      setError(null);
    }
    if (isLast) {
      onFinish(name.trim() || "Campeón");
    } else {
      setIndex((i) => i + 1);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons
          name={slide.type === "name" ? "person" : slide.icon}
          size={60}
          color="#FFF"
        />
      </View>

      {slide.type === "name" ? (
        <>
          <Text style={styles.title}>¿Cómo te llamas?</Text>
          <Text style={styles.description}>
            Usaremos tu nombre para personalizar la experiencia.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Tu nombre"
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={name}
            onChangeText={(v) => {
              setName(v);
              if (error) setError(null);
            }}
            autoFocus
            maxLength={30}
          />
          {error && <Text style={styles.errorText}>{error}</Text>}
        </>
      ) : (
        <>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>
        </>
      )}

      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={handleNext}>
        <Text style={styles.buttonText}>
          {isLast ? "Empezar" : "Continuar"}
        </Text>
        <Ionicons name="arrow-forward" size={18} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  iconWrap: {
    width: 120,
    height: 120,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
    borderBottomWidth: 5,
    borderBottomColor: "rgba(0,0,0,0.15)",
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#FFF",
    textAlign: "center",
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    fontWeight: "600",
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  input: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    marginBottom: 8,
    textAlign: "center",
  },
  errorText: {
    color: "#FDE047",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 16,
  },
  dots: {
    flexDirection: "row",
    gap: 8,
    marginTop: 24,
    marginBottom: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  dotActive: {
    backgroundColor: "#FFF",
    width: 24,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    borderBottomWidth: 5,
    borderBottomColor: COLORS.accentDark,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 16,
  },
});
