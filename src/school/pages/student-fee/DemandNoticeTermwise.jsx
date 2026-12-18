import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Alert, Autocomplete, Avatar, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid,
  IconButton, InputAdornment, LinearProgress, MenuItem, Snackbar, Stack, Table,
  TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import {
  AccountBalanceWallet, CalendarMonth, Category, CheckBox, CheckBoxOutlineBlank,
  CheckCircle, Clear, Close, CurrencyRupee, DateRange, Download, FilterAlt,
  Groups, Inbox, KeyboardArrowDown, NoteAlt, OpenInNew, Phone, Print, ReceiptLong,
  RestartAlt, School, Search, Tune, UnfoldMore, WarningAmber,
} from "@mui/icons-material";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  fetchFeeTermsBySession,
  fetchFeeTypesList,
  fetchStudentFeeOptions,
  logPrintedDemandTermwiseThunk,
  searchFeeDemandTermwiseThunk,
} from "../../../state/studentFeeSlice";
import { buildTermwiseDemandHtml } from "./feeDemandPrint";

const STUDY_STATUS_OPTIONS = [
  { value: "CURRENTLY STUDYING", label: "CURRENTLY STUDYING" },
  { value: "DROPOUT", label: "DROPOUT" },
  { value: "PASSOUT", label: "PASSOUT" },
];

const QUICK_NOTES_EN = [
  "Kindly clear the pending term-wise fee dues before the due date. Ignore if already paid.",
  "Please pay the outstanding school fee immediately to avoid late fee charges.",
];

const QUICK_NOTES_HI = [
  "कृपया नियत तिथि से पहले बकाया विद्यालय शुल्क जमा करें। यदि पहले भुगतान कर दिया है तो अनदेखा करें।",
  "कृपया विलंब शुल्क से बचने के लिए बकाया स्कूल फीस शीघ्र जमा करें।",
];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #0d9488, #0284c7)",
  "linear-gradient(135deg, #4f46e5, #ec4899)",
  "linear-gradient(135deg, #f97316, #ef4444)",
  "linear-gradient(135deg, #7c3aed, #3b82f6)",
  "linear-gradient(135deg, #059669, #10b981)",
];

const TERM_COL_COLORS = [
  "#4338ca", "#0369a1", "#0f766e", "#15803d", "#b45309", "#c2410c",
  "#be123c", "#7e22ce", "#6d28d9", "#2563eb", "#0d9488", "#ea580c",
];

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

