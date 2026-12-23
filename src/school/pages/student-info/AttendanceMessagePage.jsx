import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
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
import { keyframes } from "@mui/system";
import SearchIcon from "@mui/icons-material/Search";
import SendIcon from "@mui/icons-material/Send";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import InboxIcon from "@mui/icons-material/Inbox";
import CloseIcon from "@mui/icons-material/Close";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SmsIcon from "@mui/icons-material/Sms";
import { Link } from "react-router-dom";
import {
  clearStudentInfoNotice,
  fetchAttendanceMessage,
  fetchClassDropdown,
  sendAttendanceMessage,
} from "../../../state/studentInfoSlice";

/* ───────────── Design tokens ───────────── */
const R = "4px"; // halka rounded corner
const FS = { xs: "10px", sm: "11px", md: "11.5px" };
const RAINBOW = "linear-gradient(90deg, #4f46e5, #0ea5e9, #10b981, #f59e0b, #ec4899, #f97316)";

const STATUS_STYLE = {
  Present: { bg: "#dcfce7", color: "#15803d", border: "#86efac", accent: "#16a34a" },
  Absent: { bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5", accent: "#dc2626" },
  Late: { bg: "#fef3c7", color: "#b45309", border: "#fcd34d", accent: "#d97706" },
  "Half Day": { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd", accent: "#2563eb" },
  Holiday: { bg: "#f3e8ff", color: "#7e22ce", border: "#d8b4fe", accent: "#9333ea" },
  "Not Marked": { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1", accent: "#64748b" },
};
const AVATAR_COLORS = ["#4f46e5", "#0284c7", "#db2777", "#059669", "#ea580c", "#7c3aed", "#0d9488"];
const avatarColor = (name = "") =>
  AVATAR_COLORS[[...name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];
const stOf = (status) => STATUS_STYLE[status] || STATUS_STYLE["Not Marked"];

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
`;

const fieldSx = (accent = "#4f46e5") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: FS.md,
    bgcolor: "#fff",
    transition: "box-shadow .2s ease, border-color .2s ease",
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: accent },
    "&.Mui-focused fieldset": { borderColor: accent, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${accent}1f` },
  },
  "& .MuiInputLabel-root": { fontSize: FS.md },
  "& .MuiInputLabel-root.Mui-focused": { color: accent },
  "& .MuiSelect-select, & input": { fontSize: FS.md },
});

