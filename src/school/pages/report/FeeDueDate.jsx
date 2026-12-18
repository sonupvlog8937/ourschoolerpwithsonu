import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControl,
  MenuItem,
  Pagination,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from "@mui/material";
import {
  InboxOutlined,
  PictureAsPdfOutlined,
  TableChartOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import { baseUrl } from "../../../environment";
import {
  clearFeeDueDateReportError,
  fetchFeeDueDateOptions,
  searchFeeDueDateReport,
} from "../../../state/feeDueDateReportSlice";
import { keyframes } from "@mui/material/styles";

/* ---------- UI theme (colourful, compact, low-rounded) ---------- */
const fadeUp = keyframes`from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}`;
const fadeIn = keyframes`from{opacity:0}to{opacity:1}`;
const RAINBOW = "linear-gradient(90deg,#f26522,#f59f00,#37b24d,#1c7ed6,#7048e8,#d6336c)";
const HEAD_BG = "linear-gradient(90deg,#ede9fe 0%,#e0f2fe 35%,#dcfce7 65%,#ffedd5 100%)";
const tableSx = {
  border: "1px solid #e0e7ff",
  borderTop: "3px solid #7048e8",
  borderRadius: "2px",
  overflowX: "auto",
  "& .MuiTableHead-root .MuiTableCell-root": {
    background: HEAD_BG,
    color: "#312e81",
    fontSize: 11,
    fontWeight: 700,
    py: 0.9,
    borderBottom: "2px solid #c7d2fe",
  },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 11, py: 0.7, borderBottom: "1px solid #eef2ff" },
  "& .MuiTableBody-root .MuiTableRow-root": {
    animation: `${fadeIn} .35s ease both`,
    transition: "background-color .2s ease, box-shadow .2s ease",
  },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": { backgroundColor: "#faf9ff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#fffaf5" },
  "& .MuiTableBody-root .MuiTableRow-root:hover": {
    backgroundColor: "#eef2ff !important",
    boxShadow: "inset 3px 0 0 #7048e8",
  },
  "& .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active": { color: "#7048e8" },
  "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": { color: "#7048e8 !important" },
};
const cardTopSx = {
  position: "relative",
  overflow: "hidden",
  animation: `${fadeUp} .45s ease both`,
  "&::before": { content: '""', position: "absolute", top: 0, left: 0, right: 0, height: 3, background: RAINBOW },
};
const softBtn = (c) => ({
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 600,
  borderRadius: "2px",
  color: c,
  borderColor: c,
  transition: "all .2s ease",
  "&:hover": { backgroundColor: c, color: "#fff", borderColor: c, transform: "translateY(-1px)", boxShadow: "0 3px 8px rgba(0,0,0,.15)" },
  "&.Mui-disabled": { opacity: 0.5 },
});


const PRIMARY_ORANGE = "#6d28d9";
const PRIMARY_ORANGE_HOVER = "#5b21b6";

const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    height: 36,
    fontSize: 11.5,
    bgcolor: "#fff",
    borderRadius: "2px",
    "& fieldset": { borderColor: "#d9d9d9" },
    "&:hover fieldset": { borderColor: PRIMARY_ORANGE },
    "&.Mui-focused fieldset": { borderColor: PRIMARY_ORANGE, borderWidth: "1.5px" },
    transition: "box-shadow .2s ease",
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(109,40,217,.12)" },
  },
};

