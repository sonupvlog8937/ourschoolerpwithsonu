import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Avatar, Box, Card, CardContent, Chip, GlobalStyles, Stack, Typography } from "@mui/material";
import { Inbox } from "@mui/icons-material";
import { alpha, createTheme, darken, ThemeProvider } from "@mui/material/styles";

/* ------------------------------------------------------------------ */
/*  Design tokens                                                      */
/* ------------------------------------------------------------------ */
/* Fonts: body = Inter, headings = Plus Jakarta Sans (khud load ho jate hain, index.html edit nahi karna) */
export const bodyFont = '"Inter","Segoe UI Variable","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
export const headFont = '"Plus Jakarta Sans","Inter","Segoe UI",Roboto,Arial,sans-serif';
if (typeof document !== "undefined" && !document.getElementById("cm-fonts")) {
  const link = document.createElement("link");
  link.id = "cm-fonts";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap";
  document.head.appendChild(link);
}

// Page ke left/right ka gap yahin se control hota hai (negative margin = app ke container padding ko kam karta hai)
export const PAGE_PAD = { xs: 0.75, md: 1 };
export const PAGE_PULL = { xs: 0, md: -2 };

export const ink = "#1c2541";
export const lineColor = "#e8ebf4";
const ease = "cubic-bezier(.22,1,.36,1)"; // easeOutQuint: soft, smooth settle
const easeInOut = "cubic-bezier(.65,0,.35,1)";
// Rounded corners kam rakhne ke liye sirf yahan se badlo
export const R_CARD = 5;
export const R_CTRL = 3;
const brandGradient = "linear-gradient(90deg,#f59e0b,#14b8a6,#3b82f6,#6366f1,#f59e0b)";
const pageBase = "linear-gradient(135deg,#f3f0ff 0%,#f8f9ff 38%,#fff5f7 100%)";
const cardShadow = "0 1px 2px rgba(16,24,40,.04), 0 12px 32px -16px rgba(30,41,110,.18)";
export const palette = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#f4512c"];
// Cycle a colour by index (rows, chips, avatars)
export const colorAt = (i) => palette[Math.abs(Number(i) || 0) % palette.length];

const palette6 = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e"];
const accentPool = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#f4512c"];

// Same name -> always the same accent colour
export const accentFor = (name) => {
  let hash = 0;
  for (const ch of String(name || "")) hash = (hash * 31 + ch.charCodeAt(0)) % accentPool.length;
  return accentPool[hash];
};

