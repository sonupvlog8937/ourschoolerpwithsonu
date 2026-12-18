import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Autocomplete, Avatar, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid,
  IconButton, InputAdornment, MenuItem, Snackbar, Stack, Switch, Table, TableBody,
  TableCell, TableContainer, TableFooter, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import {
  ArrowForward, CheckBox, CheckBoxOutlineBlank, CheckCircleOutline, Clear, Close,
  DateRange, ForwardToInbox, Groups, History, Inbox, KeyboardArrowDown, Refresh,
  School, Search, VerifiedUser, WarningAmber,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  executePromoteBackDuesThunk,
  fetchPromoteBackDuesHistoryThunk,
  fetchStudentFeeOptions,
  previewPromoteBackDuesThunk,
} from "../../../state/studentFeeSlice";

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
    borderRadius: "6px",
    fontSize: "11.2px",
    bgcolor: "#fff",
    minHeight: 34,
    py: "2px",
    "& .MuiSelect-select": { py: "5px", px: "10px", fontSize: "11.2px" },
    "& input": { py: "4px", fontSize: "11.2px" },
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: focusColor },
    "&.Mui-focused fieldset": { borderColor: focusColor, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${focusColor}18` },
  },
});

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

  // Exact screenshot controls
  const [fromSession, setFromSession] = useState("");
  const [toSession, setToSession] = useState("");
  const [fromClassId, setFromClassId] = useState("");
  const [fromSections, setFromSections] = useState([]);
  const [studentStatus, setStudentStatus] = useState("CURRENTLY STUDYING");

  // Extra smart controls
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

  // Auto-default ONLY From Session from current DB session; keep To Session blank like reference UI
  useEffect(() => {
    if (sessionOptions.length > 0 && !fromSession) {
      const curr =
        sessionOptions.find((s) => s.isCurrentSession || s.isDefault || s.isCurrent) ||
        sessionOptions.find((s) => s.value === options?.defaultSession) ||
        sessionOptions[0];
      if (curr?.value) setFromSession(curr.value);
    }
  }, [sessionOptions, options?.defaultSession, fromSession]);

  const handleSearchPreview = () => {
    if (!fromSession) {
      setValidationAlert("Please select From Session first.");
      return;
    }
    setValidationAlert("");
    setHasSearched(true);
    dispatch(
      previewPromoteBackDuesThunk({
        fromSession,
        toSession,
        classId: fromClassId,
        sections: fromSections.map((s) => s.value).join(","),
        studyStatus: studentStatus || "ALL",
      })
    );
  };

  const activePreview = hasSearched ? promoteBackDuesPreview : null;
  const previewStudents = useMemo(
    () => activePreview?.students || [],
    [activePreview]
  );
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

  const selectedStudents = useMemo(
    () => previewStudents.filter((s) => selectedIds.includes(s._id) && (Number(s.pendingBalance) || 0) > 0),
    [previewStudents, selectedIds]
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
  const allEligibleChecked =
    eligibleVisibleIds.length > 0 && eligibleVisibleIds.every((id) => selectedIds.includes(id));

  const toggleAllEligible = () => {
    if (allEligibleChecked) setSelectedIds([]);
    else setSelectedIds(eligibleVisibleIds);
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
      dispatch(
        previewPromoteBackDuesThunk({
          fromSession,
          toSession,
          classId: fromClassId,
          sections: fromSections.map((s) => s.value).join(","),
          studyStatus: studentStatus || "ALL",
        })
      );
      dispatch(fetchPromoteBackDuesHistoryThunk());
    }
  };

  const allSectionsSelected = sectionOptions.length > 0 && fromSections.length === sectionOptions.length;
  const sectionDropdownOptions = sectionOptions.length > 0
    ? [{ value: "__ALL__", label: "Select All" }, ...sectionOptions]
    : [];

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        background:
          "radial-gradient(circle at 8% 4%, rgba(225,29,72,0.09), transparent 35%), radial-gradient(circle at 92% 6%, rgba(249,115,22,0.10), transparent 34%), radial-gradient(circle at 50% 95%, rgba(99,102,241,0.09), transparent 40%), #f5f7fc",
      }}
    >
      {/* ═══ 1. VIBRANT MULTI-COLORFUL HERO HEADER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: "10px",
          overflow: "hidden",
          background: "linear-gradient(120deg, #e11d48 0%, #f97316 38%, #9333ea 76%, #4f46e5 100%)",
          color: "#fff",
          boxShadow: "0 8px 24px rgba(225,29,72,0.20)",
        }}
      >
        <Box sx={{ px: 2, py: 1.3 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
          >
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: "9px",
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.32)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ForwardToInbox sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "14px", fontWeight: 800, letterSpacing: "0.03em" }}>
                    PROMOTE BACK DUES
                  </Typography>
                  <Chip
                    size="small"
                    label={`${sessionOptions.length} DB Session(s)`}
                    sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10.5px", color: "rgba(255,255,255,0.88)", mt: 0.15 }}>
                  Carry forward students&apos; unpaid balances from a previous session into the next session&apos;s Back Dues &amp; Fee Payment ledger.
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
                  height: 30,
                  px: 1.3,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "6px",
                  bgcolor: showHistory ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.30)", boxShadow: "none" },
                }}
              >
                History ({promoteBackDuesHistory.length})
              </Button>

              <Button
                size="small"
                variant="contained"
                startIcon={<Refresh sx={{ fontSize: 14 }} />}
                onClick={() => {
                  dispatch(fetchStudentFeeOptions());
                  dispatch(fetchPromoteBackDuesHistoryThunk());
                  if (hasSearched && fromSession) {
                    dispatch(
                      previewPromoteBackDuesThunk({
                        fromSession,
                        toSession,
                        classId: fromClassId,
                        sections: fromSections.map((s) => s.value).join(","),
                        studyStatus: studentStatus || "ALL",
                      })
                    );
                  }
                }}
                sx={{
                  height: 30,
                  px: 1.3,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "6px",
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

      {/* ═══ 2. PRIMARY PROMOTE BACK DUES CONTROL CARD (Exact Screenshot Layout) ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg, #e11d48, #f97316, #8b5cf6, #06b6d4)" }} />
        <Box component="form" onSubmit={handleOpenConfirm} sx={{ p: 1.8 }}>
          <Grid container spacing={1.4} alignItems="flex-end">
            {/* Row 1: From Session | To Session | From Class | From Section */}
            <Grid item xs={12} sm={6} md={3}>
              <Typography sx={{ fontSize: "10.3px", fontWeight: 700, color: "#4f46e5", mb: 0.4 }}>
                From Session
              </Typography>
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
                  renderValue: (val) => val || "",
                }}
                sx={compactFieldSx("#4f46e5")}
              >
                {sessionOptions.map((s) => {
                  const isCurr = Boolean(s.isCurrentSession || s.isDefault || s.isCurrent);
                  return (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px", display: "flex", justifyContent: "space-between", gap: 1 }}>
                      <span>{s.label}</span>
                      {isCurr && (
                        <Chip size="small" label="Current ★" sx={{ height: 17, fontSize: "9px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
                      )}
                    </MenuItem>
                  );
                })}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography sx={{ fontSize: "10.3px", fontWeight: 700, color: toSessionError ? "#e11d48" : "#0d9488", mb: 0.4 }}>
                To Session
              </Typography>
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
                  renderValue: (val) => val || "",
                }}
                InputProps={{
                  endAdornment: toSession ? (
                    <InputAdornment position="end" sx={{ mr: 1.5 }}>
                      <IconButton
                        size="small"
                        edge="end"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          setToSession("");
                          setToSessionError(false);
                        }}
                        sx={{ p: 0.2 }}
                      >
                        <Clear sx={{ fontSize: 12 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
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
                          <Chip size="small" label="Current ★" sx={{ height: 17, fontSize: "9px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                        )}
                        {isSame && (
                          <Chip size="small" label="From Session" sx={{ height: 17, fontSize: "9px", fontWeight: 700, bgcolor: "#fef3c7", color: "#b45309" }} />
                        )}
                      </Stack>
                    </MenuItem>
                  );
                })}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography sx={{ fontSize: "10.3px", fontWeight: 700, color: "#7c3aed", mb: 0.4 }}>
                From Class
              </Typography>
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
                    if (!val) return "";
                    return classOptions.find((c) => c.value === val)?.label || val;
                  },
                }}
                InputProps={{
                  endAdornment: fromClassId ? (
                    <InputAdornment position="end" sx={{ mr: 1.5 }}>
                      <IconButton
                        size="small"
                        edge="end"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={() => setFromClassId("")}
                        sx={{ p: 0.2 }}
                      >
                        <Clear sx={{ fontSize: 12 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={compactFieldSx("#7c3aed")}
              >
                <MenuItem value="" sx={{ fontSize: "11px", color: "#64748b" }}>All Classes</MenuItem>
                {classOptions.map((c) => (
                  <MenuItem key={c.value} value={c.value} sx={{ fontSize: "11px" }}>{c.label}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography sx={{ fontSize: "10.3px", fontWeight: 700, color: "#0284c7", mb: 0.4 }}>
                From Section
              </Typography>
              <Autocomplete
                multiple
                size="small"
                disableCloseOnSelect
                options={sectionDropdownOptions}
                value={fromSections}
                onChange={(_, newVal) => {
                  if (newVal.some((x) => x.value === "__ALL__")) {
                    setFromSections(allSectionsSelected ? [] : [...sectionOptions]);
                  } else {
                    setFromSections(newVal);
                  }
                }}
                getOptionLabel={(opt) => opt.label || ""}
                isOptionEqualToValue={(a, b) => a.value === b.value}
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
                      }}
                    >
                      <Checkbox
                        size="small"
                        icon={<CheckBoxOutlineBlank sx={{ fontSize: 15 }} />}
                        checkedIcon={<CheckBox sx={{ fontSize: 15 }} />}
                        checked={checked}
                        sx={{ p: 0.3, mr: 0.6 }}
                      />
                      {opt.label}
                    </li>
                  );
                }}
                renderTags={(val, getTagProps) =>
                  val.map((opt, idx) => (
                    <Chip
                      {...getTagProps({ index: idx })}
                      key={opt.value}
                      size="small"
                      label={opt.label}
                      sx={{
                        height: 20,
                        fontSize: "10px",
                        fontWeight: 700,
                        bgcolor: "#e0f2fe",
                        color: "#0369a1",
                        borderRadius: "4px",
                        "& .MuiChip-deleteIcon": { fontSize: 12, color: "#0369a1" },
                      }}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={fromSections.length === 0 ? "Section" : ""}
                    sx={compactFieldSx("#0284c7")}
                  />
                )}
              />
            </Grid>

            {/* Row 2: Student Status | Submit | Smart Options */}
            <Grid item xs={12} sm={6} md={3}>
              <Typography sx={{ fontSize: "10.3px", fontWeight: 700, color: "#ea580c", mb: 0.4 }}>
                Student Status
              </Typography>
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
                InputProps={{
                  endAdornment: studentStatus ? (
                    <InputAdornment position="end" sx={{ mr: 1.5 }}>
                      <IconButton
                        size="small"
                        edge="end"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={() => setStudentStatus("")}
                        sx={{ p: 0.2 }}
                      >
                        <Clear sx={{ fontSize: 12 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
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

            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" spacing={0.85}>
                <Button
                  type="button"
                  fullWidth
                  size="small"
                  variant="contained"
                  disabled={promoteBackDuesPreviewLoading}
                  onClick={handleSearchPreview}
                  startIcon={promoteBackDuesPreviewLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 35,
                    fontSize: "11.4px",
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: "6px",
                    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    boxShadow: "0 4px 12px rgba(79,70,229,0.28)",
                    "&:hover": { background: "linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)" },
                  }}
                >
                  Search
                </Button>
                <Button
                  type="submit"
                  fullWidth
                  size="small"
                  variant="contained"
                  disabled={promoteBackDuesRunning}
                  startIcon={promoteBackDuesRunning ? <CircularProgress size={13} color="inherit" /> : <ForwardToInbox sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 35,
                    fontSize: "11.4px",
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: "6px",
                    background: "linear-gradient(135deg, #f97316 0%, #ea580c 55%, #dc2626 100%)",
                    boxShadow: "0 4px 12px rgba(249,115,22,0.32)",
                    "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)" },
                  }}
                >
                  Submit{hasSearched && selectedStudents.length > 0 ? ` (${selectedStudents.length})` : ""}
                </Button>
              </Stack>
            </Grid>

            <Grid item xs={12} md={6}>
              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ justifyContent: { md: "flex-end" } }}>
                <FormControlLabel
                  control={<Switch size="small" checked={syncFeeCollection} onChange={(e) => setSyncFeeCollection(e.target.checked)} />}
                  label={<Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>Sync to Fee Payment</Typography>}
                  sx={{ m: 0 }}
                />
                <FormControlLabel
                  control={<Switch size="small" checked={overwriteExisting} onChange={(e) => setOverwriteExisting(e.target.checked)} />}
                  label={<Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>Overwrite Already Promoted</Typography>}
                  sx={{ m: 0 }}
                />
              </Stack>
            </Grid>
          </Grid>

          {sameSession && (
            <Alert severity="warning" sx={{ mt: 1.3, py: 0.3, fontSize: "11px", borderRadius: "6px" }}>
              From Session and To Session are currently the same ({fromSession}). Select a different target session to promote back dues.
            </Alert>
          )}
        </Box>
      </Card>

      {/* ═══ 3. LIVE ELIGIBLE STUDENTS DUES PREVIEW TABLE (SHOWN ONLY AFTER SEARCH) ═══ */}
      {hasSearched && (
      <Card
        elevation={0}
        sx={{
          mb: 1.6,
          borderRadius: "8px",
          border: "1px solid #fecdd3",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 18px rgba(225,29,72,0.06)",
        }}
      >
        <Box
          sx={{
            px: 1.6,
            py: 0.9,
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
            <Typography sx={{ fontSize: "11.8px", fontWeight: 800, color: "#1e293b" }}>
              Eligible Students Preview
            </Typography>
            <Chip size="small" label={`Matched: ${previewSummary.totalStudents || 0}`} sx={{ height: 20, fontSize: "10px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
            <Chip size="small" label={`With Dues: ${previewSummary.eligibleStudents || 0}`} sx={{ height: 20, fontSize: "10px", fontWeight: 700, bgcolor: "#fef3c7", color: "#b45309" }} />
            <Chip size="small" label={`Total Pending: ${inr(previewSummary.totalPendingBalance)}`} sx={{ height: 20, fontSize: "10px", fontWeight: 800, bgcolor: "#ffe4e6", color: "#be123c" }} />
            {selectedStudents.length > 0 && (
              <Chip size="small" label={`Selected: ${selectedStudents.length} (${inr(selectedTotalAmount)})`} sx={{ height: 20, fontSize: "10px", fontWeight: 800, bgcolor: "#dcfce7", color: "#15803d" }} />
            )}
          </Stack>

          <FormControlLabel
            control={<Checkbox size="small" checked={onlyWithDues} onChange={(e) => setOnlyWithDues(e.target.checked)} sx={{ p: 0.3, color: "#e11d48", "&.Mui-checked": { color: "#e11d48" } }} />}
            label={<Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>Show only students with pending dues</Typography>}
            sx={{ m: 0 }}
          />
        </Box>

        <TableContainer sx={{ maxHeight: 380 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10.3px",
                    fontWeight: 800,
                    bgcolor: "#f8fafc",
                    color: "#334155",
                    py: 0.8,
                    whiteSpace: "nowrap",
                    borderBottom: "1px solid #e2e8f0",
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
                    sx={{ color: "#e11d48", "&.Mui-checked": { color: "#e11d48" } }}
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
                <TableCell align="right">Existing ({toSession || "To"})</TableCell>
                <TableCell align="center">Promote State</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {promoteBackDuesPreviewLoading ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 4.5 }}>
                    <CircularProgress size={22} sx={{ color: "#e11d48" }} />
                  </TableCell>
                </TableRow>
              ) : visiblePreviewRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 4.5 }}>
                    <Inbox sx={{ fontSize: 32, color: "#cbd5e1", mb: 0.4 }} />
                    <Typography sx={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
                      {onlyWithDues
                        ? `No students with pending dues found in ${fromSession || "selected session"} for these filters`
                        : "No matching students found"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                visiblePreviewRows.map((row, idx) => {
                  const hasDue = (Number(row.pendingBalance) || 0) > 0;
                  const checked = selectedIds.includes(row._id);
                  return (
                    <TableRow
                      key={row._id}
                      hover
                      sx={{
                        bgcolor: checked ? "#fff1f2" : idx % 2 === 1 ? "#fafbff" : "#fff",
                        "& td": { fontSize: "10.5px", py: 0.6, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                      }}
                    >
                      <TableCell padding="checkbox" sx={{ px: 0.5 }}>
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
                        <Chip size="small" label={row.username} sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca" }} />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.65} alignItems="center">
                          <Avatar sx={{ width: 20, height: 20, fontSize: "8.8px", fontWeight: 800, background: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length] }}>
                            {initialsOf(row.name)}
                          </Avatar>
                          <Typography sx={{ fontSize: "10.6px", fontWeight: 700, color: "#1e293b" }}>{row.name}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={row.className || "-"} sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                      </TableCell>
                      <TableCell>{row.section || "-"}</TableCell>
                      <TableCell>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#0f766e" }}>{row.admissionNo || "-"}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.studyStatus}
                          sx={{
                            height: 18,
                            fontSize: "9.4px",
                            fontWeight: 700,
                            bgcolor: row.studyStatus === "CURRENTLY STUDYING" ? "#dcfce7" : row.studyStatus === "GRADUATED" ? "#e0f2fe" : "#fee2e2",
                            color: row.studyStatus === "CURRENTLY STUDYING" ? "#15803d" : row.studyStatus === "GRADUATED" ? "#0369a1" : "#b91c1c",
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          label={inr(row.pendingBalance)}
                          sx={{
                            height: 19,
                            fontSize: "10.2px",
                            fontWeight: 800,
                            bgcolor: hasDue ? "#ffe4e6" : "#dcfce7",
                            color: hasDue ? "#be123c" : "#15803d",
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: "#475569" }}>
                        {inr(row.targetExistingBackDue)}
                      </TableCell>
                      <TableCell align="center">
                        {row.alreadyPromoted ? (
                          <Chip size="small" icon={<VerifiedUser sx={{ fontSize: "11px !important" }} />} label="Promoted" sx={{ height: 19, fontSize: "9.6px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                        ) : hasDue ? (
                          <Chip size="small" label="Ready" sx={{ height: 19, fontSize: "9.6px", fontWeight: 700, bgcolor: "#fef3c7", color: "#b45309" }} />
                        ) : (
                          <Chip size="small" label="No Dues" sx={{ height: 19, fontSize: "9.6px", fontWeight: 600, bgcolor: "#f1f5f9", color: "#64748b" }} />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
            {visiblePreviewRows.length > 0 && (
              <TableFooter>
                <TableRow
                  sx={{
                    "& td": {
                      position: "sticky",
                      bottom: 0,
                      zIndex: 2,
                      fontSize: "10.5px",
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

      {/* ═══ 4. PROMOTED BACK DUES HISTORY TABLE (TOGGLEABLE FROM HEADER) ═══ */}
      {showHistory && (
      <Card
        elevation={0}
        sx={{
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
        }}
      >
        <Box
          sx={{
            px: 1.8,
            py: 0.9,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #334155 0%, #475569 55%, #7c3aed 100%)",
            color: "#fff",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center">
            <History sx={{ fontSize: 16 }} />
            <Typography sx={{ fontSize: "12px", fontWeight: 800, letterSpacing: "0.02em" }}>
              Promoted Back Dues History
            </Typography>
          </Stack>
          <Chip
            size="small"
            label={`${promoteBackDuesHistory.length} record(s)`}
            sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "rgba(255,255,255,0.20)", color: "#fff" }}
          />
        </Box>

        <TableContainer sx={{ maxHeight: 340 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10.3px",
                    fontWeight: 800,
                    bgcolor: "#f8fafc",
                    color: "#334155",
                    py: 0.8,
                    whiteSpace: "nowrap",
                    borderBottom: "1px solid #e2e8f0",
                  },
                }}
              >
                <TableCell>S.No</TableCell>
                <TableCell>Student Name</TableCell>
                <TableCell>Adm No</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Session Transfer</TableCell>
                <TableCell align="right">Promoted Amount</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {promoteBackDuesHistoryLoading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}><CircularProgress size={20} /></TableCell>
                </TableRow>
              ) : promoteBackDuesHistory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Inbox sx={{ fontSize: 30, color: "#cbd5e1", mb: 0.4 }} />
                    <Typography sx={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
                      No promoted back dues history yet
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                promoteBackDuesHistory.map((h, idx) => (
                  <TableRow
                    key={h._id}
                    hover
                    sx={{
                      bgcolor: idx % 2 === 1 ? "#fafbff" : "#fff",
                      "& td": { fontSize: "10.5px", py: 0.6, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                    }}
                  >
                    <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#1e293b" }}>{h.studentName}</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#0f766e" }}>{h.admissionNo || "-"}</TableCell>
                    <TableCell>
                      <Chip size="small" icon={<School sx={{ fontSize: "11px !important" }} />} label={h.className || "-"} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Chip size="small" icon={<DateRange sx={{ fontSize: "11px !important" }} />} label={h.fromSession} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
                        <ArrowForward sx={{ fontSize: 12, color: "#94a3b8" }} />
                        <Chip size="small" icon={<DateRange sx={{ fontSize: "11px !important" }} />} label={h.toSession} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                      </Stack>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: "#be123c" }}>{inr(h.amount)}</TableCell>
                    <TableCell sx={{ color: "#64748b" }}>{fmtDate(h.createdAt)}</TableCell>
                    <TableCell align="center">
                      <Chip
                        size="small"
                        icon={<CheckCircleOutline sx={{ fontSize: "12px !important", color: "#15803d !important" }} />}
                        label={h.status || "Promoted"}
                        sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "#dcfce7", color: "#15803d" }}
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
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #e11d48, #f97316, #7c3aed)" }} />
        <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={0.8} alignItems="center">
            <WarningAmber sx={{ fontSize: 18, color: "#e11d48" }} />
            <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>Confirm Promote Back Dues</Typography>
          </Stack>
          <IconButton size="small" onClick={() => setConfirmOpen(false)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          <Stack spacing={1.1} sx={{ fontSize: "11px", color: "#334155" }}>
            <Typography sx={{ fontSize: "11.5px" }}>
              Promote pending back dues from <b>{fromSession}</b> → <b>{toSession}</b>?
            </Typography>
            <Box sx={{ p: 1.2, borderRadius: "6px", bgcolor: "#fff1f2", border: "1px solid #fecdd3", fontSize: "10.8px", lineHeight: 1.7 }}>
              <div>• <b>Students Selected:</b> {selectedStudents.length}</div>
              <div>• <b>Total Back Dues Amount:</b> <b style={{ color: "#be123c" }}>{inr(selectedTotalAmount)}</b></div>
              <div>• <b>Sync to Fee Payment ({toSession}):</b> {syncFeeCollection ? "Yes (immediately payable)" : "No (Back Dues record only)"}</div>
              <div>• <b>Already Promoted:</b> {overwriteExisting ? "Overwrite / Update" : "Skip safely"}</div>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setConfirmOpen(false)} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            disabled={promoteBackDuesRunning}
            onClick={handleConfirmPromote}
            startIcon={promoteBackDuesRunning ? <CircularProgress size={12} color="inherit" /> : <ForwardToInbox sx={{ fontSize: 14 }} />}
            sx={{
              fontSize: "11px",
              fontWeight: 800,
              textTransform: "none",
              background: "linear-gradient(135deg, #e11d48, #f97316)",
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
          sx={{ fontSize: "11.5px", borderRadius: "6px" }}
        >
          {error || validationAlert || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