const UI_ACCENT = "#6d28d9";
const UPGRADE_SX = {
  animation: "rptFadeUp .35s ease backwards",
  "@keyframes rptFadeUp": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "translateY(0)" } },
  scrollBehavior: "smooth",
  "& .MuiButton-root": { borderRadius: "2px", fontSize: 11.5, fontWeight: 600, transition: "all .2s ease" },
  "& .MuiButton-root:active": { transform: "scale(.97)" },
  "& .MuiButton-contained": {
    backgroundImage: `linear-gradient(135deg, ${UI_ACCENT}, #db2777)`,
    boxShadow: "0 2px 6px rgba(0,0,0,.15)",
    "&:hover": { transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(0,0,0,.22)", filter: "brightness(1.06)" },
    "&.Mui-disabled": { backgroundImage: "none", boxShadow: "none", transform: "none", filter: "none" },
  },
  "& .MuiButton-outlined:hover": { transform: "translateY(-1px)", boxShadow: "0 3px 8px rgba(0,0,0,.1)" },
  "& .MuiPaper-root, & .MuiCard-root": { borderRadius: "2px", transition: "box-shadow .25s ease" },
  "& .MuiOutlinedInput-root": {
    borderRadius: "2px", fontSize: 11.5, transition: "box-shadow .2s ease, background-color .2s ease",
    "&:hover": { backgroundColor: "#faf5ff" },
    "&.Mui-focused": { backgroundColor: "#fff", boxShadow: `0 0 0 3px ${UI_ACCENT}26` },
  },
  "& .MuiInputBase-input, & .MuiMenuItem-root, & .MuiFormLabel-root": { fontSize: 11.5 },
  "& .MuiChip-root": { borderRadius: "2px", fontWeight: 600 },
  "& .MuiCheckbox-root": { transition: "transform .15s ease", "&:hover": { transform: "scale(1.12)" } },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease, box-shadow .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:hover > .MuiTableCell-root:first-of-type": { boxShadow: `inset 3px 0 0 ${UI_ACCENT}` },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even):not(.Mui-selected)": { backgroundColor: "#f8fafc" },
  "& .MuiTableBody-root .MuiTableRow-root:hover:not(.Mui-selected)": { backgroundColor: "#eef4ff" },
  "& .MuiTableHead-root .MuiTableCell-root": { position: "sticky", top: 0, zIndex: 2 },
  "& .MuiTableContainer-root": { maxHeight: "72vh", scrollbarWidth: "thin", scrollbarColor: `${UI_ACCENT} #f1f5f9` },
  "& .MuiTableContainer-root::-webkit-scrollbar": { height: 8, width: 8 },
  "& .MuiTableContainer-root::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "& .MuiTableContainer-root::-webkit-scrollbar-thumb": { background: `linear-gradient(180deg, ${UI_ACCENT}, #db2777)`, borderRadius: "2px" },
};

