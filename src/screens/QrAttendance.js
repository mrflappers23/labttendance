import { useState } from "react";
import { View, Text } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useData } from "../DataContext";
import { Screen, Subtitle, Card, SectionTitle, Chip, Button, styles as ui } from "../ui";
import { LABS } from "../data";
import { colors } from "../theme";

export default function QrAttendance() {
  const { students, scan } = useData();
  const [studentId, setStudentId] = useState(students[0].id);
  const [lab, setLab] = useState(0);
  const [message, setMessage] = useState("");

  return (
    <Screen>
      <Subtitle>Print each code and post it at the entrance of its laboratory.</Subtitle>

      {LABS.map((name, i) => (
        <Card key={name} style={{ alignItems: "center", marginBottom: 12 }}>
          <View style={{ backgroundColor: "#fff", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <QRCode value={`labtrack:lab-${i + 1}`} size={150} />
          </View>
          <Text style={[ui.h2, { marginTop: 12 }]}>{name}</Text>
          <Text style={ui.muted}>labtrack:lab-{i + 1}</Text>
        </Card>
      ))}

      <Card>
        <SectionTitle>Simulate a student scan</SectionTitle>
        <Text style={[ui.muted, { marginBottom: 12 }]}>Scan once to time in. Scan the same lab again to time out.</Text>

        <Text style={[ui.bold, { marginBottom: 8 }]}>Student</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {students.map((s) => (
            <Chip key={s.id} label={s.name} active={s.id === studentId} onPress={() => setStudentId(s.id)} />
          ))}
        </View>

        <Text style={[ui.bold, { marginBottom: 8 }]}>Laboratory</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {LABS.map((l, i) => (
            <Chip key={l} label={l} active={i === lab} onPress={() => setLab(i)} />
          ))}
        </View>

        <Button title="Scan QR" onPress={() => setMessage(scan(studentId, lab))} />
        {message ? (
          <Text style={{ marginTop: 14, backgroundColor: colors.brandSoft, color: colors.brandDark, padding: 12, borderRadius: 10, fontWeight: "600", overflow: "hidden" }}>
            {message}
          </Text>
        ) : null}
      </Card>
    </Screen>
  );
}
