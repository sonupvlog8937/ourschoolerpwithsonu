import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, IconButton, InputAdornment, LinearProgress, MenuItem, Skeleton,
  Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import {
  Add, ArrowBack, ArrowForward, Assessment, Assignment, AutoAwesome, Badge,
  CalendarMonth, Category, CheckCircle, Close, DateRange, Description, EmojiEvents,
  EventNote, FactCheck, Grading, GridView, HelpOutline, HowToReg, LaptopChromebook,
  Layers, MenuBook, PlaylistAddCheck, Quiz, RadioButtonUnchecked, Refresh, RateReview,
  Search, Settings, Star, StarBorder, TableChart, Tune, Upgrade, ViewList, WorkspacePremium,
} from "@mui/icons-material";
import ExamFx from "./examFx";
import { EXAM_HUBS, getExamHub } from "./examHubs";
import { getCurrentAcademicSession } from "./examShared";
import { getTheme } from "../masterconfiguration/configThemes";
import { createExam, fetchExam, fetchExamOptions, fetchExamSummary } from "../../../state/examSlice";

const fadeUp = keyframes`from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); }`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .45s ${EASE} ${ms}ms backwards`, ...NO_MOTION });
const smooth = `all .24s ${EASE}`;

const ITEM_COLORS = ["#4f46e5", "#0d9488", "#ea580c", "#7c3aed", "#2563eb", "#16a34a", "#db2777", "#d97706"];

const HUB_ICONS = {
  config: Settings,
  conduct: FactCheck,
  marks: Grading,
  "co-scholastic": EmojiEvents,
};

const HUB_THEME = {
  config: "class-subject",
  conduct: "school-setup",
  marks: "fee-payment",
  "co-scholastic": "user-status",
};

const ITEM_ICONS = {
  terms: CalendarMonth,
  commonType: Category,
  examType: PlaylistAddCheck,
  grading: WorkspacePremium,
  system: Layers,
  schedule: EventNote,
  sysConfig: Tune,
  promote: Upgrade,
  hallTicket: Badge,
  assignment: Assignment,
  attendance: HowToReg,
  onlineExam: LaptopChromebook,
  questions: Quiz,
  marks: Grading,
  multiMarks: TableChart,
  coMarks: EmojiEvents,
  remarks: RateReview,
  remarksAll: MenuBook,
  marksReport: Assessment,
  reportCard: Description,
  rcSettings: Settings,
  rcGen: AutoAwesome,
  coArea: Category,
  coGrade: WorkspacePremium,
};

const PIN_STORAGE_KEY = "examHubPinnedLinks";

function readPinned() {
  try {
    const raw = JSON.parse(localStorage.getItem(PIN_STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

const fmtShortDate = (v) => {
  if (!v) return "-";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

/* ═══════════════════════ EXAM HUB HOME (/school/exam) ═══════════════════════ */
export default function ExamHubHome() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const summary = useSelector((s) => s.exam.summary || {});
  const [refreshing, setRefreshing] = useState(false);

  const loadLive = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([dispatch(fetchExamSummary()), dispatch(fetchExamOptions())]);
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadLive();
  }, [loadLive]);

  const totalExamRecords = useMemo(
    () => Object.values(summary).reduce((acc, item) => acc + (Number(item?.total) || 0), 0),
    [summary],
  );

  return (
    <Box className="exam-ui" sx={{ minHeight: "100vh", p: { xs: 2, md: 3 }, background: getTheme("class-subject").pageBg }}>
      <ExamFx />
      <Card
        elevation={0}
        sx={{
          mb: 2.5,
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          boxShadow: "0 4px 20px rgba(79,70,229,0.08)",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg,#4f46e5,#0d9488,#ea580c,#db2777)" }} />
        <CardContent sx={{ p: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5}>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 18, color: "#0f172a" }}>Examination Command Center</Typography>
              <Typography sx={{ fontSize: 12, color: "#64748b", mt: 0.2 }}>
                Live overview of exam configuration, conduct, marks, co-scholastic & report cards.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={`${totalExamRecords} total live record${totalExamRecords === 1 ? "" : "s"}`}
                size="small"
                sx={{ fontSize: 11, fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca", border: "1px solid #c7d2fe" }}
              />
              <Button
                size="small"
                variant="outlined"
                startIcon={<Refresh sx={{ fontSize: 15 }} />}
                onClick={loadLive}
                disabled={refreshing}
                sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600 }}
              >
                {refreshing ? "Syncing…" : "Refresh"}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        {EXAM_HUBS.map((hub, i) => {
          const theme = getTheme(HUB_THEME[hub.id]);
          const Icon = HUB_ICONS[hub.id] || Settings;
          const hubRecords = hub.items.reduce((acc, it) => acc + (Number(summary[it.resource]?.total) || 0), 0);
          const readyCount = hub.items.filter((it) => (Number(summary[it.resource]?.total) || 0) > 0).length;
          const pct = hub.items.length ? Math.round((readyCount / hub.items.length) * 100) : 0;
          return (
            <Grid item xs={12} sm={6} md={3} key={hub.id}>
              <Card
                onClick={() => navigate(`/school/exam/hub/${hub.id}`)}
                sx={{
                  height: "100%",
                  borderRadius: "8px",
                  border: `1px solid ${theme.c1}26`,
                  borderTop: `3px solid ${theme.c1}`,
                  boxShadow: `0 4px 16px ${theme.c1}14`,
                  cursor: "pointer",
                  transition: smooth,
                  "&:hover": { boxShadow: `0 12px 28px ${theme.c1}30`, transform: "translateY(-3px)", borderColor: `${theme.c1}66` },
                  ...enter(i * 65),
                }}
              >
                <CardContent sx={{ p: 2, display: "flex", flexDirection: "column", height: "100%" }}>
                  <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 1.2 }}>
                    <Box sx={{ width: 42, height: 42, borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", background: theme.gradient, color: "#fff", boxShadow: `0 4px 12px ${theme.c1}44` }}>
                      <Icon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#0f172a" }} noWrap>{hub.title}</Typography>
                      <Typography sx={{ fontSize: 10.5, color: "#64748b" }}>{hub.items.length} modules · {hubRecords} records</Typography>
                    </Box>
                    <ArrowForward sx={{ fontSize: 17, color: theme.c2 }} />
                  </Stack>
                  <Typography sx={{ fontSize: 11, color: "#475569", lineHeight: 1.5, mb: 1.5, flex: 1 }}>{hub.subtitle}</Typography>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.4 }}>
                      <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b" }}>Configured</Typography>
                      <Typography sx={{ fontSize: 10, fontWeight: 800, color: theme.c1 }}>{readyCount}/{hub.items.length} ({pct}%)</Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      sx={{
                        height: 5,
                        borderRadius: 4,
                        bgcolor: `${theme.c1}1a`,
                        "& .MuiLinearProgress-bar": { background: theme.gradient, borderRadius: 4 },
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}

/* ═══════════════════════ EXAM HUB DETAIL (/school/exam/hub/:hubId) ═══════════════════════ */
export function ExamHub() {
  const { hubId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const hub = getExamHub(hubId);
  const theme = useMemo(() => getTheme(HUB_THEME[hubId] || "class-subject"), [hubId]);

  const summary = useSelector((s) => s.exam.summary || {});
  const options = useSelector((s) => s.exam.options || {});
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const termsList = useSelector((s) => s.exam.byResource?.terms || []);
  const systemsList = useSelector((s) => s.exam.byResource?.system || []);
  const schedulesList = useSelector((s) => s.exam.byResource?.schedule || []);

  const [loadingLive, setLoadingLive] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | configured | pending | pinned
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [pinned, setPinned] = useState(readPinned);

  // Dynamic Quick-Create Modal state (for Terms, Exam Type, System Config)
  const [quickKind, setQuickKind] = useState("");
  const [quickForm, setQuickForm] = useState({});
  const [quickSaving, setQuickSaving] = useState(false);
  const [quickError, setQuickError] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const loadHubData = useCallback(async () => {
    setLoadingLive(true);
    try {
      const tasks = [dispatch(fetchExamSummary()), dispatch(fetchExamOptions())];
      if (hubId === "config") {
        tasks.push(dispatch(fetchExam("terms")), dispatch(fetchExam("system")), dispatch(fetchExam("schedule")));
      }
      await Promise.all(tasks);
    } finally {
      setLoadingLive(false);
    }
  }, [dispatch, hubId]);

  useEffect(() => {
    setSearch("");
    setStatusFilter("all");
    loadHubData();
  }, [hubId, loadHubData]);

  const togglePin = (link, e) => {
    e.stopPropagation();
    setPinned((prev) => {
      const next = prev.includes(link) ? prev.filter((l) => l !== link) : [...prev, link];
      try {
        localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const openQuickAdd = (kind, e) => {
    if (e) e.stopPropagation();
    setQuickError("");
    const defaultSession = getCurrentAcademicSession(options, allMasterSettings);
    if (kind === "terms") {
      setQuickForm({ name: "", session: defaultSession, order: (termsList.length || 0) + 1, startDate: "", endDate: "", status: "Active" });
    } else if (kind === "type") {
      setQuickForm({ name: "", commonType: options?.commonTypes?.[0]?.value || "", code: "", status: "Active" });
    } else if (kind === "system-config") {
      setQuickForm({ name: "", key: "", value: "", description: "", status: "Active" });
    }
    setQuickKind(kind);
  };

  const submitQuickAdd = async () => {
    setQuickError("");
    if (!String(quickForm.name || "").trim()) {
      setQuickError("Name is required");
      return;
    }
    if (quickKind === "terms" && !quickForm.session) {
      setQuickError("Academic Session is required");
      return;
    }
    setQuickSaving(true);
    try {
      await dispatch(createExam({ resource: quickKind, data: { ...quickForm, name: String(quickForm.name).trim() } })).unwrap();
      setQuickKind("");
      setToastMsg(
        quickKind === "terms"
          ? `Term "${quickForm.name}" created successfully`
          : quickKind === "type"
            ? `Exam Type "${quickForm.name}" created successfully`
            : `System Config "${quickForm.name}" saved successfully`,
      );
      await loadHubData();
    } catch (err) {
      setQuickError(typeof err === "string" ? err : "Unable to save record");
    } finally {
      setQuickSaving(false);
    }
  };

  const enrichedItems = useMemo(() => {
    if (!hub) return [];
    return hub.items.map((item, idx) => {
      const stats = summary[item.resource] || { total: 0, active: 0 };
      const total = Number(stats.total) || 0;
      const active = Number(stats.active) || 0;
      return {
        ...item,
        color: ITEM_COLORS[idx % ITEM_COLORS.length],
        total,
        active,
        isConfigured: total > 0,
        isPinned: pinned.includes(item.link),
      };
    });
  }, [hub, summary, pinned]);

  const hubStats = useMemo(() => {
    const totalModules = enrichedItems.length;
    const configuredModules = enrichedItems.filter((i) => i.isConfigured).length;
    const totalRecords = enrichedItems.reduce((s, i) => s + i.total, 0);
    const activeRecords = enrichedItems.reduce((s, i) => s + i.active, 0);
    const requiredItems = enrichedItems.filter((i) => i.required);
    const requiredDone = requiredItems.filter((i) => i.isConfigured).length;
    const readinessPct = requiredItems.length
      ? Math.round((requiredDone / requiredItems.length) * 100)
      : (totalModules ? Math.round((configuredModules / totalModules) * 100) : 0);
    const nextStep = requiredItems.find((i) => !i.isConfigured) || enrichedItems.find((i) => !i.isConfigured) || null;
    return { totalModules, configuredModules, totalRecords, activeRecords, requiredItems, requiredDone, readinessPct, nextStep };
  }, [enrichedItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedItems
      .filter((item) => {
        if (statusFilter === "configured" && !item.isConfigured) return false;
        if (statusFilter === "pending" && item.isConfigured) return false;
        if (statusFilter === "pinned" && !item.isPinned) return false;
        if (!q) return true;
        return item.label.toLowerCase().includes(q) || (item.desc || "").toLowerCase().includes(q);
      })
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [enrichedItems, search, statusFilter]);

  if (!hub) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ color: "#64748b", mb: 1.5 }}>Exam hub not found</Typography>
        <Button size="small" variant="contained" onClick={() => navigate("/school/exam")}>Back to Exam</Button>
      </Box>
    );
  }

  const Icon = HUB_ICONS[hub.id] || Settings;

  return (
    <Box className="exam-ui" sx={{ minHeight: "100vh", p: { xs: 1.5, md: 3 }, background: theme.pageBg, animation: `${fadeUp} .35s ${EASE}`, ...NO_MOTION }}>
      <ExamFx />

      {/* 1. Hero Header + Hub Switcher */}
      <Card
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: "8px",
          border: `1px solid ${theme.c1}26`,
          overflow: "hidden",
          boxShadow: `0 6px 24px ${theme.c1}14`,
          ...enter(0),
        }}
      >
        <Box sx={{ height: 4, background: theme.gradient }} />
        <CardContent sx={{ p: { xs: 1.75, md: 2.25 } }}>
          <Stack direction={{ xs: "column", md: "row" }} alignItems={{ md: "center" }} justifyContent="space-between" gap={1.5}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Tooltip title="Back to Exam Home">
                <IconButton size="small" onClick={() => navigate("/school/exam")} sx={{ border: "1px solid #e2e8f0", bgcolor: "#f8fafc" }}>
                  <ArrowBack sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: theme.gradient,
                  color: "#fff",
                  boxShadow: `0 6px 14px ${theme.c1}44`,
                  flexShrink: 0,
                }}
              >
                <Icon sx={{ fontSize: 22 }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography sx={{ fontWeight: 800, fontSize: 16.5, color: "#0f172a" }}>{hub.title}</Typography>
                  <Chip
                    size="small"
                    label={`${hubStats.readinessPct}% Ready`}
                    sx={{
                      height: 20,
                      fontSize: 10,
                      fontWeight: 800,
                      bgcolor: hubStats.readinessPct === 100 ? "#dcfce7" : "#eef2ff",
                      color: hubStats.readinessPct === 100 ? "#15803d" : "#4338ca",
                    }}
                  />
                </Stack>
                <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.2 }}>{hub.subtitle}</Typography>
              </Box>
            </Stack>

            {/* Quick actions & Hub switcher */}
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              {hubId === "config" ? (
                <>
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    startIcon={<Add sx={{ fontSize: 15 }} />}
                    onClick={() => openQuickAdd("terms")}
                    sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 700, background: theme.gradient }}
                  >
                    Quick Term
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Add sx={{ fontSize: 15 }} />}
                    onClick={() => openQuickAdd("type")}
                    sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, color: theme.c1, borderColor: `${theme.c1}55` }}
                  >
                    Quick Type
                  </Button>
                </>
              ) : null}
              <Button
                size="small"
                variant="outlined"
                startIcon={<Refresh sx={{ fontSize: 15 }} />}
                onClick={loadHubData}
                disabled={loadingLive}
                sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, color: "#475569", borderColor: "#cbd5e1" }}
              >
                {loadingLive ? "Syncing…" : "Refresh"}
              </Button>
            </Stack>
          </Stack>

          {/* Hub Switcher Tabs */}
          <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap sx={{ mt: 1.75, pt: 1.25, borderTop: "1px solid #f1f5f9" }}>
            {EXAM_HUBS.map((h) => {
              const active = h.id === hub.id;
              const HIcon = HUB_ICONS[h.id] || Settings;
              return (
                <Chip
                  key={h.id}
                  icon={<HIcon sx={{ fontSize: 14, color: active ? "#fff !important" : "#64748b !important" }} />}
                  label={h.title}
                  size="small"
                  clickable
                  onClick={() => navigate(`/school/exam/hub/${h.id}`)}
                  sx={{
                    fontSize: 11,
                    fontWeight: 700,
                    px: 0.5,
                    bgcolor: active ? theme.c1 : "#f8fafc",
                    color: active ? "#fff" : "#475569",
                    border: `1px solid ${active ? theme.c1 : "#e2e8f0"}`,
                    "&:hover": { bgcolor: active ? theme.c1 : "#eef2ff" },
                  }}
                />
              );
            })}
          </Stack>
        </CardContent>
        {loadingLive ? <LinearProgress sx={{ height: 2.5 }} /> : null}
      </Card>

      {toastMsg ? (
        <Alert severity="success" onClose={() => setToastMsg("")} sx={{ mb: 1.75, fontSize: 12, borderRadius: "6px" }}>
          {toastMsg}
        </Alert>
      ) : null}

      {/* 2. Live KPI Summary Row */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        {[
          {
            label: "Configured Modules",
            value: `${hubStats.configuredModules} / ${hubStats.totalModules}`,
            sub: `${hubStats.readinessPct}% core setup ready`,
            color: "#4f46e5",
            bg: "#eef2ff",
            border: "#c7d2fe",
          },
          {
            label: "Live Records",
            value: hubStats.totalRecords,
            sub: "Across all modules in hub",
            color: "#0d9488",
            bg: "#f0fdfa",
            border: "#99f6e4",
          },
          {
            label: "Active Entries",
            value: hubStats.activeRecords,
            sub: `${options?.classes?.length || 0} classes · ${options?.sessions?.length || 0} session(s)`,
            color: "#2563eb",
            bg: "#eff6ff",
            border: "#bfdbfe",
          },
          {
            label: hubStats.nextStep ? "Next Recommended Step" : "Setup Status",
            value: hubStats.nextStep ? hubStats.nextStep.label : "All Core Ready",
            sub: hubStats.nextStep ? "Click to configure now →" : "Ready to schedule & evaluate",
            color: hubStats.nextStep ? "#d97706" : "#15803d",
            bg: hubStats.nextStep ? "#fffbeb" : "#ecfdf5",
            border: hubStats.nextStep ? "#fde68a" : "#86efac",
            onClick: hubStats.nextStep ? () => navigate(hubStats.nextStep.link) : undefined,
          },
        ].map((kpi, idx) => (
          <Grid item xs={6} md={3} key={kpi.label}>
            <Card
              elevation={0}
              onClick={kpi.onClick}
              sx={{
                height: "100%",
                borderRadius: "8px",
                bgcolor: kpi.bg,
                border: `1px solid ${kpi.border}`,
                borderLeft: `4px solid ${kpi.color}`,
                cursor: kpi.onClick ? "pointer" : "default",
                transition: smooth,
                "&:hover": kpi.onClick ? { transform: "translateY(-2px)", boxShadow: `0 8px 18px ${kpi.color}25` } : undefined,
                ...enter(40 + idx * 45),
              }}
            >
              <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Typography sx={{ fontSize: 10, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: 0.4 }}>
                  {kpi.label}
                </Typography>
                <Typography sx={{ fontSize: 17, fontWeight: 800, color: kpi.color, mt: 0.3, lineHeight: 1.2 }} noWrap>
                  {loadingLive && !hubStats.totalRecords ? <Skeleton width={60} /> : kpi.value}
                </Typography>
                <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#64748b", mt: 0.3 }} noWrap>
                  {kpi.sub}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* 3. Dynamic Configuration Pipeline Tracker (shown on Config Hub) */}
      {hubId === "config" ? (
        <Card elevation={0} sx={{ mb: 2, borderRadius: "8px", border: "1px solid #e2e8f0", bgcolor: "#fff", ...enter(120) }}>
          <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 1.2 }}>
              <Box>
                <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#0f172a" }}>
                  Exam Setup Pipeline (Live Progress)
                </Typography>
                <Typography sx={{ fontSize: 11, color: "#64748b" }}>
                  Recommended order for configuring exams — click any step to open directly.
                </Typography>
              </Box>
              <Chip
                size="small"
                label={`${hubStats.requiredDone}/${hubStats.requiredItems.length} core steps done`}
                sx={{ fontSize: 10.5, fontWeight: 700, bgcolor: "#ecfdf5", color: "#047857", border: "1px solid #a7f3d0" }}
              />
            </Stack>

            <LinearProgress
              variant="determinate"
              value={hubStats.readinessPct}
              sx={{
                height: 6,
                borderRadius: 4,
                mb: 1.5,
                bgcolor: "#e2e8f0",
                "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#4f46e5,#0d9488,#10b981)", borderRadius: 4 },
              }}
            />

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", md: "repeat(5, 1fr)" }, gap: 1 }}>
              {hubStats.requiredItems.map((stepItem, i) => (
                <Box
                  key={stepItem.link}
                  onClick={() => navigate(stepItem.link)}
                  sx={{
                    p: 1,
                    borderRadius: "6px",
                    border: `1px solid ${stepItem.isConfigured ? "#86efac" : "#fde68a"}`,
                    bgcolor: stepItem.isConfigured ? "#f0fdf4" : "#fffbeb",
                    cursor: "pointer",
                    transition: smooth,
                    "&:hover": { transform: "translateY(-2px)", boxShadow: "0 4px 12px rgba(15,23,42,.08)" },
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={0.7}>
                    {stepItem.isConfigured
                      ? <CheckCircle sx={{ fontSize: 15, color: "#16a34a" }} />
                      : <RadioButtonUnchecked sx={{ fontSize: 15, color: "#d97706" }} />}
                    <Typography sx={{ fontSize: 10, fontWeight: 800, color: stepItem.isConfigured ? "#15803d" : "#b45309" }}>
                      STEP {i + 1}
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#0f172a", mt: 0.3 }} noWrap>
                    {stepItem.label}
                  </Typography>
                  <Typography sx={{ fontSize: 10, color: "#64748b" }}>
                    {stepItem.isConfigured ? `${stepItem.total} record(s)` : "Pending setup"}
                  </Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      ) : null}

      {/* 4. Search, Filter & View Controls */}
      <Card elevation={0} sx={{ mb: 2, borderRadius: "8px", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
        <CardContent sx={{ p: 1.25, "&:last-child": { pb: 1.25 } }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2} alignItems={{ sm: "center" }} justifyContent="space-between">
            <TextField
              size="small"
              placeholder={`Search inside ${hub.title}…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ fontSize: 16, color: "#64748b" }} />
                  </InputAdornment>
                ),
              }}
              sx={{ width: { xs: "100%", sm: 290 }, "& .MuiInputBase-root": { fontSize: 12, bgcolor: "#f8fafc", borderRadius: "6px" } }}
            />

            <Stack direction="row" spacing={0.7} alignItems="center" flexWrap="wrap" useFlexGap>
              {[
                ["all", `All (${enrichedItems.length})`],
                ["configured", `Configured (${hubStats.configuredModules})`],
                ["pending", `Needs Setup (${enrichedItems.length - hubStats.configuredModules})`],
                ["pinned", `Pinned (${enrichedItems.filter((i) => i.isPinned).length})`],
              ].map(([val, lbl]) => (
                <Chip
                  key={val}
                  label={lbl}
                  size="small"
                  clickable
                  onClick={() => setStatusFilter(val)}
                  sx={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    bgcolor: statusFilter === val ? theme.c1 : "#f1f5f9",
                    color: statusFilter === val ? "#fff" : "#475569",
                  }}
                />
              ))}
              <Box sx={{ display: "inline-flex", border: "1px solid #e2e8f0", borderRadius: "6px", overflow: "hidden", ml: 0.5 }}>
                <Tooltip title="Grid View">
                  <IconButton size="small" onClick={() => setViewMode("grid")} sx={{ borderRadius: 0, bgcolor: viewMode === "grid" ? "#eef2ff" : "#fff", color: viewMode === "grid" ? "#4f46e5" : "#64748b" }}>
                    <GridView sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="List View">
                  <IconButton size="small" onClick={() => setViewMode("list")} sx={{ borderRadius: 0, bgcolor: viewMode === "list" ? "#eef2ff" : "#fff", color: viewMode === "list" ? "#4f46e5" : "#64748b" }}>
                    <ViewList sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* 5. Dynamic Module Cards (Grid or List View) */}
      <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
        {filteredItems.map((item, i) => {
          const ItemIcon = ITEM_ICONS[item.icon] || HelpOutline;
          const col = item.color;
          return (
            <Grid item xs={12} sm={viewMode === "list" ? 12 : 6} md={viewMode === "list" ? 6 : 4} lg={viewMode === "list" ? 6 : 3} key={item.link + item.label}>
              <Card
                elevation={0}
                onClick={() => navigate(item.link)}
                sx={{
                  height: "100%",
                  borderRadius: "8px",
                  border: `1px solid ${col}26`,
                  borderLeft: `4px solid ${col}`,
                  background: `linear-gradient(135deg, ${col}0c 0%, #ffffff 65%)`,
                  cursor: "pointer",
                  transition: smooth,
                  "&:hover": {
                    boxShadow: `0 10px 26px ${col}2c`,
                    transform: "translateY(-3px)",
                    borderColor: `${col}66`,
                    "& .hub-arrow": { transform: "translateX(4px)" },
                  },
                  ...enter(50 + Math.min(i, 12) * 35),
                }}
              >
                <CardContent sx={{ p: 1.6, "&:last-child": { pb: 1.5 }, display: "flex", flexDirection: "column", height: "100%" }}>
                  <Stack direction="row" alignItems="flex-start" spacing={1.1}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "7px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: `${col}18`,
                        color: col,
                        border: `1px solid ${col}33`,
                        flexShrink: 0,
                      }}
                    >
                      <ItemIcon sx={{ fontSize: 19 }} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.5}>
                        <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#0f172a" }} noWrap>
                          {item.label}
                        </Typography>
                        <Tooltip title={item.isPinned ? "Unpin module" : "Pin to top"}>
                          <IconButton
                            size="small"
                            onClick={(e) => togglePin(item.link, e)}
                            sx={{ p: 0.3, color: item.isPinned ? "#f59e0b" : "#cbd5e1", "&:hover": { color: "#f59e0b" } }}
                          >
                            {item.isPinned ? <Star sx={{ fontSize: 16 }} /> : <StarBorder sx={{ fontSize: 16 }} />}
                          </IconButton>
                        </Tooltip>
                      </Stack>
                      <Typography sx={{ fontSize: 10.8, color: "#64748b", mt: 0.3, lineHeight: 1.4 }}>
                        {item.desc}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* Live Record Count + Quick Add + Open Footer */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={0.8}
                    sx={{ mt: "auto", pt: 1.25, borderTop: "1px dashed #e2e8f0" }}
                  >
                    <Stack direction="row" spacing={0.6} alignItems="center">
                      <Chip
                        size="small"
                        label={item.isConfigured ? `${item.total} record${item.total === 1 ? "" : "s"}` : "Not configured"}
                        sx={{
                          height: 20,
                          fontSize: 10,
                          fontWeight: 700,
                          bgcolor: item.isConfigured ? "#ecfdf5" : "#fffbeb",
                          color: item.isConfigured ? "#047857" : "#b45309",
                          border: `1px solid ${item.isConfigured ? "#a7f3d0" : "#fde68a"}`,
                        }}
                      />
                      {item.active > 0 ? (
                        <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b" }}>
                          ({item.active} active)
                        </Typography>
                      ) : null}
                    </Stack>

                    <Stack direction="row" spacing={0.5} alignItems="center">
                      {item.quickAdd ? (
                        <Button
                          size="small"
                          onClick={(e) => openQuickAdd(item.quickAdd, e)}
                          sx={{
                            minWidth: 0,
                            px: 0.9,
                            py: 0.15,
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: "none",
                            color: col,
                            bgcolor: `${col}12`,
                            borderRadius: "4px",
                            "&:hover": { bgcolor: `${col}24` },
                          }}
                        >
                          + Quick
                        </Button>
                      ) : null}
                      <ArrowForward className="hub-arrow" sx={{ fontSize: 15, color: col, transition: smooth }} />
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}

        {!filteredItems.length ? (
          <Grid item xs={12}>
            <Card elevation={0} sx={{ p: 4, textAlign: "center", borderRadius: "8px", border: "1px dashed #cbd5e1", bgcolor: "#fff" }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#475569" }}>No matching modules found</Typography>
              <Button size="small" onClick={() => { setSearch(""); setStatusFilter("all"); }} sx={{ mt: 1, textTransform: "none", fontSize: 11.5 }}>
                Reset Filters
              </Button>
            </Card>
          </Grid>
        ) : null}
      </Grid>

      {/* 6. Live Configuration Snapshot Panel (Dynamic real records from DB on Config Hub) */}
      {hubId === "config" ? (
        <Grid container spacing={2}>
          {/* Active Exam Systems & Terms */}
          <Grid item xs={12} md={6}>
            <Card elevation={0} sx={{ height: "100%", borderRadius: "8px", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
              <CardContent sx={{ p: 1.75 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.2 }}>
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <Layers sx={{ fontSize: 17, color: "#4f46e5" }} />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#0f172a" }}>
                      Active Terms &amp; Exam Systems
                    </Typography>
                  </Stack>
                  <Button size="small" onClick={() => navigate("/school/exam/system")} sx={{ textTransform: "none", fontSize: 11 }}>
                    Manage →
                  </Button>
                </Stack>

                <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", textTransform: "uppercase", mb: 0.6 }}>
                  Configured Terms ({termsList.length})
                </Typography>
                <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                  {termsList.slice(0, 8).map((t) => (
                    <Chip
                      key={t._id}
                      icon={<DateRange sx={{ fontSize: 13 }} />}
                      label={`${t.name}${t.session ? ` · ${t.session}` : ""}`}
                      size="small"
                      onClick={() => navigate("/school/exam/terms")}
                      sx={{ fontSize: 10.5, fontWeight: 600, bgcolor: "#eef2ff", color: "#3730a3", border: "1px solid #c7d2fe" }}
                    />
                  ))}
                  {!termsList.length ? (
                    <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>No exam terms created yet</Typography>
                  ) : null}
                </Stack>

                <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", textTransform: "uppercase", mb: 0.6 }}>
                  Exam Systems ({systemsList.length})
                </Typography>
                <Stack spacing={0.7}>
                  {systemsList.slice(0, 5).map((sys) => (
                    <Box
                      key={sys._id}
                      onClick={() => navigate("/school/exam/system")}
                      sx={{
                        p: 0.9,
                        px: 1.2,
                        borderRadius: "6px",
                        border: "1px solid #e2e8f0",
                        bgcolor: "#f8fafc",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: "pointer",
                        "&:hover": { bgcolor: "#eef2ff", borderColor: "#c7d2fe" },
                      }}
                    >
                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#0f172a" }}>
                          {sys.name || sys.className || "Exam System"}
                        </Typography>
                        <Typography sx={{ fontSize: 10, color: "#64748b" }}>
                          {(sys.subjects?.length || sys.subjectAssignments?.length || 0)} subjects · {sys.session || "All sessions"}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={sys.status || "Active"}
                        sx={{ height: 20, fontSize: 10, fontWeight: 700, bgcolor: "#ecfdf5", color: "#047857" }}
                      />
                    </Box>
                  ))}
                  {!systemsList.length ? (
                    <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>No exam systems configured yet</Typography>
                  ) : null}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Exam Schedules */}
          <Grid item xs={12} md={6}>
            <Card elevation={0} sx={{ height: "100%", borderRadius: "8px", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
              <CardContent sx={{ p: 1.75 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.2 }}>
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <EventNote sx={{ fontSize: 17, color: "#0d9488" }} />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#0f172a" }}>
                      Recent Exam Schedules ({schedulesList.length})
                    </Typography>
                  </Stack>
                  <Button size="small" onClick={() => navigate("/school/exam/schedule")} sx={{ textTransform: "none", fontSize: 11, color: "#0d9488" }}>
                    View All →
                  </Button>
                </Stack>

                <Stack spacing={0.8}>
                  {schedulesList.slice(-6).reverse().map((sch) => (
                    <Box
                      key={sch._id}
                      onClick={() => navigate("/school/exam/schedule")}
                      sx={{
                        p: 0.9,
                        px: 1.2,
                        borderRadius: "6px",
                        border: "1px solid #e2e8f0",
                        borderLeft: "3px solid #0d9488",
                        bgcolor: "#f8fafc",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 1,
                        cursor: "pointer",
                        "&:hover": { bgcolor: "#f0fdfa", borderColor: "#99f6e4" },
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#0f172a" }} noWrap>
                          {sch.examName || sch.examType || "Exam Schedule"}
                        </Typography>
                        <Typography sx={{ fontSize: 10, color: "#64748b" }} noWrap>
                          Class {sch.className || "-"}{sch.section ? ` - ${sch.section}` : ""} · {(sch.subjects || []).length} subject(s)
                          {sch.subjects?.[0]?.date ? ` · Starts ${fmtShortDate(sch.subjects[0].date)}` : ""}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={sch.status || "Scheduled"}
                        sx={{ height: 20, fontSize: 10, fontWeight: 700, bgcolor: "#f0fdfa", color: "#0f766e", border: "1px solid #99f6e4" }}
                      />
                    </Box>
                  ))}
                  {!schedulesList.length ? (
                    <Typography sx={{ fontSize: 11, color: "#94a3b8", py: 2, textAlign: "center" }}>
                      No exam schedules created yet — click Exam Schedule to add one.
                    </Typography>
                  ) : null}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : null}

      {/* 7. Dynamic Quick-Create Modal */}
      <Dialog open={Boolean(quickKind)} onClose={() => setQuickKind("")} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 14, fontWeight: 800, borderBottom: "1px solid #e2e8f0", py: 1.25 }}>
          <span>
            {quickKind === "terms" ? "Quick Add Exam Term" : quickKind === "type" ? "Quick Add Exam Type" : "Quick Add System Config"}
          </span>
          <IconButton size="small" onClick={() => setQuickKind("")}><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: "16px !important" }}>
          <Stack spacing={1.5}>
            {quickError ? <Alert severity="error" sx={{ fontSize: 11.5, py: 0.2 }}>{quickError}</Alert> : null}
            <TextField
              fullWidth
              size="small"
              required
              label={quickKind === "terms" ? "Term Name (e.g. Term 1)" : quickKind === "type" ? "Exam Type Name (e.g. Unit Test 1)" : "Config Name"}
              value={quickForm.name || ""}
              onChange={(e) => setQuickForm((p) => ({ ...p, name: e.target.value }))}
            />

            {quickKind === "terms" ? (
              <>
                <TextField
                  select
                  fullWidth
                  size="small"
                  required
                  label="Academic Session"
                  value={quickForm.session || ""}
                  onChange={(e) => setQuickForm((p) => ({ ...p, session: e.target.value }))}
                >
                  {(options?.sessions || []).map((s) => (
                    <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                  ))}
                </TextField>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Display Order"
                  value={quickForm.order ?? 1}
                  onChange={(e) => setQuickForm((p) => ({ ...p, order: Number(e.target.value) || 1 }))}
                />
                <Stack direction="row" spacing={1}>
                  <TextField fullWidth size="small" type="date" label="Start Date" InputLabelProps={{ shrink: true }} value={quickForm.startDate || ""} onChange={(e) => setQuickForm((p) => ({ ...p, startDate: e.target.value }))} />
                  <TextField fullWidth size="small" type="date" label="End Date" InputLabelProps={{ shrink: true }} value={quickForm.endDate || ""} onChange={(e) => setQuickForm((p) => ({ ...p, endDate: e.target.value }))} />
                </Stack>
              </>
            ) : null}

            {quickKind === "type" ? (
              <>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Common Type"
                  value={quickForm.commonType || ""}
                  onChange={(e) => setQuickForm((p) => ({ ...p, commonType: e.target.value }))}
                >
                  <MenuItem value="">None</MenuItem>
                  {(options?.commonTypes || []).map((c) => (
                    <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>
                  ))}
                </TextField>
                <TextField
                  fullWidth
                  size="small"
                  label="Short Code (e.g. UT1)"
                  value={quickForm.code || ""}
                  onChange={(e) => setQuickForm((p) => ({ ...p, code: e.target.value }))}
                />
              </>
            ) : null}

            {quickKind === "system-config" ? (
              <>
                <TextField fullWidth size="small" label="Key (e.g. pass_percentage)" value={quickForm.key || ""} onChange={(e) => setQuickForm((p) => ({ ...p, key: e.target.value }))} />
                <TextField fullWidth size="small" label="Value (e.g. 33)" value={quickForm.value || ""} onChange={(e) => setQuickForm((p) => ({ ...p, value: e.target.value }))} />
                <TextField fullWidth size="small" multiline minRows={2} label="Description" value={quickForm.description || ""} onChange={(e) => setQuickForm((p) => ({ ...p, description: e.target.value }))} />
              </>
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.25, borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setQuickKind("")} sx={{ textTransform: "none", fontSize: 12 }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={quickSaving}
            onClick={submitQuickAdd}
            sx={{ textTransform: "none", fontSize: 12, fontWeight: 700, background: theme.gradient }}
          >
            {quickSaving ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
