/* Shared helpers + styles for the Bulk Attendance Update module */

export const C = { ink: "#0f172a", text: "#334155", muted: "#64748b", faint: "#94a3b8", line: "#e2e8f0", lineStrong: "#cbd5e1", bg: "#f8fafc" };
export const R = "3px";
export const FONT = 12;

export const TONE = {
  good: { fg: "#15803d", bg: "#dcfce7", bd: "#86efac", bar: "#16a34a" },
  ok: { fg: "#1d4ed8", bg: "#dbeafe", bd: "#93c5fd", bar: "#2563eb" },
  warn: { fg: "#b45309", bg: "#fef3c7", bd: "#fcd34d", bar: "#d97706" },
  bad: { fg: "#b91c1c", bg: "#fee2e2", bd: "#fca5a5", bar: "#dc2626" },
  none: { fg: "#64748b", bg: "#f1f5f9", bd: "#cbd5e1", bar: "#94a3b8" },
};

/** Colour band for an attendance percentage relative to the shortage threshold. */
export const toneFor = (pct, threshold = 75) => {
  if (pct === null || pct === undefined || Number.isNaN(pct)) return TONE.none;
  if (pct >= 90) return TONE.good;
  if (pct >= threshold) return TONE.ok;
  if (pct >= threshold - 10) return TONE.warn;
  return TONE.bad;
};

export const isBlank = (v) => v === null || v === undefined || v === "";
export const toNum = (v) => (isBlank(v) ? null : Number(v));
export const round1 = (n) => Math.round(n * 10) / 10;
export const pctOf = (present, total) => (total > 0 ? round1((present / total) * 100) : 0);

export const fmtDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";
export const fmtDateTime = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-";
export const toInputDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Evaluates one row against the sheet's total working days. */
export function evaluateRow(row, totalWorkingDays) {
  const working = isBlank(row.workingDays) ? toNum(totalWorkingDays) : Number(row.workingDays);
  const present = toNum(row.presentDays);
  let error = "";
  if (present !== null) {
    if (Number.isNaN(present) || present < 0) error = "Invalid present days";
    else if (working === null || Number.isNaN(working)) error = "Set working days";
    else if (working < 0 || working > 366) error = "Working days must be 0–366";
    else if (present > working) error = `Present exceeds ${working} working days`;
  } else if (!isBlank(row.workingDays) && (Number(row.workingDays) < 0 || Number(row.workingDays) > 366)) {
    error = "Working days must be 0–366";
  }
  const filled = present !== null && !error;
  const pct = filled ? pctOf(present, working) : null;
  const absent = filled ? round1(working - present) : null;
  return { working, present, pct, absent, error, filled };
}

export const getUserRole = () => {
  try {
    const raw = localStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : {};
    return String(user?.role || user?.userRole || localStorage.getItem("role") || "").toUpperCase();
  } catch {
    return "";
  }
};
/** Unknown role → allow the action and let the server enforce permissions. */
export const canManageLocks = () => {
  const role = getUserRole();
  return !role || ["SCHOOL", "VICE_ADMIN", "ADMIN"].includes(role);
};

export const fieldSx = (accent) => ({
  "& .MuiInputBase-root": { fontSize: FONT, borderRadius: R, background: "#fff" },
  "& .MuiInputBase-input": { fontSize: FONT },
  "& .MuiInputLabel-root": { fontSize: FONT },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ea" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: 1.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: accent },
});

export const btnSx = { textTransform: "none", fontSize: FONT, fontWeight: 600, borderRadius: R, px: 1.6, whiteSpace: "nowrap" };

export const headCellSx = (theme) => ({
  fontSize: 10.5, fontWeight: 700, color: "#fff", background: theme.grad, py: 1, px: 1,
  whiteSpace: "nowrap", letterSpacing: 0.4, textTransform: "uppercase", border: 0,
});

export const cardSx = { borderRadius: R, border: `1px solid ${C.line}`, background: "#fff", boxShadow: "0 2px 10px rgba(15,23,42,.04)" };

export const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Deduplicates term options and prefers terms belonging to the selected session. */
export function termsForSession(allTerms = [], session = "") {
  const list = Array.isArray(allTerms) ? allTerms : [];
  const filtered = session ? list.filter((t) => !t.session || t.session === session) : list;
  const source = filtered.length ? filtered : list;
  const seen = new Set();
  return source
    .filter((t) => {
      const key = String(t.value || "");
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((t) => ({
      ...t,
      session: session || t.session,
      label: session && t.value ? `${t.value} (${session})` : t.label,
    }));
}
