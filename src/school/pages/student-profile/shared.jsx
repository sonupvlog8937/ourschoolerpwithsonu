import React, { useEffect, useRef, useState } from "react";
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, GlobalStyles,
  IconButton, LinearProgress, Snackbar, Stack, TableCell, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { alpha, createTheme, darken, ThemeProvider } from "@mui/material/styles";

/* ------------------------------------------------------------------ */
/*  Constants (unchanged API)                                          */
/* ------------------------------------------------------------------ */
export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const entryStatuses = ["Draft", "Submitted", "Verified", "Sent Back", "Rejected"];
export const levels = ["Class", "School", "City", "District", "State", "National", "International"];
export const verificationAuthorities = ["Class Teacher", "Subject Teacher", "Coordinator", "Principal", "Vice Principal"];
export const gradeOptions = ["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
export const pillarNames = ["Academics", "Sports", "Arts & Culture", "Leadership", "Community Service", "Health & Fitness", "Technology", "Life Skills"];

/* ------------------------------------------------------------------ */
/*  Design tokens                                                      */
/* ------------------------------------------------------------------ */
export const ink = "#1c2541";
export const lineColor = "#e8ebf4";
// orange -> olive -> teal -> blue -> violet (mirrored, taaki animation me seam na dikhe)
const brandGradient = "linear-gradient(90deg,#f97316 0%,#65a30d 12.5%,#0d9488 25%,#2563eb 37.5%,#7c3aed 50%,#2563eb 62.5%,#0d9488 75%,#65a30d 87.5%,#f97316 100%)";
const headGradient = "linear-gradient(90deg,#4f46e5 0%,#7c3aed 38%,#db2777 72%,#f59e0b 100%)";
const titleGradient = "linear-gradient(90deg,#4f46e5 0%,#7c3aed 40%,#c026d3 72%,#db2777 100%)";
const pageBackground = "linear-gradient(135deg,#e8e6fa 0%,#f4f3fc 30%,#fbfbfe 55%,#e8f2f5 100%)";
const cardShadow = "0 1px 2px rgba(16,24,40,.04), 0 8px 24px -12px rgba(30,41,110,.14)";
const headingFont = "inherit";
const ease = "cubic-bezier(.16,1,.3,1)"; // smooth ease-out-expo
const spring = "cubic-bezier(.34,1.56,.64,1)"; // soft overshoot for icons
// Rounded corners kam rakhne ke liye sirf yahan se badlo
export const R_CARD = 5;
export const R_CTRL = 3;
// Search / filter bar ka tinted panel (lavender -> mint)
export const panelSx = { p: 1.25, background: "linear-gradient(90deg,#f3f0ff 0%,#eef4ff 50%,#ecf8f5 100%)", border: "1px solid #e2def6", borderRadius: `${R_CARD}px` };

export const accents = {
  pillars: "#8b5cf6", eventTypes: "#0ea5e9", eventMaster: "#14b8a6", entries: "#f59e0b", annual: "#ec4899",
  verification: "#22c55e", schoolCv: "#6366f1", sports: "#f4512c", sportsSetup: "#0d9488",
};

const tagPalette = ["#8b5cf6", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#6366f1", "#f4512c"];
export const tagColor = (name) => {
  let hash = 0;
  for (const char of String(name || "")) hash = (hash * 31 + char.charCodeAt(0)) % tagPalette.length;
  return tagPalette[hash];
};

export const levelColors = { Class: "#64748b", School: "#0ea5e9", City: "#14b8a6", District: "#22c55e", State: "#f59e0b", National: "#f4512c", International: "#8b5cf6" };
export const statusPalette = { Active: "#16a34a", Verified: "#16a34a", Submitted: "#0284c7", Pending: "#d97706", Draft: "#64748b", "Sent Back": "#ea580c", Rejected: "#dc2626", Inactive: "#94a3b8" };

export const statusColor = (status) => ({ Active: "success", Verified: "success", Submitted: "info", Pending: "warning", Inactive: "default", Draft: "default", "Sent Back": "warning", Rejected: "error" }[status] || "default");

/* ------------------------------------------------------------------ */
/*  Theme (scoped to the Student Profile module only)                  */
/* ------------------------------------------------------------------ */
const outlinedChip = (c) => ({ color: darken(c, 0.15), backgroundColor: alpha(c, 0.1), borderColor: alpha(c, 0.3) });
export const profileTheme = createTheme({
  palette: {
    primary: { main: "#4f46e5", dark: "#3730a3", light: "#818cf8" },
    secondary: { main: "#e11d48" },
    success: { main: "#059669" },
    cta: { main: "#e11d48", dark: "#be123c", contrastText: "#ffffff" },
    warning: { main: "#d97706" },
    error: { main: "#dc2626" },
    info: { main: "#0284c7" },
    text: { primary: ink, secondary: "#667085" },
    divider: lineColor,
    background: { default: "#f5f7fc", paper: "#ffffff" },
  },
  shape: { borderRadius: 3 },
  typography: {
    fontFamily: "inherit",
    fontSize: 12,
    fontWeightMedium: 500,
    h4: { fontFamily: headingFont, fontSize: "1.15rem", fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontFamily: headingFont, fontSize: "1.05rem", fontWeight: 700, letterSpacing: "-0.015em" },
    h6: { fontFamily: headingFont, fontSize: "0.92rem", fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle1: { fontFamily: headingFont, fontSize: "0.8rem", fontWeight: 600 },
    subtitle2: { fontFamily: headingFont, fontSize: "0.73rem", fontWeight: 600 },
    body1: { fontSize: "0.76rem", lineHeight: 1.55 },
    body2: { fontSize: "0.7rem", lineHeight: 1.5 },
    caption: { fontSize: "0.64rem" },
    button: { fontSize: "0.72rem", fontWeight: 600, textTransform: "none", letterSpacing: 0 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: R_CTRL,
          padding: "4px 13px",
          minHeight: 32,
          fontWeight: 600,
          transition: `transform .35s ${ease}, box-shadow .35s ${ease}, background-color .25s, border-color .25s, color .25s`,
          "&:hover": { transform: "translateY(-1px)" },
          "&:active": { transform: "translateY(0) scale(.985)" },
        },
        sizeSmall: { padding: "3px 10px", fontSize: "0.67rem", minHeight: 27 },
        containedPrimary: {
          background: "linear-gradient(135deg,#f97316,#e11d48)",
          boxShadow: "0 4px 10px -4px rgba(225,29,72,.5)",
          "&:hover": { background: "linear-gradient(135deg,#ea580c,#be123c)", boxShadow: "0 8px 16px -8px rgba(225,29,72,.6)" },
        },
        containedSecondary: {
          background: "linear-gradient(135deg,#ec4899,#a855f7)",
          boxShadow: "0 4px 10px -4px rgba(236,72,153,.55)",
          "&:hover": { background: "linear-gradient(135deg,#db2777,#9333ea)", boxShadow: "0 10px 18px -8px rgba(236,72,153,.65)" },
        },
        containedInfo: { background: "linear-gradient(135deg,#0284c7,#14b8a6)", boxShadow: "0 4px 10px -4px rgba(2,132,199,.55)", "&:hover": { boxShadow: "0 10px 18px -8px rgba(2,132,199,.65)" } },
        containedWarning: { background: "linear-gradient(135deg,#f59e0b,#f4512c)", color: "#fff", boxShadow: "0 4px 10px -4px rgba(217,119,6,.55)", "&:hover": { boxShadow: "0 10px 18px -8px rgba(217,119,6,.65)" } },
        containedCta: { background: "linear-gradient(135deg,#e11d48,#f97316)", color: "#fff", boxShadow: "0 6px 14px -6px rgba(225,29,72,.55)", "&:hover": { boxShadow: "0 12px 20px -8px rgba(225,29,72,.6)", filter: "brightness(1.05)" } },
        containedSuccess: { background: "linear-gradient(135deg,#059669,#22c55e)", boxShadow: "0 4px 10px -4px rgba(5,150,105,.6)", "&:hover": { boxShadow: "0 10px 18px -8px rgba(5,150,105,.65)" } },
        containedError: { background: "linear-gradient(135deg,#dc2626,#f43f5e)", boxShadow: "0 4px 10px -4px rgba(220,38,38,.55)", "&:hover": { boxShadow: "0 10px 18px -8px rgba(220,38,38,.6)" } },
        outlined: { borderColor: ink, color: ink, backgroundColor: "#fff", "&:hover": { backgroundColor: alpha(ink, 0.04), borderColor: ink } },
        outlinedSecondary: { color: "#e11d48", borderColor: "#fb7185", "&:hover": { backgroundColor: alpha("#e11d48", 0.06), borderColor: "#e11d48" } },
        outlinedSuccess: { color: "#059669", borderColor: "#6ee7b7", "&:hover": { backgroundColor: alpha("#059669", 0.06), borderColor: "#059669" } },
        text: { "&:hover": { backgroundColor: alpha("#6366f1", 0.07) } },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: R_CTRL, transition: `transform .35s ${spring}, background-color .25s, color .25s`, "&:hover": { transform: "scale(1.08)", backgroundColor: alpha("#6366f1", 0.1) }, "&:active": { transform: "scale(.94)" } } } },
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { borderRadius: R_CARD, border: "1px solid #eceef6", backgroundImage: "none", transition: `box-shadow .4s ${ease}, border-color .4s ${ease}, transform .4s ${ease}` } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: R_CTRL,
          backgroundColor: "#f8fafc",
          fontSize: "0.76rem",
          minHeight: 34,
          transition: `box-shadow .25s ${ease}, background-color .2s`,
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#a5b0d0" },
          "&.Mui-focused": { backgroundColor: "#fff", boxShadow: `0 0 0 3px ${alpha("#6366f1", 0.15)}` },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 1, borderColor: "#6366f1" },
        },
        notchedOutline: { borderColor: "#e2e8f0", transition: "border-color .2s" },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { fontSize: "0.76rem" } } },
    MuiPopover: { styleOverrides: { paper: { borderRadius: R_CARD } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: R_CARD, border: `1px solid ${lineColor}`, boxShadow: "0 18px 44px -14px rgba(16,24,40,.28)", marginTop: 4 } } },
    MuiMenuItem: { styleOverrides: { root: { fontSize: "0.75rem", minHeight: 33, transition: "background-color .15s", "&:hover": { backgroundColor: alpha("#6366f1", 0.07) }, "&.Mui-selected": { backgroundColor: alpha("#4f46e5", 0.1), fontWeight: 600 } } } },
    MuiListItem: { styleOverrides: { root: { transition: "background-color .18s", "&:hover": { backgroundColor: alpha("#6366f1", 0.05) } } } },
    MuiSwitch: { styleOverrides: { track: { borderRadius: 10 }, thumb: { borderRadius: "50%" } } },
    MuiCheckbox: { styleOverrides: { root: { transition: "transform .2s, color .2s", "&:active": { transform: "scale(.9)" } } } },
    MuiSkeleton: { defaultProps: { animation: "wave" }, styleOverrides: { root: { backgroundColor: alpha("#6366f1", 0.08), borderRadius: 3 } } },
    MuiDialog: {
      defaultProps: { transitionDuration: { enter: 380, exit: 200 } },
      styleOverrides: {
        root: { "& .MuiBackdrop-root": { backgroundColor: alpha(ink, 0.45), backdropFilter: "blur(4px)" } },
        paper: { position: "relative", borderRadius: R_CARD, overflow: "hidden", border: `1px solid ${lineColor}`, "&::before": { content: '""', position: "absolute", top: 0, left: 0, right: 0, height: 4, zIndex: 1, background: "linear-gradient(90deg,#f97316,#e11d48,#7c3aed,#4f46e5)" }, boxShadow: "0 34px 80px -24px rgba(16,24,40,.5)", animation: `spPop .45s ${ease} backwards` },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontFamily: headingFont,
          fontSize: "0.86rem",
          fontWeight: 700,
          padding: "14px 18px 10px",
          color: ink,
          background: "#fff",
          borderBottom: `1px solid ${lineColor}`,
        },
      },
    },
    MuiDialogContent: { styleOverrides: { root: { padding: "16px 18px 8px", ".MuiDialogTitle-root + &": { paddingTop: 20 } } } },
    MuiDialogActions: { styleOverrides: { root: { padding: "8px 18px", borderTop: `1px solid ${lineColor}`, background: "#fff", gap: 8 } } },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 3, height: 20, fontSize: "0.66rem", fontWeight: 600, transition: `background-color .25s, border-color .25s, transform .3s ${spring}`, "&:hover": { transform: "translateY(-1px)" } },
        sizeSmall: { height: 20 },
        label: { paddingLeft: 10, paddingRight: 10 },
        outlined: { backgroundColor: alpha("#64748b", 0.08), borderColor: alpha("#64748b", 0.28), color: "#475569" },
        outlinedPrimary: outlinedChip("#4f46e5"),
        outlinedSecondary: outlinedChip("#e11d48"),
        outlinedSuccess: outlinedChip("#059669"),
        outlinedError: outlinedChip("#dc2626"),
        outlinedWarning: outlinedChip("#d97706"),
        outlinedInfo: outlinedChip("#0284c7"),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: "1px solid #eef0f6", padding: "8px 12px", fontSize: "0.74rem", color: ink, fontVariantNumeric: "tabular-nums" },
        head: {
          background: "transparent",
          color: "#fff",
          fontWeight: 700,
          fontSize: "0.68rem",
          textTransform: "none",
          letterSpacing: ".01em",
          borderBottom: 0,
          whiteSpace: "nowrap",
          padding: "10px 12px",
        },
      },
    },
    MuiTableHead: { styleOverrides: { root: { background: headGradient } } },
    MuiTableRow: {
      styleOverrides: {
        root: { transition: "background-color .2s, box-shadow .2s" },
        hover: { "&:hover": { backgroundColor: "transparent", backgroundImage: `linear-gradient(90deg,${alpha("#6366f1", 0.08)},${alpha("#ec4899", 0.03)} 55%,transparent)` } },
      },
    },
    MuiTableBody: {
      styleOverrides: {
        root: {
          "& tr:last-child td": { borderBottom: 0 },
          "& tr > td:first-of-type:not([colspan])": { borderLeft: "3px solid transparent", transition: `border-color .2s` },
          "& tr:nth-of-type(6n+1) > td:first-of-type:not([colspan])": { borderLeftColor: "#6366f1" },
          "& tr:nth-of-type(6n+2) > td:first-of-type:not([colspan])": { borderLeftColor: "#0ea5e9" },
          "& tr:nth-of-type(6n+3) > td:first-of-type:not([colspan])": { borderLeftColor: "#14b8a6" },
          "& tr:nth-of-type(6n+4) > td:first-of-type:not([colspan])": { borderLeftColor: "#f59e0b" },
          "& tr:nth-of-type(6n+5) > td:first-of-type:not([colspan])": { borderLeftColor: "#ec4899" },
          "& tr:nth-of-type(6n) > td:first-of-type:not([colspan])": { borderLeftColor: "#22c55e" },
          "& tr:nth-of-type(even) > td": { backgroundColor: "rgba(99,102,241,.025)" },
          
        },
      },
    },
    MuiTabs: { styleOverrides: { indicator: { height: 3, borderRadius: "2px 2px 0 0", background: "linear-gradient(90deg,#6366f1,#0ea5e9,#14b8a6,#f59e0b,#ec4899)", transition: "all .45s cubic-bezier(.16,1,.3,1)" } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, fontSize: "0.76rem", minHeight: 38, transition: "color .2s, background-color .2s", "&:hover": { color: "#4f46e5", backgroundColor: alpha("#6366f1", 0.06) }, "&.Mui-selected": { color: "#4f46e5" } } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: R_CTRL, fontSize: "0.72rem", alignItems: "center", boxShadow: "0 14px 30px -14px rgba(16,24,40,.45)" } } },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: 2 } } },
    MuiTooltip: { defaultProps: { arrow: true, enterDelay: 250 }, styleOverrides: { tooltip: { backgroundColor: ink, fontSize: "0.66rem", borderRadius: 3, padding: "3px 8px" }, arrow: { color: ink } } },
  },
});

