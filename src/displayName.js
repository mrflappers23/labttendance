// Shows the student's chosen display name, or falls back to their account name, then email.
export function displayName(profile) {
  const custom = profile?.display_name?.trim();
  return custom || profile?.full_name || profile?.email || "Student";
}