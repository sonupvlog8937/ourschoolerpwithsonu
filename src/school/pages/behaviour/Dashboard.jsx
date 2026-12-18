import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  LinearProgress,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Snackbar,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import ShowChartOutlinedIcon from "@mui/icons-material/ShowChartOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import PieChartOutlineIcon from "@mui/icons-material/PieChartOutline";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import {
  clearBehaviourNotice,
  fetchBehaviourDashboard,
  fetchBehaviourDashboardStudents,
} from "../../../state/behaviourSlice";

const PERIOD_OPTIONS = [
  { key: "week", label: "This Week", caption: "this week", upper: "THIS WEEK" },
  { key: "month", label: "This Month", caption: "this month", upper: "THIS MONTH" },
  { key: "term", label: "This Term", caption: "this term", upper: "THIS TERM" },
];

const BEHAVIOUR_STATUS_OPTIONS = [
  "Needs Attention",
  "Escalated",
  "Top Performers",
];

const SectionCard = ({ title, icon, rightText, children, sx = {} }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5,
      borderRadius: 2.5,
      border: "1px solid #eef0f4",
      bgcolor: "#ffffff",
      boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
      height: "100%",
      ...sx,
    }}
  >
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        mb: 2,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {icon}
        <Typography sx={{ fontSize: 14.5, fontWeight: 700, color: "#1f2937" }}>
          {title}
        </Typography>
      </Box>
      {rightText && (
        <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>{rightText}</Typography>
      )}
    </Box>
    {children}
  </Paper>
);

const EmptyPeriod = ({ text = "No data for this period" }) => (
  <Box
    sx={{
      py: 3.5,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <Typography sx={{ fontSize: 12.5, color: "#9ca3af" }}>{text}</Typography>
  </Box>
);

const KpiCard = ({ topColor, iconBg, icon, value, valueColor, label, subtitle }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5,
      borderRadius: 2.5,
      border: "1px solid #eef0f4",
      borderTop: `3px solid ${topColor}`,
      bgcolor: "#ffffff",
      boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      height: "100%",
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: 2,
        bgcolor: iconBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mb: 1.5,
      }}
    >
      {icon}
    </Box>
    <Typography sx={{ fontSize: 26, fontWeight: 700, color: valueColor, lineHeight: 1.2 }}>
      {value}
    </Typography>
    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: 0.6,
        color: "#6b7280",
        mt: 0.75,
        textTransform: "uppercase",
      }}
    >
      {label}
    </Typography>
    {subtitle && (
      <Typography sx={{ fontSize: 11, color: "#9ca3af", mt: 0.35 }}>{subtitle}</Typography>
    )}
  </Paper>
);

const VolumeLineChart = ({ series = [] }) => {
  const labels = series.length ? series : [
    { label: "Mon", positive: 0, negative: 0 },
    { label: "Tue", positive: 0, negative: 0 },
    { label: "Wed", positive: 0, negative: 0 },
    { label: "Thu", positive: 0, negative: 0 },
    { label: "Fri", positive: 0, negative: 0 },
  ];
  const maxVal = Math.max(1, ...labels.flatMap((d) => [d.positive || 0, d.negative || 0]));
  const width = 560;
  const height = 110;
  const padX = 28;
  const baseY = 76;
  const chartHeight = 52;
  const stepX = labels.length > 1 ? (width - padX * 2) / (labels.length - 1) : 0;

  const getPoints = (key) =>
    labels
      .map((d, idx) => {
        const x = padX + idx * stepX;
        const y = baseY - ((d[key] || 0) / maxVal) * chartHeight;
        return `${x},${y}`;
      })
      .join(" ");

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", pt: 1 }}>
      <Box sx={{ width: "100%", maxWidth: 560 }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", overflow: "visible" }}>
          {labels.map((d, idx) => {
            const x = padX + idx * stepX;
            return (
              <text
                key={`label-${d.label}`}
                x={x}
                y={14}
                textAnchor="middle"
                fontSize="10"
                fill="#9ca3af"
              >
                {d.label}
              </text>
            );
          })}
          <polyline
            fill="none"
            stroke="#16a34a"
            strokeWidth="2"
            points={getPoints("positive")}
          />
          <polyline
            fill="none"
            stroke="#ef4444"
            strokeWidth="2"
            points={getPoints("negative")}
          />
          {labels.map((d, idx) => {
            const x = padX + idx * stepX;
            const yPos = baseY - ((d.positive || 0) / maxVal) * chartHeight;
            const yNeg = baseY - ((d.negative || 0) / maxVal) * chartHeight;
            return (
              <g key={`dots-${d.label}`}>
                <circle cx={x} cy={yPos} r="3" fill="#16a34a" />
                <circle cx={x} cy={yNeg} r="3" fill="#ef4444" />
              </g>
            );
          })}
          <text x={padX} y={100} fontSize="10" fill="#16a34a">
            Positive
          </text>
          <text x={padX + 55} y={100} fontSize="10" fill="#ef4444">
            Negative
          </text>
        </svg>
      </Box>
    </Box>
  );
};

