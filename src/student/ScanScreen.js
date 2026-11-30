import { useCallback, useRef, useState } from "react";
import { View, Text, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import { useAuth } from "../auth/AuthContext";
import { Screen, Subtitle, Card, SectionTitle, Button, Pill, styles as ui } from "../ui";
import { colors } from "../theme";
import Field from "../teacher/Field";
import { fmtClock } from "../teacher/dateUtils";
import { duration } from "../data";
import { scanLab, fetchMyAttendance } from "./api";

const ms = (iso) => new Date(iso).getTime();
const statusLabel = (s) => (s === "present" ? "Present" : s === "late" ? "Late" : "Not counted for a class");

export default function ScanScreen() {
  const { user } = useAuth();
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  const loadHistory = useCallback(async () => {
    try {
      setHistory(await fetchMyAttendance(user.id));
    } catch (e) {
      Alert.alert("Could not load your attendance", e.message);
    }
  }, [user.id]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  async function submit(code) {
    if (locked.current || !code || !code.trim()) return;
    locked.current = true; // stops the camera from scanning the same code twice
    setBusy(true);
    try {
      const r = await scanLab(code);
      setResult(r);
      setManual("");
      loadHistory();
    } catch (e) {
      Alert.alert("Scan failed", e.message);
    } finally {
      setBusy(false);
      setTimeout(() => {
        locked.current = false;
      }, 2000);
    }
  }

  const open = history.find((h) => !h.time_out);
  const noClass = result?.action === "none";
  const timedOut = result?.action === "out";

  return (
    <Screen>
      <Subtitle>Scan the QR code at the laboratory door when your class starts, and scan it again when you leave.</Subtitle>

      <Card style={[ui.row, { justifyContent: "space-between", marginBottom: 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={ui.bold}>{open ? `In ${open.labs?.name}` : "Not in a lab"}</Text>
          <Text style={ui.muted}>{open ? `Since ${fmtClock(open.time_in)}` : "Scan a lab code to time in."}</Text>
        </View>
        <Pill done={!open}>{open ? "Timed in" : "Timed out"}</Pill>
      </Card>

      {result ? (
        <Card style={{ marginBottom: 12, alignItems: "center", padding: 24 }}>
          {noClass ? (
            <>
              <Text style={[ui.h1, { color: colors.danger, textAlign: "center" }]}>No class right now</Text>
              <Text style={[ui.muted, { marginTop: 8, textAlign: "center" }]}>
                You have no class scheduled in {result.lab} at this time, so this scan was not recorded.
              </Text>
            </>
          ) : (
            <>
              <Text style={[ui.h1, { color: colors.brandDark }]}>{timedOut ? "Timed out" : "Timed in"}</Text>
              <Text style={[ui.bold, { marginTop: 8 }]}>
                {result.lab} at {fmtClock(timedOut ? result.time_out : result.time_in)}
              </Text>
              {timedOut ? (
                <Text style={[ui.muted, { marginTop: 4 }]}>
                  Time spent: {duration(ms(result.time_in), ms(result.time_out))}
                </Text>
              ) : (
                <Text style={[ui.bold, { marginTop: 10, color: result.status === "late" ? "#92400e" : colors.brandDark }]}>
                  {result.status === "late" ? "Marked late" : "Marked present"} · {result.subject_code} {result.section_name}
                </Text>
              )}
            </>
          )}
          <Button title="Scan another code" onPress={() => setResult(null)} style={{ marginTop: 18 }} />
        </Card>
      ) : (
        <Card style={{ padding: 12, marginBottom: 12 }}>
          {!permission ? (
            <Text style={ui.muted}>Checking camera permission...</Text>
          ) : !permission.granted ? (
            <View>
              <Text style={[ui.muted, { marginBottom: 10 }]}>Camera access is needed to scan lab QR codes.</Text>
              <Button title="Allow camera" onPress={requestPermission} />
            </View>
          ) : isFocused ? (
            <View style={{ height: 300, borderRadius: 14, overflow: "hidden" }}>
              <CameraView
                style={{ flex: 1 }}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={busy ? undefined : ({ data }) => submit(data)}
              />
            </View>
          ) : null}
        </Card>
      )}

      <Card style={{ marginBottom: 12 }}>
        <SectionTitle style={{ marginBottom: 4 }}>Camera not working?</SectionTitle>
        <Text style={[ui.muted, { marginBottom: 10 }]}>Type the lab code instead, for example labtrack:lab-1.</Text>
        <Field label="Lab code" value={manual} onChangeText={setManual} placeholder="labtrack:lab-1" />
        <Button title="Submit code" onPress={() => submit(manual)} disabled={busy || !manual.trim()} />
      </Card>

      <SectionTitle style={{ marginBottom: 10 }}>Recent activity</SectionTitle>
      {history.map((h) => (
        <Card key={h.id} style={{ marginBottom: 10, padding: 14 }}>
          <View style={[ui.row, { justifyContent: "space-between" }]}>
            <Text style={ui.bold}>{h.labs?.name}</Text>
            <Text style={{ fontSize: 12, fontWeight: "600", color: h.status === "late" ? "#92400e" : h.status === "present" ? colors.brandDark : colors.muted }}>
              {statusLabel(h.status)}
            </Text>
          </View>
          <Text style={ui.muted}>
            {new Date(h.time_in).toLocaleDateString("en-US", { month: "short", day: "numeric" })} ·{" "}
            {h.time_out ? `${fmtClock(h.time_in)} to ${fmtClock(h.time_out)}` : `In since ${fmtClock(h.time_in)}`}
          </Text>
        </Card>
      ))}
      {!history.length && <Text style={ui.muted}>No scans yet.</Text>}
    </Screen>
  );
}