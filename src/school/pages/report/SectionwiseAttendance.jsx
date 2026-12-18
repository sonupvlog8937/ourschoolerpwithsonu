import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  clearSectionwiseAttendanceReportError,
  fetchSectionwiseAttendanceReport,
} from "../../../state/sectionwiseAttendanceReportSlice";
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

const formatDMY = (ymd) => {
  if (!ymd) {
    const now = new Date();
    return `${String(now.getDate()).padStart(2, "0")}/${String(
      now.getMonth() + 1
    ).padStart(2, "0")}/${now.getFullYear()}`;
  }
  const parts = String(ymd).split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return ymd;
};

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

export default function SectionwiseAttendance() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { date: loadedDate, items, schoolInfo, loading, error } = useSelector(
    (state) => state.sectionwiseAttendanceReport
  );

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    dispatch(fetchSectionwiseAttendanceReport());
  }, [dispatch]);

  const handleSearch = () => {
    setSelectedIds([]);
    dispatch(
      fetchSectionwiseAttendanceReport(selectedDate ? { date: selectedDate } : {})
    );
  };

  const displayTotals = useMemo(
    () =>
      items.reduce(
        (acc, r) => {
          acc.total += Number(r.total || 0);
          acc.present += Number(r.present || 0);
          acc.absent += Number(r.absent || 0);
          acc.halfDay += Number(r.halfDay || 0);
          acc.late += Number(r.late || 0);
          return acc;
        },
        { total: 0, present: 0, absent: 0, halfDay: 0, late: 0 }
      ),
    [items]
  );

  const allSelected =
    items.length > 0 && items.every((row) => selectedIds.includes(row._id));
  const someSelected =
    items.some((row) => selectedIds.includes(row._id)) && !allSelected;

  const handleToggleAll = (checked) => {
    if (checked) {
      setSelectedIds(items.map((row) => row._id));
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
        ? items.filter((r) => selectedIds.includes(r._id))
        : items;
    if (rowsToPrint.length === 0) return;

    const printTotals = rowsToPrint.reduce(
      (acc, r) => {
        acc.total += Number(r.total || 0);
        acc.present += Number(r.present || 0);
        acc.absent += Number(r.absent || 0);
        acc.halfDay += Number(r.halfDay || 0);
        acc.late += Number(r.late || 0);
        return acc;
      },
      { total: 0, present: 0, absent: 0, halfDay: 0, late: 0 }
    );

    const serverBase = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = schoolInfo?.school_image
      ? schoolInfo.school_image.startsWith("http")
        ? schoolInfo.school_image
        : `${serverBase}/images/uploaded/school/${schoolInfo.school_image}`
      : "";

    const attendanceDateLabel = formatDMY(selectedDate || loadedDate);
    const printDateLabel = formatDMY("");

    const rowsHtml = rowsToPrint
      .map(
        (row, idx) => `
          <tr class="${idx % 2 === 1 ? "alt" : ""}">
            <td>${escapeHtml(row.className)}</td>
            <td>${escapeHtml(row.section)}</td>
            <td>${Number(row.total || 0)}</td>
            <td>${Number(row.present || 0)}</td>
            <td>${Number(row.absent || 0)}</td>
            <td>${Number(row.halfDay || 0)}</td>
            <td>${Number(row.late || 0)}</td>
          </tr>
        `
      )
      .join("");

    const printWindow = window.open("", "_blank", "width=1000,height=750");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Sectionwise Attendance Report</title>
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
              font-size: 14px;
              font-weight: 700;
              text-transform: uppercase;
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
              font-size: 12px;
            }
            th, td {
              padding: 7px 10px;
              text-align: left;
              border-bottom: 1px solid #e5e7eb;
            }
            th {
              background-color: #1e3a8a;
              color: #ffffff;
              font-weight: 600;
            }
            tr.alt td {
              background-color: #f3f4f6;
            }
            tfoot td {
              background-color: #f3f4f6;
              font-weight: 600;
            }
            @media print {
              body { margin: 12px; }
              th, tr.alt td, tfoot td {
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
          <div class="report-title">SECTIONWISE ATTENDANCE REPORT</div>
          <div class="meta-bar">
            <div>Attendance Date: ${escapeHtml(attendanceDateLabel)}</div>
            <div>Print Date: ${escapeHtml(printDateLabel)}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Class</th>
                <th>Section</th>
                <th>Total</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Half Day</th>
                <th>Late</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td></td>
                <td></td>
                <td>${printTotals.total}</td>
                <td>${printTotals.present}</td>
                <td>${printTotals.absent}</td>
                <td>${printTotals.halfDay}</td>
                <td>${printTotals.late}</td>
              </tr>
            </tfoot>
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
          SECTIONWISE ATTENDANCE REPORT
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mb: 1.5 }}>
          <TextField
            type="date"
            size="small"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{
              width: 180,
              "& .MuiOutlinedInput-root": {
                fontSize: "12px",
                "&.Mui-focused fieldset": { borderColor: ACCENT },
              },
            }}
          />
          <Button
            variant="contained"
            size="small"
            disabled={loading}
            onClick={handleSearch}
            sx={{
              textTransform: "none",
              minWidth: 80,
              height: 34,
              backgroundColor: ACCENT,
              color: "#ffffff",
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "#d9531e",
                boxShadow: "none",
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
            disabled={loading || items.length === 0}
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
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => dispatch(clearSectionwiseAttendanceReportError())}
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
                {["Class", "Section", "Total", "Present", "Absent", "Half Day", "Late"].map(
                  (header) => (
                    <TableCell
                      key={header}
                      sx={{
                        fontWeight: 600,
                        fontSize: "12px",
                        color: "#374151",
                        whiteSpace: "nowrap",
                        py: 1.4,
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      {header}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>
            <TableBody sx={BODY_SX}>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={26} sx={{ color: ACCENT }} />
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: "#9ca3af" }}>
                    <InboxOutlinedIcon sx={{ fontSize: 36, mb: 0.5, opacity: 0.6 }} />
                    <Typography variant="body2">No Data</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {items.map((row) => {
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
                        <TableCell sx={{ fontSize: "12px", color: "#374151", py: 1.3 }}>
                          {row.className}
                        </TableCell>
                        <TableCell sx={{ fontSize: "12px", color: "#374151", py: 1.3 }}>
                          {row.section}
                        </TableCell>
                        <TableCell sx={{ fontSize: "12px", color: "#374151", py: 1.3 }}>
                          {row.total}
                        </TableCell>
                        <TableCell sx={{ fontSize: "12px", color: "#374151", py: 1.3 }}>
                          {row.present}
                        </TableCell>
                        <TableCell sx={{ fontSize: "12px", color: "#374151", py: 1.3 }}>
                          {row.absent}
                        </TableCell>
                        <TableCell sx={{ fontSize: "12px", color: "#374151", py: 1.3 }}>
                          {row.halfDay}
                        </TableCell>
                        <TableCell sx={{ fontSize: "12px", color: "#374151", py: 1.3 }}>
                          {row.late}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow sx={{ backgroundColor: "#fafafa" }}>
                    <TableCell padding="checkbox" />
                    <TableCell sx={{ fontSize: "12px", fontWeight: 600 }} />
                    <TableCell sx={{ fontSize: "12px", fontWeight: 600 }} />
                    <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.total}
                    </TableCell>
                    <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.present}
                    </TableCell>
                    <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.absent}
                    </TableCell>
                    <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.halfDay}
                    </TableCell>
                    <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.late}
                    </TableCell>
                  </TableRow>
                </>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ display: "flex", justifyContent: "center", mt: 2.5 }}>
          <Button
            variant="contained"
            size="small"
            onClick={() => navigate("/school/reports/student-attendance")}
            sx={{
              textTransform: "none",
              backgroundColor: ACCENT,
              color: "#ffffff",
              boxShadow: "none",
              px: 2.5,
              "&:hover": {
                backgroundColor: "#d9531e",
                boxShadow: "none",
              },
            }}
          >
            View More
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}