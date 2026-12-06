// Small formatting helpers shared by the screens.

export const initials = (name) =>
  name.split(" ").map((w) => w[0]).slice(0, 2).join("");

export const fmtTime = (t) =>
  t ? new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "–";

export const fmtDate = (t) =>
  new Date(t).toLocaleDateString([], { month: "short", day: "numeric" });

export function duration(from, to) {
  const m = Math.max(0, Math.round(((to ?? Date.now()) - from) / 6e4));
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}

// "just now", "5 min ago", "3 h ago", "2 d ago", and a date once it is a week or more old.
export function timeAgo(t) {
  const m = Math.floor((Date.now() - t) / 6e4);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return d < 7 ? `${d} d ago` : fmtDate(t);
}