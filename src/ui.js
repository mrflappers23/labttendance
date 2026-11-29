import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from "react-native";
import { colors } from "./theme";
import { initials } from "./data";

export function Screen({ children }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export const Subtitle = ({ children }) => <Text style={[styles.muted, { marginBottom: 16 }]}>{children}</Text>;

export const Card = ({ style, children }) => <View style={[styles.card, style]}>{children}</View>;

export const SectionTitle = ({ children, style }) => <Text style={[styles.h2, style]}>{children}</Text>;

export function Avatar({ name, size = 40 }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.brandLight, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: colors.brandDark, fontWeight: "700", fontSize: size * 0.32 }}>{initials(name)}</Text>
    </View>
  );
}

export function Pill({ done, children }) {
  return (
    <View style={[styles.pill, { backgroundColor: done ? "#f1f5f9" : colors.brandLight }]}>
      <Text style={{ fontSize: 12, fontWeight: "600", color: done ? colors.muted : colors.brandDark }}>{children}</Text>
    </View>
  );
}

export function SearchBox({ value, onChangeText, placeholder }) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.faint}
      autoCapitalize="none"
      autoCorrect={false}
      style={styles.input}
    />
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && { backgroundColor: colors.brand, borderColor: colors.brand }]}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: active ? "#fff" : colors.text }}>{label}</Text>
    </Pressable>
  );
}

export function Button({ title, onPress, outline, disabled, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.btn, outline ? styles.btnOutline : { backgroundColor: colors.brand }, disabled && { opacity: 0.5 }, style]}
    >
      <Text style={{ color: outline ? colors.text : "#fff", fontWeight: "600", fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

export function ProgressBar({ pct }) {
  return (
    <View style={styles.track}>
      <View style={{ height: "100%", width: `${pct}%`, borderRadius: 99, backgroundColor: colors.brand }} />
    </View>
  );
}

// Dark bar = unique students, light bar = total sessions.
export function WeekChart({ week }) {
  const max = Math.max(1, ...week.map((d) => d.sessions));
  return (
    <View>
      <View style={{ flexDirection: "row", gap: 10, height: 180, alignItems: "flex-end" }}>
        {week.map((d) => (
          <View key={d.label} style={{ flex: 1, height: "100%", justifyContent: "flex-end", alignItems: "center" }}>
            <View style={{ width: "100%", flex: 1, marginBottom: 6 }}>
              <View style={[styles.bar, { height: `${(d.sessions / max) * 100}%`, backgroundColor: colors.brandLight }]} />
              <View style={[styles.bar, { height: `${(d.students / max) * 100}%`, backgroundColor: colors.brand }]} />
            </View>
            <Text style={{ fontSize: 11, color: colors.muted }}>{d.label}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 16, marginTop: 12 }}>
        <Legend color={colors.brand} label="Students" />
        <Legend color={colors.brandLight} label="Sessions" />
      </View>
    </View>
  );
}

const Legend = ({ color, label }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
    <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
    <Text style={{ fontSize: 12, color: colors.muted }}>{label}</Text>
  </View>
);

export const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16 },
  h1: { fontSize: 26, fontWeight: "700", color: colors.text },
  h2: { fontSize: 17, fontWeight: "700", color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  bold: { fontWeight: "600", color: colors.text, fontSize: 15 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, alignSelf: "flex-start" },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: colors.text },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff" },
  btn: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18, alignItems: "center", justifyContent: "center" },
  btnOutline: { borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff" },
  track: { height: 10, borderRadius: 99, backgroundColor: colors.brandLight, overflow: "hidden", marginTop: 6 },
  bar: { position: "absolute", bottom: 0, width: "100%", borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
});
