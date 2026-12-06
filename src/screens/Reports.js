import { useCallback, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Screen, Subtitle, Card, SectionTitle, WeekChart, ProgressBar, Button, styles as ui } from "../ui";
import { parseISODate } from "../teacher/dateUtils";
import { fetchReports } from "../admin/api";
import { colors } from "../theme";

function fmtMinutes(m) {
  const n = Math.max(0, Math.round(m || 0));
  return n >= 60 ? `${Math.floor(n / 60)}h ${n % 60}m` : `${n}m`;
}

export default function Reports() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  // Reloads every time the screen is shown, and when "Try again" is pressed.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setError("");
      fetchReports()
        .then((d) => active && setData(d))
        .catch((e) => {
          console.warn("Reports load failed:", e.message);
          if (active) setError(`Could not load the reports. (${e.message})`);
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

  const week = (data?.week ?? []).map((d) => ({
    label: parseISODate(d.day).toLocaleDateString("en-US", { weekday: "short" }),
    students: d.students,
    sessions: d.sessions,
  }));
  const perLab = data?.per_lab ?? [];
  const top = perLab.reduce((best, l) => (!best || l.count > best.count ? l : best), null);
  const avgDaily = week.length ? week.reduce((a, d) => a + d.students, 0) / week.length : 0;

  const stats = data
    ? [
        { label: "Total sessions", value: Number(data.total_sessions).toLocaleString() },
        { label: "Average daily attendance", value: avgDaily.toFixed(1) },
        { label: "Average session length", value: fmtMinutes(data.avg_session_minutes) },
        { label: "Busiest laboratory", value: top && top.count > 0 ? top.name : "–" },
      ]
    : [];

  return (
    <Screen>
      <Subtitle>Attendance averages and totals across the laboratories.</Subtitle>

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
                <Text style={ui.muted}>{st.label}</Text>
                <Text style={s.value} numberOfLines={1}>{st.value}</Text>
              </Card>
            ))}
          </View>

          <Card style={{ marginBottom: 12 }}>
            <SectionTitle style={{ marginBottom: 14 }}>Attendance over the last 7 days</SectionTitle>
            <WeekChart week={week} />
          </Card>

          <Card>
            <SectionTitle>Sessions per laboratory</SectionTitle>
            {perLab.map((l) => (
              <View key={l.id} style={{ marginTop: 14 }}>
                <View style={[ui.row, { justifyContent: "space-between" }]}>
                  <Text style={{ color: colors.text }}>{l.name}</Text>
                  <Text style={ui.bold}>{Number(l.count).toLocaleString()}</Text>
                </View>
                <ProgressBar pct={(l.count / Math.max(1, top?.count ?? 0)) * 100} />
              </View>
            ))}
            {!perLab.length && <Text style={[ui.muted, { marginTop: 12 }]}>No laboratories found.</Text>}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  stat: { width: "48.5%", marginBottom: 12, padding: 14 },
  value: { fontSize: 20, fontWeight: "700", color: colors.text, marginTop: 8 },
});