/* Shared tokens & helpers for Test Assignment module */

export const C = { ink: "#0f172a", text: "#334155", muted: "#64748b", faint: "#94a3b8", line: "#e2e8f0", lineStrong: "#cbd5e1", bg: "#f8fafc" };
export const R = "3px";
export const FONT = 12;

export const STATUS_TONE = {
  Active: { fg: "#15803d", bg: "#dcfce7", bd: "#86efac" },
  Completed: { fg: "#1d4ed8", bg: "#dbeafe", bd: "#93c5fd" },
  Scheduled: { fg: "#7c3aed", bg: "#f5f3ff", bd: "#ddd6fe" },
  Draft: { fg: "#64748b", bg: "#f1f5f9", bd: "#cbd5e1" },
  Closed: { fg: "#b91c1c", bg: "#fee2e2", bd: "#fca5a5" },
  Inactive: { fg: "#64748b", bg: "#f1f5f9", bd: "#cbd5e1" },
  Assigned: { fg: "#b45309", bg: "#fef3c7", bd: "#fcd34d" },
  "In Progress": { fg: "#0369a1", bg: "#e0f2fe", bd: "#7dd3fc" },
  Absent: { fg: "#b91c1c", bg: "#fee2e2", bd: "#fca5a5" },
  Expired: { fg: "#9a3412", bg: "#ffedd5", bd: "#fdba74" },
};

export const SOURCE_META = {
  QuestionBank: { label: "Question Bank", fg: "#4f46e5", bg: "#eef2ff", bd: "#c7d2fe" },
  OnlineExam: { label: "Online Exam", fg: "#0d9488", bg: "#f0fdfa", bd: "#99f6e4" },
  External: { label: "External Test", fg: "#c2410c", bg: "#fff7ed", bd: "#fed7aa" },
};

export const toneOf = (status) => STATUS_TONE[status] || STATUS_TONE.Draft;

export const buildTestLink = (token) => {
  if (!token) return "";
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/take-test/${token}`;
};

export const copyText = async (text) => {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const el = document.createElement("textarea");
  el.value = text;
  document.body.appendChild(el);
  el.select();
  document.execCommand("copy");
  document.body.removeChild(el);
  return true;
};

export const fmtDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export const fmtDateTime = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-";

export const toDateTimeLocal = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fmtSeconds = (sec) => {
  const s = Number(sec) || 0;
  if (!s) return "-";
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m ? `${m}m ${r}s` : `${r}s`;
};

export const whatsappUrl = (mobile, message) => {
  const digits = String(mobile || "").replace(/\D/g, "");
  if (!digits) return "";
  const phone = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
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

export function termsForSession(allTerms = [], session = "") {
  const list = Array.isArray(allTerms) ? allTerms : [];
  const filtered = session ? list.filter((t) => !t.session || t.session === session) : list;
  const source = filtered.length ? filtered : list;
  const seen = new Set();
  return source.filter((t) => {
    const key = String(t.value || "");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
