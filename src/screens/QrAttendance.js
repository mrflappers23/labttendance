import { useCallback, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import QRCode from "react-native-qrcode-svg";
import { supabase } from "../lib/supabase";
import { Screen, Subtitle, Card, Button, styles as ui } from "../ui";
import { colors } from "../theme";

// Admin-only screen. The codes come from the database (admin_lab_codes), never from the app bundle.
// The code text is deliberately not printed under the QR image.
export default function QrAttendance() {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: err } = await supabase.rpc("admin_lab_codes");
    if (err) setError(err.message);
    else setLabs(data ?? []);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <Screen>
      <Subtitle>Print each code and post it at the entrance of its laboratory. Do not share these codes digitally.</Subtitle>

      {loading ? <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 24 }} /> : null}

      {error ? (
        <Card style={{ marginBottom: 12 }}>
          <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text>
          <Button title="Try again" outline onPress={load} />
        </Card>
      ) : null}

      {labs.map((lab) => (
        <Card key={lab.id} style={{ alignItems: "center", marginBottom: 12 }}>
          <View style={{ backgroundColor: "#fff", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <QRCode value={lab.qr_code} size={150} />
          </View>
          <Text style={[ui.h2, { marginTop: 12 }]}>{lab.name}</Text>
        </Card>
      ))}

      {!loading && !error && !labs.length ? <Text style={ui.muted}>No laboratories found.</Text> : null}
    </Screen>
  );
}