// Gradient title text (small, bold)
export const titleSx = (accent = "#6366f1") => ({
  fontFamily: headFont,
  fontSize: "1.05rem",
  fontWeight: 700,
  lineHeight: 1.25,
  letterSpacing: "-0.01em",
  background: `linear-gradient(90deg,${accent},#c026d3)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
  display: "inline-block",
});

const statusTone = {
  Active: "#16a34a", Sent: "#0ea5e9", Verified: "#16a34a", Scheduled: "#6366f1",
  Pending: "#d97706", Draft: "#64748b", Inactive: "#94a3b8", Rejected: "#dc2626", Completed: "#8b5cf6", Expired: "#dc2626",
};

/* ------------------------------------------------------------------ */
/*  Theme (scoped to the Communicate module only)                      */
/* ------------------------------------------------------------------ */
const outlinedChip = (c) => ({ color: darken(c, 0.15), backgroundColor: alpha(c, 0.1), borderColor: alpha(c, 0.3) });
const shine = {
  position: "relative",
  overflow: "hidden",
  "&::after": {
    content: '""', position: "absolute", top: 0, left: "-70%", width: "45%", height: "100%", pointerEvents: "none",
    background: "linear-gradient(100deg,transparent,rgba(255,255,255,.34),transparent)", transform: "skewX(-20deg)",
    transition: `left .75s ${ease}`,
  },
  "&:hover::after": { left: "135%" },
};

export const communicateTheme = createTheme({
  palette: {
    primary: { main: "#4f46e5", dark: "#3730a3", light: "#818cf8" },
    secondary: { main: "#ec4899" },
    success: { main: "#059669" },
    warning: { main: "#d97706" },
    error: { main: "#dc2626" },
    info: { main: "#0284c7" },
    text: { primary: ink, secondary: "#667085" },
    divider: lineColor,
    background: { default: "#f5f7fc", paper: "#ffffff" },
  },
  shape: { borderRadius: 3 },
  typography: {
    fontFamily: bodyFont,
    fontSize: 12,
    fontWeightMedium: 500,
    h5: { fontFamily: headFont, fontSize: "1.05rem", fontWeight: 700, letterSpacing: "-0.01em" },
    h6: { fontFamily: headFont, fontSize: "0.9rem", fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle1: { fontFamily: headFont, fontSize: "0.78rem", fontWeight: 600 },
    subtitle2: { fontSize: "0.72rem", fontWeight: 600 },
    body1: { fontSize: "0.74rem", lineHeight: 1.55 },
    body2: { fontSize: "0.69rem", lineHeight: 1.5 },
    caption: { fontSize: "0.63rem" },
    button: { fontSize: "0.7rem", fontWeight: 600, textTransform: "none", letterSpacing: 0 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: R_CTRL,
          padding: "4px 12px",
          minHeight: 31,
          fontWeight: 600,
          transition: `transform .35s ${ease}, box-shadow .35s ${ease}, background-color .25s, border-color .25s, color .25s, background-position .6s ${ease}`,
          willChange: "transform",
          "&:hover": { transform: "translateY(-1px)" },
          "&:active": { transform: "translateY(0) scale(.97)", transitionDuration: ".1s" },
        },
        sizeSmall: { padding: "3px 9px", fontSize: "0.64rem", minHeight: 26 },
        contained: shine,
        containedPrimary: {
          background: "linear-gradient(120deg,#4f46e5,#6366f1 55%,#0ea5e9)",
          boxShadow: "0 4px 10px -4px rgba(79,70,229,.6)",
          "&:hover": { background: "linear-gradient(135deg,#4338ca,#4f46e5 55%,#0284c7)", boxShadow: "0 10px 18px -8px rgba(79,70,229,.7)" },
        },
        containedSecondary: {
          background: "linear-gradient(120deg,#ec4899,#a855f7)",
          boxShadow: "0 4px 10px -4px rgba(236,72,153,.55)",
          "&:hover": { background: "linear-gradient(135deg,#db2777,#9333ea)", boxShadow: "0 10px 18px -8px rgba(236,72,153,.65)" },
        },
        containedInfo: { background: "linear-gradient(120deg,#0284c7,#14b8a6)", boxShadow: "0 4px 10px -4px rgba(2,132,199,.55)", "&:hover": { boxShadow: "0 10px 18px -8px rgba(2,132,199,.65)" } },
        containedWarning: { background: "linear-gradient(120deg,#e11d48,#f97316)", color: "#fff", boxShadow: "0 6px 14px -6px rgba(244,63,94,.6)", "&:hover": { background: "linear-gradient(120deg,#be123c,#ea580c)", boxShadow: "0 12px 20px -8px rgba(244,63,94,.65)" } },
        containedSuccess: { background: "linear-gradient(120deg,#059669,#22c55e)", boxShadow: "0 4px 10px -4px rgba(5,150,105,.6)", "&:hover": { boxShadow: "0 10px 18px -8px rgba(5,150,105,.65)" } },
        containedError: { background: "linear-gradient(120deg,#dc2626,#f43f5e)", boxShadow: "0 4px 10px -4px rgba(220,38,38,.55)", "&:hover": { boxShadow: "0 10px 18px -8px rgba(220,38,38,.6)" } },
        outlined: { borderColor: "#d5dbea", backgroundColor: "#fff", "&:hover": { backgroundColor: alpha("#6366f1", 0.05), borderColor: "#a5b0d0" } },
        outlinedSecondary: { color: "#e11d48", borderColor: "#fb7185", "&:hover": { backgroundColor: alpha("#e11d48", 0.06), borderColor: "#e11d48" } },
        outlinedSuccess: { color: "#059669", borderColor: "#6ee7b7", "&:hover": { backgroundColor: alpha("#059669", 0.06), borderColor: "#059669" } },
        text: { "&:hover": { backgroundColor: alpha("#6366f1", 0.07) } },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: R_CTRL, transition: `transform .35s ${ease}, background-color .25s, color .25s`, "&:hover": { transform: "scale(1.08)" }, "&:active": { transform: "scale(.92)", transitionDuration: ".1s" } } } },
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { borderRadius: R_CARD, border: "1px solid #eceef6", backgroundImage: "none", transition: `box-shadow .4s ${ease}, transform .4s ${ease}, border-color .3s` } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: R_CTRL,
          backgroundColor: "#fff",
          fontSize: "0.74rem",
          minHeight: 33,
          transition: `box-shadow .35s ${ease}, background-color .25s, transform .35s ${ease}`,
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#a5b0d0" },
          "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha("#6366f1", 0.14)}, 0 6px 16px -8px ${alpha("#ec4899", 0.5)}` },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 1, borderColor: "#6366f1" },
        },
        notchedOutline: { borderColor: "#d8deec", transition: "border-color .25s" },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { fontSize: "0.74rem" } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: R_CTRL, border: `1px solid ${lineColor}`, boxShadow: "0 18px 44px -14px rgba(16,24,40,.28)", marginTop: 4, animation: `cmPop .28s ${ease} backwards` } } },
    MuiMenuItem: { styleOverrides: { root: { fontSize: "0.74rem", minHeight: 33, transition: `background-color .2s`, "&:hover": { backgroundColor: alpha("#6366f1", 0.07) }, "&.Mui-selected": { backgroundColor: alpha("#4f46e5", 0.1), fontWeight: 600 } } } },
    MuiListItem: { styleOverrides: { root: { transition: "background-color .18s", "&:hover": { backgroundColor: alpha("#6366f1", 0.05) } } } },
    MuiSwitch: { styleOverrides: { track: { borderRadius: 3 }, thumb: { borderRadius: 2 } } },
    MuiCheckbox: { styleOverrides: { root: { transition: "transform .2s, color .2s", "&:active": { transform: "scale(.9)" } } } },
    MuiSkeleton: { defaultProps: { animation: "wave" }, styleOverrides: { root: { backgroundColor: alpha("#6366f1", 0.08), borderRadius: 3 } } },
    MuiDialog: {
      defaultProps: { transitionDuration: { enter: 380, exit: 200 } },
      styleOverrides: {
        root: { "& .MuiBackdrop-root": { backgroundColor: alpha(ink, 0.45), backdropFilter: "blur(4px)" } },
        paper: { borderRadius: R_CARD, overflow: "hidden", border: `1px solid ${lineColor}`, boxShadow: "0 34px 80px -24px rgba(16,24,40,.5)", animation: `cmPop .45s ${ease} backwards` },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: "0.86rem",
          fontWeight: 700,
          padding: "10px 18px",
          color: "#fff",
          background: "linear-gradient(110deg,#4f46e5,#7c3aed 28%,#db2777 62%,#f59e0b)",
        },
      },
    },
    MuiDialogContent: { styleOverrides: { root: { padding: "20px 20px 8px", ".MuiDialogTitle-root + &": { paddingTop: 20 }, "& .MuiGrid-item": { animation: `cmFadeUp .55s ${ease} backwards` }, "& .MuiGrid-item:nth-of-type(1)":{animationDelay:"125ms"}, "& .MuiGrid-item:nth-of-type(2)":{animationDelay:"170ms"}, "& .MuiGrid-item:nth-of-type(3)":{animationDelay:"215ms"}, "& .MuiGrid-item:nth-of-type(4)":{animationDelay:"260ms"}, "& .MuiGrid-item:nth-of-type(5)":{animationDelay:"305ms"}, "& .MuiGrid-item:nth-of-type(6)":{animationDelay:"350ms"}, "& .MuiGrid-item:nth-of-type(7)":{animationDelay:"395ms"}, "& .MuiGrid-item:nth-of-type(8)":{animationDelay:"440ms"} } } },
    MuiDialogActions: { styleOverrides: { root: { padding: "10px 20px", borderTop: `1px solid ${lineColor}`, background: "#fafbfe", gap: 4 } } },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 2, height: 20, fontSize: "0.63rem", fontWeight: 600, transition: `background-color .2s, border-color .2s, transform .2s ${ease}` },
        sizeSmall: { height: 20 },
        label: { paddingLeft: 8, paddingRight: 8 },
        outlined: { backgroundColor: alpha("#64748b", 0.08), borderColor: alpha("#64748b", 0.28), color: "#475569" },
        outlinedPrimary: outlinedChip("#4f46e5"),
        outlinedSecondary: outlinedChip("#db2777"),
        outlinedSuccess: outlinedChip("#059669"),
        outlinedError: outlinedChip("#dc2626"),
        outlinedWarning: outlinedChip("#d97706"),
        outlinedInfo: outlinedChip("#0284c7"),
        filledPrimary: { background: "linear-gradient(120deg,#4f46e5,#6366f1)" },
        filledSecondary: { background: "linear-gradient(120deg,#ec4899,#a855f7)" },
        filledSuccess: { background: "linear-gradient(120deg,#059669,#22c55e)" },
        filledWarning: { background: "linear-gradient(120deg,#f59e0b,#f4512c)", color: "#fff" },
        filledInfo: { background: "linear-gradient(120deg,#0284c7,#14b8a6)" },
        filledError: { background: "linear-gradient(120deg,#dc2626,#f43f5e)" },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: "1px solid #eef0f6", padding: "8px 12px", fontSize: "0.72rem", color: ink, fontVariantNumeric: "tabular-nums" },
        head: { background: "transparent", color: "#fff", fontWeight: 600, fontSize: "0.64rem", textTransform: "uppercase", letterSpacing: ".06em", borderBottom: 0, whiteSpace: "nowrap", padding: "10px 12px" },
        stickyHeader: { background: "transparent", backgroundColor: "transparent" },
      },
    },
    MuiTableHead: { styleOverrides: { root: { position: "sticky", top: 0, zIndex: 3, background: "linear-gradient(90deg,#4f46e5,#7c3aed 38%,#db2777 72%,#f59e0b)" } } },
    MuiTableRow: {
      styleOverrides: {
        root: { transition: `background-color .3s ${ease}, box-shadow .3s ${ease}` },
        hover: { "&:hover": { backgroundColor: "transparent", backgroundImage: `linear-gradient(90deg,${alpha("#6366f1", 0.08)},${alpha("#ec4899", 0.03)} 55%,transparent)` } },
      },
    },
    MuiTableBody: {
      styleOverrides: {
        root: {
          "& tr:last-child td": { borderBottom: 0 },
          "& tr > td:first-of-type:not([colspan])": { borderLeft: "3px solid transparent", transition: `border-color .3s, padding-left .45s ${ease}` },
          "& tr:nth-of-type(6n+1) > td:first-of-type:not([colspan])": { borderLeftColor: "#6366f1" },
          "& tr:nth-of-type(6n+2) > td:first-of-type:not([colspan])": { borderLeftColor: "#0ea5e9" },
          "& tr:nth-of-type(6n+3) > td:first-of-type:not([colspan])": { borderLeftColor: "#14b8a6" },
          "& tr:nth-of-type(6n+4) > td:first-of-type:not([colspan])": { borderLeftColor: "#f59e0b" },
          "& tr:nth-of-type(6n+5) > td:first-of-type:not([colspan])": { borderLeftColor: "#ec4899" },
          "& tr:nth-of-type(6n) > td:first-of-type:not([colspan])": { borderLeftColor: "#22c55e" },
          "& tr:nth-of-type(even) > td": { backgroundColor: "rgba(99,102,241,.028)" },
        },
      },
    },
    MuiTabs: { styleOverrides: { indicator: { height: 3, borderRadius: "3px 3px 0 0", background: "linear-gradient(90deg,#6366f1,#0ea5e9,#14b8a6,#f59e0b,#ec4899)", transition: `all .45s ${ease}` } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, fontSize: "0.74rem", minHeight: 38, transition: "color .25s, background-color .25s", "&:hover": { color: "#4f46e5", backgroundColor: alpha("#6366f1", 0.06) }, "&.Mui-selected": { color: "#4f46e5" } } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: R_CTRL, fontSize: "0.72rem", alignItems: "center", boxShadow: "0 14px 30px -14px rgba(16,24,40,.45)", animation: `cmFadeUp .45s ${ease} backwards` } } },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: 2 }, bar: { background: "linear-gradient(90deg,#6366f1,#0ea5e9,#14b8a6)" } } },
    MuiTooltip: { defaultProps: { arrow: true, enterDelay: 250 }, styleOverrides: { tooltip: { backgroundColor: ink, fontSize: "0.64rem", borderRadius: 2, padding: "3px 7px" }, arrow: { color: ink } } },
  },
});

