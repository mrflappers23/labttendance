import { useCallback, useState } from "react";
import { View, Text, Alert } from "react-native";
import { Calendar } from "react-native-calendars";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Screen, Subtitle, Card, SectionTitle, Button, styles as ui } from "../ui";
import { colors } from "../theme";
import { fetchSchedules, deleteSchedule } from "./api";
import { todayISO, prettyDate, fmt12, monthRange } from "./dateUtils";

export default function ScheduleScreen() {
  const navigation = useNavigation();
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(todayISO());
  const [anchor, setAnchor] = useState(todayISO()); // any date in the month being viewed

  // load the viewed month plus the month before and after, only when the month changes
  const moveTo = (iso) => setAnchor((a) => (a.slice(0, 7) === iso.slice(0, 7) ? a : iso));

  const load = useCallback(async () => {
    try {
      const [from, to] = monthRange(anchor);
      setItems(await fetchSchedules(from, to));
    } catch (e) {
      Alert.alert("Could not load schedules", e.message);
    }
  }, [anchor]);

  // Reload whenever this tab is shown (for example after saving a schedule).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const marked = {};
  items.forEach((i) => {
    marked[i.schedule_date] = { marked: true, dotColor: colors.brand };
  });
  marked[selected] = { ...(marked[selected] || {}), selected: true, selectedColor: colors.brand };
  const dayItems = items.filter((i) => i.schedule_date === selected);

  function confirmDelete(item) {
    Alert.alert("Delete this schedule?", "This removes the session from your calendar.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteSchedule(item.id);
            load();
          } catch (e) {
            Alert.alert("Error", e.message);
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <Subtitle>Plan laboratory sessions for your sections.</Subtitle>

      <Card style={{ padding: 0, overflow: "hidden", marginBottom: 14 }}>
        <Calendar
          markedDates={marked}
          onDayPress={(d) => {
            setSelected(d.dateString);
            moveTo(d.dateString);
          }}
          onMonthChange={(m) => moveTo(m.dateString)}
          theme={{
            todayTextColor: colors.brand,
            arrowColor: colors.brand,
            selectedDayBackgroundColor: colors.brand,
            textMonthFontWeight: "700",
          }}
        />
      </Card>

      <View style={[ui.row, { justifyContent: "space-between", marginBottom: 10 }]}>
        <SectionTitle style={{ flex: 1 }}>{prettyDate(selected)}</SectionTitle>
        <Button title="Add" onPress={() => navigation.navigate("ScheduleForm", { date: selected })} style={{ paddingVertical: 8 }} />
      </View>

      {dayItems.map((i) => (
        <Card key={i.id} style={{ marginBottom: 10, padding: 14 }}>
          <Text style={ui.bold}>
            {i.sections?.subjects?.code} · {i.sections?.name}
          </Text>
          <Text style={ui.muted}>{i.sections?.subjects?.name}</Text>
          <Text style={[ui.muted, { marginTop: 6 }]}>
            {fmt12(i.start_time)} – {fmt12(i.end_time)} · {i.labs?.name}
          </Text>
          {i.notes ? <Text style={[ui.muted, { marginTop: 4 }]}>{i.notes}</Text> : null}
          <View style={[ui.row, { marginTop: 10 }]}>
            <Button title="Edit" outline onPress={() => navigation.navigate("ScheduleForm", { schedule: i })} style={{ paddingVertical: 7, paddingHorizontal: 14 }} />
            <Button title="Delete" outline onPress={() => confirmDelete(i)} style={{ paddingVertical: 7, paddingHorizontal: 14 }} />
          </View>
        </Card>
      ))}
      {!dayItems.length && <Text style={ui.muted}>No sessions on this day.</Text>}
    </Screen>
  );
}