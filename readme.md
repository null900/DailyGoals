# Guía rápida: dónde tocar cada cosa

Con la nueva arquitectura, todo lo visual se controla desde **3 archivos**. Aquí tienes la chuleta:

---

## Los 3 archivos que controlan todo el diseño

### 1. `constants/theme.ts` → **PALETA DE COLORES + TOKENS**

Aquí van:

- **Colores** de la paleta clara y oscura (`LIGHT_COLORS`, `DARK_COLORS`)
- **Spacing** (márgenes y paddings: `xs`, `sm`, `md`, `lg`, `xl`, `xxl`)
- **Radius** (bordes redondeados: `sm`, `md`, `lg`, `xl`, `xxl`)
- **FontSize** (tamaños de texto)
- **FontWeight** (pesos: medium, bold, black, heavy)

**Ejemplo**: si quieres que el verde de "completado" sea más suave en oscuro:

```ts
DARK_COLORS: {
  successLight: "#0F2419",  // ← cambias esto
}
```

Afecta **todos los hábitos completados en toda la app**.

**Ejemplo**: si quieres más espacio entre elementos:

```ts
Spacing: {
  md: 20,  // antes era 16
}
```

Afecta **todos los paddings que usan `Spacing.md`**.

---

### 2. `hooks/useStyles.ts` → **ESTILOS DE COMPONENTES**

Aquí van los estilos con nombre semántico (`card`, `btnPrimary`, `chip`, `title`, `input`, `modalCard`, etc.).

**Ejemplo**: si quieres que las cards tengan más borde redondeado:

```ts
card: {
  borderRadius: Radius.xxl,  // antes Radius.lg
  // resto igual
}
```

Afecta **todas las cards de la app**.

**Ejemplo**: si quieres que los botones primarios sean más altos:

```ts
btnPrimary: {
  paddingVertical: 18,  // antes 14
  // resto igual
}
```

Afecta **todos los botones primarios**.

**Ejemplo**: si quieres añadir un estilo nuevo para usar en varios componentes:

```ts
// Añades al final del StyleSheet.create:
warningBox: {
  backgroundColor: colors.dangerLight,
  padding: Spacing.md,
  borderRadius: Radius.md,
  borderWidth: 2,
  borderColor: colors.danger,
},
```

Luego en cualquier componente:

```tsx
<View style={s.warningBox}>
```

---

### 3. `contexts/ThemeContext.tsx` → **LÓGICA DEL MODO OSCURO**

**Solo lo tocas si quieres cambiar cómo se decide el tema**. Ejemplo: si mañana quieres añadir un tema "sepia", o "auto según la hora del día". Para el 99% de cambios de diseño, **no necesitas tocar este archivo**.

---

## Tabla de referencia: "quiero cambiar X, ¿dónde?"

| Quiero cambiar…              | Archivo              | Clave / propiedad                            |
| ---------------------------- | -------------------- | -------------------------------------------- |
| Color de fondo de la app     | `constants/theme.ts` | `bgApp`                                      |
| Color de las cards           | `constants/theme.ts` | `surface`                                    |
| Color del texto principal    | `constants/theme.ts` | `textPrimary`                                |
| Color del botón primario     | `constants/theme.ts` | `primary`                                    |
| Verde de "completado"        | `constants/theme.ts` | `successLight` / `successBorder` / `success` |
| Radio de TODAS las cards     | `hooks/useStyles.ts` | `card.borderRadius`                          |
| Padding de TODOS los botones | `hooks/useStyles.ts` | `btnPrimary.paddingVertical`                 |
| Tamaño de los títulos        | `constants/theme.ts` | `FontSize.xl`                                |
| Peso de la fuente de títulos | `constants/theme.ts` | `FontWeight.heavy`                           |
| Espacio entre secciones      | `constants/theme.ts` | `Spacing.md`                                 |
| Borde de las cards           | `hooks/useStyles.ts` | `card.borderWidth`                           |
| Sombra 3D de botones         | `hooks/useStyles.ts` | `btnPrimary.borderBottomWidth`               |
| Altura del bottom nav        | `hooks/useStyles.ts` | `bottomNav.height`                           |
| Tamaño del FAB               | `hooks/useStyles.ts` | `fab.width` / `fab.height`                   |
| Color del heatmap (niveles)  | `constants/theme.ts` | `heat0` … `heat4`                            |
| Overlay de modales           | `constants/theme.ts` | `overlay`                                    |
| Estilo de chips (filtros)    | `hooks/useStyles.ts` | `chip`                                       |
| Estilo de inputs             | `hooks/useStyles.ts` | `input`                                      |
| Estilo de badges             | `hooks/useStyles.ts` | `badgeCategory` / `badgeXp`                  |

---

## Ejemplos prácticos

### Ejemplo 1: "Quiero que los botones sean más redondos"

`hooks/useStyles.ts`:

```ts
btnPrimary: {
  borderRadius: Radius.pill,  // antes Radius.md
  // resto igual
}
```

