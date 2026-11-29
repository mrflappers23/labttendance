import { View, Text } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { Screen, Subtitle, Card, Avatar, Button, styles as ui } from "../ui";

export default function SettingsScreen() {
  const { profile, user, signOut } = useAuth();
  const name = profile?.full_name || "User";
  const email = profile?.email || user?.email || "";

  return (
    <Screen>
      <Subtitle>Manage your administrator account.</Subtitle>
      <Card>
        <View style={[ui.row, { marginBottom: 18 }]}>
          <Avatar name={name} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={ui.h2}>{name}</Text>
            <Text style={ui.muted}>Administrator</Text>
          </View>
        </View>
        <Text style={ui.muted}>Full name</Text>
        <Text style={[ui.bold, { marginBottom: 12 }]}>{name}</Text>
        <Text style={ui.muted}>School email</Text>
        <Text style={[ui.bold, { marginBottom: 18 }]}>{email}</Text>
        <Button title="Sign out" outline onPress={() => signOut().catch(console.error)} />
      </Card>
    </Screen>
  );
}