/* ------------------------------------------------------------------ */
/*  Global keyframes + scrollbars + focus ring                         */
/* ------------------------------------------------------------------ */
const globalCss = {
  ".cm-shell, .cm-shell .MuiDialog-root": { fontFeatureSettings: '"calt" 1, "kern" 1' },
  ".cm-shell": { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale", textRendering: "optimizeLegibility", scrollBehavior: "smooth" },
  "@keyframes cmFadeUp": { from: { opacity: 0, transform: "translate3d(0,14px,0)" }, to: { opacity: 1, transform: "translate3d(0,0,0)" } },
  "@keyframes cmRowIn": { from: { opacity: 0, transform: "translate3d(-10px,0,0)" }, to: { opacity: 1, transform: "none" } },
  "@keyframes cmPop": { from: { opacity: 0, transform: "translate3d(0,12px,0) scale(.97)" }, to: { opacity: 1, transform: "none" } },
  "@keyframes cmFlow": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "300% 50%" } },
  "@keyframes cmFlowBar": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
  "@keyframes cmDrift": {
    "0%": { transform: "translate3d(-2%,-1%,0) scale(1)" },
    "50%": { transform: "translate3d(2%,2%,0) scale(1.06)" },
    "100%": { transform: "translate3d(-1%,3%,0) scale(1.02)" },
  },
  "@keyframes cmFloat": { "0%,100%": { transform: "translate3d(0,0,0)" }, "50%": { transform: "translate3d(0,-5px,0)" } },
  "@keyframes cmPulse": { "0%": { boxShadow: "0 0 0 0 rgba(99,102,241,.45)" }, "70%": { boxShadow: "0 0 0 8px rgba(99,102,241,0)" }, "100%": { boxShadow: "0 0 0 0 rgba(99,102,241,0)" } },
  "@keyframes cmBadgeIn": { from: { opacity: 0, transform: "scale(.6)" }, to: { opacity: 1, transform: "scale(1)" } },
  ".cm-shell, .cm-shell *, .MuiDialog-root *, .MuiMenu-root *": { scrollbarWidth: "thin", scrollbarColor: "#c9d1e8 transparent" },
  ".cm-shell *::-webkit-scrollbar, .MuiDialog-root *::-webkit-scrollbar, .MuiMenu-root *::-webkit-scrollbar": { width: 8, height: 8 },
  ".cm-shell *::-webkit-scrollbar-thumb, .MuiDialog-root *::-webkit-scrollbar-thumb, .MuiMenu-root *::-webkit-scrollbar-thumb": { background: "#c9d1e8", borderRadius: 4 },
  ".cm-shell *::-webkit-scrollbar-thumb:hover": { background: "#a5b0d0" },
  ".cm-shell ::selection": { background: alpha("#6366f1", 0.22) },
  ".cm-shell :focus-visible": { outline: "2px solid #6366f1", outlineOffset: 2 },
  ".cm-shell .MuiOutlinedInput-root :focus-visible": { outline: "none" },
  "@media (prefers-reduced-motion: reduce)": {
    ".cm-shell, .cm-shell::before, .cm-shell *, .cm-shell *::before, .cm-shell *::after, .MuiDialog-root *": {
      animationDuration: "0.01ms !important",
      animationIterationCount: "1 !important",
      transitionDuration: "0.01ms !important",
    },
  },
};

