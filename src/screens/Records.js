import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, FlatList, ScrollView, ActivityIndicator } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Subtitle, Card, SearchBox, Chip, Pill, Button, styles as ui } from "../ui";
import { fmtDate, fmtTime, duration } from "../data";
import { colors } from "../theme";
import { fetchRecords } from "../admin/api";

const PAGE = 20;
const DAY_MS = 864e5;
const ms = (iso) => new Date(iso).getTime();

// A session with no time out is "In lab" for a day, after that it was simply never closed.
function sessionState(r) {
  if (r.time_out) return { label: "Completed", done: true };
  if (Date.now() - ms(r.time_in) > DAY_MS) return { label: "No time out", done: true };
  return { label: "In lab", done: false };
}

function timesLine(r) {
  const tin = ms(r.time_in);
  if (!r.time_out) return `In ${fmtTime(tin)} · Out –`;
  const tout = ms(r.time_out);
  return `In ${fmtTime(tin)} · Out ${fmtTime(tout)} · ${duration(tin, tout)}${r.auto_closed ? " (closed automatically)" : ""}`;
}

export default function Records() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState(""); // q after the user stops typing
  const [lab, setLab] = useState(null); // lab id, or null for all labs
  const [labs, setLabs] = useState([]);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null); // { more: true } when only the next page failed
  const latest = useRef(0); // ignores answers that arrive after a newer request
  const shown = useRef("|"); // the search and lab the rows on screen belong to

  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  // cursor is null for the first page, otherwise the last row on screen.
  const load = useCallback(
    async (cursor) => {
      const id = ++latest.current;
      const first = !cursor;
      if (first) {
        setLoading(true);
        // A different search or lab: drop the old rows now instead of showing them under the new filter.
        const key = `${search}|${lab ?? ""}`;
        if (shown.current !== key) {
          shown.current = key;
          setRows([]);
          setTotal(0);
          setHasMore(false);
        }
      } else {
        setLoadingMore(true);
      }
      setError(null);
      try {
        const d = await fetchRecords(search, lab, cursor, PAGE);
        if (id !== latest.current) return;
        if (first) {
          setTotal(d.total);
          setLabs(d.labs);
        }
        setHasMore(d.has_more);
        setRows((prev) => (first ? d.rows : [...prev, ...d.rows]));
      } catch (e) {
        console.warn("Records load failed:", e.message);
        if (id === latest.current) setError({ more: !first });
      } finally {
        if (id === latest.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search, lab]
  );

  // Loads on first show, when the tab is shown again, and when the search or lab filter changes.
  useFocusEffect(
    useCallback(() => {
      load(null);
    }, [load])
  );

  const last = rows[rows.length - 1];

  function loadMore() {
    if (loading || loadingMore || error || !hasMore || !last) return;
    load({ time_in: last.time_in, id: last.id });
  }

  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => r.id}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <Subtitle>Every student’s laboratory sessions and their current status.</Subtitle>
          <SearchBox value={q} onChangeText={setQ} placeholder="Search by student or laboratory" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }} contentContainerStyle={{ gap: 8 }}>
            <Chip label="All labs" active={lab === null} onPress={() => setLab(null)} />
            {labs.map((l) => (
              <Chip key={l.id} label={l.name} active={lab === l.id} onPress={() => setLab(l.id)} />
            ))}
          </ScrollView>
          {!loading && !error ? (
            <Text style={[ui.muted, { marginTop: 8 }]}>
              {total.toLocaleString()} {total === 1 ? "record" : "records"}
            </Text>
          ) : null}
          {error && !error.more && rows.length ? (
            <Text style={{ color: colors.danger, marginTop: 8 }}>Could not refresh. Showing the earlier results.</Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        loading ? (
          <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 24 }} />
        ) : error ? (
          <Card>
            <Text style={{ color: colors.danger, marginBottom: 10 }}>Could not load records. Check your connection and try again.</Text>
            <Button title="Try again" outline onPress={() => load(null)} />
          </Card>
        ) : (
          <Text style={ui.muted}>{search || lab ? "No records match your search." : "No attendance records yet."}</Text>
        )
      }
      ListFooterComponent={
        loadingMore ? (
          <ActivityIndicator color={colors.brand} style={{ marginTop: 14 }} />
        ) : error?.more && last ? (
          <Button
            title="Could not load more. Tap to retry"
            outline
            onPress={() => load({ time_in: last.time_in, id: last.id })}
            style={{ marginTop: 14 }}
          />
        ) : null
      }
      renderItem={({ item: r }) => {
        const state = sessionState(r);
        return (
          <Card style={{ padding: 14 }}>
            <View style={[ui.row, { justifyContent: "space-between" }]}>
              <Text style={[ui.bold, { flex: 1 }]} numberOfLines={1}>{r.student}</Text>
              <Pill done={state.done}>{state.label}</Pill>
            </View>
            <Text style={[ui.muted, { marginTop: 4 }]}>
              {r.lab ?? "Laboratory"} · {fmtDate(ms(r.time_in))}{r.status === "late" ? " · Late" : ""}
            </Text>
            <Text style={ui.muted}>{timesLine(r)}</Text>
          </Card>
        );
      }}
    />
  );
}