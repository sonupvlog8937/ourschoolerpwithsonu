import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Grid, Typography, Avatar, Button, Skeleton,
  CircularProgress, LinearProgress, GlobalStyles,
} from "@mui/material";
import { keyframes } from "@mui/system";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { baseUrl } from "../../../environment";
import { AuthContext } from "../../../context/AuthContext";

import PeopleIcon from "@mui/icons-material/People";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import WarningIcon from "@mui/icons-material/Warning";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import CakeIcon from "@mui/icons-material/Cake";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import EventIcon from "@mui/icons-material/Event";
import AssignmentIcon from "@mui/icons-material/Assignment";
import MaleIcon from "@mui/icons-material/Male";
import FemaleIcon from "@mui/icons-material/Female";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import RefreshIcon from "@mui/icons-material/Refresh";
import ReceiptIcon from "@mui/icons-material/Receipt";
import ScheduleIcon from "@mui/icons-material/Schedule";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import CampaignIcon from "@mui/icons-material/Campaign";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

/* ================= Design tokens ================= */
const R = "3px"; // poore page ka radius (bahut kam rounded)
const LINE = "#e3e8f2";
const TEXT = "#1e293b";
const SOFT = "#475569";
const MUTED = "#64748b";
const FAINT = "#94a3b8";
const EASE = "cubic-bezier(.22,1,.36,1)";
const FONT = "'Plus Jakarta Sans','Inter',system-ui,sans-serif";

// Ek hi jagah par saare colors - baar baar hex likhne ki zaroorat nahi
const C = {
  indigo: "#6366f1", pink: "#ec4899", orange: "#f97316", amber: "#f59e0b",
  green: "#10b981", blue: "#3b82f6", violet: "#8b5cf6", red: "#ef4444",
  rose: "#f43f5e", cyan: "#06b6d4", slate: "#64748b",
};

const fadeUp = keyframes`from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}`;
const growUp = keyframes`from{transform:scaleY(0)}to{transform:scaleY(1)}`;
const flow = keyframes`0%{background-position:0% 50%}100%{background-position:100% 50%}`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };

// "backwards" fill-mode taaki hover transform entrance ke baad bhi chale
const reveal = (i = 0) => ({
  animation: `${fadeUp} .35s ${EASE} ${Math.min(i * 35, 350)}ms backwards`,
  ...NO_MOTION,
});

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const squareAvatar = (size) => ({ width: size, height: size, borderRadius: R });
const pct = (n, total) => (total ? Math.min(((n || 0) / total) * 100, 100) : 0);

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` };
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

const formatCurrency = (amount) => {
  if (amount >= 100000) return `${(amount / 100000).toFixed(2)} L`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)} K`;
  return Math.round(amount || 0).toString();
};

const formatDate = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "short", year: "numeric", month: "short", day: "numeric" });

const formatTime = (d) =>
  d ? d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "";

/* ================= Count-up ================= */
function useCountUp(target, duration = 800) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const end = Number(target) || 0;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setV(end); return undefined; }
    const start = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min((t - start) / duration, 1);
      setV(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

function Count({ value, suffix = "", format }) {
  const v = useCountUp(value);
  const dec = Number.isInteger(Number(value)) ? 0 : 1;
  return <>{format ? format(v) : v.toFixed(dec)}{suffix}</>;
}

/* ================= Page shell (background + font + global css) ================= */
function Shell({ children }) {
  return (
    <Box sx={{
      position: "relative", overflow: "hidden", minHeight: "100vh", p: { xs: 1.5, md: 2.2 },
      background: `radial-gradient(800px 380px at 0% 0%, ${tint(C.indigo, 0.12)}, transparent 60%),
        radial-gradient(700px 380px at 100% 0%, ${tint(C.pink, 0.10)}, transparent 60%),
        radial-gradient(700px 420px at 50% 100%, ${tint(C.green, 0.09)}, transparent 60%), #f4f6fb`,
    }}>
      <GlobalStyles styles={{
        "@import": "url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap')",
        html: { scrollBehavior: "smooth" },
        "@media (prefers-reduced-motion: reduce)": { "*": { animation: "none !important", transition: "none !important" } },
      }} />
      <Box sx={{ position: "relative", fontSize: 12, fontFamily: FONT, "& *": { fontFamily: "inherit !important" } }}>
        {children}
      </Box>
    </Box>
  );
}

/* ================= Page header ================= */
function Hero({ title, subtitle, loading, children, meta }) {
  return (
    <Box sx={{
      mb: 1.8, borderRadius: R, color: "#fff", overflow: "hidden", position: "relative",
      background: `linear-gradient(120deg,${C.indigo},${C.pink},${C.orange},${C.indigo})`, backgroundSize: "300% 300%",
      animation: `${fadeUp} .35s ${EASE} backwards, ${flow} 18s linear infinite alternate`, ...NO_MOTION,
    }}>
      <Box sx={{ position: "absolute", top: -34, right: 160, width: 90, height: 90, bgcolor: "rgba(255,255,255,.12)", transform: "rotate(30deg)", borderRadius: "4px" }} />
      <Box sx={{ position: "absolute", bottom: -40, right: -14, width: 100, height: 100, bgcolor: "rgba(255,255,255,.10)", transform: "rotate(30deg)", borderRadius: "4px" }} />
      <Box sx={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "space-between", alignItems: "center", p: 1.8 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.3, minWidth: 0 }}>
          <Avatar variant="rounded" sx={{ ...squareAvatar(42), bgcolor: "rgba(255,255,255,.25)", border: "1px solid rgba(255,255,255,.6)" }}>
            <PeopleIcon sx={{ fontSize: 22 }} />
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>{title}</Typography>
            <Typography sx={{ fontSize: 11.5, opacity: 0.92 }}>{subtitle}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          {meta}
          {children}
        </Box>
      </Box>
      {loading && <LinearProgress sx={{ height: 2, bgcolor: "rgba(255,255,255,.25)", "& .MuiLinearProgress-bar": { bgcolor: "#fff" } }} />}
    </Box>
  );
}

