import { supabase } from "../lib/supabase";

function check({ data, error }) {
  if (error) throw error;
  return data;
}

export async function fetchMyProfile(userId) {
  return check(
    await supabase.from("profiles").select("id, full_name, display_name, email").eq("id", userId).maybeSingle()
  );
}

// An empty name clears the display name.
export async function setDisplayName(userId, name) {
  return check(await supabase.rpc("set_display_name", { target: userId, new_name: name }));
}

export async function fetchEnrollments() {
  return check(await supabase.rpc("my_enrollments"));
}

export async function fetchMySchedules() {
  return check(await supabase.rpc("my_schedules"));
}

// Scanning a lab code times the student in, or out if they are already in that lab.
export async function scanLab(code) {
  const r = check(await supabase.rpc("scan_lab", { p_qr: code.trim() }));
  // the database answers these without raising an error, so that failed attempts can be counted
  if (r?.action === "invalid") throw new Error("This QR code is not a LabTrack laboratory.");
  if (r?.action === "blocked") throw new Error("Too many unrecognized scans. Please wait a few minutes and try again.");
  return r;
}

export async function fetchMyAttendance(userId) {
  return check(
    await supabase
      .from("attendance")
      .select("id, time_in, time_out, status, labs(name)")
      .eq("student_id", userId)
      .order("time_in", { ascending: false })
      .limit(10)
  );
}