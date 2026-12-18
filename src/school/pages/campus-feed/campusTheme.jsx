import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogContentText, DialogTitle, GlobalStyles, Stack, Typography,
} from "@mui/material";
import { alpha, createTheme, darken, ThemeProvider } from "@mui/material/styles";

/* ------------------------------------------------------------------ */
/*  Design tokens (Sharp & Compact)                                    */
/* ------------------------------------------------------------------ */
export const ink = "#0f172a";
export const muted = "#64748b";
export const lineColor = "#e2e8f0";
export const canvas = "#f7f8ff";
export const cardRadius = 6; // Sharp, less rounded
export const inputRadius = 6;

const ease = "cubic-bezier(.16,1,.3,1)"; // smooth ease-out-expo
const spring = "cubic-bezier(.34,1.56,.64,1)"; // soft overshoot
const brandGradient = "linear-gradient(90deg,#6366f1 0%,#0ea5e9 22%,#14b8a6 44%,#22c55e 58%,#f59e0b 76%,#ec4899 100%)";
const softShadow = "0 1px 2px rgba(15,23,42,.04), 0 2px 8px rgba(15,23,42,.04)";
const liftShadow = "0 10px 25px -10px rgba(15,23,42,.2), 0 2px 6px rgba(15,23,42,.05)";

const palette6 = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e"];
const accentPool = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#f4512c"];

export const accentFor = (name) => {
  let hash = 0;
  for (const ch of String(name || "")) hash = (hash * 31 + ch.charCodeAt(0)) % accentPool.length;
  return accentPool[hash];
};

export const titleSx = (accent = "#6366f1") => ({
  fontSize: "1rem",
  letterSpacing: "-0.01em",
  background: `linear-gradient(90deg,${accent},${palette6[(palette6.indexOf(accent) + 1 + 6) % 6] || "#ec4899"})`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
  display: "inline-block",
});

const statusTone = {
  Active: "#16a34a", Sent: "#0ea5e9", Verified: "#16a34a", Scheduled: "#6366f1",
  Pending: "#d97706", Draft: "#64748b", Inactive: "#94a3b8", Rejected: "#dc2626",
  upcoming: "#2563eb", ongoing: "#16a34a", completed: "#64748b", cancelled: "#dc2626",
};

/* ------------------------------------------------------------------ */
/*  Theme                                                             */
/* ------------------------------------------------------------------ */
const outlinedChip = (c) => ({ color: darken(c, 0.15), backgroundColor: alpha(c, 0.1), borderColor: alpha(c, 0.3) });

