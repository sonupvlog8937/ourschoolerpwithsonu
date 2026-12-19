import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Alert, Autocomplete, Avatar, Badge, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Collapse, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid,
  IconButton, InputAdornment, LinearProgress, MenuItem, Snackbar, Stack, Table,
  TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import {
  AccountBalanceWallet, ArrowDownward, ArrowUpward, CalendarMonth, Category, CheckBox,
  CheckBoxOutlineBlank, CheckCircle, Clear, Close, CurrencyRupee, Description, Download,
  ExpandLess, ExpandMore, FilterAlt, Groups, Inbox, KeyboardArrowDown, NoteAlt, OpenInNew,
  Phone, Print, ReceiptLong, RestartAlt, School, Search, Tune, UnfoldMore, WarningAmber,
} from "@mui/icons-material";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  fetchFeeTermsBySession,
  fetchFeeTypesList,
  fetchStudentFeeOptions,
  logPrintedDemandNoticesThunk,
  searchFeeDemandNoticeThunk,
} from "../../../state/studentFeeSlice";
import { buildDemandNoticeHtml } from "./feeDemandPrint";

/* ───────────── Constants ───────────── */

// Less-rounded, rectangular look everywhere
const RAD = "4px"; // cards, dialogs
const RAD_SM = "3px"; // buttons, inputs, chips
const SMOOTH = "all 0.18s ease";

const DEFAULT_STATUS = "CURRENTLY STUDYING";

const STUDY_STATUS_OPTIONS = [
  { value: "CURRENTLY STUDYING", label: "CURRENTLY STUDYING" },
  { value: "DROPOUT", label: "DROPOUT" },
  { value: "PASSOUT", label: "PASSOUT" },
];

const QUICK_NOTES_EN = [
  "Kindly clear the pending fee dues before the 10th of this month. Ignore if already paid.",
  "Please pay the outstanding school fee immediately to avoid late fee charges.",
];

const QUICK_NOTES_HI = [
  "कृपया इस माह की 10 तारीख से पहले बकाया विद्यालय शुल्क जमा करें। यदि पहले भुगतान कर दिया है तो अनदेखा करें।",
  "कृपया विलंब शुल्क से बचने के लिए बकाया स्कूल फीस शीघ्र जमा करें।",
];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #4f46e5, #06b6d4)",
  "linear-gradient(135deg, #7c3aed, #ec4899)",
  "linear-gradient(135deg, #f97316, #ef4444)",
  "linear-gradient(135deg, #059669, #14b8a6)",
  "linear-gradient(135deg, #2563eb, #8b5cf6)",
];

const HEAD_COL_COLORS = ["#be123c", "#c2410c", "#7e22ce", "#0369a1", "#0f766e", "#4338ca"];

const DUE_FILTERS = [
  { key: "all", label: "All", color: "#4f46e5", bg: "#eef2ff" },
  { key: "due", label: "With Dues", color: "#e11d48", bg: "#fff1f2" },
  { key: "clear", label: "Cleared", color: "#059669", bg: "#ecfdf5" },
];

/* ───────────── Helpers ───────────── */

const inr = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const numFmt = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const initialsOf = (name = "") =>
  String(name || "ST")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase() || "ST";

const compactInputSx = (focusColor = "#4f46e5") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: RAD_SM,
    fontSize: "11px",
    bgcolor: "#fff",
    minHeight: 32,
    py: "1px",
    transition: SMOOTH,
    "& input": { py: "4px", fontSize: "11px" },
    "& .MuiSelect-select": { py: "5px", px: "9px", fontSize: "11px" },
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
    background: "linear-gradient(180deg, #818cf8, #f97316)",
    borderRadius: "2px",
  },
};

/* ───────────── Small components ───────────── */

