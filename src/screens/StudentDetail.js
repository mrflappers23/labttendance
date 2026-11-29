import { View, Text } from "react-native";
import { useData } from "../DataContext";
import { Screen, Card, SectionTitle, Avatar, styles as ui } from "../ui";
import { LABS, fmtDate, fmtTime, duration } from "../data";
import { colors } from "../theme";

export default function StudentDetail({ route }) {
  const { students, records } = useData();
  const student = students.find((s) => s.id === route.params.studentId);

  if (!student) {
    return (
      <Screen>
        <Text style={ui.muted}>Student not found.</Text>
      </Screen>
    );
  }

  const history = records.filter((r) => r.studentId === student.id).sort((a, b) => b.timeIn - a.timeIn);

  return (
    <Screen>
      <Card style={[ui.row, { marginBottom: 12 }]}>
        <Avatar name={student.name} size={56} />
        <View style={{ flex: 1 }}>
          <Text style={ui.h2}>{student.name}</Text>
          <Text style={ui.muted}>{student.course}, year {student.year}</Text>
          <Text style={ui.muted}>{student.email}</Text>
        </View>
      </Card>

      <SectionTitle style={{ marginBottom: 10 }}>Attendance history</SectionTitle>
      {history.map((r) => (
        <Card key={r.id} style={{ marginBottom: 10, padding: 14 }}>
          <View style={[ui.row, { justifyContent: "space-between" }]}>
            <Text style={ui.bold}>{LABS[r.lab]}</Text>
            <Text style={ui.muted}>{fmtDate(r.timeIn)}</Text>
          </View>
          <Text style={[ui.muted, { marginTop: 4 }]}>
            {fmtTime(r.timeIn)} to {fmtTime(r.timeOut)} · {duration(r.timeIn, r.timeOut)}
          </Text>
        </Card>
      ))}
      {!history.length && <Text style={{ color: colors.muted }}>No sessions yet.</Text>}
    </Screen>
  );
}
