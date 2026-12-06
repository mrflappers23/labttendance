import { supabase } from "../lib/supabase";

function deviceTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Manila";
  } catch {
    return "Asia/Manila";
  }
}

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// All functions below are admin-only; the database checks the caller's role.
export async function fetchDashboard() {
  return check(await supabase.rpc("admin_dashboard_summary", { p_tz: deviceTimeZone() }));
}

// One page of students, newest search text applied on the server.
export async function fetchStudents(search, offset, limit) {
  return check(await supabase.rpc("admin_students_list", { p_search: search, p_limit: limit, p_offset: offset }));
}

export async function fetchStudentDetail(studentId, offset, limit) {
  return check(await supabase.rpc("admin_student_detail", { p_id: studentId, p_limit: limit, p_offset: offset }));
}

// Open sessions (last 24h), a count of older never-closed sessions, and the 10 most recent exits.
export async function fetchLive() {
  return check(await supabase.rpc("admin_live_attendance"));
}

// Closes one open session now. Returns { closed: true } or { closed: false, reason }.
export async function forceTimeOut(attendanceId) {
  return check(await supabase.rpc("admin_force_timeout", { p_attendance_id: attendanceId }));
}

// One page of attendance sessions, newest first. labId is null for "all labs".
// cursor is null for the first page, otherwise { time_in, id } of the last row already shown.
// Returns { total, has_more, labs, rows } (total and labs only come with the first page).
export async function fetchRecords(search, labId, cursor, limit) {
  return check(
    await supabase.rpc("admin_records_list", {
      p_search: search,
      p_lab: labId,
      p_limit: limit,
      p_after_time: cursor?.time_in ?? null,
      p_after_id: cursor?.id ?? null,
    })
  );
}

// Totals, the last 7 days, and sessions per laboratory.
export async function fetchReports() {
  return check(await supabase.rpc("admin_reports_summary", { p_tz: deviceTimeZone() }));
}

// Closes sessions that were never timed out and are over 24 hours old. Returns { closed: count }.
export async function closeStaleSessions() {
  return check(await supabase.rpc("admin_close_stale_sessions", { p_tz: deviceTimeZone() }));
}