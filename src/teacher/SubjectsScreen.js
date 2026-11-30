import { useCallback, useState } from "react";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useAuth } from "../auth/AuthContext";
import { Screen, Subtitle, Card, SectionTitle, Button, styles as ui } from "../ui";
import { colors } from "../theme";
import Field from "./Field";
import {
  fetchSubjects,
  addSubject,
  updateSubject,
  deleteSubject,
  addSection,
  updateSection,
  deleteSection,
} from "./api";

export default function SubjectsScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [subjects, setSubjects] = useState([]);

  // "Add a subject" form
  const [code, setCode] = useState("");
  const [name, setName] = useState("");

  // new section name typed under each subject
  const [drafts, setDrafts] = useState({});

  // editing a subject
  const [editingSubjectId, setEditingSubjectId] = useState(null);
  const [editCode, setEditCode] = useState("");
  const [editName, setEditName] = useState("");

  // editing (renaming) a section
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [editSectionText, setEditSectionText] = useState("");

  const load = useCallback(async () => {
    try {
      setSubjects(await fetchSubjects(user.id));
    } catch (e) {
      Alert.alert("Could not load subjects", e.message);
    }
  }, [user.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function run(action) {
    try {
      await action();
      await load();
    } catch (e) {
      if (e.code === "23505") {
        Alert.alert("Already exists", "A subject or section with that name or code already exists here. Choose a different one.");
      } else {
        Alert.alert("Error", e.message);
      }
    }
  }

  function confirmDelete(title, message, action) {
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => run(action) },
    ]);
  }

  // ----- subjects -----
  function createSubject() {
    if (!code.trim() || !name.trim()) return Alert.alert("Missing info", "Enter a subject code and a name.");
    run(async () => {
      await addSubject(user.id, code.trim().toUpperCase(), name.trim());
      setCode("");
      setName("");
    });
  }

  function startEditSubject(sub) {
    setEditingSubjectId(sub.id);
    setEditCode(sub.code);
    setEditName(sub.name);
  }

  function saveSubject() {
    if (!editCode.trim() || !editName.trim()) return Alert.alert("Missing info", "Enter a subject code and a name.");
    run(async () => {
      await updateSubject(editingSubjectId, editCode.trim().toUpperCase(), editName.trim());
      setEditingSubjectId(null);
    });
  }

  // ----- sections -----
  function createSection(subjectId) {
    const text = (drafts[subjectId] || "").trim();
    if (!text) return;
    run(async () => {
      await addSection(subjectId, text);
      setDrafts((d) => ({ ...d, [subjectId]: "" }));
    });
  }

  function startEditSection(section) {
    setEditingSectionId(section.id);
    setEditSectionText(section.name);
  }

  function saveSection() {
    const text = editSectionText.trim();
    if (!text) return Alert.alert("Missing info", "The section name can't be empty.");
    run(async () => {
      await updateSection(editingSectionId, text);
      setEditingSectionId(null);
    });
  }

  return (
    <Screen>
      <Subtitle>Manage your subjects and the sections you handle. Tap View on a section to see and manage its students.</Subtitle>

      <Card style={{ marginBottom: 16 }}>
        <SectionTitle style={{ marginBottom: 12 }}>Add a subject</SectionTitle>
        <Field label="Subject code" value={code} onChangeText={setCode} placeholder="IT101" autoCapitalize="characters" />
        <Field label="Subject name" value={name} onChangeText={setName} placeholder="Introduction to Computing" autoCapitalize="words" />
        <Button title="Add subject" onPress={createSubject} />
      </Card>

      {subjects.map((sub) => (
        <Card key={sub.id} style={{ marginBottom: 12 }}>
          {editingSubjectId === sub.id ? (
            <View>
              <Field label="Subject code" value={editCode} onChangeText={setEditCode} autoCapitalize="characters" />
              <Field label="Subject name" value={editName} onChangeText={setEditName} autoCapitalize="words" />
              <View style={ui.row}>
                <Button title="Save" onPress={saveSubject} style={{ flex: 1 }} />
                <Button title="Cancel" outline onPress={() => setEditingSubjectId(null)} style={{ flex: 1 }} />
              </View>
            </View>
          ) : (
            <View style={[ui.row, { justifyContent: "space-between" }]}>
              <View style={{ flex: 1 }}>
                <Text style={ui.h2}>{sub.code}</Text>
                <Text style={ui.muted}>{sub.name}</Text>
              </View>
              <Button title="Edit" outline onPress={() => startEditSubject(sub)} style={{ paddingVertical: 8, paddingHorizontal: 14 }} />
              <Pressable
                onPress={() => confirmDelete("Delete subject?", "Its sections, student lists and schedules will be deleted too.", () => deleteSubject(sub.id))}
                hitSlop={10}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>
          )}

          {[...sub.sections]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((sec) => (
              <View key={sec.id} style={{ marginTop: 10, backgroundColor: colors.brandSoft, borderRadius: 12, padding: 12 }}>
                {editingSectionId === sec.id ? (
                  <View style={ui.row}>
                    <TextInput
                      value={editSectionText}
                      onChangeText={setEditSectionText}
                      autoFocus
                      placeholder="Section name"
                      placeholderTextColor={colors.faint}
                      style={[ui.input, { flex: 1 }]}
                    />
                    <Button title="Save" onPress={saveSection} style={{ paddingVertical: 11, paddingHorizontal: 14 }} />
                    <Pressable onPress={() => setEditingSectionId(null)} hitSlop={10}>
                      <Ionicons name="close" size={22} color={colors.muted} />
                    </Pressable>
                  </View>
                ) : (
                  <View>
                    <Text style={ui.bold}>{sec.name}</Text>
                    <Text style={ui.muted}>{sec.section_students?.[0]?.count ?? 0} students</Text>
                    <View style={[ui.row, { marginTop: 10 }]}>
                      <Button
                        title="View"
                        onPress={() => navigation.navigate("SectionDetail", { sectionId: sec.id, title: `${sub.code} · ${sec.name}` })}
                        style={{ paddingVertical: 8, paddingHorizontal: 20 }}
                      />
                      <Button title="Edit" outline onPress={() => startEditSection(sec)} style={{ paddingVertical: 8, paddingHorizontal: 14 }} />
                      <View style={{ flex: 1 }} />
                      <Pressable
                        onPress={() => confirmDelete("Delete section?", "Its student list and schedules will be deleted too.", () => deleteSection(sec.id))}
                        hitSlop={10}
                      >
                        <Ionicons name="trash-outline" size={20} color={colors.danger} />
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            ))}

          <View style={[ui.row, { marginTop: 12 }]}>
            <TextInput
              value={drafts[sub.id] || ""}
              onChangeText={(t) => setDrafts((d) => ({ ...d, [sub.id]: t }))}
              placeholder="New section, e.g. BSIT 1A"
              placeholderTextColor={colors.faint}
              style={[ui.input, { flex: 1 }]}
            />
            <Button title="Add" outline onPress={() => createSection(sub.id)} style={{ paddingVertical: 11 }} />
          </View>
        </Card>
      ))}
      {!subjects.length && <Text style={ui.muted}>No subjects yet. Add your first one above.</Text>}
    </Screen>
  );
}