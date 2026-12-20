import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LoopIcon from "@mui/icons-material/Loop";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";

/* ---------- Animations & tokens ---------- */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-8px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const growY = keyframes`
  from { transform: scaleY(0); }
  to   { transform: scaleY(1); }
`;
const pulse = keyframes`
  0%   { box-shadow: 0 0 0 0 rgba(59,130,246,.55); }
  70%  { box-shadow: 0 0 0 5px rgba(59,130,246,0); }
  100% { box-shadow: 0 0 0 0 rgba(59,130,246,0); }
`;
const floaty = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-5px); }
`;
const shift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };
// "backwards" fill so hover transforms keep working after the entrance ends
const enter = (ms = 0) => ({ animation: `${fadeUp} .45s ${EASE} ${ms}ms backwards`, ...NO_MOTION });

const R = "3px"; // one small corner radius for the whole page

const GRADS = [
  ["#6366f1", "#334155"],
  ["#a78bfa", "#7c3aed"],
  ["#fb923c", "#ea580c"],
  ["#34d399", "#059669"],
  ["#38bdf8", "#2563eb"],
  ["#fb7185", "#e11d48"],
];
const BAR_GRADS = [
  ["#818cf8", "#4f46e5"],
  ["#f472b6", "#db2777"],
  ["#34d399", "#059669"],
  ["#fbbf24", "#f59e0b"],
  ["#38bdf8", "#0284c7"],
  ["#a78bfa", "#7c3aed"],
  ["#fb7185", "#e11d48"],
];
const TYPE_COLORS = {
  Parent: "#ec4899",
  Vendor: "#f59e0b",
  Guest: "#3b82f6",
  "Interview Candidate": "#8b5cf6",
  Staff: "#14b8a6",
  Other: "#64748b",
};
const ACCENTS = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#0ea5e9", "#8b5cf6"];
const pick = (str, list) => list[[...String(str ?? "")].reduce((a, c) => a + c.charCodeAt(0), 0) % list.length];

const cardSx = {
  borderRadius: R,
  border: "1px solid rgba(148,163,184,.2)",
  boxShadow: "0 3px 12px rgba(15,23,42,.05)",
  transition: `transform .3s ${EASE}, box-shadow .3s ${EASE}`,
  "&:hover": { transform: "translateY(-2px)", boxShadow: "0 10px 24px rgba(15,23,42,.09)" },
};

const fieldSx = {
  "& .MuiInputBase-input": { fontSize: 12 },
  "& .MuiSelect-select": { py: "7px" },
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    bgcolor: "#fff",
    transition: "box-shadow .2s ease",
    "& fieldset": { borderColor: "#e2e8f0" },
    "&:hover fieldset": { borderColor: "#a5b4fc" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,.13)" },
    "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: "1px" },
  },
};

const menuProps = { PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } };

const headSx = {
  "& th": {
    background: "linear-gradient(90deg,#4f46e5,#a855f7 55%,#ec4899)",
    fontWeight: 700,
    fontSize: 11,
    color: "#fff",
    py: 0.9,
    borderBottom: "none",
    whiteSpace: "nowrap",
  },
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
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
    <Card
      sx={{
        ...cardSx,
        ...enter(delay),
        position: "relative",
        overflow: "hidden",
        color: "#fff",
        border: "none",
        minHeight: 100,
        // "background" (not "bgcolor") so the gradient actually renders
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
        boxShadow: `0 6px 16px ${g[1]}40`,
        "&:hover": { transform: "translateY(-3px)", boxShadow: `0 12px 24px ${g[1]}59` },
      }}
    >
      <Box sx={{ position: "absolute", top: -24, right: -24, width: 76, height: 76, borderRadius: "50%", bgcolor: "rgba(255,255,255,.16)" }} />
      <Box sx={{ position: "absolute", bottom: -32, left: -10, width: 54, height: 54, borderRadius: "50%", bgcolor: "rgba(255,255,255,.10)" }} />
      <CardContent sx={{ position: "relative", p: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box sx={{ width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: R, bgcolor: "rgba(255,255,255,.22)", mb: 1 }}>
          <Icon sx={{ fontSize: 17 }} />
        </Box>
        <Typography sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
          <CountUp value={value} />
        </Typography>
        <Typography sx={{ fontSize: 10.5, mt: 0.3, fontWeight: 600, opacity: 0.94 }}>{label}</Typography>
      </CardContent>
    </Card>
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
        bgcolor: `${color}1A`,
        border: `1px solid ${color}22`,
        color,
        fontSize: 10.5,
        fontWeight: 700,
        whiteSpace: "nowrap",
        transition: "transform .2s ease",
        "&:hover": { transform: "scale(1.06)" },
      }}
    >
      {label}
    </Box>
  );
}

function StatusPill({ status }) {
  if (!status) return "-";
  const isIn = status === "In";
  const c = isIn ? "#2563eb" : "#059669";
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.7,
        px: 0.9,
        py: 0.2,
        borderRadius: "2px",
        bgcolor: isIn ? "#3b82f61A" : "#10b9811F",
        border: `1px solid ${c}33`,
        color: c,
        fontSize: 10.5,
        fontWeight: 700,
        whiteSpace: "nowrap",
      }}
    >
      <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: c, ...(isIn ? { animation: `${pulse} 1.8s infinite`, ...NO_MOTION } : {}) }} />
      {status}
    </Box>
  );
}

function Initial({ text, color, size = 24 }) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: "2px",
        display: "grid",
        placeItems: "center",
        color: "#fff",
        fontSize: size * 0.44,
        fontWeight: 700,
        background: `linear-gradient(135deg,${color},${color}bb)`,
      }}
    >
      {String(text || "?").charAt(0).toUpperCase()}
    </Box>
  );
}

function SectionTitle({ icon: Icon, color, children, right }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.25}>
      <Stack direction="row" alignItems="center" gap={1}>
        <Box sx={{ width: 24, height: 24, display: "grid", placeItems: "center", borderRadius: R, bgcolor: `${color}22`, color }}>
          <Icon sx={{ fontSize: 15 }} />
        </Box>
        <Typography sx={{ fontWeight: 700, fontSize: 13, color: "#17233b" }}>{children}</Typography>
      </Stack>
      {right}
    </Stack>
  );
}

// Tiny label above a filter control
function FilterField({ label, color = "#6366f1", children }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color, mb: 0.4 }}>{label}</Typography>
      {children}
    </Box>
  );
}

function EmptyState({ text, hint }) {
  return (
    <Box sx={{ textAlign: "center" }}>
      <SearchOffIcon sx={{ fontSize: 40, color: "#cbd5e1", animation: `${floaty} 3s ease-in-out infinite`, ...NO_MOTION }} />
      <Typography sx={{ color: "#94a3b8", fontSize: 12, mt: 0.75 }}>{text}</Typography>
      {hint ? <Typography sx={{ color: "#cbd5e1", fontSize: 10.5 }}>{hint}</Typography> : null}
    </Box>
  );
}

export default function VisitorDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading, error } = useSelector((state) => state.schoolDashboards["visitor"]);
  const [visitorTypeFilter, setVisitorTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const loadDashboard = useCallback(() => dispatch(fetchSchoolDashboard("visitor")), [dispatch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const dashboard = data || {};
  const visitors = dashboard.visitors || [];
  const dailyVisitors = dashboard.dailyVisitors || [];

  const stats = [
    { key: "total", label: "Total visitors", value: dashboard.total || 0, icon: PeopleOutlineIcon, g: GRADS[0] },
    { key: "todaysVisitors", label: "Today's visitors", value: dashboard.todaysVisitors || 0, icon: CalendarMonthIcon, g: GRADS[1] },
    { key: "currentlyInside", label: "Currently inside", value: dashboard.currentlyInside || 0, icon: LoopIcon, g: GRADS[2] },
    { key: "checkedOutToday", label: "Checked out today", value: dashboard.checkedOutToday || 0, icon: CheckCircleOutlineIcon, g: GRADS[3] },
    { key: "thisWeek", label: "This week", value: dashboard.thisWeek || 0, icon: TrendingUpIcon, g: GRADS[4] },
    { key: "thisMonth", label: "This month", value: dashboard.thisMonth || 0, icon: CalendarMonthIcon, g: GRADS[5] },
  ];

  const visitorTypes =
    Array.isArray(dashboard.visitorTypes) && dashboard.visitorTypes.length
      ? dashboard.visitorTypes
      : ["Parent", "Vendor", "Guest", "Interview Candidate", "Staff", "Other"];

  const q = search.trim().toLowerCase();
  const filteredVisitors = visitors.filter((visitor) => {
    if (visitorTypeFilter !== "all" && visitor.visitorType !== visitorTypeFilter) return false;
    if (statusFilter !== "all" && visitor.status !== statusFilter) return false;
    if (dateFrom && new Date(visitor.date) < new Date(dateFrom)) return false;
    if (dateTo && new Date(visitor.date) > new Date(dateTo)) return false;
    if (q) {
      const hay = [visitor.visitorName, visitor.purpose, visitor.meetingWith]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filtersActive =
    visitorTypeFilter !== "all" || statusFilter !== "all" || Boolean(search) || Boolean(dateFrom) || Boolean(dateTo);

  const clearFilters = () => {
    setVisitorTypeFilter("all");
    setStatusFilter("all");
    setSearch("");
    setDateFrom("");
    setDateTo("");
  };

  const maxCount = Math.max(...dailyVisitors.map((d) => d.count), 1);

  if (loading && !data) {
    return (
      <Box sx={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
        <CircularProgress size={30} sx={{ color: "#6366f1" }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2.5 },
        background:
          "radial-gradient(900px 420px at 0% 0%, rgba(99,102,241,.10), transparent 60%), radial-gradient(800px 420px at 100% 0%, rgba(236,72,153,.08), transparent 60%), radial-gradient(800px 500px at 50% 100%, rgba(14,165,233,.08), transparent 60%), #f8fafc",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          mb: 2,
          p: { xs: 2, md: 2.5 },
          borderRadius: R,
          color: "#fff",
          background: "linear-gradient(120deg,#334155 0%,#4f46e5 40%,#a855f7 75%,#ec4899 100%)",
          backgroundSize: "200% 200%",
          animation: `${fadeUp} .45s ${EASE} backwards, ${shift} 12s ease infinite`,
          boxShadow: "0 8px 20px rgba(79,70,229,.28)",
          ...NO_MOTION,
        }}
      >
        <Box sx={{ position: "absolute", top: -40, right: 160, width: 110, height: 110, borderRadius: "50%", bgcolor: "rgba(255,255,255,.12)" }} />
        <Box sx={{ position: "absolute", bottom: -50, right: -20, width: 120, height: 120, borderRadius: "50%", bgcolor: "rgba(255,255,255,.10)" }} />
        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2} flexWrap="wrap" sx={{ position: "relative" }}>
          <Box>
            <Button
              startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/school")}
              sx={{
                p: 0, mb: 0.75, minWidth: 0, color: "rgba(255,255,255,.9)", textTransform: "none", fontSize: 11.5,
                "& .MuiButton-startIcon": { transition: `transform .25s ${EASE}` },
                "&:hover": { bgcolor: "transparent", color: "#fff", "& .MuiButton-startIcon": { transform: "translateX(-3px)" } },
              }}
            >
              Back to Dashboard
            </Button>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 17, md: 19 }, letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 0.75 }}>
              <PeopleOutlineIcon sx={{ fontSize: 22 }} />
              Visitor Dashboard
            </Typography>
            <Typography sx={{ mt: 0.3, fontSize: 11.5, opacity: 0.92 }}>Track visitor check-ins, purposes, and footfall trends</Typography>
          </Box>
          <Stack direction="row" gap={1}>
            <Button
              size="small"
              startIcon={<RefreshIcon sx={{ fontSize: 15, transition: `transform .5s ${EASE}` }} />}
              onClick={loadDashboard}
              disabled={loading}
              sx={{
                color: "#fff", textTransform: "none", fontWeight: 700, fontSize: 11.5, borderRadius: R,
                bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.4)", backdropFilter: "blur(6px)",
                transition: `all .25s ${EASE}`,
                "&:hover": { bgcolor: "rgba(255,255,255,.3)", transform: "translateY(-2px)", "& svg": { transform: "rotate(180deg)" } },
                "&.Mui-disabled": { color: "rgba(255,255,255,.6)" },
              }}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button
              size="small"
              onClick={() => navigate("/school/activity/visitors-books")}
              sx={{
                bgcolor: "#fff", color: "#4f46e5", textTransform: "none", fontWeight: 700, fontSize: 11.5, borderRadius: R,
                boxShadow: "0 4px 12px rgba(0,0,0,.15)", transition: `all .25s ${EASE}`,
                "&:hover": { bgcolor: "#eef2ff", transform: "translateY(-2px)", boxShadow: "0 8px 18px rgba(0,0,0,.2)" },
              }}
            >
              All Visitors
            </Button>
          </Stack>
        </Stack>
      </Box>

      {/* thin progress bar while data reloads */}
      <Box sx={{ height: 3, mb: 1.5, mt: -1, overflow: "hidden", borderRadius: "2px" }}>
        {loading && data ? (
          <LinearProgress
            sx={{
              height: 3,
              bgcolor: "#e0e7ff",
              "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#4f46e5,#a855f7,#ec4899)" },
            }}
          />
        ) : null}
      </Box>

      {error && (
        <Box sx={{ mb: 1.5, px: 1.5, py: 0.9, borderRadius: R, bgcolor: "#ef44441A", borderLeft: "3px solid #ef4444", color: "#dc2626", fontSize: 12, fontWeight: 500 }}>
          {error}
        </Box>
      )}

      {/* Stats Grid */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        {stats.map(({ key, ...rest }, i) => (
          <Grid item xs={6} sm={4} md={2} key={key}>
            <StatCard {...rest} delay={50 + i * 50} />
          </Grid>
        ))}
      </Grid>

      {/* Last 7 Days Chart */}
      <Card sx={{ ...cardSx, ...enter(360), mb: 2, borderTop: "3px solid #6366f1" }}>
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Box mb={1.5}>
            <SectionTitle icon={ShowChartIcon} color="#6366f1">Last 7 Days</SectionTitle>
          </Box>
          {dailyVisitors.length > 0 ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-around",
                gap: { xs: 1, md: 2 },
                height: 140,
                px: 1,
                borderBottom: "1px solid #e2e8f0",
                backgroundImage: "linear-gradient(#f1f5f9 1px, transparent 1px)",
                backgroundSize: "100% 28px",
              }}
            >
              {dailyVisitors.map((point, index) => {
                const [a, b] = BAR_GRADS[index % BAR_GRADS.length];
                return (
                  <Box key={index} sx={{ textAlign: "center", flex: 1, maxWidth: 70 }} title={`${point._id || ""}: ${point.count}`}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: b, mb: 0.4 }}>{point.count}</Typography>
                    <Box
                      sx={{
                        height: Math.max((point.count / maxCount) * 95, 4),
                        background: `linear-gradient(180deg,${a},${b})`,
                        borderRadius: "3px 3px 0 0",
                        transformOrigin: "bottom",
                        animation: `${growY} .9s ${EASE} ${450 + index * 80}ms backwards`,
                        transition: "filter .25s ease, box-shadow .25s ease",
                        "&:hover": { filter: "brightness(1.1) saturate(1.1)", boxShadow: `0 6px 14px ${b}55` },
                        ...NO_MOTION,
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          ) : (
            <Box sx={{ py: 3 }}>
              <EmptyState text="No data available" />
            </Box>
          )}
          {dailyVisitors.length > 0 && (
            <Box sx={{ display: "flex", justifyContent: "space-around", gap: { xs: 1, md: 2 }, px: 1, mt: 0.75 }}>
              {dailyVisitors.map((point, index) => (
                <Typography key={index} sx={{ flex: 1, maxWidth: 70, textAlign: "center", fontSize: 10, color: "#64748b" }}>
                  {String(point._id || "").slice(5)}
                </Typography>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Recent Visitors */}
      <Card sx={{ ...cardSx, ...enter(420), overflow: "hidden", borderTop: "3px solid #ec4899" }}>
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Box mb={1.5}>
            <SectionTitle
              icon={PeopleOutlineIcon}
              color="#ec4899"
              right={
                <Box
                  component="span"
                  sx={{ px: 0.9, py: 0.15, borderRadius: "2px", bgcolor: "#fce7f3", color: "#be185d", fontSize: 10.5, fontWeight: 700 }}
                >
                  {filteredVisitors.length}/{visitors.length} shown
                </Box>
              }
            >
              Recent Visitors
            </SectionTitle>
          </Box>

          {/* Filters */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", md: "1.3fr 1fr 1fr 1fr 1fr auto" },
              gap: 1.25,
              alignItems: "end",
              mb: 1.5,
              p: 1.25,
              borderRadius: R,
              bgcolor: "#f8f9ff",
              border: "1px solid #e0e7ff",
            }}
          >
            <FilterField label="Search" color="#6366f1">
              <TextField
                fullWidth
                size="small"
                placeholder="Name, purpose, meeting with..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={fieldSx}
              />
            </FilterField>
            <FilterField label="Visitor type" color="#ec4899">
              <Select
                fullWidth
                size="small"
                value={visitorTypeFilter}
                onChange={(e) => setVisitorTypeFilter(e.target.value)}
                displayEmpty
                MenuProps={menuProps}
                sx={fieldSx}
              >
                <MenuItem value="all" sx={{ fontSize: 12, minHeight: 30 }}>All types</MenuItem>
                {visitorTypes.map((type) => (
                  <MenuItem key={type} value={type} sx={{ fontSize: 12, minHeight: 30, color: TYPE_COLORS[type], fontWeight: 600 }}>{type}</MenuItem>
                ))}
              </Select>
            </FilterField>
            <FilterField label="Status" color="#3b82f6">
              <Select
                fullWidth
                size="small"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                displayEmpty
                MenuProps={menuProps}
                sx={fieldSx}
              >
                <MenuItem value="all" sx={{ fontSize: 12, minHeight: 30 }}>All</MenuItem>
                <MenuItem value="In" sx={{ fontSize: 12, minHeight: 30, color: "#2563eb", fontWeight: 600 }}>In (inside)</MenuItem>
                <MenuItem value="Out" sx={{ fontSize: 12, minHeight: 30, color: "#059669", fontWeight: 600 }}>Out (left)</MenuItem>
              </Select>
            </FilterField>
            <FilterField label="From date" color="#10b981">
              <TextField fullWidth size="small" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} sx={fieldSx} />
            </FilterField>
            <FilterField label="To date" color="#f59e0b">
              <TextField fullWidth size="small" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} sx={fieldSx} />
            </FilterField>
            <Button
              size="small"
              onClick={clearFilters}
              disabled={!filtersActive}
              startIcon={<FilterAltOffIcon sx={{ fontSize: 15 }} />}
              sx={{
                textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, height: 32, px: 1.5,
                color: "#4f46e5", border: "1px solid #c7d2fe", bgcolor: "#fff", transition: `all .2s ${EASE}`,
                "&:hover": { bgcolor: "#eef2ff", transform: "translateY(-1px)" },
                "&.Mui-disabled": { color: "#cbd5e1", borderColor: "#e2e8f0" },
              }}
            >
              Clear
            </Button>
          </Box>

          {/* Visitors Table */}
          <Box sx={{ overflow: "auto", maxHeight: 520, borderRadius: R, border: "1px solid #f1f5f9" }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow sx={headSx}>
                  {["Visitor", "Type", "Purpose", "Meeting With", "Date", "Check In / Out"].map((h) => (
                    <TableCell key={h}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredVisitors.length > 0 ? (
                  filteredVisitors.map((visitor, index) => (
                    <TableRow
                      key={index}
                      sx={{
                        animation: `${rowIn} .3s ${EASE} ${Math.min(index, 12) * 25}ms backwards`,
                        transition: "background .2s ease",
                        "& td": { fontSize: 11.5, py: 0.8, borderBottom: "1px solid #f1f5f9" },
                        "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                        "&:hover": { bgcolor: "#eef2ff" },
                        ...NO_MOTION,
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.9 }}>
                          <Initial text={visitor.visitorName} color={pick(visitor.visitorName, ACCENTS)} />
                          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1e293b" }}>{visitor.visitorName || "-"}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {visitor.visitorType ? <Pill label={visitor.visitorType} color={TYPE_COLORS[visitor.visitorType] || "#64748b"} /> : "-"}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#475569" }} title={visitor.purpose}>
                        {visitor.purpose || "-"}
                      </TableCell>
                      <TableCell sx={{ color: "#7c3aed", fontWeight: 500 }}>{visitor.meetingWith || "-"}</TableCell>
                      <TableCell sx={{ color: "#64748b", whiteSpace: "nowrap" }}>{formatDate(visitor.date)}</TableCell>
                      <TableCell>
                        <StatusPill status={visitor.status} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, borderBottom: "none" }}>
                      <EmptyState
                        text="No visitors found"
                        hint={filtersActive ? "Try clearing the filters" : undefined}
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}