const compactInputSx = (focusColor = "#0d9488") => ({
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
              <Chip size="small" label={`+${extra}`} sx={{ height: 20, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155" }} />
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
          <Typography sx={{ fontSize: "10px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>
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

export default function DemandNoticeTermwise() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    options,
    feeTypesList,
    feeTerms,
    demandTermwiseData,
    demandTermwiseLoading,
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

  // Note + Notices Per Page
  const [noteInHindi, setNoteInHindi] = useState(false);
  const [note, setNote] = useState("");
  const [noticesPerPage, setNoticesPerPage] = useState(1);

  // Table state (NO pagination)
  const [hasSearched, setHasSearched] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortState, setSortState] = useState({ key: "rollNo", dir: "asc" });
  const [studentDetail, setStudentDetail] = useState(null);

  // Live Print Preview Modal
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

  const runSearch = (overrides = {}) => {
    setHasSearched(true);
    setSelectedIds([]);
    dispatch(
      searchFeeDemandTermwiseThunk({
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

  const school = demandTermwiseData?.school || null;
  const summary = demandTermwiseData?.summary || {};
  const termColumns = useMemo(
    () => (hasSearched ? demandTermwiseData?.termColumns || [] : []),
    [hasSearched, demandTermwiseData]
  );

  const toggleSort = (key) => {
    setSortState((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  };

  const visibleRows = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    const arr = (demandTermwiseData?.students || []).filter((r) => {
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
  }, [demandTermwiseData, quickSearch, sortState]);

  const visibleTotals = useMemo(() => {
    const termTotals = {};
    termColumns.forEach((t) => {
      termTotals[t] = 0;
    });
    const base = visibleRows.reduce(
      (acc, r) => {
        acc.totalFee += Number(r.totalFee) || 0;
        acc.adjustmentFee += Number(r.adjustmentFee) || 0;
        acc.totalPaid += Number(r.totalPaid) || 0;
        acc.balance += Number(r.balance) || 0;
        termColumns.forEach((t) => {
          termTotals[t] += Number(r.termBalances?.[t]) || 0;
        });
        return acc;
      },
      { totalFee: 0, adjustmentFee: 0, totalPaid: 0, balance: 0 }
    );
    return { ...base, termTotals };
  }, [visibleRows, termColumns]);

  const selectedStudents = useMemo(
    () => visibleRows.filter((r) => selectedIds.includes(r._id)),
    [visibleRows, selectedIds]
  );

  const selectedTotalBalance = useMemo(
    () => selectedStudents.reduce((s, r) => s + (Number(r.balance) || 0), 0),
    [selectedStudents]
  );

  const allChecked = visibleRows.length > 0 && selectedIds.length === visibleRows.length;

  const toggleSelectAll = () => {
    if (allChecked) setSelectedIds([]);
    else setSelectedIds(visibleRows.map((r) => r._id));
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openPreview = (format, targetList = selectedStudents) => {
    if (!targetList.length) return;
    setPrintPreview({ format, students: targetList, noticesPerPage });
  };

  const previewHtml = useMemo(() => {
    if (!printPreview?.students?.length) return "";
    return buildTermwiseDemandHtml(printPreview.format, {
      school,
      students: printPreview.students,
      noticesPerPage: printPreview.noticesPerPage || noticesPerPage,
      note,
      noteInHindi,
    });
  }, [printPreview, school, noticesPerPage, note, noteInHindi]);

  const handlePrintFromPreview = () => {
    if (!printPreview?.students?.length) return;
    const iframeWin = previewIframeRef.current?.contentWindow;
    if (iframeWin) {
      iframeWin.focus();
      iframeWin.print();
    }
    dispatch(logPrintedDemandTermwiseThunk({ session, students: printPreview.students }));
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
      termColumns.forEach((tCol) => {
        rowObj[tCol] = r.termBalances?.[tCol] || 0;
      });
      return rowObj;
    });
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Termwise Demand Notice");
    XLSX.writeFile(wb, `Fee_Demand_Termwise_${session || "Session"}.xlsx`);
  };

  const effectiveTotal = Math.max(0, (Number(summary.totalFee) || 0) + (Number(summary.totalAdjustment) || 0));
  const paidPct = effectiveTotal > 0 ? Math.round(((Number(summary.totalPaid) || 0) / effectiveTotal) * 100) : 0;
  const duePct = effectiveTotal > 0 ? Math.round(((Number(summary.totalBalance) || 0) / effectiveTotal) * 100) : 0;

  const sortIcon = (k) => (
    <UnfoldMore sx={{ fontSize: 12, verticalAlign: "middle", ml: 0.2, color: sortState.key === k ? "#ea580c" : "#94a3b8" }} />
  );

  const totalColCount = 14 + termColumns.length;

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        background:
          "radial-gradient(circle at 6% 4%, rgba(13,148,136,0.10), transparent 34%), radial-gradient(circle at 94% 6%, rgba(124,58,237,0.10), transparent 34%), radial-gradient(circle at 50% 96%, rgba(249,115,22,0.08), transparent 40%), #f5f7fc",
      }}
    >
      {/* ═══ 1. VIBRANT MULTI-COLORFUL HERO BANNER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: "10px",
          overflow: "hidden",
          background: "linear-gradient(120deg, #0d9488 0%, #0284c7 35%, #6366f1 72%, #ec4899 100%)",
          color: "#fff",
          boxShadow: "0 8px 24px rgba(13,148,136,0.20)",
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
                <DateRange sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "14px", fontWeight: 800, letterSpacing: "0.03em" }}>
                    FEE DEMAND NOTICE TERMWISE
                  </Typography>
                  <Chip
                    size="small"
                    label={session || "Session"}
                    sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10.5px", color: "rgba(255,255,255,0.88)", mt: 0.15 }}>
                  View month-by-month pending balances (APRIL–MARCH) with itemized Fee Type Details &amp; preview/print Standard A4 or 80mm Thermal notices.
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
                disabled={visibleRows.length === 0}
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
            value={hasSearched ? summary.totalStudents || 0 : 0}
            sub={hasSearched ? `${summary.studentsWithDue || 0} with pending dues` : "Search to load"}
            icon={<Groups sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #0d9488, #06b6d4)"
            bgTint="#f0fdfa"
            borderColor="#99f6e4"
            textColor="#0f766e"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Total Fee"
            value={hasSearched ? inr(summary.totalFee) : "₹0"}
            sub={hasSearched ? `${termColumns.length} term columns` : "Gross fee assigned"}
            icon={<AccountBalanceWallet sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #4f46e5, #7c3aed)"
            bgTint="#eef2ff"
            borderColor="#c7d2fe"
            textColor="#312e81"
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2.4}>
          <KpiCard
            title="Adjustment Fee"
            value={hasSearched ? inr(summary.totalAdjustment) : "₹0"}
            sub="Rebates, discounts & fines"
            icon={<Tune sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #9333ea, #ec4899)"
            bgTint="#fdf2f8"
            borderColor="#fbcfe8"
            textColor="#86198f"
          />
        </Grid>
        <Grid item xs={6} sm={6} md={2.4}>
          <KpiCard
            title="Total Paid"
            value={hasSearched ? inr(summary.totalPaid) : "₹0"}
            sub={`${paidPct}% collected`}
            icon={<CheckCircle sx={{ fontSize: 17 }} />}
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
            sub={`${duePct}% remaining due`}
            icon={<WarningAmber sx={{ fontSize: 17 }} />}
            gradient="linear-gradient(135deg, #e11d48, #f97316)"
            bgTint="#fff1f2"
            borderColor="#fecdd3"
            textColor="#9f1239"
            progress={hasSearched ? duePct : 0}
          />
        </Grid>
      </Grid>

      {/* ═══ 3. FILTER & NOTE PANEL CARD ═══ */}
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
            background: "linear-gradient(90deg, #f0fdfa 0%, #eef2ff 50%, #fdf2f8 100%)",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center">
            <FilterAlt sx={{ fontSize: 16, color: "#0d9488" }} />
            <Typography sx={{ fontSize: "11.5px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.03em" }}>
              TERMWISE DEMAND FILTERS
            </Typography>
          </Stack>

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
              sx={{ minHeight: 22, py: 0.1, px: 0.8, fontSize: "10px", fontWeight: 700, textTransform: "none", color: "#64748b" }}
            >
              Reset
            </Button>
          </Stack>
        </Box>

        <Box component="form" onSubmit={handleSearch} sx={{ p: 1.6 }}>
          <Grid container spacing={1.2}>
            {/* Row 1 */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<School sx={{ fontSize: 13 }} />} text="Class" color="#ea580c" />
              <MultiSelectWithAll
                options={classOptions}
                value={selectedClasses}
                onChange={setSelectedClasses}
                placeholder="Class"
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
                placeholder="Section"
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
                placeholder="Balance >="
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
                placeholder="Balance <="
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
                placeholder="Fee Type"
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
                placeholder="Select Term"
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
                disabled={demandTermwiseLoading}
                startIcon={demandTermwiseLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                sx={{
                  height: 34,
                  fontSize: "11.5px",
                  fontWeight: 800,
                  textTransform: "none",
                  borderRadius: "6px",
                  background: "linear-gradient(135deg, #f97316 0%, #ea580c 55%, #dc2626 100%)",
                  boxShadow: "0 4px 12px rgba(249,115,22,0.30)",
                  "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)" },
                }}
              >
                Search
              </Button>
            </Grid>

            {/* Row 3: Note + Note in Hindi? (Clean without Translate icon) */}
            <Grid item xs={12}>
              <Box sx={{ pt: 0.4 }}>
                <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <NoteAlt sx={{ fontSize: 14, color: "#0d9488" }} />
                    <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#334155" }}>Note:</Typography>
                  </Stack>

                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={noteInHindi}
                        onChange={(e) => setNoteInHindi(e.target.checked)}
                        sx={{ p: 0.3, color: "#0d9488", "&.Mui-checked": { color: "#0d9488" } }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: "10.8px", fontWeight: 700, color: "#475569" }}>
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
                          bgcolor: noteInHindi ? "#fdf2f8" : "#f0fdfa",
                          color: noteInHindi ? "#be185d" : "#0f766e",
                          border: `1px solid ${noteInHindi ? "#fbcfe8" : "#99f6e4"}`,
                        }}
                      />
                    ))}
                    {note && (
                      <Chip
                        size="small"
                        label="Clear Note"
                        onClick={() => setNote("")}
                        sx={{ height: 20, fontSize: "9.8px", fontWeight: 700, cursor: "pointer", bgcolor: "#f1f5f9", color: "#64748b" }}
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
                      ? "नोट (हिंदी में लिखें या ऊपर से हिंदी नोट चुनें)..."
                      : "Note (optional message printed at the bottom of every Termwise Fee Demand Notice)"
                  }
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "6px",
                      fontSize: "11.2px",
                      bgcolor: noteInHindi ? "#fdfaff" : "#fff",
                      "& fieldset": { borderColor: noteInHindi ? "#d8b4fe" : "#cbd5e1" },
                      "&:hover fieldset": { borderColor: "#0d9488" },
                      "&.Mui-focused fieldset": { borderColor: "#0d9488", borderWidth: "1.5px" },
                    },
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Card>

      {/* ═══ 4. NOTICES PER PAGE + PRINT ACTIONS + DYNAMIC TERMWISE TABLE (NO PAGINATION) ═══ */}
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
            py: 1,
            display: "flex",
            flexWrap: "wrap",
            gap: 0.9,
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #e2e8f0",
            bgcolor: selectedIds.length > 0 ? "#f0fdfa" : "#fafbff",
          }}
        >
          <Stack direction="row" spacing={0.85} alignItems="center" flexWrap="wrap" useFlexGap>
            {/* Notices Per Page selector (Matches Screenshots!) */}
            <Stack direction="row" spacing={0.6} alignItems="center">
              <Typography sx={{ fontSize: "10.8px", fontWeight: 700, color: "#334155" }}>
                Notices Per Page:
              </Typography>
              <TextField
                select
                size="small"
                value={noticesPerPage}
                onChange={(e) => setNoticesPerPage(Number(e.target.value))}
                SelectProps={{ IconComponent: KeyboardArrowDown }}
                sx={{
                  width: 66,
                  "& .MuiOutlinedInput-root": {
                    height: 30,
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 700,
                    bgcolor: "#fff",
                    "& .MuiSelect-select": { py: "4px", px: "9px", fontSize: "11px" },
                  },
                }}
              >
                {[1, 2, 3, 4].map((n) => (
                  <MenuItem key={n} value={n} sx={{ fontSize: "11px" }}>{n}</MenuItem>
                ))}
              </TextField>
            </Stack>

            <Button
              size="small"
              variant="contained"
              disabled={selectedIds.length === 0}
              startIcon={<Print sx={{ fontSize: 14 }} />}
              onClick={() => openPreview("standard")}
              sx={{
                height: 30,
                px: 1.3,
                fontSize: "10.6px",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "6px",
                background: selectedIds.length > 0 ? "linear-gradient(135deg, #4f46e5, #2563eb)" : undefined,
                boxShadow: selectedIds.length > 0 ? "0 3px 10px rgba(79,70,229,0.3)" : "none",
              }}
            >
              Print Fee Demand Notice{selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
            </Button>

            <Button
              size="small"
              variant="contained"
              disabled={selectedIds.length === 0}
              startIcon={<ReceiptLong sx={{ fontSize: 14 }} />}
              onClick={() => openPreview("thermal")}
              sx={{
                height: 30,
                px: 1.3,
                fontSize: "10.6px",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "6px",
                background: selectedIds.length > 0 ? "linear-gradient(135deg, #0d9488, #059669)" : undefined,
                boxShadow: selectedIds.length > 0 ? "0 3px 10px rgba(13,148,136,0.3)" : "none",
              }}
            >
              Demand Notice with Thermal Print
            </Button>

            {visibleRows.length > 0 && (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setSelectedIds(visibleRows.filter((r) => r.balance > 0).map((r) => r._id))}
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
                  }}
                >
                  Select With Dues ({visibleRows.filter((r) => r.balance > 0).length})
                </Button>
                {selectedIds.length > 0 && (
                  <>
                    <Chip
                      size="small"
                      label={`Selected Balance: ${inr(selectedTotalBalance)}`}
                      sx={{ height: 22, fontSize: "10.2px", fontWeight: 800, bgcolor: "#fce7f3", color: "#be185d", border: "1px solid #f9a8d4" }}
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

          <TextField
            size="small"
            placeholder="Quick filter table..."
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ fontSize: 13, color: "#0d9488" }} />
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
              width: { xs: "100%", sm: 195 },
              "& .MuiOutlinedInput-root": {
                height: 29,
                borderRadius: "6px",
                fontSize: "10.6px",
                bgcolor: "#fff",
                "& input": { py: "3px", fontSize: "10.6px" },
              },
            }}
          />
        </Box>

        {/* Scrollable Termwise Table with Dynamic APRIL..MARCH Columns */}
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
                    px: 0.8,
                    whiteSpace: "nowrap",
                    borderBottom: "2px solid #99f6e4",
                  },
                }}
              >
                <TableCell padding="checkbox" sx={{ px: 0.5 }}>
                  <Checkbox
                    size="small"
                    checked={allChecked}
                    indeterminate={selectedIds.length > 0 && !allChecked}
                    onChange={toggleSelectAll}
                    disabled={visibleRows.length === 0}
                    sx={{ color: "#0d9488", "&.Mui-checked": { color: "#0d9488" } }}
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
                <TableCell align="right" sx={{ cursor: "pointer", color: "#047857 !important" }} onClick={() => toggleSort("totalPaid")}>
                  Total Paid {sortIcon("totalPaid")}
                </TableCell>
                <TableCell align="right" sx={{ cursor: "pointer", color: "#be123c !important" }} onClick={() => toggleSort("balance")}>
                  Balance {sortIcon("balance")}
                </TableCell>
                {termColumns.map((tCol, ti) => (
                  <TableCell key={tCol} align="right" sx={{ color: `${TERM_COL_COLORS[ti % TERM_COL_COLORS.length]} !important` }}>
                    {tCol}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {demandTermwiseLoading ? (
                <TableRow>
                  <TableCell colSpan={totalColCount} align="center" sx={{ py: 5.5 }}>
                    <CircularProgress size={24} sx={{ color: "#0d9488" }} />
                    <Typography sx={{ fontSize: "10.8px", color: "#64748b", mt: 0.8 }}>
                      Calculating term-wise fee balances...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !hasSearched || visibleRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={totalColCount} align="center" sx={{ py: 6 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        mx: "auto",
                        mb: 1,
                        borderRadius: "12px",
                        background: "linear-gradient(135deg, #f0fdfa, #eef2ff)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Inbox sx={{ fontSize: 26, color: "#0d9488" }} />
                    </Box>
                    <Typography sx={{ fontSize: "11.5px", color: "#475569", fontWeight: 700 }}>
                      {hasSearched ? "No matching students found" : "No Data"}
                    </Typography>
                    <Typography sx={{ fontSize: "10.3px", color: "#94a3b8", mt: 0.2 }}>
                      {hasSearched
                        ? "Try adjusting your class, section, term, or balance filters."
                        : "Select filters above and click Search to view term-wise fee dues."}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                visibleRows.map((row, idx) => {
                  const checked = selectedIds.includes(row._id);
                  const avBg = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
                  const termDetailMap = new Map((row.termDetails || []).map((td) => [td.term, td.detailsText]));

                  return (
                    <TableRow
                      key={row._id}
                      hover
                      sx={{
                        bgcolor: checked ? "#f0fdfa" : idx % 2 === 1 ? "#fafbff" : "#fff",
                        "&:hover": { bgcolor: checked ? "#ccfbf1" : "#f1f5ff" },
                        "& td": {
                          fontSize: "10.5px",
                          py: 0.6,
                          px: 0.8,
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
                          sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#0d9488" } }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.username}
                          sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: "4px" }}
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.65} alignItems="center">
                          <Avatar sx={{ width: 21, height: 21, fontSize: "9px", fontWeight: 800, background: avBg }}>
                            {initialsOf(row.name)}
                          </Avatar>
                          <Typography
                            component="span"
                            onClick={() => setStudentDetail(row)}
                            sx={{
                              fontSize: "10.6px",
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
                        <Chip size="small" label={row.className || "-"} sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                      </TableCell>
                      <TableCell>
                        {row.section ? (
                          <Chip size="small" label={row.section} sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1" }} />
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
                      {termColumns.map((tCol) => {
                        const val = Number(row.termBalances?.[tCol]) || 0;
                        const tip = termDetailMap.get(tCol) || "";
                        return (
                          <TableCell
                            key={tCol}
                            align="right"
                            sx={{
                              fontWeight: val > 0 ? 700 : 500,
                              color: val > 0 ? "#be123c" : "#94a3b8",
                              bgcolor: val > 0 ? "rgba(254,226,226,0.22)" : "inherit",
                            }}
                          >
                            {val > 0 && tip ? (
                              <Tooltip title={`${tCol}: ${tip}`}>
                                <span>{numFmt(val)}</span>
                              </Tooltip>
                            ) : (
                              numFmt(val)
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })
              )}
            </TableBody>

            {/* Sticky Grand Total Footer */}
            {hasSearched && visibleRows.length > 0 && (
              <TableFooter>
                <TableRow
                  sx={{
                    "& td": {
                      position: "sticky",
                      bottom: 0,
                      zIndex: 2,
                      fontSize: "10.4px",
                      fontWeight: 800,
                      bgcolor: "#f0fdfa",
                      color: "#134e4a",
                      borderTop: "2px solid #14b8a6",
                      py: 0.75,
                      px: 0.8,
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
                  {termColumns.map((tCol) => (
                    <TableCell key={tCol} align="right">
                      {numFmt(visibleTotals.termTotals[tCol] || 0)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </TableContainer>
      </Card>

      {/* ═══ STUDENT TERMWISE DETAIL MODAL ═══ */}
      <Dialog open={Boolean(studentDetail)} onClose={() => setStudentDetail(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #0d9488, #0284c7, #6366f1)" }} />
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
                <Chip size="small" label={`Adjustment: ${inr(studentDetail.adjustmentFee)}`} sx={{ fontSize: "10.3px", fontWeight: 700, bgcolor: "#f0fdfa", color: "#0f766e" }} />
                <Chip size="small" label={`Paid: ${inr(studentDetail.totalPaid)}`} sx={{ fontSize: "10.3px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                <Chip size="small" label={`Balance: ${inr(studentDetail.balance)}`} sx={{ fontSize: "10.3px", fontWeight: 800, bgcolor: "#ffe4e6", color: "#be123c" }} />
              </Stack>

              <TableContainer sx={{ maxHeight: 260, border: "1px solid #e2e8f0", borderRadius: "6px" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ "& th": { fontSize: "10.3px", fontWeight: 700, bgcolor: "#f8fafc" } }}>
                      <TableCell>Fee Term</TableCell>
                      <TableCell align="right">Balance</TableCell>
                      <TableCell>Fee Type Details</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(studentDetail.termDetails || []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center" sx={{ py: 2, fontSize: "10.8px", color: "#15803d", fontWeight: 700 }}>
                          All terms cleared (₹0 balance)!
                        </TableCell>
                      </TableRow>
                    ) : (
                      studentDetail.termDetails.map((td) => (
                        <TableRow key={td.term} sx={{ "& td": { fontSize: "10.5px", py: 0.55 } }}>
                          <TableCell sx={{ fontWeight: 700 }}>{td.term}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800, color: "#be123c" }}>{inr(td.balance)}</TableCell>
                          <TableCell sx={{ color: "#475569" }}>{td.detailsText}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0", flexWrap: "wrap", gap: 0.6 }}>
          <Button size="small" onClick={() => setStudentDetail(null)} sx={{ fontSize: "10.8px", textTransform: "none" }}>Close</Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Print sx={{ fontSize: 13 }} />}
            onClick={() => {
              const target = studentDetail;
              setStudentDetail(null);
              if (target) openPreview("standard", [target]);
            }}
            sx={{ fontSize: "10.8px", fontWeight: 700, textTransform: "none" }}
          >
            Preview A4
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
            sx={{ fontSize: "10.8px", fontWeight: 700, textTransform: "none" }}
          >
            Preview Thermal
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
            sx={{ fontSize: "10.8px", fontWeight: 700, textTransform: "none", background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}
          >
            Open Fee Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* ═══ LIVE PRINT PREVIEW MODAL (Bottom-Right Print Button) ═══ */}
      <Dialog
        open={Boolean(printPreview)}
        onClose={() => setPrintPreview(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden", height: "88vh", display: "flex", flexDirection: "column" } }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #0d9488, #4f46e5, #ec4899, #f97316)", flexShrink: 0 }} />
        <DialogTitle
          sx={{
            py: 1.05,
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
            <Print sx={{ fontSize: 17, color: "#0d9488" }} />
            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a" }}>
                {printPreview?.format === "thermal"
                  ? "Termwise Demand Notice Preview — Thermal Print (80mm)"
                  : "Termwise Fee Demand Notice Preview — Standard A4"}
              </Typography>
              <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                {printPreview?.students?.length || 0} student(s) selected
                {printPreview?.format === "standard" ? ` · ${printPreview?.noticesPerPage || 1} notice(s) per page` : " · 1 thermal slip per student"}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.7} alignItems="center" flexWrap="wrap" useFlexGap>
            {printPreview?.format === "standard" && (
              <TextField
                select
                size="small"
                value={printPreview.noticesPerPage || 1}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setNoticesPerPage(n);
                  setPrintPreview((prev) => (prev ? { ...prev, noticesPerPage: n } : prev));
                }}
                sx={{
                  width: 96,
                  "& .MuiOutlinedInput-root": {
                    height: 24,
                    fontSize: "10px",
                    fontWeight: 700,
                    borderRadius: "5px",
                    bgcolor: "#fff",
                    "& .MuiSelect-select": { py: "2px", px: "7px", fontSize: "10px" },
                  },
                }}
              >
                {[1, 2, 3, 4].map((n) => (
                  <MenuItem key={n} value={n} sx={{ fontSize: "10.5px" }}>{n} / page</MenuItem>
                ))}
              </TextField>
            )}

            {[
              { key: "standard", label: "Standard A4", color: "#4f46e5" },
              { key: "thermal", label: "Thermal 80mm", color: "#0d9488" },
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
            title="Termwise Fee Demand Notice Preview"
            srcDoc={previewHtml}
            style={{ width: "100%", height: "100%", border: "none", display: "block" }}
          />
        </DialogContent>

        <DialogActions
          sx={{
            px: 2,
            py: 1.15,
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
            sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", borderRadius: "6px", color: "#475569", borderColor: "#cbd5e1" }}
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
              fontSize: "11.2px",
              fontWeight: 800,
              textTransform: "none",
              borderRadius: "6px",
              background: "linear-gradient(135deg, #0d9488, #2563eb)",
              boxShadow: "0 3px 10px rgba(13,148,136,0.32)",
              "&:hover": { background: "linear-gradient(135deg, #0f766e, #1d4ed8)" },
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
          sx={{ fontSize: "11.5px", borderRadius: "6px" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
