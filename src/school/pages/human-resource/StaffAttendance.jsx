import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Link as MuiLink,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowDownward,
  ArrowUpward,
  InboxOutlined,
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearHumanResourceNotice,
  fetchAddStaffOptions,
  fetchStaffAttendance,
  markStaffAttendance,
} from "../../../state/humanResourceSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";

const PRIMARY = "#ea580c";
const PRIMARY_HOVER = "#c2410c";

const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const ATTENDANCE_STATUSES = [
  "Present",
  "Absent",
  "Half Day",
  "Late",
  "Holiday",
  "Leave",
];

const STATUS_COLORS = {
  Present: "#059669",
  Absent: "#dc2626",
  "Half Day": "#7c3aed",
  Late: "#d97706",
  Holiday: "#2563eb",
  Leave: "#db2777",
};

const formatDashDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const PAGE_SX = {
  "& .MuiCard-root": { borderRadius: "4px", borderTop: "3px solid #ea580c", boxShadow: "0 2px 10px rgba(15,23,42,0.07)" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5, fontWeight: 600, transition: "all .18s ease" },
  "& .MuiButton-root:hover:not(:disabled)": { filter: "brightness(1.05)", boxShadow: "0 3px 8px rgba(15,23,42,0.16)" },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12, backgroundColor: "#fff" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#ea580c" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: "0 0 0 3px #ea580c22" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#ea580c" },
  "& .MuiTableContainer-root": { borderRadius: "3px" },
  "& .MuiTableCell-root": { fontSize: 11.5 },
  "& .MuiTableHead-root .MuiTableCell-root": { backgroundColor: "#ea580c", color: "#fff", fontWeight: 600, whiteSpace: "nowrap" },
  "& .MuiTableHead-root svg, & .MuiTableHead-root .MuiCheckbox-root": { color: "#fff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#fff7ed" },
  "& .MuiChip-root, & .MuiAvatar-root": { borderRadius: "4px" },
  "& .MuiFormControlLabel-label, & .MuiFormControlLabel-label .MuiTypography-root": { fontSize: 11.5 },
  "& .MuiBreadcrumbs-root, & .MuiBreadcrumbs-root .MuiTypography-root": { fontSize: 11.5 },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
};

const DIALOG_SX = {
  "& .MuiDialog-paper": { borderRadius: "4px", borderTop: "4px solid #ea580c" },
  "& .MuiDialogTitle-root, & .MuiDialogTitle-root .MuiTypography-root": { fontSize: 14, fontWeight: 700, color: "#ea580c" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5 },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12 },
};

