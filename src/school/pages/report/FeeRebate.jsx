import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Divider,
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
  DownloadOutlined,
  InboxOutlined,
  PrintOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { baseUrl } from "../../../environment";
import {
  clearFeeRebateReportError,
  fetchFeeRebateOptions,
  searchFeeRebateReport,
} from "../../../state/feeRebateReportSlice";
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

export default function FeeRebate() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { options, summary, breakdown, records, pagination, loading, error } =
    useSelector((state) => state.feeRebateReport);

  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [studentType, setStudentType] = useState("");
  const [gender, setGender] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    classId: "",
    section: "",
    studentType: "",
    gender: "",
  });
  const [page, setPage] = useState(1);
  const limit = 25;

  const [selectedIds, setSelectedIds] = useState([]);
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchFeeRebateOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(searchFeeRebateReport({ ...appliedFilters, page, limit }));
  }, [dispatch, appliedFilters, page]);

  const handleSearch = () => {
    setSelectedIds([]);
    setPage(1);
    setAppliedFilters({ classId, section, studentType, gender });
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
    list.sort((a, b) =>
      String(a[sortBy] || "").localeCompare(String(b[sortBy] || ""), undefined, {
        numeric: true,
      }) * mult
    );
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

  const getRowsForExportOrPrint = () => {
    if (selectedIds.length > 0) {
      const set = new Set(selectedIds);
      return sortedRecords.filter((r) => set.has(r._id));
    }
    return sortedRecords;
  };

  const handleExportExcel = () => {
    const rows = getRowsForExportOrPrint();
    if (!rows.length) return;

    const exportData = rows.map((r, idx) => ({
      "S.No": (page - 1) * limit + idx + 1,
      Username: r.username,
      "Adm No": r.admNo,
      Name: r.name,
      "Father Name": r.fatherName,
      Class: r.className,
      Section: r.section,
      "Roll No": r.rollNo,
      Type: r.type,
      Gender: r.gender,
      "Matching Rules": r.matchingRules,
      "Original Fee": r.originalFee,
      Rebate: r.rebate,
      "Final Fee": r.finalFee,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fee Rebate Report");
    XLSX.writeFile(
      wb,
      `Fee_Rebate_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const handlePrint = () => {
    const rows = getRowsForExportOrPrint();
    if (!rows.length) return;

    const school = options.schoolInfo || {};
    const serverRoot = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = school.school_image
      ? school.school_image.startsWith("http")
        ? school.school_image
        : `${serverRoot}/images/${school.school_image}`
      : "";

    const htmlRows = rows
      .map(
        (r) => `
      <tr>
        <td>${r.username || ""}</td>
        <td>${r.admNo || ""}</td>
        <td>${r.name || ""}</td>
        <td>${r.fatherName || ""}</td>
        <td>${r.className || ""}</td>
        <td>${r.section || ""}</td>
        <td>${r.rollNo || ""}</td>
        <td>${r.type || ""}</td>
        <td>${r.gender || ""}</td>
        <td>${r.matchingRules || ""}</td>
        <td>${r.originalFee}</td>
        <td>${r.rebate}</td>
        <td>${r.finalFee}</td>
      </tr>`
      )
      .join("");

    const printWin = window.open("", "_blank", "width=1200,height=800");
    if (!printWin) return;

    printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Fee Rebate Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 22px; color: #111; }
    .header { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 10px; }
    .logo { position: absolute; left: 0; top: 0; width: 60px; height: 60px; object-fit: contain; }
    .school-info { text-align: center; }
    .school-info h2 { margin: 0; font-size: 17px; }
    .school-info p { margin: 2px 0; font-size: 11px; color: #333; }
    .title { text-align: center; font-weight: 700; font-size: 14px; margin: 10px 0 8px; }
    .summary { display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 10px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th, td { border: 1px solid #999; padding: 5px 6px; text-align: left; }
    th { background: #f2f2f2; font-weight: 700; }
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
  <div class="title">Fee Rebate Report</div>
  <div class="summary">
    <span>Total Students: ${summary.totalStudents}</span>
    <span>Total Original Fee: ${summary.totalOriginalFee}</span>
    <span>Total Rebate: ${summary.totalRebate}</span>
    <span>Total Final Fee: ${summary.totalFinalFee}</span>
  </div>
  <table>
    <thead>
      <tr>
        <th>Username</th>
        <th>Adm No</th>
        <th>Name</th>
        <th>Father Name</th>
        <th>Class</th>
        <th>Section</th>
        <th>Roll No</th>
        <th>Type</th>
        <th>Gender</th>
        <th>Rules</th>
        <th>Original Fee</th>
        <th>Rebate</th>
        <th>Final Fee</th>
      </tr>
    </thead>
    <tbody>${htmlRows}</tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
  };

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
          {/* Title */}
          <Typography
            fontSize={13}
            fontWeight={600}
            sx={{ mb: 2.25, letterSpacing: "0.04em", background: "linear-gradient(90deg,#6d28d9,#db2777,#f26522)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block" }}
          >
            FEE REBATE REPORT
          </Typography>

          {/* Filter Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(5, 1fr)",
              },
              gap: 1.5,
              mb: 2,
            }}
          >
            <FormControl fullWidth size="small" sx={fieldSx}>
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

            <FormControl fullWidth size="small" sx={fieldSx}>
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

            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                displayEmpty
                value={studentType}
                onChange={(e) => setStudentType(e.target.value)}
                renderValue={(selected) =>
                  selected ? selected : <span style={{ color: "#94a3b8" }}>Student Type</span>
                }
              >
                <MenuItem value="" sx={{ fontSize: 11.5 }}>
                  All Student Types
                </MenuItem>
                {(options.studentTypes || []).map((st) => (
                  <MenuItem key={st} value={st} sx={{ fontSize: 11.5 }}>
                    {st}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                displayEmpty
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                renderValue={(selected) =>
                  selected ? selected : <span style={{ color: "#94a3b8" }}>Gender</span>
                }
              >
                <MenuItem value="" sx={{ fontSize: 11.5 }}>
                  All Genders
                </MenuItem>
                {(options.genders || []).map((g) => (
                  <MenuItem key={g} value={g} sx={{ fontSize: 11.5 }}>
                    {g}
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
          </Box>

          {/* 4 Summary Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(4, 1fr)",
              },
              gap: 1.75,
              mb: 1.75,
            }}
          >
            {[
              { label: "Total Students", value: summary.totalStudents },
              { label: "Total Original Fee", value: summary.totalOriginalFee },
              { label: "Total Rebate", value: summary.totalRebate },
              { label: "Total Final Fee", value: summary.totalFinalFee },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "2px",
                  p: 1.75,
                  bgcolor: "#fff",
                }}
              >
                <Typography fontSize={11} color="#64748b">
                  {item.label}
                </Typography>
                <Divider sx={{ my: 1, borderColor: "#f1f5f9" }} />
                <Typography fontSize={14} fontWeight={500} color="#1e293b">
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Dynamic Breakdown Cards */}
          {breakdown.length > 0 && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(4, 1fr)",
                },
                gap: 1.75,
                mb: 2,
              }}
            >
              {breakdown.map((bk) => (
                <Box
                  key={bk.label}
                  sx={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "2px",
                    p: 1.75,
                    bgcolor: "#fff",
                  }}
                >
                  <Typography fontSize={11} fontWeight={600} color="#1e293b">
                    {bk.label} ({bk.count})
                  </Typography>
                  <Divider sx={{ my: 1, borderColor: "#f1f5f9" }} />
                  <Typography fontSize={11.5} color="#475569">
                    Rebate:{" "}
                    <span style={{ color: PRIMARY_ORANGE, fontWeight: 500 }}>
                      {bk.rebate}
                    </span>
                  </Typography>
                </Box>
              ))}
            </Box>
          )}

          {/* Print & Export to Excel */}
          <Stack direction="row" spacing={1.25} mb={1.75}>
            <Button
              variant="outlined"
              size="small"
              disabled={sortedRecords.length === 0}
              startIcon={<PrintOutlined sx={{ fontSize: 15 }} />}
              onClick={handlePrint}
              sx={softBtn("#1c7ed6")}
            >
              Print
            </Button>
            <Button
              variant="contained"
              size="small"
              disableElevation
              disabled={sortedRecords.length === 0}
              startIcon={<DownloadOutlined sx={{ fontSize: 15 }} />}
              onClick={handleExportExcel}
              sx={softBtn("#2b8a3e")}
            >
              Export to Excel
            </Button>
          </Stack>

          {/* Table */}
          <TableContainer sx={tableSx}>
            <Table size="small" sx={{ minWidth: 1150 }}>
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
                    { key: "username", label: "Username" },
                    { key: "admNo", label: "Adm No" },
                    { key: "name", label: "Name" },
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
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Father Name
                  </TableCell>
                  {[
                    { key: "className", label: "Class" },
                    { key: "section", label: "Section" },
                    { key: "rollNo", label: "Roll No" },
                    { key: "type", label: "Type" },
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
                    Gender
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Matching Rules
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Original Fee
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    Rebate
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Final Fee
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && sortedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={15} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                    </TableCell>
                  </TableRow>
                ) : sortedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={15} align="center" sx={{ py: 5, borderBottom: 0 }}>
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
                      <TableCell sx={{ fontSize: 11.5, color: "#475569" }}>
                        {row.username || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.admNo}</TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11.5,
                          color: "#1677ff",
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Box
                          component="span"
                          onClick={() => navigate(`/school/students/admission/view/${row.studentId || row._id}`)}
                          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                        >
                          {row.name}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.fatherName || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.className}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.section || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.type || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.gender || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.matchingRules || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.originalFee}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.rebate}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>
                        {row.finalFee}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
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
          </Box>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearFeeRebateReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearFeeRebateReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}