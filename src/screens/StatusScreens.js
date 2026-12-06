import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../ui";
import { colors } from "../theme";

function Centered({ children }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={s.center}>{children}</View>
    </SafeAreaView>
  );
}

export function LoadingScreen() {
  return (
    <Centered>
      <ActivityIndicator size="large" color={colors.brand} />
      <Text style={[s.sub, { marginTop: 14 }]}>Loading account...</Text>
    </Centered>
  );
}

// The user is logged in but has no row in the "profiles" table.
export function AccessPending() {
  const { profileError, profileFailed, retryProfile, signOut } = useAuth();

  if (profileFailed) {
    return (
      <Centered>
        <Text style={s.title}>Could not load your account</Text>
        <Text style={s.sub}>Check your internet connection and try again.</Text>
        {profileError ? <Text style={s.err}>{profileError}</Text> : null}
        <Button title="Try again" onPress={retryProfile} style={{ marginTop: 20, alignSelf: "stretch" }} />
        <Button title="Sign Out" outline onPress={() => signOut().catch(console.error)} style={{ marginTop: 10, alignSelf: "stretch" }} />
      </Centered>
    );
  }

  return (
    <Centered>
      <Text style={s.title}>Account setup required</Text>
      <Text style={s.sub}>Your account does not have an active LabTrack profile. Please contact the administrator.</Text>
      <Button title="Sign Out" onPress={() => signOut().catch(console.error)} style={{ marginTop: 20 }} />
    </Centered>
  );
}

// Temporary landing page for teacher and student accounts.
export function RoleLanding() {
  const { profile, signOut } = useAuth();
  const role = profile.role.charAt(0).toUpperCase() + profile.role.slice(1);
  return (
    <Centered>
      <Text style={s.title}>Welcome, {profile.full_name}</Text>
      <Text style={s.sub}>You are logged in as {role}.</Text>
      <Text style={[s.sub, { color: colors.faint, marginTop: 12 }]}>
        Your {role.toLowerCase()} dashboard will be available in the next development phase.
      </Text>
      <Button title="Sign Out" onPress={() => signOut().catch(console.error)} style={{ marginTop: 20 }} />
    </Centered>
  );
}

export function NoAccess() {
  const { signOut } = useAuth();
  return (
    <Centered>
      <Text style={s.title}>Access Denied</Text>
      <Text style={s.sub}>You do not have permission to access this app.</Text>
      <Button title="Sign Out" onPress={() => signOut().catch(console.error)} style={{ marginTop: 20 }} />
    </Centered>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, textAlign: "center" },
  sub: { fontSize: 14, color: colors.muted, textAlign: "center", marginTop: 8 },
  err: { fontSize: 12, color: colors.danger, textAlign: "center", marginTop: 10 },
});