export default function StaffAttendance() {
  const dispatch = useDispatch();
  const {
    addStaffOptions,
    staffAttendanceRecords,
    staffAttendanceLoading,
    error,
    success,
  } = useSelector((state) => state.humanResource);
  const authUser = useSelector((state) => state.auth?.user);
  const schoolData = useSelector((state) => state.school?.data);

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [role, setRole] = useState("");
  const [designation, setDesignation] = useState("");
  const [attendanceStatus, setAttendanceStatus] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(fetchAddStaffOptions());
    if (!schoolData) {
      dispatch(fetchSchoolData());
    }
  }, [dispatch, schoolData]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    dispatch(
      fetchStaffAttendance({
        date,
        role: role || undefined,
        designation: designation || undefined,
        attendanceStatus: attendanceStatus || undefined,
      })
    );
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  const displayedRows = useMemo(() => {
    if (!hasSearched) return [];
    const list = [...(staffAttendanceRecords || [])];
    if (!sortConfig.key) return list;

    list.sort((a, b) => {
      const sa = String(a[sortConfig.key] ?? "").toLowerCase();
      const sb = String(b[sortConfig.key] ?? "").toLowerCase();
      if (sa < sb) return sortConfig.direction === "asc" ? -1 : 1;
      if (sa > sb) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [hasSearched, staffAttendanceRecords, sortConfig]);

  const handleMarkStatus = (row, nextStatus) => {
    dispatch(
      markStaffAttendance({
        staffId: row._id,
        date,
        status: nextStatus,
      })
    );
  };

  const handleExportPdf = () => {
    if (displayedRows.length === 0) return;
    const win = window.open("", "_blank", "width=950,height=750");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to export PDF.");
      return;
    }

    const s = schoolData || authUser || {};
    const schoolName = s.school_name || s.name || "SCHOOL";
    const schoolAddress = String(s.address || "").trim();
    const schoolEmail = s.email || "";
    const schoolPhone = s.phone || s.officeNo || s.helpNo || s.mobile || "";
    const schoolLogo = s.school_image || authUser?.image_url || "";
    const contactLine = [
      schoolPhone ? `Ph: ${escapeHtml(schoolPhone)}` : "",
      schoolEmail ? `Email: ${escapeHtml(schoolEmail)}` : "",
    ]
      .filter(Boolean)
      .join(" &nbsp;|&nbsp; ");

    const now = new Date();
    const generatedOn = `${formatDashDate(now)} ${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    const rowsHtml = displayedRows
      .map(
        (r, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(r.username || "-")}</td>
          <td>${escapeHtml(r.name || "-")}</td>
          <td>${escapeHtml(r.designation || "-")}</td>
          <td>${escapeHtml(r.contactNumber || "-")}</td>
          <td>${escapeHtml(r.attendanceStatus || "-")}</td>
          <td>${escapeHtml(r.checkIn || "-")}</td>
          <td>${escapeHtml(r.checkOut || "-")}</td>
        </tr>
      `
      )
      .join("");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Staff Daily Attendance Report</title>
          <style>
            @page { size: A4 portrait; margin: 12mm; }
            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: Arial, sans-serif; color: #111827; margin: 0; padding: 12px; }
            .school-header {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 14px;
              border-bottom: 2px solid #ea580c;
              padding-bottom: 10px;
              margin-bottom: 14px;
            }
            .school-logo {
              width: 60px;
              height: 60px;
              object-fit: contain;
              border-radius: 6px;
              flex-shrink: 0;
            }
            .school-info { text-align: center; }
            .school-header h2 { margin: 0; font-size: 19px; color: #ea580c; text-transform: uppercase; letter-spacing: 0.4px; }
            .school-header p { margin: 3px 0 0; font-size: 11.5px; color: #374151; line-height: 1.4; }
            .school-header .contact { font-size: 11px; color: #4b5563; font-weight: 600; margin-top: 3px; }
            .title { text-align: center; font-size: 14px; font-weight: 700; margin-bottom: 4px; color: #0f172a; }
            .sub { text-align: center; font-size: 12px; font-weight: 600; margin-bottom: 14px; color: #334155; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border: 1px solid #e5e7eb; padding: 7px 8px; text-align: left; }
            th { background: #2b82d9; color: #fff; font-weight: 700; }
            tr:nth-child(even) td { background: #f8fafc; }
            .footer { margin-top: 18px; font-size: 11px; font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="school-header">
            ${schoolLogo ? `<img class="school-logo" src="${escapeHtml(schoolLogo)}" alt="School Logo" />` : ""}
            <div class="school-info">
              <h2>${escapeHtml(schoolName)}</h2>
              ${schoolAddress ? `<p>${escapeHtml(schoolAddress)}</p>` : ""}
              ${contactLine ? `<p class="contact">${contactLine}</p>` : ""}
            </div>
          </div>
          <div class="title">STAFF DAILY ATTENDANCE REPORT</div>
          <div class="sub">Date: ${escapeHtml(formatDashDate(date))}</div>
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Username</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Check In</th>
                <th>Check Out</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="footer">Generated on: ${escapeHtml(generatedOn)}</div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 450);
  };

  const renderSortHeader = (label, key) => {
    const active = sortConfig.key === key;
    return (
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.3}
        onClick={() => handleSort(key)}
        sx={{ cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
      >
        <span>{label}</span>
        {active ? (
          sortConfig.direction === "asc" ? (
            <ArrowUpward sx={{ fontSize: 13, color: PRIMARY }} />
          ) : (
            <ArrowDownward sx={{ fontSize: 13, color: PRIMARY }} />
          )
        ) : (
          <UnfoldMore sx={{ fontSize: 13, color: "#bfbfbf" }} />
        )}
      </Stack>
    );
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#fff7ed", minHeight: "100%", ...PAGE_SX }}>

      <Card sx={{ borderRadius: 0.5, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Header Row */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
            <Typography sx={{ color: PRIMARY, fontWeight: 600, fontSize: 13.5 }}>
              Attendance
            </Typography>
            <Button
              variant={displayedRows.length > 0 ? "contained" : "outlined"}
              disabled={displayedRows.length === 0}
              onClick={handleExportPdf}
              sx={{
                bgcolor: displayedRows.length > 0 ? PRIMARY : undefined,
                "&:hover": {
                  bgcolor: displayedRows.length > 0 ? PRIMARY_HOVER : undefined,
                },
                textTransform: "none",
                fontSize: 12.5,
                fontWeight: 500,
                boxShadow: "none",
              }}
            >
              Export PDF
            </Button>
          </Stack>

          {/* Filter Row */}
          <Stack
            component="form"
            onSubmit={handleSearch}
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
            mb={2}
          >
            <TextField
              size="small"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              sx={{ minWidth: 170, "& .MuiInputBase-root": { height: 36, fontSize: 13 } }}
            />

            <FormControl size="small" sx={{ minWidth: 190 }}>
              <Select
                displayEmpty
                value={role}
                onChange={(e) => setRole(e.target.value)}
                sx={{ height: 36, fontSize: 13, color: role ? "inherit" : "#9ca3af" }}
              >
                <MenuItem value="">All Roles</MenuItem>
                {(addStaffOptions?.staffRoles || []).map((r) => (
                  <MenuItem key={r} value={r}>
                    {r}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 190 }}>
              <Select
                displayEmpty
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                sx={{ height: 36, fontSize: 13, color: designation ? "inherit" : "#9ca3af" }}
              >
                <MenuItem value="">All Designations</MenuItem>
                {(addStaffOptions?.designations || []).map((d) => (
                  <MenuItem key={d} value={d}>
                    {d}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 180 }}>
              <Select
                displayEmpty
                value={attendanceStatus}
                onChange={(e) => setAttendanceStatus(e.target.value)}
                sx={{ height: 36, fontSize: 13, color: attendanceStatus ? "inherit" : "#9ca3af" }}
              >
                <MenuItem value="">All Status</MenuItem>
                {ATTENDANCE_STATUSES.map((st) => (
                  <MenuItem key={st} value={st}>
                    {st}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: PRIMARY,
                "&:hover": { bgcolor: PRIMARY_HOVER },
                height: 36,
                px: 3,
                textTransform: "none",
                fontWeight: 600,
                fontSize: 13,
                boxShadow: "none",
              }}
            >
              Search
            </Button>
          </Stack>

          {displayedRows.length > 0 && (
            <Stack direction="row" flexWrap="wrap" gap={1} mb={1.5}>
              {ATTENDANCE_STATUSES.map((st) => (
                <Box key={st} sx={{ px: 1.25, py: 0.5, borderRadius: "3px", fontSize: 11.5, fontWeight: 700, color: STATUS_COLORS[st], bgcolor: `${STATUS_COLORS[st]}14`, borderLeft: `3px solid ${STATUS_COLORS[st]}` }}>
                  {st}: {displayedRows.filter((r) => r.attendanceStatus === st).length}
                </Box>
              ))}
            </Stack>
          )}

          {/* Table */}
          <TableContainer sx={{ maxHeight: "65vh", border: "1px solid #ececec", borderRadius: 0.5 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>S.no</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>
                    {renderSortHeader("UserName", "username")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>
                    {renderSortHeader("Name", "name")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Designation</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Contact Number</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Attendance</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {staffAttendanceLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY }} />
                    </TableCell>
                  </TableRow>
                ) : !hasSearched || displayedRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                      <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                      <Typography fontSize={12}>Nothing to show. Choose filters and press Search.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  displayedRows.map((row, idx) => (
                    <TableRow key={row._id} hover sx={{ "& td": { fontSize: 12.5, py: 0.7 } }}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell>{row.username || "-"}</TableCell>
                      <TableCell>{row.name || "-"}</TableCell>
                      <TableCell>{row.designation || "-"}</TableCell>
                      <TableCell>{row.contactNumber || "-"}</TableCell>
                      <TableCell>
                        <RadioGroup
                          row
                          value={row.attendanceStatus || ""}
                          onChange={(e) => handleMarkStatus(row, e.target.value)}
                          sx={{ flexWrap: "nowrap" }}
                        >
                          {ATTENDANCE_STATUSES.map((st) => (
                            <FormControlLabel
                              key={st}
                              value={st}
                              control={
                                <Radio
                                  size="small"
                                  sx={{
                                    py: 0.25,
                                    color: `${STATUS_COLORS[st]}88`,
                                    "&.Mui-checked": { color: STATUS_COLORS[st] },
                                  }}
                                />
                              }
                              label={
                                <Typography fontSize={11.5} color={STATUS_COLORS[st]} fontWeight={row.attendanceStatus === st ? 700 : 400} sx={{ whiteSpace: "nowrap" }}>
                                  {st}
                                </Typography>
                              }
                              sx={{ mr: 1.5 }}
                            />
                          ))}
                        </RadioGroup>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error || localError || success)}
        autoHideDuration={3500}
        onClose={() => {
          setLocalError("");
          dispatch(clearHumanResourceNotice());
        }}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error || localError ? "error" : "success"}
          onClose={() => {
            setLocalError("");
            dispatch(clearHumanResourceNotice());
          }}
        >
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}