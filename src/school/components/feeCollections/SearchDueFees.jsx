import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Alert, Autocomplete, Avatar, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Collapse, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton,
  InputAdornment, LinearProgress, MenuItem, Snackbar, Stack, Table, TableBody,
  TableCell, TableContainer, TableFooter, TableHead, TableRow, TextField, Tooltip,
  Typography,
} from "@mui/material";
import {
  AccountBalanceWallet, Add, AutoAwesome, BarChart, CalendarMonth, CheckBox,
  CheckBoxOutlineBlank, CheckCircle, Clear, Close, CurrencyRupee, Download,
  ErrorOutline, ExpandLess, ExpandMore, FilterAlt, Groups, Inbox,
  KeyboardArrowDown, Layers, Payment, Phone, Print, ReceiptLong, Refresh, Remove,
  RestartAlt, Schedule, School, Search, Send, UnfoldMore, WarningAmber,
} from "@mui/icons-material";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  fetchStudentFeeOptions,
  logPrintedDemandTermwiseThunk,
  searchStudentDuesReportThunk,
  sendFeeRemindersThunk,
} from "../../../state/studentFeeSlice";
import { buildTermwiseDemandHtml } from "../../pages/student-fee/feeDemandPrint";

const DUE_TABS = [
  { key: "ALL_DUES", label: "All Dues", color: "#e11d48", bg: "#fff1f2" },
  { key: "OVERDUE", label: "Overdue", color: "#dc2626", bg: "#fef2f2" },
  { key: "PARTIAL", label: "Partial Paid", color: "#d97706", bg: "#fffbeb" },
  { key: "UNPAID", label: "Unpaid", color: "#ea580c", bg: "#fff7ed" },
  { key: "CLEARED", label: "Cleared (₹0)", color: "#059669", bg: "#ecfdf5" },
  { key: "ALL", label: "All Students", color: "#4f46e5", bg: "#eef2ff" },
];

const STUDY_STATUS_OPTIONS = [
  { value: "CURRENTLY STUDYING", label: "CURRENTLY STUDYING" },
  { value: "DROPOUT", label: "DROPOUT" },
  { value: "PASSOUT", label: "PASSOUT" },
];

const CHANNELS = [
  { key: "SMS", color: "#2563eb", bg: "#eff6ff" },
  { key: "WhatsApp", color: "#15803d", bg: "#f0fdf4" },
  { key: "Email", color: "#7c3aed", bg: "#f5f3ff" },
  { key: "In-App", color: "#ea580c", bg: "#fff7ed" },
];

const CLASS_GRADIENTS = [
  "linear-gradient(135deg, #4f46e5, #06b6d4)",
  "linear-gradient(135deg, #7c3aed, #ec4899)",
  "linear-gradient(135deg, #f97316, #ef4444)",
  "linear-gradient(135deg, #059669, #14b8a6)",
  "linear-gradient(135deg, #2563eb, #8b5cf6)",
  "linear-gradient(135deg, #d97706, #ea580c)",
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
    <Stack direction="row" spacing={0.45} alignItems="center" sx={{ mb: 0.35 }}>
      <Box sx={{ color, display: "flex", alignItems: "center" }}>{icon}</Box>
      <Typography sx={{ fontSize: "9.8px", fontWeight: 700, color: "#475569", letterSpacing: "0.02em", textTransform: "uppercase" }}>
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

function MultiSelectWithAll({ options, value, onChange, placeholder, tagBg, tagColor, focusColor }) {
  const allSelected = options.length > 0 && value.length === options.length;
  const displayOptions = options.length > 0 ? [{ value: "__ALL__", label: "Select All" }, ...options] : [];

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
              checked={isAll ? allSelected : selected}
              indeterminate={isAll && value.length > 0 && !allSelected}
              sx={{ p: 0.3, mr: 0.6, color: tagColor, "&.Mui-checked": { color: tagColor } }}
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
                  bgcolor: tagBg,
                  color: tagColor,
                  borderRadius: "4px",
                  "& .MuiChip-deleteIcon": { fontSize: 12, color: tagColor },
                }}
              />
            ))}
            {extra > 0 && (
              <Chip size="small" label={`+${extra}`} sx={{ height: 19, fontSize: "9.6px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155" }} />
            )}
          </>
        );
      }}
      renderInput={(params) => (
        <TextField {...params} placeholder={value.length === 0 ? placeholder : ""} sx={compactInputSx(focusColor)} />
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
        p: 1.2,
        height: "100%",
        boxShadow: "0 3px 12px rgba(15,23,42,0.04)",
        transition: "transform 0.18s ease, box-shadow 0.18s ease",
        "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 20px rgba(15,23,42,0.08)" },
      }}
    >
      <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: gradient }} />
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: "9.8px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: "15.5px", fontWeight: 800, color: textColor, lineHeight: 1.25, mt: 0.2 }}>
            {value}
          </Typography>
          <Typography sx={{ fontSize: "9.8px", color: "#64748b", mt: 0.15 }} noWrap>
            {sub}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 31,
            height: 31,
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
            mt: 0.75,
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