// Row entrance: first 12 rows stagger in, the rest appear together
const rowStagger = {};
for (let i = 1; i <= 12; i += 1) rowStagger[`& tbody tr:nth-of-type(${i})`] = { animationDelay: `${120 + (i - 1) * 45}ms` };

/* ------------------------------------------------------------------ */
/*  Reusable pieces                                                    */
/* ------------------------------------------------------------------ */
function useCountUp(target, duration = 800) {
  const end = Number(target);
  const numeric = Number.isFinite(end);
  const [value, setValue] = useState(numeric ? 0 : target);
  const previous = useRef(0);

  useEffect(() => {
    if (!numeric) { setValue(target); return undefined; }
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setValue(end); previous.current = end; return undefined; }
    const from = previous.current;
    const startedAt = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(from + (end - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else previous.current = end;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end, numeric, target, duration]);

  return value;
}

// Vivid gradient pairs (green / blue / purple / red-orange like the Accounts dashboard)
const tilePairs = {
  "#6366f1": ["#3b82f6", "#4f46e5"], "#0ea5e9": ["#38bdf8", "#2563eb"], "#14b8a6": ["#34d399", "#059669"],
  "#22c55e": ["#4ade80", "#16a34a"], "#f59e0b": ["#fb7185", "#f97316"], "#ec4899": ["#c084fc", "#db2777"],
  "#8b5cf6": ["#a78bfa", "#7c3aed"], "#f4512c": ["#fb7185", "#f97316"],
};
export const gradientFor = (color) => {
  const pair = tilePairs[color] || [color, darken(color, 0.3)];
  return `linear-gradient(135deg,${pair[0]} 0%,${pair[1]} 100%)`;
};

// Vivid gradient summary tile with count-up number + decorative circles
export function StatTile({ label, value, color = "#6366f1", icon: Icon, delay = 0 }) {
  const shown = useCountUp(value ?? 0);
  return (
    <Card
      sx={{
        position: "relative", overflow: "hidden", border: 0, color: "#fff", background: gradientFor(color),
        boxShadow: `0 10px 22px -14px ${color}`,
        transition: `transform .45s ${ease}, box-shadow .45s ${ease}`,
        animation: `cmFadeUp .7s ${ease} backwards`, animationDelay: `${delay}ms`,
        "&:hover": { transform: "translateY(-4px)", boxShadow: `0 20px 32px -16px ${color}` },
        "&:hover .cm-tile-bubble": { transform: "scale(1.25)" },
        "&:hover .cm-tile-icon": { transform: "rotate(-8deg) scale(1.08)" },
      }}
    >
      <Box sx={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(180deg,rgba(255,255,255,.16),transparent 55%)" }} />
      <Box className="cm-tile-bubble" sx={{ position: "absolute", right: -22, top: -26, width: 80, height: 80, borderRadius: "50%", bgcolor: "rgba(255,255,255,.14)", transition: `transform .7s ${ease}` }} />
      <Box sx={{ position: "absolute", right: 26, bottom: -34, width: 56, height: 56, borderRadius: "50%", bgcolor: "rgba(255,255,255,.09)" }} />
      <CardContent sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1.5, p: 2, "&:last-child": { pb: 2 } }}>
        {Icon && <Box className="cm-tile-icon" sx={{ flexShrink: 0, width: 40, height: 40, display: "grid", placeItems: "center", borderRadius: `${R_CTRL}px`, bgcolor: "rgba(255,255,255,.22)", border: "1px solid rgba(255,255,255,.32)", backdropFilter: "blur(2px)", transition: `transform .45s ${ease}` }}><Icon sx={{ fontSize: 22 }} /></Box>}
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontFamily: headFont, fontSize: "1.4rem", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{shown}</Typography>
          <Typography variant="body2" sx={{ mt: 0.4, fontWeight: 600, fontSize: "0.7rem", color: "rgba(255,255,255,.92)" }} noWrap>{label}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

// Pastel tinted section box (like Income / Expense / Balance) with coloured icon tile + title
export function TintCard({ title, color = "#14b8a6", icon: Icon, action, children, sx }) {
  return (
    <Card sx={{ border: `1px solid ${alpha(color, 0.28)}`, background: `linear-gradient(160deg,${alpha(color, 0.14)} 0%,${alpha(color, 0.04)} 100%)`, animation: `cmFadeUp .6s ${ease} backwards`, "&:hover": { transform: "translateY(-3px)", boxShadow: `0 16px 28px -18px ${color}` }, ...sx }}>
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 1.5 }}>
          <Stack direction="row" alignItems="center" gap={1}>
            {Icon && <Box sx={{ width: 30, height: 30, display: "grid", placeItems: "center", borderRadius: `${R_CTRL}px`, color: "#fff", background: gradientFor(color) }}><Icon sx={{ fontSize: 18 }} /></Box>}
            <Typography sx={{ fontFamily: headFont, fontWeight: 700, fontSize: "0.84rem", color: darken(color, 0.15) }}>{title}</Typography>
          </Stack>
          {action}
        </Stack>
        {children}
      </CardContent>
    </Card>
  );
}

