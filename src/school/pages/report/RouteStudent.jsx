import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  MenuItem,
  Paper,
  Select,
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
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  clearRouteStudentReportError,
  fetchRouteStudentFilters,
  fetchRouteStudentReport,
  resetRouteStudentReport,
} from "../../../state/routeStudentReportSlice";
import { baseUrl } from "../../../environment";

/* ---- UI theme helpers (colorful, compact, low-radius) ---- */
const HEAD_SX = {
  "& .MuiTableCell-root": {
    backgroundColor: "#4f46e5 !important",
    color: "#ffffff !important",
    borderBottomColor: "#1e3a8a",
  },
  "& .MuiTableCell-root .MuiTypography-root": { color: "#ffffff !important" },
  "& .MuiTableSortLabel-root, & .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active": {
    color: "#ffffff !important",
  },
  "& .MuiTableSortLabel-icon": { color: "#fdba74 !important" },
  "& .MuiCheckbox-root": { color: "#bfdbfe !important" },
  "& .MuiCheckbox-root.Mui-checked, & .MuiCheckbox-root.MuiCheckbox-indeterminate": {
    color: "#fdba74 !important",
  },
};
const BODY_SX = {
  "& .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f8fafc" },
  "& .MuiTableRow-root:hover": { backgroundColor: "#eef4ff" },
  "& .MuiTableRow-root.Mui-selected": { backgroundColor: "#fff1e6" },
};


const ACCENT = "#f26522";

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const UI_ACCENT = "#f26522";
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
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+1)": { backgroundColor: "#4f46e5 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+2)": { backgroundColor: "#7c3aed !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+3)": { backgroundColor: "#db2777 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+4)": { backgroundColor: "#ea580c !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+5)": { backgroundColor: "#0d9488 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+6)": { backgroundColor: "#2563eb !important" },
  "& .MuiTableHead-root .MuiTableCell-root": { color: "#ffffff !important", fontWeight: 600, letterSpacing: ".2px", borderBottomColor: "transparent !important", position: "sticky", top: 0, zIndex: 2 },
  "& .MuiTableHead-root .MuiTableCell-root .MuiTypography-root, & .MuiTableHead-root .MuiTableSortLabel-root, & .MuiTableHead-root .MuiTableSortLabel-root:hover, & .MuiTableHead-root .MuiTableSortLabel-root.Mui-active": { color: "#ffffff !important" },
  "& .MuiTableHead-root .MuiTableSortLabel-icon": { color: "#fde68a !important" },
  "& .MuiTableHead-root .MuiCheckbox-root": { color: "#e0e7ff !important" },
  "& .MuiTableHead-root .MuiCheckbox-root.Mui-checked, & .MuiTableHead-root .MuiCheckbox-root.MuiCheckbox-indeterminate": { color: "#fde68a !important" },
  "& .MuiTableContainer-root": { maxHeight: "72vh", scrollbarWidth: "thin", scrollbarColor: `${UI_ACCENT} #f1f5f9` },
  "& .MuiTableContainer-root::-webkit-scrollbar": { height: 8, width: 8 },
  "& .MuiTableContainer-root::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "& .MuiTableContainer-root::-webkit-scrollbar-thumb": { background: `linear-gradient(180deg, ${UI_ACCENT}, #db2777)`, borderRadius: "2px" },
};

