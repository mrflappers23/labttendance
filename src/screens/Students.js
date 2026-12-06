import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Subtitle, Card, Avatar, SearchBox, Button, styles as ui } from "../ui";
import { colors } from "../theme";
import { fetchStudents } from "../admin/api";

const PAGE = 20;

export default function Students() {
  const navigation = useNavigation();
  const [q, setQ] = useState("");
  const [search, setSearch] = useState(""); // q after the user stops typing
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const latest = useRef(0); // ignores answers that arrive after a newer request

  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(
    async (offset) => {
      const id = ++latest.current;
      if (offset === 0) setLoading(true);
      else setLoadingMore(true);
      setError("");
      try {
        const d = await fetchStudents(search, offset, PAGE);
        if (id !== latest.current) return;
        setTotal(d.total);
        setRows((prev) => (offset === 0 ? d.rows : [...prev, ...d.rows]));
      } catch (e) {
        console.warn("Students load failed:", e.message);
        if (id === latest.current) setError("Could not load students. Check your connection and try again.");
      } finally {
        if (id === latest.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search]
  );

  // Loads on first show, when the tab is shown again, and when the search text changes.
  useFocusEffect(
    useCallback(() => {
      load(0);
    }, [load])
  );

  function loadMore() {
    if (loading || loadingMore || error || rows.length >= total) return;
    load(rows.length);
  }

  return (
    <FlatList
      data={rows}
      keyExtractor={(s) => s.id}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <Subtitle>View students who attended a laboratory and check their details.</Subtitle>
          <SearchBox value={q} onChangeText={setQ} placeholder="Search by name or email" />
          {!loading && !error ? (
            <Text style={[ui.muted, { marginTop: 8 }]}>
              {total} {total === 1 ? "student" : "students"}
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        loading ? (
          <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 24 }} />
        ) : error ? (
          <Card>
            <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text>
            <Button title="Try again" outline onPress={() => load(0)} />
          </Card>
        ) : (
          <Text style={ui.muted}>{search ? `No students match “${search}”.` : "No students yet."}</Text>
        )
      }
      ListFooterComponent={
        loadingMore ? (
          <ActivityIndicator color={colors.brand} style={{ marginTop: 14 }} />
        ) : error && rows.length ? (
          <Button title="Could not load more. Tap to retry" outline onPress={() => load(rows.length)} style={{ marginTop: 14 }} />
        ) : null
      }
      renderItem={({ item: s }) => (
        <Pressable onPress={() => navigation.navigate("StudentDetail", { studentId: s.id })}>
          <Card style={[ui.row, { padding: 14 }]}>
            <Avatar name={s.name} />
            <View style={{ flex: 1 }}>
              <Text style={ui.bold} numberOfLines={1}>{s.name}</Text>
              <Text style={ui.muted} numberOfLines={1}>{s.sections || "Not enrolled in a section"}</Text>
            </View>
            <Text style={ui.muted}>{s.sessions} {s.sessions === 1 ? "session" : "sessions"}</Text>
          </Card>
        </Pressable>
      )}
    />
  );
}