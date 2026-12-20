import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  IconButton,
  LinearProgress,
  Pagination,
  InputAdornment,
  MenuItem,
  Select,
  Skeleton,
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
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BarChartIcon from "@mui/icons-material/BarChart";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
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
const growY = keyframes`
  from { transform: scaleY(0); }
  to   { transform: scaleY(1); }
`;
const growX = keyframes`
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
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

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, ...NO_MOTION });

const R = "3px"; // one small corner radius for the whole page

/* ---------- Config ---------- */
const ranges = [
  { value: 7, label: "Last 7 days" },
  { value: 30, label: "Last 30 days" },
  { value: 90, label: "Last 90 days" },
];

// [key, label, Icon, gradientFrom, gradientTo]
const cards = [
  ["totalUsers", "Total users", PeopleOutlineIcon, "#6366f1", "#8b5cf6"],
  ["active", "Active", CheckCircleOutlineIcon, "#10b981", "#65a30d"],
  ["inactive", "Inactive", WarningAmberIcon, "#f43f5e", "#ef4444"],
  ["activeToday", "Active today", ShowChartIcon, "#0ea5e9", "#2563eb"],
  ["neverLoggedIn", "Never logged in", WarningAmberIcon, "#f97316", "#f59e0b"],
];

const BAR_GRADIENTS = [
  ["#6366f1", "#a78bfa"],
  ["#0ea5e9", "#67e8f9"],
  ["#10b981", "#6ee7b7"],
  ["#f59e0b", "#fcd34d"],
  ["#ec4899", "#f9a8d4"],
  ["#8b5cf6", "#d8b4fe"],
];
const AVATAR_GRADIENTS = [
  ["#6366f1", "#8b5cf6"],
  ["#ec4899", "#f43f5e"],
  ["#0ea5e9", "#06b6d4"],
  ["#10b981", "#14b8a6"],
  ["#f59e0b", "#f97316"],
  ["#8b5cf6", "#d946ef"],
];
const ROLE_TINTS = [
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
const utilTone = (pct) => (pct >= 70 ? ["#10b981", "#84cc16"] : pct >= 40 ? ["#f59e0b", "#f97316"] : ["#f43f5e", "#ef4444"]);

const date = (value) => (value ? new Date(value).toLocaleDateString() : "-");

/* ---------- Count-up hook ---------- */
function useCountUp(target, duration = 800) {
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
  return Math.round(val);
}

/* ---------- Stat card ---------- */
function StatCard({ label, value, Icon, from, to, delay, loading, footer, onClick, active }) {
  const numeric = Number.isFinite(Number(value)) && value !== null && value !== undefined && value !== "";
  const shown = useCountUp(numeric ? Number(value) : 0);
  return (
    <Card
      onClick={onClick}
      sx={{
        ...enter(delay),
        position: "relative",
        overflow: "hidden",
        minHeight: 84,
        borderRadius: R,
        cursor: onClick ? "pointer" : "default",
        border: `1px solid ${active ? from : "rgba(148,163,184,.18)"}`,
        boxShadow: active ? `0 6px 16px ${from}40` : `0 3px 10px ${from}14`,
        background: `linear-gradient(135deg, #ffffff 55%, ${from}14 100%)`,
        transition: `transform .3s ${EASE}, box-shadow .3s ${EASE}, border-color .2s ease`,
        "&:hover": { transform: "translateY(-3px)", boxShadow: `0 10px 22px ${from}30` },
      }}
    >
      <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: `linear-gradient(180deg, ${from}, ${to})` }} />
      <CardContent sx={{ p: 1.5, pl: 2.25, "&:last-child": { pb: 1.5 } }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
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
                {numeric ? shown : "-"}
              </Typography>
            )}
            {footer}
          </Box>
          <Box
            sx={{
              flexShrink: 0,
              width: 30,
              height: 30,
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
            <Icon sx={{ fontSize: 17 }} />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

/* ---------- Small shared bits ---------- */
const selectMenuProps = {
  PaperProps: {
    sx: {
      mt: 0.5,
      borderRadius: R,
      maxHeight: 280,
      boxShadow: "0 10px 26px rgba(15,23,42,.14)",
      "& .MuiMenuItem-root": { fontSize: 12, minHeight: 30, transition: "background .2s ease" },
      "& .MuiMenuItem-root.Mui-selected": { bgcolor: "#eef2ff", color: "#4338ca", fontWeight: 600 },
    },
  },
};

const filterSelectSx = {
  fontSize: 12,
  borderRadius: R,
  bgcolor: "#fff",
  transition: "box-shadow .25s ease, background .25s ease",
  "& fieldset": { borderColor: "#e2e8f0", transition: "border-color .25s ease" },
  "&:hover fieldset": { borderColor: "#a5b4fc" },
  "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,.15)" },
  "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: 1 },
  "& .MuiSelect-select": { py: "7px" },
};

const pill = (bg, color, extra = {}) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 0.6,
  px: 0.9,
  py: 0.2,
  borderRadius: "2px",
  fontSize: 10.5,
  fontWeight: 700,
  whiteSpace: "nowrap",
  bgcolor: bg,
  color,
  border: `1px solid ${color}22`,
  ...extra,
});

