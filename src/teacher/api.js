import { supabase } from "../lib/supabase";

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// ---------- subjects and sections ----------
export async function fetchSubjects(teacherId) {
  return check(
    await supabase
      .from("subjects")
      .select("id, code, name, sections(id, name, section_students(count))")
      .eq("teacher_id", teacherId)
      .order("code")
  );
}
export async function addSubject(teacherId, code, name) {
  return check(await supabase.from("subjects").insert({ teacher_id: teacherId, code, name }));
}
export async function updateSubject(id, code, name) {
  return check(await supabase.from("subjects").update({ code, name }).eq("id", id));
}
export async function deleteSubject(id) {
  return check(await supabase.from("subjects").delete().eq("id", id));
}
export async function addSection(subjectId, name) {
  return check(await supabase.from("sections").insert({ subject_id: subjectId, name }));
}
export async function updateSection(id, name) {
  return check(await supabase.from("sections").update({ name }).eq("id", id));
}
export async function deleteSection(id) {
  return check(await supabase.from("sections").delete().eq("id", id));
}
export async function fetchSections() {
  return check(await supabase.from("sections").select("id, name, subjects(code, name)").order("name"));
}

// ---------- students in a section ----------
export async function fetchSectionStudents(sectionId) {
  return check(
    await supabase
      .from("section_students")
      .select("student_id, profiles(id, full_name, display_name, email)")
      .eq("section_id", sectionId)
  );
}
export async function searchStudents(text) {
  const clean = text.replace(/[,()%*]/g, "").trim();
  let query = supabase
    .from("profiles")
    .select("id, full_name, display_name, email")
    .eq("role", "student")
    .order("full_name")
    .limit(20);
  if (clean) query = query.or(`full_name.ilike.%${clean}%,display_name.ilike.%${clean}%,email.ilike.%${clean}%`);
  return check(await query);
}
export async function addStudentToSection(sectionId, studentId) {
  const { error } = await supabase.from("section_students").insert({ section_id: sectionId, student_id: studentId });
  if (error && error.code !== "23505") throw error; // 23505 = already in this section
}
export async function removeStudentFromSection(sectionId, studentId) {
  return check(await supabase.from("section_students").delete().eq("section_id", sectionId).eq("student_id", studentId));
}
// A teacher renames one of their students. An empty name resets it to the account name.
export async function setStudentDisplayName(studentId, name) {
  return check(await supabase.rpc("set_display_name", { target: studentId, new_name: name }));
}

// ---------- labs and schedules ----------
export async function fetchLabs() {
  return check(await supabase.from("labs").select("id, name").order("name"));
}
// Only the dates between fromISO and toISO (YYYY-MM-DD), so the list never grows without limit.
export async function fetchSchedules(fromISO, toISO) {
  return check(
    await supabase
      .from("lab_schedules")
      .select("id, section_id, lab_id, schedule_date, start_time, end_time, notes, labs(name), sections(name, subjects(code, name))")
      .gte("schedule_date", fromISO)
      .lte("schedule_date", toISO)
      .order("schedule_date")
      .order("start_time")
      .limit(1000)
  );
}
export async function addSchedules(rows) {
  return check(await supabase.from("lab_schedules").insert(rows));
}
export async function updateSchedule(id, patch) {
  return check(await supabase.from("lab_schedules").update(patch).eq("id", id));
}
export async function deleteSchedule(id) {
  return check(await supabase.from("lab_schedules").delete().eq("id", id));
}

// ---------- attendance ----------
// One row per student per lab session of this section on this date,
// with status: present, late, absent or pending (session not over yet).
export async function fetchSectionAttendance(sectionId, dateISO) {
  return check(await supabase.rpc("section_attendance", { p_section: sectionId, p_date: dateISO }));
}