/* ------------------------------------------------------------------ */
/*  Global keyframes + scrollbars + focus ring                         */
/* ------------------------------------------------------------------ */
const globalCss = {
  ".sp-shell, .sp-shell .MuiDialog-root": { fontFeatureSettings: '"calt" 1, "kern" 1' },
  "html": { scrollBehavior: "smooth" },
  ".sp-shell": { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale", textRendering: "optimizeLegibility" },
  "@keyframes spFadeUp": { from: { opacity: 0, transform: "translateY(16px) scale(.99)" }, to: { opacity: 1, transform: "translateY(0) scale(1)" } },
  "@keyframes spRowIn": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
  "@keyframes spFloat": { "0%,100%": { transform: "translate3d(0,0,0)" }, "50%": { transform: "translate3d(0,-6px,0)" } },
  "@keyframes spAurora": { "0%": { transform: "translate3d(0,0,0) scale(1)" }, "50%": { transform: "translate3d(3%,2%,0) scale(1.08)" }, "100%": { transform: "translate3d(0,0,0) scale(1)" } },
  "@keyframes spFlow": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
  "@keyframes spPulse": { "0%": { boxShadow: "0 0 0 0 currentColor" }, "70%": { boxShadow: "0 0 0 6px transparent" }, "100%": { boxShadow: "0 0 0 0 transparent" } },
  "@keyframes spPop": { from: { opacity: 0, transform: "translateY(10px) scale(.98)" }, to: { opacity: 1, transform: "none" } },
  ".sp-shell, .sp-shell *, .MuiDialog-root *, .MuiMenu-root *": { scrollbarWidth: "thin", scrollbarColor: "#c9d1e8 transparent" },
  ".sp-shell *::-webkit-scrollbar, .MuiDialog-root *::-webkit-scrollbar, .MuiMenu-root *::-webkit-scrollbar": { width: 8, height: 8 },
  ".sp-shell *::-webkit-scrollbar-thumb, .MuiDialog-root *::-webkit-scrollbar-thumb, .MuiMenu-root *::-webkit-scrollbar-thumb": { background: "#c9d1e8", borderRadius: 4 },
  ".sp-shell *::-webkit-scrollbar-thumb:hover": { background: "#a5b0d0" },
  ".sp-shell ::selection": { background: alpha("#6366f1", 0.22) },
  ".sp-shell :focus-visible": { outline: "2px solid #6366f1", outlineOffset: 2 },
  ".sp-shell .MuiOutlinedInput-root :focus-visible": { outline: "none" },
  "@media (prefers-reduced-motion: reduce)": { "*, *::before, *::after": { animationDuration: "0.01ms !important", animationIterationCount: "1 !important", transitionDuration: "0.01ms !important" } },
};

/* Delete se pehle confirm: askConfirm(() => dispatch(...)) -- har page me alag dialog nahi banana padta */
const confirmHosts = [];
export const askConfirm = (onConfirm, options = {}) => {
  const host = confirmHosts[confirmHosts.length - 1];
  if (host) host({ onConfirm, ...options }); else onConfirm();
};
function ConfirmHost() {
  const [req, setReq] = useState(null);
  useEffect(() => {
    confirmHosts.push(setReq);
    return () => { const i = confirmHosts.indexOf(setReq); if (i >= 0) confirmHosts.splice(i, 1); };
  }, []);
  return (
    <ConfirmDialog
      open={Boolean(req)}
      title={req?.title}
      message={req?.message}
      confirmLabel={req?.confirmLabel}
      onCancel={() => setReq(null)}
      onConfirm={() => { const fn = req?.onConfirm; setReq(null); if (fn) fn(); }}
    />
  );
}

export function ProfileThemeProvider({ children }) {
  return (
    <ThemeProvider theme={profileTheme}>
      <GlobalStyles styles={globalCss} />
      {children}
      <ConfirmHost />
    </ThemeProvider>
  );
}

// Page shell: tinted base + slowly drifting aurora + faint dot grid
export const shellSx = (accent = "#6366f1") => ({
  position: "relative",
  isolation: "isolate",
  p: { xs: 0.75, md: 1.25 },
  minHeight: "calc(100vh - 64px)",
  background: pageBackground,
  "&::before": {
    content: '""', position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none",
    backgroundImage: `radial-gradient(closest-side,${alpha(accent, 0.18)},transparent),radial-gradient(closest-side,${alpha("#f43f5e", 0.14)},transparent),radial-gradient(closest-side,${alpha("#14b8a6", 0.14)},transparent),radial-gradient(closest-side,${alpha("#f59e0b", 0.12)},transparent)`,
    backgroundSize: "720px 380px,640px 360px,620px 340px,560px 320px",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "0% 0%,100% 0%,0% 100%,100% 100%",
  },
});

/* ------------------------------------------------------------------ */
/*  Motion helpers                                                     */
/* ------------------------------------------------------------------ */
export const rowIn = (index) => ({ animation: `spRowIn .55s ${ease} backwards`, animationDelay: `${Math.min(index, 14) * 40}ms` });
export const fadeUp = (delay = 0) => ({ animation: `spFadeUp .7s ${ease} backwards`, animationDelay: `${delay}ms` });
export const brandStrip = { height: 3, background: brandGradient, backgroundSize: "200% 100%" }; // static, koi animation nahi

function useCountUp(target, duration = 700) {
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

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */
export function TagChip({ label, color }) {
  const c = color || tagColor(label);
  return <Chip size="small" label={label} sx={{ bgcolor: alpha(c, 0.1), color: darken(c, 0.3), border: `1px solid ${alpha(c, 0.28)}` }} />;
}

export function StatusChip({ status }) {
  const label = status || "Active";
  const c = statusPalette[label] || "#64748b";
  const dot = <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: c, color: c, ml: "8px !important", mr: "-2px !important", animation: "none" }} />;
  return <Chip size="small" label={label} icon={dot} sx={{ bgcolor: alpha(c, 0.1), color: darken(c, 0.3), border: `1px solid ${alpha(c, 0.28)}` }} />;
}

