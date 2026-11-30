import { useCallback, useEffect, useState } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Screen, Subtitle, Card, Chip, Button, Avatar, styles as ui } from "../ui";
import { colors } from "../theme";
import { displayName } from "../displayName";
import { fetchSections, fetchSectionAttendance } from "./api";
import { todayISO, addDays, prettyDate, fmtClock, fmt12 } from "./dateUtils";

const STATUS = {
  present: { label: "Present", bg: colors.brandLight, fg: colors.brandDark },
  late: { label: "Late", bg: "#fef3c7", fg: "#92400e" },
  absent: { label: "Absent", bg: colors.dangerSoft, fg: colors.danger },
  pending: { label: "Waiting", bg: "#f1f5f9", fg: colors.muted },
};

function StatusPill({ status }) {
  const s = STATUS[status] || STATUS.pending;
  return (
    <View style={{ backgroundColor: s.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 }}>
      <Text style={{ color: s.fg, fontSize: 12, fontWeight: "600" }}>{s.label}</Text>
    </View>
  );
}

function timesText(r) {
  if (!r.time_in) return null;
  if (!r.time_out) return `In ${fmtClock(r.time_in)} · still in the lab`;
  return `In ${fmtClock(r.time_in)} · Out ${fmtClock(r.time_out)}${r.auto_closed ? " (closed automatically)" : ""}`;
}

export default function AttendanceScreen() {
  const [sections, setSections] = useState([]);
  const [sectionId, setSectionId] = useState(null);
  const [date, setDate] = useState(todayISO());
  const [rows, setRows] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [tick, setTick] = useState(0);

  useFocusEffect(
    useCallback(() => {
      fetchSections()
        .then((s) => {
          setSections(s);
          setSectionId((current) => current ?? s[0]?.id ?? null);
        })
        .catch((e) => Alert.alert("Could not load sections", e.message));
    }, [])
  );

  useEffect(() => {
    if (!sectionId) return;
    let active = true;
    setLoaded(false);
    fetchSectionAttendance(sectionId, date)
      .then((data) => {
        if (!active) return;
        setRows(data);
        setLoaded(true);
      })
      .catch((e) => Alert.alert("Could not load attendance", e.message));
    return () => {
      active = false;
    };
  }, [sectionId, date, tick]);

  // group the rows by lab session
  const sessions = [];
  rows.forEach((r) => {
    let s = sessions.find((x) => x.id === r.session_id);
    if (!s) {
      s = { id: r.session_id, start: r.start_time, end: r.end_time, lab: r.lab_name, students: [] };
      sessions.push(s);
    }
    s.students.push(r);
  });

  const count = (list, status) => list.filter((r) => r.status === status).length;

  return (
    <Screen>
      <Subtitle>Attendance for each lab session of your sections. Students are present, late or absent based on when they scan.</Subtitle>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        {sections.map((s) => (
          <Chip key={s.id} label={`${s.subjects?.code ?? ""} · ${s.name}`} active={s.id === sectionId} onPress={() => setSectionId(s.id)} />
        ))}
      </View>
      {!sections.length && <Text style={ui.muted}>No sections yet. Add a subject and section on the Subjects tab.</Text>}

      <View style={[ui.row, { marginBottom: 12 }]}>
        <Button title="‹" outline onPress={() => setDate(addDays(date, -1))} style={{ paddingHorizontal: 16 }} />
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={[ui.bold, { textAlign: "center" }]}>{prettyDate(date)}</Text>
          {date !== todayISO() && (
            <Pressable onPress={() => setDate(todayISO())}>
              <Text style={{ color: colors.brand, fontWeight: "700", marginTop: 2 }}>Jump to today</Text>
            </Pressable>
          )}
        </View>
        <Button title="›" outline onPress={() => setDate(addDays(date, 1))} style={{ paddingHorizontal: 16 }} />
      </View>

      {sectionId && (
        <View style={{ alignItems: "flex-end", marginBottom: 8 }}>
          <Button title="Refresh" outline onPress={() => setTick((t) => t + 1)} style={{ paddingVertical: 6, paddingHorizontal: 14 }} />
        </View>
      )}

      {sessions.map((s) => (
        <Card key={s.id} style={{ marginBottom: 14 }}>
          <Text style={ui.h2}>
            {fmt12(s.start)} – {fmt12(s.end)}
          </Text>
          <Text style={ui.muted}>{s.lab}</Text>
          <Text style={[ui.bold, { marginTop: 8, marginBottom: 4 }]}>
            {count(s.students, "present")} present · {count(s.students, "late")} late · {count(s.students, "absent")} absent
            {count(s.students, "pending") ? ` · ${count(s.students, "pending")} waiting` : ""}
          </Text>

          {s.students.map((r) => {
            const name = displayName(r);
            return (
              <View key={r.student_id} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#f1f5f9", marginTop: 6 }}>
                <View style={ui.row}>
                  <Avatar name={name} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={ui.bold} numberOfLines={1}>
                      {name}
                    </Text>
                    <Text style={ui.muted} numberOfLines={1}>
                      {r.email}
                    </Text>
                  </View>
                  <StatusPill status={r.status} />
                </View>
                {timesText(r) ? <Text style={[ui.muted, { marginTop: 4, marginLeft: 48 }]}>{timesText(r)}</Text> : null}
              </View>
            );
          })}
        </Card>
      ))}

      {sectionId && loaded && !sessions.length && (
        <Text style={ui.muted}>
          No lab sessions are scheduled for this section on this day, or the section has no students. Add sessions on the Schedule tab.
        </Text>
      )}
    </Screen>
  );
}