import { createContext, useContext, useState } from "react";
import { STUDENTS, LABS, makeRecords } from "./data";

const DataContext = createContext(null);

// Sample students and attendance records (replace with Supabase tables later).
export function DataProvider({ children }) {
  const [students] = useState(STUDENTS);
  const [records, setRecords] = useState(makeRecords);

  const nameOf = (id) => students.find((s) => s.id === id)?.name ?? "Unknown";

  // Admin presses "Time out" on a live session.
  const timeOut = (recordId) =>
    setRecords((rs) => rs.map((r) => (r.id === recordId ? { ...r, timeOut: Date.now() } : r)));

  // A QR scan: scanning the lab you are in times you out, any other lab times you in.
  const scan = (studentId, lab) => {
    const now = Date.now();
    const open = records.find((r) => r.studentId === studentId && !r.timeOut);
    const who = nameOf(studentId);

    if (open && open.lab === lab) {
      timeOut(open.id);
      return `${who} timed out of ${LABS[lab]}.`;
    }

    setRecords((rs) => [
      ...rs.map((r) => (open && r.id === open.id ? { ...r, timeOut: now } : r)),
      { id: Math.max(0, ...rs.map((r) => r.id)) + 1, studentId, lab, timeIn: now, timeOut: null },
    ]);
    return `${who} timed in to ${LABS[lab]}.`;
  };

  return (
    <DataContext.Provider value={{ students, records, nameOf, timeOut, scan }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
