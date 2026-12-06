import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Screen, Card, SectionTitle, Avatar, Button, styles as ui } from "../ui";
import { fmtDate, fmtTime, duration } from "../data";
import { colors } from "../theme";
import { fetchStudentDetail } from "../admin/api";

const PAGE = 30;
const ms = (iso) => new Date(iso).getTime();

function fmtMinutes(m) {
  const n = Math.max(0, Math.round(m || 0));
  return n >= 60 ? `${Math.floor(n / 60)}h ${n % 60}m` : `${n}m`;
}

const statusLook = (status) =>
  status === "late" ? { label: "Late", color: "#92400e" } : { label: "Present", color: colors.brandDark };

export default function StudentDetail({ route }) {
  const { studentId } = route.params;
  const [detail, setDetail] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const load = useCallback(
    async (offset) => {
      const id = ++latest.current;
      if (offset === 0) setLoading(true);
      else setLoadingMore(true);
      setError("");
      try {
        const d = await fetchStudentDetail(studentId, offset, PAGE);
        if (id !== latest.current) return;
        if (offset === 0) setDetail(d);
        setHistory((prev) => (offset === 0 ? d.history : [...prev, ...d.history]));
      } catch (e) {
        console.warn("Student detail failed:", e.message);
        if (id === latest.current) {
          setError(e.code === "P0002" ? "Student not found." : "Could not load this student. Check your connection and try again.");
        }
      } finally {
        if (id === latest.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [studentId]
  );

  useEffect(() => {
    load(0);
  }, [load]);

  if (loading && !detail) {
    return (
      <Screen>
        <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 24 }} />
      </Screen>
    );
  }

  if (!detail) {
    return (
      <Screen>
        <Card>
          <Text style={{ color: colors.danger, marginBottom: 10 }}>{error || "Student not found."}</Text>
          <Button title="Try again" outline onPress={() => load(0)} />
        </Card>
      </Screen>
    );
  }

  const { profile, sections, stats } = detail;
  const stat = [
    { label: "Sessions", value: String(stats.sessions) },
    { label: "Present", value: String(stats.present) },
    { label: "Late", value: String(stats.late) },
    { label: "Time in labs", value: fmtMinutes(stats.minutes) },
  ];

  return (
    <Screen>
      <Card style={[ui.row, { marginBottom: 12 }]}>
        <Avatar name={profile.name} size={56} />
        <View style={{ flex: 1 }}>
          <Text style={ui.h2}>{profile.name}</Text>
          <Text style={ui.muted}>{profile.email}</Text>
          {profile.full_name && profile.full_name !== profile.name ? (
            <Text style={[ui.muted, { fontSize: 12 }]}>Account name: {profile.full_name}</Text>
          ) : null}
        </View>
      </Card>

      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
        {stat.map((st) => (
          <Card key={st.label} style={{ width: "48.5%", marginBottom: 12, padding: 14 }}>
            <Text style={ui.muted}>{st.label}</Text>
            <Text style={{ fontSize: 20, fontWeight: "700", color: colors.text, marginTop: 6 }}>{st.value}</Text>
          </Card>
        ))}
      </View>

      <SectionTitle style={{ marginBottom: 10 }}>Enrolled sections</SectionTitle>
      {sections.map((sec, i) => (
        <Card key={i} style={{ marginBottom: 10, padding: 14 }}>
          <Text style={ui.bold}>{sec.subject_code} · {sec.section_name}</Text>
          <Text style={ui.muted}>{sec.subject_name}</Text>
          <Text style={ui.muted}>Professor: {sec.teacher}</Text>
        </Card>
      ))}
      {!sections.length && <Text style={[ui.muted, { marginBottom: 10 }]}>Not enrolled in any section.</Text>}

      <SectionTitle style={{ marginTop: 8, marginBottom: 10 }}>Attendance history</SectionTitle>
      {history.map((r) => {
        const look = statusLook(r.status);
        return (
          <Card key={r.id} style={{ marginBottom: 10, padding: 14 }}>
            <View style={[ui.row, { justifyContent: "space-between" }]}>
              <Text style={[ui.bold, { flex: 1 }]} numberOfLines={1}>{r.lab ?? "Laboratory"}</Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: look.color }}>{look.label}</Text>
            </View>
            <Text style={[ui.muted, { marginTop: 4 }]}>{fmtDate(ms(r.time_in))}</Text>
            <Text style={ui.muted}>
              {r.time_out
                ? `${fmtTime(ms(r.time_in))} to ${fmtTime(ms(r.time_out))} · ${duration(ms(r.time_in), ms(r.time_out))}${r.auto_closed ? " (closed automatically)" : ""}`
                : `In since ${fmtTime(ms(r.time_in))} · still in the lab`}
            </Text>
          </Card>
        );
      })}
      {!history.length && <Text style={{ color: colors.muted }}>No sessions yet.</Text>}

      {error ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text> : null}
      {history.length < detail.history_total ? (
        <Button
          title={loadingMore ? "Loading..." : `Load more (${detail.history_total - history.length} left)`}
          outline
          onPress={() => load(history.length)}
          disabled={loadingMore}
        />
      ) : null}
    </Screen>
  );
}