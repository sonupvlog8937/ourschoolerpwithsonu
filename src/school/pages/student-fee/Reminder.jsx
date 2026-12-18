import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Alert, Autocomplete, Avatar, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton,
  InputAdornment, LinearProgress, MenuItem, Snackbar, Stack, Table,
  TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import {
  AccountBalanceWallet, AutoAwesome, CalendarMonth, Category, CheckBox,
  CheckBoxOutlineBlank, CheckCircle, Clear, Close, CurrencyRupee, Download,
  FilterAlt, Groups, History, Inbox, KeyboardArrowDown, NotificationsActive,
  OpenInNew, Phone, RestartAlt, School, Search, Send, Tune, UnfoldMore,
  WarningAmber,
} from "@mui/icons-material";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  fetchFeeReminderHistoryThunk,
  fetchFeeTermsBySession,
  fetchFeeTypesList,
  fetchStudentFeeOptions,
  searchFeeReminderStudentsThunk,
  sendFeeRemindersThunk,
} from "../../../state/studentFeeSlice";

const STUDY_STATUS_OPTIONS = [
  { value: "CURRENTLY STUDYING", label: "CURRENTLY STUDYING" },
  { value: "DROPOUT", label: "DROPOUT" },
  { value: "PASSOUT", label: "PASSOUT" },
];

const CHANNELS = [
  { key: "SMS", color: "#2563eb", bg: "#eff6ff", border: "#93c5fd" },
  { key: "WhatsApp", color: "#15803d", bg: "#f0fdf4", border: "#86efac" },
  { key: "Email", color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd" },
  { key: "In-App", color: "#ea580c", bg: "#fff7ed", border: "#fdba74" },
  { key: "Notice Board", color: "#0284c7", bg: "#f0f9ff", border: "#7dd3fc" },
];

const MESSAGE_TEMPLATES = [
  {
    label: "Polite Reminder",
    title: "Friendly Fee Payment Reminder",
    text: "Dear Parent, kindly pay the pending school fee of ₹{Balance} for {StudentName} ({Class}) at your earliest convenience. Please ignore if already paid.",
    color: "#2563eb",
    bg: "#eff6ff",
  },
  {
    label: "Urgent Notice",
    title: "Urgent: Overdue Fee Reminder",
    text: "Urgent Notice: School fee balance of ₹{Balance} for {StudentName} ({Class}) is overdue. Kindly clear the dues before the due date to avoid late fee charges.",
    color: "#dc2626",
    bg: "#fef2f2",
  },
  {
    label: "Term Due Alert",
    title: "Current Term Fee Due Alert",
    text: "Dear Parent, current session fee due for {StudentName} ({Class}) is ₹{Balance}. You may pay online or at the school accounts counter during working hours.",
    color: "#7c3aed",
    bg: "#f5f3ff",
  },
];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #6366f1, #ec4899)",
  "linear-gradient(135deg, #0ea5e9, #10b981)",
  "linear-gradient(135deg, #f97316, #ef4444)",
  "linear-gradient(135deg, #8b5cf6, #3b82f6)",
  "linear-gradient(135deg, #14b8a6, #22c55e)",
  "linear-gradient(135deg, #f59e0b, #ec4899)",
];

const inr = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const numFmt = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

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

const compactInputSx = (focusColor = "#6366f1") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "6px",
    fontSize: "11px",
    bgcolor: "#fff",
    minHeight: 33,
    py: "2px",
    transition: "all 0.18s ease",
    "& input": { py: "4px", fontSize: "11px" },
    "& .MuiSelect-select": { py: "5px", px: "9px", fontSize: "11px" },
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: focusColor },
    "&.Mui-focused fieldset": { borderColor: focusColor, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${focusColor}18` },
  },
});

function FieldLabel({ icon, text, color }) {
  return (
    <Stack direction="row" spacing={0.45} alignItems="center" sx={{ mb: 0.4 }}>
      <Box sx={{ color, display: "flex", alignItems: "center" }}>{icon}</Box>
      <Typography sx={{ fontSize: "10px", fontWeight: 700, color: "#475569", letterSpacing: "0.02em", textTransform: "uppercase" }}>
        {text}
      </Typography>
    </Stack>
  );
}

FieldLabel.propTypes = {
  icon: PropTypes.node,
  text: PropTypes.string.isRequired,
  color: PropTypes.string,
};

/* ─── Multi-Select with "Select All" checkbox ─────────────────────────────── */
function MultiSelectWithAll({ options, value, onChange, placeholder, tagBg, tagColor, focusColor }) {
  const allSelected = options.length > 0 && value.length === options.length;
  const selectAllOption = { value: "__ALL__", label: "Select All" };
  const displayOptions = options.length > 0 ? [selectAllOption, ...options] : [];

  return (
    <Autocomplete
      multiple
      size="small"
      disableCloseOnSelect
      options={displayOptions}
      value={value}
      onChange={(_, newValue) => {
        if (newValue.some((item) => item.value === "__ALL__")) {
          onChange(allSelected ? [] : [...options]);
        } else {
          onChange(newValue);
        }
      }}
      getOptionLabel={(opt) => opt.label || ""}
      isOptionEqualToValue={(a, b) => a.value === b.value}
      renderOption={(props, opt, { selected }) => {
        const isAll = opt.value === "__ALL__";
        const checked = isAll ? allSelected : selected;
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
              indeterminate={isAll && value.length > 0 && !allSelected}
              sx={{ p: 0.3, mr: 0.7, color: tagColor, "&.Mui-checked": { color: tagColor } }}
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
                  height: 20,
                  fontSize: "10px",
                  fontWeight: 700,
                  bgcolor: tagBg,
                  color: tagColor,
                  borderRadius: "4px",
                  "& .MuiChip-deleteIcon": { fontSize: 12, color: tagColor },
                }}
              />
            ))}
            {extra > 0 && (
              <Chip
                size="small"
                label={`+${extra}`}
                sx={{ height: 20, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155" }}
              />
            )}
          </>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={value.length === 0 ? placeholder : ""}
          sx={compactInputSx(focusColor)}
        />
      )}
    />
  );
}

MultiSelectWithAll.propTypes = {
  options: PropTypes.array.isRequired,
  value: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  tagBg: PropTypes.string,
  tagColor: PropTypes.string,
  focusColor: PropTypes.string,
};

/* ─── Colorful Compact KPI Card ───────────────────────────────────────────── */
function KpiCard({ title, value, sub, icon, gradient, bgTint, borderColor, textColor, progress }) {
  return (
    <Card
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "8px",
        border: `1px solid ${borderColor}`,
        background: `linear-gradient(135deg, #ffffff 0%, ${bgTint} 100%)`,
        p: 1.25,
        height: "100%",
        boxShadow: "0 3px 12px rgba(15,23,42,0.04)",
        transition: "transform 0.18s ease, box-shadow 0.18s ease",
        "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 20px rgba(15,23,42,0.08)" },
      }}
    >
      <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: gradient }} />
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: "10px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: "16px", fontWeight: 800, color: textColor, lineHeight: 1.25, mt: 0.25 }}>
            {value}
          </Typography>
          <Typography sx={{ fontSize: "9.8px", color: "#64748b", mt: 0.2 }} noWrap>
            {sub}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: "7px",
            background: gradient,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 3px 8px rgba(15,23,42,0.14)",
          }}
        >
          {icon}
        </Box>
      </Stack>
      {typeof progress === "number" && (
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, progress))}
          sx={{
            mt: 0.8,
            height: 4,
            borderRadius: 4,
            bgcolor: "rgba(15,23,42,0.07)",
            "& .MuiLinearProgress-bar": { background: gradient, borderRadius: 4 },
          }}
        />
      )}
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
  progress: PropTypes.number,
};

