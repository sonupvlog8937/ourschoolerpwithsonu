import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  clearAttendanceWorkingDaysReportError,
  fetchAttendanceWorkingDaysFilters,
  fetchAttendanceWorkingDaysReport,
  resetAttendanceWorkingDaysReport,
} from "../../../state/attendanceWorkingDaysReportSlice";
import { baseUrl } from "../../../environment";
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


const ACCENT = "#6d28d9";

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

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

export default function AttendanceWorkingDays() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    schoolInfo,
    classes,
    sections,
    terms,
    items,
    selectedClassNames,
    selectedSections: loadedSections,
    hasSearched,
    loading,
    error,
  } = useSelector((state) => state.attendanceWorkingDaysReport);

  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [selectedTerms, setSelectedTerms] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [orderBy, setOrderBy] = useState("");
  const [order, setOrder] = useState("asc");
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    dispatch(fetchAttendanceWorkingDaysFilters());
    return () => {
      dispatch(resetAttendanceWorkingDaysReport());
    };
  }, [dispatch]);

  const handleSearch = () => {
    if (!selectedClass?._id || !selectedSection) {
      setToastMsg("Please select both Class and Section");
      setToastOpen(true);
      return;
    }
    setSelectedIds([]);
    dispatch(
      fetchAttendanceWorkingDaysReport({
        classIds: selectedClass._id,
        sections: selectedSection,
        terms: selectedTerms.join(","),
      })
    );
  };

  const handleSort = (field) => {
    const isAsc = orderBy === field && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(field);
  };

  const sortedRows = useMemo(() => {
    if (!hasSearched) return [];
    if (!orderBy) return items;
    const copy = [...items];
    copy.sort((a, b) => {
      const valA = String(a[orderBy] ?? "").toLowerCase();
      const valB = String(b[orderBy] ?? "").toLowerCase();
      if (orderBy === "rollNo") {
        const numA = Number(valA);
        const numB = Number(valB);
        if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
          return order === "asc" ? numA - numB : numB - numA;
        }
      }
      if (valA < valB) return order === "asc" ? -1 : 1;
      if (valA > valB) return order === "asc" ? 1 : -1;
      return 0;
    });
    return copy;
  }, [items, hasSearched, orderBy, order]);

  const allSelected =
    sortedRows.length > 0 &&
    sortedRows.every((row) => selectedIds.includes(row._id));
  const someSelected =
    sortedRows.some((row) => selectedIds.includes(row._id)) && !allSelected;

  const handleToggleAll = (checked) => {
    if (checked) {
      setSelectedIds(sortedRows.map((row) => row._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePrint = () => {
    const rowsToPrint =
      selectedIds.length > 0
        ? sortedRows.filter((r) => selectedIds.includes(r._id))
        : sortedRows;
    if (rowsToPrint.length === 0) return;

    const serverBase = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = schoolInfo?.school_image
      ? schoolInfo.school_image.startsWith("http")
        ? schoolInfo.school_image
        : `${serverBase}/images/uploaded/school/${schoolInfo.school_image}`
      : "";

    const now = new Date();
    const printDate = `${String(now.getDate()).padStart(2, "0")}/${String(
      now.getMonth() + 1
    ).padStart(2, "0")}/${now.getFullYear()}`;

    const rowsHtml = rowsToPrint
      .map(
        (row) => `
          <tr>
            <td>${escapeHtml(row.name)}</td>
            <td>${escapeHtml(row.rollNo)}</td>
            <td>${escapeHtml(row.admNo)}</td>
            <td>${escapeHtml(row.contact)}</td>
            <td>${escapeHtml(row.overall)}</td>
            <td>${escapeHtml(row.percentage)}</td>
          </tr>
        `
      )
      .join("");

    const printWindow = window.open("", "_blank", "width=1100,height=750");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Student Attendance With Working Days Report</title>
          <style>
            body {
              font-family: Arial, Helvetica, sans-serif;
              margin: 24px;
              color: #111827;
            }
            .school-header {
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
              margin-bottom: 14px;
              min-height: 70px;
            }
            .school-logo {
              position: absolute;
              left: 0;
              top: 0;
              width: 68px;
              height: 68px;
              object-fit: contain;
            }
            .school-meta {
              text-align: center;
            }
            .school-name {
              font-size: 18px;
              font-weight: 700;
              text-transform: uppercase;
              margin: 0 0 4px 0;
            }
            .school-line {
              font-size: 12px;
              margin: 2px 0;
              color: #374151;
            }
            .report-title {
              text-align: center;
              font-size: 15px;
              font-weight: 700;
              margin: 12px 0 10px 0;
            }
            .meta-bar {
              display: flex;
              justify-content: space-between;
              font-size: 12px;
              margin-bottom: 10px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 11.5px;
            }
            th, td {
              border: 1px solid #d1d5db;
              padding: 6px 8px;
              text-align: left;
            }
            th {
              background-color: #00b894;
              color: #111827;
              font-weight: 600;
            }
            @media print {
              body { margin: 12px; }
              th {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="school-header">
            ${logoUrl ? `<img class="school-logo" src="${escapeHtml(logoUrl)}" alt="School Logo" />` : ""}
            <div class="school-meta">
              <div class="school-name">${escapeHtml(schoolInfo?.school_name || "SCHOOL")}</div>
              ${schoolInfo?.address ? `<div class="school-line">${escapeHtml(schoolInfo.address)}</div>` : ""}
              ${schoolInfo?.email ? `<div class="school-line">Email: ${escapeHtml(schoolInfo.email)}</div>` : ""}
              ${schoolInfo?.phone ? `<div class="school-line">Ph: ${escapeHtml(schoolInfo.phone)}</div>` : ""}
            </div>
          </div>
          <div class="report-title">Student Attendance With Working Days Report</div>
          <div class="meta-bar">
            <div>
              <div>Class: ${escapeHtml(selectedClassNames)}</div>
              <div>Section: ${escapeHtml(loadedSections)}</div>
            </div>
            <div>Print Date: ${escapeHtml(printDate)}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No</th>
                <th>Admn No</th>
                <th>Contact no.</th>
                <th>Overall</th>
                <th>%age</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  const columns = [
    { id: "sno", label: "S.no", sortable: false },
    { id: "username", label: "Username", sortable: true },
    { id: "name", label: "Name", sortable: true },
    { id: "className", label: "Class", sortable: true },
    { id: "section", label: "Section", sortable: true },
    { id: "rollNo", label: "Roll No", sortable: true },
    { id: "admNo", label: "Adm No", sortable: true },
    { id: "contact", label: "Contact", sortable: true },
    { id: "fatherName", label: "Father Name", sortable: false },
    { id: "overall", label: "Overall", sortable: false },
    { id: "percentage", label: "%age", sortable: false },
  ];

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      fontSize: "11.5px",
      "&.Mui-focused fieldset": { borderColor: ACCENT },
    },
  };

  return (
    <Box sx={{ ...UPGRADE_SX, p: { xs: 1.5, sm: 2.5 }, background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)", minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          ...cardTopSx,
          p: { xs: 2, sm: 3 },
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          backgroundColor: "#ffffff",
        }}
      >
        <Typography
          sx={{
            color: ACCENT,
            fontWeight: 600,
            fontSize: "13px",
            letterSpacing: "0.3px",
            textTransform: "uppercase",
            mb: 2,
          }}
        >
          ATTENDANCE WITH WORKING DAYS REPORT
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr auto" },
            gap: 1.5,
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Autocomplete
            size="small"
            options={classes}
            value={selectedClass}
            onChange={(_, val) => setSelectedClass(val)}
            getOptionLabel={(opt) => opt?.label || ""}
            isOptionEqualToValue={(opt, val) => String(opt._id) === String(val?._id)}
            noOptionsText="No Data"
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Select Class"
                sx={inputSx}
              />
            )}
          />

          <Autocomplete
            size="small"
            options={sections}
            value={selectedSection}
            onChange={(_, val) => setSelectedSection(val)}
            noOptionsText="No Data"
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Select Section"
                sx={inputSx}
              />
            )}
          />

          <Autocomplete
            multiple
            size="small"
            options={terms}
            value={selectedTerms}
            onChange={(_, val) => setSelectedTerms(val)}
            noOptionsText="No Data"
            limitTags={1}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={selectedTerms.length === 0 ? "Select Attendance Term" : ""}
                sx={inputSx}
              />
            )}
          />

          <Button
            variant="contained"
            size="small"
            disabled={loading}
            onClick={handleSearch}
            sx={{
              textTransform: "none",
              minWidth: 80,
              height: 36,
              background: "linear-gradient(135deg,#6d28d9,#db2777)",
              color: "#ffffff",
              transition: "all .2s ease",
              boxShadow: "none",
              "&:hover": {
                filter: "brightness(1.1)",
                transform: "translateY(-1px)",
                boxShadow: "0 4px 10px rgba(109,40,217,.35)",
              },
            }}
          >
            Search
          </Button>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<PrintIcon fontSize="small" />}
            onClick={handlePrint}
            disabled={loading || sortedRows.length === 0}
            sx={softBtn("#1c7ed6")}
          >
            Print
          </Button>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => dispatch(clearAttendanceWorkingDaysReportError())}
          >
            {error}
          </Alert>
        )}

        <TableContainer sx={tableSx}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                <TableCell padding="checkbox" sx={{ borderBottom: "1px solid #e5e7eb" }}>
                  <Checkbox
                    size="small"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={(e) => handleToggleAll(e.target.checked)}
                    sx={{
                      color: "#d1d5db",
                      "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: ACCENT },
                    }}
                  />
                </TableCell>
                {columns.map((col) => (
                  <TableCell
                    key={col.id}
                    sx={{
                      fontWeight: 600,
                      fontSize: "11px",
                      color: "#374151",
                      whiteSpace: "nowrap",
                      py: 1.4,
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    {col.sortable ? (
                      <TableSortLabel
                        active={orderBy === col.id}
                        direction={orderBy === col.id ? order : "asc"}
                        onClick={() => handleSort(col.id)}
                      >
                        {col.label}
                      </TableSortLabel>
                    ) : (
                      col.label
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={26} sx={{ color: ACCENT }} />
                  </TableCell>
                </TableRow>
              ) : !hasSearched || sortedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 5, color: "#9ca3af" }}>
                    <InboxOutlinedIcon sx={{ fontSize: 36, mb: 0.5, opacity: 0.6 }} />
                    <Typography variant="body2">No Data</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sortedRows.map((row, idx) => {
                  const isSelected = selectedIds.includes(row._id);
                  return (
                    <TableRow
                      key={row._id}
                      hover
                      selected={isSelected}
                      sx={{
                        "&:hover": { backgroundColor: "#f3f4f6" },
                        "&.Mui-selected": { backgroundColor: "#eef2f6" },
                        "&.Mui-selected:hover": { backgroundColor: "#e5e7eb" },
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={isSelected}
                          onChange={() => handleToggleRow(row._id)}
                          sx={{
                            color: "#d1d5db",
                            "&.Mui-checked": { color: ACCENT },
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {idx + 1}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.username}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", whiteSpace: "nowrap" }}>
                        <Box
                          component="span"
                          onClick={() =>
                            navigate(`/school/students/admission/view/${row.studentId}`)
                          }
                          sx={{
                            color: "#2563eb",
                            cursor: "pointer",
                            "&:hover": { textDecoration: "underline" },
                          }}
                        >
                          {row.name}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.className}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.section}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.rollNo}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.admNo}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.contact}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", whiteSpace: "nowrap" }}>
                        {row.fatherName}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.overall}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151" }}>
                        {row.percentage}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToastOpen(false)}
          severity="warning"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toastMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
}