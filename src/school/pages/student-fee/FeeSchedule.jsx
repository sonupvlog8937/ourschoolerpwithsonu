import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AccountBalanceWallet,
  CalendarMonth,
  Category,
  CheckCircle,
  Clear,
  Close,
  ContentCopy,
  DeleteOutline,
  EditOutlined,
  EventNoteOutlined,
  FileDownloadOutlined,
  GridView,
  HourglassEmpty,
  ReceiptLong,
  Refresh,
  Search,
  TableChart,
  TableView,
  TrendingUp,
  WarningAmber,
} from "@mui/icons-material";
import {
  clearClassFeeSchedule,
  clearClassScheduleOnServer,
  clearStudentFeeNotice,
  copyClassFeeSchedule,
  fetchClassFeeSchedule,
  fetchClassScheduleOverview,
  fetchStudentFeeOptions,
  saveClassFeeSchedule,
} from "../../../state/studentFeeSlice";
import FeeScheduleEditorDialog from "./FeeScheduleEditorDialog";
import { downloadClassFeeScheduleExcel, downloadClassFeeSchedulePdf } from "./feeSchedulePdf";

// Multi-color vibrant ERP palette
const PALETTE = [
  "#4f46e5", // Indigo
  "#0d9488", // Teal
  "#ea580c", // Orange
  "#db2777", // Pink
  "#7c3aed", // Violet
  "#0284c7", // Sky
  "#16a34a", // Emerald
  "#d97706", // Amber
];

const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const fmtCellAmount = (value) => {
  const num = Number(value) || 0;
  if (!num) return "-";
  return num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};

const fmtTotalAmount = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};

const fmtInr = (value) => `₹${fmtTotalAmount(value)}`;