export default function Reminder() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    options,
    feeTypesList,
    feeTerms,
    feeReminderList,
    feeReminderSummary,
    feeReminderLoading,
    feeReminderSending,
    feeReminderHistory,
    feeReminderHistoryLoading,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const sessionOptions = useMemo(() => options?.sessions || [], [options]);
  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);

  const feeTypeOptions = useMemo(
    () =>
      (feeTypesList || [])
        .filter((t) => t.status !== "Inactive")
        .map((t) => ({ value: t.name, label: t.name })),
    [feeTypesList]
  );

  const feeTermOptions = useMemo(
    () =>
      (feeTerms || [])
        .filter((t) => t.status !== "Inactive")
        .map((t) => ({ value: String(t.name || "").trim().toUpperCase(), label: t.name })),
    [feeTerms]
  );

  // Filters
  const [session, setSession] = useState("");
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);
  const [selectedFeeTypes, setSelectedFeeTypes] = useState([]);
  const [selectedTerms, setSelectedTerms] = useState([]);
  const [balanceMin, setBalanceMin] = useState("");
  const [balanceMax, setBalanceMax] = useState("");
  const [studyStatus, setStudyStatus] = useState("CURRENTLY STUDYING");

  // Search & table state
  const [hasSearched, setHasSearched] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortState, setSortState] = useState({ key: "rollNo", dir: "asc" });

  // Modals
  const [sendOpen, setSendOpen] = useState(false);
  const [channel, setChannel] = useState("SMS");
  const [reminderTitle, setReminderTitle] = useState(MESSAGE_TEMPLATES[0].title);
  const [reminderDueDate, setReminderDueDate] = useState("");
  const [reminderMessage, setReminderMessage] = useState(MESSAGE_TEMPLATES[0].text);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [studentDetail, setStudentDetail] = useState(null);

  useEffect(() => {
    if (!options) dispatch(fetchStudentFeeOptions());
    dispatch(fetchFeeTypesList());
  }, [dispatch, options]);

  useEffect(() => {
    if (!session && sessionOptions.length > 0) {
      const current = sessionOptions.find((s) => s.isCurrent) || sessionOptions[0];
      setSession(current.value || current.label || "");
    }
  }, [session, sessionOptions]);

  useEffect(() => {
    if (session) {
      dispatch(fetchFeeTermsBySession(session));
      dispatch(fetchFeeReminderHistoryThunk(session));
    }
  }, [dispatch, session]);

  const runSearch = (overrides = {}) => {
    setHasSearched(true);
    setSelectedIds([]);
    dispatch(
      searchFeeReminderStudentsThunk({
        session,
        classIds: (overrides.classes ?? selectedClasses).map((c) => c.value).join(","),
        sections: (overrides.sections ?? selectedSections).map((s) => s.value).join(","),
        feeTypes: (overrides.feeTypes ?? selectedFeeTypes).map((f) => f.value).join(","),
        terms: (overrides.terms ?? selectedTerms).map((t) => t.value).join(","),
        balanceMin: overrides.balanceMin !== undefined ? overrides.balanceMin : balanceMin,
        balanceMax: overrides.balanceMax !== undefined ? overrides.balanceMax : balanceMax,
        studyStatus: overrides.studyStatus !== undefined ? overrides.studyStatus : studyStatus,
      })
    );
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    runSearch();
  };

  const handleResetFilters = () => {
    setSelectedClasses([]);
    setSelectedSections([]);
    setSelectedFeeTypes([]);
    setSelectedTerms([]);
    setBalanceMin("");
    setBalanceMax("");
    setStudyStatus("CURRENTLY STUDYING");
    setQuickSearch("");
    setSelectedIds([]);
  };

  const applyPreset = (minVal, maxVal) => {
    setBalanceMin(minVal);
    setBalanceMax(maxVal);
    runSearch({ balanceMin: minVal, balanceMax: maxVal });
  };

  const toggleSort = (key) => {
    setSortState((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  };

  const filteredAndSortedRows = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    const arr = (feeReminderList || []).filter((r) => {
      if (!q) return true;
      return [r.name, r.username, r.admissionNo, r.rollNo, r.contactNo, r.fatherName, r.className, r.section]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
    const { key, dir } = sortState;
    const numericKeys = new Set(["rollNo", "totalFee", "adjustmentFee", "effectiveTotal", "totalPaid", "balance"]);
    arr.sort((a, b) => {
      const av = a?.[key] ?? "";
      const bv = b?.[key] ?? "";
      if (numericKeys.has(key)) {
        const na = Number(av);
        const nb = Number(bv);
        if (Number.isFinite(na) && Number.isFinite(nb)) return dir === "asc" ? na - nb : nb - na;
      }
      return dir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [feeReminderList, quickSearch, sortState]);

  const visibleTotals = useMemo(
    () =>
      filteredAndSortedRows.reduce(
        (acc, r) => {
          acc.totalFee += Number(r.totalFee) || 0;
          acc.adjustmentFee += Number(r.adjustmentFee) || 0;
          acc.effectiveTotal += Number(r.effectiveTotal) || 0;
          acc.totalPaid += Number(r.totalPaid) || 0;
          acc.balance += Number(r.balance) || 0;
          return acc;
        },
        { totalFee: 0, adjustmentFee: 0, effectiveTotal: 0, totalPaid: 0, balance: 0 }
      ),
    [filteredAndSortedRows]
  );

  const selectedStudents = useMemo(
    () => filteredAndSortedRows.filter((r) => selectedIds.includes(r._id)),
    [filteredAndSortedRows, selectedIds]
  );

  const selectedTotalBalance = useMemo(
    () => selectedStudents.reduce((s, r) => s + (Number(r.balance) || 0), 0),
    [selectedStudents]
  );

  const allVisibleChecked =
    filteredAndSortedRows.length > 0 && selectedIds.length === filteredAndSortedRows.length;

  const toggleSelectAllRows = () => {
    if (allVisibleChecked) setSelectedIds([]);
    else setSelectedIds(filteredAndSortedRows.map((r) => r._id));
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectWithDues = () => {
    setSelectedIds(filteredAndSortedRows.filter((r) => (Number(r.balance) || 0) > 0).map((r) => r._id));
  };

  const handleQuickSingleReminder = (row) => {
    setSelectedIds([row._id]);
    setSendOpen(true);
  };

  const handleSendSubmit = async () => {
    if (!selectedStudents.length || !reminderMessage.trim()) return;
    const res = await dispatch(
      sendFeeRemindersThunk({
        session,
        channel,
        title: reminderTitle.trim() || "Fee Payment Reminder",
        message: reminderMessage.trim(),
        dueDate: reminderDueDate,
        students: selectedStudents,
      })
    );
    if (!res.error) {
      setSendOpen(false);
      setSelectedIds([]);
    }
  };

  const handleExportExcel = () => {
    if (!filteredAndSortedRows.length) return;
    const data = filteredAndSortedRows.map((r, i) => ({
      "S.No": i + 1,
      Username: r.username,
      Name: r.name,
      Class: r.className,
      Section: r.section,
      "Roll No": r.rollNo,
      "Adm No": r.admissionNo,
      Contact: r.contactNo,
      "Father Name": r.fatherName,
      "Total Fee": r.totalFee,
      "Adjustment Fee": r.adjustmentFee,
      "Effective Total": r.effectiveTotal,
      "Total Paid": r.totalPaid,
      Balance: r.balance,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fee Reminder");
    XLSX.writeFile(wb, `Fee_Reminder_${session || "Session"}.xlsx`);
  };

  const previewSample = useMemo(() => {
    const st = selectedStudents[0];
    if (!st) return reminderMessage;
    return reminderMessage
      .replace(/\{StudentName\}/gi, st.name || "Student")
      .replace(/\{Class\}/gi, `${st.className || ""} ${st.section || ""}`.trim())
      .replace(/\{Balance\}/gi, numFmt(st.balance));
  }, [reminderMessage, selectedStudents]);

  const paidPercent = useMemo(() => {
    const eff = Number(feeReminderSummary?.totalEffective) || 0;
    if (eff <= 0) return 0;
    return Math.round(((Number(feeReminderSummary?.totalPaid) || 0) / eff) * 100);
  }, [feeReminderSummary]);

  const duePercent = useMemo(() => {
    const eff = Number(feeReminderSummary?.totalEffective) || 0;
    if (eff <= 0) return 0;
    return Math.round(((Number(feeReminderSummary?.totalBalance) || 0) / eff) * 100);
  }, [feeReminderSummary]);

  const sortIcon = (k) => (
    <UnfoldMore
      sx={{
        fontSize: 12,
        verticalAlign: "middle",
        ml: 0.2,
        color: sortState.key === k ? "#ea580c" : "#94a3b8",
      }}
    />
  );

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        background:
          "radial-gradient(circle at 6% 4%, rgba(99,102,241,0.10), transparent 34%), radial-gradient(circle at 94% 6%, rgba(236,72,153,0.10), transparent 34%), radial-gradient(circle at 50% 96%, rgba(16,185,129,0.09), transparent 40%), #f5f7fc",
      }}
    >
      {/* ═══ 1. VIBRANT MULTI-COLORFUL HERO HEADER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: "10px",
          overflow: "hidden",
          border: "1px solid rgba(99,102,241,0.18)",
          background: "linear-gradient(120deg, #4f46e5 0%, #7c3aed 38%, #db2777 74%, #f97316 100%)",
          color: "#fff",
          boxShadow: "0 8px 24px rgba(79,70,229,0.20)",
        }}
      >
        <Box sx={{ px: 2, py: 1.35 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.2}
          >
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: "9px",
                  bgcolor: "rgba(255,255,255,0.20)",
                  backdropFilter: "blur(6px)",
                  border: "1px solid rgba(255,255,255,0.32)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NotificationsActive sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "14px", fontWeight: 800, letterSpacing: "0.03em" }}>
                    FEE REMINDER CENTER
                  </Typography>
                  <Chip
                    size="small"
                    label={session || "Session"}
                    sx={{
                      height: 19,
                      fontSize: "9.8px",
                      fontWeight: 800,
                      bgcolor: "rgba(255,255,255,0.22)",
                      color: "#fff",
                      border: "1px solid rgba(255,255,255,0.3)",
                    }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10.6px", color: "rgba(255,255,255,0.86)", mt: 0.15 }}>
                  Filter students by class, section, fee type, term &amp; balance range — send bulk fee reminders via SMS, WhatsApp, Email or In-App.
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
              <TextField
                select
                size="small"
                value={session}
                onChange={(e) => setSession(e.target.value)}
                SelectProps={{ displayEmpty: true, IconComponent: KeyboardArrowDown }}
                sx={{
                  minWidth: 130,
                  "& .MuiOutlinedInput-root": {
                    height: 30,
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 700,
                    bgcolor: "rgba(255,255,255,0.95)",
                    "& .MuiSelect-select": { py: "4px", px: "10px", fontSize: "11px", color: "#1e1b4b" },
                  },
                }}
              >
                {sessionOptions.map((s) => (
                  <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px" }}>
                    {s.label} {s.isCurrent ? "★" : ""}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                size="small"
                variant="contained"
                startIcon={<History sx={{ fontSize: 14 }} />}
                onClick={() => setHistoryOpen(true)}
                sx={{
                  height: 30,
                  px: 1.2,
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
                Sent History ({feeReminderHistory.length})
              </Button>

              <Button
                size="small"
                variant="contained"
                disabled={filteredAndSortedRows.length === 0}
                startIcon={<Download sx={{ fontSize: 14 }} />}
                onClick={handleExportExcel}
                sx={{
                  height: 30,
                  px: 1.2,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "6px",
                  bgcolor: "#10b981",
                  boxShadow: "0 2px 8px rgba(16,185,129,0.35)",
                  "&:hover": { bgcolor: "#059669" },
                  "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.18)", color: "rgba(255,255,255,0.55)" },
                }}
              >
                Export Excel
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Card>

      {/* ═══ 2. FIVE MULTI-COLORFUL KPI SUMMARY CARDS ═══ */}
      <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Students Found"
            value={hasSearched ? feeReminderSummary.totalStudents || 0 : 0}
            sub={hasSearched ? `${feeReminderSummary.studentsWithDue || 0} with pending dues` : "Run search to load"}
            icon={<Groups sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #4f46e5, #3b82f6)"
            bgTint="#eef2ff"
            borderColor="#c7d2fe"
            textColor="#312e81"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Total Fee"
            value={hasSearched ? inr(feeReminderSummary.totalFee) : "₹0"}
            sub={hasSearched ? `Effective: ${inr(feeReminderSummary.totalEffective)}` : "Gross assigned fee"}
            icon={<AccountBalanceWallet sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #7c3aed, #a855f7)"
            bgTint="#f5f3ff"
            borderColor="#ddd6fe"
            textColor="#5b21b6"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Adjustment Fee"
            value={hasSearched ? inr(feeReminderSummary.totalAdjustment) : "₹0"}
            sub="Rebates, discounts & fines"
            icon={<Tune sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #0d9488, #06b6d4)"
            bgTint="#ecfeff"
            borderColor="#a5f3fc"
            textColor="#0f766e"
          />
        </Grid>
        <Grid item xs={6} sm={6} md={2.4}>
          <KpiCard
            title="Total Paid"
            value={hasSearched ? inr(feeReminderSummary.totalPaid) : "₹0"}
            sub={`${paidPercent}% collected`}
            icon={<CheckCircle sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #059669, #10b981)"
            bgTint="#ecfdf5"
            borderColor="#a7f3d0"
            textColor="#065f46"
            progress={hasSearched ? paidPercent : 0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <KpiCard
            title="Pending Balance"
            value={hasSearched ? inr(feeReminderSummary.totalBalance) : "₹0"}
            sub={`${duePercent}% remaining due`}
            icon={<WarningAmber sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #e11d48, #f97316)"
            bgTint="#fff1f2"
            borderColor="#fecdd3"
            textColor="#9f1239"
            progress={hasSearched ? duePercent : 0}
          />
        </Grid>
      </Grid>

      {/* ═══ 3. COLORFUL FILTER PANEL CARD ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
        }}
      >
        <Box
          sx={{
            px: 1.8,
            py: 0.85,
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #fff7ed 0%, #fdf2f8 50%, #eef2ff 100%)",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center">
            <FilterAlt sx={{ fontSize: 16, color: "#ea580c" }} />
            <Typography sx={{ fontSize: "11.5px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.03em" }}>
              FEE REMINDER FILTERS
            </Typography>
          </Stack>

          {/* 1-Click Smart Preset Pills */}
          <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography sx={{ fontSize: "10px", fontWeight: 700, color: "#64748b" }}>Quick Presets:</Typography>
            <Chip
              size="small"
              label="Any Pending (> ₹0)"
              onClick={() => applyPreset("1", "")}
              sx={{
                height: 21,
                fontSize: "10px",
                fontWeight: 700,
                cursor: "pointer",
                bgcolor: balanceMin === "1" && !balanceMax ? "#f97316" : "#fff7ed",
                color: balanceMin === "1" && !balanceMax ? "#fff" : "#c2410c",
                border: "1px solid #fdba74",
              }}
            />
            <Chip
              size="small"
              label="High Dues (≥ ₹5,000)"
              onClick={() => applyPreset("5000", "")}
              sx={{
                height: 21,
                fontSize: "10px",
                fontWeight: 700,
                cursor: "pointer",
                bgcolor: balanceMin === "5000" && !balanceMax ? "#e11d48" : "#fff1f2",
                color: balanceMin === "5000" && !balanceMax ? "#fff" : "#be123c",
                border: "1px solid #fda4af",
              }}
            />
            <Chip
              size="small"
              label="Cleared (₹0)"
              onClick={() => applyPreset("0", "0")}
              sx={{
                height: 21,
                fontSize: "10px",
                fontWeight: 700,
                cursor: "pointer",
                bgcolor: balanceMin === "0" && balanceMax === "0" ? "#059669" : "#ecfdf5",
                color: balanceMin === "0" && balanceMax === "0" ? "#fff" : "#047857",
                border: "1px solid #6ee7b7",
              }}
            />
            <Button
              size="small"
              startIcon={<RestartAlt sx={{ fontSize: 13 }} />}
              onClick={handleResetFilters}
              sx={{
                minHeight: 22,
                py: 0.1,
                px: 0.8,
                fontSize: "10px",
                fontWeight: 700,
                textTransform: "none",
                color: "#64748b",
              }}
            >
              Reset
            </Button>
          </Stack>
        </Box>

        <Box component="form" onSubmit={handleSearch} sx={{ p: 1.6 }}>
          <Grid container spacing={1.25}>
            {/* Row 1 */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<School sx={{ fontSize: 13 }} />} text="Class" color="#ea580c" />
              <MultiSelectWithAll
                options={classOptions}
                value={selectedClasses}
                onChange={setSelectedClasses}
                placeholder="Select Class(es)"
                tagBg="#ffedd5"
                tagColor="#c2410c"
                focusColor="#f97316"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<Groups sx={{ fontSize: 13 }} />} text="Section" color="#7c3aed" />
              <MultiSelectWithAll
                options={sectionOptions}
                value={selectedSections}
                onChange={setSelectedSections}
                placeholder="Select Section(s)"
                tagBg="#f3e8ff"
                tagColor="#7e22ce"
                focusColor="#8b5cf6"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<CurrencyRupee sx={{ fontSize: 13 }} />} text="Balance >=" color="#059669" />
              <TextField
                fullWidth
                size="small"
                type="number"
                placeholder="Min Balance (e.g. 1000)"
                value={balanceMin}
                onChange={(e) => setBalanceMin(e.target.value)}
                sx={compactInputSx("#10b981")}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<CurrencyRupee sx={{ fontSize: 13 }} />} text="Balance <=" color="#e11d48" />
              <TextField
                fullWidth
                size="small"
                type="number"
                placeholder="Max Balance (e.g. 25000)"
                value={balanceMax}
                onChange={(e) => setBalanceMax(e.target.value)}
                sx={compactInputSx("#e11d48")}
              />
            </Grid>

            {/* Row 2 */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<Category sx={{ fontSize: 13 }} />} text="Fee Type" color="#0284c7" />
              <MultiSelectWithAll
                options={feeTypeOptions}
                value={selectedFeeTypes}
                onChange={setSelectedFeeTypes}
                placeholder="Select Fee Type(s)"
                tagBg="#e0f2fe"
                tagColor="#0369a1"
                focusColor="#0284c7"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<CalendarMonth sx={{ fontSize: 13 }} />} text="Select Term" color="#0d9488" />
              <MultiSelectWithAll
                options={feeTermOptions}
                value={selectedTerms}
                onChange={setSelectedTerms}
                placeholder="Select Term(s)"
                tagBg="#ccfbf1"
                tagColor="#0f766e"
                focusColor="#0d9488"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<CheckCircle sx={{ fontSize: 13 }} />} text="Student Status" color="#4f46e5" />
              <TextField
                select
                fullWidth
                size="small"
                value={studyStatus}
                onChange={(e) => setStudyStatus(e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>All Status</span>,
                }}
                InputProps={{
                  endAdornment: studyStatus ? (
                    <InputAdornment position="end" sx={{ mr: 1.5 }}>
                      <IconButton
                        size="small"
                        edge="end"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={() => setStudyStatus("")}
                        sx={{ p: 0.2 }}
                      >
                        <Clear sx={{ fontSize: 12 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={compactInputSx("#4f46e5")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>ALL STUDENTS</MenuItem>
                {STUDY_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: "11px" }}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <Button
                type="submit"
                fullWidth
                size="small"
                variant="contained"
                disabled={feeReminderLoading}
                startIcon={feeReminderLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                sx={{
                  height: 34,
                  fontSize: "11.5px",
                  fontWeight: 800,
                  textTransform: "none",
                  borderRadius: "6px",
                  background: "linear-gradient(135deg, #f97316 0%, #ec4899 55%, #7c3aed 100%)",
                  boxShadow: "0 4px 12px rgba(236,72,153,0.30)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #ea580c 0%, #db2777 55%, #6d28d9 100%)",
                    boxShadow: "0 6px 16px rgba(236,72,153,0.40)",
                  },
                }}
              >
                Search Students
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Card>

      {/* ═══ 4. RESULTS & BULK ACTION TABLE CARD ═══ */}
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
        {/* Smart Action Bar */}
        <Box
          sx={{
            px: 1.6,
            py: 1,
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #e2e8f0",
            bgcolor: selectedIds.length > 0 ? "#fdf4ff" : "#fafbff",
            transition: "background-color 0.2s ease",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              disabled={selectedIds.length === 0}
              startIcon={<Send sx={{ fontSize: 13 }} />}
              onClick={() => setSendOpen(true)}
              sx={{
                height: 30,
                px: 1.5,
                fontSize: "10.8px",
                fontWeight: 800,
                textTransform: "none",
                borderRadius: "6px",
                background:
                  selectedIds.length > 0
                    ? "linear-gradient(135deg, #7c3aed 0%, #db2777 60%, #f97316 100%)"
                    : undefined,
                boxShadow: selectedIds.length > 0 ? "0 4px 12px rgba(124,58,237,0.32)" : "none",
              }}
            >
              {selectedIds.length > 0 ? `Send Fee Reminder (${selectedIds.length})` : "Send Fee Reminder"}
            </Button>

            {filteredAndSortedRows.length > 0 && (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={handleSelectWithDues}
                  sx={{
                    height: 27,
                    px: 1,
                    fontSize: "10.2px",
                    fontWeight: 700,
                    textTransform: "none",
                    borderRadius: "5px",
                    color: "#b45309",
                    borderColor: "#fcd34d",
                    bgcolor: "#fffbeb",
                    "&:hover": { bgcolor: "#fef3c7", borderColor: "#f59e0b" },
                  }}
                >
                  Select With Dues ({filteredAndSortedRows.filter((r) => r.balance > 0).length})
                </Button>

                {selectedIds.length > 0 && (
                  <>
                    <Chip
                      size="small"
                      label={`Selected Balance: ${inr(selectedTotalBalance)}`}
                      sx={{
                        height: 22,
                        fontSize: "10.2px",
                        fontWeight: 800,
                        bgcolor: "#fce7f3",
                        color: "#be185d",
                        border: "1px solid #f9a8d4",
                      }}
                    />
                    <Button
                      size="small"
                      onClick={() => setSelectedIds([])}
                      sx={{ height: 26, fontSize: "10.2px", fontWeight: 700, textTransform: "none", color: "#64748b" }}
                    >
                      Clear
                    </Button>
                  </>
                )}
              </>
            )}
          </Stack>

          {/* Inline quick table search */}
          <TextField
            size="small"
            placeholder="Quick filter table (name, adm, phone...)"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ fontSize: 13, color: "#6366f1" }} />
                </InputAdornment>
              ),
              endAdornment: quickSearch ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setQuickSearch("")} sx={{ p: 0.2 }}>
                    <Clear sx={{ fontSize: 12 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
            sx={{
              width: { xs: "100%", sm: 230 },
              "& .MuiOutlinedInput-root": {
                height: 29,
                borderRadius: "6px",
                fontSize: "10.8px",
                bgcolor: "#fff",
                "& input": { py: "3px", fontSize: "10.8px" },
              },
            }}
          />
        </Box>

        {/* 15-Column + Quick Notify Production Table */}
        <TableContainer sx={{ maxHeight: 510 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10.3px",
                    fontWeight: 800,
                    background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
                    color: "#1e293b",
                    py: 0.85,
                    px: 0.9,
                    whiteSpace: "nowrap",
                    borderBottom: "2px solid #c7d2fe",
                  },
                }}
              >
                <TableCell padding="checkbox" sx={{ px: 0.5 }}>
                  <Checkbox
                    size="small"
                    checked={allVisibleChecked}
                    indeterminate={selectedIds.length > 0 && !allVisibleChecked}
                    onChange={toggleSelectAllRows}
                    disabled={filteredAndSortedRows.length === 0}
                    sx={{ color: "#6366f1", "&.Mui-checked": { color: "#6366f1" } }}
                  />
                </TableCell>
                <TableCell>S.no</TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("username")}>
                  Username {sortIcon("username")}
                </TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("name")}>
                  Name {sortIcon("name")}
                </TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("className")}>
                  Class {sortIcon("className")}
                </TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("section")}>
                  Section {sortIcon("section")}
                </TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("rollNo")}>
                  Roll No {sortIcon("rollNo")}
                </TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("admissionNo")}>
                  Adm No {sortIcon("admissionNo")}
                </TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("contactNo")}>
                  Contact {sortIcon("contactNo")}
                </TableCell>
                <TableCell>Father Name</TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#4338ca !important" }} onClick={() => toggleSort("totalFee")}>
                  Total Fee {sortIcon("totalFee")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#0f766e !important" }} onClick={() => toggleSort("adjustmentFee")}>
                  Adjustment Fee {sortIcon("adjustmentFee")}
                </TableCell>
                <TableCell align="right">Effective Total</TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#047857 !important" }} onClick={() => toggleSort("totalPaid")}>
                  Total Paid {sortIcon("totalPaid")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#be123c !important" }} onClick={() => toggleSort("balance")}>
                  Balance {sortIcon("balance")}
                </TableCell>
                <TableCell align="center">Notify</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {feeReminderLoading ? (
                <TableRow>
                  <TableCell colSpan={16} align="center" sx={{ py: 5.5 }}>
                    <CircularProgress size={24} sx={{ color: "#7c3aed" }} />
                    <Typography sx={{ fontSize: "10.8px", color: "#64748b", mt: 0.8 }}>
                      Calculating live fee balances...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !hasSearched || filteredAndSortedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={16} align="center" sx={{ py: 6 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        mx: "auto",
                        mb: 1,
                        borderRadius: "12px",
                        background: "linear-gradient(135deg, #eef2ff, #fdf2f8)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Inbox sx={{ fontSize: 26, color: "#818cf8" }} />
                    </Box>
                    <Typography sx={{ fontSize: "11.5px", color: "#475569", fontWeight: 700 }}>
                      {hasSearched ? "No matching students found" : "No Data"}
                    </Typography>
                    <Typography sx={{ fontSize: "10.3px", color: "#94a3b8", mt: 0.2 }}>
                      {hasSearched
                        ? "Try adjusting your class, section, term, or balance filters."
                        : "Select filters above and click Search Students to view fee dues."}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSortedRows.map((row, idx) => {
                  const globalIdx = idx + 1;
                  const checked = selectedIds.includes(row._id);
                  const avBg = AVATAR_GRADIENTS[globalIdx % AVATAR_GRADIENTS.length];
                  return (
                    <TableRow
                      key={row._id}
                      hover
                      sx={{
                        bgcolor: checked ? "#f5f3ff" : idx % 2 === 1 ? "#fafbff" : "#fff",
                        "&:hover": { bgcolor: checked ? "#ede9fe" : "#f1f5ff" },
                        "& td": {
                          fontSize: "10.6px",
                          py: 0.62,
                          px: 0.9,
                          whiteSpace: "nowrap",
                          borderBottom: "1px solid #f1f5f9",
                        },
                      }}
                    >
                      <TableCell padding="checkbox" sx={{ px: 0.5 }}>
                        <Checkbox
                          size="small"
                          checked={checked}
                          onChange={() => toggleSelectRow(row._id)}
                          sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#7c3aed" } }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{globalIdx}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.username}
                          sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: "4px" }}
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.7} alignItems="center">
                          <Avatar sx={{ width: 21, height: 21, fontSize: "9px", fontWeight: 800, background: avBg }}>
                            {initialsOf(row.name)}
                          </Avatar>
                          <Typography
                            component="span"
                            onClick={() => setStudentDetail(row)}
                            sx={{
                              fontSize: "10.7px",
                              fontWeight: 700,
                              color: "#2563eb",
                              cursor: "pointer",
                              "&:hover": { textDecoration: "underline", color: "#1d4ed8" },
                            }}
                          >
                            {row.name}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.className || "-"}
                          sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }}
                        />
                      </TableCell>
                      <TableCell>
                        {row.section ? (
                          <Chip
                            size="small"
                            label={row.section}
                            sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1" }}
                          />
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ color: "#0f766e", fontWeight: 700 }}>{row.admissionNo || "-"}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.4} alignItems="center" sx={{ color: "#475569" }}>
                          <Phone sx={{ fontSize: 11, color: "#94a3b8" }} />
                          <span>{row.contactNo || "-"}</span>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ color: "#475569" }}>{row.fatherName || "-"}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: "#312e81" }}>
                        {numFmt(row.totalFee)}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          fontWeight: 700,
                          color: row.adjustmentFee < 0 ? "#0d9488" : row.adjustmentFee > 0 ? "#dc2626" : "#94a3b8",
                        }}
                      >
                        {row.adjustmentFee === 0 ? "0" : numFmt(row.adjustmentFee)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: "#1e293b" }}>
                        {numFmt(row.effectiveTotal)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: "#059669" }}>
                        {numFmt(row.totalPaid)}
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          label={numFmt(row.balance)}
                          sx={{
                            height: 20,
                            fontSize: "10.2px",
                            fontWeight: 800,
                            bgcolor: row.balance > 0 ? "#ffe4e6" : "#dcfce7",
                            color: row.balance > 0 ? "#be123c" : "#15803d",
                            border: `1px solid ${row.balance > 0 ? "#fda4af" : "#86efac"}`,
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title={`Send quick reminder to ${row.name}`}>
                          <IconButton
                            size="small"
                            onClick={() => handleQuickSingleReminder(row)}
                            sx={{
                              width: 24,
                              height: 24,
                              bgcolor: "#f5f3ff",
                              color: "#7c3aed",
                              border: "1px solid #ddd6fe",
                              "&:hover": { bgcolor: "#7c3aed", color: "#fff" },
                            }}
                          >
                            <Send sx={{ fontSize: 12 }} />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>

            {/* Sticky Totals Footer when rows exist */}
            {hasSearched && filteredAndSortedRows.length > 0 && (
              <TableFooter>
                <TableRow
                  sx={{
                    "& td": {
                      position: "sticky",
                      bottom: 0,
                      zIndex: 2,
                      fontSize: "10.6px",
                      fontWeight: 800,
                      bgcolor: "#eef2ff",
                      color: "#1e1b4b",
                      borderTop: "2px solid #818cf8",
                      py: 0.75,
                      px: 0.9,
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell colSpan={10}>
                    GRAND TOTAL ({filteredAndSortedRows.length} student{filteredAndSortedRows.length === 1 ? "" : "s"})
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#312e81 !important" }}>{inr(visibleTotals.totalFee)}</TableCell>
                  <TableCell align="right" sx={{ color: "#0f766e !important" }}>{inr(visibleTotals.adjustmentFee)}</TableCell>
                  <TableCell align="right">{inr(visibleTotals.effectiveTotal)}</TableCell>
                  <TableCell align="right" sx={{ color: "#047857 !important" }}>{inr(visibleTotals.totalPaid)}</TableCell>
                  <TableCell align="right" sx={{ color: "#be123c !important" }}>{inr(visibleTotals.balance)}</TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </TableContainer>
      </Card>

      {/* ═══ SEND FEE REMINDER DIALOG ═══ */}
      <Dialog open={sendOpen} onClose={() => setSendOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #4f46e5, #ec4899, #f97316)" }} />
        <DialogTitle sx={{ py: 1.2, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={0.9} alignItems="center">
            <Box sx={{ width: 28, height: 28, borderRadius: "6px", background: "linear-gradient(135deg, #7c3aed, #ec4899)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Send sx={{ fontSize: 14 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a" }}>
                Send Fee Reminder ({selectedStudents.length} Student{selectedStudents.length === 1 ? "" : "s"})
              </Typography>
              <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                Total Due Being Notified: {inr(selectedTotalBalance)}
              </Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={() => setSendOpen(false)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2 }}>
          <Stack spacing={1.4} sx={{ mt: 0.2 }}>
            {/* Quick Message Templates */}
            <Box>
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 0.6 }}>
                <AutoAwesome sx={{ fontSize: 13, color: "#7c3aed" }} />
                <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#334155" }}>Quick Templates</Typography>
              </Stack>
              <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap>
                {MESSAGE_TEMPLATES.map((tpl) => (
                  <Chip
                    key={tpl.label}
                    size="small"
                    label={tpl.label}
                    onClick={() => {
                      setReminderTitle(tpl.title);
                      setReminderMessage(tpl.text);
                    }}
                    sx={{
                      height: 23,
                      fontSize: "10.2px",
                      fontWeight: 700,
                      cursor: "pointer",
                      bgcolor: tpl.bg,
                      color: tpl.color,
                      border: `1px solid ${tpl.color}55`,
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Channel Picker */}
            <Box>
              <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#334155", mb: 0.6 }}>Delivery Channel</Typography>
              <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap>
                {CHANNELS.map((c) => {
                  const active = channel === c.key;
                  return (
                    <Chip
                      key={c.key}
                      size="small"
                      label={c.key}
                      onClick={() => setChannel(c.key)}
                      sx={{
                        height: 24,
                        fontSize: "10.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                        bgcolor: active ? c.color : c.bg,
                        color: active ? "#fff" : c.color,
                        border: `1px solid ${active ? c.color : c.border}`,
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>

            <Grid container spacing={1.2}>
              <Grid item xs={12} sm={7}>
                <TextField fullWidth size="small" label="Reminder Title" value={reminderTitle} onChange={(e) => setReminderTitle(e.target.value)} sx={compactInputSx("#7c3aed")} />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField fullWidth size="small" type="date" label="Pay By Due Date" InputLabelProps={{ shrink: true }} value={reminderDueDate} onChange={(e) => setReminderDueDate(e.target.value)} sx={compactInputSx("#7c3aed")} />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              size="small"
              multiline
              rows={3}
              label="Message Content"
              helperText="Dynamic variables: {StudentName}, {Class}, {Balance}"
              value={reminderMessage}
              onChange={(e) => setReminderMessage(e.target.value)}
              sx={compactInputSx("#7c3aed")}
            />

            <Box
              sx={{
                p: 1.25,
                borderRadius: "6px",
                background: "linear-gradient(135deg, #f5f3ff 0%, #fdf2f8 100%)",
                border: "1px dashed #c084fc",
              }}
            >
              <Typography sx={{ fontSize: "9.8px", fontWeight: 800, color: "#7e22ce", mb: 0.4 }}>
                LIVE PREVIEW FOR {selectedStudents[0]?.name?.toUpperCase() || "SAMPLE STUDENT"}:
              </Typography>
              <Typography sx={{ fontSize: "11px", color: "#1e293b", lineHeight: 1.45 }}>{previewSample}</Typography>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setSendOpen(false)} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            disabled={feeReminderSending || !reminderMessage.trim()}
            startIcon={feeReminderSending ? <CircularProgress size={12} color="inherit" /> : <Send sx={{ fontSize: 13 }} />}
            onClick={handleSendSubmit}
            sx={{
              fontSize: "11px",
              fontWeight: 700,
              textTransform: "none",
              borderRadius: "6px",
              background: "linear-gradient(135deg, #7c3aed, #ec4899, #f97316)",
            }}
          >
            {feeReminderSending ? "Sending..." : `Send via ${channel}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ═══ STUDENT BREAKDOWN MODAL ═══ */}
      <Dialog open={Boolean(studentDetail)} onClose={() => setStudentDetail(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899)" }} />
        <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar sx={{ width: 30, height: 30, fontSize: "11px", fontWeight: 800, background: AVATAR_GRADIENTS[0] }}>
              {initialsOf(studentDetail?.name)}
            </Avatar>
            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a" }}>
                {studentDetail?.name} ({studentDetail?.username})
              </Typography>
              <Typography sx={{ fontSize: "10.2px", color: "#64748b" }}>
                {studentDetail?.className} {studentDetail?.section} · Adm: {studentDetail?.admissionNo || "-"} · Father: {studentDetail?.fatherName || "-"}
              </Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={() => setStudentDetail(null)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          {studentDetail && (
            <Stack spacing={1.2}>
              <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={`Total: ${inr(studentDetail.totalFee)}`} sx={{ fontSize: "10.3px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
                <Chip size="small" label={`Adjustment: ${inr(studentDetail.adjustmentFee)}`} sx={{ fontSize: "10.3px", fontWeight: 700, bgcolor: "#ecfeff", color: "#0f766e" }} />
                <Chip size="small" label={`Paid: ${inr(studentDetail.totalPaid)}`} sx={{ fontSize: "10.3px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                <Chip size="small" label={`Balance: ${inr(studentDetail.balance)}`} sx={{ fontSize: "10.3px", fontWeight: 800, bgcolor: "#ffe4e6", color: "#be123c" }} />
              </Stack>
              <TableContainer sx={{ maxHeight: 260, border: "1px solid #e2e8f0", borderRadius: "6px" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ "& th": { fontSize: "10.3px", fontWeight: 700, bgcolor: "#f8fafc" } }}>
                      <TableCell>Term</TableCell>
                      <TableCell>Group</TableCell>
                      <TableCell align="right">Fee</TableCell>
                      <TableCell align="right">Adj</TableCell>
                      <TableCell align="right">Paid</TableCell>
                      <TableCell align="right">Balance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(studentDetail.termBreakdown || []).length === 0 ? (
                      <TableRow><TableCell colSpan={6} align="center" sx={{ py: 2, fontSize: "10.8px", color: "#94a3b8" }}>No fee terms assigned</TableCell></TableRow>
                    ) : (
                      studentDetail.termBreakdown.map((t, i) => (
                        <TableRow key={i} sx={{ "& td": { fontSize: "10.5px", py: 0.5 } }}>
                          <TableCell sx={{ fontWeight: 700 }}>{t.term}</TableCell>
                          <TableCell>{t.groupName}</TableCell>
                          <TableCell align="right">{numFmt(t.totalFee)}</TableCell>
                          <TableCell align="right">{numFmt(t.adjustmentFee)}</TableCell>
                          <TableCell align="right" sx={{ color: "#059669" }}>{numFmt(t.totalPaid)}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: t.balance > 0 ? "#dc2626" : "#059669" }}>{numFmt(t.balance)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setStudentDetail(null)} sx={{ fontSize: "11px", textTransform: "none" }}>Close</Button>
          <Button
            size="small"
            variant="contained"
            endIcon={<OpenInNew sx={{ fontSize: 13 }} />}
            onClick={() => {
              const id = studentDetail?._id;
              setStudentDetail(null);
              if (id) navigate(`/school/fee-collection/${id}`);
            }}
            sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}
          >
            Open Fee Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* ═══ SENT REMINDER HISTORY DIALOG ═══ */}
      <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #7c3aed, #ec4899, #f97316)" }} />
        <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={0.8} alignItems="center">
            <History sx={{ fontSize: 17, color: "#7c3aed" }} />
            <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>Sent Fee Reminder History</Typography>
          </Stack>
          <IconButton size="small" onClick={() => setHistoryOpen(false)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          {feeReminderHistoryLoading ? (
            <Box sx={{ py: 4, textAlign: "center" }}><CircularProgress size={22} /></Box>
          ) : feeReminderHistory.length === 0 ? (
            <Alert severity="info" sx={{ fontSize: "11px" }}>No fee reminders sent in this session yet.</Alert>
          ) : (
            <TableContainer sx={{ maxHeight: 360, border: "1px solid #e2e8f0", borderRadius: "6px" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={{ "& th": { fontSize: "10.3px", fontWeight: 700, bgcolor: "#eef2ff", color: "#1e1b4b" } }}>
                    <TableCell>Date</TableCell>
                    <TableCell>Channel</TableCell>
                    <TableCell>Class(es)</TableCell>
                    <TableCell align="right">Students</TableCell>
                    <TableCell align="right">Total Due</TableCell>
                    <TableCell>Message</TableCell>
                    <TableCell>Sent By</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {feeReminderHistory.map((h) => (
                    <TableRow key={h._id} hover sx={{ "& td": { fontSize: "10.5px", py: 0.6 } }}>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(h.sentAt || h.createdAt)}</TableCell>
                      <TableCell>
                        <Chip size="small" label={h.channel} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
                      </TableCell>
                      <TableCell>{h.className || "-"}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{h.recipientsCount || 0}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: "#be123c" }}>{inr(h.totalBalanceNotified)}</TableCell>
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Tooltip title={h.message}>
                          <Typography noWrap sx={{ fontSize: "10.5px", maxWidth: 250 }}>{h.message}</Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell>{h.sentBy || "Admin"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setHistoryOpen(false)} sx={{ fontSize: "11px", textTransform: "none" }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={3800}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          variant="filled"
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: "11.5px", borderRadius: "6px" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