export default function RouteStudent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    routes,
    stoppages,
    statuses,
    items,
    school,
    hasSearched,
    loading,
    error,
  } = useSelector((state) => state.routeStudentReport);

  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedStoppage, setSelectedStoppage] = useState(null);
  const [studentStatus, setStudentStatus] = useState("CURRENTLY STUDYING");
  const [selectedIds, setSelectedIds] = useState([]);
  const [orderBy, setOrderBy] = useState("");
  const [order, setOrder] = useState("asc");

  useEffect(() => {
    dispatch(fetchRouteStudentFilters());
    return () => {
      dispatch(resetRouteStudentReport());
    };
  }, [dispatch]);

  const availableStoppages = useMemo(() => {
    if (!selectedRoute?._id) return [];
    return stoppages.filter((s) => String(s.routeId) === String(selectedRoute._id));
  }, [stoppages, selectedRoute]);

  const handleRouteChange = (_, value) => {
    setSelectedRoute(value);
    setSelectedStoppage(null);
  };

  const handleSearch = () => {
    if (!selectedRoute && !selectedStoppage) return;
    setSelectedIds([]);
    dispatch(
      fetchRouteStudentReport({
        routeId: selectedRoute?._id || "",
        stoppageId: selectedStoppage?._id || "",
        studentStatus: studentStatus || "CURRENTLY STUDYING",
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
      const numA = Number(valA);
      const numB = Number(valB);
      if (
        orderBy === "rollNo" &&
        !Number.isNaN(numA) &&
        !Number.isNaN(numB)
      ) {
        return order === "asc" ? numA - numB : numB - numA;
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

  const getActiveRows = () => {
    if (selectedIds.length > 0) {
      const selectedSet = new Set(selectedIds);
      return sortedRows.filter((row) => selectedSet.has(row._id));
    }
    return sortedRows;
  };

  const handlePrint = () => {
    const rowsToPrint = getActiveRows();
    if (rowsToPrint.length === 0) return;

    const serverBase = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = school?.school_image
      ? school.school_image.startsWith("http")
        ? school.school_image
        : `${serverBase}/images/uploaded/school/${school.school_image}`
      : "";

    const rowsHtml = rowsToPrint
      .map(
        (row) => `
          <tr>
            <td>${escapeHtml(row.username)}</td>
            <td>${escapeHtml(row.className)}</td>
            <td>${escapeHtml(row.section)}</td>
            <td>${escapeHtml(row.rollNo)}</td>
            <td>${escapeHtml(row.name)}</td>
            <td>${escapeHtml(row.fatherName)}</td>
            <td>${escapeHtml(row.contactNo)}</td>
            <td>${escapeHtml(row.admissionNo)}</td>
            <td>${escapeHtml(row.stoppageName)}</td>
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
          <title>Route Student Report</title>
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
              margin-bottom: 18px;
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
              margin: 14px 0 16px 0;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 12px;
            }
            th, td {
              border: 1px solid #d1d5db;
              padding: 7px 9px;
              text-align: left;
            }
            th {
              background-color: #1e3a8a;
              color: #ffffff;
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
              <div class="school-name">${escapeHtml(school?.school_name || "SCHOOL")}</div>
              ${school?.address ? `<div class="school-line">${escapeHtml(school.address)}</div>` : ""}
              ${school?.email ? `<div class="school-line">Email: ${escapeHtml(school.email)}</div>` : ""}
              ${school?.phone ? `<div class="school-line">Ph: ${escapeHtml(school.phone)}</div>` : ""}
            </div>
          </div>
          <div class="report-title">Route Student Report</div>
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Class</th>
                <th>Section</th>
                <th>Roll No</th>
                <th>Name</th>
                <th>Father Name</th>
                <th>Contact No.</th>
                <th>Admission No.</th>
                <th>Stoppage Name</th>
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

  const handleExportExcel = () => {
    const rowsToExport = getActiveRows();
    if (rowsToExport.length === 0) return;

    const worksheetData = rowsToExport.map((row, idx) => ({
      "S.no": idx + 1,
      Username: row.username,
      Class: row.className,
      Section: row.section,
      "Roll No": row.rollNo,
      Name: row.name,
      "Father Name": row.fatherName,
      "Contact No.": row.contactNo,
      "Admission No.": row.admissionNo,
      "Stoppage Name": row.stoppageName,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Route Student Report");
    XLSX.writeFile(workbook, "Route_Student_Report.xlsx");
  };

  const canSearch = Boolean(selectedRoute || selectedStoppage);

  const columns = [
    { id: "sno", label: "S.no", sortable: false },
    { id: "username", label: "Username", sortable: true },
    { id: "className", label: "Class", sortable: true },
    { id: "section", label: "Section", sortable: true },
    { id: "rollNo", label: "Roll No", sortable: true },
    { id: "name", label: "Name", sortable: true },
    { id: "fatherName", label: "Father Name", sortable: false },
    { id: "contactNo", label: "Contact No.", sortable: false },
    { id: "admissionNo", label: "Admission No.", sortable: true },
    { id: "stoppageName", label: "Stoppage Name", sortable: true },
  ];

  return (
    <Box sx={{ ...UPGRADE_SX, background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)", minHeight: "calc(100vh - 64px)", p: { xs: 1.5, sm: 2.5 } }}>
      <Paper
        elevation={0}
        sx={{
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "3px",
            background: "linear-gradient(90deg, #2563eb, #7c3aed, #e11d48, #f26522)",
          },
          p: { xs: 2, sm: 3 },
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          backgroundColor: "#ffffff",
        }}
      >
        <Typography
          sx={{
            background: "linear-gradient(90deg,#6d28d9,#db2777,#f26522)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block",
            fontWeight: 600,
            fontSize: "14px",
            letterSpacing: "0.3px",
            textTransform: "uppercase",
            mb: 2,
          }}
        >
          ROUTE STUDENT REPORT
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(180px, 1fr))" },
            gap: 1.5,
            mb: 1.5,
          }}
        >
          <Autocomplete
            size="small"
            options={routes}
            value={selectedRoute}
            onChange={handleRouteChange}
            getOptionLabel={(opt) => opt?.routeName || ""}
            isOptionEqualToValue={(opt, val) => String(opt._id) === String(val?._id)}
            noOptionsText="No Data"
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Route"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontSize: "12px",
                    "&.Mui-focused fieldset": { borderColor: ACCENT },
                  },
                }}
              />
            )}
          />

          <Autocomplete
            size="small"
            options={availableStoppages}
            value={selectedStoppage}
            onChange={(_, val) => setSelectedStoppage(val)}
            getOptionLabel={(opt) => opt?.label || opt?.stoppageName || ""}
            isOptionEqualToValue={(opt, val) => String(opt._id) === String(val?._id)}
            noOptionsText="No Data"
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Stoppage"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontSize: "12px",
                    "&.Mui-focused fieldset": { borderColor: ACCENT },
                  },
                }}
              />
            )}
          />

          <FormControl size="small" fullWidth>
            <Select
              value={studentStatus}
              onChange={(e) => setStudentStatus(e.target.value)}
              sx={{
                fontSize: "12px",
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: ACCENT,
                },
              }}
            >
              {statuses.map((st) => (
                <MenuItem key={st} value={st} sx={{ fontSize: "12px" }}>
                  {st}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ mb: 1.5 }}>
          <Button
            variant="contained"
            size="small"
            disabled={!canSearch || loading}
            onClick={handleSearch}
            sx={{
              textTransform: "none",
              minWidth: 120,
              height: 34,
              backgroundColor: canSearch ? ACCENT : "#f3f4f6",
              color: canSearch ? "#ffffff" : "#9ca3af",
              boxShadow: "none",
              border: canSearch ? "none" : "1px solid #e5e7eb",
              "&:hover": {
                backgroundColor: canSearch ? "#d9531e" : "#f3f4f6",
                boxShadow: "none",
              },
              "&.Mui-disabled": {
                backgroundColor: "#f3f4f6",
                color: "#9ca3af",
              },
            }}
          >
            Search
          </Button>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<PrintIcon fontSize="small" />}
            onClick={handlePrint}
            disabled={loading || sortedRows.length === 0}
            sx={{
              textTransform: "none",
              color: "#6b7280",
              borderColor: "#d1d5db",
              backgroundColor: "#f9fafb",
              "&:hover": {
                borderColor: ACCENT,
                color: ACCENT,
                backgroundColor: "#fff7ed",
              },
            }}
          >
            Print
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<FileDownloadIcon fontSize="small" />}
            onClick={handleExportExcel}
            disabled={loading || sortedRows.length === 0}
            sx={{
              textTransform: "none",
              color: "#6b7280",
              borderColor: "#d1d5db",
              backgroundColor: "#f9fafb",
              "&:hover": {
                borderColor: ACCENT,
                color: ACCENT,
                backgroundColor: "#fff7ed",
              },
            }}
          >
            Export to Excel
          </Button>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => dispatch(clearRouteStudentReportError())}
          >
            {error}
          </Alert>
        )}

        <TableContainer
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: "2px",
            overflowX: "auto",
          }}
        >
          <Table size="small">
            <TableHead sx={HEAD_SX}>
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
                      fontSize: "12px",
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
            <TableBody sx={BODY_SX}>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={26} sx={{ color: ACCENT }} />
                  </TableCell>
                </TableRow>
              ) : !hasSearched || sortedRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 5, color: "#9ca3af" }}>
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
                        "&:hover": { backgroundColor: "#f9fafb" },
                        "&.Mui-selected": { backgroundColor: "#fff7ed" },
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
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {idx + 1}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.username}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.className}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.section}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.rollNo}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px" }}>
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
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.fatherName}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.contactNo}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.admissionNo}
                      </TableCell>
                      <TableCell sx={{ fontSize: "12px", color: "#374151" }}>
                        {row.stoppageName}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}