export const campusTheme = createTheme({
  palette: {
    primary: { main: "#4f46e5", dark: "#3730a3", light: "#818cf8" },
    secondary: { main: "#db2777" },
    success: { main: "#059669" },
    warning: { main: "#d97706" },
    error: { main: "#dc2626" },
    info: { main: "#0284c7" },
    text: { primary: ink, secondary: muted },
    divider: lineColor,
    background: { default: canvas, paper: "#ffffff" },
  },
  shape: { borderRadius: 6 },
  typography: {
    // Naye Premium Fonts
    fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
    fontSize: 13.5,
    
    // Headings me Plus Jakarta Sans (Dashboard style)
    h1: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, letterSpacing: "-0.03em" },
    h2: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, letterSpacing: "-0.03em" },
    h3: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, letterSpacing: "-0.03em" },
    h4: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1.2 },
    h5: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700, letterSpacing: "-0.02em" },
    h6: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700, letterSpacing: "-0.015em" },
    
    // Body text crisp aur readable
    subtitle1: { fontSize: "0.92rem", fontWeight: 600, letterSpacing: "-0.01em" },
    subtitle2: { fontSize: "0.82rem", fontWeight: 600, letterSpacing: "-0.005em" },
    body1: { fontSize: "0.86rem", lineHeight: 1.6, letterSpacing: "-0.005em" },
    body2: { fontSize: "0.8rem", lineHeight: 1.55 },
    caption: { fontSize: "0.74rem", letterSpacing: "0.01em" },
    button: { fontFamily: '"Inter", sans-serif', fontSize: "0.8rem", fontWeight: 600, textTransform: "none", letterSpacing: "0.01em" },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 6,
          padding: "6px 14px",
          transition: `box-shadow .35s ${ease}, background-color .25s, border-color .25s, color .25s, transform .35s ${ease}`,
          "&:hover": { transform: "translateY(-2px)" },
          "&:active": { transform: "translateY(0) scale(.98)" },
        },
        sizeSmall: { padding: "4px 10px", fontSize: "0.76rem" },
        containedPrimary: {
          background: "linear-gradient(180deg,#5850ec 0%,#4338ca 100%)",
          boxShadow: "0 1px 2px rgba(15,23,42,.16), inset 0 1px 0 rgba(255,255,255,.18)",
          "&:hover": { background: "linear-gradient(180deg,#4f46e5 0%,#3730a3 100%)", boxShadow: "0 6px 14px -6px rgba(67,56,202,.6), inset 0 1px 0 rgba(255,255,255,.18)" },
        },
        containedSuccess: {
          background: "linear-gradient(180deg,#10b981 0%,#047857 100%)",
          boxShadow: "0 1px 2px rgba(15,23,42,.16), inset 0 1px 0 rgba(255,255,255,.2)",
          "&:hover": { background: "linear-gradient(180deg,#059669 0%,#065f46 100%)", boxShadow: "0 6px 14px -6px rgba(4,120,87,.6), inset 0 1px 0 rgba(255,255,255,.2)" },
        },
        containedError: {
          background: "linear-gradient(180deg,#ef4444 0%,#b91c1c 100%)",
          boxShadow: "0 1px 2px rgba(15,23,42,.16), inset 0 1px 0 rgba(255,255,255,.2)",
          "&:hover": { background: "linear-gradient(180deg,#dc2626 0%,#991b1b 100%)", boxShadow: "0 6px 14px -6px rgba(185,28,28,.6)" },
        },
        containedSecondary: {
          background: "linear-gradient(135deg,#ec4899,#a855f7)",
          boxShadow: "0 1px 2px rgba(15,23,42,.16), inset 0 1px 0 rgba(255,255,255,.2)",
          "&:hover": { background: "linear-gradient(135deg,#db2777,#9333ea)", boxShadow: "0 8px 16px -8px rgba(219,39,119,.6)" },
        },
        containedInfo: { background: "linear-gradient(135deg,#0ea5e9,#14b8a6)", "&:hover": { boxShadow: "0 8px 16px -8px rgba(2,132,199,.6)" } },
        containedWarning: { background: "linear-gradient(135deg,#f59e0b,#f4512c)", color: "#fff", "&:hover": { boxShadow: "0 8px 16px -8px rgba(217,119,6,.6)" } },
        outlined: { borderColor: "#cbd5e1", backgroundColor: "#fff", color: ink, "&:hover": { backgroundColor: alpha("#6366f1", 0.05), borderColor: "#818cf8", color: "#4f46e5" } },
        text: { "&:hover": { backgroundColor: alpha("#6366f1", 0.07) } },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 6, transition: `background-color .25s, color .25s, transform .35s ${spring}`, "&:hover": { transform: "scale(1.12) rotate(-3deg)", backgroundColor: alpha("#6366f1", 0.1) }, "&:active": { transform: "scale(.92)" } } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: cardRadius,
          border: `1px solid ${lineColor}`,
          backgroundImage: "none",
          boxShadow: softShadow,
          transition: `box-shadow .4s ${ease}, border-color .4s ${ease}, transform .4s ${ease}`,
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: inputRadius,
          backgroundColor: "#fff",
          fontSize: "0.86rem",
          transition: `box-shadow .2s ${ease}, border-color .2s ${ease}`,
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
          "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha("#4f46e5", 0.12)}` },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 1.5, borderColor: "#4f46e5" },
        },
        notchedOutline: { borderColor: "#cbd5e1", transition: "border-color .2s" },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { fontSize: "0.86rem" } } },
    MuiDialog: {
      defaultProps: { transitionDuration: { enter: 380, exit: 200 } },
      styleOverrides: {
        root: { "& .MuiBackdrop-root": { backgroundColor: alpha(ink, 0.5), backdropFilter: "blur(3px)" } },
        paper: { borderRadius: 8, overflow: "hidden", border: `1px solid ${lineColor}`, boxShadow: "0 20px 50px -12px rgba(15,23,42,.35)", animation: `cpPop .45s ${ease} backwards` },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          position: "relative", padding: "20px 24px 14px", fontSize: "1.05rem", fontWeight: 700, letterSpacing: "-0.015em", color: ink,
          "&::before": { content: '""', position: "absolute", left: 0, right: 0, top: 0, height: 4, background: brandGradient, backgroundSize: "200% 100%", animation: "cpFlow 6s linear infinite" },
        },
      },
    },
    MuiDialogContent: { styleOverrides: { root: { padding: "14px 24px", ".MuiDialogTitle-root + &": { paddingTop: 14 } } } },
    MuiDialogActions: { styleOverrides: { root: { padding: "14px 24px", borderTop: `1px solid ${lineColor}`, background: "#f8fafc", gap: 8 } } },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 4, height: 24, fontSize: "0.74rem", fontWeight: 600, transition: `background-color .25s, border-color .25s, color .25s, transform .3s ${spring}` },
        sizeSmall: { height: 22 },
        label: { paddingLeft: 8, paddingRight: 8 },
        outlined: { backgroundColor: alpha("#64748b", 0.08), borderColor: alpha("#64748b", 0.28), color: "#475569" },
        outlinedPrimary: outlinedChip("#4f46e5"),
        outlinedSuccess: outlinedChip("#059669"),
        outlinedError: outlinedChip("#dc2626"),
        outlinedWarning: outlinedChip("#d97706"),
        outlinedInfo: outlinedChip("#0284c7"),
      },
    },
    MuiSkeleton: { defaultProps: { animation: "wave" }, styleOverrides: { root: { backgroundColor: alpha("#4f46e5", 0.08), borderRadius: 4 } } },
    MuiTooltip: { defaultProps: { arrow: true, enterDelay: 300 }, styleOverrides: { tooltip: { backgroundColor: ink, fontSize: "0.74rem", borderRadius: 4, padding: "6px 10px" }, arrow: { color: ink } } },
  },
});