const menuProps = { PaperProps: { sx: { borderRadius: R, "& .MuiMenuItem-root": { fontSize: FS.md, minHeight: 30 } } } };

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function AttendanceMessagePage() {
  const dispatch = useDispatch();
  const { classes = [], extra = {}, loading, saving, error, success } = useSelector((state) => state.studentInfo || {});
  const data = extra?.attendanceMessage || {};
  const students = Array.isArray(data.students) ? data.students : [];
  const sections = Array.isArray(data.sections) ? data.sections : [];
  const attendanceStatuses = Array.isArray(data.attendanceStatuses) ? data.attendanceStatuses : [];

  const [date, setDate] = useState(todayIso);
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [attendanceStatus, setAttendanceStatus] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [sendOpen, setSendOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  // Client-side quick filters (API call ke bina turant)
  const [hasSearched, setHasSearched] = useState(false);
  const [quickStatus, setQuickStatus] = useState("");
  const [nameQuery, setNameQuery] = useState("");

  useEffect(() => {
    dispatch(fetchClassDropdown());
    dispatch(fetchAttendanceMessage({ metaOnly: "1" }));
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      setSendOpen(false);
      setSelectedIds([]);
      dispatch(clearStudentInfoNotice());
    }
  }, [success, dispatch]);

  useEffect(() => {
    if (error) setToast({ open: true, severity: "error", text: error });
  }, [error]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!classId) {
      setToast({ open: true, severity: "warning", text: "Please select class first." });
      return;
    }
    setSelectedIds([]);
    setQuickStatus("");
    setNameQuery("");
    setHasSearched(true);
    dispatch(fetchAttendanceMessage({ date, classId, section, attendanceStatus }));
  };

  const handleReset = () => {
    setDate(todayIso());
    setClassId("");
    setSection("");
    setAttendanceStatus("");
    setSelectedIds([]);
    setQuickStatus("");
    setNameQuery("");
    setHasSearched(false);
  };

  // Status wise count (chips ke liye)
  const statusCounts = useMemo(() => {
    const m = {};
    students.forEach((s) => {
      const k = s.status || "Not Marked";
      m[k] = (m[k] || 0) + 1;
    });
    return m;
  }, [students]);

  const visibleStudents = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (quickStatus && (s.status || "Not Marked") !== quickStatus) return false;
      if (!q) return true;
      return [s.name, s.username, s.admissionNo, s.rollNumber, s.contact]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [students, quickStatus, nameQuery]);

  const visibleIds = useMemo(() => visibleStudents.map((s) => s.id), [visibleStudents]);
  const selectedVisibleCount = visibleIds.filter((id) => selectedIds.includes(id)).length;
  const allSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
  const someSelected = selectedVisibleCount > 0 && !allSelected;

  const toggleAll = (checked) => {
    setSelectedIds((prev) =>
      checked ? Array.from(new Set([...prev, ...visibleIds])) : prev.filter((id) => !visibleIds.includes(id))
    );
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const selectByStatus = (status) => {
    const ids = visibleStudents.filter((s) => (s.status || "Not Marked") === status).map((s) => s.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const selectedStudents = useMemo(
    () => students.filter((s) => selectedIds.includes(s.id)),
    [students, selectedIds]
  );

  const buildDefaultMessage = () => {
    const lines = selectedStudents.map((s) => `${s.name} (${s.statusCode || s.status})`);
    return `Attendance Update (${date}):\n` + lines.join("\n");
  };

  const openSendDialog = () => {
    setCustomMessage(buildDefaultMessage());
    setSendOpen(true);
  };

  const handleConfirmSend = () => {
    dispatch(sendAttendanceMessage({ date, studentIds: selectedIds, message: customMessage }));
  };

  const handleExportExcel = () => {
    const source = selectedStudents.length ? selectedStudents : visibleStudents;
    const exportRows = source.map((row, idx) => ({
      "S.no": idx + 1,
      Username: row.username || "",
      Name: row.name || "",
      "Roll No": row.rollNumber || "",
      "Adm No": row.admissionNo || "",
      Contact: row.contact || "",
      "Attendance Status": row.status || "",
    }));
    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance Message");
    XLSX.writeFile(wb, `student-attendance-message-${date || "export"}.xlsx`);
  };

  const smsParts = Math.max(1, Math.ceil(customMessage.length / 160));
  const statusKeys = Object.keys(statusCounts);

  return (
    <Box
      sx={{
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 1.5, sm: 2.5 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fdf2f8 100%)",
        "@media (prefers-reduced-motion: reduce)": {
          "& *": { animation: "none !important", transition: "none !important" },
        },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: R,
          border: "1px solid #e2e8f0",
          boxShadow: "0 6px 24px rgba(79, 70, 229, 0.08)",
          background: "#fff",
          overflow: "hidden",
          animation: `${fadeUp} .35s ease both`,
        }}
      >
        <Box sx={{ height: 4, background: RAINBOW }} />

        {/* Header */}
        <Box
          sx={{
            px: { xs: 1.6, md: 2.4 },
            py: 1.3,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.2,
            background: "linear-gradient(90deg, #fff7ed 0%, #fdf2f8 45%, #eef2ff 100%)",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <Stack direction="row" spacing={1.1} alignItems="center">
            <Box
              sx={{
                width: 32, height: 32, borderRadius: R, display: "grid", placeItems: "center", color: "#fff",
                background: "linear-gradient(135deg, #f97316, #db2777)", boxShadow: "0 3px 8px rgba(219,39,119,0.3)",
              }}
            >
              <SmsIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontWeight: 800, letterSpacing: 0.4, fontSize: { xs: "12px", md: "13.5px" },
                  background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                }}
              >
                STUDENT ATTENDANCE MESSAGE
              </Typography>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.3 }}>
                {[["P", "Present"], ["A", "Absent"], ["L", "Late"], ["HD", "Half Day"], ["H", "Holiday"]].map(([code, label]) => (
                  <Chip
                    key={code}
                    size="small"
                    label={`${code}: ${label}`}
                    sx={{
                      height: 17, fontSize: FS.xs, fontWeight: 700, borderRadius: "3px",
                      bgcolor: stOf(label).bg, color: stOf(label).color, border: `1px solid ${stOf(label).border}`,
                    }}
                  />
                ))}
              </Stack>
            </Box>
          </Stack>

          {students.length > 0 && (
            <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap sx={{ animation: `${popIn} .3s ease both` }}>
              <Chip label={`Total: ${students.length}`} size="small" sx={{ height: 21, fontSize: FS.sm, borderRadius: "3px", bgcolor: "#eef2ff", color: "#4338ca", fontWeight: 700 }} />
              <Chip label={`Present: ${data.present ?? statusCounts.Present ?? 0}`} size="small" sx={{ height: 21, fontSize: FS.sm, borderRadius: "3px", bgcolor: "#dcfce7", color: "#15803d", fontWeight: 700 }} />
              <Chip label={`Absent: ${data.absent ?? statusCounts.Absent ?? 0}`} size="small" sx={{ height: 21, fontSize: FS.sm, borderRadius: "3px", bgcolor: "#fee2e2", color: "#b91c1c", fontWeight: 700 }} />
            </Stack>
          )}
        </Box>

        <Box sx={{ p: { xs: 1.6, md: 2.4 } }}>
          {/* Filter Row */}
          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, minmax(150px, 1fr)) auto" },
              gap: 1.3,
              alignItems: "center",
              mb: 1.6,
              p: 1.4,
              borderRadius: R,
              border: "1px solid #e0e7ff",
              background: "linear-gradient(90deg, #f5f3ff, #f0f9ff, #ecfdf5)",
            }}
          >
            <TextField
              type="date" label="Date" size="small" value={date}
              onChange={(e) => setDate(e.target.value)}
              InputLabelProps={{ shrink: true }} fullWidth sx={fieldSx("#4f46e5")}
            />

            <FormControl size="small" fullWidth sx={fieldSx("#0284c7")}>
              <InputLabel>Select Class</InputLabel>
              <Select value={classId} label="Select Class" onChange={(e) => setClassId(e.target.value)} MenuProps={menuProps}>
                <MenuItem value="">All Classes</MenuItem>
                {classes.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth sx={fieldSx("#db2777")}>
              <InputLabel>Select Section</InputLabel>
              <Select value={section} label="Select Section" onChange={(e) => setSection(e.target.value)} MenuProps={menuProps}>
                <MenuItem value="">All Sections</MenuItem>
                {sections.map((sec) => (
                  <MenuItem key={sec} value={sec}>{sec}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth sx={fieldSx("#059669")}>
              <InputLabel>Attendance Status</InputLabel>
              <Select value={attendanceStatus} label="Attendance Status" onChange={(e) => setAttendanceStatus(e.target.value)} MenuProps={menuProps}>
                <MenuItem value="">All Statuses</MenuItem>
                {attendanceStatuses.map((st) => (
                  <MenuItem key={st.value} value={st.value}>{st.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack direction="row" spacing={0.8}>
              <Button
                type="submit"
                variant="contained"
                disableElevation
                startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <SearchIcon sx={{ fontSize: 17 }} />}
                disabled={loading}
                sx={{
                  height: 36, px: 2.4, borderRadius: R, fontWeight: 700, fontSize: FS.md, textTransform: "none",
                  background: "linear-gradient(135deg, #f97316, #ea580c)",
                  boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
                  transition: "transform .16s ease, box-shadow .16s ease",
                  "&:hover": { background: "linear-gradient(135deg, #ea580c, #c2410c)", transform: "translateY(-1px)" },
                }}
              >
                {loading ? "Searching..." : "Search"}
              </Button>
              <Button
                onClick={handleReset}
                variant="outlined"
                startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
                sx={{
                  height: 36, borderRadius: R, fontWeight: 700, fontSize: FS.md, textTransform: "none",
                  color: "#64748b", borderColor: "#cbd5e1", bgcolor: "#fff",
                  "&:hover": { borderColor: "#dc2626", color: "#dc2626", bgcolor: "#fef2f2" },
                }}
              >
                Reset
              </Button>
            </Stack>
          </Box>

          {/* Status quick filter chips (result aane ke baad) */}
          {students.length > 0 && (
            <Stack direction="row" spacing={0.7} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1.3, animation: `${fadeUp} .3s ease both` }}>
              <Typography sx={{ fontSize: FS.xs, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Show:</Typography>
              <Chip
                size="small" clickable label={`All (${students.length})`} onClick={() => setQuickStatus("")}
                sx={{
                  height: 22, fontSize: FS.sm, fontWeight: 700, borderRadius: "3px",
                  bgcolor: quickStatus === "" ? "#4f46e5" : "#eef2ff", color: quickStatus === "" ? "#fff" : "#4338ca",
                  border: "1px solid #c7d2fe", "&:hover": { bgcolor: quickStatus === "" ? "#4338ca" : "#e0e7ff" },
                }}
              />
              {statusKeys.map((k) => {
                const s = stOf(k);
                const on = quickStatus === k;
                return (
                  <Chip
                    key={k} size="small" clickable label={`${k} (${statusCounts[k]})`}
                    onClick={() => setQuickStatus(on ? "" : k)}
                    sx={{
                      height: 22, fontSize: FS.sm, fontWeight: 700, borderRadius: "3px",
                      bgcolor: on ? s.accent : s.bg, color: on ? "#fff" : s.color, border: `1px solid ${s.border}`,
                      transition: "all .16s ease", "&:hover": { bgcolor: on ? s.accent : s.border },
                    }}
                  />
                );
              })}
            </Stack>
          )}

          {/* Action bar */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.2}
            alignItems={{ md: "center" }}
            justifyContent="space-between"
            sx={{ mb: 1.4 }}
          >
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
              <Button
                variant="contained"
                disableElevation
                size="small"
                startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <SendIcon sx={{ fontSize: 15 }} />}
                disabled={selectedIds.length === 0 || saving}
                onClick={openSendDialog}
                sx={{
                  height: 32, borderRadius: R, textTransform: "none", fontWeight: 700, fontSize: FS.md,
                  background: selectedIds.length > 0 ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : undefined,
                  boxShadow: selectedIds.length > 0 ? "0 4px 12px rgba(99, 102, 241, 0.28)" : "none",
                  transition: "transform .16s ease",
                  "&:hover": { transform: "translateY(-1px)" },
                }}
              >
                Send Message {selectedIds.length > 0 ? `(${selectedIds.length})` : ""}
              </Button>

              <Button
                variant="outlined"
                size="small"
                startIcon={<FileDownloadIcon sx={{ fontSize: 16 }} />}
                disabled={visibleStudents.length === 0}
                onClick={handleExportExcel}
                sx={{
                  height: 32, borderRadius: R, textTransform: "none", fontWeight: 700, fontSize: FS.md,
                  borderColor: "#10b981", color: "#059669", bgcolor: "#ecfdf5",
                  "&:hover": { borderColor: "#059669", bgcolor: "#d1fae5" },
                }}
              >
                {selectedIds.length ? `Export Selected (${selectedIds.length})` : "Export to Excel"}
              </Button>

              {students.length > 0 && (statusCounts.Absent || 0) > 0 && (
                <Button
                  size="small"
                  onClick={() => selectByStatus("Absent")}
                  sx={{
                    height: 32, borderRadius: R, textTransform: "none", fontWeight: 700, fontSize: FS.md,
                    color: "#b91c1c", bgcolor: "#fef2f2", border: "1px solid #fecaca",
                    "&:hover": { bgcolor: "#fee2e2" },
                  }}
                >
                  Select all Absent
                </Button>
              )}
              {selectedIds.length > 0 && (
                <Button
                  size="small"
                  onClick={() => setSelectedIds([])}
                  sx={{ height: 32, borderRadius: R, textTransform: "none", fontWeight: 700, fontSize: FS.md, color: "#64748b" }}
                >
                  Clear selection
                </Button>
              )}
            </Stack>

            {students.length > 0 && (
              <TextField
                size="small"
                placeholder="Name, Username, Adm No, Contact..."
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                sx={{ ...fieldSx("#4f46e5"), minWidth: { md: 280 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: "#4f46e5" }} />
                    </InputAdornment>
                  ),
                  endAdornment: nameQuery ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setNameQuery("")} sx={{ borderRadius: R }}>
                        <CloseIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />
            )}
          </Stack>

          {/* Table */}
          <TableContainer
            sx={{
              borderRadius: R,
              border: "1px solid #e2e8f0",
              overflowX: "auto",
              maxHeight: 560,
            }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 800 }}>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: FS.sm,
                      py: 1,
                      borderBottom: "none",
                      whiteSpace: "nowrap",
                      background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)",
                    },
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={allSelected}
                      indeterminate={someSelected}
                      disabled={visibleIds.length === 0}
                      onChange={(e) => toggleAll(e.target.checked)}
                      sx={{ color: "#ffffff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fde047" } }}
                    />
                  </TableCell>
                  <TableCell>S.no</TableCell>
                  <TableCell>Username</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Roll No</TableCell>
                  <TableCell>Adm No</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Attendance Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, border: 0 }}>
                      <CircularProgress size={26} thickness={4} sx={{ color: "#4f46e5" }} />
                      <Typography sx={{ fontSize: FS.sm, color: "#64748b", mt: 0.8 }}>Loading students...</Typography>
                    </TableCell>
                  </TableRow>
                ) : visibleStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, border: 0 }}>
                      <Box
                        sx={{
                          width: 52, height: 52, mx: "auto", mb: 0.8, display: "grid", placeItems: "center", borderRadius: R,
                          background: "linear-gradient(135deg, #e0e7ff, #fce7f3)", animation: `${popIn} .4s ease both`,
                        }}
                      >
                        <InboxIcon sx={{ fontSize: 28, color: "#4f46e5" }} />
                      </Box>
                      <Typography sx={{ fontSize: FS.md, fontWeight: 700, color: "#475569" }}>
                        {students.length > 0 ? "Is filter me koi student nahi mila" : "No Data"}
                      </Typography>
                      <Typography sx={{ fontSize: FS.sm, color: "#94a3b8", mt: 0.2 }}>
                        {students.length > 0
                          ? "Upar se status chip ya search box clear karke dekho."
                          : hasSearched
                            ? "Is date / class / section ke liye attendance data nahi mila."
                            : "Date, class aur section chun kar Search dabao."}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleStudents.map((row, idx) => {
                    const isChecked = selectedIds.includes(row.id);
                    const stStyle = stOf(row.status);
                    return (
                      <TableRow
                        key={row.id || idx}
                        hover
                        onClick={() => toggleOne(row.id)}
                        sx={{
                          cursor: "pointer",
                          bgcolor: isChecked ? "#eef2ff" : idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                          animation: `${fadeUp} .3s ease both`,
                          animationDelay: `${Math.min(idx, 12) * 25}ms`,
                          transition: "background-color .18s ease",
                          "& td": { fontSize: FS.sm, py: 0.6, borderBottomColor: "#f1f5f9" },
                          "& td:first-of-type": { borderLeft: `3px solid ${isChecked ? "#4f46e5" : stStyle.accent}55` },
                          "&:hover": { bgcolor: "#eef2ff !important" },
                          "&:hover td:first-of-type": { borderLeftColor: stStyle.accent },
                        }}
                      >
                        <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                          <Checkbox size="small" checked={isChecked} onChange={() => toggleOne(row.id)} />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#475569" }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{row.username || "-"}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.9} alignItems="center">
                            <Avatar
                              variant="rounded"
                              sx={{ width: 24, height: 24, borderRadius: "3px", fontSize: "10px", fontWeight: 700, bgcolor: avatarColor(row.name) }}
                            >
                              {(row.name || "S").charAt(0).toUpperCase()}
                            </Avatar>
                            <Box
                              component={Link}
                              to={`/school/students/admission/view/${row.id}`}
                              onClick={(event) => event.stopPropagation()}
                              sx={{
                                fontWeight: 700, color: "#0f172a", textDecoration: "none",
                                "&:hover": { color: "#4f46e5", textDecoration: "underline" },
                              }}
                            >
                              {row.name || "-"}
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>{row.rollNumber || "-"}</TableCell>
                        <TableCell>{row.admissionNo || "-"}</TableCell>
                        <TableCell>{row.contact || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={`${row.status}${row.statusCode && row.statusCode !== row.status ? ` (${row.statusCode})` : ""}`}
                            size="small"
                            sx={{
                              height: 20, fontSize: FS.xs, fontWeight: 700, borderRadius: "3px",
                              bgcolor: stStyle.bg, color: stStyle.color, border: `1px solid ${stStyle.border}`,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {visibleStudents.length > 0 && (
            <Typography sx={{ fontSize: FS.xs, color: "#64748b", mt: 0.8 }}>
              Showing {visibleStudents.length} of {students.length} student(s) · {selectedIds.length} selected · row par click karke bhi select kar sakte ho
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Send Message Dialog */}
      <Dialog
        open={sendOpen}
        onClose={() => !saving && setSendOpen(false)}
        maxWidth="sm"
        fullWidth
        transitionDuration={220}
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden", boxShadow: "0 20px 50px rgba(79,70,229,0.25)" } }}
      >
        <Box sx={{ height: 4, background: RAINBOW }} />
        <DialogTitle
          sx={{
            py: 1.3, display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "linear-gradient(90deg, #ede9fe 0%, #fdeaf3 100%)",
          }}
        >
          <Stack direction="row" spacing={0.9} alignItems="center">
            <SendIcon sx={{ fontSize: 18, color: "#4f46e5" }} />
            <Typography sx={{ fontWeight: 800, fontSize: "13px", color: "#4338ca" }}>
              Send Attendance Message ({selectedIds.length} Student{selectedIds.length === 1 ? "" : "s"})
            </Typography>
          </Stack>
          <IconButton
            size="small" onClick={() => setSendOpen(false)} disabled={saving}
            sx={{ borderRadius: R, color: "#4f46e5", transition: "transform .25s ease", "&:hover": { transform: "rotate(90deg)", bgcolor: "#ffffff99" } }}
          >
            <CloseIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
          <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap sx={{ mb: 1.4 }}>
            {Object.entries(
              selectedStudents.reduce((m, s) => {
                const k = s.status || "Not Marked";
                m[k] = (m[k] || 0) + 1;
                return m;
              }, {})
            ).map(([k, n]) => (
              <Chip
                key={k} size="small" label={`${k}: ${n}`}
                sx={{ height: 20, fontSize: FS.xs, fontWeight: 700, borderRadius: "3px", bgcolor: stOf(k).bg, color: stOf(k).color, border: `1px solid ${stOf(k).border}` }}
              />
            ))}
          </Stack>
          <TextField
            label="Message Content"
            multiline
            minRows={6}
            maxRows={12}
            fullWidth
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            sx={fieldSx("#6366f1")}
          />
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 0.8 }}>
            <Typography sx={{ fontSize: FS.xs, color: "#64748b" }}>
              {customMessage.length} characters · ~{smsParts} SMS part{smsParts > 1 ? "s" : ""}
            </Typography>
            <Button
              size="small"
              onClick={() => setCustomMessage(buildDefaultMessage())}
              startIcon={<RestartAltIcon sx={{ fontSize: 14 }} />}
              sx={{ textTransform: "none", fontSize: FS.sm, fontWeight: 700, borderRadius: R, color: "#4f46e5" }}
            >
              Reset text
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.4, py: 1.4, gap: 0.5 }}>
          <Button
            onClick={() => setSendOpen(false)}
            disabled={saving}
            sx={{ textTransform: "none", fontSize: FS.md, fontWeight: 700, borderRadius: R, color: "#64748b" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disableElevation
            startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <SendIcon sx={{ fontSize: 15 }} />}
            disabled={saving || !customMessage.trim()}
            onClick={handleConfirmSend}
            sx={{
              textTransform: "none", fontSize: FS.md, fontWeight: 700, borderRadius: R,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              "&:hover": { boxShadow: "0 4px 12px rgba(99,102,241,0.4)" },
            }}
          >
            {saving ? "Sending..." : "Confirm & Send"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          sx={{ fontSize: FS.md, borderRadius: R }}
        >
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}