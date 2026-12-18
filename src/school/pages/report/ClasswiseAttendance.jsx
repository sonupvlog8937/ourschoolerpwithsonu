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
  clearClasswiseAttendanceReportError,
  fetchClasswiseAttendanceReport,
} from "../../../state/classwiseAttendanceReportSlice";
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

export default function ClasswiseAttendance() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { date: loadedDate, items, schoolInfo, loading, error } = useSelector(
    (state) => state.classwiseAttendanceReport
  );

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    dispatch(fetchClasswiseAttendanceReport());
  }, [dispatch]);

  const handleSearch = () => {
    setSelectedIds([]);
    dispatch(
      fetchClasswiseAttendanceReport(selectedDate ? { date: selectedDate } : {})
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
          <title>Classwise Attendance Report</title>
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
              background-color: #267ec4;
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
          <div class="report-title">CLASSWISE ATTENDANCE REPORT</div>
          <div class="meta-bar">
            <div>Attendance Date: ${escapeHtml(attendanceDateLabel)}</div>
            <div>Print Date: ${escapeHtml(printDateLabel)}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Class</th>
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
          CLASSWISE ATTENDANCE REPORT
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
                fontSize: "11.5px",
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
            disabled={loading || items.length === 0}
            sx={softBtn("#1c7ed6")}
          >
            Print
          </Button>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => dispatch(clearClasswiseAttendanceReportError())}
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
                {["Class", "Total", "Present", "Absent", "Half Day", "Late"].map(
                  (header) => (
                    <TableCell
                      key={header}
                      sx={{
                        fontWeight: 600,
                        fontSize: "11px",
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
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={26} sx={{ color: ACCENT }} />
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5, color: "#9ca3af" }}>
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
                        <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                          {row.className}
                        </TableCell>
                        <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                          {row.total}
                        </TableCell>
                        <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                          {row.present}
                        </TableCell>
                        <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                          {row.absent}
                        </TableCell>
                        <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                          {row.halfDay}
                        </TableCell>
                        <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                          {row.late}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow sx={{ backgroundColor: "#fafafa" }}>
                    <TableCell padding="checkbox" />
                    <TableCell sx={{ fontSize: "11px", fontWeight: 600 }} />
                    <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.total}
                    </TableCell>
                    <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.present}
                    </TableCell>
                    <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.absent}
                    </TableCell>
                    <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#111827" }}>
                      {displayTotals.halfDay}
                    </TableCell>
                    <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#111827" }}>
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
              background: "linear-gradient(135deg,#6d28d9,#db2777)",
              color: "#ffffff",
              transition: "all .2s ease",
              boxShadow: "none",
              px: 2.5,
              "&:hover": {
                filter: "brightness(1.1)",
                transform: "translateY(-1px)",
                boxShadow: "0 4px 10px rgba(109,40,217,.35)",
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