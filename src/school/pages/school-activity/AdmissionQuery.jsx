import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Popover,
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
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SendIcon from "@mui/icons-material/Send";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchAdmissionQueries,
  createAdmissionQuery,
  updateAdmissionQuery,
  updateAdmissionQueryStatus,
  deleteAdmissionQuery,
  sendAdmissionQueryMessage,
  clearMessages,
  selectAdmissionQueryState,
} from "../../../state/activityAdmissionQuerySlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
const STATUS_STYLE = {
  New: { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd" },
  Contacted: { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" },
  "Follow-up": { bg: "#ede9fe", color: "#6d28d9", border: "#c4b5fd" },
  Converted: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  Closed: { bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5" },
};

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const toDateInput = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toISOString().slice(0, 10);
};

const EMPTY_FORM = {
  studentName: "",
  dob: "",
  residentialArea: "",
  fatherName: "",
  fatherContact: "",
  motherName: "",
  motherContact: "",
  currentSchool: "",
  currentClass: "",
  fatherEmail: "",
  motherEmail: "",
  classInterested: "",
  source: "",
  receiveUpdates: "Yes",
  notes: "",
};

function AdmissionQuery() {
  const dispatch = useDispatch();
  const { admissionQueries = [], stats, loading, submitLoading, error, successMsg } =
    useSelector(selectAdmissionQueryState);

  const classes = Array.isArray(stats?.classes) ? stats.classes : [];
  const sources = Array.isArray(stats?.sources) ? stats.sources : [];
  const statuses = Array.isArray(stats?.statuses) ? stats.statuses : [];
  const updateChoices = Array.isArray(stats?.updateChoices) ? stats.updateChoices : [];
  const sessions = Array.isArray(stats?.sessions) ? stats.sessions : [];

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  // List filters
  const [showInactive, setShowInactive] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [nameSearch, setNameSearch] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);

  // Selection + Message
  const [selectedIds, setSelectedIds] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(() => {
    dispatch(
      fetchAdmissionQueries({
        active: showInactive ? "false" : "true",
        status: statusFilter || "all",
        session: sessionFilter || "all",
        from,
        to,
        search: nameSearch,
        limit: 1000,
      })
    );
  }, [dispatch, showInactive, statusFilter, sessionFilter, from, to, nameSearch]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (successMsg) {
      setToast({ open: true, severity: "success", text: successMsg });
      dispatch(clearMessages());
      load();
    }
  }, [successMsg, dispatch, load]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearMessages());
    }
  }, [error, dispatch]);

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const formFromRow = (row) => ({
    studentName: row.studentName || "",
    dob: toDateInput(row.dob),
    residentialArea: row.residentialArea || "",
    fatherName: row.fatherName || "",
    fatherContact: row.fatherContact || "",
    motherName: row.motherName || "",
    motherContact: row.motherContact || "",
    currentSchool: row.currentSchool || "",
    currentClass: row.currentClass || "",
    fatherEmail: row.fatherEmail || "",
    motherEmail: row.motherEmail || "",
    classInterested: row.classInterested || "",
    source: row.source || "",
    receiveUpdates: row.receiveUpdates || "Yes",
    notes: row.notes || "",
  });

  const openAddForm = () => {
    setViewing(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setMode("form");
  };

  const openEditForm = (row) => {
    setViewing(false);
    setEditing(row);
    setForm(formFromRow(row));
    setMode("form");
  };

  const openViewForm = (row) => {
    setViewing(true);
    setEditing(null);
    setForm(formFromRow(row));
    setMode("form");
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (viewing) return;
    if (!form.studentName.trim() || !form.fatherName.trim()) {
      setToast({ open: true, severity: "warning", text: "Name and Father's Name are required" });
      return;
    }
    const payload = {
      ...form,
      studentName: form.studentName.trim(),
      fatherName: form.fatherName.trim(),
    };
    const res = editing
      ? await dispatch(updateAdmissionQuery({ id: editing._id, data: payload }))
      : await dispatch(createAdmissionQuery(payload));
    if (!res.error) {
      setMode("list");
      setEditing(null);
    }
  };

  const handleToggleActive = (row) => {
    dispatch(
      updateAdmissionQueryStatus({
        id: row._id,
        action: "status",
        data: { active: row.active === false },
      })
    );
  };

  const handleSendMessage = async () => {
    if (!selectedIds.length || !messageText.trim()) return;
    setSendingMsg(true);
    try {
      const res = await dispatch(sendAdmissionQueryMessage({ ids: selectedIds, message: messageText.trim() })).unwrap();
      setToast({ open: true, severity: "success", text: res?.message || "Message sent" });
      setMessageText("");
      setSelectedIds([]);
    } catch (err) {
      setToast({ open: true, severity: "error", text: err || "Failed to send message" });
    } finally {
      setSendingMsg(false);
    }
  };

  const handleExportExcel = () => {
    const rows = (selectedIds.length ? admissionQueries.filter((r) => selectedIds.includes(r._id)) : admissionQueries).map(
      (r, idx) => ({
        "S.no": idx + 1,
        Name: r.studentName || "",
        "Fathers Name": r.fatherName || "",
        "Fathers Contact": r.fatherContact || "",
        Class: r.classInterested || "",
        "Query Date": fmtDate(r.queryDate),
        Status: r.status || "",
        Source: r.source || "",
        Registered: r.registered ? "Yes" : "No",
      })
    );
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Admission Queries");
    XLSX.writeFile(wb, "admission-queries.xlsx");
  };

  const allSelected = admissionQueries.length > 0 && selectedIds.length === admissionQueries.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < admissionQueries.length;

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fdf2f8 100%)",
      }}
    >
      {mode === "form" ? (
        <Paper
          elevation={0}
          component="form"
          onSubmit={handleSubmitForm}
          sx={{
            p: { xs: 2, md: 3.5 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 3 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                letterSpacing: 0.4,
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontSize: { xs: "1rem", md: "1.12rem" },
              }}
            >
              {viewing ? "VIEW ADMISSION QUERY" : editing ? "EDIT ADMISSION QUERY" : "ADMISSION QUERY"}
            </Typography>

            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => {
                setViewing(false);
                setMode("list");
              }}
              sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
            >
              Back to List
            </Button>
          </Box>

          <Box
            component="fieldset"
            disabled={viewing}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2.25,
              mb: 3,
              border: 0,
              p: 0,
              m: 0,
              minWidth: 0,
            }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Name
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="Name"
                value={form.studentName}
                onChange={(e) => setField("studentName", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Date of Birth
              </Typography>
              <TextField
                type="date"
                size="small"
                fullWidth
                value={form.dob}
                onChange={(e) => setField("dob", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Residential Area
              </Typography>
              <TextField
                multiline
                rows={2}
                fullWidth
                value={form.residentialArea}
                onChange={(e) => setField("residentialArea", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Father&apos;s Name
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={form.fatherName}
                onChange={(e) => setField("fatherName", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Father&apos;s Contact No
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={form.fatherContact}
                onChange={(e) => setField("fatherContact", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Mother&apos;s Name
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={form.motherName}
                onChange={(e) => setField("motherName", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Mother&apos;s Contact No
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={form.motherContact}
                onChange={(e) => setField("motherContact", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Current School
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={form.currentSchool}
                onChange={(e) => setField("currentSchool", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Current Class
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={form.currentClass}
                onChange={(e) => setField("currentClass", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Email Id of Father
              </Typography>
              <TextField
                type="email"
                size="small"
                fullWidth
                value={form.fatherEmail}
                onChange={(e) => setField("fatherEmail", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Email Id of Mother
              </Typography>
              <TextField
                type="email"
                size="small"
                fullWidth
                value={form.motherEmail}
                onChange={(e) => setField("motherEmail", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Seeking Admission For
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.classInterested}
                  onChange={(e) => setField("classInterested", e.target.value)}
                  disabled={viewing}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                  renderValue={(selected) =>
                    selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Seeking Admission For</Typography>
                  }
                >
                  <MenuItem value="">Seeking Admission For</MenuItem>
                  {classes.map((cls) => (
                    <MenuItem key={cls} value={cls}>
                      {cls}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Enquiry Source
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.source}
                  onChange={(e) => setField("source", e.target.value)}
                  disabled={viewing}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                  renderValue={(selected) =>
                    selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Enquiry Source</Typography>
                  }
                >
                  <MenuItem value="">Enquiry Source</MenuItem>
                  {sources.map((src) => (
                    <MenuItem key={src} value={src}>
                      {src}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Would you like to receive updates about our events through sms / e-mail / whatsapp
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.receiveUpdates}
                  onChange={(e) => setField("receiveUpdates", e.target.value)}
                  disabled={viewing}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  {(updateChoices.length ? updateChoices : ["Yes", "No"]).map((ch) => (
                    <MenuItem key={ch} value={ch}>
                      {ch}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Comments
              </Typography>
              <TextField
                multiline
                rows={3}
                fullWidth
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
                disabled={viewing}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 2.5, borderColor: "#f1f5f9" }} />

          {!viewing && (
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                type="submit"
                variant="contained"
                disabled={submitLoading}
                sx={{
                  px: 3.5,
                  py: 1,
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
                  boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
                  "&:hover": { background: "linear-gradient(135deg, #f97316, #ea580c 50%, #db2777)" },
                }}
              >
                {submitLoading ? "Submitting..." : editing ? "Update" : "Submit"}
              </Button>
            </Box>
          )}
        </Paper>
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          {/* Top Header */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              mb: 2.25,
              pb: 1.5,
              borderBottom: "2px solid #f1f5f9",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                letterSpacing: 0.4,
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontSize: { xs: "1rem", md: "1.12rem" },
              }}
            >
              ADMISSION QUERY LIST
            </Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
              <FormControl size="small" sx={{ minWidth: 165 }}>
                <Select
                  displayEmpty
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc", fontSize: "0.8rem" }}
                  renderValue={(selected) =>
                    selected ? selected : <Typography sx={{ color: "#64748b", fontSize: "0.8rem", fontWeight: 600 }}>FILTER BY STATUS</Typography>
                  }
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  {statuses.map((st) => (
                    <MenuItem key={st} value={st}>
                      {st}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                variant="outlined"
                startIcon={<FileDownloadIcon />}
                disabled={admissionQueries.length === 0}
                onClick={handleExportExcel}
                sx={{
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  borderColor: "#10b981",
                  color: "#059669",
                  bgcolor: "#ecfdf5",
                }}
              >
                Export Excel
              </Button>

              <Button
                variant="contained"
                onClick={() => setShowInactive((prev) => !prev)}
                sx={{
                  borderRadius: "4px",
                  px: 2.25,
                  textTransform: "uppercase",
                  fontWeight: 700,
                  background: showInactive
                    ? "linear-gradient(135deg, #10b981, #059669)"
                    : "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
                }}
              >
                {showInactive ? "ACTIVE" : "INACTIVE"}
              </Button>

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openAddForm}
                sx={{
                  borderRadius: "4px",
                  px: 2.25,
                  textTransform: "uppercase",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #f97316, #ec4899)",
                  boxShadow: "0 4px 12px rgba(249, 115, 22, 0.32)",
                }}
              >
                ADD ADMISSION QUERY
              </Button>
            </Stack>
          </Box>

          {/* Filter Row */}
          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "auto 1fr 1fr" },
              gap: 1.75,
              alignItems: "center",
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 1,
                px: 1.25,
                py: 0.5,
                borderRadius: "4px",
                border: "1px solid #cbd5e1",
                bgcolor: "#f8fafc",
              }}
            >
              <TextField
                type="date"
                size="small"
                variant="standard"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                InputProps={{ disableUnderline: true }}
                sx={{ width: 130 }}
              />
              <Typography sx={{ color: "#94a3b8", fontWeight: 700 }}>~</Typography>
              <TextField
                type="date"
                size="small"
                variant="standard"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                InputProps={{ disableUnderline: true }}
                sx={{ width: 130 }}
              />
            </Box>

            <FormControl fullWidth size="small">
              <Select
                displayEmpty
                value={sessionFilter}
                onChange={(e) => setSessionFilter(e.target.value)}
                sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                renderValue={(selected) =>
                  selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Session</Typography>
                }
              >
                <MenuItem value="">All Sessions</MenuItem>
                {sessions.map((sess) => (
                  <MenuItem key={sess} value={sess}>
                    {sess}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              type="submit"
              variant="contained"
              startIcon={<SearchIcon />}
              disabled={loading}
              sx={{
                height: 40,
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
                boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
                "&:hover": { background: "linear-gradient(135deg, #f97316, #ea580c 50%, #db2777)" },
              }}
            >
              Search
            </Button>
          </Box>

          {/* Message Box */}
          <Box sx={{ mb: 2.25 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
              Message:
            </Typography>
            <TextField
              multiline
              rows={2}
              fullWidth
              placeholder="Write Message"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              sx={{ mb: 1.25, "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
            />
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              disabled={selectedIds.length === 0 || !messageText.trim() || sendingMsg}
              onClick={handleSendMessage}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                background:
                  selectedIds.length > 0 && messageText.trim()
                    ? "linear-gradient(135deg, #f97316, #ec4899)"
                    : undefined,
              }}
            >
              {sendingMsg ? "Sending..." : `Send Message${selectedIds.length ? ` (${selectedIds.length})` : ""}`}
            </Button>
          </Box>

          {/* Table */}
          <TableContainer
            sx={{
              borderRadius: "4px",
              border: "1px solid #e2e8f0",
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 1020 }}>
              <TableHead>
                <TableRow
                  sx={{
                    background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)",
                    "& th": {
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      py: 1.35,
                      borderBottom: "none",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={(e) => setSelectedIds(e.target.checked ? admissionQueries.map((r) => r._id) : [])}
                      sx={{ color: "#ffffff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fde047" } }}
                    />
                  </TableCell>
                  <TableCell>S.no</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75 }}>
                      <span>Name</span>
                      <IconButton
                        size="small"
                        onClick={(e) => setSearchAnchor(e.currentTarget)}
                        sx={{ color: nameSearch ? "#fde047" : "#ffffff", p: 0.25 }}
                      >
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>Fathers Name</TableCell>
                  <TableCell>Fathers Contact</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Query Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell>Registered</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {admissionQueries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading ? "Loading admission queries..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  admissionQueries.map((row, idx) => {
                    const checked = selectedIds.includes(row._id);
                    const stStyle = STATUS_STYLE[row.status] || STATUS_STYLE.New;
                    const isActive = row.active !== false;
                    return (
                      <TableRow
                        key={row._id || idx}
                        hover
                        selected={checked}
                        sx={{
                          bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                          "&:hover": { bgcolor: "#eef2ff" },
                        }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={checked}
                            onChange={() =>
                              setSelectedIds((prev) =>
                                prev.includes(row._id) ? prev.filter((id) => id !== row._id) : [...prev, row._id]
                              )
                            }
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Typography
                            component="button"
                            type="button"
                            onClick={() => openViewForm(row)}
                            sx={{
                              border: 0,
                              p: 0,
                              background: "transparent",
                              textAlign: "left",
                              fontWeight: 700,
                              color: "#0f172a",
                              cursor: "pointer",
                              "&:hover": { color: "#4f46e5", textDecoration: "underline" },
                            }}
                          >
                            {row.studentName}
                          </Typography>
                        </TableCell>
                        <TableCell>{row.fatherName || "-"}</TableCell>
                        <TableCell>{row.fatherContact || "-"}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{row.classInterested || "-"}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(row.queryDate)}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.status || "New"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: stStyle.bg,
                              color: stStyle.color,
                              border: `1px solid ${stStyle.border}`,
                            }}
                          />
                        </TableCell>
                        <TableCell>{row.source || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.registered ? "Yes" : "No"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: row.registered ? "#dcfce7" : "#f1f5f9",
                              color: row.registered ? "#15803d" : "#64748b",
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => openEditForm(row)}
                                sx={{ color: "#4f46e5", bgcolor: "#eef2ff" }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={isActive ? "Mark Inactive" : "Mark Active"}>
                              <IconButton
                                size="small"
                                onClick={() => handleToggleActive(row)}
                                sx={{ color: isActive ? "#ea580c" : "#059669", bgcolor: isActive ? "#fff7ed" : "#ecfdf5" }}
                              >
                                {isActive ? <ToggleOffIcon fontSize="small" /> : <ToggleOnIcon fontSize="small" />}
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => dispatch(deleteAdmissionQuery(row._id))}
                                sx={{ color: "#e11d48", bgcolor: "#fff1f2" }}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Name Search Popover */}
      <Popover
        open={Boolean(searchAnchor)}
        anchorEl={searchAnchor}
        onClose={() => setSearchAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Box sx={{ p: 1.5, width: 240 }}>
          <TextField
            autoFocus
            size="small"
            fullWidth
            placeholder="Search name or contact..."
            value={nameSearch}
            onChange={(e) => setNameSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </Popover>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Wrap page in the shared School Activity theme: small fonts, tight corners, colourful + smooth.
export default function AdmissionQueryPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <AdmissionQuery {...props} />
    </ThemeProvider>
  );
}