const Chip = ({ icon: Icon, children }) => (
  <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.6, px: 1, py: 0.5, borderRadius: R, bgcolor: "rgba(255,255,255,.22)", fontSize: 11.5, fontWeight: 600 }}>
    <Icon sx={{ fontSize: 15 }} /> {children}
  </Box>
);

function GhostButton({ onClick, disabled, children, startIcon }) {
  return (
    <Button size="small" onClick={onClick} disabled={disabled} startIcon={startIcon}
      sx={{ color: "#fff", textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R,
        bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.4)", transition: `background .2s ${EASE}`,
        "&:hover": { bgcolor: "rgba(255,255,255,.3)" }, "&.Mui-disabled": { color: "rgba(255,255,255,.7)" } }}>
      {children}
    </Button>
  );
}

/* ================= Reusable cards ================= */
const clickable = (onClick) => onClick ? {
  role: "button", tabIndex: 0, onClick,
  onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } },
} : {};

const focusRing = (color) => ({ outline: "none", "&:focus-visible": { boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${color}` } });

function StatCard({ icon: Icon, title, value, suffix, format, grad, onClick, delay }) {
  return (
    <Box
      {...clickable(onClick)}
      sx={{
        borderRadius: R, color: "#fff", position: "relative", overflow: "hidden", cursor: onClick ? "pointer" : "default", height: "100%",
        background: `linear-gradient(135deg, ${grad[0]}, ${grad[1]})`, p: 1.5,
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`, ...reveal(delay), ...focusRing(grad[0]),
        "&::after": { content: '""', position: "absolute", right: -16, top: -22, width: 70, height: 70, borderRadius: "4px",
          transform: "rotate(30deg)", background: "rgba(255,255,255,.16)", pointerEvents: "none" },
        "&:hover": { transform: onClick ? "translateY(-2px)" : "none", boxShadow: `0 8px 18px ${tint(grad[0], 0.4)}` },
        "&:active": { transform: onClick ? "translateY(0) scale(.98)" : "none" },
        "&:hover .arrow": { transform: "translateX(3px)" },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.1, position: "relative" }}>
        <Avatar variant="rounded" sx={{ ...squareAvatar(32), bgcolor: "rgba(255,255,255,.25)", color: "#fff" }}><Icon sx={{ fontSize: 18 }} /></Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography noWrap sx={{ fontSize: 11, opacity: 0.95, fontWeight: 600 }}>{title}</Typography>
          <Typography sx={{ fontSize: 19, fontWeight: 800, lineHeight: 1.15 }}>
            <Count value={value} suffix={suffix} format={format} />
          </Typography>
        </Box>
        {onClick && <ArrowForwardIcon className="arrow" sx={{ fontSize: 14, opacity: 0.9, transition: "transform .2s" }} />}
      </Box>
    </Box>
  );
}

function Panel({ icon: Icon, color, title, action, onAction, right, delay = 0, children, sx }) {
  return (
    <Box sx={{ bgcolor: "#fff", border: `1px solid ${LINE}`, borderTop: `3px solid ${color}`, borderRadius: R, height: "100%", p: 1.6,
      transition: `box-shadow .2s ${EASE}`, "&:hover": { boxShadow: `0 6px 16px ${tint(color, 0.12)}` }, ...reveal(delay), ...sx }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.3, gap: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, minWidth: 0 }}>
          <Avatar variant="rounded" sx={{ ...squareAvatar(24), bgcolor: tint(color, 0.14), color }}><Icon sx={{ fontSize: 15 }} /></Avatar>
          <Typography noWrap sx={{ fontSize: 12.5, fontWeight: 800, color: TEXT }}>{title}</Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
          {right}
          {action && (
            <Box {...clickable(onAction)}
              sx={{ display: "inline-flex", alignItems: "center", gap: 0.3, fontSize: 11, fontWeight: 700, color, cursor: "pointer",
                px: 0.8, py: 0.2, borderRadius: "2px", transition: "background .2s", ...focusRing(color),
                "&:hover": { bgcolor: tint(color, 0.12) } }}>
              {action} <ArrowForwardIcon sx={{ fontSize: 12 }} />
            </Box>
          )}
        </Box>
      </Box>
      {children}
    </Box>
  );
}

const MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const formatBadgeDate = (value) => {
  if (!value) return { day: "--", month: "" };
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return {
      day: String(Number(match[3])),
      month: MONTHS_SHORT[Number(match[2]) - 1] || "",
    };
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { day: "--", month: "" };
  return { day: String(d.getDate()), month: MONTHS_SHORT[d.getMonth()] || "" };
};