export function FilterChips({ options, value, onChange, counts = {} }) {
  return (
    <Stack direction="row" gap={0.75} flexWrap="wrap" alignItems="center" sx={{ mb: 2, ...panelSx }}>
      {options.map((opt) => {
        const c = opt ? statusPalette[opt] || "#64748b" : "#4f46e5";
        const active = value === opt;
        const count = counts[opt || "__all"];
        return (
          <Chip
            key={opt || "all"}
            clickable
            onClick={() => onChange(opt)}
            label={(
              <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                <span>{opt || "All"}</span>
                {count !== undefined && (
                  <Box component="span" sx={{ px: 0.6, minWidth: 18, textAlign: "center", borderRadius: "2px", fontSize: 10.5, lineHeight: "17px", bgcolor: active ? alpha("#fff", 0.25) : alpha(c, 0.14), color: active ? "#fff" : darken(c, 0.3) }}>{count}</Box>
                )}
              </Box>
            )}
            sx={{ bgcolor: active ? c : alpha(c, 0.07), color: active ? "#fff" : darken(c, 0.3), border: `1px solid ${active ? c : alpha(c, 0.25)}`, transition: "all .2s", "&:hover": { bgcolor: active ? darken(c, 0.1) : alpha(c, 0.15) } }}
          />
        );
      })}
    </Stack>
  );
}