export default function FeeDueDate() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { options, studentsCount, pageSummary, records, pagination, loading, error } =
    useSelector((state) => state.feeDueDateReport);

  const todayIso = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [dueDate, setDueDate] = useState(todayIso);
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    dueDate: todayIso,
    classId: "",
    section: "",
  });
  const [page, setPage] = useState(1);
  const limit = 50;

  const [selectedIds, setSelectedIds] = useState([]);
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchFeeDueDateOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(searchFeeDueDateReport({ ...appliedFilters, page, limit }));
  }, [dispatch, appliedFilters, page]);

  const handleSearch = () => {
    setSelectedIds([]);
    setPage(1);
    setAppliedFilters({ dueDate, classId, section });
  };

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("asc");
    }
  };

  const sortedRecords = useMemo(() => {
    if (!sortBy) return records;
    const list = [...records];
    const mult = sortDir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      if (["totalFee", "paidFee", "adjustment", "balance"].includes(sortBy)) {
        return (Number(a[sortBy] || 0) - Number(b[sortBy] || 0)) * mult;
      }
      return (
        String(a[sortBy] || "").localeCompare(String(b[sortBy] || ""), undefined, {
          numeric: true,
        }) * mult
      );
    });
    return list;
  }, [records, sortBy, sortDir]);

  const allSelected =
    sortedRecords.length > 0 && selectedIds.length === sortedRecords.length;

  const handleSelectAll = (checked) => {
    setSelectedIds(checked ? sortedRecords.map((r) => r._id) : []);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getRowsForExport = () => {
    if (selectedIds.length > 0) {
      const set = new Set(selectedIds);
      return sortedRecords.filter((r) => set.has(r._id));
    }
    return sortedRecords;
  };

  const handleExportExcel = () => {
    const rows = getRowsForExport();
    if (!rows.length) return;

    const exportData = rows.map((r, idx) => ({
      "S.No": (page - 1) * limit + idx + 1,
      "Adm No": r.admNo,
      Username: r.username,
      Name: r.name,
      Class: r.className,
      Section: r.section,
      "Roll No": r.rollNo,
      "Father Name": r.fatherName,
      Contact: r.contact,
      Term: r.term,
      "Due Date": r.dueDate,
      "Total Fee": r.totalFee,
      "Paid Fee": r.paidFee,
      Adjustment: r.adjustment,
      Balance: r.balance,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fee Due Date Report");
    XLSX.writeFile(
      wb,
      `Fee_Due_Date_Report_${dueDate || todayIso}.xlsx`
    );
  };

  const handleExportPdf = () => {
    const rows = getRowsForExport();
    if (!rows.length) return;

    const school = options.schoolInfo || {};
    const serverRoot = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = school.school_image
      ? school.school_image.startsWith("http")
        ? school.school_image
        : `${serverRoot}/images/${school.school_image}`
      : "";
    const printDate = new Date().toLocaleDateString("en-GB");
    const dueDisp = dueDate ? dueDate.split("-").reverse().join("-") : "";

    const sumTotal = rows.reduce((s, r) => s + r.totalFee, 0);
    const sumPaid = rows.reduce((s, r) => s + r.paidFee, 0);
    const sumAdj = rows.reduce((s, r) => s + r.adjustment, 0);
    const sumBal = rows.reduce((s, r) => s + r.balance, 0);

    const htmlRows = rows
      .map(
        (r, i) => `
      <tr>
        <td>${(page - 1) * limit + i + 1}</td>
        <td>${r.admNo}</td>
        <td>${r.username}</td>
        <td>${r.name}</td>
        <td>${r.className}</td>
        <td>${r.section}</td>
        <td>${r.rollNo}</td>
        <td>${r.fatherName}</td>
        <td>${r.contact}</td>
        <td>${r.term}</td>
        <td>${r.dueDate}</td>
        <td>${r.totalFee}</td>
        <td>${r.paidFee}</td>
        <td>${r.adjustment}</td>
        <td>${r.balance}</td>
      </tr>`
      )
      .join("");

    const printWin = window.open("", "_blank", "width=1250,height=800");
    if (!printWin) return;

    printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Fee Due Date Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; color: #111; }
    .header { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 10px; }
    .logo { position: absolute; left: 0; top: 0; width: 60px; height: 60px; object-fit: contain; }
    .school-info { text-align: center; }
    .school-info h2 { margin: 0; font-size: 17px; }
    .school-info p { margin: 2px 0; font-size: 11px; color: #333; }
    .title { text-align: center; font-weight: 700; font-size: 14px; margin: 10px 0 8px; }
    .meta { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th, td { border: 1px solid #999; padding: 4px 5px; text-align: left; }
    th { background: #f2f2f2; font-weight: 700; }
    .total-row { font-weight: 700; background: #f2f2f2; }
  </style>
</head>
<body>
  <div class="header">
    ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="Logo" />` : ""}
    <div class="school-info">
      <h2>${(school.school_name || "SCHOOL NAME").toUpperCase()}</h2>
      ${school.address ? `<p>${school.address}</p>` : ""}
      ${school.email ? `<p>Email: ${school.email}</p>` : ""}
      ${school.phone ? `<p>Ph: ${school.phone}</p>` : ""}
    </div>
  </div>
  <div class="title">Fee Due Date Report</div>
  <div class="meta">
    <div>Due Date: ${dueDisp}</div>
    <div>Print Date: ${printDate}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No</th>
        <th>Adm No</th>
        <th>Username</th>
        <th>Name</th>
        <th>Class</th>
        <th>Section</th>
        <th>Roll No</th>
        <th>Father Name</th>
        <th>Contact</th>
        <th>Term</th>
        <th>Due Date</th>
        <th>Total Fee</th>
        <th>Paid Fee</th>
        <th>Adjustment</th>
        <th>Balance</th>
      </tr>
    </thead>
    <tbody>
      ${htmlRows}
      <tr class="total-row">
        <td colspan="11" style="text-align:right;">TOTAL:</td>
        <td>${sumTotal}</td>
        <td>${sumPaid}</td>
        <td>${sumAdj}</td>
        <td>${sumBal}</td>
      </tr>
    </tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
  };

  const startItem = pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const endItem = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <Box
      sx={{ ...UPGRADE_SX,
        p: { xs: 2, md: 3 },
        background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)",
        minHeight: "calc(100vh - 64px)",
      }}
    >
      <Card
        elevation={0}
        sx={{
          ...cardTopSx,
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Title + Subtitle */}
          <Stack direction="row" spacing={1} alignItems="baseline" flexWrap="wrap" mb={2}>
            <Typography fontSize={15} fontWeight={700} color="#1e293b">
              Fee Due Date Report
            </Typography>
            <Typography fontSize={11} color="#64748b">
              Students whose fee is due on or before the selected date
            </Typography>
          </Stack>

          {/* Filter & Export Bar */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            spacing={1.5}
            mb={2}
          >
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  height: 36,
                  px: 1.25,
                  border: "1px solid #d9d9d9",
                  borderRadius: "2px",
                  bgcolor: "#fff",
                }}
              >
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    fontSize: 11.5,
                    color: "#334155",
                    background: "transparent",
                  }}
                />
              </Box>

              {/* Single-select Class */}
              <FormControl size="small" sx={{ minWidth: 140, ...fieldSx }}>
                <Select
                  displayEmpty
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  renderValue={(selected) => {
                    if (!selected) return <span style={{ color: "#94a3b8" }}>Class</span>;
                    const found = (options.classes || []).find((c) => c._id === selected);
                    return found ? found.label : selected;
                  }}
                >
                  <MenuItem value="" sx={{ fontSize: 11.5 }}>
                    All Classes
                  </MenuItem>
                  {(options.classes || []).map((cls) => (
                    <MenuItem key={cls._id} value={cls._id} sx={{ fontSize: 11.5 }}>
                      {cls.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Single-select Section */}
              <FormControl size="small" sx={{ minWidth: 130, ...fieldSx }}>
                <Select
                  displayEmpty
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  renderValue={(selected) =>
                    selected ? selected : <span style={{ color: "#94a3b8" }}>Section</span>
                  }
                >
                  <MenuItem value="" sx={{ fontSize: 11.5 }}>
                    All Sections
                  </MenuItem>
                  {(options.sections || []).map((sec) => (
                    <MenuItem key={sec} value={sec} sx={{ fontSize: 11.5 }}>
                      {sec}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                variant="contained"
                disableElevation
                onClick={handleSearch}
                disabled={loading}
                sx={{
                  height: 36,
                  px: 2.25,
                  background: "linear-gradient(135deg,#6d28d9,#db2777)",
                transition: "all .2s ease",
                  "&:hover": { filter: "brightness(1.1)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(109,40,217,.35)" },
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 11.5,
                  borderRadius: "2px",
                }}
              >
                {loading ? <CircularProgress size={16} color="inherit" /> : "Search"}
              </Button>
            </Stack>

            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                size="small"
                disableElevation
                disabled={sortedRecords.length === 0}
                startIcon={<PictureAsPdfOutlined sx={{ fontSize: 15 }} />}
                onClick={handleExportPdf}
                sx={{
                  height: 34,
                  bgcolor: "#dc2626",
                  "&:hover": { bgcolor: "#b91c1c" },
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 11,
                  borderRadius: "2px",
                }}
              >
                Export PDF
              </Button>
              <Button
                variant="contained"
                size="small"
                disableElevation
                disabled={sortedRecords.length === 0}
                startIcon={<TableChartOutlined sx={{ fontSize: 15 }} />}
                onClick={handleExportExcel}
                sx={{
                  height: 34,
                  bgcolor: "#16a34a",
                  "&:hover": { bgcolor: "#15803d" },
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 11,
                  borderRadius: "2px",
                }}
              >
                Export Excel
              </Button>
            </Stack>
          </Stack>

          {/* Summary Strip */}
          <Box
            sx={{
              bgcolor: "#f8fafc",
              border: "1px solid #f1f5f9",
              borderRadius: "2px",
              px: 2,
              py: 1.25,
              mb: 1.75,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 2,
              fontSize: 11,
            }}
          >
            <Typography fontSize={11}>
              Students:{" "}
              <strong style={{ color: "#1677ff" }}>{studentsCount}</strong>
            </Typography>
            <Typography fontSize={11}>
              Total Records:{" "}
              <strong style={{ color: "#1677ff" }}>{pagination.total}</strong>{" "}
              <span style={{ color: "#64748b" }}>
                (Showing {startItem}-{endItem} of {pagination.total})
              </span>
            </Typography>
            <Typography fontSize={11}>
              Total Fee (this page):{" "}
              <strong>{formatINR(pageSummary.totalFee)}</strong>
            </Typography>
            <Typography fontSize={11}>
              Paid (this page):{" "}
              <strong style={{ color: "#16a34a" }}>{formatINR(pageSummary.paidFee)}</strong>
            </Typography>
            <Typography fontSize={11}>
              Adjustment (this page):{" "}
              <strong>{formatINR(pageSummary.adjustment)}</strong>
            </Typography>
            <Typography fontSize={11}>
              Balance (this page):{" "}
              <strong style={{ color: "#dc2626" }}>{formatINR(pageSummary.balance)}</strong>
            </Typography>
          </Box>

          {/* Table */}
          <TableContainer sx={tableSx}>
            <Table size="small" sx={{ minWidth: 1250 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={allSelected}
                      indeterminate={
                        selectedIds.length > 0 && selectedIds.length < sortedRecords.length
                      }
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    S.No
                  </TableCell>
                  {[
                    { key: "admNo", label: "Adm No" },
                    { key: "username", label: "Username" },
                    { key: "name", label: "Name" },
                    { key: "className", label: "Class" },
                    { key: "section", label: "Section" },
                    { key: "rollNo", label: "Roll No" },
                    { key: "fatherName", label: "Father Name" },
                  ].map((col) => (
                    <TableCell
                      key={col.key}
                      sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}
                    >
                      <TableSortLabel
                        active={sortBy === col.key}
                        direction={sortBy === col.key ? sortDir : "asc"}
                        onClick={() => handleSort(col.key)}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    Contact
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    Term
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Due Date
                  </TableCell>
                  {[
                    { key: "totalFee", label: "Total Fee" },
                    { key: "paidFee", label: "Paid Fee" },
                    { key: "adjustment", label: "Adjustment" },
                    { key: "balance", label: "Balance" },
                  ].map((col) => (
                    <TableCell
                      key={col.key}
                      sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}
                    >
                      <TableSortLabel
                        active={sortBy === col.key}
                        direction={sortBy === col.key ? sortDir : "asc"}
                        onClick={() => handleSort(col.key)}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && sortedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={17} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                    </TableCell>
                  </TableRow>
                ) : sortedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={17} align="center" sx={{ py: 5, borderBottom: 0 }}>
                      <Stack alignItems="center" spacing={0.5} sx={{ color: "#cbd5e1" }}>
                        <InboxOutlined sx={{ fontSize: 36 }} />
                        <Typography fontSize={11.5} color="#94a3b8">
                          No Data
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedRecords.map((row, idx) => (
                    <TableRow key={row._id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={selectedIds.includes(row._id)}
                          onChange={() => handleToggleRow(row._id)}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>
                        {(page - 1) * limit + idx + 1}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.admNo}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, color: "#475569" }}>
                        {row.username || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5, color: "#1677ff", fontWeight: 500, whiteSpace: "nowrap" }}>
                        <Box
                          component="span"
                          onClick={() => navigate(`/school/students/admission/view/${row.studentId || row._id}`)}
                          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                        >
                          {row.name}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.className}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.section || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.fatherName || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.contact || "-"}</TableCell>
                      <TableCell>
                        <Box
                          component="span"
                          sx={{
                            display: "inline-block",
                            px: 0.9,
                            py: 0.2,
                            borderRadius: "2px",
                            fontSize: 11,
                            fontWeight: 500,
                            bgcolor: "#e6f4ff",
                            color: "#0958d9",
                            border: "1px solid #91caff",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row.term}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box
                          component="span"
                          sx={{
                            display: "inline-block",
                            px: 0.9,
                            py: 0.2,
                            borderRadius: "2px",
                            fontSize: 11,
                            fontWeight: 600,
                            bgcolor: "#ef4444",
                            color: "#fff",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row.dueDate}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5, color: "#dc2626" }}>
                        {formatINR(row.totalFee)}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5, color: "#16a34a" }}>
                        {formatINR(row.paidFee)}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>
                        {formatINR(row.adjustment)}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5, fontWeight: 600, color: "#dc2626" }}>
                        {formatINR(row.balance)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          size="small"
                          disableElevation
                          onClick={() => navigate(`/school/fee-collection/${row.studentId}`)}
                          sx={{
                            background: "linear-gradient(135deg,#6d28d9,#db2777)",
                transition: "all .2s ease",
                            "&:hover": { filter: "brightness(1.1)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(109,40,217,.35)" },
                            textTransform: "none",
                            fontSize: 11,
                            fontWeight: 600,
                            px: 1.5,
                            py: 0.3,
                            borderRadius: "2px",
                          }}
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

          {/* Pagination */}
          <Stack
            direction="row"
            justifyContent="flex-end"
            alignItems="center"
            spacing={1.5}
            mt={2}
          >
            <Typography fontSize={11} color="#475569">
              {startItem}-{endItem} of {pagination.total} items
            </Typography>
            <Pagination
              count={pagination.totalPages || 1}
              page={page}
              onChange={(_, val) => setPage(val)}
              shape="rounded"
              size="small"
              sx={{
                "& .MuiPaginationItem-root": { borderRadius: "2px", fontSize: 11.5 },
                "& .MuiPaginationItem-root.Mui-selected": {
                  background: "linear-gradient(135deg,#6d28d9,#db2777)",
                transition: "all .2s ease",
                  color: "#fff",
                  fontWeight: 600,
                  "&:hover": { filter: "brightness(1.1)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(109,40,217,.35)" },
                },
              }}
            />
          </Stack>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearFeeDueDateReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearFeeDueDateReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}