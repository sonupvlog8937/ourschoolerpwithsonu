import { useEffect, useState } from "react";
import {
  Box, Grid, Typography, Avatar, Button,
  CircularProgress, LinearProgress, GlobalStyles,
} from "@mui/material";
import { keyframes } from "@mui/system";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { baseUrl } from "../../../environment";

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

/* ---------- Design tokens ---------- */
const R = "3px"; // poore page ka radius (kam rounded)
const LINE = "#e3e8f2";
const TEXT = "#1e293b";
const MUTED = "#64748b";
const EASE = "cubic-bezier(.22,1,.36,1)";

const fadeUp = keyframes`from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}`;
const growUp = keyframes`from{transform:scaleY(0)}to{transform:scaleY(1)}`;
const flow = keyframes`0%{background-position:0% 50%}100%{background-position:100% 50%}`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };

// "backwards" fill-mode so hover transforms still work after entrance ends
const reveal = (i = 0) => ({
  animation: `${fadeUp} .4s ${EASE} ${Math.min(i * 40, 400)}ms backwards`,
  ...NO_MOTION,
});

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

// Avatar ko gol ki jagah chhote radius ka square banata hai
const squareAvatar = (size) => ({ width: size, height: size, borderRadius: R });

/* ---------- Count-up hook ---------- */
function useCountUp(target, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const end = Number(target) || 0;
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

const pct = (n, total) => (total ? Math.min(((n || 0) / total) * 100, 100) : 0);

/* ---------- Main ---------- */
export default function SchoolDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      const authHeader = token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`;
      const response = await axios.get(`${baseUrl}/dashboard/stats`, {
        headers: { Authorization: authHeader },
      });
      if (response.data.success) {
        setDashboardData(response.data.data);
      } else {
        throw new Error(response.data.message || "Failed to load dashboard data");
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    if (amount >= 100000) return `${(amount / 100000).toFixed(2)} L`;
    if (amount >= 1000) return `${(amount / 1000).toFixed(1)} K`;
    return Math.round(amount || 0).toString();
  };

  const formatDate = () =>
    new Date().toLocaleDateString("en-IN", { weekday: "short", year: "numeric", month: "short", day: "numeric" });

  // pehli baar load ho raha ho to hi full-page spinner; refresh par purana data dikhta rahe
  if (loading && !dashboardData) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
        <CircularProgress size={28} sx={{ color: "#ec4899" }} />
      </Box>
    );
  }
  if (error && !dashboardData) {
    return (
      <Box sx={{ p: 3, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1.2 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#dc2626" }}>{error}</Typography>
        <Typography sx={{ fontSize: 11.5, color: MUTED }}>Internet ya login check karke dobara try karein.</Typography>
        <Button
          size="small"
          variant="contained"
          startIcon={<RefreshIcon sx={{ fontSize: "15px !important" }} />}
          onClick={fetchDashboardData}
          sx={{ textTransform: "none", fontSize: 12, fontWeight: 700, borderRadius: R, boxShadow: "none", bgcolor: "#6366f1", "&:hover": { bgcolor: "#4f46e5", boxShadow: "none" } }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  const data = dashboardData || {};
  const total = data.totalStudents || 0;
  const schoolName = (() => {
    try { return JSON.parse(localStorage.getItem("user"))?.school_name; } catch { return null; }
  })() || "School Dashboard";

  const stats = [
    { icon: PeopleIcon, title: "Total students", value: total, grad: ["#ff6b6b", "#ff9a56"], to: "/school/students/admission" },
    { icon: CheckCircleIcon, title: "Today's attendance", value: data.todayAttendancePercentage || 0, suffix: "%", grad: ["#10b981", "#34d399"], to: "/school/attendance" },
    { icon: CurrencyRupeeIcon, title: "Today's collection", value: data.todayCollection || 0, format: formatCurrency, grad: ["#f59e0b", "#fcd34d"], to: "/school/fees/search-payment" },
    { icon: WarningIcon, title: "Absent today", value: data.absentToday || 0, grad: ["#f43f5e", "#fb7185"], to: "/school/attendance" },
    { icon: CurrencyRupeeIcon, title: "Fee due students", value: data.feeDueStudents || 0, grad: ["#8b5cf6", "#a78bfa"], to: "/school/fees/search-due" },
  ];

  // Backend can send: weeklyAttendance: [{ day: "Mon", percentage: 92 }, ...]
  const week = Array.isArray(data.weeklyAttendance) && data.weeklyAttendance.length ? data.weeklyAttendance : null;
  const barColors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#f43f5e"];

  return (
    <Box sx={{ position: "relative", overflow: "hidden", minHeight: "100vh", p: { xs: 1.5, md: 2.2 },
      background: "radial-gradient(800px 380px at 0% 0%, rgba(99,102,241,.12), transparent 60%), radial-gradient(700px 380px at 100% 0%, rgba(236,72,153,.10), transparent 60%), radial-gradient(700px 420px at 50% 100%, rgba(16,185,129,.09), transparent 60%), #f4f6fb" }}>
      <GlobalStyles styles={{
        "@import": "url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap')",
        "@media (prefers-reduced-motion: reduce)": { "*": { animation: "none !important", transition: "none !important" } },
      }} />

      <Box sx={{ position: "relative", fontSize: 12, fontFamily: "'Plus Jakarta Sans','Inter',sans-serif", "& *": { fontFamily: "inherit !important" } }}>
        {/* Header */}
        <Box sx={{ mb: 1.8, borderRadius: R, color: "#fff", overflow: "hidden", position: "relative",
          background: "linear-gradient(120deg,#6366f1,#ec4899,#f97316,#6366f1)", backgroundSize: "300% 300%",
          animation: `${fadeUp} .4s ${EASE} backwards, ${flow} 18s linear infinite alternate`, ...NO_MOTION }}>
          <Box sx={{ position: "absolute", top: -34, right: 160, width: 90, height: 90, bgcolor: "rgba(255,255,255,.12)", transform: "rotate(30deg)", borderRadius: "4px" }} />
          <Box sx={{ position: "absolute", bottom: -40, right: -14, width: 100, height: 100, bgcolor: "rgba(255,255,255,.10)", transform: "rotate(30deg)", borderRadius: "4px" }} />
          <Box sx={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "space-between", alignItems: "center", p: 1.8 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.3 }}>
              <Avatar variant="rounded" sx={{ ...squareAvatar(42), bgcolor: "rgba(255,255,255,.25)", border: "1px solid rgba(255,255,255,.6)" }}>
                <PeopleIcon sx={{ fontSize: 22 }} />
              </Avatar>
              <Box>
                <Typography sx={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>{schoolName}</Typography>
                <Typography sx={{ fontSize: 11.5, opacity: 0.92 }}>Aaj aapke school mein kya chal raha hai, ek nazar mein</Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.6, px: 1, py: 0.5, borderRadius: R, bgcolor: "rgba(255,255,255,.22)", fontSize: 11.5, fontWeight: 600 }}>
                <EventIcon sx={{ fontSize: 15 }} /> {formatDate()}
              </Box>
              <Button
                size="small"
                onClick={fetchDashboardData}
                disabled={loading}
                startIcon={<RefreshIcon sx={{ fontSize: "15px !important" }} />}
                sx={{ color: "#fff", textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R,
                  bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.4)",
                  "&:hover": { bgcolor: "rgba(255,255,255,.3)" }, "&.Mui-disabled": { color: "rgba(255,255,255,.7)" } }}
              >
                {loading ? "Refreshing..." : "Refresh"}
              </Button>
              <Button
                size="small"
                onClick={() => navigate("/school/fee-collection")}
                startIcon={<ReceiptIcon sx={{ fontSize: "15px !important" }} />}
                sx={{ bgcolor: "#10b981", color: "#fff", textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: R,
                  boxShadow: "none", "&:hover": { bgcolor: "#059669", boxShadow: "0 4px 12px rgba(0,0,0,.2)" } }}
              >
                Collect fee
              </Button>
            </Box>
          </Box>
          {loading && <LinearProgress sx={{ height: 2, bgcolor: "rgba(255,255,255,.25)", "& .MuiLinearProgress-bar": { bgcolor: "#fff" } }} />}
        </Box>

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
            <Panel icon={AssignmentIcon} color="#6366f1" title="Weekly attendance" action="View all" delay={6}
              onAction={() => navigate("/school/attendance")} sx={{ mb: 1.5, height: "auto" }}>
              {week ? (
                <Box sx={{ position: "relative" }}>
                  {[0, 1, 2, 3].map((n) => (
                    <Box key={n} sx={{ position: "absolute", left: 0, right: 0, bottom: 30 + n * 32, borderTop: `1px dashed ${LINE}` }} />
                  ))}
                  <Box sx={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 1.2, height: 170, px: 0.5 }}>
                    {week.map((d, i) => {
                      const c = barColors[i % barColors.length];
                      return (
                        <Box key={d.day} title={`${d.day}: ${d.percentage}%`} sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
                          <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: c }}>{d.percentage}%</Typography>
                          <Box sx={{ width: "100%", maxWidth: 34, height: Math.max(d.percentage, 4) * 1.05, mt: 0.5,
                            borderRadius: "2px 2px 1px 1px", background: `linear-gradient(180deg,${c},${tint(c, 0.5)})`,
                            transformOrigin: "bottom", animation: `${growUp} .7s ${EASE} ${250 + i * 60}ms backwards`,
                            transition: "filter .2s", "&:hover": { filter: "brightness(1.12)" }, ...NO_MOTION }} />
                          <Typography sx={{ fontSize: 10.5, color: MUTED, mt: 0.5 }}>{d.day}</Typography>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              ) : (
                <Box sx={{ py: 5, textAlign: "center", color: "#94a3b8" }}>
                  <EventIcon sx={{ fontSize: 30, mb: 0.5, opacity: 0.5 }} />
                  <Typography sx={{ fontSize: 11.5 }}>Weekly attendance ka data abhi available nahi hai</Typography>
                </Box>
              )}
              <Box sx={{ display: "flex", justifyContent: "center", gap: 1.2, mt: 1.5, flexWrap: "wrap" }}>
                {[
                  ["Present", Math.max(total - (data.absentToday || 0), 0), "#10b981"],
                  ["Absent", data.absentToday || 0, "#ef4444"],
                  ["Leave", data.staffLeave || 0, "#f59e0b"],
                ].map(([l, v, c]) => (
                  <Box key={l} sx={{ display: "flex", alignItems: "center", gap: 0.7, px: 1, py: 0.3, borderRadius: "2px", bgcolor: tint(c, 0.1) }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: "1px", bgcolor: c }} />
                    <Typography sx={{ fontSize: 11, color: "#475569" }}>{l}: <b style={{ color: c }}>{v}</b></Typography>
                  </Box>
                ))}
              </Box>
            </Panel>

            <Grid container spacing={1.2}>
              <Grid item xs={12} sm={4}>
                <InfoCard icon={EventIcon} color="#10b981" title="Upcoming events" value={data.upcomingHolidays || 0}
                  subtitle={data.upcomingHolidays > 0 ? "Events coming up" : "No upcoming events"} delay={7} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <InfoCard icon={CakeIcon} color="#ec4899" title="Today's birthdays" value={data.birthdays || 0}
                  subtitle={data.birthdays > 0 ? `${data.birthdays} birthdays today` : "No birthdays today"} delay={8} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <InfoCard icon={AssignmentIcon} color="#f59e0b" title="Upcoming exams" value={data.upcomingExams || 0}
                  subtitle={data.upcomingExamTitle || (data.upcomingExams > 0 ? "Scheduled exams" : "No upcoming exams")} delay={9} />
              </Grid>
            </Grid>
          </Grid>

          {/* Right column */}
          <Grid item xs={12} md={5}>
            <Panel icon={CheckCircleIcon} color="#f59e0b" title="Today's summary" delay={6}>
              <Grid container spacing={1.2}>
                {[
                  { icon: CurrencyRupeeIcon, label: "Fee collected", value: data.todayCollection || 0, format: formatCurrency, color: "#10b981" },
                  { icon: PersonAddIcon, label: "New admissions", value: data.newAdmissions || 0, color: "#3b82f6" },
                  { icon: ReportProblemIcon, label: "Complaints", value: data.complaints || 0, color: "#f59e0b" },
                  { icon: CakeIcon, label: "Birthdays", value: data.birthdays || 0, color: "#ec4899" },
                ].map((s) => (
                  <Grid item xs={6} key={s.label}><SummaryItem {...s} /></Grid>
                ))}
              </Grid>
            </Panel>
          </Grid>

          {/* Metric cards */}
          {[
            { icon: PeopleIcon, color: "#10b981", title: "Total staff", value: data.totalStaff || 0, subtitle: `${data.totalTeachers || 0} teachers` },
            { icon: MenuBookIcon, color: "#f59e0b", title: "Library books", value: data.libraryBooks || 0, subtitle: "0 issued", to: "/school/library/books" },
            { icon: DirectionsBusIcon, color: "#06b6d4", title: "Vehicles", value: data.vehicles?.students || 0, suffix: " students", subtitle: `${data.vehicles?.routes || 0} routes`, to: "/school/transport/routes" },
            { icon: EventIcon, color: "#8b5cf6", title: "Upcoming holidays", value: data.upcomingHolidays || 0, subtitle: "This quarter" },
          ].map((m, i) => (
            <Grid item xs={12} sm={6} md={3} key={m.title}>
              <MetricCard {...m} delay={10 + i} onClick={m.to ? () => navigate(m.to) : undefined} />
            </Grid>
          ))}

          {/* Gender Ratio */}
          <Grid item xs={12} sm={6} md={3}>
            <Panel icon={PeopleIcon} color="#ec4899" title="Gender ratio" delay={14}>
              <GenderRow icon={MaleIcon} color="#3b82f6" label="Boys" count={data.genderRatio?.boys || 0} value={pct(data.genderRatio?.boys, total)} />
              <GenderRow icon={FemaleIcon} color="#ec4899" label="Girls" count={data.genderRatio?.girls || 0} value={pct(data.genderRatio?.girls, total)} last />
            </Panel>
          </Grid>

          {/* Staff Today */}
          <Grid item xs={12} sm={6} md={3}>
            <Panel icon={PeopleIcon} color="#10b981" title="Staff today" delay={15}>
              <StaffRing value={pct(data.staffPresent, data.totalStaff)} />
              <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1.2, gap: 0.5 }}>
                {[["Present", data.staffPresent, "#10b981"], ["Absent", data.staffAbsent, "#ef4444"], ["Leave", data.staffLeave, "#f59e0b"]].map(([l, v, c]) => (
                  <Typography key={l} sx={{ fontSize: 10.5, color: c, fontWeight: 700, px: 0.7, py: 0.2, borderRadius: "2px", bgcolor: tint(c, 0.1) }}>
                    {l}: {v || 0}
                  </Typography>
                ))}
              </Box>
            </Panel>
          </Grid>

          {/* Fee Collection */}
          <Grid item xs={12} sm={6} md={3}>
            <Panel icon={CurrencyRupeeIcon} color="#f59e0b" title="Fee collection" delay={16}>
              <AnimatedBar value={data.feeCollected || 0} color="linear-gradient(90deg,#10b981,#34d399)" track="#fee2e2" height={12} />
              <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1.1 }}>
                <Typography sx={{ fontSize: 11, color: "#10b981", fontWeight: 700 }}>{Number(data.feeCollected || 0).toFixed(2)}% collected</Typography>
                <Typography sx={{ fontSize: 11, color: "#ef4444", fontWeight: 700 }}>{Number(data.feePending || 0).toFixed(2)}% pending</Typography>
              </Box>
            </Panel>
          </Grid>

          {/* Pending Items */}
          <Grid item xs={12} sm={6} md={3}>
            <Panel icon={WarningIcon} color="#f43f5e" title="Pending items" delay={17}>
              <Box sx={{ display: "flex", justifyContent: "space-around", pt: 0.5 }}>
                {[
                  ["Fee dues", data.pendingItems?.feeDues, "#8b5cf6"],
                  ["Complaints", data.pendingItems?.complaints, "#f59e0b"],
                  ["Overdue docs", data.pendingItems?.overdueDocs, "#ef4444"],
                ].map(([l, v, c]) => (
                  <Box key={l} sx={{ textAlign: "center" }}>
                    <Typography sx={{ fontSize: 20, fontWeight: 800, color: c, lineHeight: 1.2 }}><Count value={v || 0} /></Typography>
                    <Typography sx={{ fontSize: 10, color: MUTED }}>{l}</Typography>
                  </Box>
                ))}
              </Box>
            </Panel>
          </Grid>

          {/* Complaint Overview */}
          <Grid item xs={12} md={6}>
            <Panel icon={ReportProblemIcon} color="#ff6b6b" title="Complaint overview" delay={18}>
              <Grid container spacing={1.2}>
                {[["Total", data.complaints || 0, "#3b82f6"], ["In progress", 0, "#f59e0b"], ["Resolved", 0, "#10b981"]].map(([l, v, c]) => (
                  <Grid item xs={4} key={l}><MiniTile label={l} value={v} color={c} big /></Grid>
                ))}
              </Grid>
              <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#334155", mt: 1.6, mb: 0.8 }}>Priority</Typography>
              <Grid container spacing={1.2}>
                {[["Low", "#64748b"], ["Medium", "#f59e0b"], ["High", "#ff6b6b"], ["Critical", "#ef4444"]].map(([l, c]) => (
                  <Grid item xs={3} key={l}><MiniTile label={l} value={0} color={c} /></Grid>
                ))}
              </Grid>
            </Panel>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

/* ---------- Reusable components ---------- */
function StatCard({ icon: Icon, title, value, suffix, format, grad, onClick, delay }) {
  return (
    <Box
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onClick(); }
      }}
      sx={{
        borderRadius: R, color: "#fff", position: "relative", overflow: "hidden", cursor: onClick ? "pointer" : "default", height: "100%",
        background: `linear-gradient(135deg, ${grad[0]}, ${grad[1]})`, p: 1.5, outline: "none",
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`, ...reveal(delay),
        "&::after": { content: '""', position: "absolute", right: -16, top: -22, width: 70, height: 70, borderRadius: "4px",
          transform: "rotate(30deg)", background: "rgba(255,255,255,.16)", pointerEvents: "none" },
        "&:hover, &:focus-visible": { transform: onClick ? "translateY(-2px)" : "none", boxShadow: `0 8px 18px ${tint(grad[0], 0.45)}` },
        "&:hover .arrow, &:focus-visible .arrow": { transform: "translateX(3px)" },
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

function Panel({ icon: Icon, color, title, action, onAction, delay = 0, children, sx }) {
  return (
    <Box sx={{ bgcolor: "#fff", border: `1px solid ${LINE}`, borderTop: `3px solid ${color}`, borderRadius: R, height: "100%", p: 1.6, ...reveal(delay), ...sx }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.9 }}>
          <Avatar variant="rounded" sx={{ ...squareAvatar(24), bgcolor: tint(color, 0.14), color }}><Icon sx={{ fontSize: 15 }} /></Avatar>
          <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: TEXT }}>{title}</Typography>
        </Box>
        {action && (
          <Typography
            role="button"
            tabIndex={0}
            onClick={onAction}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onAction?.()}
            sx={{ fontSize: 11, fontWeight: 700, color, cursor: "pointer", outline: "none", px: 0.8, py: 0.2, borderRadius: "2px",
              "&:hover, &:focus-visible": { bgcolor: tint(color, 0.12) } }}
          >
            {action} →
          </Typography>
        )}
      </Box>
      {children}
    </Box>
  );
}

