import React, { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert, Autocomplete, Avatar, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Collapse, GlobalStyles, Grid, IconButton, InputAdornment, MenuItem, Pagination, Snackbar, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import {
  Add, CalendarMonth, CheckCircleOutline, ChevronRight, Clear, Close, Delete,
  DirectionsBus, Download, ExpandMore, HomeWork, Inbox, Inventory2,
  KeyboardArrowDown, Payment, Refresh, Remove, Search, Tune, UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  assignStudentFeeGroupPaymentThunk,
  clearPaymentDashboard,
  clearPaymentSearchResults,
  clearStudentFeeNotice,
  collectStudentFeePaymentThunk,
  createStudentFeeAdjustmentThunk,
  deleteStudentFeeAdjustmentThunk,
  deleteStudentFeeReceiptThunk,
  fetchStudentFeeOptions,
  fetchStudentInventoryBalanceThunk,
  fetchStudentPaymentDashboardThunk,
  purgeAllStudentFeeGroupsThunk,
  purgeStudentFeeHeadThunk,
  removeStudentFeeDetailThunk,
  searchPaymentStudentsThunk,
  setFeeDetailDueDateThunk,
  updateStudentFeeReceiptThunk,
} from "../../../state/studentFeeSlice";
import {
  CollectPaymentDialog,
  ConfirmActionDialog,
  EditReceiptDialog,
  FeeAdjustmentDialog,
  FeeCardDialog,
  InventoryBalanceDialog,
  PrintReceiptDialog,
  SetDueDateDialog,
} from "./FeePaymentDialogs";

/* ------------------------------------------------------------------ */
/* Design tokens: small fonts, minimal radius, multi-colour accents    */
/* ------------------------------------------------------------------ */
const R = "2px";
const ease = "all .2s cubic-bezier(.4,0,.2,1)";
const RAINBOW = "linear-gradient(90deg,#f97316,#ec4899,#8b5cf6,#3b82f6,#10b981,#06b6d4)";

const GRAD = {
  orange: "linear-gradient(135deg,#f97316,#ea580c)",
  sky: "linear-gradient(135deg,#0284c7,#06b6d4)",
  indigo: "linear-gradient(135deg,#4f46e5,#6366f1)",
  amber: "linear-gradient(135deg,#f59e0b,#ea580c)",
  purple: "linear-gradient(135deg,#9333ea,#ec4899)",
  teal: "linear-gradient(135deg,#0d9488,#10b981)",
  red: "linear-gradient(135deg,#ef4444,#e11d48)",
};

const STUDY_STATUS_OPTIONS = [
  { value: "CURRENTLY STUDYING", label: "CURRENTLY STUDYING" },
  { value: "DROPOUT", label: "DROPOUT" },
  { value: "PASSOUT", label: "PASSOUT" },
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

const compactFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: "11px",
    bgcolor: "#fff",
    height: 32,
    transition: ease,
    "& input": { py: "5px", px: "9px", fontSize: "11px" },
    "& .MuiSelect-select": { py: "5px", px: "9px", fontSize: "11px" },
    "& fieldset": { borderColor: "#c7d2fe" },
    "&:hover fieldset": { borderColor: "#6366f1" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,0.14)" },
    "&.Mui-focused fieldset": { borderColor: "#4f46e5", borderWidth: "1.5px" },
  },
  "& .MuiInputLabel-root": { fontSize: "11px" },
};

const PAY_STATUS_STYLE = {
  PAID: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  "PARTIALLY-PAID": { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" },
  "UN-PAID": { bg: "#ffe4e6", color: "#be123c", border: "#fda4af" },
};

const globalStyles = {
  "@keyframes fpFade": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
  "@keyframes fpShine": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
  ".fp-scroll::-webkit-scrollbar": { width: 7, height: 7 },
  ".fp-scroll::-webkit-scrollbar-thumb": { background: "#c7d2fe", borderRadius: 1 },
  "@media (prefers-reduced-motion: reduce)": { "*": { animation: "none !important", transition: "none !important" } },
};

/* shared sx builders */
const cardSx = (accent) => ({
  borderRadius: R,
  border: "1px solid #e2e8f0",
  borderTop: `3px solid ${accent}`,
  overflow: "hidden",
  bgcolor: "#fff",
  boxShadow: "0 2px 8px rgba(15,23,42,0.05)",
  transition: ease,
  animation: "fpFade .35s ease both",
  "&:hover": { boxShadow: "0 6px 18px rgba(15,23,42,0.08)" },
});

const gradBtn = (grad, extra = {}) => ({
  height: 26,
  px: 1.1,
  fontSize: "10.3px",
  fontWeight: 700,
  textTransform: "none",
  borderRadius: R,
  background: grad,
  boxShadow: "none",
  transition: ease,
  "&:hover": { filter: "brightness(1.08)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(15,23,42,0.18)" },
  "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
  ...extra,
});

const outlineBtn = (color, border, bg) => ({
  minWidth: 0,
  px: 0.85,
  py: 0.1,
  fontSize: "10px",
  fontWeight: 700,
  textTransform: "none",
  borderRadius: R,
  color,
  borderColor: border,
  bgcolor: bg,
  transition: ease,
  "&:hover": { bgcolor: bg, borderColor: color, transform: "translateY(-1px)" },
});

const headCells = (bg = "linear-gradient(90deg,#eef2ff,#fdf2f8)") => ({
  "& th": {
    fontSize: "10.5px",
    fontWeight: 700,
    background: bg,
    color: "#312e81",
    py: 0.75,
    whiteSpace: "nowrap",
    borderBottom: "2px solid #c7d2fe",
  },
});

const tableBox = { border: "1px solid #e2e8f0", borderRadius: R };

const expandBtnSx = (isExp) => ({
  width: 19,
  height: 19,
  borderRadius: R,
  border: "1px solid #fdba74",
  color: "#ea580c",
  bgcolor: isExp ? "#ffedd5" : "#fff7ed",
  transition: ease,
});

function EmptyBox({ text = "No Data" }) {
  return (
    <Box sx={{ py: 4.5, textAlign: "center", color: "#94a3b8" }}>
      <Inbox sx={{ fontSize: 34, opacity: 0.45, mb: 0.4 }} />
      <Typography sx={{ fontSize: "11px", fontWeight: 600, color: "#94a3b8" }}>{text}</Typography>
    </Box>
  );
}

EmptyBox.propTypes = {
  text: PropTypes.string,
};

function PanelHeader({ open, onToggle, title, gradient, chip }) {
  return (
    <Box
      onClick={onToggle}
      sx={{
        px: 1.5,
        py: 0.85,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: gradient,
        color: "#fff",
        userSelect: "none",
        transition: ease,
        "&:hover": { filter: "brightness(1.06)" },
      }}
    >
      <Stack direction="row" spacing={0.7} alignItems="center">
        {open ? <ExpandMore sx={{ fontSize: 17 }} /> : <ChevronRight sx={{ fontSize: 17 }} />}
        <Typography sx={{ fontSize: "12px", fontWeight: 800, letterSpacing: "0.02em" }}>{title}</Typography>
        {chip}
      </Stack>
    </Box>
  );
}

PanelHeader.propTypes = {
  open: PropTypes.bool,
  onToggle: PropTypes.func,
  title: PropTypes.string,
  gradient: PropTypes.string,
  chip: PropTypes.node,
};

const whiteChipSx = { height: 18, fontSize: "9.5px", fontWeight: 700, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R };

function StatTile({ label, value, color }) {
  return (
    <Box
      sx={{
        px: 1.1,
        py: 0.4,
        minWidth: 92,
        borderRadius: R,
        bgcolor: `${color}12`,
        borderLeft: `3px solid ${color}`,
        transition: ease,
        "&:hover": { bgcolor: `${color}1f` },
      }}
    >
      <Typography sx={{ fontSize: "9.5px", color: "#64748b", lineHeight: 1.2 }}>{label}</Typography>
      <Typography sx={{ fontSize: "12.5px", fontWeight: 800, color, lineHeight: 1.3 }}>{value}</Typography>
    </Box>
  );
}

StatTile.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  color: PropTypes.string,
};

