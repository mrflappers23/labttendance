import { useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useData } from "../DataContext";
import { Subtitle, Card, Avatar, SearchBox, styles as ui } from "../ui";
import { colors } from "../theme";

export default function Students() {
  const navigation = useNavigation();
  const { students, records } = useData();
  const [q, setQ] = useState("");

  const list = students.filter((s) => `${s.name} ${s.email} ${s.course}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <FlatList
      data={list}
      keyExtractor={(s) => String(s.id)}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <Subtitle>View students who attended a laboratory and check their details.</Subtitle>
          <SearchBox value={q} onChangeText={setQ} placeholder="Search by name, email or course" />
        </View>
      }
      ListEmptyComponent={<Text style={ui.muted}>No students match “{q}”.</Text>}
      renderItem={({ item: s }) => (
        <Pressable onPress={() => navigation.navigate("StudentDetail", { studentId: s.id })}>
          <Card style={[ui.row, { padding: 14 }]}>
            <Avatar name={s.name} />
            <View style={{ flex: 1 }}>
              <Text style={ui.bold}>{s.name}</Text>
              <Text style={ui.muted}>{s.course} · Year {s.year}</Text>
            </View>
            <Text style={ui.muted}>{records.filter((r) => r.studentId === s.id).length} sessions</Text>
          </Card>
        </Pressable>
      )}
    />
  );
}