TintCard.propTypes = { title: PropTypes.string, color: PropTypes.string, icon: PropTypes.elementType, action: PropTypes.node, children: PropTypes.node, sx: PropTypes.object };

StatTile.propTypes = { label: PropTypes.string, value: PropTypes.number, color: PropTypes.string, icon: PropTypes.elementType, delay: PropTypes.number };

// Status chip with a coloured square marker
export function StatusPill({ status }) {
  const label = status || "Active";
  const c = statusTone[label] || "#64748b";
  const live = ["Active", "Sent", "Scheduled"].includes(label);
  const dot = <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: c, ml: "8px !important", mr: "-2px !important", ...(live && { animation: `cmPulse 2.4s ${easeInOut} infinite`, boxShadow: `0 0 0 0 ${alpha(c, 0.45)}` }) }} />;
  return <Chip size="small" label={label} icon={dot} sx={{ bgcolor: alpha(c, 0.1), color: darken(c, 0.3), border: `1px solid ${alpha(c, 0.28)}`, animation: `cmBadgeIn .5s ${ease} backwards` }} />;
}

StatusPill.propTypes = { status: PropTypes.string };

/* ------------------------------------------------------------------ */
/*  Page shell: theme + animated aurora background + main card         */
/* ------------------------------------------------------------------ */
export function CommunicateShell({ accent = "#6366f1", children, sx }) {
  return (
    <ThemeProvider theme={communicateTheme}>
      <GlobalStyles styles={globalCss} />
      <Box
        className="cm-shell"
        sx={{
          position: "relative",
          isolation: "isolate",
          overflow: "clip",
          p: PAGE_PAD,
          mx: PAGE_PULL,
          minHeight: "calc(100vh - 64px)",
          background: pageBase,
          // Slow drifting multi-colour aurora (transform only -> GPU smooth)
          "&::before": {
            content: '""', position: "absolute", inset: "-15%", zIndex: -1, pointerEvents: "none", willChange: "transform",
            backgroundImage: [
              `radial-gradient(closest-side,${alpha(accent, 0.18)},transparent)`,
              `radial-gradient(closest-side,${alpha("#f43f5e", 0.13)},transparent)`,
              `radial-gradient(closest-side,${alpha("#14b8a6", 0.14)},transparent)`,
              `radial-gradient(closest-side,${alpha("#f59e0b", 0.12)},transparent)`,
            ].join(","),
            backgroundSize: "46% 46%,40% 40%,42% 42%,34% 34%",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "0% 0%,100% 6%,8% 100%,96% 96%",
            animation: `cmDrift 26s ${easeInOut} infinite alternate`,
          },
          "& > .MuiCard-root": { boxShadow: cardShadow, animation: `cmFadeUp .7s ${ease} backwards` },
          "& > .MuiCard-root:first-of-type": { position: "relative", overflow: "hidden" },
          // Flowing colourful top bar
          "& > .MuiCard-root:first-of-type::before": {
            content: '""',
            display: "block",
            height: 3,
            background: brandGradient,
            backgroundSize: "200% 100%",
            animation: "cmFlowBar 9s linear infinite",
          },
          "& tbody tr": { animation: `cmRowIn .6s ${ease} backwards` },
          ...rowStagger,
          ...sx,
        }}
      >
        {children}
      </Box>
    </ThemeProvider>
  );
}

