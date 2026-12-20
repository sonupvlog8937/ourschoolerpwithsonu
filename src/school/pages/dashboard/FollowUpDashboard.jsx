import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import EditNoteIcon from "@mui/icons-material/EditNote";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LoopIcon from "@mui/icons-material/Loop";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PersonSearchIcon from "@mui/icons-material/PersonSearch";
import BarChartIcon from "@mui/icons-material/BarChart";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";
import { fetchEnquiries } from "../../../state/admissionEnquirySlice";

/* ---------- Design tokens ---------- */
const R = "3px"; // poore page ka radius (kam rounded)
const LINE = "#e3e8f2";
const TEXT = "#17233b";
const MUTED = "#64748b";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-6px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const shift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };
// "backwards" fill so hover transforms keep working after the entrance ends
const enter = (ms = 0) => ({ animation: `${fadeUp} .4s ${EASE} ${Math.min(ms, 400)}ms backwards`, ...NO_MOTION });

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const GRADS = [
  ["#f472b6", "#db2777"],
  ["#34d399", "#059669"],
  ["#60a5fa", "#4f46e5"],
  ["#fbbf24", "#f97316"],
  ["#fb7185", "#e11d48"],
  ["#a78bfa", "#7c3aed"],
];

const fieldSx = {
  "& .MuiInputBase-input": { fontSize: 12 },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    bgcolor: "#fff",
    transition: "box-shadow .2s ease",
    "&.Mui-focused": { boxShadow: "0 0 0 2px rgba(236,72,153,.15)" },
    "&.Mui-focused fieldset": { borderColor: "#ec4899" },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#ec4899" },
};

// Select khud OutlinedInput root hota hai, isliye alag sx
const selectSx = {
  fontSize: 12,
  borderRadius: R,
  bgcolor: "#fff",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(0,0,0,.23)" },
  "&.Mui-focused": { boxShadow: "0 0 0 2px rgba(236,72,153,.15)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#ec4899", borderWidth: 1 },
};

const menuProps = { PaperProps: { sx: { borderRadius: R } } };

const headSx = {
  "& th": {
    background: "linear-gradient(90deg,#fdf2f8,#eef2ff)",
    fontWeight: 700,
    fontSize: 11,
    color: "#475569",
    borderBottom: "2px solid #ec4899",
    whiteSpace: "nowrap",
    py: 0.9,
  },
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

// overdue = red, today = amber, upcoming = green
const dueTone = (dateString) => {
  if (!dateString) return null;
  const d = new Date(dateString);
  const t = new Date();
  d.setHours(0, 0, 0, 0);
  t.setHours(0, 0, 0, 0);
  if (d < t) return "#ef4444";
  if (d.getTime() === t.getTime()) return "#f59e0b";
  return "#10b981";
};

/* ---------- Small components (outside main so they don't remount/re-animate) ---------- */

// Number that counts up smoothly
function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    let raf;
    let start;
    const step = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / 800, 1);
      setN(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{Math.round(n).toLocaleString("en-IN")}</>;
}

