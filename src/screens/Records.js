import { useState } from "react";
import { View, Text, FlatList, ScrollView } from "react-native";
import { useData } from "../DataContext";
import { Subtitle, Card, SearchBox, Chip, Pill, styles as ui } from "../ui";
import { LABS, fmtDate, fmtTime } from "../data";
import { colors } from "../theme";

export default function Records() {
  const { records, nameOf } = useData();
  const [q, setQ] = useState("");
  const [lab, setLab] = useState("all");

  const rows = records
    .filter((r) => lab === "all" || r.lab === lab)
    .filter((r) => `${nameOf(r.studentId)} ${LABS[r.lab]}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.timeIn - a.timeIn)
    .slice(0, 100);

  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => String(r.id)}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <Subtitle>Every student’s laboratory sessions and their current status.</Subtitle>
          <SearchBox value={q} onChangeText={setQ} placeholder="Search by student or laboratory" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }} contentContainerStyle={{ gap: 8 }}>
            <Chip label="All labs" active={lab === "all"} onPress={() => setLab("all")} />
            {LABS.map((l, i) => (
              <Chip key={l} label={l} active={lab === i} onPress={() => setLab(i)} />
            ))}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={<Text style={ui.muted}>No records match your search.</Text>}
      renderItem={({ item: r }) => (
        <Card style={{ padding: 14 }}>
          <View style={[ui.row, { justifyContent: "space-between" }]}>
            <Text style={[ui.bold, { flex: 1 }]} numberOfLines={1}>{nameOf(r.studentId)}</Text>
            <Pill done={!!r.timeOut}>{r.timeOut ? "Completed" : "In lab"}</Pill>
          </View>
          <Text style={[ui.muted, { marginTop: 4 }]}>
            {LABS[r.lab]} · {fmtDate(r.timeIn)}
          </Text>
          <Text style={ui.muted}>
            In {fmtTime(r.timeIn)} · Out {fmtTime(r.timeOut)}
          </Text>
        </Card>
      )}
    />
  );
}
