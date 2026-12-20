import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Pagination,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import StarIcon from "@mui/icons-material/Star";
import ReplayIcon from "@mui/icons-material/Replay";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";

/* ---------- Animations ---------- */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-8px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(.88); }
  to   { opacity: 1; transform: scale(1); }
`;
const floatA = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  50%      { transform: translate(22px, -16px) scale(1.1); }
`;
const floatB = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  50%      { transform: translate(-20px, 14px) scale(1.06); }
`;
const gradientShift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
const spin = keyframes`
  to { transform: rotate(360deg); }
`;
const dotPulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50%      { transform: scale(1.6); opacity: .45; }
`;

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, ...NO_MOTION });

const R = "3px"; // one small corner radius for the whole page

/* ---------- Colors ---------- */
const STATUS = {
  Open: { color: "#d97706", bg: "#fef3c7" },
  "In Progress": { color: "#2563eb", bg: "#dbeafe" },
  Resolved: { color: "#059669", bg: "#d1fae5" },
  Closed: { color: "#7c3aed", bg: "#ede9fe" },
};
const STATUS_FALLBACK = { color: "#e11d48", bg: "#ffe4e6" };
const statusStyle = (s) => STATUS[s] || STATUS_FALLBACK;

const AVATAR_GRADIENTS = [
  ["#6366f1", "#8b5cf6"],
  ["#ec4899", "#f43f5e"],
  ["#0ea5e9", "#06b6d4"],
  ["#10b981", "#14b8a6"],
  ["#f59e0b", "#f97316"],
  ["#8b5cf6", "#d946ef"],
];
const CATEGORY_TINTS = [
  { bg: "#eef2ff", color: "#4f46e5" },
  { bg: "#fdf2f8", color: "#db2777" },
  { bg: "#ecfeff", color: "#0891b2" },
  { bg: "#ecfdf5", color: "#059669" },
  { bg: "#fff7ed", color: "#ea580c" },
  { bg: "#f5f3ff", color: "#7c3aed" },
];
const hashOf = (s = "") => [...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0);
const initialsOf = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => (w[0] || "").toUpperCase())
    .join("") || "?";

/* ---------- Formatters ---------- */
const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const formatTime = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
};

/* ---------- Count-up hook ---------- */
function useCountUp(target, duration = 800, decimals = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setVal(target);
      return undefined;
    }
    let raf;
    let start;
    const step = (ts) => {
      if (start === undefined) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return decimals ? val.toFixed(decimals) : Math.round(val);
}