/* ------------------------------------------------------------------ */
/*  Global CSS                                                        */
/* ------------------------------------------------------------------ */
const globalCss = {
  // Google Fonts import (Inter for body, Plus Jakarta Sans for headings)
  "@import": "url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap')",
  "@keyframes cpFadeUp": { from: { opacity: 0, transform: "translateY(16px) scale(.99)" }, to: { opacity: 1, transform: "translateY(0) scale(1)" } },
  "@keyframes cpFloat": { "0%,100%": { transform: "translate3d(0,0,0)" }, "50%": { transform: "translate3d(0,-6px,0)" } },
  "@keyframes cpAurora": { "0%": { transform: "translate3d(0,0,0) scale(1)" }, "50%": { transform: "translate3d(3%,2%,0) scale(1.08)" }, "100%": { transform: "translate3d(0,0,0) scale(1)" } },
  "@keyframes cpFlow": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
  "@keyframes cpPulse": { "0%": { boxShadow: "0 0 0 0 currentColor" }, "70%": { boxShadow: "0 0 0 6px transparent" }, "100%": { boxShadow: "0 0 0 0 transparent" } },
  "@media (prefers-reduced-motion: reduce)": { "*, *::before, *::after": { animationDuration: "0.01ms !important", animationIterationCount: "1 !important", transitionDuration: "0.01ms !important" } },
  "@keyframes cpPop": { from: { opacity: 0, transform: "translateY(8px) scale(.985)" }, to: { opacity: 1, transform: "none" } },
  ".cp-shell, .cp-shell *, .MuiDialog-root *, .MuiMenu-root *": { scrollbarWidth: "thin", scrollbarColor: "#cbd5e1 transparent" },
  ".cp-shell *::-webkit-scrollbar, .MuiDialog-root *::-webkit-scrollbar, .MuiMenu-root *::-webkit-scrollbar": { width: 8, height: 8 },
  ".cp-shell *::-webkit-scrollbar-thumb, .MuiDialog-root *::-webkit-scrollbar-thumb, .MuiMenu-root *::-webkit-scrollbar-thumb": { background: "#cbd5e1", borderRadius: 4 },
  ".cp-shell ::selection": { background: alpha("#4f46e5", 0.2) },
  ".cp-shell :focus-visible": { outline: "2px solid #4f46e5", outlineOffset: 2 },
  ".cp-shell .MuiOutlinedInput-root :focus-visible": { outline: "none" },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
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

export const relativeTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 45) return "just now";
  if (diff < 3600) return `${Math.max(1, Math.round(diff / 60))}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  if (diff < 7 * 86400) return `${Math.round(diff / 86400)}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

