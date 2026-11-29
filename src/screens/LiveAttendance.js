import { useState, useEffect } from "react";
import { View, Text } from "react-native";
import { useData } from "../DataContext";
import { Screen, Subtitle, Card, SectionTitle, Avatar, Button, styles as ui } from "../ui";
import { LABS, fmtTime, duration } from "../data";

export default function LiveAttendance() {
  const { records, nameOf, timeOut } = useData();
  const [, setTick] = useState(0);

  // Re-render every 30 seconds so the durations keep counting.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const inLab = records.filter((r) => !r.timeOut).sort((a, b) => b.timeIn - a.timeIn);
  const left = records.filter((r) => r.timeOut).sort((a, b) => b.timeOut - a.timeOut).slice(0, 5);

  return (
    <Screen>
      <Subtitle>Students currently inside a laboratory, with their time in and time out.</Subtitle>

      <SectionTitle style={{ marginBottom: 10 }}>In a lab right now ({inLab.length})</SectionTitle>
      {inLab.map((r) => (
        <Card key={r.id} style={{ marginBottom: 10, padding: 14 }}>
          <View style={ui.row}>
            <Avatar name={nameOf(r.studentId)} />
            <View style={{ flex: 1 }}>
              <Text style={ui.bold}>{nameOf(r.studentId)}</Text>
              <Text style={ui.muted}>{LABS[r.lab]}</Text>
            </View>
            <Button title="Time out" outline onPress={() => timeOut(r.id)} style={{ paddingVertical: 8, paddingHorizontal: 14 }} />
          </View>
          <Text style={[ui.muted, { marginTop: 10 }]}>
            In at {fmtTime(r.timeIn)} · Out – · {duration(r.timeIn)} so far
          </Text>
        </Card>
      ))}
      {!inLab.length && <Text style={ui.muted}>No one is checked in. New scans appear here as they happen.</Text>}

      <SectionTitle style={{ marginTop: 18, marginBottom: 10 }}>Recently left</SectionTitle>
      {left.map((r) => (
        <Card key={r.id} style={{ marginBottom: 10, padding: 14 }}>
          <View style={[ui.row, { justifyContent: "space-between" }]}>
            <Text style={ui.bold}>{nameOf(r.studentId)}</Text>
            <Text style={ui.muted}>{LABS[r.lab]}</Text>
          </View>
          <Text style={[ui.muted, { marginTop: 4 }]}>
            {fmtTime(r.timeIn)} to {fmtTime(r.timeOut)} · {duration(r.timeIn, r.timeOut)}
          </Text>
        </Card>
      ))}
    </Screen>
  );
}