function InfoCard({ icon: Icon, color, title, value, subtitle, delay, onClick }) {
  return (
    <Box onClick={onClick} sx={{ height: "100%", cursor: onClick ? "pointer" : "default", p: 1.5, bgcolor: "#fff",
      border: `1px solid ${LINE}`, borderLeft: `3px solid ${color}`, borderRadius: R, ...reveal(delay),
      background: `linear-gradient(160deg, #fff 55%, ${tint(color, 0.09)})`,
      transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
      "&:hover": { transform: "translateY(-2px)", boxShadow: `0 6px 14px ${tint(color, 0.18)}` } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, mb: 1.1 }}>
        <Avatar variant="rounded" sx={{ ...squareAvatar(26), bgcolor: tint(color, 0.15), color }}><Icon sx={{ fontSize: 16 }} /></Avatar>
        <Typography sx={{ fontSize: 12, fontWeight: 800, color: TEXT }}>{title}</Typography>
      </Box>
      <Typography sx={{ fontSize: 22, fontWeight: 800, color, lineHeight: 1.1 }}><Count value={value} /></Typography>
      <Typography sx={{ fontSize: 10.5, color: "#94a3b8", mt: 0.3 }}>{subtitle}</Typography>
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
    <Box
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onClick(); }
      }}
      sx={{ bgcolor: "#fff", border: `1px solid ${LINE}`, borderBottom: `2px solid ${color}`, borderRadius: R, p: 1.4,
        cursor: onClick ? "pointer" : "default", outline: "none", ...reveal(delay),
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        "&:hover, &:focus-visible": { transform: onClick ? "translateY(-2px)" : "none", boxShadow: `0 6px 14px ${tint(color, 0.2)}` } }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
        <Avatar variant="rounded" sx={{ ...squareAvatar(38), color: "#fff", background: `linear-gradient(135deg, ${color}, ${tint(color, 0.65)})` }}>
          <Icon sx={{ fontSize: 20 }} />
        </Avatar>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: MUTED }}>{title}</Typography>
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: TEXT, lineHeight: 1.2 }}><Count value={value} suffix={suffix} /></Typography>
          <Typography sx={{ fontSize: 10, color, fontWeight: 600 }}>{subtitle}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