export default function FeePayment() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { studentId: routeStudentId } = useParams();

  const {
    options,
    paymentSearchResults,
    paymentSearchLoading,
    paymentDashboard,
    paymentDashboardLoading,
    paymentActionSaving,
    inventoryBalanceData,
    inventoryBalanceLoading,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  // DB Sessions, Classes, Sections
  const sessionOptions = useMemo(() => options?.sessions || [], [options]);
  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);

  const [session, setSession] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState(routeStudentId || "");

  // Collapsible panels
  const [searchOpen, setSearchOpen] = useState(!routeStudentId);
  const [assignGroupOpen, setAssignGroupOpen] = useState(false);
  const [adjustedOpen, setAdjustedOpen] = useState(false);

  // Search Student state (By Student | By Due Date)
  const [searchMode, setSearchMode] = useState("student");
  const [dueDateFilter, setDueDateFilter] = useState(() => new Date().toISOString().slice(0, 10));
  const [filters, setFilters] = useState({
    username: "",
    classId: "",
    section: "",
    rollNo: "",
    studyStatus: "CURRENTLY STUDYING",
    admissionNo: "",
    search: "",
  });
  const [hasSearched, setHasSearched] = useState(false);
  const [studentSort, setStudentSort] = useState({ key: "rollNo", dir: "asc" });

  // Assign Fee Group selection
  const [selectedGroupsToAssign, setSelectedGroupsToAssign] = useState([]);

  // Receipts table state
  const [receiptSortDir, setReceiptSortDir] = useState(null);
  const [receiptPage, setReceiptPage] = useState(1);
  const [expandedReceipts, setExpandedReceipts] = useState({});
  const RECEIPTS_PER_PAGE = 6;

  // Fee Details expanded rows
  const [expandedDetails, setExpandedDetails] = useState({});

  // Modals state
  const [collectOpen, setCollectOpen] = useState(false);
  const [editReceipt, setEditReceipt] = useState(null);
  const [printReceipt, setPrintReceipt] = useState(null);
  const [feeCardOpen, setFeeCardOpen] = useState(false);
  const [adjustmentOpen, setAdjustmentOpen] = useState(false);
  const [dueDateTarget, setDueDateTarget] = useState(null);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    if (!options) dispatch(fetchStudentFeeOptions());
  }, [dispatch, options]);

  useEffect(() => {
    if (!session && sessionOptions.length > 0) {
      const current = sessionOptions.find((s) => s.isCurrent) || sessionOptions[0];
      setSession(current.value || current.label || "");
    }
  }, [session, sessionOptions]);

  const reloadDashboard = useCallback(
    (sid = selectedStudentId, sess = session) => {
      if (!sid) return;
      dispatch(fetchStudentPaymentDashboardThunk({ studentId: sid, session: sess }));
    },
    [dispatch, selectedStudentId, session]
  );

  useEffect(() => {
    if (selectedStudentId && session) {
      reloadDashboard(selectedStudentId, session);
    }
  }, [selectedStudentId, session, reloadDashboard]);

  useEffect(() => {
    if (routeStudentId && routeStudentId !== selectedStudentId) {
      setSelectedStudentId(routeStudentId);
      setSearchOpen(false);
    }
  }, [routeStudentId, selectedStudentId]);

  const handleSearchStudents = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    dispatch(
      searchPaymentStudentsThunk({
        mode: searchMode,
        session,
        ...(searchMode === "due_date" ? { dueDate: dueDateFilter } : {}),
        ...filters,
      })
    );
  };

  const handleSelectStudentForPayment = (studentRow) => {
    setSelectedStudentId(studentRow._id);
    setSelectedGroupsToAssign([]);
    setExpandedReceipts({});
    setExpandedDetails({});
    setReceiptPage(1);
    setSearchOpen(false);
  };

  const handleModeSwitch = (mode) => {
    setSearchMode(mode);
    setSearchOpen(true);
    setHasSearched(false);
    dispatch(clearPaymentSearchResults());
  };

  const toggleStudentSort = (key) => {
    setStudentSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  };

  const sortedStudents = useMemo(() => {
    const arr = [...(paymentSearchResults || [])];
    const { key, dir } = studentSort;
    arr.sort((a, b) => {
      const av = a?.[key] ?? "";
      const bv = b?.[key] ?? "";
      if (key === "rollNo") {
        const na = Number(av);
        const nb = Number(bv);
        if (Number.isFinite(na) && Number.isFinite(nb)) return dir === "asc" ? na - nb : nb - na;
      }
      return dir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [paymentSearchResults, studentSort]);

  const student = paymentDashboard?.student || null;
  const school = paymentDashboard?.school || null;
  const summary = paymentDashboard?.summary || {};
  const feeDetails = useMemo(() => paymentDashboard?.feeDetails || [], [paymentDashboard]);
  const adjustments = useMemo(() => paymentDashboard?.adjustments || [], [paymentDashboard]);
  const availableGroups = useMemo(() => paymentDashboard?.availableGroups || [], [paymentDashboard]);
  const feeTypes = useMemo(() => paymentDashboard?.feeTypes || [], [paymentDashboard]);

  const sortedReceipts = useMemo(() => {
    const arr = [...(paymentDashboard?.receipts || [])];
    if (receiptSortDir === "asc") arr.sort((a, b) => (a.amountPaid || 0) - (b.amountPaid || 0));
    else if (receiptSortDir === "desc") arr.sort((a, b) => (b.amountPaid || 0) - (a.amountPaid || 0));
    return arr;
  }, [paymentDashboard, receiptSortDir]);

  const pagedReceipts = useMemo(() => {
    const start = (receiptPage - 1) * RECEIPTS_PER_PAGE;
    return sortedReceipts.slice(start, start + RECEIPTS_PER_PAGE);
  }, [sortedReceipts, receiptPage]);

  const totalReceiptPages = Math.max(1, Math.ceil(sortedReceipts.length / RECEIPTS_PER_PAGE));

  // Action handlers
  const handleAssignGroups = async () => {
    if (!selectedStudentId || !selectedGroupsToAssign.length) return;
    const res = await dispatch(
      assignStudentFeeGroupPaymentThunk({
        studentId: selectedStudentId,
        session,
        groupIds: selectedGroupsToAssign.map((g) => g._id),
      })
    );
    if (!res.error) {
      setSelectedGroupsToAssign([]);
      reloadDashboard();
    }
  };

  const handleCollectPayment = async (payload) => {
    if (!selectedStudentId) return;
    const res = await dispatch(collectStudentFeePaymentThunk({ studentId: selectedStudentId, payload }));
    if (!res.error) {
      setCollectOpen(false);
      reloadDashboard();
    }
  };

  const handleEditReceiptSubmit = async (payload) => {
    if (!editReceipt?._id) return;
    const res = await dispatch(updateStudentFeeReceiptThunk({ receiptId: editReceipt._id, payload }));
    if (!res.error) {
      setEditReceipt(null);
      reloadDashboard();
    }
  };

  const handleSetDueDateSubmit = async (dueDate) => {
    if (!dueDateTarget?._id) return;
    const res = await dispatch(setFeeDetailDueDateThunk({ feeCollectionId: dueDateTarget._id, dueDate }));
    if (!res.error) {
      setDueDateTarget(null);
      reloadDashboard();
    }
  };

  const handleCreateAdjustment = async (payload) => {
    if (!selectedStudentId) return;
    const res = await dispatch(createStudentFeeAdjustmentThunk({ studentId: selectedStudentId, payload }));
    if (!res.error) {
      setAdjustmentOpen(false);
      setAdjustedOpen(true);
      reloadDashboard();
    }
  };

  const handleOpenInventoryBalance = () => {
    if (!selectedStudentId) return;
    setInventoryOpen(true);
    dispatch(fetchStudentInventoryBalanceThunk(selectedStudentId));
  };

  const executeConfirmedAction = async () => {
    if (!confirmState) return;
    let res;
    if (confirmState.type === "delete-receipt") {
      res = await dispatch(deleteStudentFeeReceiptThunk(confirmState.id));
    } else if (confirmState.type === "remove-fee-detail") {
      res = await dispatch(removeStudentFeeDetailThunk(confirmState.id));
    } else if (confirmState.type === "purge-transport") {
      res = await dispatch(purgeStudentFeeHeadThunk({ studentId: selectedStudentId, headType: "Transport", session }));
    } else if (confirmState.type === "purge-hostel") {
      res = await dispatch(purgeStudentFeeHeadThunk({ studentId: selectedStudentId, headType: "Hostel", session }));
    } else if (confirmState.type === "purge-all-groups") {
      res = await dispatch(purgeAllStudentFeeGroupsThunk({ studentId: selectedStudentId, session }));
    } else if (confirmState.type === "delete-adjustment") {
      res = await dispatch(deleteStudentFeeAdjustmentThunk(confirmState.id));
    }
    setConfirmState(null);
    if (res && !res.error) reloadDashboard();
  };

  const renderSortIcon = (colKey) => (
    <UnfoldMore
      sx={{
        fontSize: 12,
        ml: 0.25,
        verticalAlign: "middle",
        color: studentSort.key === colKey ? "#4f46e5" : "#94a3b8",
      }}
    />
  );

  const sortableTh = { cursor: "pointer", transition: ease, "&:hover": { color: "#4f46e5" } };
  const amountLeft = Number(summary.amountLeft || 0);

  const modeBtnSx = (active) => ({
    minHeight: 22,
    py: 0.2,
    px: 1.1,
    fontSize: "10.5px",
    fontWeight: 700,
    textTransform: "none",
    borderRadius: R,
    transition: ease,
    bgcolor: active ? "#fff" : "transparent",
    color: active ? "#ea580c" : "#fff",
    "&:hover": { bgcolor: active ? "#fff" : "rgba(255,255,255,0.16)" },
  });

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        pt: { xs: 1, md: 1.5 },
        px: "20px",
        boxSizing: "border-box",
        width: "100%",
        background:
          "radial-gradient(circle at 8% 4%, rgba(99,102,241,0.08), transparent 36%), radial-gradient(circle at 92% 6%, rgba(236,72,153,0.08), transparent 34%), radial-gradient(circle at 50% 95%, rgba(16,185,129,0.07), transparent 40%), #f6f8fc",
      }}
    >
      <GlobalStyles styles={globalStyles} />

      {/* Top Rainbow Accent Bar */}
      <Box
        sx={{
          height: 4,
          borderRadius: R,
          background: RAINBOW,
          backgroundSize: "200% 100%",
          animation: "fpShine 6s linear infinite",
          mb: 1.2,
        }}
      />

      {/* Compact Top Page Strip: Title + Quick Stats + Session */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={1}
        sx={{ mb: 1.2 }}
      >
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Box
            sx={{
              px: 1.2,
              py: 0.45,
              borderRadius: R,
              background: "linear-gradient(135deg,#4f46e5,#ec4899)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: 0.7,
              boxShadow: "0 3px 10px rgba(79,70,229,0.22)",
            }}
          >
            <Payment sx={{ fontSize: 15 }} />
            <Typography sx={{ fontSize: "12px", fontWeight: 800, letterSpacing: "0.04em" }}>FEE PAYMENT</Typography>
          </Box>
          {student && (
            <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap sx={{ animation: "fpFade .3s ease both" }}>
              <StatTile label="Total Fee" value={inr(summary.totalFee)} color="#4f46e5" />
              <StatTile label="Paid" value={inr(summary.totalPaid)} color="#059669" />
              <StatTile label="Amount Left" value={inr(summary.amountLeft)} color={amountLeft > 0 ? "#e11d48" : "#059669"} />
            </Stack>
          )}
        </Stack>

        <Stack direction="row" spacing={0.8} alignItems="center">
          <TextField
            select
            size="small"
            value={session}
            onChange={(e) => setSession(e.target.value)}
            sx={{ minWidth: 132, ...compactFieldSx }}
            SelectProps={{ displayEmpty: true, IconComponent: KeyboardArrowDown }}
          >
            {sessionOptions.map((s) => (
              <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px" }}>
                {s.label} {s.isCurrent ? "★" : ""}
              </MenuItem>
            ))}
          </TextField>
          {student && (
            <Tooltip title="Clear selected student">
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  setSelectedStudentId("");
                  dispatch(clearPaymentDashboard());
                  setSearchOpen(true);
                }}
                sx={{
                  height: 32,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: R,
                  borderColor: "#c7d2fe",
                  color: "#4f46e5",
                  px: 1.1,
                  transition: ease,
                  "&:hover": { bgcolor: "#eef2ff", borderColor: "#4f46e5" },
                }}
              >
                Change Student
              </Button>
            </Tooltip>
          )}
        </Stack>
      </Stack>

      {/* ═══ 1. COLLAPSIBLE SEARCH STUDENT BAR (By Student | By Due Date) ═══ */}
      <Card elevation={0} sx={{ ...cardSx("#f97316"), mb: 1.4 }}>
        <Box
          onClick={() => setSearchOpen((v) => !v)}
          sx={{
            px: 1.6,
            py: 0.9,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg,#f97316 0%,#ef4444 52%,#ec4899 100%)",
            color: "#fff",
            userSelect: "none",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center">
            {searchOpen ? <ExpandMore sx={{ fontSize: 18 }} /> : <ChevronRight sx={{ fontSize: 18 }} />}
            <Typography sx={{ fontSize: "12.5px", fontWeight: 800, letterSpacing: "0.02em" }}>Search Student</Typography>
            {hasSearched && <Chip size="small" label={`${sortedStudents.length} found`} sx={{ ...whiteChipSx, height: 19 }} />}
          </Stack>

          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            onClick={(e) => e.stopPropagation()}
            sx={{ bgcolor: "rgba(255,255,255,0.18)", p: 0.3, borderRadius: R }}
          >
            <Button size="small" onClick={() => handleModeSwitch("student")} sx={modeBtnSx(searchMode === "student")}>
              By Student
            </Button>
            <Button size="small" onClick={() => handleModeSwitch("due_date")} sx={modeBtnSx(searchMode === "due_date")}>
              By Due Date
            </Button>
          </Stack>
        </Box>

        <Collapse in={searchOpen} timeout={280}>
          <Box component="form" onSubmit={handleSearchStudents} sx={{ p: 1.5, bgcolor: "#fff" }}>
            <Grid container spacing={1.1} sx={{ mb: 1.2 }}>
              {searchMode === "student" ? (
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Username"
                    value={filters.username}
                    onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))}
                    sx={compactFieldSx}
                  />
                </Grid>
              ) : (
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="Due Up To Date"
                    InputLabelProps={{ shrink: true }}
                    value={dueDateFilter}
                    onChange={(e) => setDueDateFilter(e.target.value)}
                    sx={compactFieldSx}
                  />
                </Grid>
              )}

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={filters.classId}
                  onChange={(e) => setFilters((p) => ({ ...p, classId: e.target.value }))}
                  SelectProps={{
                    displayEmpty: true,
                    IconComponent: KeyboardArrowDown,
                    renderValue: (val) => {
                      if (!val) return <span style={{ color: "#94a3b8" }}>Class</span>;
                      const found = classOptions.find((c) => c.value === val);
                      return found?.label || val;
                    },
                  }}
                  sx={compactFieldSx}
                >
                  <MenuItem value="" sx={{ fontSize: "11px" }}>All Classes</MenuItem>
                  {classOptions.map((c) => (
                    <MenuItem key={c.value} value={c.value} sx={{ fontSize: "11px" }}>{c.label}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={filters.section}
                  onChange={(e) => setFilters((p) => ({ ...p, section: e.target.value }))}
                  SelectProps={{
                    displayEmpty: true,
                    IconComponent: KeyboardArrowDown,
                    renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>Section</span>,
                  }}
                  sx={compactFieldSx}
                >
                  <MenuItem value="" sx={{ fontSize: "11px" }}>All Sections</MenuItem>
                  {sectionOptions.map((sec) => (
                    <MenuItem key={sec.value} value={sec.value} sx={{ fontSize: "11px" }}>{sec.label}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Roll No."
                  value={filters.rollNo}
                  onChange={(e) => setFilters((p) => ({ ...p, rollNo: e.target.value }))}
                  sx={compactFieldSx}
                />
              </Grid>

              {/* Row 2 */}
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={filters.studyStatus}
                  onChange={(e) => setFilters((p) => ({ ...p, studyStatus: e.target.value }))}
                  SelectProps={{
                    displayEmpty: true,
                    IconComponent: KeyboardArrowDown,
                    renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>All Status</span>,
                  }}
                  InputProps={{
                    endAdornment: filters.studyStatus ? (
                      <InputAdornment position="end" sx={{ mr: 1.6 }}>
                        <IconButton
                          size="small"
                          edge="end"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={() => setFilters((p) => ({ ...p, studyStatus: "" }))}
                          sx={{ p: 0.2 }}
                        >
                          <Clear sx={{ fontSize: 12 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={compactFieldSx}
                >
                  <MenuItem value="" sx={{ fontSize: "11px" }}>ALL STUDENTS</MenuItem>
                  {STUDY_STATUS_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: "11px" }}>{opt.label}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Admission No."
                  value={filters.admissionNo}
                  onChange={(e) => setFilters((p) => ({ ...p, admissionNo: e.target.value }))}
                  sx={compactFieldSx}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search"
                  value={filters.search}
                  onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                  sx={compactFieldSx}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Button
                  type="submit"
                  fullWidth
                  size="small"
                  variant="contained"
                  disabled={paymentSearchLoading}
                  startIcon={paymentSearchLoading ? <CircularProgress size={12} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                  sx={gradBtn(GRAD.orange, { height: 32, fontSize: "11.5px", boxShadow: "0 2px 8px rgba(249,115,22,0.28)" })}
                >
                  Search
                </Button>
              </Grid>
            </Grid>

            {/* Student Search Table */}
            <TableContainer className="fp-scroll" sx={{ maxHeight: 310, ...tableBox }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={headCells()}>
                    <TableCell>S.no</TableCell>
                    <TableCell sx={sortableTh} onClick={() => toggleStudentSort("username")}>
                      Username {renderSortIcon("username")}
                    </TableCell>
                    <TableCell sx={sortableTh} onClick={() => toggleStudentSort("className")}>
                      Class {renderSortIcon("className")}
                    </TableCell>
                    <TableCell sx={sortableTh} onClick={() => toggleStudentSort("section")}>
                      Section {renderSortIcon("section")}
                    </TableCell>
                    <TableCell sx={sortableTh} onClick={() => toggleStudentSort("rollNo")}>
                      Roll No {renderSortIcon("rollNo")}
                    </TableCell>
                    <TableCell sx={sortableTh} onClick={() => toggleStudentSort("name")}>
                      Name {renderSortIcon("name")}
                    </TableCell>
                    <TableCell>Father Name</TableCell>
                    <TableCell>Contact No.</TableCell>
                    <TableCell>Admission No.</TableCell>
                    {searchMode === "due_date" && <TableCell align="right">Due Amount</TableCell>}
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paymentSearchLoading ? (
                    <TableRow>
                      <TableCell colSpan={searchMode === "due_date" ? 11 : 10} align="center" sx={{ py: 4 }}>
                        <CircularProgress size={22} />
                      </TableCell>
                    </TableRow>
                  ) : !hasSearched || sortedStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={searchMode === "due_date" ? 11 : 10}>
                        <EmptyBox text={hasSearched ? "No students match these filters" : "Use the filters above and press Search"} />
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedStudents.map((st, idx) => (
                      <TableRow
                        key={st._id}
                        hover
                        onClick={() => handleSelectStudentForPayment(st)}
                        sx={{
                          cursor: "pointer",
                          transition: ease,
                          bgcolor: selectedStudentId === st._id ? "#eef2ff" : idx % 2 === 1 ? "#fafbff" : "#fff",
                          boxShadow: selectedStudentId === st._id ? "inset 3px 0 0 #6366f1" : "none",
                          "&:hover": { bgcolor: "#eef2ff !important" },
                          "& td": { fontSize: "10.8px", py: 0.6, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                        }}
                      >
                        <TableCell sx={{ color: "#64748b", fontWeight: 600 }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#4338ca" }}>{st.username}</TableCell>
                        <TableCell>
                          <Chip size="small" label={st.className || "-"} sx={{ height: 18, fontSize: "10px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce", borderRadius: R }} />
                        </TableCell>
                        <TableCell>
                          <Chip size="small" label={st.section || "-"} sx={{ height: 18, fontSize: "10px", fontWeight: 700, bgcolor: "#fce7f3", color: "#be185d", borderRadius: R }} />
                        </TableCell>
                        <TableCell>{st.rollNo || "-"}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: st.source === "admission" ? "#2563eb" : "#1e293b" }}>
                          {st.source === "admission" ? (
                            <Box
                              component="span"
                              onClick={(e) => { e.stopPropagation(); navigate(`/school/students/admission/view/${st._id}`); }}
                              sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                            >
                              {st.name}
                            </Box>
                          ) : st.name}
                        </TableCell>
                        <TableCell sx={{ color: "#475569" }}>{st.fatherName || "-"}</TableCell>
                        <TableCell sx={{ color: "#475569" }}>{st.contactNo || "-"}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#0f766e" }}>{st.admissionNo || "-"}</TableCell>
                        {searchMode === "due_date" && (
                          <TableCell align="right" sx={{ fontWeight: 800, color: "#dc2626" }}>
                            {inr(st.dueByDateAmount || st.amountLeft)}
                          </TableCell>
                        )}
                        <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleSelectStudentForPayment(st)}
                            sx={{ ...outlineBtn("#15803d", "#4ade80", "#f0fdf4"), minHeight: 22, px: 1.1, fontSize: "10.5px" }}
                          >
                            Payment
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Collapse>
      </Card>

      {/* ═══ 2. SELECTED STUDENT PROFILE BANNER ═══ */}
      {selectedStudentId && (
        <Card
          elevation={0}
          sx={{
            ...cardSx("#6366f1"),
            mb: 1.4,
            p: 1.4,
            border: "1px solid #c7d2fe",
            borderTop: "3px solid #6366f1",
            background: "linear-gradient(135deg,#ffffff 0%,#f5f3ff 55%,#ecfeff 100%)",
          }}
        >
          {paymentDashboardLoading && !student ? (
            <Stack direction="row" spacing={1.2} alignItems="center" sx={{ py: 1 }}>
              <CircularProgress size={18} />
              <Typography sx={{ fontSize: "11px", color: "#64748b" }}>Loading student fee ledger...</Typography>
            </Stack>
          ) : student ? (
            <Grid container spacing={1.2} alignItems="center">
              <Grid item xs={12} md="auto">
                <Avatar
                  src={student.photo || undefined}
                  variant="rounded"
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: R,
                    fontSize: "15px",
                    fontWeight: 800,
                    background: "linear-gradient(135deg,#6366f1,#ec4899)",
                    border: "2px solid #fff",
                    boxShadow: "0 2px 8px rgba(99,102,241,0.3)",
                  }}
                >
                  {initialsOf(student.name)}
                </Avatar>
              </Grid>

              <Grid item xs={6} sm={3} md={2.6}>
                <Typography sx={{ fontSize: "11px", color: "#475569" }}>
                  <b>Name:</b>{" "}
                  <Box component="span" sx={{ fontWeight: 800, color: "#ea580c" }}>{student.name}</Box>
                </Typography>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}><b>Roll No:</b> {student.rollNo || "-"}</Typography>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}><b>Admission No:</b> {student.admissionNo || "-"}</Typography>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}>
                  <b>Student Type:</b>{" "}
                  <Chip size="small" label={student.studentType || "NONE"} sx={{ height: 17, fontSize: "9.5px", fontWeight: 700, bgcolor: "#e0e7ff", color: "#4338ca", borderRadius: R }} />
                </Typography>
              </Grid>

              <Grid item xs={6} sm={3} md={2.4}>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}>
                  <b>Class:</b>{" "}
                  <Box component="span" sx={{ fontWeight: 700, color: "#7c3aed" }}>{student.className || "-"}</Box>
                </Typography>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}><b>Section:</b> {student.section || "-"}</Typography>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}><b>Father:</b> {student.fatherName || "-"}</Typography>
              </Grid>

              <Grid item xs={6} sm={3} md={2.6}>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}><b>Contact:</b> {student.contactNo || "-"}</Typography>
                <Typography sx={{ fontSize: "11px", color: "#475569" }}>
                  <b>Amount Left:</b>{" "}
                  <Box
                    component="span"
                    sx={{
                      fontWeight: 800,
                      color: amountLeft > 0 ? "#dc2626" : "#059669",
                      bgcolor: amountLeft > 0 ? "#fee2e2" : "#dcfce7",
                      px: 0.7,
                      py: 0.1,
                      borderRadius: R,
                    }}
                  >
                    {amountLeft.toLocaleString("en-IN")}
                  </Box>
                </Typography>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}><b>Folio No:</b> {student.folioNo || student.admissionNo || "-"}</Typography>
              </Grid>

              <Grid item xs={6} sm={3} md={2.6}>
                <Typography sx={{ fontSize: "10.8px", color: "#475569" }}><b>Address:</b> {student.address || "-"}</Typography>
              </Grid>

              <Grid item xs={12} md="auto" sx={{ ml: "auto" }}>
                <Button
                  size="small"
                  variant="contained"
                  disabled={paymentDashboardLoading}
                  startIcon={paymentDashboardLoading ? <CircularProgress size={12} color="inherit" /> : <Refresh sx={{ fontSize: 14 }} />}
                  onClick={() => reloadDashboard()}
                  sx={gradBtn(GRAD.orange, { height: 28 })}
                >
                  Refresh
                </Button>
              </Grid>
            </Grid>
          ) : null}
        </Card>
      )}

      {!selectedStudentId && (
        <Alert severity="info" sx={{ mb: 1.4, fontSize: "11px", py: 0, borderRadius: R, animation: "fpFade .3s ease both" }}>
          Search and pick a student above to see fees, receipts and adjustments.
        </Alert>
      )}

      {/* ═══ 3. MAIN 2-COLUMN WORKSPACE ═══ */}
      <Grid container spacing={1.5} alignItems="flex-start">
        {/* ─── LEFT COLUMN ─── */}
        <Grid item xs={12} lg={5.6}>
          <Stack spacing={1.4}>
            {/* Collapsible Assign Fee Group */}
            <Card elevation={0} sx={cardSx("#a855f7")}>
              <PanelHeader
                open={assignGroupOpen}
                onToggle={() => setAssignGroupOpen((v) => !v)}
                title="Assign Fee Group"
                gradient="linear-gradient(90deg,#7c3aed 0%,#a855f7 55%,#ec4899 100%)"
                chip={student ? <Chip size="small" label={`${availableGroups.filter((g) => !g.alreadyAssigned).length} available`} sx={whiteChipSx} /> : null}
              />
              <Collapse in={assignGroupOpen} timeout={280}>
                <Box sx={{ p: 1.4, bgcolor: "#fff" }}>
                  {!student ? (
                    <Typography sx={{ fontSize: "11px", color: "#94a3b8" }}>Select a student above to assign fee groups.</Typography>
                  ) : (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Autocomplete
                        multiple
                        size="small"
                        fullWidth
                        disableCloseOnSelect
                        options={availableGroups}
                        value={selectedGroupsToAssign}
                        onChange={(_, val) => setSelectedGroupsToAssign(val)}
                        getOptionLabel={(opt) => `${opt.name} — ${opt.feeTerm} (${inr(opt.totalAmount)})`}
                        getOptionDisabled={(opt) => Boolean(opt.alreadyAssigned)}
                        isOptionEqualToValue={(a, b) => a._id === b._id}
                        renderOption={(props, opt, { selected }) => (
                          <li {...props} key={opt._id} style={{ fontSize: "11px", padding: "3px 8px" }}>
                            <Checkbox size="small" checked={selected || opt.alreadyAssigned} disabled={opt.alreadyAssigned} sx={{ p: 0.3, mr: 0.6 }} />
                            <Box sx={{ flex: 1 }}>
                              <b>{opt.name}</b> · {opt.feeTerm} ({inr(opt.totalAmount)})
                            </Box>
                            {opt.alreadyAssigned && (
                              <Chip size="small" label="Assigned" sx={{ height: 17, fontSize: "9px", bgcolor: "#dcfce7", color: "#15803d", borderRadius: R }} />
                            )}
                          </li>
                        )}
                        renderTags={(val, getTagProps) =>
                          val.map((opt, idx) => (
                            <Chip
                              {...getTagProps({ index: idx })}
                              key={opt._id}
                              size="small"
                              label={`${opt.feeTerm}`}
                              sx={{ height: 20, fontSize: "10px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce", borderRadius: R }}
                            />
                          ))
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Please select Fee Group!"
                            sx={{
                              "& .MuiOutlinedInput-root": { borderRadius: R, fontSize: "11px", py: "2px", bgcolor: "#fff", "& fieldset": { borderColor: "#d8b4fe" } },
                            }}
                          />
                        )}
                      />
                      <Button
                        size="small"
                        variant="contained"
                        disabled={paymentActionSaving || selectedGroupsToAssign.length === 0}
                        onClick={handleAssignGroups}
                        startIcon={<Add sx={{ fontSize: 15 }} />}
                        sx={gradBtn(GRAD.orange, { height: 34, px: 1.6, fontSize: "11px", flexShrink: 0 })}
                      >
                        Add
                      </Button>
                    </Stack>
                  )}
                </Box>
              </Collapse>
            </Card>

            {/* FEE PAYMENT RECEIPTS CARD */}
            <Card elevation={0} sx={{ ...cardSx("#10b981"), p: 1.4 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={0.8} sx={{ mb: 1.2 }}>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#059669", letterSpacing: "0.03em" }}>RECEIPTS</Typography>
                  {sortedReceipts.length > 0 && (
                    <Chip size="small" label={`${sortedReceipts.length} receipt(s)`} sx={{ height: 19, fontSize: "10px", fontWeight: 700, bgcolor: "#ecfdf5", color: "#047857", borderRadius: R }} />
                  )}
                </Stack>

                {student && (
                  <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap>
                    <Button size="small" variant="contained" startIcon={<Inventory2 sx={{ fontSize: 13 }} />} onClick={handleOpenInventoryBalance} sx={gradBtn(GRAD.sky)}>
                      Check Inventory Balance
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<Payment sx={{ fontSize: 13 }} />}
                      onClick={() => setCollectOpen(true)}
                      sx={gradBtn(GRAD.orange, { px: 1.2, boxShadow: "0 2px 6px rgba(249,115,22,0.28)" })}
                    >
                      Proceed To Payment
                    </Button>
                  </Stack>
                )}
              </Stack>

              <TableContainer className="fp-scroll" sx={tableBox}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={headCells("linear-gradient(90deg,#ecfdf5,#eff6ff)")}>
                      <TableCell sx={{ width: 30, px: 0.6 }} />
                      <TableCell>Receipt No</TableCell>
                      <TableCell>User</TableCell>
                      <TableCell sx={sortableTh} onClick={() => setReceiptSortDir((d) => (d === "desc" ? "asc" : "desc"))}>
                        Amount Paid <UnfoldMore sx={{ fontSize: 12, verticalAlign: "middle", color: receiptSortDir ? "#4f46e5" : "#94a3b8" }} />
                      </TableCell>
                      <TableCell>Fee Discount</TableCell>
                      <TableCell>Date Paid</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pagedReceipts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7}><EmptyBox text="No receipts yet" /></TableCell>
                      </TableRow>
                    ) : (
                      pagedReceipts.map((rec, ri) => {
                        const isExp = Boolean(expandedReceipts[rec._id]);
                        return (
                          <Fragment key={rec._id}>
                            <TableRow hover sx={{ bgcolor: ri % 2 ? "#fafffe" : "#fff", transition: ease, "& td": { fontSize: "10.8px", py: 0.6, whiteSpace: "nowrap" } }}>
                              <TableCell sx={{ px: 0.6 }}>
                                <IconButton size="small" onClick={() => setExpandedReceipts((p) => ({ ...p, [rec._id]: !p[rec._id] }))} sx={expandBtnSx(isExp)}>
                                  {isExp ? <Remove sx={{ fontSize: 12 }} /> : <Add sx={{ fontSize: 12 }} />}
                                </IconButton>
                              </TableCell>
                              <TableCell sx={{ fontWeight: 800, color: "#4338ca" }}>{rec.receiptNo}</TableCell>
                              <TableCell sx={{ color: "#475569", fontWeight: 600 }}>{rec.collectedByUser || "ADMIN"}</TableCell>
                              <TableCell sx={{ fontWeight: 800, color: "#059669" }}>{Number(rec.amountPaid || 0).toLocaleString("en-IN")}</TableCell>
                              <TableCell sx={{ color: "#7c3aed", fontWeight: 600 }}>{Number(rec.feeDiscount || 0).toLocaleString("en-IN")}</TableCell>
                              <TableCell>{fmtDate(rec.datePaid)}</TableCell>
                              <TableCell align="center">
                                <Stack direction="row" spacing={0.5} justifyContent="center">
                                  <Button size="small" variant="outlined" onClick={() => setEditReceipt(rec)} sx={outlineBtn("#15803d", "#86efac", "#f0fdf4")}>
                                    Edit
                                  </Button>
                                  <Button
                                    size="small"
                                    variant="contained"
                                    onClick={() =>
                                      setConfirmState({
                                        type: "delete-receipt",
                                        id: rec._id,
                                        title: `Delete Receipt #${rec.receiptNo}?`,
                                        message: `Deleting this receipt of ${inr(rec.amountPaid)} will revert the paid amount back to the student's Fee Balance.`,
                                        confirmLabel: "Delete Receipt",
                                        color: "#dc2626",
                                      })
                                    }
                                    sx={{ ...outlineBtn("#fff", "#ef4444", "#ef4444"), boxShadow: "none", "&:hover": { bgcolor: "#dc2626" } }}
                                  >
                                    Delete
                                  </Button>
                                  <Button size="small" variant="outlined" onClick={() => setPrintReceipt(rec)} sx={outlineBtn("#0284c7", "#7dd3fc", "#f0f9ff")}>
                                    Print
                                  </Button>
                                </Stack>
                              </TableCell>
                            </TableRow>
                            {isExp && (
                              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                                <TableCell colSpan={7} sx={{ py: 0.9, px: 1.5 }}>
                                  <Stack spacing={0.6}>
                                    <Stack direction="row" spacing={1.2} flexWrap="wrap" useFlexGap sx={{ fontSize: "10.3px", color: "#475569" }}>
                                      <span><b>Mode:</b> {rec.paymentMode || "Cash"}</span>
                                      {rec.transactionId && <span><b>Ref:</b> {rec.transactionId}</span>}
                                      {rec.fineAmount > 0 && <span><b>Fine:</b> {inr(rec.fineAmount)}</span>}
                                      {rec.remarks && <span><b>Remarks:</b> {rec.remarks}</span>}
                                    </Stack>
                                    {(rec.allocations || []).length > 0 && (
                                      <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                                        {rec.allocations.map((a, ai) => (
                                          <Chip
                                            key={ai}
                                            size="small"
                                            label={`${a.groupName} (${a.term}): Paid ${inr(a.paidAmount)}${a.discountAmount > 0 ? ` · Disc ${inr(a.discountAmount)}` : ""}`}
                                            sx={{ height: 20, fontSize: "10px", fontWeight: 600, bgcolor: "#eef2ff", color: "#3730a3", borderRadius: R }}
                                          />
                                        ))}
                                      </Stack>
                                    )}
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            )}
                          </Fragment>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {sortedReceipts.length > 0 && (
                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
                  <Pagination
                    size="small"
                    shape="rounded"
                    count={totalReceiptPages}
                    page={receiptPage}
                    onChange={(_, p) => setReceiptPage(p)}
                    sx={{
                      "& .MuiPaginationItem-root": { fontSize: "10.5px", minWidth: 24, height: 24, borderRadius: R },
                      "& .Mui-selected": { bgcolor: "#10b981 !important", color: "#fff" },
                    }}
                  />
                </Stack>
              )}
            </Card>
          </Stack>
        </Grid>

        {/* ─── RIGHT COLUMN ─── */}
        <Grid item xs={12} lg={6.4}>
          <Stack spacing={1.4}>
            {/* Collapsible Adjusted Fee Details */}
            <Card elevation={0} sx={cardSx("#0284c7")}>
              <PanelHeader
                open={adjustedOpen}
                onToggle={() => setAdjustedOpen((v) => !v)}
                title="Adjusted Fee Details"
                gradient="linear-gradient(90deg,#0d9488 0%,#0284c7 55%,#4f46e5 100%)"
                chip={adjustments.length > 0 ? <Chip size="small" label={`${adjustments.length} item(s)`} sx={whiteChipSx} /> : null}
              />
              <Collapse in={adjustedOpen} timeout={280}>
                <Box sx={{ p: 1.2, bgcolor: "#fff" }}>
                  <TableContainer className="fp-scroll" sx={tableBox}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={headCells("linear-gradient(90deg,#f0fdfa,#eff6ff)")}>
                          <TableCell>Fee Term</TableCell>
                          <TableCell>Fee Type</TableCell>
                          <TableCell>Adjusted Fee</TableCell>
                          <TableCell>Description</TableCell>
                          <TableCell align="center">Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {adjustments.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5}><EmptyBox text="No adjustments" /></TableCell>
                          </TableRow>
                        ) : (
                          adjustments.map((adj) => (
                            <TableRow key={adj._id} hover sx={{ "& td": { fontSize: "10.6px", py: 0.55 } }}>
                              <TableCell sx={{ fontWeight: 700 }}>{adj.feeTerm || "-"}</TableCell>
                              <TableCell>{adj.feeType || "General"}</TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={`${adj.adjustmentType === "Debit" ? "+" : "-"}${inr(adj.amount)}`}
                                  sx={{
                                    height: 19,
                                    fontSize: "10px",
                                    fontWeight: 700,
                                    borderRadius: R,
                                    bgcolor: adj.adjustmentType === "Debit" ? "#fee2e2" : "#dcfce7",
                                    color: adj.adjustmentType === "Debit" ? "#b91c1c" : "#15803d",
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ color: "#475569" }}>{adj.description || adj.reason || "-"}</TableCell>
                              <TableCell align="center">
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() =>
                                    setConfirmState({
                                      type: "delete-adjustment",
                                      id: adj._id,
                                      title: "Remove Fee Adjustment?",
                                      message: `This will remove the ${adj.adjustmentType} adjustment of ${inr(adj.amount)} and restore the original balance.`,
                                      confirmLabel: "Remove",
                                      color: "#dc2626",
                                    })
                                  }
                                  sx={outlineBtn("#dc2626", "#fca5a5", "#fef2f2")}
                                >
                                  Remove
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Collapse>
            </Card>

            {/* FEE DETAILS CARD */}
            <Card elevation={0} sx={{ ...cardSx("#ec4899"), p: 1.4 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#be185d", letterSpacing: "0.03em", mb: 0.9 }}>FEE DETAILS</Typography>

              <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap sx={{ mb: 1.2 }}>
                <Button size="small" variant="contained" disabled={!student} startIcon={<Download sx={{ fontSize: 13 }} />} onClick={() => setFeeCardOpen(true)} sx={gradBtn(GRAD.indigo)}>
                  Fee Card
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!student || feeDetails.length === 0}
                  startIcon={<DirectionsBus sx={{ fontSize: 13 }} />}
                  onClick={() =>
                    setConfirmState({
                      type: "purge-transport",
                      title: "Purge Transport Fee?",
                      message: `Remove all unpaid Transport fee components for ${student?.name} in session ${session}?`,
                      confirmLabel: "Purge Transport",
                      color: "#d97706",
                    })
                  }
                  sx={gradBtn(GRAD.amber)}
                >
                  Purge Transport
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!student || feeDetails.length === 0}
                  startIcon={<HomeWork sx={{ fontSize: 13 }} />}
                  onClick={() =>
                    setConfirmState({
                      type: "purge-hostel",
                      title: "Purge Hostel Fee?",
                      message: `Remove all unpaid Hostel fee components for ${student?.name} in session ${session}?`,
                      confirmLabel: "Purge Hostel",
                      color: "#9333ea",
                    })
                  }
                  sx={gradBtn(GRAD.purple)}
                >
                  Purge Hostel
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!student || feeDetails.length === 0}
                  startIcon={<Tune sx={{ fontSize: 13 }} />}
                  onClick={() => setAdjustmentOpen(true)}
                  sx={gradBtn(GRAD.teal)}
                >
                  Fee Adjustment
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!student || feeDetails.length === 0}
                  startIcon={<Delete sx={{ fontSize: 13 }} />}
                  onClick={() =>
                    setConfirmState({
                      type: "purge-all-groups",
                      title: "Purge All Unpaid Fee Groups?",
                      message: `All unpaid fee groups for ${student?.name} in session ${session} will be removed. Partially or fully paid terms will remain safe.`,
                      confirmLabel: "Purge All Fee Groups",
                      color: "#dc2626",
                    })
                  }
                  sx={gradBtn(GRAD.red)}
                >
                  Purge All Fee Groups
                </Button>
              </Stack>

              <TableContainer className="fp-scroll" sx={{ maxHeight: 460, ...tableBox }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow sx={headCells("linear-gradient(90deg,#fdf2f8,#eef2ff)")}>
                      <TableCell sx={{ width: 30, px: 0.6 }} />
                      <TableCell>Pay Status</TableCell>
                      <TableCell>Group</TableCell>
                      <TableCell>Term</TableCell>
                      <TableCell align="right">Total Fee</TableCell>
                      <TableCell align="right">Fee Balance</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paymentDashboardLoading && student ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                          <CircularProgress size={22} />
                        </TableCell>
                      </TableRow>
                    ) : feeDetails.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8}><EmptyBox text="No fee details" /></TableCell>
                      </TableRow>
                    ) : (
                      feeDetails.map((row, ri) => {
                        const isExp = Boolean(expandedDetails[row._id]);
                        const stStyle = PAY_STATUS_STYLE[row.payStatus] || PAY_STATUS_STYLE["UN-PAID"];
                        return (
                          <Fragment key={row._id}>
                            <TableRow
                              hover
                              sx={{
                                bgcolor: ri % 2 ? "#fffafd" : "#fff",
                                boxShadow: `inset 3px 0 0 ${stStyle.border}`,
                                transition: ease,
                                "& td": { fontSize: "10.6px", py: 0.6, whiteSpace: "nowrap" },
                              }}
                            >
                              <TableCell sx={{ px: 0.6 }}>
                                <IconButton size="small" onClick={() => setExpandedDetails((p) => ({ ...p, [row._id]: !p[row._id] }))} sx={expandBtnSx(isExp)}>
                                  {isExp ? <Remove sx={{ fontSize: 12 }} /> : <Add sx={{ fontSize: 12 }} />}
                                </IconButton>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={row.payStatus}
                                  sx={{ height: 19, fontSize: "9.5px", fontWeight: 800, borderRadius: R, bgcolor: stStyle.bg, color: stStyle.color, border: `1px solid ${stStyle.border}` }}
                                />
                              </TableCell>
                              <TableCell sx={{ fontWeight: 700, color: "#1e293b" }}>{row.groupName}</TableCell>
                              <TableCell>
                                <Chip size="small" label={row.term} sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: R }} />
                              </TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700 }}>{Number(row.totalFee || 0).toLocaleString("en-IN")}</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 800, color: row.feeBalance > 0 ? "#dc2626" : "#059669" }}>
                                {Number(row.feeBalance || 0).toLocaleString("en-IN")}
                              </TableCell>
                              <TableCell sx={{ color: "#64748b" }}>{fmtDate(row.dueDate)}</TableCell>
                              <TableCell align="center">
                                {row.payStatus === "PAID" ? (
                                  <Tooltip title="Fully Paid">
                                    <CheckCircleOutline sx={{ fontSize: 15, color: "#16a34a" }} />
                                  </Tooltip>
                                ) : (
                                  <Stack direction="row" spacing={0.5} justifyContent="center">
                                    {row.canRemove && (
                                      <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<Close sx={{ fontSize: "11px !important" }} />}
                                        onClick={() =>
                                          setConfirmState({
                                            type: "remove-fee-detail",
                                            id: row._id,
                                            title: `Remove ${row.term} Fee?`,
                                            message: `Remove unpaid "${row.groupName} (${row.term})" of ${inr(row.totalFee)} from ${student?.name}?`,
                                            confirmLabel: "Remove",
                                            color: "#ea580c",
                                          })
                                        }
                                        sx={{ ...outlineBtn("#ea580c", "#fdba74", "#fff7ed"), "& .MuiButton-startIcon": { mr: 0.3 } }}
                                      >
                                        Remove
                                      </Button>
                                    )}
                                    {row.canSetDueDate && (
                                      <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<CalendarMonth sx={{ fontSize: "11px !important" }} />}
                                        onClick={() => setDueDateTarget(row)}
                                        sx={{ ...outlineBtn("#4f46e5", "#c7d2fe", "#eef2ff"), "& .MuiButton-startIcon": { mr: 0.3 } }}
                                      >
                                        Set Due Date
                                      </Button>
                                    )}
                                  </Stack>
                                )}
                              </TableCell>
                            </TableRow>
                            {isExp && (
                              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                                <TableCell colSpan={8} sx={{ py: 0.85, px: 1.5 }}>
                                  <Stack spacing={0.6}>
                                    <Stack direction="row" spacing={1.2} flexWrap="wrap" useFlexGap sx={{ fontSize: "10.3px", color: "#475569" }}>
                                      <span><b>Paid:</b> <b style={{ color: "#059669" }}>{inr(row.paidAmount)}</b></span>
                                      <span><b>Discount / Rebate:</b> <b style={{ color: "#7c3aed" }}>{inr(row.discountAmount)}</b></span>
                                      <span><b>Fine:</b> <b style={{ color: "#d97706" }}>{inr(row.fineAmount)}</b></span>
                                      <span><b>Balance:</b> <b style={{ color: "#dc2626" }}>{inr(row.feeBalance)}</b></span>
                                    </Stack>
                                    <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                                      {(row.items || []).map((it, idx) => (
                                        <Chip
                                          key={idx}
                                          size="small"
                                          label={`${it.feeType}: ${inr(it.amount)}`}
                                          sx={{ height: 20, fontSize: "10px", fontWeight: 600, bgcolor: "#f0f9ff", color: "#0369a1", border: "1px solid #bae6fd", borderRadius: R }}
                                        />
                                      ))}
                                    </Stack>
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            )}
                          </Fragment>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {/* ═══ DIALOGS ═══ */}
      <CollectPaymentDialog
        open={collectOpen}
        onClose={() => setCollectOpen(false)}
        student={student}
        session={session}
        feeDetails={feeDetails}
        saving={paymentActionSaving}
        onSubmit={handleCollectPayment}
      />
      <EditReceiptDialog
        open={Boolean(editReceipt)}
        onClose={() => setEditReceipt(null)}
        receipt={editReceipt}
        saving={paymentActionSaving}
        onSubmit={handleEditReceiptSubmit}
      />
      <PrintReceiptDialog
        open={Boolean(printReceipt)}
        onClose={() => setPrintReceipt(null)}
        receipt={printReceipt}
        student={student}
        school={school}
        summary={summary}
      />
      <FeeCardDialog open={feeCardOpen} onClose={() => setFeeCardOpen(false)} dashboard={paymentDashboard} />
      <FeeAdjustmentDialog
        open={adjustmentOpen}
        onClose={() => setAdjustmentOpen(false)}
        feeDetails={feeDetails}
        feeTypes={feeTypes}
        session={session}
        saving={paymentActionSaving}
        onSubmit={handleCreateAdjustment}
      />
      <SetDueDateDialog
        open={Boolean(dueDateTarget)}
        onClose={() => setDueDateTarget(null)}
        feeDetail={dueDateTarget}
        saving={paymentActionSaving}
        onSubmit={handleSetDueDateSubmit}
      />
      <InventoryBalanceDialog
        open={inventoryOpen}
        onClose={() => setInventoryOpen(false)}
        loading={inventoryBalanceLoading}
        data={inventoryBalanceData}
      />
      <ConfirmActionDialog
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        color={confirmState?.color}
        saving={paymentActionSaving}
        onConfirm={executeConfirmedAction}
      />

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
          sx={{ fontSize: "11.5px", borderRadius: R }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}