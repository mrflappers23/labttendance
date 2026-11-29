import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useData } from "../DataContext";
import { Screen, Subtitle, Card, SectionTitle, Avatar, WeekChart, styles as ui } from "../ui";
import { LABS, sameDay, timeAgo, lastDays } from "../data";
import { colors } from "../theme";

export default function Dashboard() {
  const navigation = useNavigation();
  const { students, records, nameOf } = useData();

  const now = Date.now();
  const presentToday = new Set(records.filter((r) => sameDay(r.timeIn, now)).map((r) => r.studentId)).size;

  const stats = [
    { label: "Registered students", value: students.length, trend: "3.2%", icon: "people-outline", fg: "#059669", bg: "#ecfdf5" },
    { label: "Present today", value: presentToday, trend: "8.4%", icon: "checkmark", fg: "#0284c7", bg: "#f0f9ff" },
    { label: "Attendance records", value: records.length, trend: "8.1%", icon: "document-text-outline", fg: "#475569", bg: "#f1f5f9" },
    { label: "Absent today", value: Math.max(0, students.length - presentToday), trend: "1.4%", icon: "time-outline", fg: "#d97706", bg: "#fffbeb" },
  ];

  const events = records
    .flatMap((r) => [{ t: r.timeIn, r, k: "in" }, ...(r.timeOut ? [{ t: r.timeOut, r, k: "out" }] : [])])
    .sort((a, b) => b.t - a.t)
    .slice(0, 5);

  return (
    <Screen>
      <Subtitle>Overview of today’s laboratory attendance activity.</Subtitle>

      <View style={s.dateChip}>
        <Ionicons name="calendar-outline" size={16} color={colors.muted} />
        <Text style={ui.bold}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </Text>
      </View>

      <View style={s.grid}>
        {stats.map((st) => (
          <Card key={st.label} style={s.stat}>
            <View style={ui.row}>
              <View style={[s.iconBox, { backgroundColor: st.bg }]}>
                <Ionicons name={st.icon} size={20} color={st.fg} />
              </View>
              <View style={{ flex: 1 }} />
              <Ionicons name="trending-up" size={14} color={colors.brand} />
              <Text style={s.trend}>{st.trend}</Text>
            </View>
            <Text style={s.value}>{st.value.toLocaleString()}</Text>
            <Text style={ui.muted}>{st.label}</Text>
          </Card>
        ))}
      </View>

      <Card style={{ marginBottom: 12 }}>
        <SectionTitle>Weekly attendance</SectionTitle>
        <Text style={[ui.muted, { marginBottom: 14 }]}>Students present per day</Text>
        <WeekChart week={lastDays(records, 6)} />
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
        {events.map((e, i) => (
          <View key={i} style={[ui.row, s.event]}>
            <Avatar name={nameOf(e.r.studentId)} />
            <View style={{ flex: 1 }}>
              <Text style={ui.bold} numberOfLines={1}>{nameOf(e.r.studentId)}</Text>
              <Text style={ui.muted} numberOfLines={1}>scanned {e.k} of {LABS[e.r.lab]}</Text>
            </View>
            <Text style={{ fontSize: 12, color: colors.faint }}>{timeAgo(e.t)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  dateChip: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  stat: { width: "48.5%", marginBottom: 12, padding: 14 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  trend: { fontSize: 12, fontWeight: "700", color: colors.brand, marginLeft: 3 },
  value: { fontSize: 28, fontWeight: "700", color: colors.text, marginTop: 14 },
  event: { paddingVertical: 12, borderTopWidth: 1, borderTopColor: "#f1f5f9", marginTop: 4 },
});
