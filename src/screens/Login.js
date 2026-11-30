import { signInWithGoogle } from "../lib/googleSignIn";
import { useState } from "react";
import { View, Text, TextInput, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";
import { Button } from "../ui";
import { colors } from "../theme";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    setError("");
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      // AuthContext notices the login, loads the profile, and the navigator switches screens.
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setSubmitting(true);
    try { await signInWithGoogle(); }
    catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <View style={s.card}>
            <View style={s.logo}><Text style={s.logoText}>L</Text></View>
            <Text style={s.title}>Welcome to Labttendance</Text>
            <Text style={s.sub}>Laboratory Attendance Management System</Text>

            <Text style={s.label}>School Email</Text>
            <TextInput
              style={s.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your school email"
              placeholderTextColor={colors.faint}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="username"
            />

            <Text style={s.label}>Password</Text>
            <TextInput
              style={s.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor={colors.faint}
              secureTextEntry
              autoCapitalize="none"
              textContentType="password"
              onSubmitEditing={handleLogin}
            />

            {error ? <Text style={s.error}>{error}</Text> : null}

            <Button
              title={submitting ? "Signing in..." : "Sign In"}
              onPress={handleLogin}
              disabled={submitting || !email || !password}
              style={{ marginTop: 18 }}
            />

            <Text style={{ textAlign: "center", color: colors.faint, marginVertical: 14 }}>or</Text>
            <Button title="Continue with Google" outline onPress={handleGoogle} disabled={submitting} />

            <Text style={s.footer}>
              Authorized students, teachers, and administrators only. Contact your administrator if you need an account.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: "center", padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 24 },
  logo: { width: 56, height: 56, borderRadius: 14, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: 14 },
  logoText: { color: "#fff", fontSize: 26, fontWeight: "800" },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, textAlign: "center" },
  sub: { fontSize: 13, color: colors.muted, textAlign: "center", marginTop: 6, marginBottom: 22 },
  label: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 6, marginTop: 4 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.text, marginBottom: 10 },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: 10, fontSize: 13, marginTop: 4, overflow: "hidden" },
  footer: { fontSize: 12, color: colors.faint, textAlign: "center", marginTop: 22 },
});
