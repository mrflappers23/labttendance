import { useEffect, useState } from "react";
import { View, Text, Alert } from "react-native";
import { Screen, Subtitle, Card, Chip, Button, styles as ui } from "../ui";
import Field from "./Field";
import { fetchSections, fetchLabs, addSchedules, updateSchedule } from "./api";
import { todayISO, addDays, normalizeTime } from "./dateUtils";

const chips = { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 };

export default function ScheduleForm({ route, navigation }) {
  const editing = route.params?.schedule;
  const [sections, setSections] = useState([]);
  const [labs, setLabs] = useState([]);
  const [sectionId, setSectionId] = useState(editing?.section_id ?? null);
  const [labId, setLabId] = useState(editing?.lab_id ?? null);
  const [date, setDate] = useState(editing?.schedule_date ?? route.params?.date ?? todayISO());
  const [start, setStart] = useState(editing ? editing.start_time.slice(0, 5) : "08:00");
  const [end, setEnd] = useState(editing ? editing.end_time.slice(0, 5) : "10:00");
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [weeks, setWeeks] = useState("1");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([fetchSections(), fetchLabs()])
      .then(([s, l]) => {
        setSections(s);
        setLabs(l);
      })
      .catch((e) => Alert.alert("Could not load options", e.message));
  }, []);

  async function save() {
    const s = normalizeTime(start);
    const e = normalizeTime(end);
    if (!sectionId || !labId) return Alert.alert("Missing info", "Choose a section and a laboratory.");
    if (!s || !e) return Alert.alert("Invalid time", "Use 24-hour times like 08:00 or 13:30.");
    if (e <= s) return Alert.alert("Invalid time", "The end time must be after the start time.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Alert.alert("Invalid date", "Use the format YYYY-MM-DD.");

    setSaving(true);
    try {
      const base = { section_id: sectionId, lab_id: labId, start_time: s, end_time: e, notes: notes.trim() || null };
      if (editing) {
        await updateSchedule(editing.id, { ...base, schedule_date: date });
      } else {
        const count = Math.min(Math.max(parseInt(weeks, 10) || 1, 1), 20);
        const rows = Array.from({ length: count }, (_, i) => ({ ...base, schedule_date: addDays(date, i * 7) }));
        await addSchedules(rows);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert("Could not save", err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <Subtitle>{editing ? "Edit this laboratory schedule." : "Reserve a laboratory for one of your sections."}</Subtitle>
      <Card>
        <Text style={[ui.bold, { marginBottom: 8 }]}>Section</Text>
        <View style={chips}>
          {sections.map((s) => (
            <Chip key={s.id} label={`${s.subjects?.code ?? ""} · ${s.name}`} active={s.id === sectionId} onPress={() => setSectionId(s.id)} />
          ))}
        </View>
        {!sections.length && (
          <Text style={[ui.muted, { marginBottom: 16 }]}>No sections yet. Add a subject and a section on the Subjects tab first.</Text>
        )}

        <Text style={[ui.bold, { marginBottom: 8 }]}>Laboratory</Text>
        <View style={chips}>
          {labs.map((l) => (
            <Chip key={l.id} label={l.name} active={l.id === labId} onPress={() => setLabId(l.id)} />
          ))}
        </View>

        <Field label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Start (24-hour)" value={start} onChangeText={setStart} placeholder="08:00" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="End (24-hour)" value={end} onChangeText={setEnd} placeholder="10:00" />
          </View>
        </View>
        <Field label="Notes (optional)" value={notes} onChangeText={setNotes} autoCapitalize="sentences" />
        {!editing && <Field label="Repeat weekly for how many weeks?" value={weeks} onChangeText={setWeeks} keyboardType="number-pad" />}

        <Button title={saving ? "Saving..." : editing ? "Save changes" : "Add to schedule"} onPress={save} disabled={saving} />
      </Card>
    </Screen>
  );
}