// Tiny label above a filter control
function FilterField({ label, color = "#6366f1", children, sx }) {
  return (
    <Box sx={sx}>
      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color, mb: 0.4 }}>{label}</Typography>
      {children}
    </Box>
  );
}

export default function UserActivityDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const state = useSelector((root) => root.schoolDashboards["user-activity"]);
  const data = state?.data || {};
  const [days, setDays] = useState(7);
  const [tab, setTab] = useState(0);
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const pagination = data.pagination || { page: 1, totalPages: 1, totalRecords: 0 };

  // wait until the user stops typing before asking the server (smoother, fewer requests)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = () =>
    dispatch(fetchSchoolDashboard({ type: "user-activity", days, page, limit, search: debouncedSearch, role, status }));
  useEffect(() => {
    load();
  }, [dispatch, days, page, debouncedSearch, role, status]);

  useEffect(() => {
    setPage(1);
  }, [days, debouncedSearch, role, status]);

  useEffect(() => {
    if (pagination.totalPages && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [pagination.totalPages, page]);

  const users = data.users || [];
  const roles = data.roleOptions || [];
  const statusOptions = data.statusOptions || [];
  const daily = data.dailyActivity || [];
  const dailyMax = Math.max(...daily.map((item) => item.count), 1);
  const dailyPeak = daily.length ? Math.max(...daily.map((item) => item.count)) : 0;
  const dailyAvg = daily.length ? Math.round(daily.reduce((s, i) => s + (i.count || 0), 0) / daily.length) : 0;
  const dense = daily.length > 31;
  const roleRows = data.roleWiseUtilization || [];

  const isInitialLoading = Boolean(state?.loading && !state.data);
  const isRefreshing = Boolean(state?.loading);
  const utilization = data.totalUsers ? Math.round((data.active / data.totalUsers) * 100) : null;
  const isEmpty = (tab === 0 && !users.length) || (tab === 1 && !roleRows.length);
  const filtersActive = role !== "all" || status !== "all" || Boolean(search);

  const clearFilters = () => {
    setRole("all");
    setStatus("all");
    setSearch("");
    setDebouncedSearch("");
    setPage(1);
  };

  // clicking the Active / Inactive card filters the users table
  const cardStatus = { active: "Active", inactive: "Inactive" };
  const cardClick = (key) => {
    const target = cardStatus[key];
    if (!target || !statusOptions.includes(target)) return undefined;
    return () => {
      setStatus(status === target ? "all" : target);
      setPage(1);
      setTab(0);
    };
  };

  const glassBtn = {
    color: "#fff",
    textTransform: "none",
    fontSize: 11,
    fontWeight: 600,
    borderRadius: R,
    px: 1.5,
    py: 0.25,
    bgcolor: "rgba(255,255,255,.16)",
    backdropFilter: "blur(6px)",
    border: "1px solid rgba(255,255,255,.28)",
    transition: `all .25s ${EASE}`,
    "&:hover": { bgcolor: "rgba(255,255,255,.28)", transform: "translateY(-1px)" },
  };

  const headCellSx = {
    background: "linear-gradient(90deg,#0ea5e9,#4f46e5 45%,#9333ea 80%,#ec4899)",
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
          "radial-gradient(900px 500px at 100% 0%, #e0f2fe 0%, transparent 60%), radial-gradient(800px 500px at 0% 15%, #ede9fe 0%, transparent 55%), radial-gradient(900px 600px at 50% 100%, #dcfce7 0%, transparent 60%), #f8fafc",
      }}
    >
      {/* ---------- Header ---------- */}
      <Card
        sx={{
          mb: 2,
          position: "relative",
          overflow: "hidden",
          color: "#fff",
          borderRadius: R,
          border: "none",
          background: "linear-gradient(120deg, #0ea5e9 0%, #4f46e5 40%, #9333ea 75%, #ec4899 100%)",
          backgroundSize: "220% 220%",
          animation: `${gradientShift} 14s ease-in-out infinite, ${fadeUp} .5s ${EASE} backwards`,
          boxShadow: "0 10px 24px rgba(79,70,229,.28)",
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
            background: "radial-gradient(circle, rgba(74,222,128,.4), transparent 70%)",
            animation: `${floatB} 11s ease-in-out infinite`,
            pointerEvents: "none",
            ...NO_MOTION,
          }}
        />
        <Box sx={{ position: "relative", px: { xs: 2, md: 2.25 }, py: { xs: 2, md: 2 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2} flexWrap="wrap">
            <Box>
              <Button
                startIcon={<ArrowBackIcon sx={{ fontSize: 14, transition: `transform .3s ${EASE}` }} />}
                onClick={() => navigate("/school")}
                sx={{ ...glassBtn, mb: 1, "&:hover": { ...glassBtn["&:hover"], "& .MuiSvgIcon-root": { transform: "translateX(-3px)" } } }}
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
                  <PeopleOutlineIcon sx={{ fontSize: 19 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, md: 18 }, lineHeight: 1.2 }}>User activity dashboard</Typography>
                  <Typography sx={{ mt: 0.2, fontSize: 11, color: "rgba(255,255,255,.88)" }}>Monitor user engagement and ERP utilization</Typography>
                </Box>
              </Stack>
            </Box>

            <Stack direction="row" alignItems="center" gap={1}>
              <Select
                size="small"
                value={days}
                onChange={(event) => setDays(event.target.value)}
                MenuProps={selectMenuProps}
                sx={{
                  minWidth: 130,
                  bgcolor: "#fff",
                  color: "#4338ca",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: R,
                  boxShadow: "0 4px 12px rgba(15,23,42,.16)",
                  transition: `transform .25s ${EASE}, box-shadow .25s ${EASE}`,
                  "& fieldset": { border: 0 },
                  "& .MuiSelect-select": { py: "7px" },
                  "&:hover": { transform: "translateY(-1px)", boxShadow: "0 8px 18px rgba(15,23,42,.22)" },
                }}
              >
                {ranges.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
              <IconButton
                onClick={load}
                disabled={isRefreshing}
                aria-label="Refresh"
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: R,
                  color: "#fff",
                  bgcolor: "rgba(255,255,255,.2)",
                  border: "1px solid rgba(255,255,255,.3)",
                  transition: `all .25s ${EASE}`,
                  "&:hover": { bgcolor: "rgba(255,255,255,.32)", transform: "translateY(-1px)" },
                  "&.Mui-disabled": { color: "rgba(255,255,255,.75)" },
                }}
              >
                <RefreshIcon sx={{ fontSize: 17, animation: isRefreshing ? `${spin} .9s linear infinite` : "none" }} />
              </IconButton>
            </Stack>
          </Stack>
        </Box>
      </Card>

      {/* thin progress bar while data reloads */}
      <Box sx={{ height: 3, mb: 1.5, mt: -1, overflow: "hidden", borderRadius: "2px" }}>
        {isRefreshing && state?.data ? (
          <LinearProgress
            sx={{
              height: 3,
              bgcolor: "#e0e7ff",
              "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#0ea5e9,#4f46e5,#ec4899)" },
            }}
          />
        ) : null}
      </Box>

      {state?.error && (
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
          {state.error}
        </Box>
      )}

      {/* ---------- Stat cards ---------- */}
      <Box sx={{ display: "grid", gap: 1.25, mb: 2, gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(5, 1fr)" } }}>
        {cards.map(([key, label, Icon, from, to], i) => {
          const onClick = cardClick(key);
          return (
            <StatCard
              key={key}
              label={label}
              value={data[key]}
              Icon={Icon}
              from={from}
              to={to}
              delay={60 + i * 50}
              loading={isInitialLoading}
              onClick={onClick}
              active={Boolean(onClick) && status === cardStatus[key]}
              footer={
                key === "active" && !isInitialLoading ? (
                  <Box sx={{ mt: 0.6 }}>
                    <Box sx={{ height: 4, borderRadius: "2px", bgcolor: "#e2f5ea", overflow: "hidden" }}>
                      <Box
                        sx={{
                          height: "100%",
                          width: `${utilization || 0}%`,
                          borderRadius: "2px",
                          transformOrigin: "left",
                          background: `linear-gradient(90deg, ${from}, ${to})`,
                          animation: `${growX} .9s ${EASE} .5s backwards`,
                          ...NO_MOTION,
                        }}
                      />
                    </Box>
                    <Typography sx={{ mt: 0.3, fontSize: 10, color: "#64748b" }}>{utilization !== null ? `${utilization}% utilization` : "-"}</Typography>
                  </Box>
                ) : null
              }
            />
          );
        })}
      </Box>

      {/* ---------- Daily active users ---------- */}
      <Card
        sx={{
          ...enter(320),
          mb: 2,
          borderRadius: R,
          border: "1px solid rgba(148,163,184,.2)",
          borderTop: "3px solid #0ea5e9",
          boxShadow: "0 6px 20px rgba(79,70,229,.08)",
          bgcolor: "rgba(255,255,255,.94)",
          backdropFilter: "blur(8px)",
        }}
      >
        <CardContent sx={{ p: { xs: 1.5, md: 2 }, "&:last-child": { pb: { xs: 1.5, md: 2 } } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1.5} flexWrap="wrap">
            <Stack direction="row" alignItems="center" gap={1}>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: R,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
                  boxShadow: "0 3px 8px rgba(14,165,233,.35)",
                }}
              >
                <BarChartIcon sx={{ fontSize: 15 }} />
              </Box>
              <Typography sx={{ fontSize: 13, color: "#17233b", fontWeight: 800 }}>Daily active users</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
              {daily.length > 0 && (
                <>
                  <Box component="span" sx={pill("#ecfdf5", "#059669")}>
                    Peak {dailyPeak}
                  </Box>
                  <Box component="span" sx={pill("#eff6ff", "#2563eb")}>
                    Avg {dailyAvg}
                  </Box>
                </>
              )}
              <Box component="span" sx={pill("#f5f3ff", "#7c3aed")}>
                Last {data.days || days} days
              </Box>
            </Stack>
          </Stack>

          <Box
            sx={{
              mt: 1.25,
              overflowX: "auto",
              pb: 0.5,
              "&::-webkit-scrollbar": { height: 6 },
              "&::-webkit-scrollbar-thumb": { background: "linear-gradient(135deg,#a5b4fc,#f9a8d4)", borderRadius: "3px" },
            }}
          >
            {isInitialLoading ? (
              <Skeleton variant="rectangular" sx={{ borderRadius: R }} height={150} animation="wave" />
            ) : daily.length === 0 ? (
              <Box sx={{ py: 5, textAlign: "center", color: "#94a3b8", fontSize: 12 }}>No activity in this period</Box>
            ) : (
              <Stack
                key={data.days || days}
                direction="row"
                alignItems="flex-end"
                justifyContent={dense ? "flex-start" : "space-around"}
                sx={{
                  height: 150,
                  minWidth: dense ? daily.length * 22 : "auto",
                  backgroundImage: "repeating-linear-gradient(to top, #eef2f7 0, #eef2f7 1px, transparent 1px, transparent 36px)",
                  backgroundPosition: "0 -18px",
                  borderRadius: R,
                }}
              >
                {daily.map((item, index) => {
                  const [c1, c2] = BAR_GRADIENTS[index % BAR_GRADIENTS.length];
                  const barH = Math.max((item.count / dailyMax) * 100, 4);
                  const isPeak = item.count === dailyPeak && dailyPeak > 0;
                  return (
                    <Box
                      key={item._id}
                      title={`${item._id}: ${item.count}`}
                      sx={{
                        textAlign: "center",
                        flex: dense ? "0 0 22px" : "0 1 auto",
                        cursor: "default",
                        "&:hover .bar": { filter: "brightness(1.08) saturate(1.2)", transform: "scaleY(1.04)" },
                      }}
                    >
                      <Typography sx={{ fontSize: 10, fontWeight: isPeak ? 800 : 600, color: isPeak ? c1 : "#475569" }}>{item.count}</Typography>
                      <Box
                        className="bar"
                        sx={{
                          mx: "auto",
                          width: dense ? 12 : 26,
                          height: `${barH}px`,
                          borderRadius: "3px 3px 0 0",
                          transformOrigin: "bottom",
                          background: `linear-gradient(180deg, ${c1}, ${c2})`,
                          boxShadow: isPeak ? `0 5px 12px ${c1}55` : "none",
                          animation: `${growY} .8s ${EASE} ${Math.min(index * 45, 700)}ms backwards`,
                          transition: `filter .25s ease, transform .25s ${EASE}`,
                          ...NO_MOTION,
                        }}
                      />
                      <Typography sx={{ fontSize: 9, color: "#94a3b8", mt: 0.25, visibility: dense && index % 5 !== 0 ? "hidden" : "visible" }}>
                        {String(item._id).slice(5)}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* ---------- Users / Role-wise ---------- */}
      <Card
        sx={{
          ...enter(400),
          overflow: "hidden",
          borderRadius: R,
          border: "1px solid rgba(148,163,184,.2)",
          borderTop: "3px solid #9333ea",
          boxShadow: "0 6px 20px rgba(79,70,229,.08)",
          bgcolor: "rgba(255,255,255,.94)",
          backdropFilter: "blur(8px)",
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          sx={{
            px: 1.5,
            minHeight: 40,
            borderBottom: "1px solid #eef2f7",
            "& .MuiTabs-indicator": { height: 3, borderRadius: "2px 2px 0 0", background: "linear-gradient(90deg, #6366f1, #ec4899)" },
            "& .MuiTab-root": {
              textTransform: "none",
              fontSize: 12,
              fontWeight: 600,
              minHeight: 40,
              color: "#64748b",
              transition: "color .25s ease, background .25s ease",
              "&:hover": { color: "#4f46e5" },
              "&.Mui-selected": { color: "#4f46e5" },
            },
          }}
        >
          <Tab
            label={
              <Stack direction="row" alignItems="center" gap={0.75}>
                Users
                <Box component="span" sx={{ px: 0.7, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4f46e5", fontSize: 10, fontWeight: 700 }}>
                  {pagination.totalRecords || 0}
                </Box>
              </Stack>
            }
          />
          <Tab
            label={
              <Stack direction="row" alignItems="center" gap={0.75}>
                Role-wise utilization
                <Box component="span" sx={{ px: 0.7, borderRadius: "2px", bgcolor: "#fdf2f8", color: "#db2777", fontSize: 10, fontWeight: 700 }}>
                  {roleRows.length}
                </Box>
              </Stack>
            }
          />
        </Tabs>

        <Collapse in={tab === 0} timeout={300}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", md: "1fr 1fr 1.5fr auto" },
              gap: 1.25,
              alignItems: "end",
              m: 1.5,
              mb: 0.5,
              p: 1.25,
              borderRadius: R,
              bgcolor: "#f8f9ff",
              border: "1px solid #e0e7ff",
            }}
          >
            <FilterField label="Role" color="#6366f1">
              <Select fullWidth size="small" value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }} displayEmpty MenuProps={selectMenuProps} sx={filterSelectSx}>
                <MenuItem value="all">All roles</MenuItem>
                {roles.map((item) => (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </FilterField>
            <FilterField label="Status" color="#10b981">
              <Select fullWidth size="small" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} displayEmpty MenuProps={selectMenuProps} sx={filterSelectSx}>
                <MenuItem value="all">All statuses</MenuItem>
                {statusOptions.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
              </Select>
            </FilterField>
            <FilterField label="Search" color="#ec4899" sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search name or username"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: "#6366f1" }} />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <IconButton size="small" aria-label="Clear search" onClick={() => { setSearch(""); setPage(1); }} sx={{ p: 0.25, borderRadius: R }}>
                        <CloseIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={{
                  "& .MuiInputBase-input": { fontSize: 12, py: "6.5px" },
                  "& .MuiOutlinedInput-root": {
                    borderRadius: R,
                    bgcolor: "#fff",
                    transition: "background .25s ease, box-shadow .25s ease",
                    "& fieldset": { borderColor: "#e2e8f0", transition: "border-color .25s ease" },
                    "&:hover fieldset": { borderColor: "#a5b4fc" },
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,.15)" },
                    "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: 1 },
                  },
                }}
              />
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
        </Collapse>

        <Box
          sx={{
            m: 1.5,
            overflow: "auto",
            maxHeight: 520,
            borderRadius: R,
            border: "1px solid #eef2f7",
            "&::-webkit-scrollbar": { height: 8, width: 8 },
            "&::-webkit-scrollbar-thumb": { background: "linear-gradient(135deg,#a5b4fc,#f9a8d4)", borderRadius: "3px" },
          }}
        >
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                {(tab === 0 ? ["User", "Role", "Last login", "Status"] : ["Role", "Total", "Active", "Utilization"]).map((item) => (
                  <TableCell key={item} sx={headCellSx}>{item}</TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody key={tab}>
              {isInitialLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    <TableCell colSpan={4} sx={{ py: 1 }}>
                      <Skeleton variant="rectangular" sx={{ borderRadius: R }} height={22} animation="wave" />
                    </TableCell>
                  </TableRow>
                ))}

              {!isInitialLoading &&
                tab === 0 &&
                users.map((item, index) => {
                  const [g1, g2] = AVATAR_GRADIENTS[hashOf(item.user) % AVATAR_GRADIENTS.length];
                  const tint = ROLE_TINTS[hashOf(item.role) % ROLE_TINTS.length];
                  const isActive = item.status === "Active";
                  const isInactive = item.status === "Inactive";
                  return (
                    <TableRow
                      key={item._id || index}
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
                            {initialsOf(item.user)}
                          </Box>
                          <Box component="span" sx={{ fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap" }}>
                            {item.user || "-"}
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        {item.role ? (
                          <Box component="span" sx={pill(tint.bg, tint.color, { fontWeight: 600 })}>
                            {item.role}
                          </Box>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{date(item.createdAt)}</TableCell>
                      <TableCell>
                        {item.status ? (
                          <Box component="span" sx={pill(isActive ? "#d1fae5" : isInactive ? "#ffe4e6" : "#f1f5f9", isActive ? "#059669" : isInactive ? "#e11d48" : "#475569")}>
                            <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "currentColor" }} />
                            {isActive ? "Active" : isInactive ? "Inactive" : item.status}
                          </Box>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}

              {!isInitialLoading &&
                tab === 1 &&
                roleRows.map((item, index) => {
                  const tint = ROLE_TINTS[hashOf(item.role) % ROLE_TINTS.length];
                  const pct = item.total ? Math.round((item.active / item.total) * 100) : 0;
                  const [t1, t2] = utilTone(pct);
                  return (
                    <TableRow
                      key={item.role}
                      sx={{
                        animation: `${rowIn} .4s ${EASE} ${Math.min(index * 40, 400)}ms backwards`,
                        ...NO_MOTION,
                        transition: "background .2s ease",
                        "& td": { fontSize: 11.5, color: "#475569", borderBottom: "1px solid #f1f5f9", py: 0.9 },
                        "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                        "&:hover": { background: "linear-gradient(90deg, #eef2ff, #fdf4ff 60%, #fff)" },
                        "&:last-child td": { borderBottom: 0 },
                      }}
                    >
                      <TableCell>
                        {item.role ? (
                          <Box component="span" sx={pill(tint.bg, tint.color, { fontWeight: 600 })}>
                            {item.role}
                          </Box>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#1e293b !important" }}>{item.total || 0}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#059669 !important" }}>{item.active || 0}</TableCell>
                      <TableCell sx={{ minWidth: 160 }}>
                        <Stack direction="row" alignItems="center" gap={1}>
                          <Box sx={{ flex: 1, height: 6, borderRadius: "2px", bgcolor: "#f1f5f9", overflow: "hidden" }}>
                            <Box
                              sx={{
                                height: "100%",
                                width: `${pct}%`,
                                borderRadius: "2px",
                                transformOrigin: "left",
                                background: `linear-gradient(90deg, ${t1}, ${t2})`,
                                animation: `${growX} .9s ${EASE} ${Math.min(index * 60, 500) + 150}ms backwards`,
                                ...NO_MOTION,
                              }}
                            />
                          </Box>
                          <Box component="span" sx={{ minWidth: 32, fontWeight: 700, fontSize: 11, color: t1 }}>
                            {pct}%
                          </Box>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}

              {!isInitialLoading && isEmpty && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 5, borderBottom: 0 }}>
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
                      <Typography sx={{ fontWeight: 700, fontSize: 12.5, color: "#334155" }}>No data</Typography>
                      <Typography sx={{ mt: 0.25, fontSize: 11, color: "#94a3b8" }}>
                        {tab === 0 && filtersActive ? "Try changing the search or filters." : "Nothing to show for this period yet."}
                      </Typography>
                      {tab === 0 && filtersActive && (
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

        {tab === 0 && (
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ px: 1.5, pb: 1.25 }}>
            <Typography sx={{ fontSize: 11, color: "#64748b" }}>
              <b style={{ color: "#4f46e5" }}>{pagination.totalRecords}</b> users
            </Typography>
            <Pagination
              size="small"
              shape="rounded"
              count={pagination.totalPages || 1}
              page={pagination.page || page}
              onChange={(_, nextPage) => setPage(nextPage)}
              disabled={isRefreshing}
              sx={{
                "& .MuiPaginationItem-root": { borderRadius: R, fontSize: 11.5, minWidth: 26, height: 26, transition: "all .2s ease" },
                "& .Mui-selected": { background: "linear-gradient(90deg,#4f46e5,#9333ea)", color: "#fff", "&:hover": { background: "linear-gradient(90deg,#4338ca,#7e22ce)" } },
              }}
            />
          </Stack>
        )}
      </Card>
    </Box>
  );
}