const EscalationTermChart = ({ series = [] }) => {
  const labels = series.length
    ? series
    : ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label) => ({
        label,
        count: 0,
      }));
  const maxVal = Math.max(1, ...labels.map((d) => d.count || 0));
  const width = 560;
  const height = 85;
  const padX = 24;
  const baseY = 52;
  const chartHeight = 36;
  const stepX = labels.length > 1 ? (width - padX * 2) / (labels.length - 1) : 0;

  const points = labels
    .map((d, idx) => {
      const x = padX + idx * stepX;
      const y = baseY - ((d.count || 0) / maxVal) * chartHeight;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <Box sx={{ display: "flex", justifyContent: "center", pt: 2 }}>
      <Box sx={{ width: "100%", maxWidth: 560 }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", overflow: "visible" }}>
          <polyline
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="4 3"
            points={points}
          />
          {labels.map((d, idx) => {
            const x = padX + idx * stepX;
            const y = baseY - ((d.count || 0) / maxVal) * chartHeight;
            return (
              <g key={`term-${d.label}`}>
                <circle cx={x} cy={y} r="3" fill="#f59e0b" />
                <text x={x + 6} y={y - 5} fontSize="9.5" fill="#6b7280">
                  {d.count || 0}
                </text>
                <text x={x} y={72} textAnchor="middle" fontSize="10" fill="#9ca3af">
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </Box>
    </Box>
  );
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const { dashboard, dashboardLoading, dashboardStudents, studentsLoading, error } =
    useSelector((state) => state.behaviour);

  const [period, setPeriod] = useState("week");
  const [activeTab, setActiveTab] = useState(0);

  // Student Profiles filters
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [search, setSearch] = useState("");
  const [behaviourStatus, setBehaviourStatus] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);

  const [selectedStudent, setSelectedStudent] = useState(null);

  const periodMeta = PERIOD_OPTIONS.find((p) => p.key === period) || PERIOD_OPTIONS[0];

  useEffect(() => {
    dispatch(fetchBehaviourDashboard(period));
  }, [dispatch, period]);

  const loadStudents = (overrides = {}) => {
    const params = {
      period,
      classId,
      section,
      rollNo,
      admissionNo,
      search,
      behaviourStatus,
      sortBy,
      sortDir,
      page,
      limit: 20,
      ...overrides,
    };
    dispatch(fetchBehaviourDashboardStudents(params));
  };

  useEffect(() => {
    if (activeTab === 2) {
      loadStudents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, period, sortBy, sortDir, page]);

  const handleSearchStudents = () => {
    setPage(1);
    loadStudents({ page: 1 });
  };

  const handleResetFilters = () => {
    setClassId("");
    setSection("");
    setRollNo("");
    setAdmissionNo("");
    setSearch("");
    setBehaviourStatus("");
    setPage(1);
    loadStudents({
      classId: "",
      section: "",
      rollNo: "",
      admissionNo: "",
      search: "",
      behaviourStatus: "",
      page: 1,
    });
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const overview = dashboard?.overview || {
    totalEntries: 0,
    positiveFlags: 0,
    positivePct: 0,
    negativeFlags: 0,
    negativePct: 0,
    escalationsActive: 0,
    studentsLogged: 0,
    totalEnrolled: 0,
    categoryBreakdown: [],
    topPerformingStudents: [],
    needsAttention: [],
    classHeatmap: [],
  };

  const escalations = dashboard?.escalations || {
    resolvedCount: 0,
    activeCount: 0,
    levels: [],
  };

  const categoryAnalysis = dashboard?.categoryAnalysis || {
    positiveTags: [],
    negativeTags: [],
    teacherLoggingPatterns: [],
    tagFrequency: [],
  };

  const trends = dashboard?.trends || {
    volumeSeries: [],
    teacherLoggingActivity: [],
    peakLoggingDays: [],
    escalationTrendTerm: [],
  };

  const classesList = dashboard?.filters?.classes || [];
  const sectionsList = dashboard?.filters?.sections || [];

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: "#f3f5f9", minHeight: "100%" }}>
      {/* Top Header Card */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 2,
          borderRadius: 2.5,
          border: "1px solid #eef0f4",
          bgcolor: "#ffffff",
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
          display: "flex",
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <StarBorderIcon sx={{ color: "#ef5a29", fontSize: 22 }} />
            <Typography sx={{ fontSize: 20, fontWeight: 700, color: "#111827" }}>
              Behaviour Dashboard
            </Typography>
          </Box>
          <Typography sx={{ fontSize: 12.5, color: "#6b7280", mt: 0.25 }}>
            School-wide behaviour, escalations and trends for leadership
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt.key;
            return (
              <Button
                key={opt.key}
                size="small"
                onClick={() => {
                  setPeriod(opt.key);
                  setPage(1);
                }}
                sx={{
                  textTransform: "none",
                  borderRadius: "999px",
                  px: 2,
                  py: 0.65,
                  fontSize: 12.5,
                  fontWeight: 600,
                  bgcolor: active ? "#ef5a29" : "#f3f4f6",
                  color: active ? "#ffffff" : "#4b5563",
                  "&:hover": {
                    bgcolor: active ? "#d9481a" : "#e5e7eb",
                  },
                }}
              >
                {opt.label}
              </Button>
            );
          })}

          <Button
            size="small"
            variant="outlined"
            startIcon={<FileDownloadOutlinedIcon fontSize="small" />}
            onClick={() => window.print()}
            sx={{
              textTransform: "none",
              borderRadius: "999px",
              px: 2,
              py: 0.6,
              fontSize: 12.5,
              fontWeight: 600,
              color: "#ef5a29",
              borderColor: "#ef5a29",
              "&:hover": {
                borderColor: "#d9481a",
                bgcolor: "#fff5f2",
              },
            }}
          >
            Export PDF
          </Button>
        </Box>
      </Paper>

      {/* Navigation Tabs */}
      <Paper
        elevation={0}
        sx={{
          mb: 2.5,
          px: 2,
          borderRadius: 2.5,
          border: "1px solid #eef0f4",
          bgcolor: "#ffffff",
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: 46,
            "& .MuiTabs-indicator": {
              backgroundColor: "#ef5a29",
              height: 2,
            },
            "& .MuiTab-root": {
              textTransform: "none",
              fontSize: 13,
              fontWeight: 500,
              color: "#6b7280",
              minHeight: 46,
              px: 2,
              "&.Mui-selected": {
                color: "#ef5a29",
                fontWeight: 600,
              },
            },
          }}
        >
          <Tab
            icon={<DashboardOutlinedIcon sx={{ fontSize: 17 }} />}
            iconPosition="start"
            label="School Overview"
          />
          <Tab
            icon={<WarningAmberOutlinedIcon sx={{ fontSize: 17 }} />}
            iconPosition="start"
            label="Escalations"
          />
          <Tab
            icon={<PeopleOutlineIcon sx={{ fontSize: 17 }} />}
            iconPosition="start"
            label="Student Profiles"
          />
          <Tab
            icon={<BarChartOutlinedIcon sx={{ fontSize: 17 }} />}
            iconPosition="start"
            label="Category Analysis"
          />
          <Tab
            icon={<ShowChartOutlinedIcon sx={{ fontSize: 17 }} />}
            iconPosition="start"
            label="Trends & Patterns"
          />
        </Tabs>
      </Paper>

      {dashboardLoading && activeTab !== 2 ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress sx={{ color: "#ef5a29" }} />
        </Box>
      ) : (
        <>
          {/* TAB 0: School Overview */}
          {activeTab === 0 && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 2.5 }}>
                <Grid item xs={12} sm={6} md={2.4}>
                  <KpiCard
                    topColor="#ef5a29"
                    iconBg="#fff1eb"
                    icon={<DescriptionOutlinedIcon sx={{ color: "#ef5a29", fontSize: 20 }} />}
                    value={overview.totalEntries}
                    valueColor="#111827"
                    label="TOTAL ENTRIES"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                  <KpiCard
                    topColor="#16a34a"
                    iconBg="#dcfce7"
                    icon={<ThumbUpOutlinedIcon sx={{ color: "#16a34a", fontSize: 20 }} />}
                    value={overview.positiveFlags}
                    valueColor="#16a34a"
                    label="POSITIVE FLAGS"
                    subtitle={`${overview.positivePct}% of entries`}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                  <KpiCard
                    topColor="#dc2626"
                    iconBg="#fee2e2"
                    icon={<ThumbDownOutlinedIcon sx={{ color: "#dc2626", fontSize: 20 }} />}
                    value={overview.negativeFlags}
                    valueColor="#dc2626"
                    label="NEGATIVE FLAGS"
                    subtitle={`${overview.negativePct}% of entries`}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                  <KpiCard
                    topColor="#f59e0b"
                    iconBg="#fef3c7"
                    icon={
                      <NotificationsActiveOutlinedIcon
                        sx={{ color: "#d97706", fontSize: 20 }}
                      />
                    }
                    value={overview.escalationsActive}
                    valueColor="#d97706"
                    label="ESCALATIONS ACTIVE"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                  <KpiCard
                    topColor="#2563eb"
                    iconBg="#dbeafe"
                    icon={<PeopleOutlineIcon sx={{ color: "#2563eb", fontSize: 20 }} />}
                    value={overview.studentsLogged}
                    valueColor="#2563eb"
                    label="STUDENTS LOGGED"
                    subtitle={`of ${overview.totalEnrolled} enrolled`}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Category Breakdown"
                    icon={<PieChartOutlineIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                    rightText="net score"
                  >
                    {overview.categoryBreakdown.length === 0 ? (
                      <EmptyPeriod />
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                        {overview.categoryBreakdown.map((cat) => (
                          <Box
                            key={cat.name}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              py: 0.75,
                              borderBottom: "1px solid #f3f4f6",
                            }}
                          >
                            <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#374151" }}>
                              {cat.name} ({cat.count})
                            </Typography>
                            <Chip
                              size="small"
                              label={cat.netScore > 0 ? `+${cat.netScore}` : cat.netScore}
                              sx={{
                                bgcolor: cat.netScore >= 0 ? "#dcfce7" : "#fee2e2",
                                color: cat.netScore >= 0 ? "#166534" : "#991b1b",
                                fontWeight: 600,
                              }}
                            />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </SectionCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Top Performing Students"
                    icon={<EmojiEventsOutlinedIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                    rightText="net score"
                  >
                    {overview.topPerformingStudents.length === 0 ? (
                      <EmptyPeriod />
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                        {overview.topPerformingStudents.map((stu) => (
                          <Box
                            key={stu._id}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              py: 0.75,
                              borderBottom: "1px solid #f3f4f6",
                            }}
                          >
                            <Box>
                              <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#1f2937" }}>
                                {stu.name}
                              </Typography>
                              <Typography sx={{ fontSize: 11.5, color: "#6b7280" }}>
                                {stu.className} {stu.section} · {stu.admissionNo}
                              </Typography>
                            </Box>
                            <Chip
                              size="small"
                              label={`+${stu.netScore}`}
                              sx={{ bgcolor: "#dcfce7", color: "#166534", fontWeight: 600 }}
                            />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </SectionCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Needs Attention"
                    icon={<WarningAmberOutlinedIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                    rightText="most negative flags"
                  >
                    {overview.needsAttention.length === 0 ? (
                      <EmptyPeriod />
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                        {overview.needsAttention.map((stu) => (
                          <Box
                            key={stu._id}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              py: 0.75,
                              borderBottom: "1px solid #f3f4f6",
                            }}
                          >
                            <Box>
                              <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#1f2937" }}>
                                {stu.name}
                              </Typography>
                              <Typography sx={{ fontSize: 11.5, color: "#6b7280" }}>
                                {stu.className} {stu.section} · {stu.admissionNo}
                              </Typography>
                            </Box>
                            <Chip
                              size="small"
                              label={`${stu.negative} flags`}
                              sx={{ bgcolor: "#fee2e2", color: "#991b1b", fontWeight: 600 }}
                            />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </SectionCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Class Heatmap"
                    icon={<GridViewOutlinedIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                    rightText="net score by section"
                  >
                    {overview.classHeatmap.length === 0 ? (
                      <EmptyPeriod />
                    ) : (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                        {overview.classHeatmap.map((cell) => (
                          <Box
                            key={cell.label}
                            sx={{
                              px: 1.5,
                              py: 1,
                              borderRadius: 1.5,
                              bgcolor: cell.netScore >= 0 ? "#f0fdf4" : "#fef2f2",
                              border: `1px solid ${cell.netScore >= 0 ? "#bbf7d0" : "#fecaca"}`,
                              minWidth: 110,
                            }}
                          >
                            <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1f2937" }}>
                              {cell.label}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: cell.netScore >= 0 ? "#16a34a" : "#dc2626",
                              }}
                            >
                              {cell.netScore > 0 ? `+${cell.netScore}` : cell.netScore}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </SectionCard>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* TAB 1: Escalations */}
          {activeTab === 1 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <KpiCard
                topColor="#16a34a"
                iconBg="#dcfce7"
                icon={<CheckCircleOutlineIcon sx={{ color: "#16a34a", fontSize: 22 }} />}
                value={escalations.resolvedCount}
                valueColor="#16a34a"
                label="RESOLVED"
                subtitle={periodMeta.caption}
              />

              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  border: "1px solid #eef0f4",
                  bgcolor: "#ffffff",
                  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
                }}
              >
                {escalations.levels.length === 0 ? (
                  <EmptyPeriod text="No escalation levels configured" />
                ) : (
                  <Grid container spacing={2}>
                    {escalations.levels.map((lvl) => (
                      <Grid item xs={12} sm={6} md={4} key={lvl._id}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            border: "1px solid #e5e7eb",
                            bgcolor: "#fafafa",
                          }}
                        >
                          <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#1f2937" }}>
                            {lvl.level}
                          </Typography>
                          {lvl.description && (
                            <Typography sx={{ fontSize: 12, color: "#6b7280", mt: 0.5 }}>
                              {lvl.description}
                            </Typography>
                          )}
                          <Box sx={{ display: "flex", gap: 1, mt: 1.5 }}>
                            <Chip
                              size="small"
                              label={`Active: ${lvl.activeCount}`}
                              sx={{ bgcolor: "#fef3c7", color: "#92400e", fontWeight: 600 }}
                            />
                            <Chip
                              size="small"
                              label={`Resolved: ${lvl.resolvedCount}`}
                              sx={{ bgcolor: "#dcfce7", color: "#166534", fontWeight: 600 }}
                            />
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Paper>
            </Box>
          )}

          {/* TAB 2: Student Profiles */}
          {activeTab === 2 && (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: 2.5,
                border: "1px solid #eef0f4",
                bgcolor: "#ffffff",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
              }}
            >
              <Typography sx={{ fontSize: 13.5, fontWeight: 700, mb: 2 }}>
                <Box component="span" sx={{ color: "#ef5a29", mr: 0.75 }}>
                  STUDENT LIST
                </Box>
                <Box component="span" sx={{ color: "#6b7280", fontWeight: 500 }}>
                  BEHAVIOUR {periodMeta.upper}
                </Box>
              </Typography>

              {/* Filter Controls */}
              <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth size="small">
                    <Select
                      displayEmpty
                      value={classId}
                      onChange={(e) => setClassId(e.target.value)}
                    >
                      <MenuItem value="">Class</MenuItem>
                      {classesList.map((c) => (
                        <MenuItem key={c._id} value={c._id}>
                          {c.class_text}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth size="small">
                    <Select
                      displayEmpty
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                    >
                      <MenuItem value="">Section</MenuItem>
                      {sectionsList.map((s) => (
                        <MenuItem key={s._id} value={s.name}>
                          {s.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Roll No."
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Admission No."
                    value={admissionNo}
                    onChange={(e) => setAdmissionNo(e.target.value)}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSearchStudents();
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth size="small">
                    <Select
                      displayEmpty
                      value={behaviourStatus}
                      onChange={(e) => setBehaviourStatus(e.target.value)}
                    >
                      <MenuItem value="">Behaviour Status</MenuItem>
                      {BEHAVIOUR_STATUS_OPTIONS.map((opt) => (
                        <MenuItem key={opt} value={opt}>
                          {opt}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Box sx={{ display: "flex", gap: 1.5, mb: 2 }}>
                <Button
                  variant="contained"
                  onClick={handleSearchStudents}
                  sx={{
                    bgcolor: "#ef5a29",
                    "&:hover": { bgcolor: "#d9481a" },
                    textTransform: "none",
                    minWidth: 160,
                    boxShadow: "none",
                  }}
                >
                  Search
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleResetFilters}
                  sx={{
                    textTransform: "none",
                    minWidth: 160,
                    color: "#4b5563",
                    borderColor: "#d1d5db",
                  }}
                >
                  Reset
                </Button>
              </Box>

              {/* Students Table */}
              <TableContainer sx={{ border: "1px solid #f0f0f0", borderRadius: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#fafafa" }}>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>Photo</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>
                        <TableSortLabel
                          active={sortBy === "name"}
                          direction={sortBy === "name" ? sortDir : "asc"}
                          onClick={() => handleSort("name")}
                        >
                          Name
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>
                        <TableSortLabel
                          active={sortBy === "class"}
                          direction={sortBy === "class" ? sortDir : "asc"}
                          onClick={() => handleSort("class")}
                        >
                          Class
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>Section</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>Roll No</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>Admission No.</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>
                        <TableSortLabel
                          active={sortBy === "entries"}
                          direction={sortBy === "entries" ? sortDir : "asc"}
                          onClick={() => handleSort("entries")}
                        >
                          Entries
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>Positive</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>Negative</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>
                        <TableSortLabel
                          active={sortBy === "netScore"}
                          direction={sortBy === "netScore" ? sortDir : "asc"}
                          onClick={() => handleSort("netScore")}
                        >
                          Net Score
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.4 }}>
                        <TableSortLabel
                          active={sortBy === "escalation"}
                          direction={sortBy === "escalation" ? sortDir : "asc"}
                          onClick={() => handleSort("escalation")}
                        >
                          Escalation
                        </TableSortLabel>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {studentsLoading ? (
                      <TableRow>
                        <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                          <CircularProgress size={26} sx={{ color: "#ef5a29" }} />
                        </TableCell>
                      </TableRow>
                    ) : dashboardStudents.students.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={12} align="center" sx={{ py: 6, color: "#9ca3af" }}>
                          No students found
                        </TableCell>
                      </TableRow>
                    ) : (
                      dashboardStudents.students.map((stu, idx) => (
                        <TableRow key={stu._id} hover>
                          <TableCell>
                            {(dashboardStudents.page - 1) * dashboardStudents.limit + idx + 1}
                          </TableCell>
                          <TableCell>
                            <Avatar
                              src={stu.photo || undefined}
                              alt={stu.name}
                              sx={{ width: 32, height: 32, bgcolor: "#f3f4f6", color: "#9ca3af" }}
                            >
                              {!stu.photo && <PersonOutlineIcon fontSize="small" />}
                            </Avatar>
                          </TableCell>
                          <TableCell>
                            <Typography
                              onClick={() => setSelectedStudent(stu)}
                              sx={{
                                fontSize: 12.5,
                                fontWeight: 500,
                                color: "#ef5a29",
                                cursor: "pointer",
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {stu.name}
                            </Typography>
                          </TableCell>
                          <TableCell>{stu.className}</TableCell>
                          <TableCell>{stu.section}</TableCell>
                          <TableCell>{stu.rollNumber}</TableCell>
                          <TableCell>{stu.admissionNo}</TableCell>
                          <TableCell>{stu.entries}</TableCell>
                          <TableCell sx={{ color: "#16a34a", fontWeight: 600 }}>
                            {stu.positive}
                          </TableCell>
                          <TableCell sx={{ color: "#dc2626", fontWeight: 600 }}>
                            {stu.negative}
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                minWidth: 26,
                                height: 26,
                                borderRadius: "50%",
                                bgcolor:
                                  stu.netScore < 0
                                    ? "#fee2e2"
                                    : stu.netScore > 0
                                      ? "#dcfce7"
                                      : "#eef6ee",
                                color:
                                  stu.netScore < 0
                                    ? "#dc2626"
                                    : stu.netScore > 0
                                      ? "#16a34a"
                                      : "#15803d",
                                fontSize: 12,
                                fontWeight: 600,
                                px: 0.75,
                              }}
                            >
                              {stu.netScore}
                            </Box>
                          </TableCell>
                          <TableCell sx={{ color: "#6b7280" }}>{stu.escalation}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination Footer */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 2,
                  mt: 2,
                  flexWrap: "wrap",
                }}
              >
                <Typography sx={{ fontSize: 12.5, color: "#6b7280" }}>
                  Total {dashboardStudents.total} students
                </Typography>
                <Pagination
                  count={dashboardStudents.totalPages}
                  page={dashboardStudents.page}
                  onChange={(_, val) => setPage(val)}
                  shape="rounded"
                  size="small"
                  sx={{
                    "& .MuiPaginationItem-root.Mui-selected": {
                      bgcolor: "#ef5a29",
                      color: "#ffffff",
                    },
                  }}
                />
              </Box>
            </Paper>
          )}

          {/* TAB 3: Category Analysis */}
          {activeTab === 3 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Most Logged Positive Tags"
                    icon={<ArrowUpwardIcon sx={{ color: "#16a34a", fontSize: 18 }} />}
                  >
                    {categoryAnalysis.positiveTags.length === 0 ? (
                      <EmptyPeriod />
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {categoryAnalysis.positiveTags.map((item) => (
                          <Box
                            key={item.tag}
                            sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}
                          >
                            <Typography sx={{ fontSize: 13 }}>{item.tag}</Typography>
                            <Chip
                              size="small"
                              label={item.count}
                              sx={{ bgcolor: "#dcfce7", color: "#166534", fontWeight: 600 }}
                            />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </SectionCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Most Logged Negative Tags"
                    icon={<ArrowDownwardIcon sx={{ color: "#dc2626", fontSize: 18 }} />}
                  >
                    {categoryAnalysis.negativeTags.length === 0 ? (
                      <EmptyPeriod />
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {categoryAnalysis.negativeTags.map((item) => (
                          <Box
                            key={item.tag}
                            sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}
                          >
                            <Typography sx={{ fontSize: 13 }}>{item.tag}</Typography>
                            <Chip
                              size="small"
                              label={item.count}
                              sx={{ bgcolor: "#fee2e2", color: "#991b1b", fontWeight: 600 }}
                            />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </SectionCard>
                </Grid>
              </Grid>

              <SectionCard
                title="Teacher Logging Patterns"
                icon={<PersonOutlineIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                rightText="% of their entries per category"
              >
                {categoryAnalysis.teacherLoggingPatterns.length === 0 ? (
                  <EmptyPeriod />
                ) : (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {categoryAnalysis.teacherLoggingPatterns.map((teacher) => (
                      <Box
                        key={teacher.name}
                        sx={{ p: 1.5, borderRadius: 1.5, bgcolor: "#fafafa", border: "1px solid #f0f0f0" }}
                      >
                        <Typography sx={{ fontSize: 13.5, fontWeight: 600, mb: 0.75 }}>
                          {teacher.name} ({teacher.total} entries)
                        </Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                          {teacher.breakdown.map((b) => (
                            <Chip
                              key={b.category}
                              size="small"
                              label={`${b.category}: ${b.percentage}%`}
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </SectionCard>

              <SectionCard
                title="Tag Frequency"
                icon={<LocalOfferOutlinedIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                rightText={periodMeta.caption}
              >
                {categoryAnalysis.tagFrequency.length === 0 ? (
                  <EmptyPeriod />
                ) : (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {categoryAnalysis.tagFrequency.map((item) => (
                      <Chip
                        key={item.tag}
                        label={`${item.tag} (${item.count})`}
                        sx={{ bgcolor: "#fff5f2", color: "#ef5a29", fontWeight: 600 }}
                      />
                    ))}
                  </Box>
                )}
              </SectionCard>
            </Box>
          )}

          {/* TAB 4: Trends & Patterns */}
          {activeTab === 4 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <SectionCard
                title="Volume — Positive vs Negative"
                icon={<BarChartOutlinedIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                rightText={periodMeta.caption}
              >
                <VolumeLineChart series={trends.volumeSeries} />
              </SectionCard>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Teacher Logging Activity"
                    icon={<PersonOutlineIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
                    rightText={`entries · ${periodMeta.caption}`}
                  >
                    {trends.teacherLoggingActivity.length === 0 ? (
                      <EmptyPeriod />
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                        {trends.teacherLoggingActivity.map((t) => (
                          <Box key={t.name}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                              <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{t.name}</Typography>
                              <Typography sx={{ fontSize: 12.5, color: "#6b7280" }}>
                                {t.total} entries
                              </Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(100, t.total * 10)}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                bgcolor: "#f3f4f6",
                                "& .MuiLinearProgress-bar": { bgcolor: "#ef5a29" },
                              }}
                            />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </SectionCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <SectionCard
                    title="Peak Logging Days"
                    icon={<CalendarTodayOutlinedIcon sx={{ color: "#ef5a29", fontSize: 17 }} />}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-around",
                        alignItems: "flex-end",
                        pt: 4,
                        pb: 1,
                      }}
                    >
                      {(trends.peakLoggingDays.length
                        ? trends.peakLoggingDays
                        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
                            day,
                            count: 0,
                          }))
                      ).map((item) => {
                        const maxDay = Math.max(
                          1,
                          ...trends.peakLoggingDays.map((d) => d.count || 0)
                        );
                        const barHeight = Math.max(2, Math.round(((item.count || 0) / maxDay) * 42));
                        return (
                          <Box
                            key={item.day}
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <Typography sx={{ fontSize: 11, color: "#6b7280" }}>
                              {item.count || 0}
                            </Typography>
                            <Box
                              sx={{
                                width: 26,
                                height: barHeight,
                                bgcolor: item.count > 0 ? "#ef5a29" : "#fde8e1",
                                borderRadius: 1,
                              }}
                            />
                            <Typography sx={{ fontSize: 11, color: "#6b7280" }}>
                              {item.day}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  </SectionCard>
                </Grid>
              </Grid>

              <SectionCard
                title="Escalation Trend This Term"
                icon={<TrendingUpIcon sx={{ color: "#ef5a29", fontSize: 18 }} />}
              >
                <EscalationTermChart series={trends.escalationTrendTerm} />
              </SectionCard>
            </Box>
          )}
        </>
      )}

      {/* Quick Student Summary Dialog */}
      <Dialog
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: 16, fontWeight: 700 }}>
          {selectedStudent?.name}
        </DialogTitle>
        <DialogContent dividers>
          {selectedStudent && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography sx={{ fontSize: 13 }}>
                <strong>Class:</strong> {selectedStudent.className} ({selectedStudent.section})
              </Typography>
              <Typography sx={{ fontSize: 13 }}>
                <strong>Admission No:</strong> {selectedStudent.admissionNo}
              </Typography>
              <Typography sx={{ fontSize: 13 }}>
                <strong>Roll No:</strong> {selectedStudent.rollNumber}
              </Typography>
              <Typography sx={{ fontSize: 13 }}>
                <strong>Entries ({periodMeta.label}):</strong> {selectedStudent.entries}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#16a34a" }}>
                <strong>Positive:</strong> {selectedStudent.positive}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#dc2626" }}>
                <strong>Negative:</strong> {selectedStudent.negative}
              </Typography>
              <Typography sx={{ fontSize: 13 }}>
                <strong>Net Score:</strong> {selectedStudent.netScore}
              </Typography>
              <Typography sx={{ fontSize: 13 }}>
                <strong>Escalation:</strong> {selectedStudent.escalation}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedStudent(null)} sx={{ textTransform: "none" }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearBehaviourNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearBehaviourNotice())}
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