/* ------------------------------------------------------------------ */
/*  Reusable Components                                               */
/* ------------------------------------------------------------------ */
export const tileGradients = {
  green: "linear-gradient(135deg,#10b981 0%,#047857 100%)",
  blue: "linear-gradient(135deg,#3b82f6 0%,#4338ca 100%)",
  purple: "linear-gradient(135deg,#8b5cf6 0%,#be185d 100%)",
  orange: "linear-gradient(135deg,#f97316 0%,#dc2626 100%)",
};

export function StatTile({ label, value, color = "#6366f1", icon: Icon, delay = 0, gradient }) {
  const shown = useCountUp(value ?? 0);
  const bg = gradient || `linear-gradient(135deg,${color},${darken(color, 0.3)})`;
  return (
    <Card
      sx={{
        position: "relative", overflow: "hidden", color: "#fff", border: "none", background: bg,
        boxShadow: `0 8px 20px -6px ${alpha(darken(color, 0.2), 0.5)}, inset 0 1px 0 rgba(255,255,255,.22)`,
        animation: `cpFadeUp .7s ${ease} backwards`, animationDelay: `${delay}ms`,
        transition: `transform .4s ${ease}, box-shadow .4s ${ease}`,
        "&:hover": { transform: "translateY(-4px)" },
        "&:hover .cp-stat-icon": { transform: "scale(1.1) rotate(-6deg)" },
        "&::before": { content: '""', position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(120deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,0) 46%)" },
        "&::after": { content: '""', position: "absolute", right: -30, bottom: -40, width: 140, height: 140, borderRadius: "50%", pointerEvents: "none", border: "20px solid rgba(255,255,255,.08)" },
      }}
    >
      <CardContent sx={{ position: "relative", zIndex: 1, p: 1.75, "&:last-child": { pb: 1.75 } }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1.5}>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, opacity: 0.92, letterSpacing: "0.01em" }} noWrap>{label}</Typography>
            <Typography sx={{ mt: 0.5, fontSize: "1.6rem", fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{shown}</Typography>
          </Box>
          {Icon && (
            <Box className="cp-stat-icon" sx={{ flexShrink: 0, width: 32, height: 32, display: "grid", placeItems: "center", borderRadius: "6px", bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.28)", transition: `transform .4s ${spring}` }}>
              <Icon sx={{ fontSize: 18 }} />
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
StatTile.propTypes = { label: PropTypes.string, value: PropTypes.number, color: PropTypes.string, icon: PropTypes.elementType, delay: PropTypes.number, gradient: PropTypes.string };

export function StatusPill({ status }) {
  const label = status || "Active";
  const c = statusTone[label] || "#64748b";
  const dot = <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: c, color: c, ml: "6px !important", mr: "-2px !important", animation: ["Active", "Sent", "Verified", "Scheduled", "ongoing", "upcoming"].includes(label) ? "cpPulse 2.2s ease-out infinite" : "none" }} />;
  return <Chip size="small" label={String(label).charAt(0).toUpperCase() + String(label).slice(1)} icon={dot} sx={{ bgcolor: alpha(c, 0.1), color: darken(c, 0.3), border: `1px solid ${alpha(c, 0.28)}`, height: 22, fontSize: "0.72rem" }} />;
}
StatusPill.propTypes = { status: PropTypes.string };

export function IconChip({ color = "#4f46e5", size = 26, children, sx }) {
  return <Box sx={{ flexShrink: 0, width: size, height: size, display: "grid", placeItems: "center", borderRadius: "6px", color, bgcolor: alpha(color, 0.12), ...sx }}>{children}</Box>;
}
IconChip.propTypes = { color: PropTypes.string, size: PropTypes.number, children: PropTypes.node, sx: PropTypes.object };

export function SectionCard({ title, icon, color = "#4f46e5", action, children, sx, bodySx }) {
  return (
    <Card sx={{ borderTop: `3px solid ${color}`, ...sx }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ px: 1.5, py: 1.2, borderBottom: `1px solid ${lineColor}`, background: `linear-gradient(90deg,${alpha(color, 0.08)},transparent 70%)` }}>
        <Stack direction="row" alignItems="center" gap={1} sx={{ minWidth: 0 }}>
          {icon && <IconChip color={color} size={24}>{icon}</IconChip>}
          <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: ink, letterSpacing: "-0.01em" }} noWrap>{title}</Typography>
        </Stack>
        {action}
      </Stack>
      <Box sx={bodySx}>{children}</Box>
    </Card>
  );
}
SectionCard.propTypes = { title: PropTypes.string.isRequired, icon: PropTypes.node, color: PropTypes.string, action: PropTypes.node, children: PropTypes.node, sx: PropTypes.object, bodySx: PropTypes.object };