export function SnoCell({ n }) {
  return <TableCell sx={{ color: "text.secondary", width: 56, fontVariantNumeric: "tabular-nums" }}>{n}</TableCell>;
}

export function ActionIcon({ title, color = "default", onClick, children }) {
  return (
    <Tooltip title={title}>
      <IconButton size="small" color={color} aria-label={title} onClick={onClick} sx={{ bgcolor: ({ palette }) => (palette[color]?.main ? alpha(palette[color].main, 0.1) : alpha("#64748b", 0.1)), mx: 0.25 }}>{children}</IconButton>
    </Tooltip>
  );
}

export function TableWrap({ loading, children, sx }) {
  return (
    <Box sx={{ position: "relative", border: `1px solid ${lineColor}`, borderRadius: `${R_CARD}px`, overflow: "hidden", bgcolor: "#fff", boxShadow: "0 1px 2px rgba(16,24,40,.04)", ...sx }}>
      <Box sx={{ overflowX: "auto", "&::-webkit-scrollbar": { height: 8 }, "&::-webkit-scrollbar-thumb": { background: "#cfd6e8", borderRadius: "4px" } }}>{children}</Box>
    </Box>
  );
}

export function EmptyRow({ colSpan, message = "No data found", hint }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} align="center" sx={{ py: 6, borderBottom: 0 }}>
        <Stack alignItems="center" gap={0.5} sx={fadeUp()}>
          <Typography sx={{ fontWeight: 600, fontSize: "0.78rem", color: "text.secondary" }}>{message}</Typography>
          {hint && <Typography variant="body2" color="text.secondary">{hint}</Typography>}
        </Stack>
      </TableCell>
    </TableRow>
  );
}

