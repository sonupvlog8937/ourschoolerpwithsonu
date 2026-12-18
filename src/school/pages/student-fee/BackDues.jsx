import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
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
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AccountBalanceWallet,
  CalendarMonth,
  Clear,
  Close,
  History,
  InboxOutlined,
  PersonOutline,
  Refresh,
  Save,
  Search,
  TableView,
} from "@mui/icons-material";
import {
  clearStudentDuesList,
  clearStudentFeeNotice,
  fetchStudentFeeOptions,
  searchStudentDuesListThunk,
  upsertStudentBackDueThunk,
} from "../../../state/studentFeeSlice";

const PALETTE = [
  "#dc2626", // Crimson
  "#4f46e5", // Indigo
  "#0d9488", // Teal
  "#ea580c", // Orange
  "#7c3aed", // Violet
  "#db2777", // Pink
  "#0284c7", // Sky
  "#16a34a", // Emerald
];

const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
const fmtNum = (val) => (Number(val) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const fmtInr = (val) => `₹${fmtNum(val)}`;

const STUDY_STATUSES = ["CURRENTLY STUDYING", "DROPOUT", "PASSOUT"];
const DUE_STATUSES = ["Pending", "Partial", "Recovered", "Cancelled"];

const fieldSx = (accent = "#4f46e5") => ({
  "& .MuiInputBase-root": { height: 33, fontSize: 12, borderRadius: RADIUS, bgcolor: "#fff" },
  "& .MuiInputBase-input": { py: "6px", px: 1.15, fontSize: 12 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const selectSx = (accent = "#4f46e5") => ({
  height: 33,
  fontSize: 12,
  borderRadius: RADIUS,
  bgcolor: "#fff",
  color: "#1e293b",
  fontWeight: 600,
  "& .MuiSelect-select": { py: "5px", px: 1.15 },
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
      maxHeight: 280,
    },
  },
};

const toIsoDate = (val) => {
  if (!val) return "";
  if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}/.test(val)) return val.slice(0, 10);
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
};

export default function BackDues() {
  const dispatch = useDispatch();
  const {
    options,
    optionsLoading,
    studentDuesList,
    studentDuesSummary,
    studentDuesLoading,
    studentDuesSaving,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const [session, setSession] = useState("");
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
  const [sortBy, setSortBy] = useState("rollNo");
  const [sortDir, setSortDir] = useState("asc");

  // Update Back Dues modal state
  const [editStudent, setEditStudent] = useState(null);
  const [dueForm, setDueForm] = useState({
    amount: "",
    paidAmount: "0",
    dueDate: "",
    reason: "",
    status: "Pending",
    syncFeeCollection: true,
  });
  const [dueFormError, setDueFormError] = useState("");

  // Student quick detail modal (on Name click)
  const [inspectStudent, setInspectStudent] = useState(null);

  useEffect(() => {
    dispatch(fetchStudentFeeOptions());
    return () => {
      dispatch(clearStudentDuesList());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!session && options) {
      const preferred = options.defaultSession || options.sessions?.[0]?.value || "";
      if (preferred) setSession(preferred);
    }
  }, [options, session]);

  const sessions = useMemo(() => options?.sessions || [], [options]);
  const classes = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const selectedSessionObj = useMemo(
    () => sessions.find((s) => s.value === session) || null,
    [sessions, session]
  );

  const setFilter = (key) => (value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const runSearch = (overrideFilters = filters, targetSession = session) => {
    setHasSearched(true);
    dispatch(
      searchStudentDuesListThunk({
        session: targetSession,
        username: overrideFilters.username,
        classId: overrideFilters.classId,
        section: overrideFilters.section,
        rollNo: overrideFilters.rollNo,
        studyStatus: overrideFilters.studyStatus || "ALL",
        admissionNo: overrideFilters.admissionNo,
        search: overrideFilters.search,
      })
    );
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    runSearch();
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const sortedStudents = useMemo(() => {
    if (!hasSearched) return [];
    const list = [...(studentDuesList || [])];
    const mul = sortDir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      if (sortBy === "rollNo") {
        const na = parseInt(a.rollNo, 10);
        const nb = parseInt(b.rollNo, 10);
        if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return (na - nb) * mul;
      }
      if (sortBy === "backDueAmount") {
        return ((Number(a.backDueAmount) || 0) - (Number(b.backDueAmount) || 0)) * mul;
      }
      const va = String(a[sortBy] || "");
      const vb = String(b[sortBy] || "");
      return va.localeCompare(vb, undefined, { numeric: true, sensitivity: "base" }) * mul;
    });
    return list;
  }, [hasSearched, studentDuesList, sortBy, sortDir]);

  const openUpdateBackDues = (student) => {
    setEditStudent(student);
    setDueFormError("");
    setDueForm({
      amount: student.backDueAmount ? String(student.backDueAmount) : "",
      paidAmount: student.paidAmount ? String(student.paidAmount) : "0",
      dueDate: toIsoDate(student.dueDate),
      reason: student.reason || "",
      status: student.backDueStatus && student.backDueStatus !== "None" ? student.backDueStatus : "Pending",
      syncFeeCollection: true,
    });
  };

  const computedBalance = useMemo(() => {
    const amt = Number(dueForm.amount) || 0;
    const paid = Number(dueForm.paidAmount) || 0;
    return Math.max(0, Number((amt - paid).toFixed(2)));
  }, [dueForm.amount, dueForm.paidAmount]);

  const handleSaveBackDue = async () => {
    setDueFormError("");
    if (dueForm.amount === "" || !Number.isFinite(Number(dueForm.amount)) || Number(dueForm.amount) < 0) {
      setDueFormError("Please enter a valid Back Dues Amount (0 or greater).");
      return;
    }
    const numAmt = Number(dueForm.amount);
    const numPaid = Number(dueForm.paidAmount) || 0;
    if (numPaid < 0) {
      setDueFormError("Paid Amount cannot be negative.");
      return;
    }
    const autoStatus =
      dueForm.status === "Cancelled"
        ? "Cancelled"
        : numAmt === 0 || numAmt - numPaid <= 0
          ? "Recovered"
          : numPaid > 0
            ? "Partial"
            : "Pending";

    const action = await dispatch(
      upsertStudentBackDueThunk({
        studentId: editStudent._id,
        payload: {
          session,
          amount: numAmt,
          paidAmount: numPaid,
          dueDate: dueForm.dueDate,
          reason: dueForm.reason,
          status: autoStatus,
          syncFeeCollection: dueForm.syncFeeCollection,
        },
      })
    );
    if (upsertStudentBackDueThunk.fulfilled.match(action)) {
      setEditStudent(null);
    }
  };

  const handleExportExcel = () => {
    if (!sortedStudents.length) return;
    const rows = sortedStudents.map((st, idx) => ({
      "S.No": idx + 1,
      Username: st.username,
      Class: st.className,
      Section: st.section,
      "Roll No": st.rollNo,
      Name: st.name,
      "Back Dues Amount": st.backDueAmount || 0,
      "Paid Amount": st.paidAmount || 0,
      Balance: st.balance || 0,
      "Father Name": st.fatherName,
      "Contact No.": st.contactNo,
      "Admission No.": st.admissionNo,
      Status: st.studyStatus,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Student Dues List");
    XLSX.writeFile(wb, `Student_Dues_List_${session || "Session"}.xlsx`);
  };

  const handleRefresh = () => {
    dispatch(fetchStudentFeeOptions());
    if (hasSearched) runSearch();
  };

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2 },
        minHeight: "calc(100vh - 64px)",
        fontSize: 12,
        background:
          "radial-gradient(760px 340px at 0% 0%, #ef444416 0%, transparent 60%), radial-gradient(700px 340px at 100% 0%, #f9731618 0%, transparent 60%), radial-gradient(740px 360px at 50% 100%, #6366f118 0%, transparent 60%), #f8fafc",
      }}
    >
      <Card
        elevation={0}
        sx={{
          maxWidth: 1460,
          mx: "auto",
          borderRadius: RADIUS,
          overflow: "hidden",
          bgcolor: "rgba(255,255,255,0.96)",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(220, 38, 38, 0.06)",
        }}
      >
        {/* Rainbow Multi-Color Top Accent Strip */}
        <Box
          sx={{
            height: 3.5,
            backgroundImage: "linear-gradient(90deg, #dc2626, #ea580c, #f59e0b, #0d9488, #4f46e5, #db2777)",
          }}
        />

        <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: 2.25 } }}>
          {/* Header Row */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
            spacing={1.25}
            sx={{ mb: 1.75 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.1}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: RADIUS,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  backgroundImage: "linear-gradient(135deg, #dc2626, #ea580c)",
                  boxShadow: "0 5px 12px rgba(220, 38, 38, 0.25)",
                  flexShrink: 0,
                }}
              >
                <History sx={{ fontSize: 17 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: 0.35,
                      background: "linear-gradient(90deg, #dc2626, #ea580c, #4f46e5)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    STUDENT DUES LIST
                  </Typography>
                  {hasSearched ? (
                    <>
                      <Chip
                        size="small"
                        label={`Students: ${studentDuesSummary.totalStudents || 0}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#eef2ff", color: "#4f46e5" }}
                      />
                      <Chip
                        size="small"
                        label={`With Dues: ${studentDuesSummary.studentsWithBackDues || 0}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fef2f2", color: "#dc2626" }}
                      />
                      <Chip
                        size="small"
                        label={`Total Back Dues: ${fmtInr(studentDuesSummary.totalBackDues)}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fff7ed", color: "#ea580c" }}
                      />
                      <Chip
                        size="small"
                        label={`Balance: ${fmtInr(studentDuesSummary.totalBalance)}`}
                        sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#f0fdfa", color: "#0f766e" }}
                      />
                    </>
                  ) : null}
                </Stack>
                <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.1 }}>
                  Search students by class, status, username or admission number and update session back dues live.
                </Typography>
              </Box>
            </Stack>

            {/* Right controls: DB Session Picker + Excel + Refresh */}
            <Stack direction="row" spacing={0.85} alignItems="center" flexWrap="wrap" useFlexGap>
              <FormControl size="small" sx={{ minWidth: 165 }}>
                <Select
                  displayEmpty
                  value={session}
                  onChange={(e) => {
                    const nextSess = e.target.value;
                    setSession(nextSess);
                    if (hasSearched) runSearch(filters, nextSess);
                  }}
                  disabled={optionsLoading && !sessions.length}
                  MenuProps={menuProps}
                  sx={selectSx("#4f46e5")}
                  renderValue={(val) =>
                    val ? (
                      <Stack direction="row" alignItems="center" spacing={0.55}>
                        <CalendarMonth sx={{ fontSize: 14, color: "#4f46e5" }} />
                        <span>{val}</span>
                        {selectedSessionObj?.isCurrentSession ? (
                          <Box
                            component="span"
                            sx={{ px: 0.5, py: 0.1, borderRadius: "3px", fontSize: 8.5, fontWeight: 800, bgcolor: "#dcfce7", color: "#15803d" }}
                          >
                            DB
                          </Box>
                        ) : null}
                      </Stack>
                    ) : (
                      <Box component="span" sx={{ color: "#94a3b8" }}>Session</Box>
                    )
                  }
                >
                  {sessions.map((s) => (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>
                      <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center" spacing={1}>
                        <span>{s.label}</span>
                        {s.isCurrentSession ? (
                          <Chip size="small" label="Current" sx={{ height: 17, fontSize: 9.5, fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                        ) : null}
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {sortedStudents.length > 0 ? (
                <Button
                  size="small"
                  onClick={handleExportExcel}
                  startIcon={<TableView sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 32,
                    px: 1.25,
                    textTransform: "none",
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderRadius: RADIUS,
                    color: "#059669",
                    bgcolor: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    "&:hover": { bgcolor: "#d1fae5", borderColor: "#059669" },
                  }}
                >
                  Excel
                </Button>
              ) : null}

              <Tooltip title="Refresh from server" arrow>
                <span>
                  <IconButton
                    size="small"
                    onClick={handleRefresh}
                    disabled={studentDuesLoading || optionsLoading}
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

          {/* 2-Row Filter Grid (Exact 8 fields from Images 1, 2, 3!) */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              p: 1.35,
              mb: 1.5,
              borderRadius: RADIUS,
              border: "1px solid #e2e8f0",
              backgroundImage: "linear-gradient(90deg, #fef2f255, #eef2ff55, #f0fdfa55)",
            }}
          >
            <Grid container spacing={1.1}>
              {/* Row 1: Username | Class | Section | Roll No. */}
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Username"
                  value={filters.username}
                  onChange={(e) => setFilter("username")(e.target.value)}
                  sx={fieldSx("#4f46e5")}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <Select
                    displayEmpty
                    value={filters.classId}
                    onChange={(e) => setFilter("classId")(e.target.value)}
                    MenuProps={menuProps}
                    sx={selectSx("#0d9488")}
                    renderValue={(val) => {
                      if (!val) return <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>Class</Box>;
                      return classes.find((c) => c.value === val)?.label || val;
                    }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                      All Classes
                    </MenuItem>
                    {classes.map((cls) => (
                      <MenuItem key={cls.value} value={cls.value} sx={{ fontSize: 12 }}>
                        {cls.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <Select
                    displayEmpty
                    value={filters.section}
                    onChange={(e) => setFilter("section")(e.target.value)}
                    MenuProps={menuProps}
                    sx={selectSx("#7c3aed")}
                    renderValue={(val) =>
                      val ? val : <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>Section</Box>
                    }
                  >
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                      All Sections
                    </MenuItem>
                    {sectionOptions.map((sec) => (
                      <MenuItem key={sec.value} value={sec.value} sx={{ fontSize: 12 }}>
                        {sec.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Roll No."
                  value={filters.rollNo}
                  onChange={(e) => setFilter("rollNo")(e.target.value)}
                  sx={fieldSx("#0284c7")}
                />
              </Grid>

              {/* Row 2: CURRENTLY STUDYING (with clear ×) | Admission No. | Search | Search Button */}
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <Select
                    displayEmpty
                    value={filters.studyStatus}
                    onChange={(e) => setFilter("studyStatus")(e.target.value)}
                    MenuProps={menuProps}
                    sx={selectSx("#ea580c")}
                    endAdornment={
                      filters.studyStatus ? (
                        <IconButton
                          size="small"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={() => setFilter("studyStatus")("")}
                          sx={{ mr: 2.25, p: 0.25, color: "#94a3b8", "&:hover": { color: "#475569" } }}
                        >
                          <Clear sx={{ fontSize: 13 }} />
                        </IconButton>
                      ) : null
                    }
                    renderValue={(val) =>
                      val ? (
                        val
                      ) : (
                        <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>
                          All Statuses
                        </Box>
                      )
                    }
                  >
                    {STUDY_STATUSES.map((st) => (
                      <MenuItem key={st} value={st} sx={{ fontSize: 12 }}>
                        {st}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Admission No."
                  value={filters.admissionNo}
                  onChange={(e) => setFilter("admissionNo")(e.target.value)}
                  sx={fieldSx("#db2777")}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search"
                  value={filters.search}
                  onChange={(e) => setFilter("search")(e.target.value)}
                  sx={fieldSx("#16a34a")}
                  InputProps={{
                    endAdornment: filters.search ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setFilter("search")("")} sx={{ p: 0.2 }}>
                          <Clear sx={{ fontSize: 13 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disableElevation
                  disabled={studentDuesLoading}
                  startIcon={
                    studentDuesLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />
                  }
                  sx={{
                    height: 33,
                    textTransform: "none",
                    fontSize: 12,
                    fontWeight: 700,
                    borderRadius: RADIUS,
                    color: "#fff",
                    backgroundImage: "linear-gradient(135deg, #f97316, #ea580c, #dc2626)",
                    "&:hover": { filter: "brightness(1.04)", boxShadow: "0 6px 14px rgba(234,88,12,0.28)" },
                  }}
                >
                  {studentDuesLoading ? "Searching..." : "Search"}
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* 10-Column Student Dues List Table (Exact columns from Images 1, 2, 3!) */}
          <TableContainer
            sx={{
              border: "1px solid #dbe2ec",
              borderRadius: RADIUS,
              overflowX: "auto",
              maxHeight: 560,
              bgcolor: "#fff",
              "&::-webkit-scrollbar": { width: 6, height: 6 },
              "&::-webkit-scrollbar-thumb": { bgcolor: "#cbd5e1", borderRadius: 3 },
            }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 980 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ bgcolor: "#f8fafc", fontSize: 11, fontWeight: 800, color: "#334155", borderBottom: "2px solid #dbe2ec", py: 0.9, whiteSpace: "nowrap" }}>
                    S.no
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#eef2ff", fontSize: 11, fontWeight: 800, color: "#312e81", borderBottom: "2px solid #c7d2fe", py: 0.9, whiteSpace: "nowrap" }}>
                    <TableSortLabel active={sortBy === "username"} direction={sortBy === "username" ? sortDir : "asc"} onClick={() => handleSort("username")}>
                      Username
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#f0fdfa", fontSize: 11, fontWeight: 800, color: "#0f766e", borderBottom: "2px solid #99f6e4", py: 0.9, whiteSpace: "nowrap" }}>
                    <TableSortLabel active={sortBy === "className"} direction={sortBy === "className" ? sortDir : "asc"} onClick={() => handleSort("className")}>
                      Class
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#f5f3ff", fontSize: 11, fontWeight: 800, color: "#6d28d9", borderBottom: "2px solid #ddd6fe", py: 0.9, whiteSpace: "nowrap" }}>
                    <TableSortLabel active={sortBy === "section"} direction={sortBy === "section" ? sortDir : "asc"} onClick={() => handleSort("section")}>
                      Section
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#f0f9ff", fontSize: 11, fontWeight: 800, color: "#0369a1", borderBottom: "2px solid #bae6fd", py: 0.9, whiteSpace: "nowrap" }}>
                    <TableSortLabel active={sortBy === "rollNo"} direction={sortBy === "rollNo" ? sortDir : "asc"} onClick={() => handleSort("rollNo")}>
                      Roll No
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#eef2ff", fontSize: 11, fontWeight: 800, color: "#1d4ed8", borderBottom: "2px solid #bfdbfe", py: 0.9, whiteSpace: "nowrap" }}>
                    <TableSortLabel active={sortBy === "name"} direction={sortBy === "name" ? sortDir : "asc"} onClick={() => handleSort("name")}>
                      Name
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#fff7ed", fontSize: 11, fontWeight: 800, color: "#c2410c", borderBottom: "2px solid #fed7aa", py: 0.9, whiteSpace: "nowrap" }}>
                    <TableSortLabel active={sortBy === "backDueAmount"} direction={sortBy === "backDueAmount" ? sortDir : "asc"} onClick={() => handleSort("backDueAmount")}>
                      Back Dues Amount
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#f8fafc", fontSize: 11, fontWeight: 800, color: "#334155", borderBottom: "2px solid #dbe2ec", py: 0.9, whiteSpace: "nowrap" }}>
                    Father Name
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#f0fdf4", fontSize: 11, fontWeight: 800, color: "#15803d", borderBottom: "2px solid #bbf7d0", py: 0.9, whiteSpace: "nowrap" }}>
                    Contact No.
                  </TableCell>
                  <TableCell sx={{ bgcolor: "#fdf2f8", fontSize: 11, fontWeight: 800, color: "#be185d", borderBottom: "2px solid #fbcfe8", py: 0.9, whiteSpace: "nowrap" }}>
                    Admission No.
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {studentDuesLoading ? (
                  Array.from({ length: 8 }).map((_, r) => (
                    <TableRow key={`sk-${r}`}>
                      {Array.from({ length: 10 }).map((__, c) => (
                        <TableCell key={c} sx={{ py: 0.9 }}>
                          <Skeleton height={18} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : sortedStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 7, border: 0 }}>
                      <Box sx={{ display: "grid", justifyItems: "center", gap: 0.5 }}>
                        <InboxOutlined sx={{ fontSize: 34, color: "#cbd5e1" }} />
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#64748b" }}>
                          No Data
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                          {!hasSearched
                            ? "Select filters above and click Search to load the Student Dues List."
                            : "No students found matching the selected filters."}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedStudents.map((st, idx) => {
                    const accent = PALETTE[idx % PALETTE.length];
                    const hasBackDue = (Number(st.backDueAmount) || 0) > 0;
                    return (
                      <TableRow
                        key={st._id}
                        hover
                        sx={{
                          bgcolor: idx % 2 === 1 ? "#fafbfd" : "#fff",
                          "&:hover": { bgcolor: `${tint(accent, 6)} !important` },
                        }}
                      >
                        <TableCell
                          sx={{
                            py: 0.85,
                            fontSize: 11.5,
                            fontWeight: 700,
                            color: "#64748b",
                            boxShadow: `inset 3px 0 0 ${accent}`,
                          }}
                        >
                          {idx + 1}
                        </TableCell>
                        <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 600, color: "#334155", whiteSpace: "nowrap" }}>
                          {st.username || "-"}
                        </TableCell>
                        <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 700, color: "#0f766e", whiteSpace: "nowrap" }}>
                          {st.className || "-"}
                        </TableCell>
                        <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 700, color: "#6d28d9", whiteSpace: "nowrap" }}>
                          {st.section || "-"}
                        </TableCell>
                        <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 600, color: "#0369a1", fontVariantNumeric: "tabular-nums" }}>
                          {st.rollNo || "-"}
                        </TableCell>
                        <TableCell sx={{ py: 0.85, whiteSpace: "nowrap" }}>
                          <Typography
                            component="button"
                            type="button"
                            onClick={() => setInspectStudent(st)}
                            sx={{
                              border: 0,
                              p: 0,
                              bgcolor: "transparent",
                              cursor: "pointer",
                              fontSize: 11.5,
                              fontWeight: 700,
                              color: "#2563eb",
                              textDecoration: "underline",
                              textUnderlineOffset: "2px",
                              "&:hover": { color: "#1d4ed8" },
                            }}
                          >
                            {st.name}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 0.7, whiteSpace: "nowrap" }}>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            {hasBackDue ? (
                              <Tooltip
                                title={`Total: ${fmtInr(st.backDueAmount)} | Paid: ${fmtInr(st.paidAmount)} | Balance: ${fmtInr(st.balance)}`}
                                arrow
                              >
                                <Chip
                                  size="small"
                                  label={fmtInr(st.balance)}
                                  sx={{
                                    height: 22,
                                    fontSize: 10.5,
                                    fontWeight: 800,
                                    borderRadius: "4px",
                                    bgcolor: st.balance > 0 ? "#fef2f2" : "#dcfce7",
                                    color: st.balance > 0 ? "#dc2626" : "#15803d",
                                    border: `1px solid ${st.balance > 0 ? "#fecaca" : "#bbf7d0"}`,
                                    fontVariantNumeric: "tabular-nums",
                                  }}
                                />
                              </Tooltip>
                            ) : null}
                            <Button
                              size="small"
                              variant="contained"
                              disableElevation
                              onClick={() => openUpdateBackDues(st)}
                              sx={{
                                height: 24,
                                px: 1.25,
                                textTransform: "none",
                                fontSize: 10.5,
                                fontWeight: 700,
                                borderRadius: "4px",
                                color: "#fff",
                                whiteSpace: "nowrap",
                                backgroundImage: "linear-gradient(135deg, #f97316, #ea580c)",
                                "&:hover": { filter: "brightness(1.06)" },
                              }}
                            >
                              Update Back Dues
                            </Button>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ py: 0.85, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                          {st.fatherName || "-"}
                        </TableCell>
                        <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 600, color: "#15803d", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                          {st.contactNo || "-"}
                        </TableCell>
                        <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 700, color: "#be185d", whiteSpace: "nowrap" }}>
                          {st.admissionNo || "-"}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* ─── Update Back Dues Dialog ─────────────────────────────────────────── */}
      <Dialog
        open={Boolean(editStudent)}
        onClose={studentDuesSaving ? undefined : () => setEditStudent(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            color: "#fff",
            backgroundImage: "linear-gradient(120deg, #dc2626, #ea580c)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.85}>
            <AccountBalanceWallet sx={{ fontSize: 17 }} />
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 800, lineHeight: 1.2 }}>
                Update Back Dues
              </Typography>
              <Typography sx={{ fontSize: 10, color: "rgba(255,255,255,0.88)" }}>
                {editStudent?.name} · {editStudent?.className} {editStudent?.section ? `(${editStudent.section})` : ""} · {session}
              </Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={() => setEditStudent(null)} disabled={studentDuesSaving} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          {dueFormError ? (
            <Alert severity="error" sx={{ mb: 1.25, py: 0.2, fontSize: 11, borderRadius: RADIUS }}>
              {dueFormError}
            </Alert>
          ) : null}

          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
            <Chip size="small" label={`Adm: ${editStudent?.admissionNo || "-"}`} sx={{ height: 20, fontSize: 10, fontWeight: 700, bgcolor: "#fdf2f8", color: "#be185d" }} />
            <Chip size="small" label={`Roll: ${editStudent?.rollNo || "-"}`} sx={{ height: 20, fontSize: 10, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }} />
            <Chip size="small" label={`Father: ${editStudent?.fatherName || "-"}`} sx={{ height: 20, fontSize: 10, fontWeight: 700, bgcolor: "#f0fdfa", color: "#0f766e" }} />
          </Stack>

          <Stack spacing={1.35}>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.35 }}>
                  <Box component="span" sx={{ color: "#ef4444", mr: 0.3 }}>*</Box>
                  Back Dues Amount (₹)
                </Typography>
                <TextField
                  fullWidth
                  autoFocus
                  size="small"
                  type="number"
                  placeholder="0"
                  inputProps={{ min: 0, step: "any" }}
                  value={dueForm.amount}
                  onChange={(e) => setDueForm((p) => ({ ...p, amount: e.target.value }))}
                  sx={fieldSx("#ea580c")}
                />
              </Grid>
              <Grid item xs={6}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.35 }}>
                  Paid Amount (₹)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="0"
                  inputProps={{ min: 0, step: "any" }}
                  value={dueForm.paidAmount}
                  onChange={(e) => setDueForm((p) => ({ ...p, paidAmount: e.target.value }))}
                  sx={fieldSx("#16a34a")}
                />
              </Grid>
            </Grid>

            <Box
              sx={{
                px: 1.25,
                py: 0.75,
                borderRadius: RADIUS,
                bgcolor: computedBalance > 0 ? "#fef2f2" : "#ecfdf5",
                border: `1px solid ${computedBalance > 0 ? "#fecaca" : "#bbf7d0"}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569" }}>
                Net Balance Payable
              </Typography>
              <Typography
                sx={{
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: computedBalance > 0 ? "#dc2626" : "#15803d",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {fmtInr(computedBalance)}
              </Typography>
            </Box>

            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.35 }}>
                  Due Date
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  value={dueForm.dueDate}
                  onChange={(e) => setDueForm((p) => ({ ...p, dueDate: e.target.value }))}
                  sx={fieldSx("#4f46e5")}
                />
              </Grid>
              <Grid item xs={6}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.35 }}>
                  Status
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={dueForm.status}
                    onChange={(e) => setDueForm((p) => ({ ...p, status: e.target.value }))}
                    MenuProps={menuProps}
                    sx={selectSx("#7c3aed")}
                  >
                    {DUE_STATUSES.map((s) => (
                      <MenuItem key={s} value={s} sx={{ fontSize: 12 }}>
                        {s}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.35 }}>
                Reason / Remarks
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Previous session pending tuition fee"
                value={dueForm.reason}
                onChange={(e) => setDueForm((p) => ({ ...p, reason: e.target.value }))}
                sx={fieldSx("#0d9488")}
              />
            </Box>

            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={dueForm.syncFeeCollection}
                  onChange={(e) => setDueForm((p) => ({ ...p, syncFeeCollection: e.target.checked }))}
                  sx={{ p: 0.5, "&.Mui-checked": { color: "#ea580c" } }}
                />
              }
              label={
                <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#475569" }}>
                  Sync with Fee Collection (Back Dues head for Fee Payment)
                </Typography>
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setEditStudent(null)} disabled={studentDuesSaving} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={studentDuesSaving}
            onClick={handleSaveBackDue}
            startIcon={studentDuesSaving ? <CircularProgress size={13} color="inherit" /> : <Save sx={{ fontSize: 14 }} />}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              backgroundImage: "linear-gradient(135deg, #ea580c, #dc2626)",
            }}
          >
            {studentDuesSaving ? "Saving..." : "Update Back Dues"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── Student Quick Profile & Dues Summary Modal (on Name click) ──────── */}
      <Dialog
        open={Boolean(inspectStudent)}
        onClose={() => setInspectStudent(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            color: "#fff",
            backgroundImage: "linear-gradient(120deg, #4f46e5, #0d9488)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.85}>
            <PersonOutline sx={{ fontSize: 18 }} />
            <Box>
              <Typography sx={{ fontSize: 12.5, fontWeight: 800, lineHeight: 1.2 }}>
                {inspectStudent?.name}
              </Typography>
              <Typography sx={{ fontSize: 10, color: "rgba(255,255,255,0.88)" }}>
                {inspectStudent?.username} · {inspectStudent?.className} {inspectStudent?.section ? `(${inspectStudent.section})` : ""}
              </Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={() => setInspectStudent(null)} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          <Stack spacing={0.9} sx={{ fontSize: 11.5 }}>
            {[
              ["Admission No.", inspectStudent?.admissionNo || "-"],
              ["Roll No.", inspectStudent?.rollNo || "-"],
              ["Father Name", inspectStudent?.fatherName || "-"],
              ["Contact No.", inspectStudent?.contactNo || "-"],
              ["Study Status", inspectStudent?.studyStatus || "-"],
              ["Back Dues Amount", fmtInr(inspectStudent?.backDueAmount)],
              ["Paid Amount", fmtInr(inspectStudent?.paidAmount)],
              ["Balance", fmtInr(inspectStudent?.balance)],
              ["Remarks", inspectStudent?.reason || "-"],
            ].map(([label, val]) => (
              <Stack key={label} direction="row" justifyContent="space-between" sx={{ borderBottom: "1px dashed #eef2f6", pb: 0.5 }}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748b" }}>{label}</Typography>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#1e293b" }}>{val}</Typography>
              </Stack>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setInspectStudent(null)} sx={{ textTransform: "none", fontSize: 11.5 }}>
            Close
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            onClick={() => {
              const target = inspectStudent;
              setInspectStudent(null);
              if (target) openUpdateBackDues(target);
            }}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              backgroundImage: "linear-gradient(135deg, #f97316, #ea580c)",
            }}
          >
            Update Back Dues
          </Button>
        </DialogActions>
      </Dialog>

      {/* Server Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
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
    </Box>
  );
}
