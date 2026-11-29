import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../auth/AuthContext";
import { Screen, Card, Avatar, styles as ui } from "../ui";
import { colors } from "../theme";

const ITEMS = [
  { to: "QrAttendance", label: "QR Attendance", icon: "qr-code-outline" },
  { to: "Reports", label: "Reports", icon: "bar-chart-outline" },
  { to: "Settings", label: "Profile & Settings", icon: "settings-outline" },
];

export default function More() {
  const navigation = useNavigation();
  const { profile, signOut } = useAuth();
  const name = profile?.full_name || profile?.email || "User";

  return (
    <Screen>
      <Card style={[ui.row, { marginBottom: 16 }]}>
        <Avatar name={name} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={ui.bold}>{name}</Text>
          <Text style={ui.muted}>Administrator</Text>
        </View>
      </Card>

      {ITEMS.map((it) => (
        <Pressable key={it.to} onPress={() => navigation.navigate(it.to)}>
          <Card style={[ui.row, { marginBottom: 10, padding: 14 }]}>
            <Ionicons name={it.icon} size={22} color={colors.brand} />
            <Text style={[ui.bold, { flex: 1 }]}>{it.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.faint} />
          </Card>
        </Pressable>
      ))}

      <Pressable onPress={() => signOut().catch(console.error)}>
        <Card style={[ui.row, { padding: 14, marginTop: 6 }]}>
          <Ionicons name="log-out-outline" size={22} color={colors.danger} />
          <Text style={[ui.bold, { color: colors.danger }]}>Sign out</Text>
        </Card>
      </Pressable>
    </Screen>
  );
}
