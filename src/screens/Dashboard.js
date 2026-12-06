import { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Screen, Subtitle, Card, SectionTitle, Avatar, Button, WeekChart, styles as ui } from "../ui";
import { timeAgo } from "../data";
import { parseISODate } from "../teacher/dateUtils";
import { fetchDashboard } from "../admin/api";
import { colors } from "../theme";

export default function Dashboard() {
  const navigation = useNavigation();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  // Reloads every time the tab is shown, and when "Try again" is pressed.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setError("");
      fetchDashboard()
        .then((d) => active && setData(d))
        .catch((e) => {
          console.warn("Dashboard load failed:", e.message);
          if (active) setError("Could not load the dashboard. Check your connection and try again.");
        })
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [tick])
  );

  function retry() {
    setLoading(true);
    setTick((t) => t + 1);
  }

  const stats = data
    ? [
        { label: "Registered students", value: data.total_students, icon: "people-outline", fg: "#059669", bg: "#ecfdf5" },
        { label: "Present today", value: data.present_today, icon: "checkmark", fg: "#0284c7", bg: "#f0f9ff" },
        { label: "In a lab now", value: data.in_lab_now, icon: "pulse-outline", fg: "#d97706", bg: "#fffbeb" },
        { label: "Attendance records", value: data.total_records, icon: "document-text-outline", fg: "#475569", bg: "#f1f5f9" },
      ]
    : [];

  const week = (data?.week ?? []).map((d) => ({
    label: parseISODate(d.day).toLocaleDateString("en-US", { weekday: "short" }),
    students: d.students,
    sessions: d.sessions,
  }));

  return (
    <Screen>
      <Subtitle>Overview of today’s laboratory attendance activity.</Subtitle>

      <View style={s.dateChip}>
        <Ionicons name="calendar-outline" size={16} color={colors.muted} />
        <Text style={ui.bold}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </Text>
      </View>

      {loading && !data ? <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 24 }} /> : null}

      {error ? (
        <Card style={{ marginBottom: 12 }}>
          <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text>
          <Button title="Try again" outline onPress={retry} />
        </Card>
      ) : null}

      {data ? (
        <>
          <View style={s.grid}>
            {stats.map((st) => (
              <Card key={st.label} style={s.stat}>
                <View style={[s.iconBox, { backgroundColor: st.bg }]}>
                  <Ionicons name={st.icon} size={20} color={st.fg} />
                </View>
                <Text style={s.value}>{Number(st.value).toLocaleString()}</Text>
                <Text style={ui.muted}>{st.label}</Text>
              </Card>
            ))}
          </View>

          <Card style={{ marginBottom: 12 }}>
            <SectionTitle>Weekly attendance</SectionTitle>
            <Text style={[ui.muted, { marginBottom: 14 }]}>Students present per day, last 7 days</Text>
            <WeekChart week={week} />
          </Card>

          <Card>
            <View style={[ui.row, { justifyContent: "space-between" }]}>
              <View>
                <SectionTitle>Recent activity</SectionTitle>
                <Text style={ui.muted}>Latest QR scan events</Text>
              </View>
              <Pressable onPress={() => navigation.navigate("Live")}>
                <Text style={{ color: colors.brand, fontWeight: "700" }}>View live</Text>
              </Pressable>
            </View>
            {data.recent.map((e, i) => (
              <View key={i} style={[ui.row, s.event]}>
                <Avatar name={e.student} />
                <View style={{ flex: 1 }}>
                  <Text style={ui.bold} numberOfLines={1}>{e.student}</Text>
                  <Text style={ui.muted} numberOfLines={1}>scanned {e.kind} of {e.lab ?? "a laboratory"}</Text>
                </View>
                <Text style={{ fontSize: 12, color: colors.faint }}>{timeAgo(new Date(e.at).getTime())}</Text>
              </View>
            ))}
            {!data.recent.length && <Text style={[ui.muted, { marginTop: 12 }]}>No scans yet.</Text>}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  dateChip: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  stat: { width: "48.5%", marginBottom: 12, padding: 14 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  value: { fontSize: 28, fontWeight: "700", color: colors.text, marginTop: 14 },
  event: { paddingVertical: 12, borderTopWidth: 1, borderTopColor: "#f1f5f9", marginTop: 4 },
});