const selectSx = (accent = "#4f46e5") => ({
  height: 33,
  fontSize: 12,
  bgcolor: "#fff",
  borderRadius: RADIUS,
  color: "#1e293b",
  fontWeight: 600,
  "& .MuiSelect-select": { py: "5px", px: 1.25 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "&.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const menuProps = {
  PaperProps: {
    sx: {
      mt: 0.5,
      borderRadius: RADIUS,
      border: "1px solid #e2e8f0",
      boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
      maxHeight: 300,
    },
  },
};

const softBtn = (color) => ({
  height: 33,
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  px: 1.35,
  borderRadius: RADIUS,
  color,
  bgcolor: tint(color, 8),
  border: `1px solid ${tint(color, 30)}`,
  whiteSpace: "nowrap",
  transition: "all .18s ease",
  "&:hover": { bgcolor: tint(color, 15), borderColor: color, transform: "translateY(-1px)" },
  "&.Mui-disabled": { color: "#94a3b8", bgcolor: "#f1f5f9", borderColor: "#e2e8f0" },
});

const gradBtn = (from, to) => ({
  height: 33,
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  px: 1.6,
  borderRadius: RADIUS,
  color: "#fff",
  backgroundImage: `linear-gradient(135deg, ${from}, ${to})`,
  boxShadow: "none",
  whiteSpace: "nowrap",
  transition: "all .18s ease",
  "&:hover": {
    boxShadow: `0 6px 14px ${tint(from, 34)}`,
    transform: "translateY(-1px)",
    filter: "brightness(1.03)",
  },
  "&.Mui-disabled": {
    backgroundImage: "none",
    bgcolor: "#e2e8f0",
    color: "#94a3b8",
  },
});

export default function FeeSchedule() {
  const dispatch = useDispatch();
  const {
    options,
    optionsLoading,
    classSchedule,
    classScheduleLoading,
    classScheduleSaving,
    classScheduleOverview,
    classScheduleOverviewLoading,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const [viewMode, setViewMode] = useState("matrix"); // "matrix" | "overview"
  const [session, setSession] = useState("");
  const [classId, setClassId] = useState("");
  const [hasRequestedLoad, setHasRequestedLoad] = useState(false);
  const [feeHeadSearch, setFeeHeadSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [copyForm, setCopyForm] = useState({ fromSession: "", fromClassId: "", overwrite: true });
  const [localNotice, setLocalNotice] = useState({ open: false, severity: "info", message: "" });
  const [pdfExporting, setPdfExporting] = useState(false);

  // Load dynamic DB options on mount
  useEffect(() => {
    dispatch(fetchStudentFeeOptions());
    return () => {
      dispatch(clearClassFeeSchedule());
    };
  }, [dispatch]);

  // Auto-select DB's active/current session
  useEffect(() => {
    if (!session && options) {
      const preferred = options.defaultSession || options.sessions?.[0]?.value || "";
      if (preferred) setSession(preferred);
    }
  }, [options, session]);

  // Load All-Classes Overview when viewing overview tab
  useEffect(() => {
    if (viewMode === "overview" && session) {
      dispatch(fetchClassScheduleOverview(session));
    }
  }, [dispatch, viewMode, session]);

  const sessions = useMemo(() => options?.sessions || [], [options]);
  const classes = useMemo(() => options?.classes || [], [options]);
  const feeTypes = useMemo(() => options?.feeTypes || [], [options]);
  const sessionCoverage = useMemo(
    () => (session ? options?.scheduleCoverage?.[session] || {} : {}),
    [options, session]
  );

  const selectedSessionObj = useMemo(
    () => sessions.find((s) => s.value === session) || null,
    [sessions, session]
  );
  const selectedClassObj = useMemo(
    () => classes.find((c) => c.value === classId) || null,
    [classes, classId]
  );

  const activeSchedule = useMemo(() => {
    if (!classSchedule || !session || !classId) return null;
    if (classSchedule.session === session && classSchedule.classId === classId) {
      return classSchedule;
    }
    return null;
  }, [classSchedule, session, classId]);

  const visibleRows = useMemo(() => {
    const rows = activeSchedule?.rows || [];
    const q = feeHeadSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => String(r.feeType || "").toLowerCase().includes(q));
  }, [activeSchedule, feeHeadSearch]);

  // Compute Peak Term & Fee Head Breakdown for KPI strip
  const matrixInsights = useMemo(() => {
    if (!activeSchedule?.hasSchedule) return null;
    let peakTerm = { name: "-", amount: 0 };
    (activeSchedule.terms || []).forEach((t) => {
      const val = Number(activeSchedule.termTotals?.[t.key]) || 0;
      if (val > peakTerm.amount) peakTerm = { name: t.name, amount: val };
    });
    const grand = Number(activeSchedule.grandTotal) || 0;
    const shares = (activeSchedule.rows || []).map((r, i) => ({
      feeType: r.feeType,
      total: Number(r.total) || 0,
      pct: grand > 0 ? Number(((Number(r.total) / grand) * 100).toFixed(1)) : 0,
      color: PALETTE[i % PALETTE.length],
    }));
    return { peakTerm, shares };
  }, [activeSchedule]);

  const canLoad = Boolean(session && classId);
  const showMatrixCard = hasRequestedLoad || Boolean(activeSchedule);

  const notify = (message, severity = "info") => {
    setLocalNotice({ open: true, severity, message });
  };

  const loadScheduleFor = async (targetSession, targetClassId) => {
    if (!targetSession || !targetClassId) return null;
    setHasRequestedLoad(true);
    setFeeHeadSearch("");
    return dispatch(fetchClassFeeSchedule({ session: targetSession, classId: targetClassId }));
  };

  const handleLoadSchedule = () => loadScheduleFor(session, classId);

  const handleSessionChange = (nextSession) => {
    setSession(nextSession);
    setHasRequestedLoad(false);
    setFeeHeadSearch("");
  };

  const handleClassChange = (nextClassId) => {
    setClassId(nextClassId);
    setHasRequestedLoad(false);
    setFeeHeadSearch("");
  };

  const handleQuickPickClass = (targetClassId) => {
    setClassId(targetClassId);
    setViewMode("matrix");
    loadScheduleFor(session, targetClassId);
  };

  const ensureLoadedSchedule = async () => {
    if (!session || !classId) {
      notify("Please select a session and class first.", "warning");
      return null;
    }
    if (activeSchedule) return activeSchedule;
    const action = await loadScheduleFor(session, classId);
    if (action && fetchClassFeeSchedule.fulfilled.match(action)) {
      return action.payload;
    }
    return null;
  };

  const handleDownloadPdf = async () => {
    setPdfExporting(true);
    try {
      const scheduleToPrint = await ensureLoadedSchedule();
      if (!scheduleToPrint) return;
      if (!scheduleToPrint.hasSchedule || !scheduleToPrint.rows?.length) {
        notify(`No fee schedule configured for ${scheduleToPrint.className} (${session}).`, "warning");
        return;
      }
      await downloadClassFeeSchedulePdf(scheduleToPrint);
      notify(`PDF downloaded for ${scheduleToPrint.className} (${session}).`, "success");
    } catch {
      notify("Unable to generate PDF. Please try again.", "error");
    } finally {
      setPdfExporting(false);
    }
  };

  const handleDownloadExcel = async () => {
    try {
      const scheduleToExport = await ensureLoadedSchedule();
      if (!scheduleToExport) return;
      if (!scheduleToExport.hasSchedule || !scheduleToExport.rows?.length) {
        notify(`No fee schedule configured for ${scheduleToExport.className} (${session}).`, "warning");
        return;
      }
      downloadClassFeeScheduleExcel(scheduleToExport);
      notify(`Excel exported for ${scheduleToExport.className} (${session}).`, "success");
    } catch {
      notify("Unable to export Excel. Please try again.", "error");
    }
  };

  const handleOpenEditor = async (targetClassId = classId) => {
    if (!session || !targetClassId) {
      notify("Please select a session and class first.", "warning");
      return;
    }
    if (targetClassId !== classId) {
      setClassId(targetClassId);
      setViewMode("matrix");
    }
    if (!activeSchedule || activeSchedule.classId !== targetClassId) {
      await loadScheduleFor(session, targetClassId);
    }
    setEditorOpen(true);
  };

  const handleSaveMatrix = async (payload) => {
    const action = await dispatch(saveClassFeeSchedule(payload));
    if (saveClassFeeSchedule.fulfilled.match(action)) {
      setHasRequestedLoad(true);
      if (viewMode === "overview" && session) {
        dispatch(fetchClassScheduleOverview(session));
      }
      return true;
    }
    return false;
  };

  const handleOpenCopy = (targetClassId = classId) => {
    if (!session || !targetClassId) {
      notify("Select the target session and class first.", "warning");
      return;
    }
    if (targetClassId !== classId) setClassId(targetClassId);
    const otherConfigured = classes.find(
      (c) => c.value !== targetClassId && (options?.scheduleCoverage?.[session]?.[c.value] || 0) > 0
    );
    setCopyForm({
      fromSession: session,
      fromClassId: otherConfigured?.value || "",
      overwrite: true,
    });
    setCopyOpen(true);
  };

  const handleConfirmCopy = async () => {
    if (!copyForm.fromSession || !copyForm.fromClassId) {
      notify("Select a source session and class to copy from.", "warning");
      return;
    }
    const action = await dispatch(
      copyClassFeeSchedule({
        fromSession: copyForm.fromSession,
        fromClassId: copyForm.fromClassId,
        toSession: session,
        toClassId: classId,
        overwrite: copyForm.overwrite,
      })
    );
    if (copyClassFeeSchedule.fulfilled.match(action)) {
      setCopyOpen(false);
      setHasRequestedLoad(true);
      if (viewMode === "overview" && session) {
        dispatch(fetchClassScheduleOverview(session));
      }
    }
  };

  const handleConfirmClear = async () => {
    if (!session || !classId) return;
    const action = await dispatch(clearClassScheduleOnServer({ session, classId }));
    if (clearClassScheduleOnServer.fulfilled.match(action)) {
      setConfirmClearOpen(false);
      if (viewMode === "overview" && session) {
        dispatch(fetchClassScheduleOverview(session));
      }
    }
  };

  const handleRefreshAll = () => {
    dispatch(fetchStudentFeeOptions());
    if (viewMode === "overview" && session) {
      dispatch(fetchClassScheduleOverview(session));
    } else if (canLoad && (hasRequestedLoad || activeSchedule)) {
      dispatch(fetchClassFeeSchedule({ session, classId }));
    }
  };

  const copySourceCoverage = useMemo(
    () => (copyForm.fromSession ? options?.scheduleCoverage?.[copyForm.fromSession] || {} : {}),
    [options, copyForm.fromSession]
  );

  const configuredCount = useMemo(
    () => Object.values(sessionCoverage).filter((c) => Number(c) > 0).length,
    [sessionCoverage]
  );

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2 },
        minHeight: "calc(100vh - 64px)",
        fontSize: 12,
        background:
          "radial-gradient(760px 340px at 0% 0%, #6366f11a 0%, transparent 60%), radial-gradient(700px 320px at 100% 0%, #f9731618 0%, transparent 60%), radial-gradient(740px 360px at 50% 100%, #14b8a618 0%, transparent 60%), #f8fafc",
      }}
    >
      <Card
        elevation={0}
        sx={{
          maxWidth: 1440,
          mx: "auto",
          borderRadius: RADIUS,
          overflow: "hidden",
          bgcolor: "rgba(255,255,255,0.95)",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(79, 70, 229, 0.06)",
        }}
      >
        {/* Multi-color Rainbow Top Accent Bar */}
        <Box
          sx={{
            height: 3.5,
            backgroundImage: "linear-gradient(90deg, #4f46e5, #0d9488, #f59e0b, #ea580c, #ec4899, #06b6d4)",
          }}
        />

        <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
          {/* Header Row */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "flex-start", md: "center" }}
            justifyContent="space-between"
            spacing={1.25}
            sx={{ mb: 1.75 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: RADIUS,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  backgroundImage: "linear-gradient(135deg, #4f46e5, #db2777)",
                  boxShadow: "0 6px 14px rgba(79, 70, 229, 0.28)",
                  flexShrink: 0,
                }}
              >
                <ReceiptLong sx={{ fontSize: 18 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={0.85} flexWrap="wrap" useFlexGap>
                  <Typography
                    sx={{
                      fontSize: 14.5,
                      fontWeight: 800,
                      letterSpacing: 0.3,
                      background: "linear-gradient(90deg, #4f46e5, #ea580c)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    CLASS-WISE FEE SCHEDULE
                  </Typography>
                  {selectedSessionObj ? (
                    <Chip
                      size="small"
                      label={selectedSessionObj.isCurrentSession ? `${session} · Active DB Session` : session}
                      sx={{
                        height: 20,
                        fontSize: 10,
                        fontWeight: 700,
                        borderRadius: "4px",
                        bgcolor: selectedSessionObj.isCurrentSession ? "#ecfdf5" : "#eef2ff",
                        color: selectedSessionObj.isCurrentSession ? "#15803d" : "#4f46e5",
                        border: `1px solid ${selectedSessionObj.isCurrentSession ? "#bbf7d0" : "#c7d2fe"}`,
                      }}
                    />
                  ) : null}
                  {classes.length > 0 ? (
                    <Chip
                      size="small"
                      label={`${configuredCount}/${classes.length} Classes Set`}
                      sx={{
                        height: 20,
                        fontSize: 10,
                        fontWeight: 700,
                        borderRadius: "4px",
                        bgcolor: "#f0fdfa",
                        color: "#0f766e",
                        border: "1px solid #99f6e4",
                      }}
                    />
                  ) : null}
                </Stack>
                <Typography sx={{ fontSize: 11, color: "#64748b", mt: 0.15 }}>
                  Dynamic term-wise fee structure synced with database sessions, classes &amp; fee terms.
                </Typography>
              </Box>
            </Stack>

            {/* View Toggle + Utility Actions */}
            <Stack direction="row" spacing={0.85} alignItems="center" flexWrap="wrap" useFlexGap>
              <Box
                sx={{
                  display: "inline-flex",
                  p: 0.35,
                  borderRadius: RADIUS,
                  bgcolor: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Button
                  size="small"
                  onClick={() => setViewMode("matrix")}
                  startIcon={<TableChart sx={{ fontSize: 14 }} />}
                  sx={{
                    height: 26,
                    px: 1.2,
                    textTransform: "none",
                    fontSize: 11,
                    fontWeight: 700,
                    borderRadius: "4px",
                    color: viewMode === "matrix" ? "#fff" : "#475569",
                    backgroundImage: viewMode === "matrix" ? "linear-gradient(135deg, #4f46e5, #7c3aed)" : "none",
                  }}
                >
                  Class Matrix
                </Button>
                <Button
                  size="small"
                  onClick={() => setViewMode("overview")}
                  startIcon={<GridView sx={{ fontSize: 14 }} />}
                  sx={{
                    height: 26,
                    px: 1.2,
                    textTransform: "none",
                    fontSize: 11,
                    fontWeight: 700,
                    borderRadius: "4px",
                    color: viewMode === "overview" ? "#fff" : "#475569",
                    backgroundImage: viewMode === "overview" ? "linear-gradient(135deg, #0d9488, #0284c7)" : "none",
                  }}
                >
                  All Classes
                </Button>
              </Box>

              <Tooltip title="Refresh from server" arrow>
                <span>
                  <IconButton
                    size="small"
                    onClick={handleRefreshAll}
                    disabled={optionsLoading || classScheduleLoading || classScheduleOverviewLoading}
                    sx={{
                      width: 32,
                      height: 32,
                      color: "#0891b2",
                      bgcolor: "#ecfeff",
                      border: "1px solid #a5f3fc",
                      borderRadius: RADIUS,
                      "&:hover": { bgcolor: "#cffafe" },
                    }}
                  >
                    <Refresh sx={{ fontSize: 16 }} />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>

          {/* Notice if DB has no sessions configured yet */}
          {options && options.sessionsFromDb === false ? (
            <Alert
              severity="info"
              sx={{ mb: 1.5, py: 0.2, fontSize: 11.5, borderRadius: RADIUS, alignItems: "center" }}
            >
              No academic sessions found in Session Management yet — using current session <strong>{session}</strong>. Add sessions in Master Configuration → Session to manage multiple sessions.
            </Alert>
          ) : null}

          {/* Primary Filter & Colorful Action Bar */}
          <Box
            sx={{
              p: 1.25,
              borderRadius: RADIUS,
              bgcolor: "#f8fafc",
              border: "1px solid #e2e8f0",
              backgroundImage: "linear-gradient(90deg, #eef2ff55, #f0fdfa55, #fff7ed55)",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              alignItems={{ xs: "stretch", sm: "center" }}
              flexWrap="wrap"
              useFlexGap
            >
              {/* DB Session Dropdown */}
              <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 190 } }}>
                <Select
                  displayEmpty
                  value={session}
                  onChange={(e) => handleSessionChange(e.target.value)}
                  disabled={optionsLoading && !sessions.length}
                  MenuProps={menuProps}
                  sx={selectSx("#4f46e5")}
                  renderValue={(selected) =>
                    selected ? (
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <CalendarMonth sx={{ fontSize: 14, color: "#4f46e5" }} />
                        <span>{selected}</span>
                      </Stack>
                    ) : (
                      <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>
                        {optionsLoading ? "Loading sessions..." : "Select Session"}
                      </Box>
                    )
                  }
                >
                  {sessions.map((s) => (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12, py: 0.75 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%" spacing={1.25}>
                        <Box>
                          <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#1e293b", lineHeight: 1.2 }}>
                            {s.label}
                          </Typography>
                          {s.startDate && s.endDate ? (
                            <Typography sx={{ fontSize: 10, color: "#64748b" }}>
                              {s.startDate} to {s.endDate}
                            </Typography>
                          ) : null}
                        </Box>
                        {s.isCurrentSession ? (
                          <Chip
                            size="small"
                            label="Current"
                            sx={{ height: 17, fontSize: 9.5, fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }}
                          />
                        ) : null}
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {viewMode === "matrix" ? (
                <>
                  {/* Dynamic Class Dropdown */}
                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 205 } }}>
                    <Select
                      displayEmpty
                      value={classId}
                      onChange={(e) => handleClassChange(e.target.value)}
                      disabled={optionsLoading && !classes.length}
                      MenuProps={menuProps}
                      sx={selectSx("#0d9488")}
                      renderValue={(selected) =>
                        selected ? (
                          selectedClassObj?.label || selected
                        ) : (
                          <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>
                            {optionsLoading ? "Loading classes..." : "Class"}
                          </Box>
                        )
                      }
                    >
                      <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                        Select Class
                      </MenuItem>
                      {classes.map((cls) => {
                        const headCount = sessionCoverage[cls.value] || 0;
                        return (
                          <MenuItem key={cls.value} value={cls.value} sx={{ fontSize: 12, py: 0.65 }}>
                            <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%" spacing={1.5}>
                              <span style={{ fontWeight: 600 }}>{cls.label}</span>
                              {headCount > 0 ? (
                                <Chip
                                  size="small"
                                  label={`${headCount} head${headCount === 1 ? "" : "s"}`}
                                  sx={{ height: 17, fontSize: 9.5, fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }}
                                />
                              ) : (
                                <Typography sx={{ fontSize: 10, color: "#94a3b8" }}>Not set</Typography>
                              )}
                            </Stack>
                          </MenuItem>
                        );
                      })}
                    </Select>
                  </FormControl>

                  {/* Load Schedule */}
                  <Button
                    variant="contained"
                    disableElevation
                    disabled={!canLoad || classScheduleLoading}
                    onClick={handleLoadSchedule}
                    startIcon={
                      classScheduleLoading ? (
                        <CircularProgress size={13} color="inherit" />
                      ) : (
                        <Search sx={{ fontSize: 15 }} />
                      )
                    }
                    sx={gradBtn("#4f46e5", "#7c3aed")}
                  >
                    {classScheduleLoading ? "Loading..." : "Load Schedule"}
                  </Button>

                  {/* Download PDF */}
                  <Button
                    variant="contained"
                    disableElevation
                    disabled={pdfExporting || classScheduleLoading}
                    onClick={handleDownloadPdf}
                    startIcon={
                      pdfExporting ? (
                        <CircularProgress size={13} color="inherit" />
                      ) : (
                        <FileDownloadOutlined sx={{ fontSize: 16 }} />
                      )
                    }
                    sx={gradBtn("#ea580c", "#e11d48")}
                  >
                    {pdfExporting ? "Exporting..." : "Download PDF"}
                  </Button>

                  {/* Export Excel */}
                  <Button
                    size="small"
                    disabled={!canLoad || classScheduleLoading}
                    onClick={handleDownloadExcel}
                    startIcon={<TableView sx={{ fontSize: 15 }} />}
                    sx={softBtn("#059669")}
                  >
                    Excel
                  </Button>

                  {/* Edit / Configure + Copy */}
                  {canLoad ? (
                    <Stack direction="row" spacing={0.85} sx={{ ml: { md: "auto" } }}>
                      <Button
                        size="small"
                        onClick={() => handleOpenEditor(classId)}
                        disabled={classScheduleLoading || classScheduleSaving}
                        startIcon={<EditOutlined sx={{ fontSize: 14 }} />}
                        sx={softBtn("#7c3aed")}
                      >
                        {activeSchedule?.hasSchedule ? "Edit Schedule" : "Configure"}
                      </Button>
                      <Button
                        size="small"
                        onClick={() => handleOpenCopy(classId)}
                        disabled={classScheduleLoading || classScheduleSaving}
                        startIcon={<ContentCopy sx={{ fontSize: 13 }} />}
                        sx={softBtn("#0891b2")}
                      >
                        Copy
                      </Button>
                      {activeSchedule?.hasSchedule ? (
                        <Tooltip title="Clear this class schedule" arrow>
                          <IconButton
                            size="small"
                            onClick={() => setConfirmClearOpen(true)}
                            disabled={classScheduleSaving}
                            sx={{
                              width: 33,
                              height: 33,
                              color: "#dc2626",
                              bgcolor: "#fef2f2",
                              border: "1px solid #fecaca",
                              borderRadius: RADIUS,
                              "&:hover": { bgcolor: "#fee2e2" },
                            }}
                          >
                            <DeleteOutline sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      ) : null}
                    </Stack>
                  ) : null}
                </>
              ) : (
                <Typography sx={{ fontSize: 11.5, color: "#475569", fontWeight: 600 }}>
                  Comparing all {classes.length} classes for session <strong>{session}</strong> — click any class to view or configure.
                </Typography>
              )}
            </Stack>

            {/* Quick 1-Click Class Switcher Pills (Simple & fast navigation!) */}
            {viewMode === "matrix" && classes.length > 0 ? (
              <Stack
                direction="row"
                spacing={0.6}
                alignItems="center"
                sx={{
                  mt: 1,
                  pt: 1,
                  borderTop: "1px dashed #dbe2ec",
                  overflowX: "auto",
                  pb: 0.25,
                  "&::-webkit-scrollbar": { height: 4 },
                  "&::-webkit-scrollbar-thumb": { bgcolor: "#cbd5e1", borderRadius: 2 },
                }}
              >
                <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", mr: 0.25, whiteSpace: "nowrap" }}>
                  Quick Class:
                </Typography>
                {classes.map((cls, idx) => {
                  const isSelected = cls.value === classId;
                  const configured = (sessionCoverage[cls.value] || 0) > 0;
                  const pillColor = PALETTE[idx % PALETTE.length];
                  return (
                    <Chip
                      key={cls.value}
                      size="small"
                      clickable
                      onClick={() => handleQuickPickClass(cls.value)}
                      label={
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <Box
                            component="span"
                            sx={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              bgcolor: isSelected ? "#fff" : configured ? "#16a34a" : "#cbd5e1",
                            }}
                          />
                          <span>{cls.label}</span>
                        </Stack>
                      }
                      sx={{
                        height: 23,
                        fontSize: 10.5,
                        fontWeight: 700,
                        borderRadius: "4px",
                        flexShrink: 0,
                        color: isSelected ? "#fff" : "#334155",
                        bgcolor: isSelected ? pillColor : "#fff",
                        border: `1px solid ${isSelected ? pillColor : configured ? tint(pillColor, 35) : "#e2e8f0"}`,
                        "&:hover": {
                          bgcolor: isSelected ? pillColor : tint(pillColor, 10),
                          borderColor: pillColor,
                        },
                      }}
                    />
                  );
                })}
              </Stack>
            ) : null}
          </Box>

          {/* ═══════════════════ VIEW 1: SINGLE CLASS MATRIX ═══════════════════ */}
          {viewMode === "matrix" ? (
            <>
              {/* Loading Skeleton */}
              {classScheduleLoading ? (
                <Box sx={{ mt: 2 }}>
                  <Grid container spacing={1.25} sx={{ mb: 1.5 }}>
                    {[0, 1, 2, 3].map((i) => (
                      <Grid item xs={6} sm={3} key={i}>
                        <Skeleton variant="rounded" height={58} sx={{ borderRadius: RADIUS }} />
                      </Grid>
                    ))}
                  </Grid>
                  <Skeleton variant="rounded" height={38} sx={{ mb: 0.6, borderRadius: RADIUS }} />
                  <Skeleton variant="rounded" height={38} sx={{ mb: 0.6, borderRadius: RADIUS }} />
                  <Skeleton variant="rounded" height={38} sx={{ borderRadius: RADIUS }} />
                </Box>
              ) : null}

              {/* Loaded Schedule View */}
              {!classScheduleLoading && showMatrixCard && activeSchedule ? (
                activeSchedule.hasSchedule && activeSchedule.rows.length > 0 ? (
                  <Box sx={{ mt: 1.75 }}>
                    {/* 4 Compact Multi-Colorful KPI Summary Cards */}
                    <Grid container spacing={1.1} sx={{ mb: 1.5 }}>
                      {[
                        {
                          label: "Annual Total",
                          value: fmtInr(activeSchedule.grandTotal),
                          sub: `${activeSchedule.className} · ${activeSchedule.session}`,
                          color: "#4f46e5",
                          Icon: AccountBalanceWallet,
                        },
                        {
                          label: "Fee Heads",
                          value: `${activeSchedule.rows.length} Head${activeSchedule.rows.length === 1 ? "" : "s"}`,
                          sub: activeSchedule.rows.slice(0, 2).map((r) => r.feeType).join(", "),
                          color: "#7c3aed",
                          Icon: Category,
                        },
                        {
                          label: "Fee Terms",
                          value: `${activeSchedule.terms.length} Term${activeSchedule.terms.length === 1 ? "" : "s"}`,
                          sub: `${activeSchedule.dueDates?.length || 0} due dates mapped`,
                          color: "#0d9488",
                          Icon: CalendarMonth,
                        },
                        {
                          label: "Peak Term",
                          value: fmtInr(matrixInsights?.peakTerm?.amount || 0),
                          sub: matrixInsights?.peakTerm?.name || "-",
                          color: "#ea580c",
                          Icon: TrendingUp,
                        },
                      ].map(({ label, value, sub, color, Icon }) => (
                        <Grid item xs={6} md={3} key={label}>
                          <Box
                            sx={{
                              position: "relative",
                              overflow: "hidden",
                              display: "flex",
                              alignItems: "center",
                              gap: 1.1,
                              px: 1.25,
                              py: 1,
                              borderRadius: RADIUS,
                              border: `1px solid ${tint(color, 25)}`,
                              backgroundImage: `linear-gradient(135deg, ${tint(color, 10)}, #ffffff 75%)`,
                              "&::before": {
                                content: '""',
                                position: "absolute",
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: 3,
                                bgcolor: color,
                              },
                            }}
                          >
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: RADIUS,
                                display: "grid",
                                placeItems: "center",
                                color,
                                bgcolor: tint(color, 14),
                                flexShrink: 0,
                              }}
                            >
                              <Icon sx={{ fontSize: 16 }} />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                                {label}
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: 14.5,
                                  fontWeight: 800,
                                  color,
                                  lineHeight: 1.2,
                                  fontVariantNumeric: "tabular-nums",
                                }}
                              >
                                {value}
                              </Typography>
                              <Typography
                                noWrap
                                sx={{ fontSize: 10, color: "#64748b", mt: 0.1 }}
                              >
                                {sub}
                              </Typography>
                            </Box>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>

                    {/* Sleek Multi-Color Fee Share Visual Bar + Optional Filter */}
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      alignItems={{ sm: "center" }}
                      justifyContent="space-between"
                      spacing={1}
                      sx={{ mb: 1 }}
                    >
                      <Box sx={{ flex: 1, minWidth: 200 }}>
                        <Box
                          sx={{
                            display: "flex",
                            height: 6,
                            borderRadius: 3,
                            overflow: "hidden",
                            bgcolor: "#e2e8f0",
                            mb: 0.65,
                          }}
                        >
                          {(matrixInsights?.shares || []).map((s) => (
                            <Tooltip key={s.feeType} title={`${s.feeType}: ${fmtInr(s.total)} (${s.pct}%)`} arrow>
                              <Box
                                sx={{
                                  width: `${Math.max(s.pct, 2)}%`,
                                  bgcolor: s.color,
                                  transition: "width .3s ease",
                                }}
                              />
                            </Tooltip>
                          ))}
                        </Box>
                        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                          {(matrixInsights?.shares || []).map((s) => (
                            <Stack key={s.feeType} direction="row" alignItems="center" spacing={0.5}>
                              <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: s.color }} />
                              <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#475569" }}>
                                {s.feeType}
                              </Typography>
                              <Typography sx={{ fontSize: 10, fontWeight: 700, color: s.color }}>
                                {s.pct}%
                              </Typography>
                            </Stack>
                          ))}
                        </Stack>
                      </Box>

                      {activeSchedule.rows.length > 2 ? (
                        <TextField
                          size="small"
                          placeholder="Filter fee head..."
                          value={feeHeadSearch}
                          onChange={(e) => setFeeHeadSearch(e.target.value)}
                          sx={{
                            width: { xs: "100%", sm: 190 },
                            "& .MuiInputBase-root": { height: 29, fontSize: 11.5, borderRadius: RADIUS, bgcolor: "#fff" },
                          }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Search sx={{ fontSize: 14, color: "#64748b" }} />
                              </InputAdornment>
                            ),
                            endAdornment: feeHeadSearch ? (
                              <InputAdornment position="end">
                                <IconButton size="small" onClick={() => setFeeHeadSearch("")} sx={{ p: 0.2 }}>
                                  <Clear sx={{ fontSize: 13 }} />
                                </IconButton>
                              </InputAdornment>
                            ) : null,
                          }}
                        />
                      ) : null}
                    </Stack>

                    {/* Compact Colorful Schedule Matrix Table */}
                    <TableContainer
                      sx={{
                        border: "1px solid #dbe2ec",
                        borderRadius: RADIUS,
                        overflowX: "auto",
                        bgcolor: "#fff",
                        "&::-webkit-scrollbar": { height: 6 },
                        "&::-webkit-scrollbar-track": { bgcolor: "#f1f5f9", borderRadius: 4 },
                        "&::-webkit-scrollbar-thumb": { bgcolor: "#c7d2fe", borderRadius: 4 },
                        "&::-webkit-scrollbar-thumb:hover": { bgcolor: "#818cf8" },
                      }}
                    >
                      <Table
                        size="small"
                        sx={{
                          minWidth: Math.max(720, 270 + activeSchedule.terms.length * 76),
                          borderCollapse: "separate",
                          borderSpacing: 0,
                        }}
                      >
                        <TableHead>
                          <TableRow
                            sx={{
                              backgroundImage: "linear-gradient(90deg, #eef2ff, #f0fdfa 55%, #fff7ed)",
                            }}
                          >
                            <TableCell
                              sx={{
                                position: "sticky",
                                left: 0,
                                zIndex: 3,
                                minWidth: 185,
                                bgcolor: "#eef2ff",
                                fontSize: 11,
                                fontWeight: 800,
                                color: "#312e81",
                                py: 1,
                                px: 1.5,
                                borderBottom: "2px solid #c7d2fe",
                                borderRight: "1px solid #e0e7ff",
                                whiteSpace: "nowrap",
                                textTransform: "uppercase",
                                letterSpacing: 0.3,
                              }}
                            >
                              Fee Type
                            </TableCell>
                            {activeSchedule.terms.map((term, tIdx) => (
                              <TableCell
                                key={term.key}
                                align="right"
                                sx={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  color: tIdx % 2 === 0 ? "#334155" : "#0f766e",
                                  py: 1,
                                  px: 1.25,
                                  borderBottom: "2px solid #c7d2fe",
                                  whiteSpace: "nowrap",
                                  letterSpacing: 0.25,
                                }}
                              >
                                {term.name}
                              </TableCell>
                            ))}
                            <TableCell
                              align="right"
                              sx={{
                                position: "sticky",
                                right: 0,
                                zIndex: 3,
                                minWidth: 88,
                                bgcolor: "#fff7ed",
                                fontSize: 11,
                                fontWeight: 800,
                                color: "#9a3412",
                                py: 1,
                                px: 1.5,
                                borderBottom: "2px solid #fed7aa",
                                borderLeft: "1px solid #fed7aa",
                                whiteSpace: "nowrap",
                                textTransform: "uppercase",
                              }}
                            >
                              Total
                            </TableCell>
                          </TableRow>
                        </TableHead>

                        <TableBody>
                          {visibleRows.map((row, rIdx) => {
                            const accent = PALETTE[rIdx % PALETTE.length];
                            return (
                              <TableRow
                                key={row.scheduleId || row.feeType}
                                sx={{
                                  "&:nth-of-type(even) td": { bgcolor: "#fafbfd" },
                                  "&:hover td": { bgcolor: `${tint(accent, 6)} !important` },
                                }}
                              >
                                <TableCell
                                  sx={{
                                    position: "sticky",
                                    left: 0,
                                    zIndex: 2,
                                    bgcolor: rIdx % 2 === 1 ? "#fafbfd" : "#fff",
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    color: "#1e293b",
                                    py: 1,
                                    px: 1.5,
                                    borderBottom: "1px solid #eef2f6",
                                    borderRight: "1px solid #eef2f6",
                                    whiteSpace: "nowrap",
                                    boxShadow: `inset 3px 0 0 ${accent}`,
                                  }}
                                >
                                  <Stack direction="row" alignItems="center" spacing={0.85}>
                                    <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: accent, flexShrink: 0 }} />
                                    <span>{row.feeType}</span>
                                    <Chip
                                      size="small"
                                      label={row.frequency || "Fee"}
                                      sx={{
                                        height: 16,
                                        fontSize: 9,
                                        fontWeight: 700,
                                        borderRadius: "3px",
                                        bgcolor: tint(accent, 11),
                                        color: accent,
                                      }}
                                    />
                                  </Stack>
                                </TableCell>
                                {activeSchedule.terms.map((term) => {
                                  const amount = row.cells?.[term.key] ?? 0;
                                  return (
                                    <TableCell
                                      key={term.key}
                                      align="right"
                                      sx={{
                                        fontSize: 11.5,
                                        fontWeight: amount ? 600 : 400,
                                        color: amount ? "#334155" : "#cbd5e1",
                                        py: 1,
                                        px: 1.25,
                                        borderBottom: "1px solid #eef2f6",
                                        fontVariantNumeric: "tabular-nums",
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      {fmtCellAmount(amount)}
                                    </TableCell>
                                  );
                                })}
                                <TableCell
                                  align="right"
                                  sx={{
                                    position: "sticky",
                                    right: 0,
                                    zIndex: 2,
                                    bgcolor: rIdx % 2 === 1 ? "#fafbfd" : "#fff",
                                    fontSize: 11.5,
                                    fontWeight: 800,
                                    color: accent,
                                    py: 1,
                                    px: 1.5,
                                    borderBottom: "1px solid #eef2f6",
                                    borderLeft: "1px solid #eef2f6",
                                    fontVariantNumeric: "tabular-nums",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {fmtTotalAmount(row.total)}
                                </TableCell>
                              </TableRow>
                            );
                          })}

                          {/* Term Total Footer Row */}
                          <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #f8fafc, #eff6ff)" }}>
                            <TableCell
                              sx={{
                                position: "sticky",
                                left: 0,
                                zIndex: 2,
                                bgcolor: "#f1f5f9",
                                fontSize: 11.5,
                                fontWeight: 800,
                                color: "#0f172a",
                                py: 1.1,
                                px: 1.5,
                                borderTop: "1.5px solid #cbd5e1",
                                borderRight: "1px solid #dbe2ec",
                                whiteSpace: "nowrap",
                              }}
                            >
                              Term Total
                            </TableCell>
                            {activeSchedule.terms.map((term) => (
                              <TableCell
                                key={term.key}
                                align="right"
                                sx={{
                                  fontSize: 11.5,
                                  fontWeight: 800,
                                  color: "#1e293b",
                                  py: 1.1,
                                  px: 1.25,
                                  borderTop: "1.5px solid #cbd5e1",
                                  fontVariantNumeric: "tabular-nums",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {fmtTotalAmount(activeSchedule.termTotals?.[term.key] || 0)}
                              </TableCell>
                            ))}
                            <TableCell
                              align="right"
                              sx={{
                                position: "sticky",
                                right: 0,
                                zIndex: 2,
                                bgcolor: "#e0f2fe",
                                py: 0.9,
                                px: 1.25,
                                borderTop: "1.5px solid #7dd3fc",
                                borderLeft: "1px solid #bae6fd",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <Box
                                component="span"
                                sx={{
                                  display: "inline-block",
                                  px: 0.9,
                                  py: 0.2,
                                  borderRadius: "4px",
                                  bgcolor: "#0284c7",
                                  color: "#fff",
                                  fontSize: 12,
                                  fontWeight: 800,
                                  fontVariantNumeric: "tabular-nums",
                                }}
                              >
                                {fmtTotalAmount(activeSchedule.grandTotal)}
                              </Box>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>

                    {/* Compact Multi-Color Due Dates Strip */}
                    {activeSchedule.dueDates?.length > 0 ? (
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 1.15,
                          borderRadius: RADIUS,
                          bgcolor: "#fafbfd",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <Stack direction="row" spacing={0.65} alignItems="center" flexWrap="wrap" useFlexGap>
                          <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#4f46e5", mr: 0.4 }}>
                            Due dates:
                          </Typography>
                          {activeSchedule.dueDates.map((item, idx) => {
                            const chipColor = PALETTE[idx % PALETTE.length];
                            return (
                              <Box
                                key={item.key || item.term}
                                component="span"
                                sx={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 0.45,
                                  px: 0.75,
                                  py: 0.2,
                                  borderRadius: "4px",
                                  fontSize: 10.5,
                                  bgcolor: tint(chipColor, 8),
                                  border: `1px solid ${tint(chipColor, 22)}`,
                                  color: "#334155",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <Box component="strong" sx={{ color: chipColor, fontWeight: 700 }}>
                                  {item.term}:
                                </Box>
                                <span style={{ fontVariantNumeric: "tabular-nums" }}>{item.dueDate}</span>
                              </Box>
                            );
                          })}
                        </Stack>
                      </Box>
                    ) : null}
                  </Box>
                ) : (
                  /* Empty State for unconfigured class */
                  <Box
                    sx={{
                      mt: 2,
                      py: 4.5,
                      px: 2,
                      textAlign: "center",
                      borderRadius: RADIUS,
                      border: "1px dashed #c7d2fe",
                      backgroundImage: "linear-gradient(135deg, #eef2ff55, #f0fdfa55, #fff7ed55)",
                    }}
                  >
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        mx: "auto",
                        mb: 1,
                        borderRadius: RADIUS,
                        display: "grid",
                        placeItems: "center",
                        color: "#fff",
                        backgroundImage: "linear-gradient(135deg, #4f46e5, #0d9488)",
                      }}
                    >
                      <EventNoteOutlined sx={{ fontSize: 22 }} />
                    </Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1e293b" }}>
                      No fee schedule set for {activeSchedule.className} ({activeSchedule.session})
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.4, mb: 1.75 }}>
                      Set up term-wise fees in seconds or copy an existing class schedule.
                    </Typography>
                    <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap>
                      <Button
                        size="small"
                        variant="contained"
                        disableElevation
                        startIcon={<EditOutlined sx={{ fontSize: 15 }} />}
                        onClick={() => setEditorOpen(true)}
                        sx={gradBtn("#4f46e5", "#7c3aed")}
                      >
                        Configure Fee Schedule
                      </Button>
                      <Button
                        size="small"
                        startIcon={<ContentCopy sx={{ fontSize: 14 }} />}
                        onClick={() => handleOpenCopy(classId)}
                        sx={softBtn("#0891b2")}
                      >
                        Copy from Another Class
                      </Button>
                    </Stack>
                  </Box>
                )
              ) : !classScheduleLoading && !showMatrixCard ? (
                /* Clean compact prompt before a class is picked */
                <Box
                  sx={{
                    mt: 1.75,
                    py: 3.5,
                    px: 2,
                    textAlign: "center",
                    borderRadius: RADIUS,
                    border: "1px dashed #dbe2ec",
                    bgcolor: "#fafbfd",
                  }}
                >
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#334155" }}>
                    Select a Class above (or click any Quick Class pill) to view its Fee Schedule
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: "#94a3b8", mt: 0.35 }}>
                    You can also switch to <strong>All Classes</strong> to compare annual fees across every class at once.
                  </Typography>
                </Box>
              ) : null}
            </>
          ) : (
            /* ═══════════════════ VIEW 2: ALL CLASSES OVERVIEW ═══════════════════ */
            <Box sx={{ mt: 1.75 }}>
              {classScheduleOverviewLoading ? (
                <Box>
                  <Grid container spacing={1.1} sx={{ mb: 1.5 }}>
                    {[0, 1, 2, 3].map((i) => (
                      <Grid item xs={6} sm={3} key={i}>
                        <Skeleton variant="rounded" height={58} sx={{ borderRadius: RADIUS }} />
                      </Grid>
                    ))}
                  </Grid>
                  <Skeleton variant="rounded" height={220} sx={{ borderRadius: RADIUS }} />
                </Box>
              ) : classScheduleOverview ? (
                <>
                  {/* Overview Colorful KPI Strip */}
                  <Grid container spacing={1.1} sx={{ mb: 1.5 }}>
                    {[
                      {
                        label: "Configured Classes",
                        value: `${classScheduleOverview.summary?.configuredClasses || 0} / ${classScheduleOverview.summary?.totalClasses || 0}`,
                        color: "#16a34a",
                        Icon: CheckCircle,
                      },
                      {
                        label: "Pending Setup",
                        value: `${classScheduleOverview.summary?.pendingClasses || 0}`,
                        color: "#d97706",
                        Icon: HourglassEmpty,
                      },
                      {
                        label: "Average Annual Fee",
                        value: fmtInr(classScheduleOverview.summary?.averageAnnualFee || 0),
                        color: "#4f46e5",
                        Icon: AccountBalanceWallet,
                      },
                      {
                        label: "Fee Range",
                        value:
                          classScheduleOverview.summary?.highestAnnualFee > 0
                            ? `${fmtInr(classScheduleOverview.summary.lowestAnnualFee)} – ${fmtInr(classScheduleOverview.summary.highestAnnualFee)}`
                            : "-",
                        color: "#db2777",
                        Icon: TrendingUp,
                      },
                    ].map(({ label, value, color, Icon }) => (
                      <Grid item xs={6} md={3} key={label}>
                        <Box
                          sx={{
                            position: "relative",
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            gap: 1.1,
                            px: 1.25,
                            py: 1,
                            borderRadius: RADIUS,
                            border: `1px solid ${tint(color, 24)}`,
                            backgroundImage: `linear-gradient(135deg, ${tint(color, 10)}, #fff 75%)`,
                            "&::before": {
                              content: '""',
                              position: "absolute",
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: 3,
                              bgcolor: color,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: RADIUS,
                              display: "grid",
                              placeItems: "center",
                              color,
                              bgcolor: tint(color, 14),
                            }}
                          >
                            <Icon sx={{ fontSize: 16 }} />
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                              {label}
                            </Typography>
                            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color, lineHeight: 1.2 }}>
                              {value}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>

                  {/* All Classes Comparison Table */}
                  <TableContainer sx={{ border: "1px solid #dbe2ec", borderRadius: RADIUS, bgcolor: "#fff" }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #eef2ff, #f0fdfa 55%, #fff7ed)" }}>
                          <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 1 }}>Class</TableCell>
                          <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 1 }}>Status</TableCell>
                          <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 1 }}>Fee Heads</TableCell>
                          <TableCell align="right" sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 1 }}>
                            Peak Term
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: 11, fontWeight: 800, color: "#9a3412", py: 1 }}>
                            Annual Total
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 1 }}>
                            Action
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {(classScheduleOverview.classes || []).map((cls, idx) => {
                          const accent = PALETTE[idx % PALETTE.length];
                          return (
                            <TableRow
                              key={cls.classId}
                              hover
                              sx={{ "&:nth-of-type(even)": { bgcolor: "#fafbfd" } }}
                            >
                              <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 800, color: "#1e293b" }}>
                                <Stack direction="row" alignItems="center" spacing={0.85}>
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: 8,
                                      borderRadius: "50%",
                                      bgcolor: accent,
                                    }}
                                  />
                                  <span>{cls.className}</span>
                                </Stack>
                              </TableCell>
                              <TableCell sx={{ py: 0.85 }}>
                                <Chip
                                  size="small"
                                  label={cls.configured ? "Configured" : "Not Set"}
                                  sx={{
                                    height: 19,
                                    fontSize: 10,
                                    fontWeight: 700,
                                    borderRadius: "4px",
                                    bgcolor: cls.configured ? "#dcfce7" : "#fef3c7",
                                    color: cls.configured ? "#15803d" : "#b45309",
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ py: 0.85 }}>
                                {cls.feeHeads?.length ? (
                                  <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                    {cls.feeHeads.slice(0, 3).map((fh, fhIdx) => {
                                      const c = PALETTE[fhIdx % PALETTE.length];
                                      return (
                                        <Chip
                                          key={fh.feeType}
                                          size="small"
                                          label={`${fh.feeType}: ${fmtInr(fh.total)}`}
                                          sx={{
                                            height: 19,
                                            fontSize: 10,
                                            fontWeight: 600,
                                            borderRadius: "4px",
                                            bgcolor: tint(c, 10),
                                            color: c,
                                          }}
                                        />
                                      );
                                    })}
                                    {cls.feeHeads.length > 3 ? (
                                      <Chip
                                        size="small"
                                        label={`+${cls.feeHeads.length - 3} more`}
                                        sx={{ height: 19, fontSize: 10, bgcolor: "#f1f5f9", color: "#64748b" }}
                                      />
                                    ) : null}
                                  </Stack>
                                ) : (
                                  <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>—</Typography>
                                )}
                              </TableCell>
                              <TableCell align="right" sx={{ py: 0.85, fontSize: 11, color: "#475569", whiteSpace: "nowrap" }}>
                                {cls.peakTerm ? `${cls.peakTerm.term} (${fmtInr(cls.peakTerm.amount)})` : "-"}
                              </TableCell>
                              <TableCell
                                align="right"
                                sx={{
                                  py: 0.85,
                                  fontSize: 12,
                                  fontWeight: 800,
                                  color: cls.configured ? "#0284c7" : "#94a3b8",
                                  fontVariantNumeric: "tabular-nums",
                                }}
                              >
                                {cls.configured ? fmtInr(cls.annualTotal) : "-"}
                              </TableCell>
                              <TableCell align="right" sx={{ py: 0.85, whiteSpace: "nowrap" }}>
                                <Stack direction="row" spacing={0.6} justifyContent="flex-end">
                                  <Button
                                    size="small"
                                    onClick={() => handleQuickPickClass(cls.classId)}
                                    sx={{
                                      minWidth: 0,
                                      height: 24,
                                      px: 1,
                                      fontSize: 10.5,
                                      fontWeight: 700,
                                      textTransform: "none",
                                      borderRadius: "4px",
                                      color: "#4f46e5",
                                      bgcolor: "#eef2ff",
                                      "&:hover": { bgcolor: "#e0e7ff" },
                                    }}
                                  >
                                    {cls.configured ? "View" : "Open"}
                                  </Button>
                                  <Button
                                    size="small"
                                    onClick={() => handleOpenEditor(cls.classId)}
                                    sx={{
                                      minWidth: 0,
                                      height: 24,
                                      px: 1,
                                      fontSize: 10.5,
                                      fontWeight: 700,
                                      textTransform: "none",
                                      borderRadius: "4px",
                                      color: "#7c3aed",
                                      bgcolor: "#f5f3ff",
                                      "&:hover": { bgcolor: "#ede9fe" },
                                    }}
                                  >
                                    {cls.configured ? "Edit" : "Set Up"}
                                  </Button>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              ) : null}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Matrix Editor Dialog */}
      <FeeScheduleEditorDialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        schedule={activeSchedule}
        session={session}
        sessionObj={selectedSessionObj}
        classId={classId}
        className={selectedClassObj?.label || activeSchedule?.className || ""}
        feeTypeOptions={feeTypes}
        saving={classScheduleSaving}
        onSave={handleSaveMatrix}
      />

      {/* Copy Schedule Dialog */}
      <Dialog
        open={copyOpen}
        onClose={classScheduleSaving ? undefined : () => setCopyOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            color: "#fff",
            backgroundImage: "linear-gradient(120deg, #0891b2, #4f46e5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography sx={{ fontSize: 13.5, fontWeight: 800 }}>Copy Fee Schedule</Typography>
          <IconButton size="small" onClick={() => setCopyOpen(false)} disabled={classScheduleSaving} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mb: 1.5 }}>
            Copy fee heads and amounts into <strong>{selectedClassObj?.label || "selected class"}</strong> ({session}).
          </Typography>
          <Stack spacing={1.5}>
            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", mb: 0.4 }}>Source Session</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={copyForm.fromSession}
                  onChange={(e) => setCopyForm((prev) => ({ ...prev, fromSession: e.target.value, fromClassId: "" }))}
                  sx={selectSx("#0891b2")}
                >
                  {sessions.map((s) => (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>
                      {s.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", mb: 0.4 }}>Source Class</Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={copyForm.fromClassId}
                  onChange={(e) => setCopyForm((prev) => ({ ...prev, fromClassId: e.target.value }))}
                  sx={selectSx("#0891b2")}
                  renderValue={(val) => {
                    if (!val) return <Box component="span" sx={{ color: "#94a3b8" }}>Select source class</Box>;
                    return classes.find((c) => c.value === val)?.label || val;
                  }}
                >
                  {classes
                    .filter((c) => !(copyForm.fromSession === session && c.value === classId))
                    .map((c) => {
                      const count = copySourceCoverage[c.value] || 0;
                      return (
                        <MenuItem key={c.value} value={c.value} disabled={count === 0} sx={{ fontSize: 12 }}>
                          <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center">
                            <span>{c.label}</span>
                            <Typography sx={{ fontSize: 10.5, color: count ? "#15803d" : "#94a3b8", fontWeight: 700 }}>
                              {count ? `${count} head${count === 1 ? "" : "s"}` : "Empty"}
                            </Typography>
                          </Stack>
                        </MenuItem>
                      );
                    })}
                </Select>
              </FormControl>
            </Box>
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={copyForm.overwrite}
                  onChange={(e) => setCopyForm((prev) => ({ ...prev, overwrite: e.target.checked }))}
                  sx={{ "&.Mui-checked": { color: "#0891b2" } }}
                />
              }
              label={<Typography sx={{ fontSize: 11.5, color: "#334155" }}>Replace existing schedule in target class</Typography>}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setCopyOpen(false)} disabled={classScheduleSaving} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={!copyForm.fromClassId || classScheduleSaving}
            onClick={handleConfirmCopy}
            startIcon={classScheduleSaving ? <CircularProgress size={13} color="inherit" /> : <ContentCopy sx={{ fontSize: 14 }} />}
            sx={gradBtn("#0891b2", "#4f46e5")}
          >
            {classScheduleSaving ? "Copying..." : "Copy Schedule"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Clear Class Schedule Dialog */}
      <Dialog
        open={confirmClearOpen}
        onClose={classScheduleSaving ? undefined : () => setConfirmClearOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box sx={{ p: 2, textAlign: "center" }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              mx: "auto",
              mb: 1,
              borderRadius: RADIUS,
              display: "grid",
              placeItems: "center",
              color: "#dc2626",
              bgcolor: "#fee2e2",
            }}
          >
            <WarningAmber sx={{ fontSize: 22 }} />
          </Box>
          <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#1e293b" }}>
            Clear fee schedule for {selectedClassObj?.label}?
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.5 }}>
            All configured fee heads for <strong>{selectedClassObj?.label}</strong> ({session}) will be removed.
          </Typography>
        </Box>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0", justifyContent: "center" }}>
          <Button size="small" onClick={() => setConfirmClearOpen(false)} disabled={classScheduleSaving} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={classScheduleSaving}
            onClick={handleConfirmClear}
            sx={gradBtn("#dc2626", "#f97316")}
          >
            {classScheduleSaving ? "Clearing..." : "Clear Schedule"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Server Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={3800}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: 11.5, fontWeight: 600, borderRadius: RADIUS }}
        >
          {error || success}
        </Alert>
      </Snackbar>

      {/* Local UI Notices */}
      <Snackbar
        open={localNotice.open}
        autoHideDuration={3200}
        onClose={() => setLocalNotice((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={localNotice.severity}
          onClose={() => setLocalNotice((p) => ({ ...p, open: false }))}
          sx={{ fontSize: 11.5, fontWeight: 600, borderRadius: RADIUS }}
        >
          {localNotice.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
