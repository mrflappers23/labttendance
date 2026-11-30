import { useEffect, useState } from "react";
import { View, Text, Alert } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { Screen, Subtitle, Card, Avatar, Button, styles as ui } from "../ui";
import Field from "./Field";
import { displayName } from "../displayName";
import useMyProfile from "../student/useMyProfile";
import { setDisplayName } from "../student/api";

export default function TeacherAccount() {
  const { user, signOut } = useAuth();
  const { me, reload } = useMyProfile();
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (me) setText(me.display_name ?? "");
  }, [me]);

  async function save() {
    setSaving(true);
    try {
      await setDisplayName(user.id, text);
      await reload();
      Alert.alert("Saved", "Your display name has been updated.");
    } catch (e) {
      Alert.alert("Could not save", e.message);
    } finally {
      setSaving(false);
    }
  }

  const shownName = me ? displayName(me) : "Teacher";

  return (
    <Screen>
      <Subtitle>Your display name is what your students see as your professor name. Your email stays visible too.</Subtitle>

      <Card style={{ marginBottom: 12 }}>
        <View style={[ui.row, { marginBottom: 18 }]}>
          <Avatar name={shownName} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={ui.h2}>{shownName}</Text>
            <Text style={ui.muted}>Teacher</Text>
          </View>
        </View>

        <Field
          label="Display name"
          value={text}
          onChangeText={setText}
          placeholder="How should students see you?"
          autoCapitalize="words"
          maxLength={40}
        />
        <Text style={[ui.muted, { fontSize: 12, marginBottom: 12 }]}>Leave empty to use your account name.</Text>
        <Button title={saving ? "Saving..." : "Save display name"} onPress={save} disabled={saving} />
      </Card>

      <Card style={{ marginBottom: 12 }}>
        <Text style={ui.muted}>Email</Text>
        <Text style={[ui.bold, { marginBottom: 12 }]}>{me?.email || user.email}</Text>
        <Text style={ui.muted}>Account name</Text>
        <Text style={ui.bold}>{me?.full_name || "Not set"}</Text>
      </Card>

      <Button title="Sign out" outline onPress={() => signOut().catch(console.error)} />
    </Screen>
  );
}