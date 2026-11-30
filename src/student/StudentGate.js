import { useCallback, useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";
import { supabase } from "../lib/supabase";
import { Button } from "../ui";
import { colors } from "../theme";
import StudentTabs from "./StudentTabs";

// Only students enrolled in at least one section can use the app.
export default function StudentGate() {
  const { user, signOut } = useAuth();
  const [state, setState] = useState("checking"); // checking | enrolled | blocked | error
  const [message, setMessage] = useState("");

  const check = useCallback(async () => {
    setState("checking");
    const { count, error } = await supabase
      .from("section_students")
      .select("section_id", { count: "exact", head: true })
      .eq("student_id", user.id);
    if (error) {
      setMessage(error.message);
      setState("error");
      return;
    }
    setState(count > 0 ? "enrolled" : "blocked");
  }, [user.id]);

  useEffect(() => {
    check();
  }, [check]);

  if (state === "enrolled") return <StudentTabs />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 28 }}>
        {state === "checking" ? (
          <>
            <ActivityIndicator size="large" color={colors.brand} />
            <Text style={{ marginTop: 14, color: colors.muted }}>Checking your enrollment...</Text>
          </>
        ) : state === "blocked" ? (
          <>
            <Text style={{ fontSize: 22, fontWeight: "700", color: colors.text, textAlign: "center" }}>Not enrolled yet</Text>
            <Text style={{ marginTop: 8, color: colors.muted, textAlign: "center" }}>
              You are not enrolled in any section, so you can't use LabTrack yet. Ask your teacher to add you to their section using this email:
            </Text>
            <Text style={{ marginTop: 10, fontWeight: "700", color: colors.text }}>{user.email}</Text>
            <Text style={{ marginTop: 10, color: colors.muted, textAlign: "center" }}>
              After you are added, tap Check again.
            </Text>
            <Button title="Check again" onPress={check} style={{ marginTop: 20, alignSelf: "stretch" }} />
            <Button title="Sign out" outline onPress={() => signOut().catch(console.error)} style={{ marginTop: 10, alignSelf: "stretch" }} />
          </>
        ) : (
          <>
            <Text style={{ fontSize: 20, fontWeight: "700", color: colors.text, textAlign: "center" }}>Something went wrong</Text>
            <Text style={{ marginTop: 8, color: colors.danger, textAlign: "center" }}>{message}</Text>
            <Button title="Try again" onPress={check} style={{ marginTop: 20, alignSelf: "stretch" }} />
            <Button title="Sign out" outline onPress={() => signOut().catch(console.error)} style={{ marginTop: 10, alignSelf: "stretch" }} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}