import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormControl,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  clearStaffAttendanceReportError,
  fetchStaffAttendanceFilters,
  fetchStaffAttendanceReport,
  resetStaffAttendanceReport,
} from "../../../state/staffAttendanceReportSlice";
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

const codeColor = (code) => {
  if (code === "P") return "#16a34a";
  if (code === "A") return "#dc2626";
  if (code === "L") return "#f59e0b";
  if (code === "HD") return "#7c3aed";
  if (code === "H") return "#2563eb";
  if (code === "LV") return "#0d9488";
  return "#6b7280";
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

export default function StaffAttendance() {
  const dispatch = useDispatch();

  const now = useMemo(() => new Date(), []);
  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => ({
        value: idx + 1,
        label: new Date(2000, idx, 1).toLocaleDateString("en-US", { month: "long" }),
      })),
    []
  );

  const {
    schoolInfo,
    roles,
    years,
    items,
    days,
    monthName,
    year: loadedYear,
    hasSearched,
    loading,
    error,
  } = useSelector((state) => state.staffAttendanceReport);

  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    dispatch(fetchStaffAttendanceFilters());
    return () => {
      dispatch(resetStaffAttendanceReport());
    };
  }, [dispatch]);

  const handleSearch = () => {
    if (!selectedRole || !selectedMonth || !selectedYear) {
      setToastMsg("Please select Role, Month, and Year");
      setToastOpen(true);
      return;
    }
    dispatch(
      fetchStaffAttendanceReport({
        role: selectedRole,
        month: selectedMonth,
        year: selectedYear,
      })
    );
  };

  const handleExportExcel = () => {
    if (!hasSearched || items.length === 0) return;

    const worksheetData = items.map((row, idx) => {
      const record = {
        "S.No": idx + 1,
        UserName: row.username,
        "Staff Name": row.staffName,
        Role: row.role,
        "Contact Number": row.contact,
        P: row.pCount,
        A: row.aCount,
        HD: row.hdCount,
        L: row.lCount,
        LV: row.lvCount,
      };
      days.forEach((d) => {
        const entry = row.daily?.[d.day] || { code: "-", checkIn: "", checkOut: "" };
        const timeStr =
          entry.code !== "-" && (entry.checkIn || entry.checkOut)
            ? ` (${entry.checkIn || "--:--"}-${entry.checkOut || "--:--"})`
            : "";
        record[`${d.day} ${d.weekday}`] = `${entry.code}${timeStr}`;
      });
      return record;
    });

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Staff Attendance");
    XLSX.writeFile(
      workbook,
      `Staff_Attendance_${selectedRole || "All"}_${monthName || selectedMonth}_${loadedYear || selectedYear}.xlsx`
    );
  };

  const handleExportPdf = () => {
    if (!hasSearched || items.length === 0) return;

    const serverBase = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = schoolInfo?.school_image
      ? schoolInfo.school_image.startsWith("http")
        ? schoolInfo.school_image
        : `${serverBase}/images/uploaded/school/${schoolInfo.school_image}`
      : "";

    const dt = new Date();
    const generatedOn = `${String(dt.getDate()).padStart(2, "0")}-${String(
      dt.getMonth() + 1
    ).padStart(2, "0")}-${dt.getFullYear()} ${String(dt.getHours()).padStart(
      2,
      "0"
    )}:${String(dt.getMinutes()).padStart(2, "0")}`;

    const dayHeaders = days.map((d) => `<th>${d.day}</th>`).join("");
    const rowsHtml = items
      .map((row, idx) => {
        const dayCells = days
          .map((d) => {
            const entry = row.daily?.[d.day] || { code: "-", checkIn: "", checkOut: "" };
            const hasTime = entry.code !== "-" && (entry.checkIn || entry.checkOut);
            const timeLine = hasTime
              ? `<div style="font-size:7px;color:#4b5563;">${escapeHtml(entry.checkIn || "--:--")}-${escapeHtml(entry.checkOut || "--:--")}</div>`
              : "";
            return `<td><div>${escapeHtml(entry.code)}</div>${timeLine}</td>`;
          })
          .join("");
        return `
          <tr class="${idx % 2 === 1 ? "alt" : ""}">
            <td>${idx + 1}</td>
            <td>${escapeHtml(row.username)}</td>
            <td style="text-align:left;white-space:nowrap;">${escapeHtml(row.staffName)}</td>
            <td>${escapeHtml(row.role)}</td>
            <td>${escapeHtml(row.contact)}</td>
            <td>${row.pCount}</td>
            <td>${row.aCount}</td>
            <td>${row.hdCount}</td>
            <td>${row.lCount}</td>
            <td>${row.lvCount}</td>
            ${dayCells}
          </tr>
        `;
      })
      .join("");

    const printWindow = window.open("", "_blank", "width=1280,height=780");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Staff Attendance Report</title>
          <style>
            @page { size: landscape; margin: 10mm; }
            body {
              font-family: Arial, Helvetica, sans-serif;
              margin: 18px;
              color: #111827;
            }
            .school-header {
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
              margin-bottom: 10px;
              min-height: 68px;
            }
            .school-logo {
              position: absolute;
              left: 0;
              top: 0;
              width: 64px;
              height: 64px;
              object-fit: contain;
            }
            .school-meta {
              text-align: center;
            }
            .school-name {
              font-size: 17px;
              font-weight: 700;
              text-transform: uppercase;
              margin: 0 0 4px 0;
            }
            .school-line {
              font-size: 11px;
              margin: 2px 0;
              color: #374151;
            }
            .divider {
              border-top: 1px solid #374151;
              margin: 10px 0 12px 0;
            }
            .report-title {
              text-align: center;
              font-size: 14px;
              font-weight: 700;
              margin-bottom: 12px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 9px;
            }
            th, td {
              padding: 4px 3px;
              text-align: center;
              border-bottom: 1px solid #e5e7eb;
              vertical-align: top;
            }
            th {
              background-color: #1e3a8a;
              color: #ffffff;
              font-weight: 600;
            }
            tr.alt td {
              background-color: #f9fafb;
            }
            .footer-bar {
              display: flex;
              justify-content: space-between;
              font-size: 10.5px;
              font-weight: 600;
              margin-top: 14px;
            }
            @media print {
              body { margin: 8px; }
              th, tr.alt td {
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
          <div class="divider"></div>
          <div class="report-title">STAFF ATTENDANCE REPORT - ${escapeHtml(monthName)} ${escapeHtml(loadedYear)}</div>
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Username</th>
                <th style="text-align:left;">Staff Name</th>
                <th>Role</th>
                <th>Contact</th>
                <th>P</th>
                <th>A</th>
                <th>HD</th>
                <th>L</th>
                <th>LV</th>
                ${dayHeaders}
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          <div class="footer-bar">
            <div>Generated on: ${escapeHtml(generatedOn)}</div>
            <div>P: Present, A: Absent, HD: Half Day, L: Late, H: Holiday, LV: Leave</div>
            <div></div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  const hasData = hasSearched && items.length > 0;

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
            fontWeight: 600,
            fontSize: "13px",
            letterSpacing: "0.3px",
            mb: 2,
          }}
        >
          <Box component="span" sx={{ color: ACCENT }}>
            STAFF ATTENDANCE REPORT ({" "}
          </Box>
          <Box component="span" sx={{ color: "#16a34a" }}>
            P: PRESENT,{" "}
          </Box>
          <Box component="span" sx={{ color: "#dc2626" }}>
            A: ABSENT,{" "}
          </Box>
          <Box component="span" sx={{ color: "#f59e0b" }}>
            L: LATE,{" "}
          </Box>
          <Box component="span" sx={{ color: "#7c3aed" }}>
            HD: HALF DAY,{" "}
          </Box>
          <Box component="span" sx={{ color: "#2563eb" }}>
            H: HOLIDAY,{" "}
          </Box>
          <Box component="span" sx={{ color: "#0d9488" }}>
            LV: LEAVE{" "}
          </Box>
          <Box component="span" sx={{ color: ACCENT }}>
            )
          </Box>
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1.5,
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Autocomplete
            size="small"
            options={roles}
            value={selectedRole}
            onChange={(_, val) => setSelectedRole(val)}
            noOptionsText="No Data"
            sx={{ width: { xs: "100%", sm: 200 } }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Select Role"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontSize: "12px",
                    "&.Mui-focused fieldset": { borderColor: ACCENT },
                  },
                }}
              />
            )}
          />

          <FormControl size="small" sx={{ width: { xs: "100%", sm: 200 } }}>
            <Select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              sx={{
                fontSize: "12px",
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: ACCENT,
                },
              }}
            >
              {monthOptions.map((m) => (
                <MenuItem key={m.value} value={m.value} sx={{ fontSize: "12px" }}>
                  {m.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ width: { xs: "100%", sm: 200 } }}>
            <Select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              sx={{
                fontSize: "12px",
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: ACCENT,
                },
              }}
            >
              {years.map((yr) => (
                <MenuItem key={yr} value={yr} sx={{ fontSize: "12px" }}>
                  {yr}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="contained"
            size="small"
            disabled={loading}
            onClick={handleSearch}
            sx={{
              textTransform: "none",
              minWidth: 78,
              height: 36,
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

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
          <Button
            variant="contained"
            size="small"
            disabled={!hasData || loading}
            onClick={handleExportExcel}
            sx={{
              textTransform: "none",
              backgroundColor: hasData ? ACCENT : "#f3f4f6",
              color: hasData ? "#ffffff" : "#9ca3af",
              boxShadow: "none",
              border: hasData ? "none" : "1px solid #e5e7eb",
              "&:hover": {
                backgroundColor: hasData ? "#d9531e" : "#f3f4f6",
                boxShadow: "none",
              },
              "&.Mui-disabled": {
                backgroundColor: "#f3f4f6",
                color: "#9ca3af",
              },
            }}
          >
            Export to Excel
          </Button>
          <Button
            variant="contained"
            size="small"
            disabled={!hasData || loading}
            onClick={handleExportPdf}
            sx={{
              textTransform: "none",
              backgroundColor: hasData ? ACCENT : "#f3f4f6",
              color: hasData ? "#ffffff" : "#9ca3af",
              boxShadow: "none",
              border: hasData ? "none" : "1px solid #e5e7eb",
              "&:hover": {
                backgroundColor: hasData ? "#d9531e" : "#f3f4f6",
                boxShadow: "none",
              },
              "&.Mui-disabled": {
                backgroundColor: "#f3f4f6",
                color: "#9ca3af",
              },
            }}
          >
            Export PDF
          </Button>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => dispatch(clearStaffAttendanceReportError())}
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
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress size={26} sx={{ color: ACCENT }} />
            </Box>
          ) : hasSearched && items.length > 0 ? (
            <Table size="small">
              <TableHead sx={HEAD_SX}>
                <TableRow sx={{ backgroundColor: "#1d7ed6" }}>
                  {[
                    "S.No.",
                    "UserName",
                    "Staff Name",
                    "Role",
                    "Contact Number",
                    "P",
                    "A",
                    "HD",
                    "L",
                    "LV",
                  ].map((label) => (
                    <TableCell
                      key={label}
                      sx={{
                        color: "#ffffff",
                        fontWeight: 600,
                        fontSize: "11.5px",
                        whiteSpace: "nowrap",
                        borderRight: "1px solid rgba(255,255,255,0.2)",
                        py: 1,
                      }}
                    >
                      {label}
                    </TableCell>
                  ))}
                  {days.map((d) => (
                    <TableCell
                      key={d.day}
                      align="center"
                      sx={{
                        color: "#ffffff",
                        fontWeight: 600,
                        fontSize: "11px",
                        whiteSpace: "nowrap",
                        borderRight: "1px solid rgba(255,255,255,0.2)",
                        py: 0.7,
                        px: 1,
                        lineHeight: 1.2,
                      }}
                    >
                      <div>{d.day}</div>
                      <div style={{ fontWeight: 400, fontSize: "10px" }}>{d.weekday}</div>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody sx={BODY_SX}>
                {items.map((row, idx) => (
                  <TableRow key={row._id} hover>
                    <TableCell
                      align="center"
                      sx={{ fontSize: "11.5px", fontWeight: 600, borderRight: "1px solid #e5e7eb" }}
                    >
                      {idx + 1}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: "11.5px", whiteSpace: "nowrap", borderRight: "1px solid #e5e7eb" }}
                    >
                      {row.username}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: "11.5px", whiteSpace: "nowrap", borderRight: "1px solid #e5e7eb" }}
                    >
                      {row.staffName}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: "11.5px", whiteSpace: "nowrap", borderRight: "1px solid #e5e7eb" }}
                    >
                      {row.role}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: "11.5px", whiteSpace: "nowrap", borderRight: "1px solid #e5e7eb" }}
                    >
                      {row.contact}
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: "11.5px", borderRight: "1px solid #e5e7eb" }}>
                      {row.pCount}
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: "11.5px", borderRight: "1px solid #e5e7eb" }}>
                      {row.aCount}
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: "11.5px", borderRight: "1px solid #e5e7eb" }}>
                      {row.hdCount}
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: "11.5px", borderRight: "1px solid #e5e7eb" }}>
                      {row.lCount}
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: "11.5px", borderRight: "1px solid #e5e7eb" }}>
                      {row.lvCount}
                    </TableCell>
                    {days.map((d) => {
                      const entry = row.daily?.[d.day] || { code: "-", checkIn: "", checkOut: "" };
                      const hasTime = entry.code !== "-" && (entry.checkIn || entry.checkOut);
                      return (
                        <TableCell
                          key={d.day}
                          align="center"
                          sx={{
                            fontSize: "11px",
                            borderRight: "1px solid #e5e7eb",
                            px: 0.8,
                            py: 0.6,
                            lineHeight: 1.2,
                          }}
                        >
                          <Box
                            sx={{
                              fontWeight: entry.code === "-" ? 400 : 700,
                              color: codeColor(entry.code),
                            }}
                          >
                            {entry.code}
                          </Box>
                          {hasTime && (
                            <>
                              <Box sx={{ fontSize: "9.5px", color: "#6b7280", whiteSpace: "nowrap" }}>
                                {entry.checkIn || "--:--"}
                              </Box>
                              <Box sx={{ fontSize: "9.5px", color: "#6b7280", whiteSpace: "nowrap" }}>
                                {entry.checkOut || "--:--"}
                              </Box>
                            </>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : hasSearched && items.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 4, color: "#9ca3af", fontSize: "12px" }}>
              No Data
            </Box>
          ) : (
            <Box sx={{ height: 14 }} />
          )}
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