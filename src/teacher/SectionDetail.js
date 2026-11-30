import { useCallback, useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card, SectionTitle, Avatar, Button, SearchBox, styles as ui } from "../ui";
import { colors } from "../theme";
import { displayName } from "../displayName";
import {
  fetchSectionStudents,
  searchStudents,
  addStudentToSection,
  removeStudentFromSection,
  setStudentDisplayName,
} from "./api";

export default function SectionDetail({ route }) {
  const { sectionId } = route.params;
  const [students, setStudents] = useState([]);
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  const load = useCallback(async () => {
    try {
      setStudents(await fetchSectionStudents(sectionId));
    } catch (e) {
      Alert.alert("Could not load students", e.message);
    }
  }, [sectionId]);

  useEffect(() => {
    load();
  }, [load]);

  const enrolled = new Set(students.map((s) => s.student_id));

  async function search() {
    setSearching(true);
    try {
      setResults(await searchStudents(q));
    } catch (e) {
      Alert.alert("Search failed", e.message);
    } finally {
      setSearching(false);
    }
  }

  async function add(studentId) {
    try {
      await addStudentToSection(sectionId, studentId);
      load();
    } catch (e) {
      Alert.alert("Could not add student", e.message);
    }
  }

  function confirmRemove(studentId, name) {
    Alert.alert("Remove student?", `${name} will be removed from this section.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await removeStudentFromSection(sectionId, studentId);
            load();
          } catch (e) {
            Alert.alert("Error", e.message);
          }
        },
      },
    ]);
  }

  function startRename(student) {
    setEditingId(student.student_id);
    setEditText(student.profiles?.display_name ?? "");
  }

  async function saveRename() {
    try {
      await setStudentDisplayName(editingId, editText);
      setEditingId(null);
      load();
    } catch (e) {
      Alert.alert("Could not save display name", e.message);
    }
  }

  return (
    <Screen>
      {/* Add students (top) */}
      <Card style={{ marginBottom: 16 }}>
        <SectionTitle style={{ marginBottom: 10 }}>Add students</SectionTitle>
        <SearchBox value={q} onChangeText={setQ} placeholder="Search by name or email" />
        <Button title={searching ? "Searching..." : "Search"} onPress={search} disabled={searching} style={{ marginTop: 10, marginBottom: 6 }} />
        {results.map((r) => {
          const name = displayName(r);
          const added = enrolled.has(r.id);
          return (
            <View key={r.id} style={[ui.row, { paddingVertical: 8 }]}>
              <Avatar name={name} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={ui.bold}>{name}</Text>
                <Text style={ui.muted}>{r.email}</Text>
              </View>
              <Button title={added ? "Added" : "Add"} outline={added} disabled={added} onPress={() => add(r.id)} style={{ paddingVertical: 6, paddingHorizontal: 14 }} />
            </View>
          );
        })}
      </Card>

      {/* Student list (bottom) */}
      <Card>
        <SectionTitle style={{ marginBottom: 10 }}>Students in this section ({students.length})</SectionTitle>
        {students.map((s) => {
          const name = displayName(s.profiles);
          const hasCustom = !!s.profiles?.display_name?.trim();
          return (
            <View key={s.student_id} style={{ paddingVertical: 8 }}>
              <View style={ui.row}>
                <Avatar name={name} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={ui.bold}>{name}</Text>
                  <Text style={ui.muted}>{s.profiles?.email}</Text>
                  {hasCustom && s.profiles?.full_name ? (
                    <Text style={[ui.muted, { fontSize: 12 }]}>Account name: {s.profiles.full_name}</Text>
                  ) : null}
                </View>
                {editingId !== s.student_id && (
                  <>
                    <Button title="Rename" outline onPress={() => startRename(s)} style={{ paddingVertical: 6, paddingHorizontal: 12 }} />
                    <Button title="Remove" outline onPress={() => confirmRemove(s.student_id, name)} style={{ paddingVertical: 6, paddingHorizontal: 12 }} />
                  </>
                )}
              </View>

              {editingId === s.student_id && (
                <View style={{ marginTop: 10 }}>
                  <View style={ui.row}>
                    <TextInput
                      value={editText}
                      onChangeText={setEditText}
                      autoFocus
                      maxLength={40}
                      placeholder="Display name"
                      placeholderTextColor={colors.faint}
                      style={[ui.input, { flex: 1 }]}
                    />
                    <Button title="Save" onPress={saveRename} style={{ paddingVertical: 11, paddingHorizontal: 14 }} />
                    <Pressable onPress={() => setEditingId(null)} hitSlop={10}>
                      <Ionicons name="close" size={22} color={colors.muted} />
                    </Pressable>
                  </View>
                  <Text style={[ui.muted, { fontSize: 12, marginTop: 6 }]}>Leave empty to go back to the student's account name.</Text>
                </View>
              )}
            </View>
          );
        })}
        {!students.length && <Text style={ui.muted}>No students yet. Search above to add some.</Text>}
      </Card>
    </Screen>
  );
}