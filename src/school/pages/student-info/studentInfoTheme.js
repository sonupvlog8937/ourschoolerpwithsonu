import { keyframes } from "@mui/material/styles";

/* ---------- radius: boxes pe bahut kam rounded ---------- */
export const R = "4px";

/* ---------- multi-colour palette ---------- */
export const TONES = [
  { main: "#6366f1", dark: "#4338ca", soft: "#eef2ff", grad: "linear-gradient(135deg,#6366f1,#8b5cf6)" }, // indigo
  { main: "#0ea5e9", dark: "#0369a1", soft: "#e0f2fe", grad: "linear-gradient(135deg,#0ea5e9,#06b6d4)" }, // sky
  { main: "#10b981", dark: "#047857", soft: "#d1fae5", grad: "linear-gradient(135deg,#10b981,#84cc16)" }, // green
  { main: "#f59e0b", dark: "#b45309", soft: "#fef3c7", grad: "linear-gradient(135deg,#f59e0b,#f97316)" }, // amber
  { main: "#ec4899", dark: "#be185d", soft: "#fce7f3", grad: "linear-gradient(135deg,#ec4899,#f43f5e)" }, // pink
  { main: "#14b8a6", dark: "#0f766e", soft: "#ccfbf1", grad: "linear-gradient(135deg,#14b8a6,#3b82f6)" }, // teal
];

export const toneAt = (i = 0) => TONES[Math.abs(i) % TONES.length];

export const hashIdx = (str) => {
  let h = 0;
  for (const c of String(str ?? "")) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
};
export const toneOf = (str) => toneAt(hashIdx(str));

/* ---------- animations ---------- */
export const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`;
export const popIn = keyframes`
  0%   { opacity: 0; transform: scale(.94); }
  100% { opacity: 1; transform: scale(1); }
`;
export const gradientShift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
export const shimmer = keyframes`
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
`;
export const floatY = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-6px); }
`;

const EASE = "cubic-bezier(.4,0,.2,1)";

/* ---------- page background ---------- */
export const pageBg = "linear-gradient(135deg,#f5f3ff 0%,#ecfeff 50%,#fff7ed 100%)";

/* ---------- inputs (small font, small radius, colourful focus) ---------- */
export const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 13, borderRadius: R, background: "#fff", transition: `box-shadow .25s ${EASE}` },
  "& .MuiInputLabel-root": { fontSize: 13 },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#8b5cf6" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,.16)" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1", borderWidth: 1 },
  "& .MuiInputLabel-root.Mui-focused": { color: "#4f46e5" },
};

export const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: R,
      boxShadow: "0 8px 24px rgba(79,70,229,.18)",
      animation: `${popIn} .18s ease`,
      "& .MuiMenuItem-root": { fontSize: 13, transition: "background .2s, padding-left .2s", "&:hover": { background: "#eef2ff", pl: 2.25 } },
    },
  },
};

export const listboxProps = {
  sx: { "& .MuiAutocomplete-option": { fontSize: 13, transition: "background .2s", "&:hover, &.Mui-focused": { background: "#eef2ff" } } },
};

/* ---------- buttons ---------- */
export const btnSx = (i = 0) => {
  const t = toneAt(i);
  return {
    textTransform: "none", fontSize: 12.5, fontWeight: 600, borderRadius: R, px: 2, py: 0.6,
    color: "#fff", background: t.grad, boxShadow: `0 4px 12px ${t.main}45`,
    transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}, filter .2s`,
    "&:hover": { background: t.grad, transform: "translateY(-2px)", boxShadow: `0 8px 18px ${t.main}55`, filter: "brightness(1.07)" },
    "&:active": { transform: "translateY(0)" },
    "&.Mui-disabled": { background: "#e5e7eb", color: "#9ca3af", boxShadow: "none" },
  };
};

export const ghostBtnSx = (i = 0) => {
  const t = toneAt(i);
  return {
    textTransform: "none", fontSize: 12.5, fontWeight: 600, borderRadius: R, px: 1.75, py: 0.5,
    color: t.dark, background: t.soft, border: `1px solid ${t.main}55`,
    transition: `all .2s ${EASE}`,
    "&:hover": { background: t.main, color: "#fff", borderColor: t.main, transform: "translateY(-2px)" },
  };
};

/* buttons that sit on the coloured banner */
export const heroBtnSx = {
  textTransform: "none", fontSize: 12.5, fontWeight: 600, borderRadius: R, px: 1.75, py: 0.6,
  color: "#fff", background: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.45)",
  backdropFilter: "blur(4px)", transition: `all .2s ${EASE}`,
  "&:hover": { background: "#fff", color: "#4f46e5", transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
  "&.Mui-disabled": { color: "rgba(255,255,255,.55)", background: "rgba(255,255,255,.08)", borderColor: "rgba(255,255,255,.2)" },
};

/* ---------- dialog ---------- */
export const dialogPaperSx = {
  borderRadius: R, overflow: "hidden", animation: `${popIn} .28s ${EASE} both`,
  boxShadow: "0 18px 50px rgba(79,70,229,.28)",
};
export const dialogTitleSx = {
  fontSize: 14.5, fontWeight: 700, color: "#fff", py: 1.4,
  background: "linear-gradient(120deg,#6366f1,#8b5cf6,#ec4899)", backgroundSize: "200% 200%",
  animation: `${gradientShift} 8s ease infinite`,
};

/* ---------- tables: coloured header cells cycle through the palette ---------- */
export const tableSx = {
  "& thead th": { color: "#fff", fontSize: 12, fontWeight: 600, py: 1, whiteSpace: "nowrap", borderBottom: "none", letterSpacing: 0.2 },
  ...TONES.reduce(
    (a, t, i) => ({ ...a, [`& thead th:nth-of-type(${TONES.length}n+${i + 1})`]: { background: t.dark } }),
    {}
  ),
  "& tbody td": { fontSize: 12.5, py: 0.9, borderBottom: "1px solid #f1f5f9" },
};

export const tableWrapSx = {
  overflowX: "auto", border: "1px solid #e5e7eb", borderRadius: R, background: "#fff",
  animation: `${fadeUp} .5s .15s ease both`,
};

/* small coloured label (class / section / status) */
export const tagSx = (t) => ({
  display: "inline-block", px: 0.9, py: 0.1, fontSize: 11.5, fontWeight: 600, lineHeight: 1.6,
  color: t.dark, background: t.soft, border: `1px solid ${t.main}33`, borderRadius: "3px",
});