CommunicateShell.propTypes = { accent: PropTypes.string, children: PropTypes.node, sx: PropTypes.object };

/* ------------------------------------------------------------------ */
/*  Shared page pieces (header, filter bar, avatar, empty state)       */
/* ------------------------------------------------------------------ */
export function PageHeader({ title, subtitle, accent = "#6366f1", icon: Icon, actions }) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5} sx={{ mb: 2, pb: 1.75, borderBottom: "1px dashed #d6d0f2" }}>
      <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
        {Icon && (
          <Box sx={{ width: 34, height: 34, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: `${R_CTRL}px`, color: "#fff", background: gradientFor(accent), boxShadow: `0 8px 16px -8px ${accent}`, animation: `cmPop .6s ${ease} backwards` }}>
            <Icon sx={{ fontSize: 19 }} />
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography component="h1" sx={titleSx(accent)}>{title}</Typography>
          {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>{subtitle}</Typography>}
        </Box>
      </Stack>
      {actions && <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">{actions}</Stack>}
    </Stack>
  );
}
PageHeader.propTypes = { title: PropTypes.string, subtitle: PropTypes.string, accent: PropTypes.string, icon: PropTypes.elementType, actions: PropTypes.node };

export function FilterBar({ children, sx }) {
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center"
      sx={{ mb: 2, p: 1.25, border: `1px solid ${lineColor}`, borderRadius: `${R_CARD}px`, background: "linear-gradient(100deg,rgba(99,102,241,.08),rgba(236,72,153,.05) 50%,rgba(20,184,166,.08))", animation: `cmFadeUp .6s ${ease} .15s backwards`, ...sx }}>
      {children}
    </Stack>
  );
}
FilterBar.propTypes = { children: PropTypes.node, sx: PropTypes.object };

