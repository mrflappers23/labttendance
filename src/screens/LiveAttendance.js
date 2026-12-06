import { useCallback, useRef, useState } from "react";
import { View, Text, Alert, ActivityIndicator } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Screen, Subtitle, Card, SectionTitle, Avatar, Button, styles as ui } from "../ui";
import { fmtTime, duration } from "../data";
import { colors } from "../theme";
import { fetchLive, forceTimeOut, closeStaleSessions } from "../admin/api";

const REFRESH_MS = 30000; // the list refreshes itself while this tab is open
const ms = (iso) => new Date(iso).getTime();

export default function LiveAttendance() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [closingStale, setClosingStale] = useState(false);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current;
    try {
      const d = await fetchLive();
      if (id !== latest.current) return;
      setData(d);
      setError("");
    } catch (e) {
      console.warn("Live attendance failed:", e.message);
      if (id === latest.current) setError("Could not refresh. Check your connection.");
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      const timer = setInterval(load, REFRESH_MS);
      return () => clearInterval(timer);
    }, [load])
  );

  function confirmTimeOut(r) {
    Alert.alert(
      `Time out ${r.student}?`,
      `This ends their session in ${r.lab ?? "the laboratory"} now. Use it when a student left without scanning out.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Time out",
          style: "destructive",
          onPress: async () => {
            setBusyId(r.id);
            try {
              const res = await forceTimeOut(r.id);
              if (!res.closed) Alert.alert("Already closed", "This session was already closed.");
              await load();
            } catch (e) {
              console.warn("Force time-out failed:", e.message);
              Alert.alert("Could not time out", "Please try again.");
            } finally {
              setBusyId(null);
            }
          },
        },
      ]
    );
  }

  function confirmCloseStale(count) {
    Alert.alert(
      `Close ${count} old ${count === 1 ? "session" : "sessions"}?`,
      "These students never scanned out. Each session ends at the scheduled end of its class, or 3 hours after the student scanned in if it has none, and is marked as closed automatically.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Close",
          style: "destructive",
          onPress: async () => {
            setClosingStale(true);
            try {
              await closeStaleSessions();
              await load();
            } catch (e) {
              console.warn("Closing old sessions failed:", e.message);
              Alert.alert("Could not close the sessions", "Please try again.");
            } finally {
              setClosingStale(false);
            }
          },
        },
      ]
    );
  }

  const inLab = data?.in_lab ?? [];
  const left = data?.recent_left ?? [];

  return (
    <Screen>
      <Subtitle>Students currently inside a laboratory, with their time in and time out. Updates every 30 seconds.</Subtitle>

      {loading && !data ? <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 24 }} /> : null}

      {error ? (
        <Card style={{ marginBottom: 12 }}>
          <Text style={{ color: colors.danger, marginBottom: data ? 0 : 10 }}>{error}</Text>
          {!data ? <Button title="Try again" outline onPress={load} /> : null}
        </Card>
      ) : null}

      {data ? (
        <>
          <SectionTitle style={{ marginBottom: 10 }}>In a lab right now ({inLab.length})</SectionTitle>
          {inLab.map((r) => (
            <Card key={r.id} style={{ marginBottom: 10, padding: 14 }}>
              <View style={ui.row}>
                <Avatar name={r.student} />
                <View style={{ flex: 1 }}>
                  <Text style={ui.bold} numberOfLines={1}>{r.student}</Text>
                  <Text style={ui.muted} numberOfLines={1}>
                    {r.lab ?? "Laboratory"}{r.status === "late" ? " · Late" : ""}
                  </Text>
                </View>
                <Button
                  title={busyId === r.id ? "..." : "Time out"}
                  outline
                  disabled={busyId !== null}
                  onPress={() => confirmTimeOut(r)}
                  style={{ paddingVertical: 8, paddingHorizontal: 14 }}
                />
              </View>
              <Text style={[ui.muted, { marginTop: 10 }]}>
                In at {fmtTime(ms(r.time_in))} · {duration(ms(r.time_in))} so far
              </Text>
            </Card>
          ))}
          {!inLab.length && <Text style={ui.muted}>No one is checked in. New scans appear here as they happen.</Text>}

          {data.stale_open > 0 ? (
            <Card style={{ marginTop: 8, padding: 14 }}>
              <Text style={[ui.muted, { marginBottom: 10 }]}>
                {data.stale_open} older {data.stale_open === 1 ? "session was" : "sessions were"} never closed and {data.stale_open === 1 ? "is" : "are"} not shown here.
              </Text>
              <Button
                title={closingStale ? "Closing..." : "Close old sessions"}
                outline
                disabled={closingStale}
                onPress={() => confirmCloseStale(data.stale_open)}
              />
            </Card>
          ) : null}

          <SectionTitle style={{ marginTop: 18, marginBottom: 10 }}>Recently left</SectionTitle>
          {left.map((r) => (
            <Card key={r.id} style={{ marginBottom: 10, padding: 14 }}>
              <View style={[ui.row, { justifyContent: "space-between" }]}>
                <Text style={[ui.bold, { flex: 1 }]} numberOfLines={1}>{r.student}</Text>
                <Text style={ui.muted}>{r.lab ?? "Laboratory"}</Text>
              </View>
              <Text style={[ui.muted, { marginTop: 4 }]}>
                {fmtTime(ms(r.time_in))} to {fmtTime(ms(r.time_out))} · {duration(ms(r.time_in), ms(r.time_out))}
                {r.auto_closed ? " (closed automatically)" : ""}
              </Text>
            </Card>
          ))}
          {!left.length && <Text style={ui.muted}>No one has left yet.</Text>}
        </>
      ) : null}
    </Screen>
  );
}