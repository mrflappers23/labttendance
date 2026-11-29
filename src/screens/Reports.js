import { View, Text, StyleSheet } from "react-native";
import { useData } from "../DataContext";
import { Screen, Subtitle, Card, SectionTitle, WeekChart, ProgressBar, styles as ui } from "../ui";
import { LABS, lastDays, duration } from "../data";
import { colors } from "../theme";

export default function Reports() {
  const { records } = useData();
  const week = lastDays(records, 6);
  const avgDaily = week.reduce((a, d) => a + d.students, 0) / week.length;
  const finished = records.filter((r) => r.timeOut);
  const avgMs = finished.length ? finished.reduce((a, r) => a + (r.timeOut - r.timeIn), 0) / finished.length : 0;
  const perLab = LABS.map((name, i) => ({ name, count: records.filter((r) => r.lab === i).length }));
  const top = [...perLab].sort((a, b) => b.count - a.count)[0];

  const stats = [
    { label: "Total sessions", value: String(records.length) },
    { label: "Average daily attendance", value: avgDaily.toFixed(1) },
    { label: "Average session length", value: duration(0, avgMs) },
    { label: "Busiest laboratory", value: top.name },
  ];

  return (
    <Screen>
      <Subtitle>Attendance averages and totals across the laboratories.</Subtitle>

      <View style={s.grid}>
        {stats.map((st) => (
          <Card key={st.label} style={s.stat}>
            <Text style={ui.muted}>{st.label}</Text>
            <Text style={s.value}>{st.value}</Text>
          </Card>
        ))}
      </View>

      <Card style={{ marginBottom: 12 }}>
        <SectionTitle style={{ marginBottom: 14 }}>Attendance over the last 6 days</SectionTitle>
        <WeekChart week={week} />
      </Card>

      <Card>
        <SectionTitle>Sessions per laboratory</SectionTitle>
        {perLab.map((l) => (
          <View key={l.name} style={{ marginTop: 14 }}>
            <View style={[ui.row, { justifyContent: "space-between" }]}>
              <Text style={{ color: colors.text }}>{l.name}</Text>
              <Text style={ui.bold}>{l.count}</Text>
            </View>
            <ProgressBar pct={(l.count / Math.max(1, top.count)) * 100} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  stat: { width: "48.5%", marginBottom: 12, padding: 14 },
  value: { fontSize: 20, fontWeight: "700", color: colors.text, marginTop: 8 },
});