export function FilterPills({ options, value, onChange, ariaLabel }) {
  return (
    <Stack direction="row" gap={0.75} flexWrap="wrap" role="group" aria-label={ariaLabel}>
      {options.map(({ value: v, label, count, color = "#4f46e5", icon }) => {
        const active = value === v;
        return (
          <Chip
            key={v}
            clickable
            aria-pressed={active}
            onClick={() => onChange(v)}
            icon={icon}
            label={(
              <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                <span>{label}</span>
                {count !== undefined && (
                  <Box component="span" sx={{ px: 0.6, minWidth: 18, textAlign: "center", borderRadius: "3px", fontSize: 10.5, lineHeight: "16px", fontWeight: 700, bgcolor: active ? alpha("#fff", 0.24) : alpha(color, 0.12), color: active ? "#fff" : darken(color, 0.2) }}>{count}</Box>
                )}
              </Box>
            )}
            sx={{
              height: 30, fontSize: "0.78rem", fontWeight: 600, borderRadius: 4,
              bgcolor: active ? color : "#fff", color: active ? "#fff" : "#475467",
              border: `1px solid ${active ? color : lineColor}`,
              transition: `all .35s ${ease}`,
              "&:active": { transform: "scale(.96)" },
              "& .MuiChip-icon": { color: "inherit", fontSize: 15 },
              "&:hover": { bgcolor: active ? darken(color, 0.08) : alpha(color, 0.07), borderColor: active ? darken(color, 0.08) : alpha(color, 0.4) },
            }}
          />
        );
      })}
    </Stack>
  );
}
FilterPills.propTypes = { options: PropTypes.arrayOf(PropTypes.object).isRequired, value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired, ariaLabel: PropTypes.string };

export function EmptyState({ icon, title, description, action, color = "#6366f1", sx }) {
  return (
    <Card sx={{ py: { xs: 6, md: 8 }, px: 3, textAlign: "center", ...sx }}>
      <Box sx={{ width: 48, height: 48, mx: "auto", mb: 2, display: "grid", placeItems: "center", borderRadius: "8px", color, bgcolor: alpha(color, 0.1), border: `1px dashed ${alpha(color, 0.45)}`, animation: "cpFloat 3.4s ease-in-out infinite" }}>{icon}</Box>
      <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: ink, letterSpacing: "-0.01em" }}>{title}</Typography>
      {description && <Typography sx={{ mt: 0.75, color: muted, fontSize: "0.85rem", maxWidth: 360, mx: "auto" }}>{description}</Typography>}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Card>
  );
}
EmptyState.propTypes = { icon: PropTypes.node.isRequired, title: PropTypes.string.isRequired, description: PropTypes.string, action: PropTypes.node, color: PropTypes.string, sx: PropTypes.object };