Listo. Todos los botones primarios (submit, "Reclamar recompensa", etc.) son pill.

### Ejemplo 2: "Quiero que el verde de completado sea más vibrante en oscuro"

`constants/theme.ts`:

```ts
DARK_COLORS: {
  success: "#22D3EE",  // antes #4ADE80, ahora cían... no, verde más vivo
  success: "#00FF88",  // más brillante
}
```

Todos los checks y cards completadas cambian.

### Ejemplo 3: "Quiero añadir un nuevo estilo para 'destacado'"

`hooks/useStyles.ts`:

```ts
// Añades al final:
highlight: {
  backgroundColor: colors.accentLight,
  padding: Spacing.sm,
  borderRadius: Radius.md,
  borderWidth: 2,
  borderColor: colors.accent,
},
```

En cualquier componente:

```tsx
const s = useStyles();
// ...
<View style={s.highlight}>
```

### Ejemplo 4: "Quiero un estilo solo en un componente (no global)"

Si es algo **muy específico** de un componente que no quieres que sea global, puedes usar `StyleSheet.create` local **con los colores del tema**:

```tsx
// En HabitCard.tsx
const s = useStyles();
const { colors } = useTheme();

return (
  <TouchableOpacity style={[s.card, { borderLeftColor: colors.accent, borderLeftWidth: 4 }]}>
```

Pero para cosas que se repiten en 2+ componentes, **siempre al `useStyles.ts`**.

---

## Regla de oro

| Situación                         | Acción                                      |
| --------------------------------- | ------------------------------------------- |
| Lo voy a usar en 2+ componentes   | Añadir a `useStyles.ts`                     |
| Es un color nuevo                 | Añadir a `LIGHT_COLORS` + `DARK_COLORS`     |
| Es un tamaño/margen nuevo         | Añadir a `Spacing` / `Radius` / `FontSize`  |
| Es un caso único en un componente | Inline en ese componente (con `colors.xxx`) |

---

## Lo que **ya no** debes hacer

❌ **Escribir colores hex sueltos** (`"#F0FDF4"`, `"#FFF"`) en los componentes. Siempre usa `colors.xxx` o `s.xxx`.

- Excepción: `color="#FFF"` en iconos blancos sobre fondos de color, eso es aceptable.

❌ **Repetir estilos entre componentes**. Si ves que dos componentes tienen el mismo `borderRadius: 16, padding: 16, backgroundColor: colors.surface`, eso debería ser `s.card`.

❌ **Tocar 15 archivos** para cambiar un color. Si te pasa eso, es que ese color debería estar en `theme.ts` o ese estilo en `useStyles.ts`.

---

## Mantenimiento futuro

Cuando añadas una feature nueva, el flujo es:

1. **¿Necesita un color nuevo?** → `constants/theme.ts` (en `LIGHT_COLORS` Y `DARK_COLORS`).
2. **¿Necesita un estilo nuevo que se repite?** → `hooks/useStyles.ts`.
3. **¿Es un layout único?** → `StyleSheet.create` local en el componente, pero **usando `colors` del `useTheme()`** para los colores.

Así en 3 meses, cuando quieras rediseñar la app, tocas **2 archivos** (`theme.ts` + `useStyles.ts`) y todo cambia. Los 20 componentes no se tocan.

---

## Chuleta visual

```
┌────────────────────────────────────────────────────────┐
│  constants/theme.ts                                    │
│  ├── LIGHT_COLORS  ← colores en modo claro             │
│  ├── DARK_COLORS   ← colores en modo oscuro            │
│  ├── Spacing       ← márgenes y paddings               │
│  ├── Radius        ← bordes redondeados                │
│  ├── FontSize      ← tamaños de texto                  │
│  └── FontWeight    ← pesos de fuente                   │
└────────────────────────────────────────────────────────┘
                        ↓
┌────────────────────────────────────────────────────────┐
│  hooks/useStyles.ts                                    │
│  ├── card          ← estilo de card                    │
│  ├── cardDone      ← variante completada               │
│  ├── btnPrimary    ← botón principal                   │
│  ├── btnSecondary  ← botón secundario                  │
│  ├── chip          ← chips de filtros                  │
│  ├── input         ← inputs de formulario              │
│  ├── modalCard     ← contenedor de modales             │
│  ├── title         ← tipografía de títulos             │
│  ├── subtitle      ← tipografía secundaria             │
│  ├── fab           ← botón flotante                    │
│  └── ... (todo lo demás)                               │
└────────────────────────────────────────────────────────┘
                        ↓
┌────────────────────────────────────────────────────────┐
│  components/*.tsx                                      │
│  const s = useStyles();                                │
│  <View style={s.card}>                                 │
│    <Text style={s.title}>                              │
│  </View>                                               │
└────────────────────────────────────────────────────────┘
```

Con esto, cualquier cambio visual de la app se hace **sin abrir 15 archivos**. Solo `theme.ts` o `useStyles.ts`.