/* ---------- Stat card ---------- */
function StatCard({ label, value, decimals = 0, icon, from, to, delay = 0, loading }) {
  const shown = useCountUp(Number(value) || 0, 800, decimals);
  return (
    <Card
      sx={{
        ...enter(delay),
        position: "relative",
        overflow: "hidden",
        borderRadius: R,
        border: "1px solid rgba(148,163,184,.18)",
        boxShadow: `0 3px 10px ${from}14`,
        background: `linear-gradient(135deg, #ffffff 55%, ${from}14 100%)`,
        transition: `transform .3s ${EASE}, box-shadow .3s ${EASE}`,
        "&:hover": { transform: "translateY(-3px)", boxShadow: `0 10px 22px ${from}30` },
      }}
    >
      <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: `linear-gradient(180deg, ${from}, ${to})` }} />
      <CardContent sx={{ p: 1.5, pl: 2.25, "&:last-child": { pb: 1.5 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>{label}</Typography>
            {loading ? (
              <Skeleton width={44} height={28} animation="wave" />
            ) : (
              <Typography
                sx={{
                  mt: 0.2,
                  fontSize: 20,
                  fontWeight: 800,
                  lineHeight: 1.25,
                  background: `linear-gradient(135deg, ${from}, ${to})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {shown}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              flexShrink: 0,
              width: 32,
              height: 32,
              borderRadius: R,
              display: "grid",
              placeItems: "center",
              color: "#fff",
              background: `linear-gradient(135deg, ${from}, ${to})`,
              boxShadow: `0 4px 10px ${from}55`,
              transition: `transform .4s ${EASE}`,
              ".MuiCard-root:hover &": { transform: "rotate(-8deg) scale(1.1)" },
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

// Small rounded-rectangle tag used all over the table
const tagSx = (color, bg, extra = {}) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 0.5,
  px: 0.9,
  py: 0.2,
  borderRadius: "2px",
  fontSize: 10.5,
  fontWeight: 700,
  color,
  bgcolor: bg,
  border: `1px solid ${color}22`,
  whiteSpace: "nowrap",
  ...extra,
});

export default function ChatDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, loading, error } = useSelector((state) => state.schoolDashboards["chat"]) || {};
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // wait until the user stops typing before asking the server (smoother, fewer requests)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchSchoolDashboard({
      type: "chat",
      page,
      limit: pageSize,
      status: statusFilter,
      search: debouncedSearch,
    }));
  }, [dispatch, page, statusFilter, debouncedSearch]);

  const tickets = useMemo(() => (data && data.tickets) || [], [data]);
  const isInitialLoading = Boolean(loading && !data);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      if (statusFilter !== "All" && ticket.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(ticket.ticketNumber || "").toLowerCase().includes(q) ||
        String(ticket.subject || "").toLowerCase().includes(q) ||
        String(ticket.category || "").toLowerCase().includes(q) ||
        String(ticket.student || "").toLowerCase().includes(q)
      );
    });
  }, [tickets, search, statusFilter]);

  const statusCounts = useMemo(() => {
    if (data?.statusCounts) return data.statusCounts;
    const counts = {};
    tickets.forEach((t) => {
      if (t.status) counts[t.status] = (counts[t.status] || 0) + 1;
    });
    return counts;
  }, [tickets, data]);

  const statusList = useMemo(() => ["All", ...Object.keys(statusCounts)], [statusCounts]);

  const stats = useMemo(() => {
    const rated = tickets.filter((t) => Number(t.rating) > 0);
    const avg = rated.length ? rated.reduce((sum, t) => sum + Number(t.rating), 0) / rated.length : 0;
    return {
      total: data?.total ?? tickets.length,
      open: data?.open ?? statusCounts["Open"] ?? 0,
      inProgress: data?.inProgress ?? statusCounts["In Progress"] ?? 0,
      resolved: data?.resolved ?? statusCounts["Resolved"] ?? 0,
      avgRating: avg,
      reopened: data?.reopened ?? tickets.filter((t) => t.reopened).length,
    };
  }, [tickets, statusCounts, data]);

  const hasActiveFilter = Boolean(search) || statusFilter !== "All";
  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatusFilter("All");
    setPage(1);
  };

  const refresh = () =>
    dispatch(fetchSchoolDashboard({ type: "chat", page, limit: pageSize, status: statusFilter, search: debouncedSearch }));

  const glassBtn = {
    color: "#fff",
    textTransform: "none",
    fontSize: 11.5,
    fontWeight: 600,
    borderRadius: R,
    px: 1.5,
    bgcolor: "rgba(255,255,255,.16)",
    backdropFilter: "blur(6px)",
    border: "1px solid rgba(255,255,255,.28)",
    transition: `all .25s ${EASE}`,
    "&:hover": { bgcolor: "rgba(255,255,255,.28)", transform: "translateY(-1px)" },
    "&.Mui-disabled": { color: "rgba(255,255,255,.7)" },
  };

  const headCellSx = {
    background: "linear-gradient(90deg,#4f46e5,#7c3aed 45%,#db2777)",
    fontWeight: 700,
    fontSize: 11,
    color: "#fff",
    borderBottom: "none",
    whiteSpace: "nowrap",
    py: 0.9,
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2.5 },
        fontSize: 12,
        background:
          "radial-gradient(900px 500px at 0% 0%, #ede9fe 0%, transparent 60%), radial-gradient(800px 500px at 100% 10%, #cffafe 0%, transparent 55%), radial-gradient(900px 600px at 50% 100%, #fce7f3 0%, transparent 60%), #f8fafc",
      }}
    >
      {/* ---------- Header ---------- */}
      <Card
        sx={{
          ...enter(0),
          mb: 2,
          position: "relative",
          overflow: "hidden",
          color: "#fff",
          borderRadius: R,
          border: "none",
          background: "linear-gradient(120deg, #4f46e5 0%, #7c3aed 40%, #db2777 75%, #f97316 100%)",
          backgroundSize: "220% 220%",
          animation: `${gradientShift} 14s ease-in-out infinite, ${fadeUp} .5s ${EASE} backwards`,
          boxShadow: "0 10px 24px rgba(99,102,241,.28)",
          "@media (prefers-reduced-motion: reduce)": { animation: "none" },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 200,
            height: 200,
            top: -90,
            right: -40,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,255,255,.35), transparent 70%)",
            animation: `${floatA} 9s ease-in-out infinite`,
            pointerEvents: "none",
            ...NO_MOTION,
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 170,
            height: 170,
            bottom: -90,
            left: "35%",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(34,211,238,.4), transparent 70%)",
            animation: `${floatB} 11s ease-in-out infinite`,
            pointerEvents: "none",
            ...NO_MOTION,
          }}
        />
        <CardContent sx={{ position: "relative", p: { xs: 2, md: 2.25 }, "&:last-child": { pb: { xs: 2, md: 2.25 } } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2} flexWrap="wrap">
            <Box>
              <Button
                startIcon={<ArrowBackIcon sx={{ fontSize: 14, transition: `transform .3s ${EASE}` }} />}
                onClick={() => navigate("/school")}
                sx={{ ...glassBtn, mb: 1, py: 0.25, fontSize: 11, "&:hover .MuiSvgIcon-root": { transform: "translateX(-3px)" } }}
              >
                Back to dashboard
              </Button>
              <Stack direction="row" alignItems="center" gap={1.25}>
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: R,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "rgba(255,255,255,.2)",
                    border: "1px solid rgba(255,255,255,.3)",
                    animation: `${popIn} .6s ${EASE} 150ms backwards`,
                    ...NO_MOTION,
                  }}
                >
                  <ChatBubbleOutlineIcon sx={{ fontSize: 19 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, md: 18 }, lineHeight: 1.2 }}>Chat analytics dashboard</Typography>
                  <Typography sx={{ mt: 0.2, fontSize: 11, color: "rgba(255,255,255,.88)" }}>
                    Monitor chat activity, staff performance, and student interactions
                  </Typography>
                </Box>
              </Stack>
            </Box>
            <Button
              size="small"
              disabled={loading}
              startIcon={<RefreshIcon sx={{ fontSize: 15, animation: loading ? `${spin} .9s linear infinite` : "none" }} />}
              onClick={refresh}
              sx={{
                ...glassBtn,
                bgcolor: "#fff",
                color: "#4f46e5",
                fontWeight: 700,
                py: 0.55,
                border: "none",
                boxShadow: "0 4px 12px rgba(15,23,42,.18)",
                "&:hover": { bgcolor: "#f5f3ff", transform: "translateY(-2px)", boxShadow: "0 8px 18px rgba(15,23,42,.24)" },
                "&.Mui-disabled": { bgcolor: "rgba(255,255,255,.85)", color: "#818cf8" },
              }}
            >
              {loading ? "Refreshing" : "Refresh"}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* thin progress bar while data reloads (search / filter / page / refresh) */}
      <Box sx={{ height: 3, mb: 1.5, mt: -1, overflow: "hidden", borderRadius: "2px" }}>
        {loading && data ? (
          <LinearProgress
            sx={{
              height: 3,
              bgcolor: "#e0e7ff",
              "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#4f46e5,#db2777,#f97316)" },
            }}
          />
        ) : null}
      </Box>

      {error && (
        <Box
          sx={{
            mb: 1.5,
            px: 1.5,
            py: 0.9,
            borderRadius: R,
            bgcolor: "#fff1f2",
            color: "#be123c",
            borderLeft: "3px solid #e11d48",
            fontSize: 12,
            fontWeight: 500,
            animation: `${fadeUp} .4s ${EASE}`,
            ...NO_MOTION,
          }}
        >
          {error}
        </Box>
      )}

      {/* ---------- Stat cards ---------- */}
      <Box
        sx={{
          display: "grid",
          gap: 1.25,
          mb: 2,
          gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(6, 1fr)" },
        }}
      >
        <StatCard label="Total chats" value={stats.total} icon={<ChatBubbleOutlineIcon sx={{ fontSize: 17 }} />} from="#6366f1" to="#8b5cf6" delay={60} loading={isInitialLoading} />
        <StatCard label="Open" value={stats.open} icon={<ErrorOutlineIcon sx={{ fontSize: 17 }} />} from="#f59e0b" to="#f97316" delay={110} loading={isInitialLoading} />
        <StatCard label="In progress" value={stats.inProgress} icon={<HourglassEmptyIcon sx={{ fontSize: 17 }} />} from="#0ea5e9" to="#2563eb" delay={160} loading={isInitialLoading} />
        <StatCard label="Resolved" value={stats.resolved} icon={<CheckCircleOutlineIcon sx={{ fontSize: 17 }} />} from="#10b981" to="#14b8a6" delay={210} loading={isInitialLoading} />
        <StatCard label="Avg. rating" value={stats.avgRating} decimals={1} icon={<StarIcon sx={{ fontSize: 17 }} />} from="#ec4899" to="#f43f5e" delay={260} loading={isInitialLoading} />
        <StatCard label="Reopened" value={stats.reopened} icon={<ReplayIcon sx={{ fontSize: 17 }} />} from="#8b5cf6" to="#d946ef" delay={310} loading={isInitialLoading} />
      </Box>

      {/* ---------- Recent chats ---------- */}
      <Card
        sx={{
          ...enter(360),
          overflow: "hidden",
          borderRadius: R,
          border: "1px solid rgba(148,163,184,.2)",
          borderTop: "3px solid #7c3aed",
          boxShadow: "0 6px 20px rgba(79,70,229,.08)",
          bgcolor: "rgba(255,255,255,.94)",
          backdropFilter: "blur(8px)",
        }}
      >
        <CardContent sx={{ p: { xs: 1.5, md: 2 }, "&:last-child": { pb: { xs: 1.5, md: 2 } } }}>
          {/* Toolbar */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.5} flexWrap="wrap" mb={1.25}>
            <Stack direction="row" alignItems="center" gap={1}>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: R,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  background: "linear-gradient(135deg, #6366f1, #ec4899)",
                  boxShadow: "0 3px 8px rgba(99,102,241,.35)",
                }}
              >
                <ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#17233b" }}>Recent chats</Typography>
              <Box
                key={filteredTickets.length}
                sx={{
                  px: 0.9,
                  py: 0.1,
                  borderRadius: "2px",
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: "#4f46e5",
                  bgcolor: "#eef2ff",
                  border: "1px solid #c7d2fe",
                  animation: `${popIn} .3s ${EASE}`,
                  ...NO_MOTION,
                }}
              >
                {filteredTickets.length}
                {hasActiveFilter ? ` of ${tickets.length}` : ""}
              </Box>
            </Stack>

            <TextField
              size="small"
              placeholder="Search student, ticket, or subject"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 16, color: "#6366f1" }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" aria-label="Clear search" onClick={() => setSearch("")} sx={{ p: 0.25, borderRadius: R }}>
                      <CloseIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={{
                width: "100%",
                maxWidth: 300,
                transition: `max-width .4s ${EASE}`,
                "&:focus-within": { maxWidth: 400 },
                "& .MuiInputBase-input": { fontSize: 12, py: "6.5px" },
                "& .MuiOutlinedInput-root": {
                  borderRadius: R,
                  bgcolor: "#f8fafc",
                  transition: "background .25s ease, box-shadow .25s ease",
                  "& fieldset": { borderColor: "#e2e8f0", transition: "border-color .25s ease" },
                  "&:hover fieldset": { borderColor: "#a5b4fc" },
                  "&.Mui-focused": { bgcolor: "#fff", boxShadow: "0 0 0 3px rgba(99,102,241,.15)" },
                  "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: 1 },
                },
              }}
            />
          </Stack>

          {/* Status filter chips */}
          <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1.5} alignItems="center">
            {statusList.map((s) => {
              const active = statusFilter === s;
              const tone = s === "All" ? { color: "#4f46e5", bg: "#eef2ff" } : statusStyle(s);
              const count = s === "All" ? (data?.total ?? tickets.length) : (statusCounts[s] || 0);
              return (
                <Box
                  key={s}
                  component="button"
                  type="button"
                  onClick={() => { setStatusFilter(s); setPage(1); }}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.75,
                    px: 1.1,
                    py: 0.4,
                    fontFamily: "inherit",
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: "pointer",
                    borderRadius: R,
                    border: `1px solid ${active ? tone.color : `${tone.color}33`}`,
                    color: active ? "#fff" : tone.color,
                    bgcolor: active ? tone.color : tone.bg,
                    boxShadow: active ? `0 4px 12px ${tone.color}55` : "none",
                    transition: `all .25s ${EASE}`,
                    "&:hover": { transform: "translateY(-1px)", boxShadow: `0 4px 12px ${tone.color}40` },
                    "&:active": { transform: "scale(.97)" },
                    "&:focus-visible": { outline: `2px solid ${tone.color}`, outlineOffset: 2 },
                  }}
                >
                  {s}
                  <Box
                    component="span"
                    sx={{
                      px: 0.6,
                      borderRadius: "2px",
                      fontSize: 10,
                      lineHeight: "16px",
                      bgcolor: active ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.8)",
                      transition: "background .25s ease",
                    }}
                  >
                    {count}
                  </Box>
                </Box>
              );
            })}
            {hasActiveFilter && (
              <Button
                size="small"
                onClick={clearFilters}
                startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                sx={{
                  textTransform: "none", fontSize: 11, fontWeight: 600, borderRadius: R, py: 0.3, px: 1,
                  color: "#e11d48", border: "1px solid #fecdd3", bgcolor: "#fff",
                  "&:hover": { bgcolor: "#fff1f2" },
                }}
              >
                Clear
              </Button>
            )}
          </Stack>

          {/* Table */}
          <Box
            sx={{
              overflow: "auto",
              maxHeight: 560,
              borderRadius: R,
              border: "1px solid #eef2f7",
              "&::-webkit-scrollbar": { height: 8, width: 8 },
              "&::-webkit-scrollbar-thumb": { background: "linear-gradient(135deg,#a5b4fc,#f9a8d4)", borderRadius: "3px" },
              "&::-webkit-scrollbar-track": { background: "#f8fafc" },
            }}
          >
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  {["Ticket", "Subject", "Category", "Student", "Grade", "Section", "Assigned to", "Status", "Rating", "TAT", "Reopened", "Created", "Action"].map((h) => (
                    <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody key={statusFilter}>
                {isInitialLoading &&
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={`sk-${i}`}>
                      <TableCell colSpan={13} sx={{ py: 1 }}>
                        <Skeleton variant="rectangular" sx={{ borderRadius: R }} height={22} animation="wave" />
                      </TableCell>
                    </TableRow>
                  ))}

                {!isInitialLoading &&
                  filteredTickets.map((ticket, index) => {
                    const st = statusStyle(ticket.status);
                    const [g1, g2] = AVATAR_GRADIENTS[hashOf(ticket.student) % AVATAR_GRADIENTS.length];
                    const cat = CATEGORY_TINTS[hashOf(ticket.category) % CATEGORY_TINTS.length];
                    return (
                      <TableRow
                        key={ticket.id || `${ticket.ticketNumber}-${index}`}
                        sx={{
                          animation: `${rowIn} .4s ${EASE} ${Math.min(index * 30, 400)}ms backwards`,
                          ...NO_MOTION,
                          transition: "background .2s ease",
                          "& td": { fontSize: 11.5, color: "#475569", borderBottom: "1px solid #f1f5f9", py: 0.8 },
                          "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                          "&:hover": { background: "linear-gradient(90deg, #eef2ff, #fdf4ff 60%, #fff)" },
                          "& td:first-of-type": { boxShadow: "inset 3px 0 0 transparent", transition: "box-shadow .2s ease" },
                          "&:hover td:first-of-type": { boxShadow: "inset 3px 0 0 #6366f1" },
                          "&:last-child td": { borderBottom: 0 },
                        }}
                      >
                        <TableCell>
                          <Box component="span" sx={tagSx("#4f46e5", "#eef2ff")}>
                            {ticket.ticketNumber || "-"}
                          </Box>
                        </TableCell>

                        <TableCell sx={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#1e293b !important", fontWeight: 500 }} title={ticket.subject}>
                          {ticket.subject || "-"}
                        </TableCell>

                        <TableCell>
                          {ticket.category ? (
                            <Box component="span" sx={tagSx(cat.color, cat.bg, { fontWeight: 600 })}>
                              {ticket.category}
                            </Box>
                          ) : (
                            "-"
                          )}
                        </TableCell>

                        <TableCell>
                          <Stack direction="row" alignItems="center" gap={0.9}>
                            <Box
                              sx={{
                                width: 24,
                                height: 24,
                                flexShrink: 0,
                                borderRadius: "2px",
                                display: "grid",
                                placeItems: "center",
                                fontSize: 9.5,
                                fontWeight: 700,
                                color: "#fff",
                                background: `linear-gradient(135deg, ${g1}, ${g2})`,
                                boxShadow: `0 2px 6px ${g1}55`,
                              }}
                            >
                              {initialsOf(ticket.student)}
                            </Box>
                            <Box component="span" sx={{ fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap" }}>
                              {ticket.student || "-"}
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell>{ticket.grade || "-"}</TableCell>

                        <TableCell>
                          {ticket.section ? (
                            <Box component="span" sx={tagSx("#475569", "#f1f5f9", { fontWeight: 600 })}>
                              {ticket.section}
                            </Box>
                          ) : (
                            "-"
                          )}
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>{ticket.assignedTo || "-"}</TableCell>

                        <TableCell>
                          {ticket.status ? (
                            <Box component="span" sx={tagSx(st.color, st.bg, { gap: 0.6 })}>
                              <Box
                                component="span"
                                sx={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: "50%",
                                  bgcolor: st.color,
                                  animation: ticket.status === "Open" || ticket.status === "In Progress" ? `${dotPulse} 1.8s ease-in-out infinite` : "none",
                                  ...NO_MOTION,
                                }}
                              />
                              {ticket.status}
                            </Box>
                          ) : (
                            "-"
                          )}
                        </TableCell>

                        <TableCell>
                          {ticket.rating ? (
                            <Box component="span" sx={tagSx("#b45309", "#fffbeb", { gap: 0.4 })}>
                              <StarIcon sx={{ fontSize: 12, color: "#f59e0b" }} />
                              {ticket.rating}
                            </Box>
                          ) : (
                            "-"
                          )}
                        </TableCell>

                        <TableCell>
                          {ticket.tat ? (
                            <Box component="span" sx={tagSx("#0e7490", "#ecfeff", { gap: 0.4, fontWeight: 600 })}>
                              <AccessTimeIcon sx={{ fontSize: 12 }} />
                              {ticket.tat}
                            </Box>
                          ) : (
                            "-"
                          )}
                        </TableCell>

                        <TableCell>
                          {ticket.reopened ? (
                            <Box component="span" sx={tagSx("#be123c", "#fff1f2")}>
                              Yes
                            </Box>
                          ) : (
                            <Box component="span" sx={{ color: "#94a3b8" }}>
                              No
                            </Box>
                          )}
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(ticket.createdAt)}
                          <br />
                          <span style={{ fontSize: 10, color: "#94a3b8" }}>{formatTime(ticket.createdAt)}</span>
                        </TableCell>

                        <TableCell>
                          <Button
                            size="small"
                            startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 13 }} />}
                            sx={{
                              minWidth: 0,
                              px: 1.1,
                              py: 0.25,
                              fontSize: 10.5,
                              fontWeight: 700,
                              textTransform: "none",
                              color: "#fff",
                              borderRadius: R,
                              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                              boxShadow: "0 3px 8px rgba(99,102,241,.3)",
                              transition: `all .25s ${EASE}`,
                              "& .MuiButton-startIcon": { mr: 0.5, ml: 0 },
                              "&:hover": {
                                background: "linear-gradient(135deg, #4f46e5, #db2777)",
                                transform: "translateY(-1px)",
                                boxShadow: "0 6px 14px rgba(124,58,237,.38)",
                              },
                              "&:active": { transform: "scale(.96)" },
                            }}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                {!isInitialLoading && filteredTickets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={13} align="center" sx={{ py: 6, borderBottom: 0 }}>
                      <Box sx={{ animation: `${popIn} .45s ${EASE}`, ...NO_MOTION }}>
                        <Box
                          sx={{
                            mx: "auto",
                            mb: 1.25,
                            width: 48,
                            height: 48,
                            borderRadius: R,
                            display: "grid",
                            placeItems: "center",
                            color: "#6366f1",
                            background: "linear-gradient(135deg, #eef2ff, #fce7f3)",
                          }}
                        >
                          <InboxOutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Typography sx={{ fontWeight: 700, fontSize: 12.5, color: "#334155" }}>No chats found</Typography>
                        <Typography sx={{ mt: 0.25, fontSize: 11, color: "#94a3b8" }}>
                          {hasActiveFilter ? "Try a different search or status." : "New chats will show up here."}
                        </Typography>
                        {hasActiveFilter && (
                          <Button
                            size="small"
                            onClick={clearFilters}
                            sx={{ mt: 1.25, textTransform: "none", fontSize: 11.5, fontWeight: 700, color: "#4f46e5", borderRadius: R, bgcolor: "#eef2ff", px: 1.5, "&:hover": { bgcolor: "#e0e7ff" } }}
                          >
                            Clear filters
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>

          <Stack direction="row" justifyContent="space-between" alignItems="center" mt={1.5} flexWrap="wrap" gap={1}>
            <Typography sx={{ fontSize: 11, color: "#64748b" }}>
              Total <b style={{ color: "#4f46e5" }}>{data?.pagination?.total ?? filteredTickets.length}</b> chats
            </Typography>
            <Pagination
              count={data?.pagination?.totalPages || 1}
              page={data?.pagination?.page || page}
              onChange={(_, nextPage) => setPage(nextPage)}
              size="small"
              shape="rounded"
              sx={{
                "& .MuiPaginationItem-root": { borderRadius: R, fontSize: 11.5, minWidth: 26, height: 26, transition: "all .2s ease" },
                "& .Mui-selected": { background: "linear-gradient(90deg,#4f46e5,#7c3aed)", color: "#fff", "&:hover": { background: "linear-gradient(90deg,#4338ca,#6d28d9)" } },
              }}
            />
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}