export function DetailItem({ label, children }) {
  return (
    <>
      <Typography variant="caption" sx={{ display: "block", color: "text.secondary", fontWeight: 600, mb: 0.25 }}>{label}</Typography>
      {typeof children === "string" || typeof children === "number" ? <Typography variant="body1" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{children || "-"}</Typography> : children}
    </>
  );
}

export function Notice({ error, success, onClose }) {
  return (
    <Snackbar open={!!error || !!success} autoHideDuration={3500} onClose={(_, reason) => { if (reason !== "clickaway" && onClose) onClose(); }} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
      <Alert severity={error ? "error" : "success"} variant="filled" onClose={() => onClose && onClose()}>{error || success}</Alert>
    </Snackbar>
  );
}

export function ConfirmDialog({ open, title = "Delete record?", message = "This action cannot be undone.", confirmLabel = "Delete", onCancel, onConfirm }) {
  return (
    <Dialog open={open} onClose={onCancel} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent><Typography variant="body1" color="text.secondary">{message}</Typography></DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="contained" color="error" onClick={onConfirm}>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Page layout                                                        */
/* ------------------------------------------------------------------ */
export function PageCard({ title, subtitle, actions, accent = "#4f46e5", icon: Icon, showIcon = false, children }) {
  return (
    <ProfileThemeProvider>
      <Box className="sp-shell" sx={shellSx(accent)}>
        <Card sx={{ overflow: "hidden", boxShadow: cardShadow, ...fadeUp() }}>
          <Box sx={brandStrip} />
          <CardContent sx={{ p: { xs: 1.5, md: 2 }, "&:last-child": { pb: { xs: 1.5, md: 2 } } }}>
            {/* Header: gradient title + subtitle, right side action, dashed divider neeche */}
            <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={2} sx={{ pb: 2, mb: 2, borderBottom: "1px dashed #d6d0f2" }}>
              <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
                {showIcon && Icon && (
                  <Box sx={{ flexShrink: 0, width: 38, height: 38, display: "grid", placeItems: "center", borderRadius: `${R_CTRL + 1}px`, color: "#fff", background: gradientFor(accent), boxShadow: `0 10px 18px -10px ${accent}`, animation: `spPop .6s ${spring} backwards` }}>
                    <Icon sx={{ fontSize: 21 }} />
                  </Box>
                )}
                <Box sx={{ minWidth: 0 }}>
                  <Typography component="h1" sx={{ fontFamily: headingFont, fontSize: "1.08rem", fontWeight: 700, lineHeight: 1.25, letterSpacing: "-0.015em", color: ink, display: "inline-block" }}>{title}</Typography>
                  {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>{subtitle}</Typography>}
                </Box>
              </Stack>
              {actions && <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">{actions}</Stack>}
            </Stack>
            <Box sx={fadeUp(80)}>{children}</Box>
          </CardContent>
        </Card>
      </Box>
    </ProfileThemeProvider>
  );
}

const tilePairs = {
  "#4f46e5": ["#3b82f6", "#4f46e5"], "#6366f1": ["#3b82f6", "#4f46e5"], "#0ea5e9": ["#38bdf8", "#2563eb"], "#14b8a6": ["#34d399", "#059669"],
  "#16a34a": ["#4ade80", "#16a34a"], "#22c55e": ["#4ade80", "#16a34a"], "#d97706": ["#fbbf24", "#f97316"], "#f59e0b": ["#fb7185", "#f97316"],
  "#dc2626": ["#fb7185", "#e11d48"], "#ec4899": ["#c084fc", "#db2777"], "#8b5cf6": ["#a78bfa", "#7c3aed"], "#f4512c": ["#fb7185", "#f97316"],
};
export const gradientFor = (color) => {
  const pair = tilePairs[color] || [color, darken(color, 0.3)];
  return `linear-gradient(135deg,${pair[0]} 0%,${pair[1]} 100%)`;
};

export function StatCard({ label, value, color = "#4f46e5", icon: Icon, delay = 0 }) {
  const shown = useCountUp(value ?? 0);
  return (
    <Card
      sx={{
        height: "100%", display: "flex", alignItems: "center", gap: 1.5, px: 2, py: 1.5,
        borderRadius: `${R_CARD}px`, bgcolor: alpha(color, 0.06), border: `1px solid ${alpha(color, 0.28)}`, borderLeft: `3px solid ${color}`,
        transition: `transform .3s ${ease}, box-shadow .3s ${ease}`, ...fadeUp(delay),
        "&:hover": { transform: "translateY(-2px)", boxShadow: `0 10px 18px -12px ${color}` },
        "&:hover .sp-stat-icon": { transform: "scale(1.1)" },
      }}
    >
      {Icon && <Box className="sp-stat-icon" sx={{ flexShrink: 0, width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: `${R_CTRL}px`, color: "#fff", background: gradientFor(color), transition: `transform .4s ${spring}` }}><Icon sx={{ fontSize: 20 }} /></Box>}
      <Typography sx={{ fontSize: "0.7rem", fontWeight: 600, color: "text.secondary" }} noWrap>{label}</Typography>
      <Typography sx={{ ml: "auto", fontFamily: headingFont, fontSize: "1.15rem", fontWeight: 800, lineHeight: 1, color: darken(color, 0.1), fontVariantNumeric: "tabular-nums" }}>{shown}</Typography>
    </Card>
  );
}

// Pastel tinted section box (Income / Expense / Balance style)
export function TintCard({ title, color = "#14b8a6", icon: Icon, action, children, sx }) {
  return (
    <Card sx={{ border: `1px solid ${alpha(color, 0.28)}`, background: `linear-gradient(160deg,${alpha(color, 0.14)} 0%,${alpha(color, 0.04)} 100%)`, ...fadeUp(), ...sx }}>
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 1.5 }}>
          <Stack direction="row" alignItems="center" gap={1}>
            {Icon && <Box sx={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: `${R_CTRL}px`, color: "#fff", background: gradientFor(color) }}><Icon sx={{ fontSize: 20 }} /></Box>}
            <Typography sx={{ fontFamily: headingFont, fontWeight: 700, fontSize: "0.84rem", color: darken(color, 0.15) }}>{title}</Typography>
          </Stack>
          {action}
        </Stack>
        {children}
      </CardContent>
    </Card>
  );
}

