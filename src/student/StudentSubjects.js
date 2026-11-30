import { useCallback, useState } from "react";
import { View, Text, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Screen, Subtitle, Card, Avatar, styles as ui } from "../ui";
import { colors } from "../theme";
import { displayName } from "../displayName";
import { fmt12, parseISODate, todayISO } from "../teacher/dateUtils";
import useMyProfile from "./useMyProfile";
import { fetchEnrollments, fetchMySchedules } from "./api";

const shortDate = (iso) =>
  parseISODate(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export default function StudentSubjects() {
  const { me } = useMyProfile();
  const [enrollments, setEnrollments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([fetchEnrollments(), fetchMySchedules()])
        .then(([e, s]) => {
          if (!active) return;
          setEnrollments(e);
          setSchedules(s);
          setLoaded(true);
        })
        .catch((err) => Alert.alert("Could not load your subjects", err.message));
      return () => {
        active = false;
      };
    }, [])
  );

  const today = todayISO();

  return (
    <Screen>
      <Subtitle>{me ? `Hi, ${displayName(me)}. These are the subjects you are enrolled in.` : "The subjects you are enrolled in."}</Subtitle>

      {enrollments.map((en) => {
        const upcoming = schedules.filter((s) => s.section_id === en.section_id && s.schedule_date >= today).slice(0, 3);
        return (
          <Card key={en.section_id} style={{ marginBottom: 12 }}>
            <Text style={ui.h2}>{en.subject_code}</Text>
            <Text style={ui.muted}>{en.subject_name}</Text>
            <Text style={[ui.muted, { marginTop: 2 }]}>Section {en.section_name}</Text>

            <View style={[ui.row, { marginTop: 12 }]}>
              <Avatar name={en.teacher_name} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={ui.muted}>Professor</Text>
                <Text style={ui.bold}>{en.teacher_name}</Text>
                <Text style={ui.muted}>{en.teacher_email}</Text>
              </View>
            </View>

            <Text style={[ui.bold, { marginTop: 14, marginBottom: 6 }]}>Upcoming lab sessions</Text>
            {upcoming.map((s) => (
              <View key={s.schedule_id} style={{ backgroundColor: colors.brandSoft, borderRadius: 10, padding: 10, marginBottom: 6 }}>
                <Text style={ui.bold}>{shortDate(s.schedule_date)}</Text>
                <Text style={ui.muted}>
                  {fmt12(s.start_time)} – {fmt12(s.end_time)} · {s.lab_name}
                </Text>
                {s.notes ? <Text style={[ui.muted, { marginTop: 2 }]}>{s.notes}</Text> : null}
              </View>
            ))}
            {!upcoming.length && <Text style={ui.muted}>No upcoming sessions scheduled.</Text>}
          </Card>
        );
      })}

      {loaded && !enrollments.length && (
        <Text style={ui.muted}>You are not enrolled in any subjects yet. Your teacher adds students to their sections.</Text>
      )}
    </Screen>
  );
}