function AnimatedBar({ value, color, track, height = 20 }) {
  const v = useCountUp(value, 1000);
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
          <Typography sx={{ fontSize: 11, color: "#475569" }}>{count} {label}</Typography>
        </Box>
        <Typography sx={{ fontSize: 11.5, fontWeight: 800, color }}><Count value={value} suffix="%" format={(n) => n.toFixed(0)} /></Typography>
      </Box>
      <AnimatedBar value={value} color={`linear-gradient(90deg, ${color}, ${tint(color, 0.6)})`} track={tint(color, 0.14)} height={8} />
    </Box>
  );
}

function StaffRing({ value }) {
  const v = useCountUp(value, 1000);
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 0.3 }}>
      <Box sx={{ position: "relative", display: "inline-flex" }}>
        <CircularProgress variant="determinate" value={100} size={76} thickness={5} sx={{ color: "#d1fae5", position: "absolute" }} />
        <CircularProgress variant="determinate" value={v} size={76} thickness={5} sx={{ color: "#10b981", "& .MuiCircularProgress-circle": { strokeLinecap: "butt" } }} />
        <Box sx={{ inset: 0, position: "absolute", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#10b981" }}>{v.toFixed(0)}%</Typography>
        </Box>
      </Box>
      <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#475569", mt: 0.6 }}>Present</Typography>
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