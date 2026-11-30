import { useCallback, useState } from "react";
import { Text, Alert } from "react-native";
import { Calendar } from "react-native-calendars";
import { useFocusEffect } from "@react-navigation/native";
import { Screen, Subtitle, Card, SectionTitle, styles as ui } from "../ui";
import { colors } from "../theme";
import { todayISO, prettyDate, fmt12 } from "../teacher/dateUtils";
import { fetchMySchedules } from "./api";

export default function StudentSchedule() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(todayISO());

  useFocusEffect(
    useCallback(() => {
      fetchMySchedules()
        .then(setItems)
        .catch((e) => Alert.alert("Could not load your schedule", e.message));
    }, [])
  );

  const marked = {};
  items.forEach((i) => {
    marked[i.schedule_date] = { marked: true, dotColor: colors.brand };
  });
  marked[selected] = { ...(marked[selected] || {}), selected: true, selectedColor: colors.brand };
  const dayItems = items.filter((i) => i.schedule_date === selected);

  return (
    <Screen>
      <Subtitle>Your laboratory sessions across all your subjects.</Subtitle>

      <Card style={{ padding: 0, overflow: "hidden", marginBottom: 14 }}>
        <Calendar
          markedDates={marked}
          onDayPress={(d) => setSelected(d.dateString)}
          theme={{
            todayTextColor: colors.brand,
            arrowColor: colors.brand,
            selectedDayBackgroundColor: colors.brand,
            textMonthFontWeight: "700",
          }}
        />
      </Card>

      <SectionTitle style={{ marginBottom: 10 }}>{prettyDate(selected)}</SectionTitle>
      {dayItems.map((i) => (
        <Card key={i.schedule_id} style={{ marginBottom: 10, padding: 14 }}>
          <Text style={ui.bold}>
            {i.subject_code} · {i.section_name}
          </Text>
          <Text style={ui.muted}>{i.subject_name}</Text>
          <Text style={[ui.muted, { marginTop: 6 }]}>
            {fmt12(i.start_time)} – {fmt12(i.end_time)} · {i.lab_name}
          </Text>
          <Text style={ui.muted}>Professor: {i.teacher_name}</Text>
          {i.notes ? <Text style={[ui.muted, { marginTop: 4 }]}>{i.notes}</Text> : null}
        </Card>
      ))}
      {!dayItems.length && <Text style={ui.muted}>No sessions on this day.</Text>}
    </Screen>
  );
}