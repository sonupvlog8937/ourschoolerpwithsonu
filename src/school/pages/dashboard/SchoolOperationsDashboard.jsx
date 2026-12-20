import { useEffect } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, CircularProgress, Grid, MenuItem, Select, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditNoteIcon from "@mui/icons-material/EditNote";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LoopIcon from "@mui/icons-material/Loop";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { fetchSchoolDashboard } from "../../../state/schoolDashboardsSlice";

const R = "3px"; // single small radius used everywhere
const fadeUp = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); }`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, "@media (prefers-reduced-motion: reduce)": { animation: "none" } });
const smooth = `all .25s ${EASE}`;

const configs = {
  "follow-up": { title: "Follow-up Dashboard", subtitle: "Manage upcoming follow-ups and communication tasks", icon: AccessTimeIcon, stats: [["total", "TOTAL FOLLOW-UPS", EditNoteIcon, "#10b981"], ["upcoming", "UPCOMING", CalendarMonthIcon, "#f59e0b"], ["overdue", "OVERDUE", WarningAmberIcon, "#ef4444"], ["completed", "COMPLETED", CheckCircleOutlineIcon, "#3b82f6"]], rows: "enquiries", columns: ["Student", "Follow-up Date", "Status", "Priority"] },
  complaint: { title: "Complaint Dashboard", subtitle: "Track complaints, priorities, and resolution progress", icon: WarningAmberIcon, stats: [["total", "TOTAL COMPLAINTS", EditNoteIcon, "#ff6b45"], ["pending", "PENDING", AccessTimeIcon, "#f59e0b"], ["inProgress", "IN PROGRESS", LoopIcon, "#3b82f6"], ["resolved", "RESOLVED", CheckCircleOutlineIcon, "#10b981"], ["unresolved", "UNRESOLVED", WarningAmberIcon, "#ef4444"], ["todays", "TODAY'S", CalendarMonthIcon, "#8b5cf6"]], rows: "complaints", columns: ["Name", "Type", "Priority", "Status", "Date"] },
  visitor: { title: "Visitor Dashboard", subtitle: "Track visitor check-ins, purposes, and footfall trends", icon: PeopleOutlineIcon, stats: [["total", "TOTAL VISITORS", PeopleOutlineIcon, "#334155"], ["todaysVisitors", "TODAY'S VISITORS", CalendarMonthIcon, "#7c3aed"], ["currentlyInside", "CURRENTLY INSIDE", LoopIcon, "#f97316"], ["checkedOutToday", "CHECKED OUT TODAY", CheckCircleOutlineIcon, "#65a30d"], ["thisWeek", "THIS WEEK", ShowChartIcon, "#1683ed"], ["thisMonth", "THIS MONTH", CalendarMonthIcon, "#ef233c"]], rows: "visitors", columns: ["Visitor", "Purpose", "Meeting With", "Date", "Status"] },
  chat: { title: "Chat Analytics Dashboard", subtitle: "Monitor chat activity, staff performance, and student interactions", icon: ChatBubbleOutlineIcon, stats: [["total", "TOTAL CHATS", ChatBubbleOutlineIcon, "#334155"], ["open", "OPEN", AccessTimeIcon, "#f59e0b"], ["inProgress", "IN PROGRESS", LoopIcon, "#3b82f6"], ["resolved", "RESOLVED", CheckCircleOutlineIcon, "#10b981"], ["reopened", "REOPENED", WarningAmberIcon, "#ef4444"]], rows: "tickets", columns: ["Ticket #", "Subject", "Category", "Student", "Status"] },
  "user-activity": { title: "User Activity Dashboard", subtitle: "Monitor user engagement and ERP utilization", icon: ShowChartIcon, stats: [["totalUsers", "TOTAL USERS", PeopleOutlineIcon, "#334155"], ["active", "ACTIVE (7D)", CheckCircleOutlineIcon, "#65a30d"], ["inactive", "INACTIVE", WarningAmberIcon, "#ef4444"], ["activeToday", "ACTIVE TODAY", ShowChartIcon, "#1683ed"], ["neverLoggedIn", "NEVER LOGGED IN", WarningAmberIcon, "#f97316"]], rows: "users", columns: ["User", "Role", "Action", "Status", "Date"] },
};

// Header gradient per dashboard type
const GRADIENTS = {
  "follow-up": "linear-gradient(110deg, #10b981 0%, #0ea5e9 100%)",
  complaint: "linear-gradient(110deg, #ff6b45 0%, #ec4899 100%)",
  visitor: "linear-gradient(110deg, #7c3aed 0%, #1683ed 100%)",
  chat: "linear-gradient(110deg, #3b82f6 0%, #06b6d4 100%)",
  "user-activity": "linear-gradient(110deg, #0ea5e9 0%, #7c3aed 100%)",
};

const BAR_COLORS = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6"];
const PRIORITY_COLORS = { high: "#ef4444", medium: "#f59e0b", low: "#10b981", urgent: "#dc2626" };

// Pick a chip color from a status / priority word
const toneFor = (text) => {
  const t = String(text || "").toLowerCase();
  if (/resolved|completed|active|closed|checked|done|low/.test(t) && !/inactive/.test(t)) return "#10b981";
  if (/progress/.test(t)) return "#3b82f6";
  if (/overdue|unresolved|reopened|high|inactive|urgent|never/.test(t)) return "#ef4444";
  if (/pending|open|upcoming|inside|medium/.test(t)) return "#f59e0b";
  return "#64748b";
};

const formatDate = (value) => value ? new Date(value).toLocaleDateString() : "-";

export default function SchoolOperationsDashboard({ type }) {
  const config = configs[type];
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const state = useSelector((root) => root.schoolDashboards[type]);
  useEffect(() => { dispatch(fetchSchoolDashboard(type)); }, [dispatch, type]);
  const data = state?.data || {};
  const rows = data[config.rows] || [];
  const Icon = config.icon;
  const renderRow = (row) => {
    if (type === "follow-up") return [row.studentName || row.name, formatDate(row.followUpDate), row.status, row.priority];
    if (type === "complaint") return [row.complaintBy, row.complaintType, row.priority, row.status, formatDate(row.date)];
    if (type === "visitor") return [row.visitorName, row.purpose, row.meetingWith, formatDate(row.date), row.status];
    if (type === "chat") return [row.ticketNumber || "-", row.subject, row.category, row.student, row.status];
    return [row.user, row.role, row.action, row.status, formatDate(row.createdAt)];
  };
  const accent = config.stats[0][3] === "#334155" ? "#4f46e5" : config.stats[0][3];
  const maxDaily = Math.max(...(data.dailyVisitors || []).map((p) => p.count), 1);

  const renderCell = (column, cell) => {
    if (["Status", "Priority"].includes(column) && cell) {
      const color = toneFor(cell);
      return <Chip size="small" label={cell} sx={{ height: 19, fontSize: 10.5, fontWeight: 600, borderRadius: R, color, bgcolor: `${color}16`, border: `1px solid ${color}40` }} />;
    }
    return cell || "-";
  };

  return <Box sx={{ minHeight: "100vh", p: { xs: 2, md: 3 }, background: `radial-gradient(900px 420px at 0% 0%, ${accent}1c 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, #ec48991a 0%, transparent 60%), #f1f3f6` }}>
    {/* Hero header */}
    <Card sx={{ mb: 2, position: "relative", overflow: "hidden", borderRadius: R, color: "#fff", background: GRADIENTS[type], boxShadow: `0 8px 22px -12px ${accent}`, ...enter(0) }}>
      <Box sx={{ position: "absolute", right: -30, top: -40, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,.1)" }} />
      <CardContent sx={{ position: "relative", p: { xs: 2, md: 2.25 }, "&:last-child": { pb: { xs: 2, md: 2.25 } } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box sx={{ width: 36, height: 36, borderRadius: R, display: "grid", placeItems: "center", bgcolor: "rgba(255,255,255,.2)" }}><Icon sx={{ fontSize: 20 }} /></Box>
            <Box>
              <Typography sx={{ fontSize: { xs: 15, md: 17 }, fontWeight: 800, lineHeight: 1.2 }}>{config.title}</Typography>
              <Typography sx={{ fontSize: 11, opacity: 0.9, mt: 0.3 }}>{config.subtitle}</Typography>
            </Box>
          </Stack>
          <Stack direction="row" gap={1}>
            <Button size="small" startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />} onClick={() => navigate("/school")} sx={{ display: { xs: "none", sm: "flex" }, color: "#fff", textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, "&:hover": { bgcolor: "rgba(255,255,255,.18)" } }}>Back</Button>
            <Button size="small" startIcon={<RefreshIcon sx={{ fontSize: 16 }} />} onClick={() => dispatch(fetchSchoolDashboard(type))} variant="outlined" sx={{ color: "#fff", borderColor: "rgba(255,255,255,.6)", textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,.18)" } }}>Refresh</Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>

    {state?.error && <Typography color="error" sx={{ mb: 2, fontSize: 12 }}>{state.error}</Typography>}
    {state?.loading && !state.data ? <Box sx={{ display: "grid", placeItems: "center", minHeight: 250 }}><CircularProgress sx={{ color: accent }} /></Box> : <>
      <Grid container spacing={1.25} sx={{ mb: 2 }}>{config.stats.map(([key, label, StatIcon, color], i) => <Grid item xs={6} sm={4} md={12 / Math.min(config.stats.length, 6)} key={key}>
        <Card sx={{ borderRadius: R, borderTop: `3px solid ${color}`, border: `1px solid ${color}30`, background: `linear-gradient(180deg, ${color}12 0%, #fff 75%)`, minHeight: 112, boxShadow: `0 2px 10px ${color}14`, transition: smooth, "&:hover": { transform: "translateY(-3px)", boxShadow: `0 12px 24px ${color}2e` }, ...enter(50 + i * 35) }}>
          <CardContent sx={{ textAlign: "center", p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Box sx={{ width: 34, height: 34, mx: "auto", borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: `linear-gradient(135deg, ${color}, ${color}bb)` }}><StatIcon sx={{ fontSize: 19 }} /></Box>
            <Typography sx={{ color, fontSize: 20, fontWeight: 800, mt: 0.6, lineHeight: 1.2 }}>{data[key] ?? 0}</Typography>
            <Typography sx={{ color: "#64748b", fontSize: 9.5, fontWeight: 700, letterSpacing: 0.3 }}>{label}</Typography>
          </CardContent>
        </Card>
      </Grid>)}</Grid>

      {type === "complaint" && <Card sx={{ mb: 2, borderRadius: R, borderTop: "3px solid #ec4899", border: "1px solid rgba(148,163,184,.25)", ...enter(250) }}><CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}><Typography sx={{ fontWeight: 800, fontSize: 12.5, mb: 1.25, color: "#1e293b" }}>Priority Breakdown</Typography><Grid container spacing={1}>{Object.entries(data.priority || {}).map(([key, value]) => { const c = PRIORITY_COLORS[String(key).toLowerCase()] || "#3b82f6"; return <Grid item xs={6} md={3} key={key}><Box sx={{ bgcolor: `${c}0f`, borderLeft: `3px solid ${c}`, p: 1.1, borderRadius: R, display: "flex", justifyContent: "space-between", alignItems: "center", transition: smooth, "&:hover": { bgcolor: `${c}1c` } }}><Typography sx={{ fontSize: 11.5, fontWeight: 600, color: c }}>{key}</Typography><Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1e293b" }}>{value}</Typography></Box></Grid>; })}</Grid></CardContent></Card>}

      {type === "visitor" && <Card sx={{ mb: 2, borderRadius: R, borderTop: "3px solid #7c3aed", border: "1px solid rgba(148,163,184,.25)", ...enter(250) }}><CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}><Typography sx={{ fontWeight: 800, fontSize: 12.5, mb: 1.5, color: "#1e293b" }}>Last 7 Days</Typography><Stack direction="row" justifyContent="space-around" alignItems="flex-end" sx={{ height: 100 }}>{(data.dailyVisitors || []).map((point, i) => { const c = BAR_COLORS[i % BAR_COLORS.length]; return <Box key={point._id} sx={{ textAlign: "center" }}><Typography sx={{ fontSize: 10.5, fontWeight: 700, color: c }}>{point.count}</Typography><Box sx={{ width: 30, height: Math.max((point.count / maxDaily) * 64, 3), background: `linear-gradient(180deg, ${c}, ${c}88)`, borderRadius: "2px 2px 0 0", mt: 0.5, transition: `height .8s ${EASE}` }} /><Typography sx={{ fontSize: 9.5, color: "#718096", mt: 0.3 }}>{point._id.slice(5)}</Typography></Box>; })}</Stack></CardContent></Card>}

      <Card sx={{ borderRadius: R, overflow: "hidden", border: "1px solid rgba(148,163,184,.25)", borderTop: `3px solid ${accent}`, ...enter(300) }}>
        <CardContent sx={{ pb: 1, "&:last-child": { pb: 1 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1e293b" }}>{type === "chat" ? "Recent Chats" : type === "visitor" ? "Recent Visitors" : type === "user-activity" ? "Users" : type === "complaint" ? "Complaints" : "Follow-up Records"}</Typography>
              <Chip size="small" label={rows.length} sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: R, color: accent, bgcolor: `${accent}16` }} />
            </Stack>
            <Select size="small" defaultValue="all" sx={{ fontSize: 11.5, minWidth: 115, borderRadius: R, "& .MuiOutlinedInput-notchedOutline": { borderColor: `${accent}55` } }} MenuProps={{ PaperProps: { sx: { borderRadius: R } } }}><MenuItem value="all" sx={{ fontSize: 12 }}>All Records</MenuItem></Select>
          </Stack>
        </CardContent>
        <Box sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 720 }}>
            <TableHead><TableRow>{config.columns.map((column) => <TableCell key={column} sx={{ bgcolor: `${accent}12`, color: accent, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.3, borderBottom: `2px solid ${accent}40` }}>{column}</TableCell>)}</TableRow></TableHead>
            <TableBody>{rows.length ? rows.map((row, index) => <TableRow key={row._id || index} sx={{ transition: "background-color .15s", "&:hover": { bgcolor: `${accent}0a` }, "&:nth-of-type(even)": { bgcolor: "#fafbfc" } }}>{renderRow(row).map((cell, cellIndex) => <TableCell key={cellIndex} sx={{ fontSize: 11.5, color: "#334155" }}>{renderCell(config.columns[cellIndex], cell)}</TableCell>)}</TableRow>) : <TableRow><TableCell colSpan={config.columns.length} align="center" sx={{ py: 7, color: "#a0aec0", fontSize: 12 }}>No Data</TableCell></TableRow>}</TableBody>
          </Table>
        </Box>
      </Card>
    </>}
  </Box>;
}

SchoolOperationsDashboard.propTypes = {
  type: PropTypes.oneOf(["follow-up", "complaint", "visitor", "chat", "user-activity"]).isRequired,
};