function StatCard({ label, value, icon: Icon, g, delay }) {
  return (
    <Box
      sx={{
        ...enter(delay),
        position: "relative",
        overflow: "hidden",
        color: "#fff",
        borderRadius: R,
        p: 1.5,
        height: "100%",
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 18px ${g[1]}55` },
      }}
    >
      <Box sx={{ position: "absolute", top: -20, right: -14, width: 70, height: 70, bgcolor: "rgba(255,255,255,.14)", transform: "rotate(30deg)", borderRadius: "4px" }} />
      <Box sx={{ position: "absolute", bottom: -26, right: 30, width: 46, height: 46, bgcolor: "rgba(255,255,255,.09)", transform: "rotate(30deg)", borderRadius: R }} />
      <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1.2 }}>
        <Box sx={{ width: 34, height: 34, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: R, bgcolor: "rgba(255,255,255,.22)" }}>
          <Icon sx={{ fontSize: 19 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 10.5, fontWeight: 600, opacity: 0.95 }}>{label}</Typography>
          <Typography sx={{ fontSize: 19, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.01em" }}>
            <CountUp value={value} />
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function Panel({ icon: Icon, color, title, delay, count, children }) {
  return (
    <Box sx={{ ...enter(delay), height: "100%", minHeight: 200, overflow: "hidden", bgcolor: "#fff", border: `1px solid ${LINE}`, borderTop: `3px solid ${color}`, borderRadius: R }}>
      <Box sx={{ px: 1.8, py: 1.1, display: "flex", alignItems: "center", gap: 1, borderBottom: `1px solid ${LINE}`, background: `linear-gradient(90deg,${tint(color, 0.09)},transparent)` }}>
        <Box sx={{ width: 24, height: 24, display: "grid", placeItems: "center", borderRadius: R, bgcolor: tint(color, 0.16), color }}>
          <Icon sx={{ fontSize: 15 }} />
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT, flex: 1 }}>{title}</Typography>
        {count > 0 && <Pill label={count} color={color} />}
      </Box>
      <Box sx={{ p: 1.4, maxHeight: 320, overflowY: "auto" }}>{children}</Box>
    </Box>
  );
}

function EmptyState({ size = 40, text = "Koi data nahi mila" }) {
  return (
    <Box sx={{ textAlign: "center" }}>
      <SearchOffIcon sx={{ fontSize: size, color: "#cbd5e1" }} />
      <Typography sx={{ color: "#94a3b8", fontSize: 12, mt: 0.6 }}>{text}</Typography>
    </Box>
  );
}

function Pill({ label, color }) {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        px: 0.9,
        py: 0.15,
        borderRadius: "2px",
        bgcolor: tint(color, 0.12),
        color,
        fontSize: 10.5,
        fontWeight: 700,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </Box>
  );
}

function Initial({ text, g, size = 24 }) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: R,
        display: "grid",
        placeItems: "center",
        color: "#fff",
        fontSize: size * 0.44,
        fontWeight: 700,
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
      }}
    >
      {String(text || "?").charAt(0).toUpperCase()}
    </Box>
  );
}

// header row + data rows ka simple grid-table (Class-wise aur PRM-wise dono ke liye)
function MiniHeader({ cols }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", mb: 0.8, px: 1.1, py: 0.6, borderRadius: R, background: "linear-gradient(90deg,#fdf2f8,#eef2ff)" }}>
      {cols.map(([label, flex, align]) => (
        <Typography key={label} sx={{ flex, fontSize: 10.5, fontWeight: 700, color: MUTED, textAlign: align }}>{label}</Typography>
      ))}
    </Box>
  );
}

function MiniRow({ index, accent, children }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        px: 1.1,
        py: 0.7,
        mb: 0.5,
        borderRadius: "2px",
        borderLeft: `3px solid ${accent}`,
        bgcolor: index % 2 === 0 ? "#fafbfe" : "transparent",
        transition: "background .2s ease",
        "&:hover": { bgcolor: tint(accent, 0.07) },
      }}
    >
      {children}
    </Box>
  );
}

export default function FollowUpDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading, error } = useSelector((state) => state.schoolDashboards["follow-up"]);
  const admissionState = useSelector((state) => state.admissionEnquiry || {});
  const [activeTab, setActiveTab] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [prmFilter, setPrmFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const currentUserName = useSelector((state) => state.login?.user?.name || state.login?.user?.fullName || "");

  useEffect(() => {
    dispatch(fetchSchoolDashboard("follow-up"));
    dispatch(fetchEnquiries({ page: 1, limit: 200 }));
  }, [dispatch]);

  const refresh = () => dispatch(fetchSchoolDashboard("follow-up"));

  const dashboard = data || {};
  const enquiries = dashboard.enquiries || [];
  const calls = dashboard.calls || [];
  const classWiseBreakdown = dashboard.classWiseBreakdown || [];
  const prmWisePerformance = dashboard.prmWisePerformance || [];

  const statusOptions = admissionState.statusOptions || [];
  const sourceOptions = admissionState.sourceOptions || [];
  const referenceOptions = admissionState.referenceOptions || [];
  const classOptions = admissionState.classes || [];

  const typeOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...sourceOptions,
          ...statusOptions,
          ...calls.map((call) => call.callType).filter(Boolean),
          "Follow-up",
          "Remark",
        ]),
      ),
    [sourceOptions, statusOptions, calls],
  );

  const ownerOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...enquiries.map((entry) => entry.assignedTo).filter(Boolean),
          ...calls.map((call) => call.assignedTo).filter(Boolean),
        ]),
      ),
    [enquiries, calls],
  );

  const prmOptions = useMemo(
    () => Array.from(new Set([...referenceOptions, ...enquiries.map((entry) => entry.referredBy).filter(Boolean)])),
    [referenceOptions, enquiries],
  );

  // Calculate stats
  const stats = [
    { key: "total", label: "Total queries", value: dashboard.total || 0, icon: EditNoteIcon, g: GRADS[0] },
    { key: "active", label: "Active", value: dashboard.active || 0, icon: CheckCircleOutlineIcon, g: GRADS[1] },
    { key: "converted", label: "Converted", value: dashboard.converted || 0, icon: LoopIcon, g: GRADS[2] },
    { key: "upcoming", label: "Pending follow-ups", value: dashboard.upcoming || 0, icon: AccessTimeIcon, g: GRADS[3] },
    { key: "todayFollowUps", label: "Today's follow-ups", value: dashboard.todayFollowUps || 0, icon: NotificationsActiveIcon, g: GRADS[4] },
    { key: "unassigned", label: "Unassigned", value: dashboard.unassigned || 0, icon: PersonSearchIcon, g: GRADS[5] },
  ];

  // Combined records for table
  const records = [
    ...enquiries.map((e) => ({ ...e, type: e.status || "Follow-up", entityType: "Enquiry" })),
    ...calls.map((c) => ({ ...c, type: c.callType || "Follow-up", entityType: "Call" })),
  ].filter((record) => {
    const textMatch = !search || [record.studentName, record.name, record.phone, record.guardianName].some((value) => String(value || "").toLowerCase().includes(search.toLowerCase()));
    if (!textMatch) return false;
    if (statusFilter !== "all" && record.status !== statusFilter) return false;
    if (typeFilter !== "all" && ![record.type, record.entityType, record.callType].includes(typeFilter)) return false;
    if (ownerFilter === "mine") {
      const assignedName = String(record.assignedTo || record.name || record.studentName || "").toLowerCase();
      const currentUserLower = currentUserName.toLowerCase();
      if (currentUserLower && !assignedName.includes(currentUserLower)) return false;
      if (!currentUserLower && !(record.followUpDate || (record.status || "").toLowerCase().includes("follow"))) return false;
    }
    if (classFilter !== "all" && record.classInterested !== classFilter && record.className !== classFilter) return false;
    if (prmFilter !== "all" && record.referredBy !== prmFilter && record.source !== prmFilter) return false;
    if (dateFrom && record.followUpDate && new Date(record.followUpDate) < new Date(dateFrom)) return false;
    if (dateTo && record.followUpDate && new Date(record.followUpDate) > new Date(dateTo)) return false;
    return true;
  });

  const isAllActive = ownerFilter === "all" && typeFilter === "all" && !dateFrom && !dateTo;
  const isMineActive = ownerFilter === "mine";

  if (loading && !data) {
    return (
      <Box sx={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} sx={{ color: "#ec4899" }} />
      </Box>
    );
  }

  const chipBtn = (active, color, hoverBg) => ({
    textTransform: "none",
    fontSize: 11.5,
    fontWeight: 700,
    borderRadius: R,
    boxShadow: "none",
    bgcolor: active ? color : "#fff",
    color: active ? "#fff" : MUTED,
    borderColor: active ? color : LINE,
    transition: `all .2s ${EASE}`,
    "&:hover": { bgcolor: active ? color : hoverBg, borderColor: color, boxShadow: "none" },
  });

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2.2 },
        fontSize: 12,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        background:
          "radial-gradient(800px 380px at 0% 0%, rgba(236,72,153,.12), transparent 60%), radial-gradient(700px 380px at 100% 0%, rgba(99,102,241,.12), transparent 60%), radial-gradient(700px 420px at 50% 100%, rgba(16,185,129,.08), transparent 60%), #f4f6fb",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          mb: 1.8,
          borderRadius: R,
          color: "#fff",
          background: "linear-gradient(120deg,#ec4899 0%,#a855f7 45%,#6366f1 80%,#0ea5e9 100%)",
          backgroundSize: "200% 200%",
          animation: `${fadeUp} .4s ${EASE} backwards, ${shift} 14s ease infinite`,
          ...NO_MOTION,
        }}
      >
        <Box sx={{ position: "absolute", top: -34, right: 160, width: 90, height: 90, bgcolor: "rgba(255,255,255,.12)", transform: "rotate(30deg)", borderRadius: "4px" }} />
        <Box sx={{ position: "absolute", bottom: -40, right: -14, width: 100, height: 100, bgcolor: "rgba(255,255,255,.10)", transform: "rotate(30deg)", borderRadius: "4px" }} />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          gap={1.5}
          sx={{ position: "relative", p: 1.8 }}
        >
          <Box>
            <Button
              startIcon={<ArrowBackIcon sx={{ fontSize: "14px !important" }} />}
              onClick={() => navigate("/school")}
              sx={{
                p: 0, mb: 0.6, minWidth: 0, color: "rgba(255,255,255,.9)", textTransform: "none", fontSize: 11.5,
                "& .MuiButton-startIcon": { transition: `transform .2s ${EASE}` },
                "&:hover": { bgcolor: "transparent", color: "#fff", "& .MuiButton-startIcon": { transform: "translateX(-3px)" } },
              }}
            >
              Back to dashboard
            </Button>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, md: 18 }, letterSpacing: "-0.01em", display: "flex", alignItems: "center", gap: 0.8 }}>
              <EditNoteIcon sx={{ fontSize: { xs: 20, md: 22 } }} />
              Admission &amp; follow-up dashboard
            </Typography>
            <Typography sx={{ mt: 0.2, fontSize: 11.5, opacity: 0.92 }}>Admission queries, follow-ups aur PRM performance ek jagah</Typography>
          </Box>
          <Stack direction="row" gap={1}>
            <Button
              size="small"
              startIcon={<RefreshIcon sx={{ fontSize: "15px !important", transition: `transform .4s ${EASE}` }} />}
              onClick={refresh}
              disabled={loading}
              sx={{
                color: "#fff", textTransform: "none", fontWeight: 600, fontSize: 11.5, borderRadius: R,
                bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.4)",
                transition: `all .2s ${EASE}`,
                "&:hover": { bgcolor: "rgba(255,255,255,.3)", transform: "translateY(-1px)", "& svg": { transform: "rotate(180deg)" } },
                "&.Mui-disabled": { color: "rgba(255,255,255,.7)" },
              }}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button
              size="small"
              onClick={() => navigate("/school/activity/admission-query")}
              sx={{
                bgcolor: "#fff", color: "#db2777", textTransform: "none", fontWeight: 700, fontSize: 11.5, borderRadius: R, boxShadow: "none",
                transition: `all .2s ${EASE}`,
                "&:hover": { bgcolor: "#fdf2f8", transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(0,0,0,.18)" },
              }}
            >
              All queries
            </Button>
          </Stack>
        </Stack>
        {loading && <LinearProgress sx={{ height: 2, bgcolor: "rgba(255,255,255,.25)", "& .MuiLinearProgress-bar": { bgcolor: "#fff" } }} />}
      </Box>

      {error && (
        <Box sx={{ mb: 1.5, px: 1.5, py: 0.9, borderRadius: R, borderLeft: "3px solid #dc2626", bgcolor: "#ef44441A", color: "#dc2626", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
          <span>{error}</span>
          <Button size="small" onClick={refresh} sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 700, color: "#dc2626", borderRadius: R, minHeight: 24 }}>
            Retry
          </Button>
        </Box>
      )}

      {/* Stats Grid - 6 Cards */}
      <Grid container spacing={1.2} sx={{ mb: 1.8 }}>
        {stats.map(({ key, ...rest }, i) => (
          <Grid item xs={6} sm={4} md={2} key={key}>
            <StatCard {...rest} delay={40 + i * 40} />
          </Grid>
        ))}
      </Grid>

      {/* Class-wise Breakdown & PRM-wise Performance */}
      <Grid container spacing={1.5} sx={{ mb: 1.8 }}>
        <Grid item xs={12} md={6}>
          <Panel icon={BarChartIcon} color="#ec4899" title="Class-wise breakdown" delay={280} count={classWiseBreakdown.length}>
            {classWiseBreakdown.length > 0 ? (
              <>
                <MiniHeader cols={[["Class", 1.5, "left"], ["Total", 1, "center"], ["Active", 1, "center"], ["Converted", 1, "center"]]} />
                {classWiseBreakdown.map((item, index) => (
                  <MiniRow key={index} index={index} accent={GRADS[index % GRADS.length][1]}>
                    <Typography sx={{ flex: 1.5, fontSize: 12, fontWeight: 700, color: TEXT }}>{item._id || "Not specified"}</Typography>
                    <Box sx={{ flex: 1, textAlign: "center" }}><Pill label={item.total || 0} color="#64748b" /></Box>
                    <Box sx={{ flex: 1, textAlign: "center" }}><Pill label={item.active || 0} color="#10b981" /></Box>
                    <Box sx={{ flex: 1, textAlign: "center" }}><Pill label={item.converted || 0} color="#3b82f6" /></Box>
                  </MiniRow>
                ))}
              </>
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 130 }}>
                <EmptyState size={42} />
              </Box>
            )}
          </Panel>
        </Grid>
        <Grid item xs={12} md={6}>
          <Panel icon={ShowChartIcon} color="#6366f1" title="PRM-wise performance" delay={320} count={prmWisePerformance.length}>
            {prmWisePerformance.length > 0 ? (
              <>
                <MiniHeader cols={[["PRM", 2, "left"], ["Assigned", 1, "center"], ["Converted", 1, "center"]]} />
                {prmWisePerformance.map((item, index) => (
                  <MiniRow key={index} index={index} accent={GRADS[(index + 2) % GRADS.length][1]}>
                    <Typography sx={{ flex: 2, fontSize: 12, fontWeight: 700, color: TEXT }}>{item.prmName || "Unknown"}</Typography>
                    <Box sx={{ flex: 1, textAlign: "center" }}><Pill label={item.assigned || 0} color="#64748b" /></Box>
                    <Box sx={{ flex: 1, textAlign: "center" }}><Pill label={item.converted || 0} color="#3b82f6" /></Box>
                  </MiniRow>
                ))}
              </>
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 130 }}>
                <EmptyState size={42} />
              </Box>
            )}
          </Panel>
        </Grid>
      </Grid>

      {/* Tabs and Table */}
      <Box sx={{ ...enter(360), overflow: "hidden", bgcolor: "#fff", border: `1px solid ${LINE}`, borderTop: "3px solid #a855f7", borderRadius: R }}>
        <Box sx={{ borderBottom: `1px solid ${LINE}` }}>
          <Tabs
            value={activeTab}
            onChange={(e, val) => setActiveTab(val)}
            sx={{ px: 1.5, minHeight: 40 }}
            TabIndicatorProps={{ sx: { height: 3, borderRadius: "1px", background: "linear-gradient(90deg,#ec4899,#a855f7)" } }}
          >
            {["Follow-ups", "Admission report"].map((label) => (
              <Tab
                key={label}
                label={label}
                sx={{
                  textTransform: "none", fontWeight: 700, fontSize: 12, minHeight: 40, transition: "color .2s ease",
                  "&.Mui-selected": { color: "#db2777" },
                  "&:hover": { color: "#ec4899" },
                }}
              />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ p: 1.6 }}>
          {/* Filters */}
          {activeTab === 0 ? (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2} sx={{ mb: 1.5 }} flexWrap="wrap" useFlexGap alignItems={{ sm: "center" }}>
              <TextField
                size="small"
                placeholder="Name ya phone search karein"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 17, color: "#ec4899" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 200, ...fieldSx }}
              />
              <Button
                variant={isMineActive ? "contained" : "outlined"}
                size="small"
                onClick={() => {
                  setOwnerFilter("mine");
                  dispatch(fetchSchoolDashboard("follow-up"));
                }}
                sx={{ minWidth: 120, ...chipBtn(isMineActive, "#ec4899", "#fdf2f8") }}
              >
                My follow-ups
              </Button>
              <Button
                variant={isAllActive ? "contained" : "outlined"}
                size="small"
                onClick={() => {
                  setOwnerFilter("all");
                  setTypeFilter("all");
                  setDateFrom("");
                  setDateTo("");
                  setSearch("");
                  dispatch(fetchSchoolDashboard("follow-up"));
                }}
                sx={{ minWidth: 70, ...chipBtn(isAllActive, "#6366f1", "#eef2ff") }}
              >
                All
              </Button>
              <Select size="small" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} displayEmpty MenuProps={menuProps} sx={{ minWidth: 130, ...selectSx }}>
                <MenuItem value="all" sx={{ fontSize: 12 }}>All types</MenuItem>
                {typeOptions.map((option) => (
                  <MenuItem key={option} value={option} sx={{ fontSize: 12 }}>{option}</MenuItem>
                ))}
              </Select>
              <TextField size="small" type="date" label="From" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ minWidth: 135, ...fieldSx }} />
              <TextField size="small" type="date" label="To" value={dateTo} onChange={(e) => setDateTo(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ minWidth: 135, ...fieldSx }} />
            </Stack>
          ) : (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2} sx={{ mb: 1.5 }} flexWrap="wrap" useFlexGap>
              <TextField
                size="small"
                placeholder="Name ya phone se search karein"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 17, color: "#ec4899" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ flex: 1, minWidth: 200, ...fieldSx }}
              />
              <Select size="small" value={classFilter} onChange={(e) => setClassFilter(e.target.value)} displayEmpty MenuProps={menuProps} sx={{ minWidth: 120, ...selectSx }}>
                <MenuItem value="all" sx={{ fontSize: 12 }}>All classes</MenuItem>
                {classOptions.map((option) => (
                  <MenuItem key={option} value={option} sx={{ fontSize: 12 }}>{option}</MenuItem>
                ))}
              </Select>
              <Select size="small" value={prmFilter} onChange={(e) => setPrmFilter(e.target.value)} displayEmpty MenuProps={menuProps} sx={{ minWidth: 120, ...selectSx }}>
                <MenuItem value="all" sx={{ fontSize: 12 }}>All PRM</MenuItem>
                {prmOptions.map((option) => (
                  <MenuItem key={option} value={option} sx={{ fontSize: 12 }}>{option}</MenuItem>
                ))}
              </Select>
              <TextField size="small" type="date" label="From" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ minWidth: 135, ...fieldSx }} />
              <TextField size="small" type="date" label="To" value={dateTo} onChange={(e) => setDateTo(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ minWidth: 135, ...fieldSx }} />
            </Stack>
          )}

          {activeTab === 0 && (
            <Typography sx={{ fontSize: 11, color: MUTED, mb: 0.8 }}>
              {records.length} record(s) dikh rahe hain
            </Typography>
          )}

          {/* Table (key = tab, so it fades in smoothly on switch) */}
          <Box key={activeTab} sx={{ overflow: "auto", maxHeight: 520, borderRadius: R, border: `1px solid ${LINE}`, ...enter(0) }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow sx={headSx}>
                  {(activeTab === 0
                    ? ["Student", "Type", "Message", "Follow-up date", "By", "Created"]
                    : ["Name", "Father", "Class", "PRM", "Date", "Status"]
                  ).map((h) => (
                    <TableCell key={h}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {activeTab === 0 && records.length > 0 ? (
                  records.map((record, index) => {
                    const tone = dueTone(record.followUpDate);
                    const name = record.studentName || record.name || "-";
                    const g = GRADS[index % GRADS.length];
                    return (
                      <TableRow
                        key={index}
                        sx={{
                          animation: `${rowIn} .3s ${EASE} ${Math.min(index, 12) * 25}ms backwards`,
                          transition: "background .2s ease",
                          "& td": { fontSize: 12, borderBottom: `1px solid ${LINE}`, py: 0.6 },
                          "&:hover": { bgcolor: tint(g[1], 0.05) },
                          ...NO_MOTION,
                        }}
                      >
                        <TableCell sx={{ borderLeft: `3px solid ${tone || g[1]}` }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Initial text={name} g={g} />
                            <Typography sx={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{name}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Pill label={record.type} color={record.type === "Call" ? "#3b82f6" : "#ec4899"} />
                        </TableCell>
                        <TableCell sx={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#475569" }} title={record.message || record.callType || ""}>
                          {record.message || record.callType || "-"}
                        </TableCell>
                        <TableCell>{tone ? <Pill label={formatDate(record.followUpDate)} color={tone} /> : "-"}</TableCell>
                        <TableCell sx={{ color: "#7c3aed", fontWeight: 600 }}>{record.assignedTo || "-"}</TableCell>
                        <TableCell sx={{ color: "#94a3b8" }}>{formatDate(record.createdAt)}</TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, borderBottom: "none" }}>
                      <EmptyState text={activeTab === 0 && (search || typeFilter !== "all" || dateFrom || dateTo || ownerFilter === "mine") ? "Filters se koi record match nahi hua" : "Koi data nahi mila"} />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}