function FieldLabel({ icon, text, color }) {
  return (
    <Stack direction="row" spacing={0.45} alignItems="center" sx={{ mb: 0.4 }}>
      <Box sx={{ color, display: "flex", alignItems: "center" }}>{icon}</Box>
      <Typography sx={{ fontSize: "9.8px", fontWeight: 800, color: "#475569", letterSpacing: "0.04em", textTransform: "uppercase" }}>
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
  const selectAllOption = { value: "__ALL__", label: "Select All" };
  const displayOptions = options.length > 0 ? [selectAllOption, ...options] : [];

  return (
    <Autocomplete
      multiple
      size="small"
      disableCloseOnSelect
      options={displayOptions}
      value={value}
      noOptionsText="No options"
      onChange={(_, newValue) => {
        if (newValue.some((item) => item.value === "__ALL__")) {
          onChange(allSelected ? [] : [...options]);
        } else {
          onChange(newValue);
        }
      }}
      getOptionLabel={(opt) => opt.label || ""}
      isOptionEqualToValue={(a, b) => a.value === b.value}
      ListboxProps={{ sx: { py: 0.3 } }}
      componentsProps={{ paper: { sx: { borderRadius: RAD_SM, border: "1px solid #e2e8f0", boxShadow: "0 8px 22px rgba(15,23,42,0.12)" } } }}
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
                  height: 19,
                  fontSize: "9.8px",
                  fontWeight: 700,
                  bgcolor: tagBg,
                  color: tagColor,
                  borderRadius: "2px",
                  "& .MuiChip-deleteIcon": { fontSize: 12, color: tagColor },
                }}
              />
            ))}
            {extra > 0 && (
              <Chip size="small" label={`+${extra}`} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155", borderRadius: "2px" }} />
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
        borderRadius: RAD,
        border: `1px solid ${borderColor}`,
        background: `linear-gradient(135deg, #ffffff 0%, ${bgTint} 100%)`,
        p: 1.1,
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
      {typeof progress === "number" && (
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, progress))}
          sx={{
            mt: 0.75,
            height: 4,
            borderRadius: "2px",
            bgcolor: "rgba(15,23,42,0.07)",
            "& .MuiLinearProgress-bar": { background: gradient, borderRadius: "2px" },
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

function ActionBtn({ icon, label, gradient, shadow, disabled, onClick, tip }) {
  return (
    <Tooltip title={disabled ? tip : ""} arrow placement="top">
      <span>
        <Button
          size="small"
          variant="contained"
          disabled={disabled}
          startIcon={icon}
          onClick={onClick}
          sx={{
            height: 29,
            px: 1.2,
            fontSize: "10.5px",
            fontWeight: 700,
            textTransform: "none",
            borderRadius: RAD_SM,
            background: disabled ? undefined : gradient,
            boxShadow: disabled ? "none" : shadow,
            transition: SMOOTH,
            "&:hover": { filter: "brightness(0.93)", transform: "translateY(-1px)" },
          }}
        >
          {label}
        </Button>
      </span>
    </Tooltip>
  );
}

ActionBtn.propTypes = {
  icon: PropTypes.node,
  label: PropTypes.string.isRequired,
  gradient: PropTypes.string,
  shadow: PropTypes.string,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  tip: PropTypes.string,
};

/* ───────────── Main page ───────────── */

export default function DemandNotice() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    options,
    feeTypesList,
    feeTerms,
    demandNoticeData,
    demandNoticeLoading,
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
  const [studyStatus, setStudyStatus] = useState(DEFAULT_STATUS);
  const [filtersOpen, setFiltersOpen] = useState(true);

  // Note & Hindi toggle
  const [noteInHindi, setNoteInHindi] = useState(false);
  const [note, setNote] = useState("");

  // Table state (NO pagination)
  const [hasSearched, setHasSearched] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [dueFilter, setDueFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortState, setSortState] = useState({ key: "rollNo", dir: "asc" });
  const [studentDetail, setStudentDetail] = useState(null);
  const [printPreview, setPrintPreview] = useState(null);
  const previewIframeRef = useRef(null);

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
    if (session) dispatch(fetchFeeTermsBySession(session));
  }, [dispatch, session]);

  const activeFilterCount =
    (selectedClasses.length ? 1 : 0) +
    (selectedSections.length ? 1 : 0) +
    (selectedFeeTypes.length ? 1 : 0) +
    (selectedTerms.length ? 1 : 0) +
    (balanceMin !== "" ? 1 : 0) +
    (balanceMax !== "" ? 1 : 0) +
    (studyStatus !== DEFAULT_STATUS ? 1 : 0);

  const runSearch = (overrides = {}) => {
    setHasSearched(true);
    setSelectedIds([]);
    setDueFilter("all");
    dispatch(
      searchFeeDemandNoticeThunk({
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
    setStudyStatus(DEFAULT_STATUS);
    setQuickSearch("");
    setDueFilter("all");
    setSelectedIds([]);
  };

  const applyPreset = (minVal, maxVal) => {
    // clicking an already-active preset clears it
    const isActive = balanceMin === minVal && balanceMax === maxVal;
    const nextMin = isActive ? "" : minVal;
    const nextMax = isActive ? "" : maxVal;
    setBalanceMin(nextMin);
    setBalanceMax(nextMax);
    runSearch({ balanceMin: nextMin, balanceMax: nextMax });
  };

  const school = demandNoticeData?.school || null;
  const summary = demandNoticeData?.summary || {};
  const feeTypeColumns = useMemo(
    () => (hasSearched ? demandNoticeData?.feeTypeColumns || [] : []),
    [hasSearched, demandNoticeData]
  );

  const toggleSort = (key) => {
    setSortState((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  };

  const allRows = useMemo(() => demandNoticeData?.students || [], [demandNoticeData]);

  const visibleRows = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    const arr = allRows.filter((r) => {
      if (dueFilter === "due" && !(Number(r.balance) > 0)) return false;
      if (dueFilter === "clear" && Number(r.balance) > 0) return false;
      if (!q) return true;
      return [r.name, r.username, r.admissionNo, r.rollNo, r.contactNo, r.fatherName, r.className, r.section]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
    const { key, dir } = sortState;
    const numericKeys = new Set(["rollNo", "totalFee", "adjustmentFee", "totalPaid", "balance"]);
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
  }, [allRows, quickSearch, dueFilter, sortState]);

  const dueCounts = useMemo(() => {
    const due = allRows.filter((r) => Number(r.balance) > 0).length;
    return { all: allRows.length, due, clear: allRows.length - due };
  }, [allRows]);

  const visibleTotals = useMemo(() => {
    const headTotals = {};
    feeTypeColumns.forEach((c) => {
      headTotals[c] = 0;
    });
    const base = visibleRows.reduce(
      (acc, r) => {
        acc.totalFee += Number(r.totalFee) || 0;
        acc.adjustmentFee += Number(r.adjustmentFee) || 0;
        acc.totalPaid += Number(r.totalPaid) || 0;
        acc.balance += Number(r.balance) || 0;
        feeTypeColumns.forEach((c) => {
          headTotals[c] += Number(r.feeTypeBalances?.[c]) || 0;
        });
        return acc;
      },
      { totalFee: 0, adjustmentFee: 0, totalPaid: 0, balance: 0 }
    );
    return { ...base, headTotals };
  }, [visibleRows, feeTypeColumns]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedStudents = useMemo(
    () => visibleRows.filter((r) => selectedSet.has(r._id)),
    [visibleRows, selectedSet]
  );
  const selectedCount = selectedStudents.length;

  const selectedTotalBalance = useMemo(
    () => selectedStudents.reduce((s, r) => s + (Number(r.balance) || 0), 0),
    [selectedStudents]
  );

  const allChecked = visibleRows.length > 0 && visibleRows.every((r) => selectedSet.has(r._id));

  const toggleSelectAll = () => {
    const visibleIds = visibleRows.map((r) => r._id);
    if (allChecked) {
      const vis = new Set(visibleIds);
      setSelectedIds((prev) => prev.filter((id) => !vis.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openPreview = (format, targetList = selectedStudents) => {
    if (!targetList.length) return;
    setPrintPreview({ format, students: targetList });
  };

  const previewHtml = useMemo(() => {
    if (!printPreview?.students?.length) return "";
    return buildDemandNoticeHtml(printPreview.format, {
      school,
      students: printPreview.students,
      feeTypeColumns,
      selectedTerms,
      note,
      noteInHindi,
    });
  }, [printPreview, school, feeTypeColumns, selectedTerms, note, noteInHindi]);

  const handlePrintFromPreview = () => {
    if (!printPreview?.students?.length) return;
    const iframeWin = previewIframeRef.current?.contentWindow;
    if (iframeWin) {
      iframeWin.focus();
      iframeWin.print();
    }
    dispatch(logPrintedDemandNoticesThunk({ session, students: printPreview.students }));
  };

  const handleExportExcel = () => {
    if (!visibleRows.length) return;
    const data = visibleRows.map((r, i) => {
      const rowObj = {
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
        "Total Paid": r.totalPaid,
        Balance: r.balance,
      };
      feeTypeColumns.forEach((col) => {
        rowObj[col] = r.feeTypeBalances?.[col] || 0;
      });
      return rowObj;
    });
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fee Demand Notice");
    XLSX.writeFile(wb, `Fee_Demand_Notice_${session || "Session"}.xlsx`);
  };

  const effectiveTotal = Math.max(0, (Number(summary.totalFee) || 0) + (Number(summary.totalAdjustment) || 0));
  const paidPct = effectiveTotal > 0 ? Math.round(((Number(summary.totalPaid) || 0) / effectiveTotal) * 100) : 0;
  const duePct = effectiveTotal > 0 ? Math.round(((Number(summary.totalBalance) || 0) / effectiveTotal) * 100) : 0;

  const sortIcon = (k) => {
    const active = sortState.key === k;
    const sx = { fontSize: 12, verticalAlign: "middle", ml: 0.2, color: active ? "#ea580c" : "#94a3b8" };
    if (!active) return <UnfoldMore sx={sx} />;
    return sortState.dir === "asc" ? <ArrowUpward sx={sx} /> : <ArrowDownward sx={sx} />;
  };

  const totalColCount = 14 + feeTypeColumns.length;

  const presetChip = (label, minVal, maxVal, color, tint, border) => {
    const active = balanceMin === minVal && balanceMax === maxVal;
    return (
      <Chip
        size="small"
        label={label}
        onClick={() => applyPreset(minVal, maxVal)}
        sx={{
          height: 21,
          fontSize: "10px",
          fontWeight: 700,
          cursor: "pointer",
          borderRadius: RAD_SM,
          transition: SMOOTH,
          bgcolor: active ? color : tint,
          color: active ? "#fff" : color,
          border: `1px solid ${border}`,
          "&:hover": { bgcolor: active ? color : tint, filter: "brightness(0.95)", transform: "translateY(-1px)" },
        }}
      />
    );
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        px: { xs: 1.25, sm: 1.5, md: 2 }, // left-right gap
        background:
          "radial-gradient(circle at 6% 4%, rgba(79,70,229,0.10), transparent 34%), radial-gradient(circle at 94% 6%, rgba(249,115,22,0.10), transparent 34%), radial-gradient(circle at 50% 96%, rgba(16,185,129,0.09), transparent 40%), #f5f7fc",
        "& .MuiButton-root, & .MuiChip-root, & .MuiTableRow-root": { transition: SMOOTH },
      }}
    >
      {/* ═══ 1. HERO BANNER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.3,
          borderRadius: RAD,
          overflow: "hidden",
          background: "linear-gradient(120deg, #0284c7 0%, #4f46e5 38%, #9333ea 72%, #f97316 100%)",
          color: "#fff",
          boxShadow: "0 6px 20px rgba(79,70,229,0.22)",
        }}
      >
        <Box sx={{ px: 1.8, py: 1.1 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.1}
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
                <Description sx={{ fontSize: 18, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "13.5px", fontWeight: 800, letterSpacing: "0.04em" }}>
                    FEE DEMAND NOTICE
                  </Typography>
                  <Chip
                    size="small"
                    label={session || "Session"}
                    sx={{ height: 18, fontSize: "9.6px", fontWeight: 800, borderRadius: "2px", bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10px", color: "rgba(255,255,255,0.9)", mt: 0.1 }}>
                  Class-wise / term-wise Fee Demand Notices — Standard A4, 80mm Thermal ya New Format, English / Hindi note ke saath.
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
                    height: 29,
                    borderRadius: RAD_SM,
                    fontSize: "11px",
                    fontWeight: 700,
                    bgcolor: "rgba(255,255,255,0.95)",
                    "& fieldset": { border: "none" },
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
                disabled={visibleRows.length === 0}
                startIcon={<Download sx={{ fontSize: 14 }} />}
                onClick={handleExportExcel}
                sx={{
                  height: 29,
                  px: 1.2,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: RAD_SM,
                  bgcolor: "#10b981",
                  boxShadow: "0 2px 8px rgba(16,185,129,0.4)",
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

      {/* ═══ 2. KPI CARDS ═══ */}
      <Grid container spacing={1.1} sx={{ mb: 1.3 }}>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Students Found"
            value={hasSearched ? summary.totalStudents || 0 : 0}
            sub={hasSearched ? `${summary.studentsWithDue || 0} with pending dues` : "Search to load"}
            icon={<Groups sx={{ fontSize: 16 }} />}
            gradient="linear-gradient(135deg, #2563eb, #06b6d4)"
            bgTint="#eff6ff"
            borderColor="#bfdbfe"
            textColor="#1e3a8a"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Total Fee"
            value={hasSearched ? inr(summary.totalFee) : "₹0"}
            sub={hasSearched ? `${feeTypeColumns.length} fee head columns` : "Gross fee assigned"}
            icon={<AccountBalanceWallet sx={{ fontSize: 16 }} />}
            gradient="linear-gradient(135deg, #7c3aed, #a855f7)"
            bgTint="#f5f3ff"
            borderColor="#ddd6fe"
            textColor="#5b21b6"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Adjustment Fee"
            value={hasSearched ? inr(summary.totalAdjustment) : "₹0"}
            sub="Rebates, discounts & fines"
            icon={<Tune sx={{ fontSize: 16 }} />}
            gradient="linear-gradient(135deg, #0d9488, #14b8a6)"
            bgTint="#f0fdfa"
            borderColor="#99f6e4"
            textColor="#0f766e"
          />
        </Grid>
        <Grid item xs={6} sm={6} md={2.4}>
          <KpiCard
            title="Total Paid"
            value={hasSearched ? inr(summary.totalPaid) : "₹0"}
            sub={`${hasSearched ? paidPct : 0}% collected`}
            icon={<CheckCircle sx={{ fontSize: 16 }} />}
            gradient="linear-gradient(135deg, #059669, #10b981)"
            bgTint="#ecfdf5"
            borderColor="#a7f3d0"
            textColor="#065f46"
            progress={hasSearched ? paidPct : 0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <KpiCard
            title="Pending Balance"
            value={hasSearched ? inr(summary.totalBalance) : "₹0"}
            sub={`${hasSearched ? duePct : 0}% remaining due`}
            icon={<WarningAmber sx={{ fontSize: 16 }} />}
            gradient="linear-gradient(135deg, #e11d48, #f97316)"
            bgTint="#fff1f2"
            borderColor="#fecdd3"
            textColor="#9f1239"
            progress={hasSearched ? duePct : 0}
          />
        </Grid>
      </Grid>

      {/* ═══ 3. FILTER & NOTE PANEL ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.3,
          borderRadius: RAD,
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 3px 14px rgba(15,23,42,0.04)",
        }}
      >
        <Box
          sx={{
            px: 1.6,
            py: 0.8,
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #eff6ff 0%, #f5f3ff 50%, #fff7ed 100%)",
            borderBottom: filtersOpen ? "1px solid #e2e8f0" : "none",
          }}
        >
          <Stack
            direction="row"
            spacing={0.8}
            alignItems="center"
            onClick={() => setFiltersOpen((o) => !o)}
            sx={{ cursor: "pointer", userSelect: "none" }}
          >
            <Badge
              badgeContent={activeFilterCount}
              color="error"
              sx={{ "& .MuiBadge-badge": { fontSize: "8.5px", height: 14, minWidth: 14, borderRadius: "2px", fontWeight: 800 } }}
            >
              <FilterAlt sx={{ fontSize: 16, color: "#4f46e5" }} />
            </Badge>
            <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.04em" }}>
              FILTERS
            </Typography>
            {filtersOpen ? <ExpandLess sx={{ fontSize: 16, color: "#64748b" }} /> : <ExpandMore sx={{ fontSize: 16, color: "#64748b" }} />}
          </Stack>

          <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography sx={{ fontSize: "9.8px", fontWeight: 700, color: "#64748b" }}>Quick Presets:</Typography>
            {presetChip("Any Pending (> ₹0)", "1", "", "#c2410c", "#fff7ed", "#fdba74")}
            {presetChip("High Dues (≥ ₹5,000)", "5000", "", "#be123c", "#fff1f2", "#fda4af")}
            {presetChip("Cleared (₹0)", "0", "0", "#047857", "#ecfdf5", "#6ee7b7")}
            <Button
              size="small"
              startIcon={<RestartAlt sx={{ fontSize: 13 }} />}
              onClick={handleResetFilters}
              sx={{ minHeight: 22, py: 0.1, px: 0.8, fontSize: "10px", fontWeight: 700, textTransform: "none", color: "#64748b", borderRadius: RAD_SM }}
            >
              Reset
            </Button>
          </Stack>
        </Box>

        <Collapse in={filtersOpen} timeout={220}>
          <Box component="form" onSubmit={handleSearch} sx={{ p: 1.5 }}>
            <Grid container spacing={1.1}>
              {/* Row 1 */}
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
                <FieldLabel icon={<CurrencyRupee sx={{ fontSize: 13 }} />} text="Balance >=" color="#059669" />
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="Min balance"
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
                  placeholder="Max balance"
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
                  placeholder="All Fee Types"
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
                  placeholder="All Terms"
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
                  disabled={demandNoticeLoading || !session}
                  startIcon={demandNoticeLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 32,
                    fontSize: "11.5px",
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: RAD_SM,
                    background: "linear-gradient(135deg, #f97316 0%, #ea580c 55%, #dc2626 100%)",
                    boxShadow: "0 4px 12px rgba(249,115,22,0.32)",
                    "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)", transform: "translateY(-1px)" },
                  }}
                >
                  {demandNoticeLoading ? "Searching..." : "Search"}
                </Button>
              </Grid>

              {/* Row 3: Note */}
              <Grid item xs={12}>
                <Box sx={{ pt: 0.3, borderTop: "1px dashed #e2e8f0", mt: 0.3 }}>
                  <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap sx={{ my: 0.6 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <NoteAlt sx={{ fontSize: 14, color: "#7c3aed" }} />
                      <Typography sx={{ fontSize: "10.8px", fontWeight: 800, color: "#334155" }}>Note:</Typography>
                    </Stack>

                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={noteInHindi}
                          onChange={(e) => setNoteInHindi(e.target.checked)}
                          sx={{ p: 0.3, color: "#7c3aed", "&.Mui-checked": { color: "#7c3aed" } }}
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: "10.6px", fontWeight: 700, color: "#475569" }}>
                          Note in Hindi?
                        </Typography>
                      }
                      sx={{ mr: 0.5, ml: 0 }}
                    />

                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {(noteInHindi ? QUICK_NOTES_HI : QUICK_NOTES_EN).map((preset, i) => (
                        <Chip
                          key={i}
                          size="small"
                          label={noteInHindi ? `हिंदी नोट ${i + 1}` : `Quick Note ${i + 1}`}
                          onClick={() => setNote(preset)}
                          sx={{
                            height: 20,
                            fontSize: "9.8px",
                            fontWeight: 700,
                            cursor: "pointer",
                            borderRadius: RAD_SM,
                            bgcolor: noteInHindi ? "#fdf2f8" : "#eef2ff",
                            color: noteInHindi ? "#be185d" : "#4338ca",
                            border: `1px solid ${noteInHindi ? "#fbcfe8" : "#c7d2fe"}`,
                          }}
                        />
                      ))}
                      {note && (
                        <Chip
                          size="small"
                          label="Clear Note"
                          onClick={() => setNote("")}
                          sx={{ height: 20, fontSize: "9.8px", fontWeight: 700, cursor: "pointer", borderRadius: RAD_SM, bgcolor: "#f1f5f9", color: "#64748b" }}
                        />
                      )}
                    </Stack>
                  </Stack>

                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={2}
                    maxRows={4}
                    placeholder={
                      noteInHindi
                        ? "नोट (हिंदी में लिखें या ऊपर से Quick हिंदी नोट चुनें)..."
                        : "Note (optional message printed at the bottom of every Fee Demand Notice)"
                    }
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: RAD_SM,
                        fontSize: "11px",
                        bgcolor: noteInHindi ? "#fdfaff" : "#fff",
                        transition: SMOOTH,
                        "& fieldset": { borderColor: noteInHindi ? "#d8b4fe" : "#cbd5e1" },
                        "&:hover fieldset": { borderColor: "#7c3aed" },
                        "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: "1.5px" },
                      },
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </Card>

      {/* ═══ 4. PRINT ACTIONS & TABLE ═══ */}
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
        {/* Print buttons + selection helpers */}
        <Box
          sx={{
            px: 1.5,
            py: 0.9,
            display: "flex",
            flexWrap: "wrap",
            gap: 0.9,
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #e2e8f0",
            bgcolor: selectedCount > 0 ? "#eef2ff" : "#fafbff",
            transition: SMOOTH,
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
            <ActionBtn
              icon={<Print sx={{ fontSize: 14 }} />}
              label={`Print Fee Demand Notice${selectedCount > 0 ? ` (${selectedCount})` : ""}`}
              gradient="linear-gradient(135deg, #4f46e5, #2563eb)"
              shadow="0 3px 10px rgba(79,70,229,0.3)"
              disabled={selectedCount === 0}
              tip="Pehle table se students select karein"
              onClick={() => openPreview("standard")}
            />
            <ActionBtn
              icon={<ReceiptLong sx={{ fontSize: 14 }} />}
              label="Demand Notice with Thermal Print"
              gradient="linear-gradient(135deg, #0d9488, #059669)"
              shadow="0 3px 10px rgba(13,148,136,0.3)"
              disabled={selectedCount === 0}
              tip="Pehle table se students select karein"
              onClick={() => openPreview("thermal")}
            />
            <ActionBtn
              icon={<Description sx={{ fontSize: 14 }} />}
              label="Fee Demand New"
              gradient="linear-gradient(135deg, #9333ea, #ec4899)"
              shadow="0 3px 10px rgba(147,51,234,0.3)"
              disabled={selectedCount === 0}
              tip="Pehle table se students select karein"
              onClick={() => openPreview("new")}
            />

            {visibleRows.length > 0 && (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setSelectedIds(visibleRows.filter((r) => Number(r.balance) > 0).map((r) => r._id))}
                  sx={{
                    height: 27,
                    px: 1,
                    fontSize: "10.2px",
                    fontWeight: 700,
                    textTransform: "none",
                    borderRadius: RAD_SM,
                    color: "#b45309",
                    borderColor: "#fcd34d",
                    bgcolor: "#fffbeb",
                    "&:hover": { bgcolor: "#fef3c7", borderColor: "#f59e0b" },
                  }}
                >
                  Select With Dues ({visibleRows.filter((r) => Number(r.balance) > 0).length})
                </Button>
                {selectedCount > 0 && (
                  <>
                    <Chip
                      size="small"
                      label={`Selected Balance: ${inr(selectedTotalBalance)}`}
                      sx={{ height: 22, fontSize: "10.2px", fontWeight: 800, borderRadius: RAD_SM, bgcolor: "#fce7f3", color: "#be185d", border: "1px solid #f9a8d4" }}
                    />
                    <Button
                      size="small"
                      onClick={() => setSelectedIds([])}
                      sx={{ height: 26, fontSize: "10.2px", fontWeight: 700, textTransform: "none", color: "#64748b", borderRadius: RAD_SM }}
                    >
                      Clear
                    </Button>
                  </>
                )}
              </>
            )}
          </Stack>

          <TextField
            size="small"
            placeholder="Quick filter table..."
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
              width: { xs: "100%", sm: 200 },
              "& .MuiOutlinedInput-root": {
                height: 29,
                borderRadius: RAD_SM,
                fontSize: "10.6px",
                bgcolor: "#fff",
                transition: SMOOTH,
                "& input": { py: "3px", fontSize: "10.6px" },
                "&.Mui-focused fieldset": { borderColor: "#6366f1" },
                "&.Mui-focused": { boxShadow: "0 0 0 3px #6366f11f" },
              },
            }}
          />
        </Box>

        {/* Dues segmented filter */}
        {hasSearched && allRows.length > 0 && (
          <Stack
            direction="row"
            spacing={0.6}
            alignItems="center"
            sx={{ px: 1.5, py: 0.6, borderBottom: "1px solid #f1f5f9", bgcolor: "#fff" }}
          >
            <Typography sx={{ fontSize: "9.8px", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Show:
            </Typography>
            {DUE_FILTERS.map((f) => {
              const active = dueFilter === f.key;
              return (
                <Chip
                  key={f.key}
                  size="small"
                  label={`${f.label} (${dueCounts[f.key]})`}
                  onClick={() => setDueFilter(f.key)}
                  sx={{
                    height: 21,
                    fontSize: "10px",
                    fontWeight: 700,
                    cursor: "pointer",
                    borderRadius: RAD_SM,
                    bgcolor: active ? f.color : f.bg,
                    color: active ? "#fff" : f.color,
                    border: `1px solid ${active ? f.color : "transparent"}`,
                  }}
                />
              );
            })}
            <Typography sx={{ fontSize: "9.8px", color: "#94a3b8", ml: "auto !important" }}>
              Tip: row par click karke select/unselect karein
            </Typography>
          </Stack>
        )}

        {demandNoticeLoading && <LinearProgress sx={{ height: 2 }} />}

        {/* Table */}
        <TableContainer sx={{ maxHeight: 540, ...scrollbarSx }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10px",
                    fontWeight: 800,
                    background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
                    color: "#1e293b",
                    py: 0.8,
                    px: 0.85,
                    whiteSpace: "nowrap",
                    borderBottom: "2px solid #c7d2fe",
                    userSelect: "none",
                  },
                }}
              >
                <TableCell padding="checkbox" sx={{ px: 0.5 }}>
                  <Checkbox
                    size="small"
                    checked={allChecked}
                    indeterminate={selectedCount > 0 && !allChecked}
                    onChange={toggleSelectAll}
                    disabled={visibleRows.length === 0}
                    sx={{ color: "#4f46e5", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#4f46e5" } }}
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
                <TableCell sx={{ cursor: "pointer" }} onClick={() => toggleSort("fatherName")}>
                  Father Name {sortIcon("fatherName")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#4338ca !important" }} onClick={() => toggleSort("totalFee")}>
                  Total Fee {sortIcon("totalFee")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#0f766e !important" }} onClick={() => toggleSort("adjustmentFee")}>
                  Adjustment Fee {sortIcon("adjustmentFee")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#047857 !important" }} onClick={() => toggleSort("totalPaid")}>
                  Total Paid {sortIcon("totalPaid")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#be123c !important" }} onClick={() => toggleSort("balance")}>
                  Balance {sortIcon("balance")}
                </TableCell>
                {feeTypeColumns.map((col, ci) => (
                  <TableCell
                    key={col}
                    align="right"
                    sx={{
                      color: `${HEAD_COL_COLORS[ci % HEAD_COL_COLORS.length]} !important`,
                      borderBottom: `2px solid ${HEAD_COL_COLORS[ci % HEAD_COL_COLORS.length]} !important`,
                    }}
                  >
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {demandNoticeLoading ? (
                <TableRow>
                  <TableCell colSpan={totalColCount} align="center" sx={{ py: 5.5 }}>
                    <CircularProgress size={24} sx={{ color: "#4f46e5" }} />
                    <Typography sx={{ fontSize: "10.6px", color: "#64748b", mt: 0.8 }}>
                      Loading fee demand notice balances...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !hasSearched || visibleRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={totalColCount} align="center" sx={{ py: 6 }}>
                    <Box
                      sx={{
                        width: 46,
                        height: 46,
                        mx: "auto",
                        mb: 1,
                        borderRadius: RAD,
                        background: "linear-gradient(135deg, #eef2ff, #fff7ed)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Inbox sx={{ fontSize: 25, color: "#6366f1" }} />
                    </Box>
                    <Typography sx={{ fontSize: "11.3px", color: "#475569", fontWeight: 700 }}>
                      {hasSearched ? "No matching students found" : "No Data"}
                    </Typography>
                    <Typography sx={{ fontSize: "10.2px", color: "#94a3b8", mt: 0.2 }}>
                      {hasSearched
                        ? "Class, term, fee type ya balance filters badal kar dekhein."
                        : "Upar se filters chunein aur Search dabayein."}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                visibleRows.map((row, idx) => {
                  const checked = selectedSet.has(row._id);
                  const hasDue = Number(row.balance) > 0;
                  const avBg = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
                  const eff = Math.max(0, (Number(row.totalFee) || 0) + (Number(row.adjustmentFee) || 0));
                  const rowPaidPct = eff > 0 ? Math.min(100, Math.round(((Number(row.totalPaid) || 0) / eff) * 100)) : 0;
                  return (
                    <TableRow
                      key={row._id}
                      hover
                      onClick={() => toggleSelectRow(row._id)}
                      sx={{
                        cursor: "pointer",
                        bgcolor: checked ? "#eef2ff" : idx % 2 === 1 ? "#fafbff" : "#fff",
                        "&:hover": { bgcolor: checked ? "#e0e7ff" : "#f1f5ff" },
                        "& td": {
                          fontSize: "10.4px",
                          py: 0.55,
                          px: 0.85,
                          whiteSpace: "nowrap",
                          borderBottom: "1px solid #f1f5f9",
                        },
                        "& td:first-of-type": {
                          borderLeft: `3px solid ${hasDue ? "#fb7185" : "#34d399"}`,
                        },
                      }}
                    >
                      <TableCell padding="checkbox" sx={{ px: 0.5 }} onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          size="small"
                          checked={checked}
                          onChange={() => toggleSelectRow(row._id)}
                          sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#4f46e5" } }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.username}
                          sx={{ height: 18, fontSize: "9.6px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: "2px" }}
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.65} alignItems="center">
                          <Avatar variant="rounded" sx={{ width: 21, height: 21, fontSize: "8.8px", fontWeight: 800, borderRadius: "3px", background: avBg }}>
                            {initialsOf(row.name)}
                          </Avatar>
                          <Tooltip title="Details dekhein" arrow placement="top">
                            <Typography
                              component="span"
                              onClick={(e) => {
                                e.stopPropagation();
                                setStudentDetail(row);
                              }}
                              sx={{
                                fontSize: "10.5px",
                                fontWeight: 700,
                                color: "#2563eb",
                                cursor: "pointer",
                                "&:hover": { textDecoration: "underline", color: "#1d4ed8" },
                              }}
                            >
                              {row.name}
                            </Typography>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={row.className || "-"} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce", borderRadius: "2px" }} />
                      </TableCell>
                      <TableCell>
                        {row.section ? (
                          <Chip size="small" label={row.section} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1", borderRadius: "2px" }} />
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ color: "#0f766e", fontWeight: 700 }}>{row.admissionNo || "-"}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.35} alignItems="center" sx={{ color: "#475569" }}>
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
                      <TableCell align="right" sx={{ minWidth: 74 }}>
                        <Typography sx={{ fontSize: "10.4px", fontWeight: 700, color: "#059669", lineHeight: 1.2 }}>
                          {numFmt(row.totalPaid)}
                        </Typography>
                        <Tooltip title={`${rowPaidPct}% paid`} arrow placement="left">
                          <LinearProgress
                            variant="determinate"
                            value={rowPaidPct}
                            sx={{
                              mt: 0.3,
                              height: 3,
                              borderRadius: "2px",
                              bgcolor: "#e2e8f0",
                              "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg, #10b981, #06b6d4)", borderRadius: "2px" },
                            }}
                          />
                        </Tooltip>
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          label={numFmt(row.balance)}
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
                      {feeTypeColumns.map((col) => {
                        const val = Number(row.feeTypeBalances?.[col]) || 0;
                        return (
                          <TableCell
                            key={col}
                            align="right"
                            sx={{ fontWeight: val > 0 ? 700 : 500, color: val > 0 ? "#1e293b" : "#94a3b8" }}
                          >
                            {numFmt(val)}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })
              )}
            </TableBody>

            {/* Sticky Grand Total Footer */}
            {hasSearched && !demandNoticeLoading && visibleRows.length > 0 && (
              <TableFooter>
                <TableRow
                  sx={{
                    "& td": {
                      position: "sticky",
                      bottom: 0,
                      zIndex: 2,
                      fontSize: "10.4px",
                      fontWeight: 800,
                      bgcolor: "#eef2ff",
                      color: "#1e1b4b",
                      borderTop: "2px solid #818cf8",
                      py: 0.7,
                      px: 0.85,
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell colSpan={10}>
                    GRAND TOTAL ({visibleRows.length} student{visibleRows.length === 1 ? "" : "s"})
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#312e81 !important" }}>{inr(visibleTotals.totalFee)}</TableCell>
                  <TableCell align="right" sx={{ color: "#0f766e !important" }}>{inr(visibleTotals.adjustmentFee)}</TableCell>
                  <TableCell align="right" sx={{ color: "#047857 !important" }}>{inr(visibleTotals.totalPaid)}</TableCell>
                  <TableCell align="right" sx={{ color: "#be123c !important" }}>{inr(visibleTotals.balance)}</TableCell>
                  {feeTypeColumns.map((col) => (
                    <TableCell key={col} align="right">
                      {numFmt(visibleTotals.headTotals[col] || 0)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </TableContainer>
      </Card>

      {/* ═══ STUDENT DETAIL MODAL ═══ */}
      <Dialog open={Boolean(studentDetail)} onClose={() => setStudentDetail(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: RAD, overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #0284c7, #4f46e5, #f97316)" }} />
        <DialogTitle sx={{ py: 1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar variant="rounded" sx={{ width: 30, height: 30, fontSize: "11px", fontWeight: 800, borderRadius: "3px", background: AVATAR_GRADIENTS[0] }}>
              {initialsOf(studentDetail?.name)}
            </Avatar>
            <Box>
              <Typography sx={{ fontSize: "12.3px", fontWeight: 800, color: "#0f172a" }}>
                {studentDetail?.name} ({studentDetail?.username})
              </Typography>
              <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                {studentDetail?.className} {studentDetail?.section} · Adm: {studentDetail?.admissionNo || "-"} · Father: {studentDetail?.fatherName || "-"}
              </Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={() => setStudentDetail(null)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          {studentDetail && (
            <Stack spacing={1.2} sx={{ pt: 1 }}>
              <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={`Total: ${inr(studentDetail.totalFee)}`} sx={{ fontSize: "10.2px", fontWeight: 700, borderRadius: RAD_SM, bgcolor: "#eef2ff", color: "#4338ca" }} />
                <Chip size="small" label={`Adjustment: ${inr(studentDetail.adjustmentFee)}`} sx={{ fontSize: "10.2px", fontWeight: 700, borderRadius: RAD_SM, bgcolor: "#f0fdfa", color: "#0f766e" }} />
                <Chip size="small" label={`Paid: ${inr(studentDetail.totalPaid)}`} sx={{ fontSize: "10.2px", fontWeight: 700, borderRadius: RAD_SM, bgcolor: "#dcfce7", color: "#15803d" }} />
                <Chip size="small" label={`Balance: ${inr(studentDetail.balance)}`} sx={{ fontSize: "10.2px", fontWeight: 800, borderRadius: RAD_SM, bgcolor: "#ffe4e6", color: "#be123c" }} />
              </Stack>

              <TableContainer sx={{ maxHeight: 240, border: "1px solid #e2e8f0", borderRadius: RAD_SM, ...scrollbarSx }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow sx={{ "& th": { fontSize: "10.2px", fontWeight: 800, bgcolor: "#f8fafc" } }}>
                      <TableCell>Fee Head / Type</TableCell>
                      <TableCell align="right">Pending Balance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {feeTypeColumns.map((col, ci) => (
                      <TableRow key={col} hover sx={{ "& td": { fontSize: "10.5px", py: 0.5 } }}>
                        <TableCell sx={{ fontWeight: 700, color: HEAD_COL_COLORS[ci % HEAD_COL_COLORS.length] }}>{col}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: (studentDetail.feeTypeBalances?.[col] || 0) > 0 ? "#be123c" : "#64748b" }}>
                          {inr(studentDetail.feeTypeBalances?.[col] || 0)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0", flexWrap: "wrap", gap: 0.6 }}>
          <Button size="small" onClick={() => setStudentDetail(null)} sx={{ fontSize: "10.6px", textTransform: "none", borderRadius: RAD_SM }}>Close</Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Print sx={{ fontSize: 13 }} />}
            onClick={() => {
              const target = studentDetail;
              setStudentDetail(null);
              if (target) openPreview("standard", [target]);
            }}
            sx={{ fontSize: "10.6px", fontWeight: 700, textTransform: "none", borderRadius: RAD_SM }}
          >
            Print Notice
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="success"
            startIcon={<ReceiptLong sx={{ fontSize: 13 }} />}
            onClick={() => {
              const target = studentDetail;
              setStudentDetail(null);
              if (target) openPreview("thermal", [target]);
            }}
            sx={{ fontSize: "10.6px", fontWeight: 700, textTransform: "none", borderRadius: RAD_SM }}
          >
            Thermal
          </Button>
          <Button
            size="small"
            variant="contained"
            endIcon={<OpenInNew sx={{ fontSize: 13 }} />}
            onClick={() => {
              const id = studentDetail?._id;
              setStudentDetail(null);
              if (id) navigate(`/school/fee-collection/${id}`);
            }}
            sx={{ fontSize: "10.6px", fontWeight: 700, textTransform: "none", borderRadius: RAD_SM, background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}
          >
            Open Fee Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* ═══ LIVE PRINT PREVIEW MODAL ═══ */}
      <Dialog
        open={Boolean(printPreview)}
        onClose={() => setPrintPreview(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: RAD, overflow: "hidden", height: "88vh", display: "flex", flexDirection: "column" } }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #4f46e5, #0d9488, #ec4899, #f97316)", flexShrink: 0 }} />
        <DialogTitle
          sx={{
            py: 1,
            px: 2,
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "#fafbff",
            borderBottom: "1px solid #e2e8f0",
            flexShrink: 0,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Print sx={{ fontSize: 17, color: "#4f46e5" }} />
            <Box>
              <Typography sx={{ fontSize: "12.3px", fontWeight: 800, color: "#0f172a" }}>
                {printPreview?.format === "thermal"
                  ? "Demand Notice Preview — Thermal Print (80mm)"
                  : printPreview?.format === "new"
                    ? "Demand Notice Preview — Fee Demand New"
                    : "Fee Demand Notice Preview — Standard A4"}
              </Typography>
              <Typography sx={{ fontSize: "9.8px", color: "#64748b" }}>
                {printPreview?.students?.length || 0} student(s) selected · Print se pehle layout check karein
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.6} alignItems="center">
            {[
              { key: "standard", label: "Standard A4", color: "#4f46e5" },
              { key: "thermal", label: "Thermal 80mm", color: "#0d9488" },
              { key: "new", label: "Demand New", color: "#9333ea" },
            ].map((tab) => {
              const active = printPreview?.format === tab.key;
              return (
                <Chip
                  key={tab.key}
                  size="small"
                  label={tab.label}
                  onClick={() => setPrintPreview((prev) => (prev ? { ...prev, format: tab.key } : prev))}
                  sx={{
                    height: 22,
                    fontSize: "10px",
                    fontWeight: 700,
                    cursor: "pointer",
                    borderRadius: RAD_SM,
                    bgcolor: active ? tab.color : "#f1f5f9",
                    color: active ? "#fff" : "#475569",
                  }}
                />
              );
            })}
            <IconButton size="small" onClick={() => setPrintPreview(null)}>
              <Close sx={{ fontSize: 16 }} />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: 0, flex: 1, bgcolor: "#e2e8f0", overflow: "hidden" }}>
          <iframe
            ref={previewIframeRef}
            title="Fee Demand Notice Preview"
            srcDoc={previewHtml}
            style={{ width: "100%", height: "100%", border: "none", display: "block" }}
          />
        </DialogContent>

        <DialogActions
          sx={{
            px: 2,
            py: 1.1,
            bgcolor: "#fafbff",
            borderTop: "1px solid #e2e8f0",
            justifyContent: "flex-end",
            gap: 1,
            flexShrink: 0,
          }}
        >
          <Button
            size="small"
            variant="outlined"
            onClick={() => setPrintPreview(null)}
            sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", borderRadius: RAD_SM, color: "#475569", borderColor: "#cbd5e1" }}
          >
            Close
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<Print sx={{ fontSize: 15 }} />}
            onClick={handlePrintFromPreview}
            sx={{
              px: 2,
              fontSize: "11px",
              fontWeight: 800,
              textTransform: "none",
              borderRadius: RAD_SM,
              background: "linear-gradient(135deg, #4f46e5, #2563eb)",
              boxShadow: "0 3px 10px rgba(79,70,229,0.32)",
              "&:hover": { background: "linear-gradient(135deg, #4338ca, #1d4ed8)" },
            }}
          >
            Print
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
        <Alert
          severity={error ? "error" : "success"}
          variant="filled"
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: "11.2px", borderRadius: RAD_SM }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}