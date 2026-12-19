import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Autocomplete, Avatar, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid,
  IconButton, InputAdornment, LinearProgress, MenuItem, Snackbar, Stack, Switch, Table,
  TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import {
  AccountBalanceWallet, ArrowForward, CheckBox, CheckBoxOutlineBlank, CheckCircle,
  CheckCircleOutline, Clear, Close, DateRange, ForwardToInbox, Groups, History, Inbox,
  KeyboardArrowDown, Refresh, RestartAlt, School, Search, SwapHoriz, VerifiedUser,
  WarningAmber,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  executePromoteBackDuesThunk,
  fetchPromoteBackDuesHistoryThunk,
  fetchStudentFeeOptions,
  previewPromoteBackDuesThunk,
} from "../../../state/studentFeeSlice";

/* ───────────── Constants ───────────── */

// Less-rounded, rectangular look everywhere
const RAD = "4px"; // cards, dialogs
const RAD_SM = "3px"; // buttons, inputs, chips
const SMOOTH = "all 0.18s ease";

const DEFAULT_STATUS = "CURRENTLY STUDYING";

const STUDENT_STATUS_OPTIONS = [
  { value: "CURRENTLY STUDYING", label: "CURRENTLY STUDYING" },
  { value: "DROPOUT", label: "DROPOUT" },
  { value: "GRADUATED", label: "GRADUATED" },
];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #e11d48, #f97316)",
  "linear-gradient(135deg, #4f46e5, #06b6d4)",
  "linear-gradient(135deg, #7c3aed, #ec4899)",
  "linear-gradient(135deg, #059669, #14b8a6)",
];

/* ───────────── Helpers ───────────── */

const inr = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const initialsOf = (name = "") =>
  String(name || "ST")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase() || "ST";

const compactFieldSx = (focusColor = "#ea580c") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: RAD_SM,
    fontSize: "11px",
    bgcolor: "#fff",
    minHeight: 33,
    py: "1px",
    transition: SMOOTH,
    "& .MuiSelect-select": { py: "5px", px: "10px", fontSize: "11px" },
    "& input": { py: "4px", fontSize: "11px" },
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: focusColor },
    "&.Mui-focused fieldset": { borderColor: focusColor, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${focusColor}1f` },
  },
});

const scrollbarSx = {
  "&::-webkit-scrollbar": { height: 8, width: 8 },
  "&::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "&::-webkit-scrollbar-thumb": {
    background: "linear-gradient(180deg, #fb7185, #8b5cf6)",
    borderRadius: "2px",
  },
};

/* ───────────── Small components ───────────── */

function FieldLabel({ text, color }) {
  return (
    <Typography
      sx={{ fontSize: "9.8px", fontWeight: 800, color, mb: 0.4, textTransform: "uppercase", letterSpacing: "0.04em" }}
    >
      {text}
    </Typography>
  );
}

FieldLabel.propTypes = {
  text: PropTypes.string.isRequired,
  color: PropTypes.string,
};

function KpiCard({ title, value, sub, icon, gradient, bgTint, borderColor, textColor }) {
  return (
    <Card
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: RAD,
        border: `1px solid ${borderColor}`,
        background: `linear-gradient(135deg, #ffffff 0%, ${bgTint} 100%)`,
        p: 1.05,
        height: "100%",
        boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
        transition: SMOOTH,
        "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 20px rgba(15,23,42,0.09)" },
      }}
    >
      <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: gradient }} />
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: "9.6px", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: "15px", fontWeight: 800, color: textColor, lineHeight: 1.25, mt: 0.2 }}>
            {value}
          </Typography>
          <Typography sx={{ fontSize: "9.6px", color: "#64748b", mt: 0.15 }} noWrap>
            {sub}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: RAD_SM,
            background: gradient,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 3px 8px rgba(15,23,42,0.16)",
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Card>
  );
}

KpiCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  sub: PropTypes.string,
  icon: PropTypes.node,
  gradient: PropTypes.string,
  bgTint: PropTypes.string,
  borderColor: PropTypes.string,
  textColor: PropTypes.string,
};

const clearAdornment = (onClick) => (
  <InputAdornment position="end" sx={{ mr: 1.5 }}>
    <IconButton size="small" edge="end" onMouseDown={(e) => e.stopPropagation()} onClick={onClick} sx={{ p: 0.2 }}>
      <Clear sx={{ fontSize: 12 }} />
    </IconButton>
  </InputAdornment>
);

/* ───────────── Main page ───────────── */