export default function SearchDueFees() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    options,
    studentDuesReport,
    studentDuesReportLoading,
    feeReminderSending,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const sessionOptions = useMemo(() => options?.sessions || [], [options]);
  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);

  // Filters
  const [session, setSession] = useState("");
  const [dueStatus, setDueStatus] = useState("ALL_DUES");
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [selectedTerms, setSelectedTerms] = useState([]);
  const [balanceMin, setBalanceMin] = useState("");
  const [balanceMax, setBalanceMax] = useState("");
  const [studyStatus, setStudyStatus] = useState("CURRENTLY STUDYING");
  const [searchText, setSearchText] = useState("");

  // UI state
  const [hasSearched, setHasSearched] = useState(false);
  const [classPanelOpen, setClassPanelOpen] = useState(true);
  const [expandedRows, setExpandedRows] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortState, setSortState] = useState({ key: "balance", dir: "desc" });

  const feeGroupOptions = useMemo(() => {
    if (studentDuesReport?.meta?.feeGroups?.length) return studentDuesReport.meta.feeGroups;
    return options?.feeGroups || [];
  }, [studentDuesReport, options]);

  const feeTermOptions = useMemo(() => {
    if (studentDuesReport?.meta?.feeTerms?.length) return studentDuesReport.meta.feeTerms;
    const allTerms = options?.terms || [];
    const filtered = session ? allTerms.filter((t) => !t.session || t.session === session) : allTerms;
    return filtered.map((t) => ({ value: t.value || t.label, label: t.label || t.value }));
  }, [studentDuesReport, options, session]);

  // Modals: Print Preview & Quick Bulk Reminder
  const [printPreview, setPrintPreview] = useState(null);
  const previewIframeRef = useRef(null);
  const [remindTarget, setRemindTarget] = useState(null);
  const [remindChannel, setRemindChannel] = useState("SMS");
  const [remindMessage, setRemindMessage] = useState(
    "Dear Parent, kindly pay the pending school fee balance of ₹{Balance} for {StudentName} ({Class}) at the earliest. Please ignore if already paid."
  );

  useEffect(() => {
    if (!options) dispatch(fetchStudentFeeOptions());
  }, [dispatch, options]);

  useEffect(() => {
    if (!session && sessionOptions.length > 0) {
      const current =
        sessionOptions.find((s) => s.isCurrentSession || s.isDefault || s.isCurrent) ||
        sessionOptions.find((s) => s.value === options?.defaultSession) ||
        sessionOptions[0];
      setSession(current.value || current.label || "");
    }
  }, [session, sessionOptions, options?.defaultSession]);

  const loadDues = useCallback(
    (overrides = {}) => {
      if (!session && !overrides.session) return;
      setHasSearched(true);
      setSelectedIds([]);
      dispatch(
        searchStudentDuesReportThunk({
          session: overrides.session ?? session,
          dueStatus: overrides.dueStatus ?? dueStatus,
          classIds: (overrides.classes ?? selectedClasses).map((c) => c.value).join(","),
          sections: (overrides.sections ?? selectedSections).map((s) => s.value).join(","),
          feeGroups: (overrides.groups ?? selectedGroups).map((g) => g.value).join(","),
          terms: (overrides.terms ?? selectedTerms).map((t) => t.value).join(","),
          balanceMin: overrides.balanceMin !== undefined ? overrides.balanceMin : balanceMin,
          balanceMax: overrides.balanceMax !== undefined ? overrides.balanceMax : balanceMax,
          studyStatus: overrides.studyStatus !== undefined ? overrides.studyStatus : studyStatus,
          search: overrides.search !== undefined ? overrides.search : searchText,
        })
      );
    },
    [
      dispatch,
      session,
      dueStatus,
      selectedClasses,
      selectedSections,
      selectedGroups,
      selectedTerms,
      balanceMin,
      balanceMax,
      studyStatus,
      searchText,
    ]
  );

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    loadDues();
  };

  const handleReset = () => {
    setSelectedClasses([]);
    setSelectedSections([]);
    setSelectedGroups([]);
    setSelectedTerms([]);
    setBalanceMin("");
    setBalanceMax("");
    setStudyStatus("CURRENTLY STUDYING");
    setSearchText("");
    setDueStatus("ALL_DUES");
    setSelectedIds([]);
    setExpandedRows({});
    setHasSearched(false);
  };

  const handleClassCardClick = (cls) => {
    if (!cls.classId) return;
    const isAlready = selectedClasses.length === 1 && selectedClasses[0].value === cls.classId;
    const nextClasses = isAlready ? [] : [{ value: cls.classId, label: cls.className }];
    setSelectedClasses(nextClasses);
    loadDues({ classes: nextClasses });
  };

  const activeReport = hasSearched ? studentDuesReport : null;
  const school = activeReport?.school || null;
  const summary = activeReport?.summary || {};
  const tabCounts = activeReport?.tabCounts || {};
  const classBreakdown = useMemo(() => activeReport?.classBreakdown || [], [activeReport]);

  const toggleSort = (key) => {
    setSortState((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }
    );
  };

  const sortedStudents = useMemo(() => {
    const arr = [...(activeReport?.students || [])];
    const { key, dir } = sortState;
    const numericKeys = new Set(["totalFee", "totalPaid", "discountAmount", "fineAmount", "balance", "maxDaysOverdue"]);
    arr.sort((a, b) => {
      const av = a?.[key] ?? "";
      const bv = b?.[key] ?? "";
      if (numericKeys.has(key)) {
        const na = Number(av) || 0;
        const nb = Number(bv) || 0;
        return dir === "asc" ? na - nb : nb - na;
      }
      return dir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [activeReport, sortState]);

  const selectedStudents = useMemo(
    () => sortedStudents.filter((s) => selectedIds.includes(s._id)),
    [sortedStudents, selectedIds]
  );

  const selectedTotalBalance = useMemo(
    () => selectedStudents.reduce((sum, s) => sum + (Number(s.balance) || 0), 0),
    [selectedStudents]
  );

  const allChecked = sortedStudents.length > 0 && selectedIds.length === sortedStudents.length;
  const toggleSelectAll = () => {
    if (allChecked) setSelectedIds([]);
    else setSelectedIds(sortedStudents.map((s) => s._id));
  };
  const toggleSelectRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Live Print Preview HTML
  const previewHtml = useMemo(() => {
    if (!printPreview?.students?.length) return "";
    return buildTermwiseDemandHtml(printPreview.format, {
      school,
      students: printPreview.students.map((st) => ({
        ...st,
        termDetails: (st.termDetails || []).filter((td) => (Number(td.balance) || 0) > 0),
      })),
      noticesPerPage: printPreview.noticesPerPage || 2,
      note: "Kindly clear the pending fee balance at the earliest. Ignore if already paid.",
      noteInHindi: false,
    });
  }, [printPreview, school]);

  const handlePrintFromPreview = () => {
    const iframeWin = previewIframeRef.current?.contentWindow;
    if (iframeWin) {
      iframeWin.focus();
      iframeWin.print();
    }
    if (printPreview?.students?.length) {
      dispatch(logPrintedDemandTermwiseThunk({ session, students: printPreview.students }));
    }
  };

  const handleSendReminderSubmit = async () => {
    if (!remindTarget?.length || !remindMessage.trim()) return;
    const res = await dispatch(
      sendFeeRemindersThunk({
        session,
        channel: remindChannel,
        title: "Pending Fee Due Reminder",
        message: remindMessage.trim(),
        students: remindTarget,
      })
    );
    if (!res.error) {
      setRemindTarget(null);
      setSelectedIds([]);
    }
  };

  const handleExportExcel = () => {
    if (!sortedStudents.length) return;
    const rows = sortedStudents.map((s, i) => ({
      "S.No": i + 1,
      Username: s.username,
      "Student Name": s.name,
      "Admission No": s.admissionNo,
      Class: s.className,
      Section: s.section,
      "Roll No": s.rollNo,
      "Father Name": s.fatherName,
      Contact: s.contactNo,
      "Total Fee": s.totalFee,
      Paid: s.totalPaid,
      Discount: s.discountAmount,
      Fine: s.fineAmount,
      "Balance Due": s.balance,
      "Overdue Amount": s.overdueAmount,
      "Days Overdue": s.maxDaysOverdue,
      Status: s.dueCategory,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Student Dues");
    XLSX.writeFile(wb, `Student_Dues_${session || "Session"}.xlsx`);
  };

  const denom = (Number(summary.totalPaid) || 0) + (Number(summary.totalBalance) || 0);
  const collectedPct = denom > 0 ? Math.round(((Number(summary.totalPaid) || 0) / denom) * 100) : 0;
  const pendingPct = denom > 0 ? Math.round(((Number(summary.totalBalance) || 0) / denom) * 100) : 0;

  const sortIcon = (k) => (
    <UnfoldMore sx={{ fontSize: 12, verticalAlign: "middle", ml: 0.2, color: sortState.key === k ? "#ea580c" : "#94a3b8" }} />
  );

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        background:
          "radial-gradient(circle at 6% 4%, rgba(79,70,229,0.10), transparent 34%), radial-gradient(circle at 94% 6%, rgba(236,72,153,0.10), transparent 34%), radial-gradient(circle at 50% 96%, rgba(16,185,129,0.08), transparent 40%), #f5f7fc",
      }}
    >
      {/* ═══ 1. VIBRANT MULTI-COLORFUL HERO HEADER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: "10px",
          overflow: "hidden",
          background: "linear-gradient(120deg, #4f46e5 0%, #9333ea 36%, #db2777 70%, #f97316 100%)",
          color: "#fff",
          boxShadow: "0 8px 24px rgba(79,70,229,0.22)",
        }}
      >
        <Box sx={{ px: 2, py: 1.3 }}>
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
                  border: "1px solid rgba(255,255,255,0.32)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AccountBalanceWallet sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "14px", fontWeight: 800, letterSpacing: "0.03em" }}>
                    STUDENT DUES DASHBOARD
                  </Typography>
                  <Chip
                    size="small"
                    label={session || "Session"}
                    sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10.5px", color: "rgba(255,255,255,0.88)", mt: 0.15 }}>
                  Live overdue aging, class-wise collection progress, expandable term breakdowns, 1-click Fee Payment, Demand Bill preview &amp; bulk reminders.
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
              <TextField
                select
                size="small"
                value={session}
                onChange={(e) => {
                  setSession(e.target.value);
                  setHasSearched(false);
                  setSelectedIds([]);
                  setExpandedRows({});
                }}
                SelectProps={{ displayEmpty: true, IconComponent: KeyboardArrowDown }}
                sx={{
                  minWidth: 128,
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
                    {s.label} {s.isCurrentSession || s.isDefault || s.isCurrent ? "★" : ""}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                size="small"
                variant="contained"
                startIcon={<Refresh sx={{ fontSize: 14 }} />}
                onClick={() => {
                  dispatch(fetchStudentFeeOptions());
                  if (hasSearched) loadDues();
                }}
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
                Refresh
              </Button>

              <Button
                size="small"
                variant="contained"
                disabled={sortedStudents.length === 0}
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

      {/* ═══ 2. FIVE MULTI-COLORFUL KPI SUMMARY CARDS (SHOWN AFTER SEARCH) ═══ */}
      {hasSearched && (
      <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Students Listed"
            value={summary.totalStudents || 0}
            sub={`${summary.defaulterCount || 0} with dues · ${summary.overdueStudentsCount || 0} overdue`}
            icon={<Groups sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #4f46e5, #06b6d4)"
            bgTint="#eef2ff"
            borderColor="#c7d2fe"
            textColor="#312e81"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Total Fee Billed"
            value={inr(summary.totalFee)}
            sub={`Disc: ${inr(summary.totalDiscount)} · Fine: ${inr(summary.totalFine)}`}
            icon={<AccountBalanceWallet sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #7c3aed, #a855f7)"
            bgTint="#f5f3ff"
            borderColor="#ddd6fe"
            textColor="#5b21b6"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Total Collected"
            value={inr(summary.totalPaid)}
            sub={`${collectedPct}% collection rate`}
            icon={<CheckCircle sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #059669, #10b981)"
            bgTint="#ecfdf5"
            borderColor="#a7f3d0"
            textColor="#065f46"
            progress={collectedPct}
          />
        </Grid>
        <Grid item xs={6} sm={6} md={2.4}>
          <KpiCard
            title="Total Pending Dues"
            value={inr(summary.totalBalance)}
            sub={`${pendingPct}% remaining balance`}
            icon={<WarningAmber sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #e11d48, #ec4899)"
            bgTint="#fff1f2"
            borderColor="#fecdd3"
            textColor="#9f1239"
            progress={pendingPct}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <KpiCard
            title="Overdue Past Date"
            value={inr(summary.totalOverdue)}
            sub={`${summary.overdueStudentsCount || 0} student(s) crossed due date`}
            icon={<ErrorOutline sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #dc2626, #f97316)"
            bgTint="#fff7ed"
            borderColor="#fed7aa"
            textColor="#9a3412"
          />
        </Grid>
      </Grid>
      )}

      {/* ═══ 3. CLASS-WISE DUES BREAKDOWN STRIP (Click any Class to Filter!) ═══ */}
      {classBreakdown.length > 0 && (
        <Card
          elevation={0}
          sx={{
            mb: 1.5,
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
            bgcolor: "#fff",
            boxShadow: "0 3px 14px rgba(15,23,42,0.04)",
          }}
        >
          <Box
            onClick={() => setClassPanelOpen((v) => !v)}
            sx={{
              px: 1.6,
              py: 0.75,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "linear-gradient(90deg, #eef2ff 0%, #fdf2f8 50%, #fff7ed 100%)",
              borderBottom: classPanelOpen ? "1px solid #e2e8f0" : "none",
              userSelect: "none",
            }}
          >
            <Stack direction="row" spacing={0.7} alignItems="center">
              <BarChart sx={{ fontSize: 16, color: "#6366f1" }} />
              <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.02em" }}>
                CLASS-WISE DUES SNAPSHOT (Click any class to filter)
              </Typography>
            </Stack>
            {classPanelOpen ? <ExpandLess sx={{ fontSize: 17, color: "#64748b" }} /> : <ExpandMore sx={{ fontSize: 17, color: "#64748b" }} />}
          </Box>
          <Collapse in={classPanelOpen}>
            <Box sx={{ p: 1.2, display: "flex", gap: 1, overflowX: "auto" }}>
              {classBreakdown.map((cls, ci) => {
                const isSelected = selectedClasses.length === 1 && selectedClasses[0].value === cls.classId;
                const grad = CLASS_GRADIENTS[ci % CLASS_GRADIENTS.length];
                return (
                  <Box
                    key={cls.className}
                    onClick={() => handleClassCardClick(cls)}
                    sx={{
                      minWidth: 152,
                      flexShrink: 0,
                      p: 1,
                      borderRadius: "7px",
                      cursor: "pointer",
                      border: isSelected ? "2px solid #4f46e5" : "1px solid #e2e8f0",
                      bgcolor: isSelected ? "#eef2ff" : "#fafbff",
                      transition: "all 0.16s ease",
                      "&:hover": { transform: "translateY(-1px)", borderColor: "#6366f1", boxShadow: "0 4px 12px rgba(79,70,229,0.12)" },
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1e293b" }}>{cls.className}</Typography>
                      <Chip
                        size="small"
                        label={`${cls.dueStudentsCount}/${cls.studentsCount}`}
                        sx={{ height: 17, fontSize: "9.4px", fontWeight: 700, bgcolor: cls.totalBalance > 0 ? "#ffe4e6" : "#dcfce7", color: cls.totalBalance > 0 ? "#be123c" : "#15803d" }}
                      />
                    </Stack>
                    <Typography sx={{ fontSize: "12.5px", fontWeight: 800, color: cls.totalBalance > 0 ? "#be123c" : "#059669", mt: 0.35 }}>
                      {inr(cls.totalBalance)}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={cls.collectionPct}
                      sx={{
                        mt: 0.55,
                        height: 4,
                        borderRadius: 4,
                        bgcolor: "#e2e8f0",
                        "& .MuiLinearProgress-bar": { background: grad, borderRadius: 4 },
                      }}
                    />
                    <Typography sx={{ fontSize: "9.4px", color: "#64748b", mt: 0.3 }}>
                      {cls.collectionPct}% collected
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Collapse>
        </Card>
      )}

      {/* ═══ 4. COLOR-CODED FILTER PANEL + DUE STATUS TABS ═══ */}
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
        {/* Status Tabs Bar */}
        <Box
          sx={{
            px: 1.6,
            py: 0.9,
            display: "flex",
            flexWrap: "wrap",
            gap: 0.7,
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #e2e8f0",
            bgcolor: "#fafbff",
          }}
        >
          <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap" useFlexGap>
            <FilterAlt sx={{ fontSize: 15, color: "#7c3aed" }} />
            {DUE_TABS.map((t) => {
              const active = dueStatus === t.key;
              const cnt = tabCounts[t.key] ?? 0;
              return (
                <Chip
                  key={t.key}
                  size="small"
                  label={hasSearched ? `${t.label} (${cnt})` : t.label}
                  onClick={() => {
                    setDueStatus(t.key);
                    if (hasSearched) loadDues({ dueStatus: t.key });
                  }}
                  sx={{
                    height: 23,
                    fontSize: "10.3px",
                    fontWeight: 800,
                    cursor: "pointer",
                    bgcolor: active ? t.color : t.bg,
                    color: active ? "#fff" : t.color,
                    border: `1px solid ${t.color}55`,
                  }}
                />
              );
            })}
          </Stack>

          <Button
            size="small"
            startIcon={<RestartAlt sx={{ fontSize: 13 }} />}
            onClick={handleReset}
            sx={{ minHeight: 24, py: 0.1, px: 0.9, fontSize: "10.3px", fontWeight: 700, textTransform: "none", color: "#64748b" }}
          >
            Reset Filters
          </Button>
        </Box>

        {/* 8-Control Dynamic Filter Grid */}
        <Box component="form" onSubmit={handleSearchSubmit} sx={{ p: 1.5 }}>
          <Grid container spacing={1.15}>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<School sx={{ fontSize: 13 }} />} text="Class" color="#ea580c" />
              <MultiSelectWithAll
                options={classOptions}
                value={selectedClasses}
                onChange={setSelectedClasses}
                placeholder="All Classes"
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
                placeholder="All Sections"
                tagBg="#f3e8ff"
                tagColor="#7e22ce"
                focusColor="#8b5cf6"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<Layers sx={{ fontSize: 13 }} />} text="Fee Group" color="#0284c7" />
              <MultiSelectWithAll
                options={feeGroupOptions}
                value={selectedGroups}
                onChange={setSelectedGroups}
                placeholder="All Fee Groups"
                tagBg="#e0f2fe"
                tagColor="#0369a1"
                focusColor="#0284c7"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<CalendarMonth sx={{ fontSize: 13 }} />} text="Fee Term" color="#0d9488" />
              <MultiSelectWithAll
                options={feeTermOptions}
                value={selectedTerms}
                onChange={setSelectedTerms}
                placeholder="All Terms"
                tagBg="#ccfbf1"
                tagColor="#0f766e"
                focusColor="#0d9488"
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <FieldLabel icon={<CurrencyRupee sx={{ fontSize: 13 }} />} text="Min Due" color="#059669" />
              <TextField fullWidth size="small" type="number" placeholder="Balance >=" value={balanceMin} onChange={(e) => setBalanceMin(e.target.value)} sx={compactInputSx("#10b981")} />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <FieldLabel icon={<CurrencyRupee sx={{ fontSize: 13 }} />} text="Max Due" color="#e11d48" />
              <TextField fullWidth size="small" type="number" placeholder="Balance <=" value={balanceMax} onChange={(e) => setBalanceMax(e.target.value)} sx={compactInputSx("#e11d48")} />
            </Grid>
            <Grid item xs={12} sm={6} md={2.5}>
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
                      <IconButton size="small" edge="end" onMouseDown={(e) => e.stopPropagation()} onClick={() => setStudyStatus("")} sx={{ p: 0.2 }}>
                        <Clear sx={{ fontSize: 12 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={compactInputSx("#4f46e5")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>ALL STUDENTS</MenuItem>
                {STUDY_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: "11px" }}>{opt.label}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={8} md={3.5}>
              <FieldLabel icon={<Search sx={{ fontSize: 13 }} />} text="Quick Search" color="#db2777" />
              <TextField
                fullWidth
                size="small"
                placeholder="Name, Adm No, Username, Father, Phone..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                sx={compactInputSx("#db2777")}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={2} sx={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <Button
                type="submit"
                fullWidth
                size="small"
                variant="contained"
                disabled={studentDuesReportLoading}
                startIcon={studentDuesReportLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                sx={{
                  height: 34,
                  fontSize: "11.3px",
                  fontWeight: 800,
                  textTransform: "none",
                  borderRadius: "6px",
                  background: "linear-gradient(135deg, #4f46e5 0%, #9333ea 55%, #ec4899 100%)",
                  boxShadow: "0 4px 12px rgba(147,51,234,0.28)",
                }}
              >
                Search Dues
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Card>

      {/* ═══ 5. BULK ACTIONS & EXPANDABLE STUDENT DUES TABLE (NO PAGINATION) ═══ */}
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
            px: 1.6,
            py: 0.95,
            display: "flex",
            flexWrap: "wrap",
            gap: 0.85,
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #e2e8f0",
            bgcolor: selectedIds.length > 0 ? "#fdf4ff" : "#fafbff",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              disabled={selectedIds.length === 0}
              startIcon={<Send sx={{ fontSize: 13 }} />}
              onClick={() => setRemindTarget(selectedStudents)}
              sx={{
                height: 29,
                px: 1.3,
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "6px",
                background: selectedIds.length > 0 ? "linear-gradient(135deg, #7c3aed, #ec4899)" : undefined,
                boxShadow: selectedIds.length > 0 ? "0 3px 10px rgba(124,58,237,0.28)" : "none",
              }}
            >
              Send Reminder{selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
            </Button>

            <Button
              size="small"
              variant="contained"
              disabled={selectedIds.length === 0}
              startIcon={<Print sx={{ fontSize: 13 }} />}
              onClick={() => setPrintPreview({ format: "standard", students: selectedStudents, noticesPerPage: 2 })}
              sx={{
                height: 29,
                px: 1.3,
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "6px",
                background: selectedIds.length > 0 ? "linear-gradient(135deg, #0284c7, #4f46e5)" : undefined,
                boxShadow: selectedIds.length > 0 ? "0 3px 10px rgba(37,99,235,0.28)" : "none",
              }}
            >
              Preview Demand Notice
            </Button>

            {sortedStudents.some((s) => s.overdueAmount > 0) && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={() => setSelectedIds(sortedStudents.filter((s) => s.overdueAmount > 0).map((s) => s._id))}
                sx={{ height: 27, px: 1, fontSize: "10.2px", fontWeight: 700, textTransform: "none", borderRadius: "5px", bgcolor: "#fff1f2" }}
              >
                Select Overdue ({sortedStudents.filter((s) => s.overdueAmount > 0).length})
              </Button>
            )}

            {selectedIds.length > 0 && (
              <>
                <Chip
                  size="small"
                  label={`Selected Due: ${inr(selectedTotalBalance)}`}
                  sx={{ height: 22, fontSize: "10.2px", fontWeight: 800, bgcolor: "#fce7f3", color: "#be185d", border: "1px solid #f9a8d4" }}
                />
                <Button size="small" onClick={() => setSelectedIds([])} sx={{ height: 26, fontSize: "10.2px", fontWeight: 700, textTransform: "none", color: "#64748b" }}>
                  Clear
                </Button>
              </>
            )}
          </Stack>

          <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#64748b" }}>
            Showing {sortedStudents.length} student(s) · Click <b>+</b> to expand term details
          </Typography>
        </Box>

        <TableContainer sx={{ maxHeight: 540 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10.2px",
                    fontWeight: 800,
                    background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
                    color: "#1e293b",
                    py: 0.85,
                    px: 0.85,
                    whiteSpace: "nowrap",
                    borderBottom: "2px solid #c7d2fe",
                  },
                }}
              >
                <TableCell padding="checkbox" sx={{ px: 0.5 }}>
                  <Checkbox
                    size="small"
                    checked={allChecked}
                    indeterminate={selectedIds.length > 0 && !allChecked}
                    onChange={toggleSelectAll}
                    disabled={sortedStudents.length === 0}
                    sx={{ color: "#4f46e5", "&.Mui-checked": { color: "#4f46e5" } }}
                  />
                </TableCell>
                <TableCell sx={{ width: 28, px: 0.4 }} />
                <TableCell>S.No</TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("name")}>
                  Student {sortIcon("name")}
                </TableCell>
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("className")}>
                  Class / Sec {sortIcon("className")}
                </TableCell>
                <TableCell>Father &amp; Contact</TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#4338ca !important" }} onClick={() => toggleSort("totalFee")}>
                  Total Fee {sortIcon("totalFee")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#047857 !important" }} onClick={() => toggleSort("totalPaid")}>
                  Paid {sortIcon("totalPaid")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#0f766e !important" }} onClick={() => toggleSort("discountAmount")}>
                  Discount {sortIcon("discountAmount")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#b45309 !important" }} onClick={() => toggleSort("fineAmount")}>
                  Fine {sortIcon("fineAmount")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#be123c !important" }} onClick={() => toggleSort("balance")}>
                  Balance Due {sortIcon("balance")}
                </TableCell>
                <TableCell align="center" sx={{ cursor: "pointer" }} onClick={() => toggleSort("maxDaysOverdue")}>
                  Aging / Status {sortIcon("maxDaysOverdue")}
                </TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {studentDuesReportLoading ? (
                <TableRow>
                  <TableCell colSpan={13} align="center" sx={{ py: 5.5 }}>
                    <CircularProgress size={24} sx={{ color: "#7c3aed" }} />
                    <Typography sx={{ fontSize: "10.8px", color: "#64748b", mt: 0.8 }}>
                      Loading live student fee dues...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !hasSearched ? (
                <TableRow>
                  <TableCell colSpan={13} align="center" sx={{ py: 6 }}>
                    <Inbox sx={{ fontSize: 36, color: "#cbd5e1", mb: 0.5 }} />
                    <Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: "#475569" }}>
                      No Data
                    </Typography>
                    <Typography sx={{ fontSize: "10.3px", color: "#94a3b8", mt: 0.2 }}>
                      Select filters above and click <b>Search Dues</b> to view student fee dues.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : sortedStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={13} align="center" sx={{ py: 6 }}>
                    <Inbox sx={{ fontSize: 36, color: "#cbd5e1", mb: 0.5 }} />
                    <Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: "#475569" }}>
                      No matching student dues found
                    </Typography>
                    <Typography sx={{ fontSize: "10.3px", color: "#94a3b8", mt: 0.2 }}>
                      Try switching tabs (e.g. All Students / Cleared) or adjusting class, group, or term filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sortedStudents.map((st, idx) => {
                  const checked = selectedIds.includes(st._id);
                  const isExp = Boolean(expandedRows[st._id]);
                  const avBg = CLASS_GRADIENTS[idx % CLASS_GRADIENTS.length];
                  return (
                    <Fragment key={st._id}>
                      <TableRow
                        hover
                        sx={{
                          bgcolor: checked ? "#f5f3ff" : idx % 2 === 1 ? "#fafbff" : "#fff",
                          "& td": { fontSize: "10.5px", py: 0.62, px: 0.85, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                        }}
                      >
                        <TableCell padding="checkbox" sx={{ px: 0.5 }}>
                          <Checkbox size="small" checked={checked} onChange={() => toggleSelectRow(st._id)} sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#7c3aed" } }} />
                        </TableCell>
                        <TableCell sx={{ px: 0.4 }}>
                          <IconButton
                            size="small"
                            onClick={() => setExpandedRows((p) => ({ ...p, [st._id]: !p[st._id] }))}
                            sx={{
                              width: 19,
                              height: 19,
                              borderRadius: "4px",
                              border: "1px solid #c7d2fe",
                              color: "#4f46e5",
                              bgcolor: isExp ? "#e0e7ff" : "#eef2ff",
                            }}
                          >
                            {isExp ? <Remove sx={{ fontSize: 12 }} /> : <Add sx={{ fontSize: 12 }} />}
                          </IconButton>
                        </TableCell>
                        <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Avatar src={st.photo || undefined} sx={{ width: 24, height: 24, fontSize: "9.5px", fontWeight: 800, background: avBg }}>
                              {initialsOf(st.name)}
                            </Avatar>
                            <Box>
                              <Typography
                                onClick={() => navigate(`/school/fee-collection/${st._id}`)}
                                sx={{ fontSize: "10.8px", fontWeight: 800, color: "#1d4ed8", cursor: "pointer", lineHeight: 1.2, "&:hover": { textDecoration: "underline" } }}
                              >
                                {st.name}
                              </Typography>
                              <Typography sx={{ fontSize: "9.5px", color: "#64748b" }}>
                                {st.username} · Adm: {st.admissionNo || "-"} {st.rollNo ? `· Roll ${st.rollNo}` : ""}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.4} alignItems="center">
                            <Chip size="small" label={st.className} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                            {st.section && (
                              <Chip size="small" label={st.section} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1" }} />
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography sx={{ fontSize: "10.3px", fontWeight: 600, color: "#334155", lineHeight: 1.2 }}>
                            {st.fatherName || "-"}
                          </Typography>
                          <Stack direction="row" spacing={0.35} alignItems="center" sx={{ fontSize: "9.6px", color: "#64748b" }}>
                            <Phone sx={{ fontSize: 10 }} />
                            <span>{st.contactNo || "-"}</span>
                          </Stack>
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: "#312e81" }}>{numFmt(st.totalFee)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: "#059669" }}>{numFmt(st.totalPaid)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: "#0d9488" }}>{numFmt(st.discountAmount)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: "#d97706" }}>{numFmt(st.fineAmount)}</TableCell>
                        <TableCell align="right">
                          <Chip
                            size="small"
                            label={inr(st.balance)}
                            sx={{
                              height: 20,
                              fontSize: "10.2px",
                              fontWeight: 800,
                              bgcolor: st.balance > 0 ? "#ffe4e6" : "#dcfce7",
                              color: st.balance > 0 ? "#be123c" : "#15803d",
                              border: `1px solid ${st.balance > 0 ? "#fda4af" : "#86efac"}`,
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          {st.maxDaysOverdue > 0 ? (
                            <Tooltip title={`Overdue amount: ${inr(st.overdueAmount)} across ${st.overdueTermsCount} term(s)`}>
                              <Chip
                                size="small"
                                icon={<Schedule sx={{ fontSize: "11px !important", color: "#b91c1c !important" }} />}
                                label={`Overdue ${st.maxDaysOverdue}d`}
                                sx={{ height: 19, fontSize: "9.5px", fontWeight: 800, bgcolor: "#fee2e2", color: "#b91c1c", border: "1px solid #fca5a5" }}
                              />
                            </Tooltip>
                          ) : st.dueCategory === "Partial" ? (
                            <Chip size="small" label={`Partial (${st.pendingTermsCount} term)`} sx={{ height: 19, fontSize: "9.5px", fontWeight: 700, bgcolor: "#fef3c7", color: "#b45309" }} />
                          ) : st.dueCategory === "Unpaid" ? (
                            <Chip size="small" label={`Unpaid (${st.pendingTermsCount} term)`} sx={{ height: 19, fontSize: "9.5px", fontWeight: 700, bgcolor: "#ffedd5", color: "#c2410c" }} />
                          ) : (
                            <Chip size="small" label="Cleared" sx={{ height: 19, fontSize: "9.5px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<Payment sx={{ fontSize: "12px !important" }} />}
                              onClick={() => navigate(`/school/fee-collection/${st._id}`)}
                              sx={{
                                minWidth: 0,
                                height: 23,
                                px: 0.9,
                                fontSize: "9.8px",
                                fontWeight: 700,
                                textTransform: "none",
                                borderRadius: "4px",
                                background: "linear-gradient(135deg, #059669, #10b981)",
                                boxShadow: "none",
                                "& .MuiButton-startIcon": { mr: 0.35 },
                              }}
                            >
                              Collect
                            </Button>
                            <Tooltip title="Preview & Print Demand Notice">
                              <IconButton
                                size="small"
                                onClick={() => setPrintPreview({ format: "standard", students: [st], noticesPerPage: 1 })}
                                sx={{ width: 23, height: 23, bgcolor: "#eef2ff", color: "#4f46e5", border: "1px solid #c7d2fe", "&:hover": { bgcolor: "#4f46e5", color: "#fff" } }}
                              >
                                <Print sx={{ fontSize: 12 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Send Fee Reminder">
                              <IconButton
                                size="small"
                                onClick={() => setRemindTarget([st])}
                                sx={{ width: 23, height: 23, bgcolor: "#fdf2f8", color: "#db2777", border: "1px solid #fbcfe8", "&:hover": { bgcolor: "#db2777", color: "#fff" } }}
                              >
                                <Send sx={{ fontSize: 11.5 }} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>

                      {/* Expandable Per-Term Fee Breakdown */}
                      {isExp && (
                        <TableRow sx={{ bgcolor: "#f8fafc" }}>
                          <TableCell colSpan={13} sx={{ py: 1, px: 2.5, borderBottom: "1px solid #e2e8f0" }}>
                            {(st.termDetails || []).length === 0 ? (
                              <Typography sx={{ fontSize: "10.5px", color: "#94a3b8" }}>No fee terms assigned for this session.</Typography>
                            ) : (
                              <Table size="small" sx={{ bgcolor: "#fff", border: "1px solid #e2e8f0", borderRadius: "6px", "& th, & td": { fontSize: "10.2px", py: 0.45 } }}>
                                <TableHead>
                                  <TableRow sx={{ bgcolor: "#eef2ff" }}>
                                    <TableCell sx={{ fontWeight: 700 }}>Fee Group</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Term</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700 }}>Paid</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700 }}>Discount</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700 }}>Fine</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700 }}>Balance</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Due Date</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {st.termDetails.map((td) => (
                                    <TableRow key={td._id}>
                                      <TableCell sx={{ fontWeight: 600 }}>{td.groupName}</TableCell>
                                      <TableCell><Chip size="small" label={td.term} sx={{ height: 17, fontSize: "9.4px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} /></TableCell>
                                      <TableCell sx={{ fontWeight: 700, color: td.payStatus === "PAID" ? "#059669" : td.payStatus === "PARTIALLY-PAID" ? "#d97706" : "#be123c" }}>
                                        {td.payStatus}
                                      </TableCell>
                                      <TableCell align="right">{numFmt(td.totalFee)}</TableCell>
                                      <TableCell align="right" sx={{ color: "#059669" }}>{numFmt(td.paidAmount)}</TableCell>
                                      <TableCell align="right" sx={{ color: "#0d9488" }}>{numFmt(td.discountAmount)}</TableCell>
                                      <TableCell align="right" sx={{ color: "#d97706" }}>{numFmt(td.fineAmount)}</TableCell>
                                      <TableCell align="right" sx={{ fontWeight: 800, color: td.balance > 0 ? "#be123c" : "#059669" }}>{numFmt(td.balance)}</TableCell>
                                      <TableCell>
                                        {fmtDate(td.dueDate)}
                                        {td.daysOverdue > 0 && (
                                          <Chip size="small" label={`${td.daysOverdue}d late`} sx={{ ml: 0.6, height: 16, fontSize: "9px", fontWeight: 700, bgcolor: "#fee2e2", color: "#b91c1c" }} />
                                        )}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            )}
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })
              )}
            </TableBody>

            {/* Sticky Grand Total Footer */}
            {sortedStudents.length > 0 && (
              <TableFooter>
                <TableRow
                  sx={{
                    "& td": {
                      position: "sticky",
                      bottom: 0,
                      zIndex: 2,
                      fontSize: "10.5px",
                      fontWeight: 800,
                      bgcolor: "#eef2ff",
                      color: "#1e1b4b",
                      borderTop: "2px solid #818cf8",
                      py: 0.75,
                      px: 0.85,
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell colSpan={6}>
                    GRAND TOTAL ({sortedStudents.length} student{sortedStudents.length === 1 ? "" : "s"})
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#312e81 !important" }}>{inr(summary.totalFee)}</TableCell>
                  <TableCell align="right" sx={{ color: "#047857 !important" }}>{inr(summary.totalPaid)}</TableCell>
                  <TableCell align="right" sx={{ color: "#0f766e !important" }}>{inr(summary.totalDiscount)}</TableCell>
                  <TableCell align="right" sx={{ color: "#b45309 !important" }}>{inr(summary.totalFine)}</TableCell>
                  <TableCell align="right" sx={{ color: "#be123c !important" }}>{inr(summary.totalBalance)}</TableCell>
                  <TableCell colSpan={2} />
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </TableContainer>
      </Card>

      {/* ═══ LIVE PRINT PREVIEW MODAL (Bottom-Right Print Button) ═══ */}
      <Dialog
        open={Boolean(printPreview)}
        onClose={() => setPrintPreview(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden", height: "88vh", display: "flex", flexDirection: "column" } }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #4f46e5, #0d9488, #ec4899, #f97316)", flexShrink: 0 }} />
        <DialogTitle sx={{ py: 1.05, px: 2, display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0", flexShrink: 0 }}>
          <Stack direction="row" spacing={0.9} alignItems="center">
            <Print sx={{ fontSize: 17, color: "#4f46e5" }} />
            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>
                Student Dues Demand Notice Preview
              </Typography>
              <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                {printPreview?.students?.length || 0} student(s) selected · Switch between A4 &amp; Thermal before printing
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.6} alignItems="center">
            {[
              { key: "standard", label: "Standard A4", color: "#4f46e5" },
              { key: "thermal", label: "Thermal 80mm", color: "#0d9488" },
            ].map((tab) => (
              <Chip
                key={tab.key}
                size="small"
                icon={tab.key === "thermal" ? <ReceiptLong sx={{ fontSize: "12px !important" }} /> : undefined}
                label={tab.label}
                onClick={() => setPrintPreview((p) => (p ? { ...p, format: tab.key } : p))}
                sx={{
                  height: 22,
                  fontSize: "10px",
                  fontWeight: 700,
                  cursor: "pointer",
                  bgcolor: printPreview?.format === tab.key ? tab.color : "#f1f5f9",
                  color: printPreview?.format === tab.key ? "#fff" : "#475569",
                }}
              />
            ))}
            <IconButton size="small" onClick={() => setPrintPreview(null)}><Close sx={{ fontSize: 16 }} /></IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ p: 0, flex: 1, bgcolor: "#e2e8f0", overflow: "hidden" }}>
          <iframe
            ref={previewIframeRef}
            title="Student Dues Demand Preview"
            srcDoc={previewHtml}
            style={{ width: "100%", height: "100%", border: "none", display: "block" }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0", justifyContent: "flex-end", gap: 1, flexShrink: 0 }}>
          <Button size="small" variant="outlined" onClick={() => setPrintPreview(null)} sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", color: "#475569", borderColor: "#cbd5e1" }}>
            Close
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<Print sx={{ fontSize: 15 }} />}
            onClick={handlePrintFromPreview}
            sx={{ px: 2, fontSize: "11.2px", fontWeight: 800, textTransform: "none", background: "linear-gradient(135deg, #4f46e5, #2563eb)" }}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      {/* ═══ QUICK SEND REMINDER DIALOG ═══ */}
      <Dialog open={Boolean(remindTarget)} onClose={() => setRemindTarget(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #7c3aed, #ec4899, #f97316)" }} />
        <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={0.8} alignItems="center">
            <AutoAwesome sx={{ fontSize: 16, color: "#7c3aed" }} />
            <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>
              Send Due Reminder ({remindTarget?.length || 0} Student{remindTarget?.length === 1 ? "" : "s"})
            </Typography>
          </Stack>
          <IconButton size="small" onClick={() => setRemindTarget(null)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          <Stack spacing={1.3}>
            <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap>
              {CHANNELS.map((c) => (
                <Chip
                  key={c.key}
                  size="small"
                  label={c.key}
                  onClick={() => setRemindChannel(c.key)}
                  sx={{
                    height: 23,
                    fontSize: "10.3px",
                    fontWeight: 700,
                    cursor: "pointer",
                    bgcolor: remindChannel === c.key ? c.color : c.bg,
                    color: remindChannel === c.key ? "#fff" : c.color,
                    border: `1px solid ${c.color}`,
                  }}
                />
              ))}
            </Stack>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={3}
              label="Reminder Message"
              helperText="Placeholders: {StudentName}, {Class}, {Balance}"
              value={remindMessage}
              onChange={(e) => setRemindMessage(e.target.value)}
              sx={compactInputSx("#7c3aed")}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setRemindTarget(null)} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            disabled={feeReminderSending || !remindMessage.trim()}
            startIcon={feeReminderSending ? <CircularProgress size={12} color="inherit" /> : <Send sx={{ fontSize: 13 }} />}
            onClick={handleSendReminderSubmit}
            sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", background: "linear-gradient(135deg, #7c3aed, #ec4899)" }}
          >
            {feeReminderSending ? "Sending..." : `Send via ${remindChannel}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={3800}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={error ? "error" : "success"} variant="filled" onClose={() => dispatch(clearStudentFeeNotice())} sx={{ fontSize: "11.5px", borderRadius: "6px" }}>
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