const avatarPalette = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#f4512c"];
export const avatarColor = (name) => {
  let hash = 0;
  for (const char of String(name || "?")) hash = (hash * 31 + char.charCodeAt(0)) % avatarPalette.length;
  return avatarPalette[hash];
};

export function StudentAvatar({ student, size = 36 }) {
  const name = student?.name || student?.studentName || "?";
  return <Avatar src={student?.photo} sx={{ width: size, height: size, bgcolor: avatarColor(name), fontSize: size * 0.4, fontWeight: 600 }}>{name.charAt(0).toUpperCase()}</Avatar>;
}

export function SelectField({ label, value, onChange, children, ...props }) {
  return (
    <TextField select fullWidth label={label} value={value ?? ""} onChange={onChange} {...props}>
      {children}
    </TextField>
  );
}

export function FormText({ label, field, form, setForm, ...props }) {
  return <TextField fullWidth label={label} value={form[field] || ""} onChange={(e) => setForm({ ...form, [field]: e.target.value })} {...props} />;
}

export const studentLabel = (student) => student ? `${student.name}${student.className ? ` · ${student.className}${student.section ? `-${student.section}` : ""}` : ""}` : "-";

export function findStudent(students, record) {
  const id = record?.studentId || record?.data?.studentId;
  if (id) { const found = students.find((s) => String(s.id) === String(id)); if (found) return found; }
  return { name: record?.data?.studentName || record?.studentName || "-", className: record?.data?.className || "", section: record?.data?.section || "", photo: record?.data?.photo || "" };
}