export function ConfirmDialog({ open, title, description, confirmLabel = "Delete", loading = false, onConfirm, onCancel }) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onCancel} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent><DialogContentText sx={{ fontSize: "0.85rem", color: muted }}>{description}</DialogContentText></DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={loading} variant="outlined">Cancel</Button>
        <Button onClick={onConfirm} disabled={loading} variant="contained" color="error" startIcon={loading ? <CircularProgress size={14} color="inherit" /> : null}>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}
ConfirmDialog.propTypes = { open: PropTypes.bool.isRequired, title: PropTypes.string.isRequired, description: PropTypes.string, confirmLabel: PropTypes.string, loading: PropTypes.bool, onConfirm: PropTypes.func.isRequired, onCancel: PropTypes.func.isRequired };

export function CampusShell({ accent = "#6366f1", children, sx }) {
  return (
    <ThemeProvider theme={campusTheme}>
      <GlobalStyles styles={globalCss} />
      <Box
        className="cp-shell"
        sx={{
          position: "relative", isolation: "isolate", p: { xs: 1.5, md: 2.5 }, minHeight: "calc(100vh - 64px)", backgroundColor: canvas,
          "&::before": {
            content: '""', position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none",
            backgroundImage: `radial-gradient(880px 400px at 6% -8%,${alpha(accent, 0.14)},transparent 62%),radial-gradient(720px 360px at 100% 0%,${alpha("#ec4899", 0.10)},transparent 62%),radial-gradient(700px 360px at 0% 100%,${alpha("#14b8a6", 0.10)},transparent 62%),radial-gradient(640px 320px at 100% 100%,${alpha("#f59e0b", 0.09)},transparent 62%)`,
            animation: "cpAurora 18s ease-in-out infinite", willChange: "transform",
          },
          ...sx,
        }}
      >
        {children}
      </Box>
    </ThemeProvider>
  );
}
CampusShell.propTypes = { accent: PropTypes.string, children: PropTypes.node, sx: PropTypes.object };

export const liftOnHover = { transition: `transform .4s ${ease}, box-shadow .4s ${ease}, border-color .3s`, "&:hover": { transform: "translateY(-4px)", boxShadow: liftShadow } };

// Staggered entrance: <Card sx={{ ...enter(index) }} />
export const enter = (index = 0) => ({ animation: `cpFadeUp .7s ${ease} backwards`, animationDelay: `${Math.min(index, 12) * 50}ms` });

export function PageHeader({ title, subtitle, actions, sx }) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} gap={2} sx={{ mb: 2.5, ...sx }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h4" component="h1" sx={{ fontSize: "1.45rem", fontWeight: 800, letterSpacing: "-0.03em", background: "linear-gradient(90deg,#4f46e5,#0ea5e9 40%,#db2777 80%)", backgroundSize: "200% 100%", animation: "cpFlow 8s linear infinite", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block" }}>{title}</Typography>
        {subtitle && <Typography sx={{ mt: 0.5, color: muted, fontSize: "0.85rem" }}>{subtitle}</Typography>}
      </Box>
      {actions && <Stack direction="row" gap={1} flexWrap="wrap">{actions}</Stack>}
    </Stack>
  );
}
PageHeader.propTypes = { title: PropTypes.string.isRequired, subtitle: PropTypes.string, actions: PropTypes.node, sx: PropTypes.object };

const avatarPalette = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#f4512c"];
export const avatarColor = (name) => {
  let hash = 0;
  for (const ch of String(name || "?")) hash = (hash * 31 + ch.charCodeAt(0)) % avatarPalette.length;
  return avatarPalette[hash];
};
export const avatarBg = (name) => { const c = avatarColor(name); return `linear-gradient(135deg,${c},${darken(c, 0.2)})`; };