const formatDisplayTime = (timeStr) => {
  if (!timeStr) return "";
  const [h, m] = String(timeStr).split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return String(timeStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const hr = ((h + 11) % 12) + 1;
  return `${hr}:${String(m).padStart(2, "0")} ${suffix}`;
};

function UpcomingListPanel({ icon, color, badgeColor, title, emptyText, items = [], onViewAll, delay = 9 }) {
  const visibleItems = items.slice(0, 10);
  const badgeTint = badgeColor || color;
  const EmptyIcon = icon;

  return (
    <Panel
      icon={icon}
      color={color}
      title={title}
      action="View all"
      onAction={onViewAll}
      delay={delay}
      right={visibleItems.length > 0 && (
        <Box sx={{ fontSize: 10.5, fontWeight: 700, color, bgcolor: tint(color, 0.14), px: 0.75, py: 0.15, borderRadius: "2px" }}>
          {visibleItems.length}
        </Box>
      )}
    >
      {visibleItems.length > 0 ? (
        <Box sx={{
          display: "flex", flexDirection: "column", gap: 0.9,
          maxHeight: 205, overflowY: "auto", pr: 0.4,
          "&::-webkit-scrollbar": { width: 4 },
          "&::-webkit-scrollbar-thumb": { bgcolor: "#cbd5e1", borderRadius: 2 },
        }}>
          {visibleItems.map((item, idx) => {
            const { day, month } = formatBadgeDate(item.date);
            return (
              <Box
                key={item.key || `${idx}-${item.title || ""}-${item.date || idx}`}
                {...clickable(onViewAll)}
                sx={{
                  display: "flex", alignItems: "center", gap: 1.1, p: 0.9,
                  borderRadius: R, border: `1px solid ${LINE}`, bgcolor: "#f8fafc",
                  cursor: "pointer", transition: `background .18s ${EASE}, border-color .18s ${EASE}`,
                  ...focusRing(color),
                  "&:hover": { bgcolor: "#fff", borderColor: tint(color, 0.55) },
                }}
              >
                <Box sx={{
                  minWidth: 48, height: 42, px: 0.6, borderRadius: R,
                  bgcolor: item.highlight ? tint(color, 0.12) : "#fff",
                  border: `1px solid ${item.highlight ? tint(color, 0.35) : LINE}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  gap: 0.25, flexShrink: 0,
                }}>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: item.highlight ? color : TEXT, lineHeight: 1 }}>{day}</Typography>
                  <Typography sx={{ fontSize: 9, fontWeight: 700, color: item.highlight ? color : MUTED, lineHeight: 1 }}>{month}</Typography>
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography noWrap title={item.title} sx={{ fontSize: 11.5, fontWeight: 700, color: TEXT, lineHeight: 1.25 }}>
                    {String(item.title || "").toUpperCase()}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.7, mt: 0.45, flexWrap: "wrap" }}>
                    {item.tag && (
                      <Box sx={{
                        display: "inline-flex", alignItems: "center",
                        fontSize: 9.5, fontWeight: 700, color: badgeTint,
                        bgcolor: tint(badgeTint, 0.1), px: 0.75, py: 0.15,
                        borderRadius: "2px", lineHeight: 1.3, textTransform: "uppercase",
                      }}>
                        {item.tag}
                      </Box>
                    )}
                    {item.highlight && (
                      <Box sx={{
                        display: "inline-flex", alignItems: "center",
                        fontSize: 9.5, fontWeight: 700, color: C.green,
                        bgcolor: tint(C.green, 0.12), px: 0.7, py: 0.15,
                        borderRadius: "2px", lineHeight: 1.3, textTransform: "uppercase",
                      }}>
                        Today
                      </Box>
                    )}
                    {item.meta && (
                      <Typography noWrap sx={{ fontSize: 9.5, color: MUTED, fontWeight: 600 }}>
                        {item.meta}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      ) : (
        <Box sx={{ py: 4.2, textAlign: "center", color: FAINT }}>
          <EmptyIcon sx={{ fontSize: 28, mb: 0.5, opacity: 0.45 }} />
          <Typography sx={{ fontSize: 11.5 }}>{emptyText}</Typography>
        </Box>
      )}
    </Panel>
  );
}

function InfoCard({ icon: Icon, color, title, value, subtitle, delay, onClick }) {
  return (
    <Box {...clickable(onClick)} sx={{ height: "100%", cursor: onClick ? "pointer" : "default", p: 1.5,
      border: `1px solid ${LINE}`, borderLeft: `3px solid ${color}`, borderRadius: R, ...reveal(delay), ...focusRing(color),
      background: `linear-gradient(160deg, #fff 55%, ${tint(color, 0.09)})`,
      transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
      "&:hover": { transform: "translateY(-2px)", boxShadow: `0 6px 14px ${tint(color, 0.18)}` } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, mb: 1.1 }}>
        <Avatar variant="rounded" sx={{ ...squareAvatar(26), bgcolor: tint(color, 0.15), color }}><Icon sx={{ fontSize: 16 }} /></Avatar>
        <Typography sx={{ fontSize: 12, fontWeight: 800, color: TEXT }}>{title}</Typography>
      </Box>
      <Typography sx={{ fontSize: 22, fontWeight: 800, color, lineHeight: 1.1 }}><Count value={value} /></Typography>
      <Typography noWrap sx={{ fontSize: 10.5, color: FAINT, mt: 0.3 }}>{subtitle}</Typography>
    </Box>
  );
}

function SummaryItem({ icon: Icon, label, value, format, color }) {
  return (
    <Box sx={{ borderRadius: R, p: 1.3, textAlign: "center", borderBottom: `2px solid ${color}`,
      background: `linear-gradient(160deg, ${tint(color, 0.14)}, ${tint(color, 0.04)})`,
      transition: `transform .2s ${EASE}`, "&:hover": { transform: "translateY(-2px)" } }}>
      <Avatar variant="rounded" sx={{ ...squareAvatar(30), bgcolor: "#fff", color, mx: "auto", mb: 0.7, boxShadow: `0 3px 8px ${tint(color, 0.25)}` }}>
        <Icon sx={{ fontSize: 17 }} />
      </Avatar>
      <Typography sx={{ fontSize: 17, fontWeight: 800, color: TEXT, lineHeight: 1.2 }}><Count value={value} format={format} /></Typography>
      <Typography sx={{ fontSize: 10.5, color: MUTED }}>{label}</Typography>
    </Box>
  );
}

function MetricCard({ icon: Icon, color, title, value, suffix, subtitle, delay, onClick }) {
  return (
    <Box {...clickable(onClick)}
      sx={{ bgcolor: "#fff", border: `1px solid ${LINE}`, borderBottom: `2px solid ${color}`, borderRadius: R, p: 1.4, height: "100%",
        cursor: onClick ? "pointer" : "default", ...reveal(delay), ...focusRing(color),
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        "&:hover": { transform: onClick ? "translateY(-2px)" : "none", boxShadow: `0 6px 14px ${tint(color, 0.2)}` } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
        <Avatar variant="rounded" sx={{ ...squareAvatar(38), color: "#fff", background: `linear-gradient(135deg, ${color}, ${tint(color, 0.65)})` }}>
          <Icon sx={{ fontSize: 20 }} />
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 11, fontWeight: 600, color: MUTED }}>{title}</Typography>
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: TEXT, lineHeight: 1.2 }}><Count value={value} suffix={suffix} /></Typography>
          <Typography noWrap sx={{ fontSize: 10, color, fontWeight: 600 }}>{subtitle}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

// Quick action tile - ek click mein sabse zyada use hone wale kaam
function QuickAction({ icon: Icon, label, color, onClick, delay }) {
  return (
    <Box {...clickable(onClick)}
      sx={{ display: "flex", alignItems: "center", gap: 1, p: 1, bgcolor: "#fff", border: `1px solid ${LINE}`, borderRadius: R,
        cursor: "pointer", height: "100%", ...reveal(delay), ...focusRing(color),
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}, border-color .2s`,
        "&:hover": { transform: "translateY(-2px)", borderColor: color, boxShadow: `0 6px 14px ${tint(color, 0.2)}` },
        "&:active": { transform: "scale(.98)" },
        "&:hover .qa-icon": { bgcolor: color, color: "#fff" } }}>
      <Avatar className="qa-icon" variant="rounded" sx={{ ...squareAvatar(28), bgcolor: tint(color, 0.14), color, transition: "all .2s" }}>
        <Icon sx={{ fontSize: 16 }} />
      </Avatar>
      <Typography noWrap sx={{ fontSize: 11.5, fontWeight: 700, color: TEXT }}>{label}</Typography>
    </Box>
  );
}

function AnimatedBar({ value, color, track, height = 20 }) {
  const v = useCountUp(value, 900);
  return (
    <LinearProgress variant="determinate" value={Math.min(v, 100)} sx={{
      height, borderRadius: "2px", bgcolor: track,
      "& .MuiLinearProgress-bar": { background: color, borderRadius: "2px", transition: "none" },
    }} />
  );
}

function GenderRow({ icon: Icon, color, label, count, value, last }) {
  return (
    <Box sx={{ mb: last ? 0 : 1.6 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Icon sx={{ color, fontSize: 17 }} />
          <Typography sx={{ fontSize: 11, color: SOFT }}>{count} {label}</Typography>
        </Box>
        <Typography sx={{ fontSize: 11.5, fontWeight: 800, color }}><Count value={value} suffix="%" format={(n) => n.toFixed(0)} /></Typography>
      </Box>
      <AnimatedBar value={value} color={`linear-gradient(90deg, ${color}, ${tint(color, 0.6)})`} track={tint(color, 0.14)} height={8} />
    </Box>
  );
}

function StaffRing({ value }) {
  const v = useCountUp(value, 900);
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 0.3 }}>
      <Box sx={{ position: "relative", display: "inline-flex" }}>
        <CircularProgress variant="determinate" value={100} size={76} thickness={5} sx={{ color: "#d1fae5", position: "absolute" }} />
        <CircularProgress variant="determinate" value={v} size={76} thickness={5} sx={{ color: C.green, "& .MuiCircularProgress-circle": { strokeLinecap: "butt" } }} />
        <Box sx={{ inset: 0, position: "absolute", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Typography sx={{ fontSize: 14, fontWeight: 800, color: C.green }}>{v.toFixed(0)}%</Typography>
        </Box>
      </Box>
      <Typography sx={{ fontSize: 11, fontWeight: 600, color: SOFT, mt: 0.6 }}>Present</Typography>
    </Box>
  );
}

function MiniTile({ label, value, color, big }) {
  return (
    <Box sx={{ textAlign: "center", borderRadius: R, py: big ? 1.2 : 0.8, borderBottom: `2px solid ${color}`,
      background: `linear-gradient(160deg, ${tint(color, 0.14)}, ${tint(color, 0.04)})`,
      transition: `transform .2s ${EASE}`, "&:hover": { transform: "translateY(-2px)" } }}>
      <Typography sx={{ fontSize: big ? 18 : 15, fontWeight: 800, color, lineHeight: 1.2 }}><Count value={value} /></Typography>
      <Typography sx={{ fontSize: 10, color: MUTED }}>{label}</Typography>
    </Box>
  );
}

function Legend({ items }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", gap: 1.2, mt: 1.5, flexWrap: "wrap" }}>
      {items.map(([l, v, c]) => (
        <Box key={l} sx={{ display: "flex", alignItems: "center", gap: 0.7, px: 1, py: 0.3, borderRadius: "2px", bgcolor: tint(c, 0.1) }}>
          <Box sx={{ width: 8, height: 8, borderRadius: "1px", bgcolor: c }} />
          <Typography sx={{ fontSize: 11, color: SOFT }}>{l}: <b style={{ color: c }}>{v}</b></Typography>
        </Box>
      ))}
    </Box>
  );
}

/* ================= Weekly attendance chart ================= */
const BAR_COLORS = [C.indigo, C.pink, C.amber, C.green, C.blue, C.violet, C.rose];
const CHART_H = 150;

function WeeklyChart({ week }) {
  return (
    <Box sx={{ pt: 2 }}>
      <Box sx={{ position: "relative", height: CHART_H, ml: 3.4 }}>
        {[0, 25, 50, 75, 100].map((n) => (
          <Box key={n} sx={{ position: "absolute", left: 0, right: 0, bottom: `${n}%`, borderTop: `1px dashed ${LINE}` }}>
            <Typography sx={{ position: "absolute", left: -28, top: -7, width: 22, textAlign: "right", fontSize: 9, color: FAINT }}>{n}</Typography>
          </Box>
        ))}
        <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: 1.2, px: 0.5 }}>
          {week.map((d, i) => {
            const c = BAR_COLORS[i % BAR_COLORS.length];
            const p = Math.min(Math.max(Number(d.percentage) || 0, 0), 100);
            return (
              <Box key={d.day} title={`${d.day}: ${p}% attendance · ${d.present || 0} present · ${d.absent || 0} absent`} sx={{ flex: 1, height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                <Box sx={{ position: "relative", width: "100%", maxWidth: 34, height: `${Math.max(p, 3)}%`,
                  borderRadius: "2px 2px 0 0", background: `linear-gradient(180deg,${c},${tint(c, 0.5)})`,
                  transformOrigin: "bottom", animation: `${growUp} .6s ${EASE} ${200 + i * 50}ms backwards`,
                  transition: "filter .2s", "&:hover": { filter: "brightness(1.12)" }, ...NO_MOTION }}>
                  <Typography sx={{ position: "absolute", top: -15, left: 0, right: 0, textAlign: "center", fontSize: 10, fontWeight: 800, color: c }}>{p}%</Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
      <Box sx={{ display: "flex", gap: 1.2, ml: 3.4, px: 0.5, mt: 0.6 }}>
        {week.map((d) => (
          <Typography key={d.day} sx={{ flex: 1, textAlign: "center", fontSize: 8.5, color: SOFT, whiteSpace: "nowrap" }}>
            P {d.present || 0} · A {d.absent || 0}
          </Typography>
        ))}
      </Box>
      <Box sx={{ display: "flex", gap: 1.2, ml: 3.4, px: 0.5, mt: 0.6 }}>
        {week.map((d) => (
          <Typography key={d.day} sx={{ flex: 1, textAlign: "center", fontSize: 10.5, color: MUTED }}>{d.day}</Typography>
        ))}
      </Box>
    </Box>
  );
}

/* ================= Loading skeleton ================= */
function DashboardSkeleton() {
  const sk = (h, extra = {}) => <Skeleton variant="rectangular" animation="wave" height={h} sx={{ borderRadius: R, ...extra }} />;
  return (
    <Shell>
      {sk(70, { mb: 1.8 })}
      <Grid container spacing={1.2} sx={{ mb: 1.8 }}>
        {[0, 1, 2, 3, 4].map((i) => <Grid item xs={6} sm={4} md={2.4} key={i}>{sk(58)}</Grid>)}
      </Grid>
      <Grid container spacing={1.5}>
        <Grid item xs={12} md={7}>{sk(300)}</Grid>
        <Grid item xs={12} md={5}>{sk(300)}</Grid>
        {[0, 1, 2, 3].map((i) => <Grid item xs={12} sm={6} md={3} key={i}>{sk(90)}</Grid>)}
      </Grid>
    </Shell>
  );
}

function ErrorState({ message, hint, onRetry }) {
  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1.2 }}>
      <Alert severity="error" sx={{ borderRadius: R, fontSize: 12 }}>{message}</Alert>
      {hint && <Typography sx={{ fontSize: 11.5, color: MUTED }}>{hint}</Typography>}
      <Button size="small" variant="contained" startIcon={<RefreshIcon sx={{ fontSize: "15px !important" }} />} onClick={onRetry}
        sx={{ textTransform: "none", fontSize: 12, fontWeight: 700, borderRadius: R, boxShadow: "none", bgcolor: C.indigo, "&:hover": { bgcolor: "#4f46e5", boxShadow: "none" } }}>
        Retry
      </Button>
    </Box>
  );
}

/* ================= Entry ================= */
export default function SchoolDashboard() {
  const { user } = useContext(AuthContext);
  return String(user?.role || "").toUpperCase() === "STUDENT" ? <StudentPortalDashboard /> : <StaffSchoolDashboard />;
}

/* ================= Student ================= */
function StudentPortalDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${baseUrl}/student/dashboard`, { headers: getAuthHeader() });
      setData(response.data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  if (loading && !data) return <DashboardSkeleton />;
  if (error && !data) return <ErrorState message={error} hint="Check your internet or login and try again." onRetry={loadDashboard} />;

  const attendance = data?.attendance || {};
  const performance = data?.performance || {};
  const student = data?.student || {};
  const studentName = student.name || [student.first_name, student.last_name].filter(Boolean).join(" ") || "Student";
  const className = student.student_class?.class_text || "Class not assigned";

  const stats = [
    { icon: CheckCircleIcon, title: "Attendance", value: Number(attendance.attendancePercentage) || 0, suffix: "%", grad: [C.green, "#34d399"] },
    { icon: EventIcon, title: "Present days", value: Number(attendance.presentCount) || 0, grad: [C.blue, "#60a5fa"] },
    { icon: TrendingUpIcon, title: "Performance", value: Number(performance.overallPercentage) || 0, suffix: "%", grad: [C.violet, "#a78bfa"] },
    { icon: AssignmentIcon, title: "Assessments", value: performance.exams?.length || 0, grad: [C.amber, "#fcd34d"] },
  ];

  return (
    <Shell>
      <Hero
        title={`${greeting()}, ${studentName}`}
        subtitle={className}
        loading={loading}
        meta={<Chip icon={EventIcon}>{formatDate()}</Chip>}
      >
        <GhostButton onClick={loadDashboard} disabled={loading} startIcon={<RefreshIcon sx={{ fontSize: "15px !important" }} />}>
          {loading ? "Refreshing..." : "Refresh"}
        </GhostButton>
      </Hero>

      {error && <Alert severity="error" sx={{ mb: 1.5, borderRadius: R, fontSize: 12 }}>{error}</Alert>}

      <Grid container spacing={1.2} sx={{ mb: 1.8 }}>
        {stats.map((s, i) => (
          <Grid item xs={6} md={3} key={s.title}><StatCard {...s} delay={i + 1} /></Grid>
        ))}
      </Grid>

      <Grid container spacing={1.5}>
        <Grid item xs={12} md={5}>
          <Panel icon={ArrowForwardIcon} color={C.indigo} title="Quick links" delay={5}>
            <Grid container spacing={1}>
              <Grid item xs={12}><QuickAction icon={HomeWorkIcon} label="My homework" color={C.indigo} onClick={() => navigate("/school/communicate/homework")} /></Grid>
              <Grid item xs={12}><QuickAction icon={EventBusyIcon} label="Apply for leave" color={C.pink} onClick={() => navigate("/school/leave/apply")} /></Grid>
              <Grid item xs={12}><QuickAction icon={ScheduleIcon} label="Active timetable" color={C.green} onClick={() => navigate("/school/timetable/view-active-timetable")} /></Grid>
            </Grid>
          </Panel>
        </Grid>
        <Grid item xs={12} md={7}>
          <Panel icon={CampaignIcon} color={C.amber} title="Student notices" delay={6}>
            {data?.notices?.length ? data.notices.map((notice, i) => (
              <Box key={notice._id} sx={{ display: "flex", gap: 1, py: 1, borderTop: i ? `1px solid ${LINE}` : "none" }}>
                <Box sx={{ width: 3, borderRadius: "1px", bgcolor: BAR_COLORS[i % BAR_COLORS.length], flexShrink: 0 }} />
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{notice.title}</Typography>
                  <Typography sx={{ fontSize: 11, color: MUTED }}>{notice.message}</Typography>
                </Box>
              </Box>
            )) : (
              <Box sx={{ py: 3, textAlign: "center", color: FAINT }}>
                <CampaignIcon sx={{ fontSize: 28, opacity: 0.5 }} />
                <Typography sx={{ fontSize: 11.5 }}>No notices right now</Typography>
              </Box>
            )}
          </Panel>
        </Grid>
      </Grid>
    </Shell>
  );
}

/* ================= Staff / Admin ================= */
function StaffSchoolDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post(`${baseUrl}/dashboard/refresh`, {}, { headers: getAuthHeader() });
      if (response.data.success) {
        setDashboardData(response.data.data);
        setUpdatedAt(new Date());
      } else {
        throw new Error(response.data.message || "Failed to load dashboard data");
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboardData(); }, [fetchDashboardData]);

  const schoolName = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user"))?.school_name; } catch { return null; }
  }, []) || "School Dashboard";

  // pehli baar load ho to hi skeleton; refresh par purana data dikhta rahe
  if (loading && !dashboardData) return <DashboardSkeleton />;
  if (error && !dashboardData) {
    return <ErrorState message={error} hint="Internet ya login check karke dobara try karein." onRetry={fetchDashboardData} />;
  }

  const data = dashboardData || {};
  const total = data.totalStudents || 0;

  const stats = [
    { icon: PeopleIcon, title: "Total students", value: total, grad: ["#ff6b6b", "#ff9a56"], to: "/school/students/admission" },
    { icon: CheckCircleIcon, title: "Present today", value: data.todayPresent || 0, grad: [C.green, "#34d399"], to: "/school/attendance" },
    { icon: CurrencyRupeeIcon, title: "Today's collection", value: data.todayCollection || 0, format: formatCurrency, grad: [C.amber, "#fcd34d"], to: "/school/fees/collect" },
    { icon: WarningIcon, title: "Absent today", value: data.absentToday || 0, grad: [C.rose, "#fb7185"], to: "/school/attendance" },
    { icon: CurrencyRupeeIcon, title: "Fee due students", value: data.feeDueStudents || 0, grad: [C.violet, "#a78bfa"], to: "/school/fees/search-due" },
  ];

  const quick = [
    { icon: ReceiptIcon, label: "Collect fee", color: C.green, to: "/school/fees/collect" },
    { icon: CheckCircleIcon, label: "Attendance", color: C.blue, to: "/school/attendance" },
    { icon: PersonAddIcon, label: "New admission", color: C.pink, to: "/school/students/admission" },
    { icon: WarningIcon, label: "Fee dues", color: C.violet, to: "/school/fees/search-due" },
    { icon: MenuBookIcon, label: "Library", color: C.amber, to: "/school/library/book-list" },
    { icon: DirectionsBusIcon, label: "Transport", color: C.cyan, to: "/school/transport/routes" },
  ];

  const weeklyAttendance = Array.isArray(data.weeklyAttendance) ? data.weeklyAttendance : [];
  const week = weeklyAttendance.some((day) => Number(day.total) > 0) ? weeklyAttendance : null;
  const recordedDays = week?.filter((day) => Number(day.total) > 0) || [];
  const weeklyTotal = recordedDays.reduce((sum, day) => sum + (Number(day.total) || 0), 0);
  const weekAvg = weeklyTotal
    ? (recordedDays.reduce((sum, day) => sum + (Number(day.present) || 0), 0) / weeklyTotal) * 100
    : 0;

  // Optional backend fields - na aaye to 0 dikhega
  const complaintsTotal = data.complaints || 0;
  const complaintStats = data.complaintStats || {};

  return (
    <Shell>
      <Hero
        title={`${greeting()} · ${schoolName}`}
        subtitle="Aaj aapke school mein kya chal raha hai, ek nazar mein"
        loading={loading}
        meta={
          <>
            <Chip icon={EventIcon}>{formatDate()}</Chip>
            {updatedAt && <Chip icon={ScheduleIcon}>Updated {formatTime(updatedAt)}</Chip>}
          </>
        }
      >
        <GhostButton onClick={fetchDashboardData} disabled={loading} startIcon={<RefreshIcon sx={{ fontSize: "15px !important" }} />}>
          {loading ? "Refreshing..." : "Refresh"}
        </GhostButton>
      </Hero>

      {error && <Alert severity="warning" sx={{ mb: 1.5, borderRadius: R, fontSize: 12 }}>{error}. Showing last loaded data.</Alert>}

      {/* Quick actions */}
      <Grid container spacing={1} sx={{ mb: 1.5 }}>
        {quick.map((q, i) => (
          <Grid item xs={6} sm={4} md={2} key={q.label}>
            <QuickAction {...q} delay={i} onClick={() => navigate(q.to)} />
          </Grid>
        ))}
      </Grid>

      {/* Main stats */}
      <Grid container spacing={1.2} sx={{ mb: 1.8 }}>
        {stats.map((s, i) => (
          <Grid item xs={6} sm={4} md={2.4} key={s.title}>
            <StatCard {...s} delay={i + 1} onClick={() => navigate(s.to)} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={1.5}>
        {/* Left column */}
        <Grid item xs={12} md={7}>
          <Panel icon={AssignmentIcon} color={C.indigo} title="Weekly attendance" action="View all" delay={6}
            onAction={() => navigate("/school/attendance")}
            right={week && (
              <Box sx={{ fontSize: 10.5, fontWeight: 700, color: C.green, bgcolor: tint(C.green, 0.12), px: 0.8, py: 0.2, borderRadius: "2px" }}>
                Avg {weekAvg.toFixed(0)}%
              </Box>
            )}>
            {week ? (
              <WeeklyChart week={week} />
            ) : (
              <Box sx={{ py: 5, textAlign: "center", color: FAINT }}>
                <EventIcon sx={{ fontSize: 30, mb: 0.5, opacity: 0.5 }} />
                <Typography sx={{ fontSize: 11.5 }}>Weekly attendance ka data abhi available nahi hai</Typography>
              </Box>
            )}
            <Legend items={[
              ["Present today", data.todayPresent || 0, C.green],
              ["Absent today", data.absentToday || 0, C.red],
            ]} />
          </Panel>
        </Grid>

        {/* Right column */}
        <Grid item xs={12} md={5}>
          <Panel icon={CheckCircleIcon} color={C.amber} title="Today's summary" delay={6}>
            <Grid container spacing={1.2}>
              {[
                { icon: CurrencyRupeeIcon, label: "Fee collected", value: data.todayCollection || 0, format: formatCurrency, color: C.green },
                { icon: PersonAddIcon, label: "New admissions", value: data.newAdmissions || 0, color: C.blue },
                { icon: ReportProblemIcon, label: "Complaints", value: complaintsTotal, color: C.amber },
                { icon: CakeIcon, label: "Birthdays", value: data.birthdays || 0, color: C.pink },
              ].map((s) => (
                <Grid item xs={6} key={s.label}><SummaryItem {...s} /></Grid>
              ))}
            </Grid>
          </Panel>
        </Grid>

        {/* Upcoming events, birthdays, exams */}
        <Grid item xs={12} md={4}>
          <UpcomingListPanel
            icon={EventIcon}
            color={C.green}
            badgeColor={C.indigo}
            title="Upcoming events"
            emptyText="No upcoming events"
            onViewAll={() => navigate("/school/communicate/events")}
            delay={7}
            items={(Array.isArray(data.upcomingEventsList) ? data.upcomingEventsList : []).map((ev, idx) => ({
              key: `${ev.eventId || idx}-${ev.date || idx}`,
              title: ev.title || "Event",
              date: ev.date,
              tag: ev.type || "Event",
              meta: [
                ev.startTime ? [formatDisplayTime(ev.startTime), formatDisplayTime(ev.endTime)].filter(Boolean).join(" - ") : "",
                ev.location || "",
              ].filter(Boolean).join(" · "),
            }))}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <UpcomingListPanel
            icon={CakeIcon}
            color={C.pink}
            badgeColor={C.pink}
            title="Upcoming birthdays"
            emptyText="No upcoming birthdays"
            onViewAll={() => navigate("/school/communicate/birthday")}
            delay={8}
            items={(Array.isArray(data.upcomingBirthdaysList || data.todayBirthdays) ? (data.upcomingBirthdaysList || data.todayBirthdays) : []).map((b, idx) => ({
              key: `${b.studentId || idx}-${b.date || idx}`,
              title: b.name || "Student",
              date: b.date,
              tag: [b.class, b.section].filter(Boolean).join(" - "),
              highlight: Boolean(b.isToday),
            }))}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <UpcomingListPanel
            icon={AssignmentIcon}
            color={C.amber}
            badgeColor={C.rose}
            title="Upcoming exams"
            emptyText="No upcoming exams"
            onViewAll={() => navigate("/school/exam/schedule")}
            delay={9}
            items={(Array.isArray(data.upcomingExamsList) ? data.upcomingExamsList : []).map((exam, idx) => ({
              key: `${exam.scheduleId || idx}-${exam.subject || ""}-${exam.date || idx}`,
              title: [exam.examName, exam.subject].filter(Boolean).join(" - ") || "Scheduled exam",
              date: exam.date,
              tag: [exam.class, exam.section].filter(Boolean).join(" - "),
              meta: exam.startTime
                ? [formatDisplayTime(exam.startTime), formatDisplayTime(exam.endTime)].filter(Boolean).join(" - ")
                : "",
            }))}
          />
        </Grid>

        {/* Metric cards */}
        {[
          { icon: PeopleIcon, color: C.green, title: "Total staff", value: data.totalStaff || 0, subtitle: `${data.totalTeachers || 0} teachers`, to: "/school/hr/manage-staff" },
          { icon: MenuBookIcon, color: C.amber, title: "Library books", value: data.libraryBooks || 0, subtitle: `${data.issuedBooks ?? data.libraryIssued ?? 0} issued`, to: "/school/library/book-list" },
          { icon: DirectionsBusIcon, color: C.cyan, title: "Vehicles", value: data.vehicles?.students || 0, suffix: " students", subtitle: `${data.vehicles?.routes || 0} routes`, to: "/school/transport/routes" },
          { icon: EventIcon, color: C.violet, title: "Upcoming holidays", value: data.upcomingHolidays || 0, subtitle: "This quarter", to: "/school/communicate/holidays" },
        ].map((m, i) => (
          <Grid item xs={12} sm={6} md={3} key={m.title}>
            <MetricCard {...m} delay={10 + i} onClick={m.to ? () => navigate(m.to) : undefined} />
          </Grid>
        ))}

        {/* Gender ratio */}
        <Grid item xs={12} sm={6} md={3}>
          <Panel icon={PeopleIcon} color={C.pink} title="Gender ratio" delay={14}>
            <GenderRow icon={MaleIcon} color={C.blue} label="Boys" count={data.genderRatio?.boys || 0} value={pct(data.genderRatio?.boys, total)} />
            <GenderRow icon={FemaleIcon} color={C.pink} label="Girls" count={data.genderRatio?.girls || 0} value={pct(data.genderRatio?.girls, total)} last />
          </Panel>
        </Grid>

        {/* Staff today */}
        <Grid item xs={12} sm={6} md={3}>
          <Panel icon={PeopleIcon} color={C.green} title="Staff today" delay={15}>
            <StaffRing value={pct(data.staffPresent, data.totalStaff)} />
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1.2, gap: 0.5 }}>
              {[["Present", data.staffPresent, C.green], ["Absent", data.staffAbsent, C.red], ["Leave", data.staffLeave, C.amber]].map(([l, v, c]) => (
                <Typography key={l} sx={{ fontSize: 10.5, color: c, fontWeight: 700, px: 0.7, py: 0.2, borderRadius: "2px", bgcolor: tint(c, 0.1) }}>
                  {l}: {v || 0}
                </Typography>
              ))}
            </Box>
          </Panel>
        </Grid>

        {/* Fee collection */}
        <Grid item xs={12} sm={6} md={3}>
          <Panel icon={CurrencyRupeeIcon} color={C.amber} title="Fee collection" action="Dues" onAction={() => navigate("/school/fees/search-due")} delay={16}>
            <AnimatedBar value={data.feeCollected || 0} color={`linear-gradient(90deg,${C.green},#34d399)`} track="#fee2e2" height={12} />
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1.1 }}>
              <Typography sx={{ fontSize: 11, color: C.green, fontWeight: 700 }}>{Number(data.feeCollected || 0).toFixed(2)}% collected</Typography>
              <Typography sx={{ fontSize: 11, color: C.red, fontWeight: 700 }}>{Number(data.feePending || 0).toFixed(2)}% pending</Typography>
            </Box>
            {Number(data.totalFeeAmount || 0) > 0 && (
              <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.6 }}>
                <Typography sx={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>
                  ₹ {formatCurrency(data.totalPaidAmount || 0)} collected
                </Typography>
                <Typography sx={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>
                  ₹ {formatCurrency(Math.max(0, (data.totalFeeAmount || 0) - (data.totalPaidAmount || 0)))} due
                </Typography>
              </Box>
            )}
          </Panel>
        </Grid>

        {/* Pending items */}
        <Grid item xs={12} sm={6} md={3}>
          <Panel icon={WarningIcon} color={C.rose} title="Pending items" delay={17}>
            <Box sx={{ display: "flex", justifyContent: "space-around", pt: 0.5 }}>
              {[
                ["Fee dues", data.pendingItems?.feeDues, C.violet],
                ["Complaints", data.pendingItems?.complaints, C.amber],
                ["Overdue docs", data.pendingItems?.overdueDocs, C.red],
              ].map(([l, v, c]) => (
                <Box key={l} sx={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 20, fontWeight: 800, color: c, lineHeight: 1.2 }}><Count value={v || 0} /></Typography>
                  <Typography sx={{ fontSize: 10, color: MUTED }}>{l}</Typography>
                </Box>
              ))}
            </Box>
          </Panel>
        </Grid>

        {/* Complaint overview */}
        <Grid item xs={12}>
          <Panel icon={ReportProblemIcon} color="#ff6b6b" title="Complaint overview" delay={18}>
            <Grid container spacing={1.2}>
              {[
                ["Total", complaintsTotal, C.blue],
                ["In progress", complaintStats.inProgress || 0, C.amber],
                ["Resolved", complaintStats.resolved || 0, C.green],
              ].map(([l, v, c]) => (
                <Grid item xs={4} key={l}><MiniTile label={l} value={v} color={c} big /></Grid>
              ))}
            </Grid>
            <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#334155", mt: 1.6, mb: 0.8 }}>Priority</Typography>
            <Grid container spacing={1.2}>
              {[
                ["Low", "low", C.slate],
                ["Medium", "medium", C.amber],
                ["High", "high", "#ff6b6b"],
                ["Critical", "critical", C.red],
              ].map(([l, k, c]) => (
                <Grid item xs={6} sm={3} key={l}><MiniTile label={l} value={complaintStats.priority?.[k] || 0} color={c} /></Grid>
              ))}
            </Grid>
          </Panel>
        </Grid>
      </Grid>
    </Shell>
  );
}