export function ColorAvatar({ name = "", src, size = 30, color }) {
  const c = color || accentFor(name);
  return (
    <Avatar src={src} sx={{ width: size, height: size, fontSize: size * 0.42, fontWeight: 700, color: "#fff", background: gradientFor(c), borderRadius: `${R_CTRL}px`, flexShrink: 0 }}>
      {String(name || "?").charAt(0).toUpperCase()}
    </Avatar>
  );
}
ColorAvatar.propTypes = { name: PropTypes.string, src: PropTypes.string, size: PropTypes.number, color: PropTypes.string };

export function EmptyState({ icon: Icon = Inbox, title = "No records found", hint }) {
  return (
    <Stack alignItems="center" gap={1} sx={{ py: 6 }}>
      <Box sx={{ width: 48, height: 48, display: "grid", placeItems: "center", borderRadius: `${R_CARD}px`, color: "#fff", background: "linear-gradient(135deg,#a5b4fc,#c4b5fd 50%,#f9a8d4)", boxShadow: "0 12px 20px -12px #8b5cf6", animation: "cmFloat 3.2s ease-in-out infinite" }}><Icon /></Box>
      <Typography sx={{ fontWeight: 700, fontSize: "0.8rem", color: "text.primary" }}>{title}</Typography>
      {hint && <Typography variant="body2" color="text.secondary">{hint}</Typography>}
    </Stack>
  );
}
EmptyState.propTypes = { icon: PropTypes.elementType, title: PropTypes.string, hint: PropTypes.string };

// Small outlined count chips: "Total: 0  New: 0  Converted: 0"
function CountChip({ label, value, color }) {
  const shown = useCountUp(value ?? 0);
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.6, px: 1, py: 0.4, fontSize: "0.68rem", color: ink, bgcolor: "#fff", border: `1px solid ${alpha(color, 0.6)}`, borderRadius: `${R_CTRL - 1}px`, animation: `cmFadeUp .5s ${ease} backwards`, transition: `transform .3s ${ease}, box-shadow .3s ${ease}`, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 14px -10px ${color}` } }}>
      {label}: <Box component="b" sx={{ color: darken(color, 0.1), fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{shown}</Box>
    </Box>
  );
}
CountChip.propTypes = { label: PropTypes.string, value: PropTypes.number, color: PropTypes.string };

export function StatChips({ items = [], sx }) {
  return (
    <Stack direction="row" gap={1} flexWrap="wrap" useFlexGap sx={{ mb: 2, ...sx }}>
      {items.map((it, i) => <CountChip key={i} label={it.label} value={it.value} color={it.color || colorAt(i)} />)}
    </Stack>
  );
}
StatChips.propTypes = { items: PropTypes.array, sx: PropTypes.object };