export default function PromoteBackDues() {
  const dispatch = useDispatch();
  const {
    options,
    promoteBackDuesPreview,
    promoteBackDuesPreviewLoading,
    promoteBackDuesRunning,
    promoteBackDuesHistory,
    promoteBackDuesHistoryLoading,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const sessionOptions = useMemo(() => options?.sessions || [], [options]);
  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const historyRows = useMemo(() => promoteBackDuesHistory || [], [promoteBackDuesHistory]);

  // Filters
  const [fromSession, setFromSession] = useState("");
  const [toSession, setToSession] = useState("");
  const [fromClassId, setFromClassId] = useState("");
  const [fromSections, setFromSections] = useState([]);
  const [studentStatus, setStudentStatus] = useState(DEFAULT_STATUS);

  // Smart controls
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [syncFeeCollection, setSyncFeeCollection] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [onlyWithDues, setOnlyWithDues] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toSessionError, setToSessionError] = useState(false);
  const [validationAlert, setValidationAlert] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!options) dispatch(fetchStudentFeeOptions());
    dispatch(fetchPromoteBackDuesHistoryThunk());
  }, [dispatch, options]);

  // Auto-default ONLY From Session from current DB session; keep To Session blank
  useEffect(() => {
    if (sessionOptions.length > 0 && !fromSession) {
      const curr =
        sessionOptions.find((s) => s.isCurrentSession || s.isDefault || s.isCurrent) ||
        sessionOptions.find((s) => s.value === options?.defaultSession) ||
        sessionOptions[0];
      if (curr?.value) setFromSession(curr.value);
    }
  }, [sessionOptions, options?.defaultSession, fromSession]);

  const buildPreviewPayload = () => ({
    fromSession,
    toSession,
    classId: fromClassId,
    sections: fromSections.map((s) => s.value).join(","),
    studyStatus: studentStatus || "ALL",
  });

  const handleSearchPreview = (e) => {
    if (e) e.preventDefault();
    if (!fromSession) {
      setValidationAlert("Please select From Session first.");
      return;
    }
    setValidationAlert("");
    setHasSearched(true);
    dispatch(previewPromoteBackDuesThunk(buildPreviewPayload()));
  };

  const handleResetFilters = () => {
    setFromClassId("");
    setFromSections([]);
    setStudentStatus(DEFAULT_STATUS);
    setToSession("");
    setToSessionError(false);
    setValidationAlert("");
  };

  const handleSwap = () => {
    setFromSession(toSession);
    setToSession(fromSession);
    setToSessionError(false);
  };

  const activePreview = hasSearched ? promoteBackDuesPreview : null;
  const previewStudents = useMemo(() => activePreview?.students || [], [activePreview]);
  const previewSummary = activePreview?.summary || {
    totalStudents: 0,
    eligibleStudents: 0,
    totalPendingBalance: 0,
    alreadyPromotedCount: 0,
  };

  // Auto-select eligible students with pending balance > 0 when preview refreshes
  useEffect(() => {
    const autoIds = previewStudents
      .filter((s) => (Number(s.pendingBalance) || 0) > 0 && (!s.alreadyPromoted || overwriteExisting))
      .map((s) => s._id);
    setSelectedIds(autoIds);
  }, [previewStudents, overwriteExisting]);

  const visiblePreviewRows = useMemo(
    () => (onlyWithDues ? previewStudents.filter((s) => (Number(s.pendingBalance) || 0) > 0) : previewStudents),
    [previewStudents, onlyWithDues]
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedStudents = useMemo(
    () => previewStudents.filter((s) => selectedSet.has(s._id) && (Number(s.pendingBalance) || 0) > 0),
    [previewStudents, selectedSet]
  );

  const selectedTotalAmount = useMemo(
    () => selectedStudents.reduce((sum, s) => sum + (Number(s.pendingBalance) || 0), 0),
    [selectedStudents]
  );

  const sameSession = Boolean(fromSession && toSession && fromSession.toLowerCase() === toSession.toLowerCase());

  const eligibleVisibleIds = useMemo(
    () => visiblePreviewRows.filter((s) => (Number(s.pendingBalance) || 0) > 0).map((s) => s._id),
    [visiblePreviewRows]
  );
  const allEligibleChecked = eligibleVisibleIds.length > 0 && eligibleVisibleIds.every((id) => selectedSet.has(id));

  const toggleAllEligible = () => {
    if (allEligibleChecked) {
      const vis = new Set(eligibleVisibleIds);
      setSelectedIds((prev) => prev.filter((id) => !vis.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...eligibleVisibleIds])));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleOpenConfirm = (e) => {
    if (e) e.preventDefault();
    if (promoteBackDuesRunning) return;
    if (!fromSession) {
      setValidationAlert("Please select From Session.");
      return;
    }
    if (!toSession) {
      setToSessionError(true);
      setValidationAlert("Please select To Session to promote back dues.");
      return;
    }
    if (sameSession) {
      setToSessionError(true);
      setValidationAlert(`From Session and To Session cannot both be ${fromSession}. Select a different To Session.`);
      return;
    }
    if (!hasSearched) {
      setValidationAlert("Please click Search first to load eligible students with pending dues.");
      return;
    }
    if (selectedStudents.length === 0) {
      setValidationAlert("No students with pending dues selected to promote.");
      return;
    }
    setToSessionError(false);
    setValidationAlert("");
    setConfirmOpen(true);
  };

  const handleConfirmPromote = async () => {
    const res = await dispatch(
      executePromoteBackDuesThunk({
        fromSession,
        toSession,
        students: selectedStudents,
        overwriteExisting,
        syncFeeCollection,
      })
    );
    setConfirmOpen(false);
    if (!res.error) {
      dispatch(previewPromoteBackDuesThunk(buildPreviewPayload()));
      dispatch(fetchPromoteBackDuesHistoryThunk());
    }
  };

  const handleRefresh = () => {
    dispatch(fetchStudentFeeOptions());
    dispatch(fetchPromoteBackDuesHistoryThunk());
    if (hasSearched && fromSession) {
      dispatch(previewPromoteBackDuesThunk(buildPreviewPayload()));
    }
  };

  const allSectionsSelected = sectionOptions.length > 0 && fromSections.length === sectionOptions.length;
  const sectionDropdownOptions =
    sectionOptions.length > 0 ? [{ value: "__ALL__", label: "Select All" }, ...sectionOptions] : [];

  const statusChipSx = (st) => ({
    height: 18,
    fontSize: "9.4px",
    fontWeight: 700,
    borderRadius: "2px",
    bgcolor: st === "CURRENTLY STUDYING" ? "#dcfce7" : st === "GRADUATED" ? "#e0f2fe" : "#fee2e2",
    color: st === "CURRENTLY STUDYING" ? "#15803d" : st === "GRADUATED" ? "#0369a1" : "#b91c1c",
  });

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        px: { xs: 1.25, sm: 1.5, md: 2 }, // left-right gap
        background:
          "radial-gradient(circle at 8% 4%, rgba(225,29,72,0.09), transparent 35%), radial-gradient(circle at 92% 6%, rgba(249,115,22,0.10), transparent 34%), radial-gradient(circle at 50% 95%, rgba(99,102,241,0.09), transparent 40%), #f5f7fc",
        "& .MuiButton-root, & .MuiChip-root, & .MuiTableRow-root": { transition: SMOOTH },
      }}
    >
      {/* ═══ 1. HERO HEADER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.3,
          borderRadius: RAD,
          overflow: "hidden",
          background: "linear-gradient(120deg, #e11d48 0%, #f97316 38%, #9333ea 76%, #4f46e5 100%)",
          color: "#fff",
          boxShadow: "0 6px 20px rgba(225,29,72,0.22)",
        }}
      >
        <Box sx={{ px: 1.8, py: 1.1 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
          >
            <Stack direction="row" spacing={1.1} alignItems="center">
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: RAD_SM,
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.32)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ForwardToInbox sx={{ fontSize: 18, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "13.5px", fontWeight: 800, letterSpacing: "0.04em" }}>
                    PROMOTE BACK DUES
                  </Typography>
                  <Chip
                    size="small"
                    label={`${sessionOptions.length} DB Session(s)`}
                    sx={{ height: 18, fontSize: "9.6px", fontWeight: 800, borderRadius: "2px", bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10px", color: "rgba(255,255,255,0.9)", mt: 0.1 }}>
                  Students ke unpaid balances ko pichhle session se agle session ke Back Dues aur Fee Payment ledger me carry forward karein.
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0.8} alignItems="center">
              <Button
                size="small"
                variant="contained"
                startIcon={<History sx={{ fontSize: 14 }} />}
                onClick={() => setShowHistory((v) => !v)}
                sx={{
                  height: 29,
                  px: 1.3,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: RAD_SM,
                  bgcolor: showHistory ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.30)", boxShadow: "none" },
                }}
              >
                History ({historyRows.length})
              </Button>

              <Button
                size="small"
                variant="contained"
                startIcon={<Refresh sx={{ fontSize: 14 }} />}
                onClick={handleRefresh}
                sx={{
                  height: 29,
                  px: 1.3,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: RAD_SM,
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.30)", boxShadow: "none" },
                }}
              >
                Refresh
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Card>

      {/* ═══ 2. KPI CARDS (after search) ═══ */}
      {hasSearched && (
        <Grid container spacing={1.1} sx={{ mb: 1.3 }}>
          <Grid item xs={6} md={3}>
            <KpiCard
              title="Students Matched"
              value={previewSummary.totalStudents || 0}
              sub="Filters ke hisaab se"
              icon={<Groups sx={{ fontSize: 16 }} />}
              gradient="linear-gradient(135deg, #2563eb, #06b6d4)"
              bgTint="#eff6ff"
              borderColor="#bfdbfe"
              textColor="#1e3a8a"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <KpiCard
              title="With Pending Dues"
              value={previewSummary.eligibleStudents || 0}
              sub={`${previewSummary.alreadyPromotedCount || 0} already promoted`}
              icon={<WarningAmber sx={{ fontSize: 16 }} />}
              gradient="linear-gradient(135deg, #f59e0b, #f97316)"
              bgTint="#fffbeb"
              borderColor="#fde68a"
              textColor="#b45309"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <KpiCard
              title="Total Pending"
              value={inr(previewSummary.totalPendingBalance)}
              sub={`in ${fromSession || "From Session"}`}
              icon={<AccountBalanceWallet sx={{ fontSize: 16 }} />}
              gradient="linear-gradient(135deg, #e11d48, #f97316)"
              bgTint="#fff1f2"
              borderColor="#fecdd3"
              textColor="#9f1239"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <KpiCard
              title="Selected to Promote"
              value={selectedStudents.length}
              sub={`${inr(selectedTotalAmount)} total`}
              icon={<CheckCircle sx={{ fontSize: 16 }} />}
              gradient="linear-gradient(135deg, #059669, #10b981)"
              bgTint="#ecfdf5"
              borderColor="#a7f3d0"
              textColor="#065f46"
            />
          </Grid>
        </Grid>
      )}

      {/* ═══ 3. CONTROL CARD ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.3,
          borderRadius: RAD,
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 16px rgba(15,23,42,0.05)",
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg, #e11d48, #f97316, #8b5cf6, #06b6d4)" }} />
        <Box component="form" onSubmit={handleOpenConfirm} sx={{ p: 1.6 }}>
          <Grid container spacing={1.2} alignItems="flex-end">
            {/* Row 1 */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="From Session" color="#4f46e5" />
              <TextField
                select
                fullWidth
                size="small"
                value={fromSession}
                onChange={(e) => {
                  setFromSession(e.target.value);
                  setToSessionError(false);
                }}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>Select From Session</span>,
                }}
                sx={compactFieldSx("#4f46e5")}
              >
                {sessionOptions.map((s) => {
                  const isCurr = Boolean(s.isCurrentSession || s.isDefault || s.isCurrent);
                  return (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px", display: "flex", justifyContent: "space-between", gap: 1 }}>
                      <span>{s.label}</span>
                      {isCurr && (
                        <Chip size="small" label="Current ★" sx={{ height: 17, fontSize: "9px", fontWeight: 700, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4338ca" }} />
                      )}
                    </MenuItem>
                  );
                })}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <FieldLabel text="To Session" color={toSessionError ? "#e11d48" : "#0d9488"} />
                <Tooltip title="From aur To session swap karein" arrow>
                  <span>
                    <IconButton
                      size="small"
                      onClick={handleSwap}
                      disabled={!fromSession && !toSession}
                      sx={{ p: 0.15, mb: 0.3, color: "#4f46e5", "&:hover": { transform: "rotate(180deg)" }, transition: "all 0.3s ease" }}
                    >
                      <SwapHoriz sx={{ fontSize: 16 }} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
              <TextField
                select
                fullWidth
                size="small"
                error={toSessionError}
                value={toSession}
                onChange={(e) => {
                  setToSession(e.target.value);
                  setToSessionError(false);
                }}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>Select To Session</span>,
                }}
                InputProps={{
                  endAdornment: toSession
                    ? clearAdornment(() => {
                        setToSession("");
                        setToSessionError(false);
                      })
                    : null,
                }}
                sx={compactFieldSx(toSessionError ? "#e11d48" : "#0d9488")}
              >
                <MenuItem value="" sx={{ fontSize: "11px", color: "#94a3b8", fontStyle: "italic" }}>
                  Select To Session
                </MenuItem>
                {sessionOptions.map((s) => {
                  const isCurr = Boolean(s.isCurrentSession || s.isDefault || s.isCurrent);
                  const isSame = Boolean(fromSession && s.value.toLowerCase() === fromSession.toLowerCase());
                  return (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px", display: "flex", justifyContent: "space-between", gap: 1 }}>
                      <span>{s.label}</span>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        {isCurr && (
                          <Chip size="small" label="Current ★" sx={{ height: 17, fontSize: "9px", fontWeight: 700, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }} />
                        )}
                        {isSame && (
                          <Chip size="small" label="From Session" sx={{ height: 17, fontSize: "9px", fontWeight: 700, borderRadius: "2px", bgcolor: "#fef3c7", color: "#b45309" }} />
                        )}
                      </Stack>
                    </MenuItem>
                  );
                })}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="From Class" color="#7c3aed" />
              <TextField
                select
                fullWidth
                size="small"
                value={fromClassId}
                onChange={(e) => setFromClassId(e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => {
                    if (!val) return <span style={{ color: "#94a3b8" }}>All Classes</span>;
                    return classOptions.find((c) => c.value === val)?.label || val;
                  },
                }}
                InputProps={{ endAdornment: fromClassId ? clearAdornment(() => setFromClassId("")) : null }}
                sx={compactFieldSx("#7c3aed")}
              >
                <MenuItem value="" sx={{ fontSize: "11px", color: "#64748b" }}>All Classes</MenuItem>
                {classOptions.map((c) => (
                  <MenuItem key={c.value} value={c.value} sx={{ fontSize: "11px" }}>{c.label}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="From Section" color="#0284c7" />
              <Autocomplete
                multiple
                size="small"
                disableCloseOnSelect
                options={sectionDropdownOptions}
                value={fromSections}
                noOptionsText="No options"
                onChange={(_, newVal) => {
                  if (newVal.some((x) => x.value === "__ALL__")) {
                    setFromSections(allSectionsSelected ? [] : [...sectionOptions]);
                  } else {
                    setFromSections(newVal);
                  }
                }}
                getOptionLabel={(opt) => opt.label || ""}
                isOptionEqualToValue={(a, b) => a.value === b.value}
                componentsProps={{ paper: { sx: { borderRadius: RAD_SM, border: "1px solid #e2e8f0", boxShadow: "0 8px 22px rgba(15,23,42,0.12)" } } }}
                renderOption={(props, opt, { selected }) => {
                  const isAll = opt.value === "__ALL__";
                  const checked = isAll ? allSectionsSelected : selected;
                  return (
                    <li
                      {...props}
                      key={opt.value}
                      style={{
                        fontSize: "11px",
                        padding: "3px 8px",
                        borderBottom: isAll ? "1px solid #e2e8f0" : "none",
                        fontWeight: isAll ? 700 : 500,
                        backgroundColor: isAll ? "#f8fafc" : undefined,
                      }}
                    >
                      <Checkbox
                        size="small"
                        icon={<CheckBoxOutlineBlank sx={{ fontSize: 15 }} />}
                        checkedIcon={<CheckBox sx={{ fontSize: 15 }} />}
                        checked={checked}
                        indeterminate={isAll && fromSections.length > 0 && !allSectionsSelected}
                        sx={{ p: 0.3, mr: 0.6, color: "#0284c7", "&.Mui-checked": { color: "#0284c7" } }}
                      />
                      {opt.label}
                    </li>
                  );
                }}
                renderTags={(val, getTagProps) => {
                  const visible = val.slice(0, 2);
                  const extra = val.length - visible.length;
                  return (
                    <>
                      {visible.map((opt, idx) => (
                        <Chip
                          {...getTagProps({ index: idx })}
                          key={opt.value}
                          size="small"
                          label={opt.label}
                          sx={{
                            height: 19,
                            fontSize: "9.8px",
                            fontWeight: 700,
                            bgcolor: "#e0f2fe",
                            color: "#0369a1",
                            borderRadius: "2px",
                            "& .MuiChip-deleteIcon": { fontSize: 12, color: "#0369a1" },
                          }}
                        />
                      ))}
                      {extra > 0 && (
                        <Chip size="small" label={`+${extra}`} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, borderRadius: "2px", bgcolor: "#f1f5f9", color: "#334155" }} />
                      )}
                    </>
                  );
                }}
                renderInput={(params) => (
                  <TextField {...params} placeholder={fromSections.length === 0 ? "All Sections" : ""} sx={compactFieldSx("#0284c7")} />
                )}
              />
            </Grid>

            {/* Row 2 */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Student Status" color="#ea580c" />
              <TextField
                select
                fullWidth
                size="small"
                value={studentStatus}
                onChange={(e) => setStudentStatus(e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>All Status</span>,
                }}
                InputProps={{ endAdornment: studentStatus ? clearAdornment(() => setStudentStatus("")) : null }}
                sx={compactFieldSx("#ea580c")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>ALL STATUS</MenuItem>
                {STUDENT_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: "11px" }}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={5}>
              <Stack direction="row" spacing={0.8}>
                <Button
                  type="button"
                  fullWidth
                  size="small"
                  variant="contained"
                  disabled={promoteBackDuesPreviewLoading || !fromSession}
                  onClick={handleSearchPreview}
                  startIcon={promoteBackDuesPreviewLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 33,
                    fontSize: "11.2px",
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: RAD_SM,
                    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    boxShadow: "0 4px 12px rgba(79,70,229,0.28)",
                    "&:hover": { background: "linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)", transform: "translateY(-1px)" },
                  }}
                >
                  {promoteBackDuesPreviewLoading ? "Searching..." : "Search"}
                </Button>
                <Button
                  type="submit"
                  fullWidth
                  size="small"
                  variant="contained"
                  disabled={promoteBackDuesRunning}
                  startIcon={promoteBackDuesRunning ? <CircularProgress size={13} color="inherit" /> : <ForwardToInbox sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 33,
                    fontSize: "11.2px",
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: RAD_SM,
                    background: "linear-gradient(135deg, #f97316 0%, #ea580c 55%, #dc2626 100%)",
                    boxShadow: "0 4px 12px rgba(249,115,22,0.32)",
                    "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)", transform: "translateY(-1px)" },
                  }}
                >
                  Submit{hasSearched && selectedStudents.length > 0 ? ` (${selectedStudents.length})` : ""}
                </Button>
                <Tooltip title="Filters reset karein" arrow>
                  <IconButton
                    size="small"
                    onClick={handleResetFilters}
                    sx={{ width: 33, height: 33, borderRadius: RAD_SM, border: "1px solid #cbd5e1", color: "#64748b", flexShrink: 0 }}
                  >
                    <RestartAlt sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Grid>

            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap sx={{ justifyContent: { md: "flex-end" } }}>
                <FormControlLabel
                  control={<Switch size="small" checked={syncFeeCollection} onChange={(e) => setSyncFeeCollection(e.target.checked)} color="success" />}
                  label={<Typography sx={{ fontSize: "10.4px", fontWeight: 700, color: "#475569" }}>Sync to Fee Payment</Typography>}
                  sx={{ m: 0 }}
                />
                <FormControlLabel
                  control={<Switch size="small" checked={overwriteExisting} onChange={(e) => setOverwriteExisting(e.target.checked)} color="warning" />}
                  label={<Typography sx={{ fontSize: "10.4px", fontWeight: 700, color: "#475569" }}>Overwrite Already Promoted</Typography>}
                  sx={{ m: 0 }}
                />
              </Stack>
            </Grid>
          </Grid>

          {sameSession && (
            <Alert severity="warning" sx={{ mt: 1.2, py: 0.2, fontSize: "10.8px", borderRadius: RAD_SM }}>
              From Session aur To Session dono {fromSession} hain. Back dues promote karne ke liye alag target session chunein.
            </Alert>
          )}
        </Box>
      </Card>

      {/* ═══ 4. ELIGIBLE STUDENTS PREVIEW (after search) ═══ */}
      {hasSearched && (
        <Card
          elevation={0}
          sx={{
            mb: 1.4,
            borderRadius: RAD,
            border: "1px solid #fecdd3",
            overflow: "hidden",
            bgcolor: "#fff",
            boxShadow: "0 4px 16px rgba(225,29,72,0.06)",
          }}
        >
          <Box
            sx={{
              px: 1.5,
              py: 0.85,
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              alignItems: "center",
              justifyContent: "space-between",
              background: "linear-gradient(90deg, #fff1f2 0%, #fff7ed 50%, #f5f3ff 100%)",
              borderBottom: "1px solid #fecdd3",
            }}
          >
            <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
              <Groups sx={{ fontSize: 16, color: "#e11d48" }} />
              <Typography sx={{ fontSize: "11.3px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.03em" }}>
                ELIGIBLE STUDENTS PREVIEW
              </Typography>
              {selectedStudents.length > 0 && (
                <Chip
                  size="small"
                  label={`Selected: ${selectedStudents.length} (${inr(selectedTotalAmount)})`}
                  sx={{ height: 20, fontSize: "10px", fontWeight: 800, borderRadius: RAD_SM, bgcolor: "#dcfce7", color: "#15803d" }}
                />
              )}
              <Button
                size="small"
                onClick={() => setSelectedIds(eligibleVisibleIds)}
                disabled={eligibleVisibleIds.length === 0}
                sx={{ height: 22, px: 0.9, fontSize: "10px", fontWeight: 700, textTransform: "none", borderRadius: RAD_SM, color: "#b45309", bgcolor: "#fffbeb", border: "1px solid #fcd34d" }}
              >
                Select With Dues ({eligibleVisibleIds.length})
              </Button>
              {selectedIds.length > 0 && (
                <Button
                  size="small"
                  onClick={() => setSelectedIds([])}
                  sx={{ height: 22, px: 0.8, fontSize: "10px", fontWeight: 700, textTransform: "none", color: "#64748b", borderRadius: RAD_SM }}
                >
                  Clear
                </Button>
              )}
            </Stack>

            <FormControlLabel
              control={<Checkbox size="small" checked={onlyWithDues} onChange={(e) => setOnlyWithDues(e.target.checked)} sx={{ p: 0.3, color: "#e11d48", "&.Mui-checked": { color: "#e11d48" } }} />}
              label={<Typography sx={{ fontSize: "10.3px", fontWeight: 700, color: "#475569" }}>Sirf pending dues wale students dikhayein</Typography>}
              sx={{ m: 0 }}
            />
          </Box>

          {promoteBackDuesPreviewLoading && <LinearProgress color="error" sx={{ height: 2 }} />}

          <TableContainer sx={{ maxHeight: 380, ...scrollbarSx }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      fontSize: "10px",
                      fontWeight: 800,
                      background: "linear-gradient(180deg, #f8fafc 0%, #fff1f2 100%)",
                      color: "#334155",
                      py: 0.8,
                      whiteSpace: "nowrap",
                      borderBottom: "2px solid #fda4af",
                    },
                  }}
                >
                  <TableCell padding="checkbox" sx={{ px: 0.5 }}>
                    <Checkbox
                      size="small"
                      checked={allEligibleChecked}
                      indeterminate={selectedIds.length > 0 && !allEligibleChecked}
                      onChange={toggleAllEligible}
                      disabled={eligibleVisibleIds.length === 0}
                      sx={{ color: "#e11d48", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#e11d48" } }}
                    />
                  </TableCell>
                  <TableCell>S.No</TableCell>
                  <TableCell>Username</TableCell>
                  <TableCell>Student Name</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Section</TableCell>
                  <TableCell>Roll No</TableCell>
                  <TableCell>Adm No</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right" sx={{ color: "#be123c !important" }}>Pending ({fromSession || "From"})</TableCell>
                  <TableCell align="right" sx={{ color: "#0f766e !important" }}>Existing ({toSession || "To"})</TableCell>
                  <TableCell align="center">Promote State</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {promoteBackDuesPreviewLoading ? (
                  <TableRow>
                    <TableCell colSpan={12} align="center" sx={{ py: 4.5 }}>
                      <CircularProgress size={22} sx={{ color: "#e11d48" }} />
                      <Typography sx={{ fontSize: "10.6px", color: "#64748b", mt: 0.8 }}>
                        Eligible students load ho rahe hain...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : visiblePreviewRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} align="center" sx={{ py: 4.5 }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          mx: "auto",
                          mb: 0.8,
                          borderRadius: RAD,
                          background: "linear-gradient(135deg, #fff1f2, #eef2ff)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Inbox sx={{ fontSize: 24, color: "#e11d48" }} />
                      </Box>
                      <Typography sx={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>
                        {onlyWithDues
                          ? `${fromSession || "Selected session"} me in filters ke liye pending dues wala koi student nahi mila`
                          : "Koi matching student nahi mila"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  visiblePreviewRows.map((row, idx) => {
                    const hasDue = (Number(row.pendingBalance) || 0) > 0;
                    const checked = selectedSet.has(row._id);
                    return (
                      <TableRow
                        key={row._id}
                        hover
                        onClick={() => hasDue && toggleRow(row._id)}
                        sx={{
                          cursor: hasDue ? "pointer" : "default",
                          bgcolor: checked ? "#fff1f2" : idx % 2 === 1 ? "#fafbff" : "#fff",
                          "&:hover": { bgcolor: checked ? "#ffe4e6" : "#f1f5ff" },
                          "& td": { fontSize: "10.4px", py: 0.55, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                          "& td:first-of-type": { borderLeft: `3px solid ${hasDue ? "#fb7185" : "#34d399"}` },
                        }}
                      >
                        <TableCell padding="checkbox" sx={{ px: 0.5 }} onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            size="small"
                            disabled={!hasDue}
                            checked={checked}
                            onChange={() => toggleRow(row._id)}
                            sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#e11d48" } }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Chip size="small" label={row.username} sx={{ height: 18, fontSize: "9.6px", fontWeight: 800, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4338ca" }} />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.65} alignItems="center">
                            <Avatar variant="rounded" sx={{ width: 20, height: 20, fontSize: "8.6px", fontWeight: 800, borderRadius: "3px", background: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length] }}>
                              {initialsOf(row.name)}
                            </Avatar>
                            <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#1e293b" }}>{row.name}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip size="small" label={row.className || "-"} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                        </TableCell>
                        <TableCell>{row.section || "-"}</TableCell>
                        <TableCell>{row.rollNo || "-"}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#0f766e" }}>{row.admissionNo || "-"}</TableCell>
                        <TableCell>
                          <Chip size="small" label={row.studyStatus} sx={statusChipSx(row.studyStatus)} />
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            size="small"
                            label={inr(row.pendingBalance)}
                            sx={{
                              height: 19,
                              fontSize: "10px",
                              fontWeight: 800,
                              borderRadius: "2px",
                              bgcolor: hasDue ? "#ffe4e6" : "#dcfce7",
                              color: hasDue ? "#be123c" : "#15803d",
                              border: `1px solid ${hasDue ? "#fda4af" : "#86efac"}`,
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: "#475569" }}>
                          {inr(row.targetExistingBackDue)}
                        </TableCell>
                        <TableCell align="center">
                          {row.alreadyPromoted ? (
                            <Chip size="small" icon={<VerifiedUser sx={{ fontSize: "11px !important" }} />} label="Promoted" sx={{ height: 19, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }} />
                          ) : hasDue ? (
                            <Chip size="small" label="Ready" sx={{ height: 19, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#fef3c7", color: "#b45309" }} />
                          ) : (
                            <Chip size="small" label="No Dues" sx={{ height: 19, fontSize: "9.6px", fontWeight: 600, borderRadius: "2px", bgcolor: "#f1f5f9", color: "#64748b" }} />
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
              {!promoteBackDuesPreviewLoading && visiblePreviewRows.length > 0 && (
                <TableFooter>
                  <TableRow
                    sx={{
                      "& td": {
                        position: "sticky",
                        bottom: 0,
                        zIndex: 2,
                        fontSize: "10.4px",
                        fontWeight: 800,
                        bgcolor: "#fff1f2",
                        color: "#881337",
                        borderTop: "2px solid #fb7185",
                        py: 0.7,
                      },
                    }}
                  >
                    <TableCell colSpan={9}>
                      TOTAL ({visiblePreviewRows.length} student{visiblePreviewRows.length === 1 ? "" : "s"})
                    </TableCell>
                    <TableCell align="right">
                      {inr(visiblePreviewRows.reduce((s, r) => s + (Number(r.pendingBalance) || 0), 0))}
                    </TableCell>
                    <TableCell align="right">
                      {inr(visiblePreviewRows.reduce((s, r) => s + (Number(r.targetExistingBackDue) || 0), 0))}
                    </TableCell>
                    <TableCell />
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* ═══ 5. PROMOTED BACK DUES HISTORY (toggle from header) ═══ */}
      {showHistory && (
        <Card
          elevation={0}
          sx={{
            borderRadius: RAD,
            border: "1px solid #e2e8f0",
            overflow: "hidden",
            bgcolor: "#fff",
            boxShadow: "0 4px 16px rgba(15,23,42,0.05)",
          }}
        >
          <Box
            sx={{
              px: 1.6,
              py: 0.85,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "linear-gradient(90deg, #334155 0%, #475569 55%, #7c3aed 100%)",
              color: "#fff",
            }}
          >
            <Stack direction="row" spacing={0.8} alignItems="center">
              <History sx={{ fontSize: 16 }} />
              <Typography sx={{ fontSize: "11.5px", fontWeight: 800, letterSpacing: "0.03em" }}>
                Promoted Back Dues History
              </Typography>
            </Stack>
            <Chip
              size="small"
              label={`${historyRows.length} record(s)`}
              sx={{ height: 19, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "rgba(255,255,255,0.20)", color: "#fff" }}
            />
          </Box>

          {promoteBackDuesHistoryLoading && <LinearProgress sx={{ height: 2 }} />}

          <TableContainer sx={{ maxHeight: 340, ...scrollbarSx }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      fontSize: "10px",
                      fontWeight: 800,
                      background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
                      color: "#334155",
                      py: 0.8,
                      whiteSpace: "nowrap",
                      borderBottom: "2px solid #c7d2fe",
                    },
                  }}
                >
                  <TableCell>S.No</TableCell>
                  <TableCell>Student Name</TableCell>
                  <TableCell>Adm No</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Session Transfer</TableCell>
                  <TableCell align="right" sx={{ color: "#be123c !important" }}>Promoted Amount</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {promoteBackDuesHistoryLoading && historyRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}><CircularProgress size={20} /></TableCell>
                  </TableRow>
                ) : historyRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Box
                        sx={{
                          width: 42,
                          height: 42,
                          mx: "auto",
                          mb: 0.8,
                          borderRadius: RAD,
                          background: "linear-gradient(135deg, #eef2ff, #fff7ed)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Inbox sx={{ fontSize: 22, color: "#6366f1" }} />
                      </Box>
                      <Typography sx={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>
                        Abhi tak koi promoted back dues history nahi hai
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  historyRows.map((h, idx) => (
                    <TableRow
                      key={h._id}
                      hover
                      sx={{
                        bgcolor: idx % 2 === 1 ? "#fafbff" : "#fff",
                        "&:hover": { bgcolor: "#f1f5ff" },
                        "& td": { fontSize: "10.4px", py: 0.55, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                        "& td:first-of-type": { borderLeft: "3px solid #34d399" },
                      }}
                    >
                      <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#1e293b" }}>{h.studentName}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#0f766e" }}>{h.admissionNo || "-"}</TableCell>
                      <TableCell>
                        <Chip size="small" icon={<School sx={{ fontSize: "11px !important" }} />} label={h.className || "-"} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Chip size="small" icon={<DateRange sx={{ fontSize: "11px !important" }} />} label={h.fromSession} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4338ca" }} />
                          <ArrowForward sx={{ fontSize: 12, color: "#ec4899" }} />
                          <Chip size="small" icon={<DateRange sx={{ fontSize: "11px !important" }} />} label={h.toSession} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }} />
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800, color: "#be123c" }}>{inr(h.amount)}</TableCell>
                      <TableCell sx={{ color: "#64748b" }}>{fmtDate(h.createdAt)}</TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          icon={<CheckCircleOutline sx={{ fontSize: "12px !important", color: "#15803d !important" }} />}
                          label={h.status || "Promoted"}
                          sx={{ height: 19, fontSize: "9.6px", fontWeight: 800, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* ═══ CONFIRM PROMOTE MODAL ═══ */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: RAD, overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #e11d48, #f97316, #7c3aed)" }} />
        <DialogTitle sx={{ py: 1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={0.8} alignItems="center">
            <WarningAmber sx={{ fontSize: 18, color: "#e11d48" }} />
            <Typography sx={{ fontSize: "12.3px", fontWeight: 800 }}>Confirm Promote Back Dues</Typography>
          </Stack>
          <IconButton size="small" onClick={() => setConfirmOpen(false)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          <Stack spacing={1.1} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography sx={{ fontSize: "11.2px" }}>Pending back dues promote honge:</Typography>
              <Chip size="small" label={fromSession} sx={{ height: 20, fontSize: "10px", fontWeight: 800, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4338ca" }} />
              <ArrowForward sx={{ fontSize: 14, color: "#ec4899" }} />
              <Chip size="small" label={toSession} sx={{ height: 20, fontSize: "10px", fontWeight: 800, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }} />
            </Stack>
            <Box sx={{ p: 1.2, borderRadius: RAD_SM, bgcolor: "#fff1f2", border: "1px solid #fecdd3", fontSize: "10.8px", lineHeight: 1.8, color: "#334155" }}>
              <div>• <b>Students Selected:</b> {selectedStudents.length}</div>
              <div>• <b>Total Back Dues Amount:</b> <b style={{ color: "#be123c" }}>{inr(selectedTotalAmount)}</b></div>
              <div>• <b>Sync to Fee Payment ({toSession}):</b> {syncFeeCollection ? "Yes (turant payable)" : "No (sirf Back Dues record)"}</div>
              <div>• <b>Already Promoted:</b> {overwriteExisting ? "Overwrite / Update" : "Skip safely"}</div>
            </Box>
            {overwriteExisting && (
              <Alert severity="warning" sx={{ py: 0.2, fontSize: "10.6px", borderRadius: RAD_SM }}>
                Overwrite ON hai — pehle se promoted back dues update ho jayenge.
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setConfirmOpen(false)} sx={{ fontSize: "10.8px", textTransform: "none", borderRadius: RAD_SM }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            disabled={promoteBackDuesRunning}
            onClick={handleConfirmPromote}
            startIcon={promoteBackDuesRunning ? <CircularProgress size={12} color="inherit" /> : <ForwardToInbox sx={{ fontSize: 14 }} />}
            sx={{
              fontSize: "10.8px",
              fontWeight: 800,
              textTransform: "none",
              borderRadius: RAD_SM,
              background: "linear-gradient(135deg, #e11d48, #f97316)",
              boxShadow: "0 3px 10px rgba(225,29,72,0.30)",
            }}
          >
            {promoteBackDuesRunning ? "Promoting..." : "Confirm & Promote"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notices */}
      <Snackbar
        open={Boolean(error || success || validationAlert)}
        autoHideDuration={4200}
        onClose={() => {
          setValidationAlert("");
          dispatch(clearStudentFeeNotice());
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : validationAlert ? "warning" : "success"}
          variant="filled"
          onClose={() => {
            setValidationAlert("");
            dispatch(clearStudentFeeNotice());
          }}
          sx={{ fontSize: "11.2px", borderRadius: RAD_SM }}
        >
          {error || validationAlert || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}