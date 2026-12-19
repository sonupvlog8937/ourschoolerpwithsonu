import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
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
import UploadIcon from "@mui/icons-material/Upload";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
  clearMessages,
  selectAchievementState,
} from "../../../state/activityAchievementSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
const ACTIVITY_STYLE = {
  Sports: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  Academics: { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd" },
  Cultural: { bg: "#fce7f3", color: "#be185d", border: "#f9a8d4" },
  Science: { bg: "#ede9fe", color: "#6d28d9", border: "#c4b5fd" },
  Other: { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
};

const LEVEL_STYLE = {
  School: { bg: "#f1f5f9", color: "#475569" },
  District: { bg: "#e0f2fe", color: "#0369a1" },
  State: { bg: "#fef3c7", color: "#b45309" },
  National: { bg: "#ffedd5", color: "#c2410c" },
  International: { bg: "#fae8ff", color: "#a21caf" },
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

function Achievements() {
  const dispatch = useDispatch();
  const { achievements = [], stats, loading, submitLoading, error, successMsg } =
    useSelector(selectAchievementState);

  const students = Array.isArray(stats?.students) ? stats.students : [];
  const activityTypes = Array.isArray(stats?.activityTypes) ? stats.activityTypes : [];
  const levels = Array.isArray(stats?.levels) ? stats.levels : [];
  const positions = Array.isArray(stats?.positions) ? stats.positions : [];

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);

  // List filters
  const [activityTypeFilter, setActivityTypeFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [search, setSearch] = useState("");
  const [eventSearch, setEventSearch] = useState("");
  const [eventAnchor, setEventAnchor] = useState(null);

  // Form state
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [eventName, setEventName] = useState("");
  const [activityType, setActivityType] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [position, setPosition] = useState("");
  const [level, setLevel] = useState("");
  const [hostedBy, setHostedBy] = useState("");
  const [description, setDescription] = useState("");
  const [certificateFile, setCertificateFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(() => {
    dispatch(
      fetchAchievements({
        activityType: activityTypeFilter || "all",
        level: levelFilter || "all",
        search,
        eventName: eventSearch,
        limit: 1000,
      })
    );
  }, [dispatch, activityTypeFilter, levelFilter, search, eventSearch]);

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

  const openAddForm = () => {
    setEditing(null);
    setSelectedStudent(null);
    setEventName("");
    setActivityType("");
    setDate(new Date().toISOString().slice(0, 10));
    setPosition("");
    setLevel("");
    setHostedBy("");
    setDescription("");
    setCertificateFile(null);
    setPhotoFile(null);
    setMode("form");
  };

  const openEditForm = (row) => {
    setEditing(row);
    const matched = students.find((s) => s.name.toLowerCase() === String(row.studentName || "").toLowerCase()) || {
      _id: row._id,
      name: row.studentName,
      className: row.className,
      section: row.section,
      rollNo: row.rollNo,
    };
    setSelectedStudent(matched);
    setEventName(row.eventName || "");
    setActivityType(row.activityType || "");
    setDate(toDateInput(row.date) || new Date().toISOString().slice(0, 10));
    setPosition(row.position || "");
    setLevel(row.level || "");
    setHostedBy(row.hostedBy || "");
    setDescription(row.description || "");
    setCertificateFile(null);
    setPhotoFile(null);
    setMode("form");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudent?.name || !eventName.trim() || !activityType || !date || !position || !level) {
      setToast({
        open: true,
        severity: "warning",
        text: "Please fill Student, Event Name, Activity Type, Date, Position, and Level",
      });
      return;
    }

    const fd = new FormData();
    fd.append("studentName", selectedStudent.name);
    fd.append("className", selectedStudent.className || "");
    fd.append("section", selectedStudent.section || "");
    fd.append("rollNo", selectedStudent.rollNo || "");
    fd.append("eventName", eventName.trim());
    fd.append("activityType", activityType);
    fd.append("date", date);
    fd.append("position", position);
    fd.append("level", level);
    fd.append("hostedBy", hostedBy.trim());
    fd.append("description", description.trim());
    if (certificateFile) fd.append("certificateImage", certificateFile);
    if (photoFile) fd.append("photo", photoFile);

    const res = editing
      ? await dispatch(updateAchievement({ id: editing._id, data: fd }))
      : await dispatch(createAchievement(fd));

    if (!res.error) {
      setMode("list");
      setEditing(null);
    }
  };

  const handleReset = () => {
    setActivityTypeFilter("");
    setLevelFilter("");
    setSearch("");
    setEventSearch("");
  };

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
          onSubmit={handleSubmit}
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
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {editing ? "EDIT ACHIEVEMENT" : "ADD ACHIEVEMENT"}
            </Typography>
            <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => setMode("list")} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
              Back to List
            </Button>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.25, mb: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}><span style={{ color: "#ef4444" }}>* </span>Student</Typography>
              <Autocomplete
                size="small"
                options={students}
                value={selectedStudent}
                onChange={(_, v) => setSelectedStudent(v)}
                getOptionLabel={(o) => (o ? `${o.name}${o.admissionNo ? ` (${o.admissionNo})` : ""}` : "")}
                renderInput={(params) => <TextField {...params} placeholder="Search student by name or admission no" />}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}><span style={{ color: "#ef4444" }}>* </span>Event Name</Typography>
              <TextField size="small" fullWidth placeholder="Event Name" value={eventName} onChange={(e) => setEventName(e.target.value)} />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}><span style={{ color: "#ef4444" }}>* </span>Activity Type</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={activityType} onChange={(e) => setActivityType(e.target.value)}>
                  <MenuItem value="" disabled>Select Activity Type</MenuItem>
                  {activityTypes.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}><span style={{ color: "#ef4444" }}>* </span>Achievement Date</Typography>
              <TextField type="date" size="small" fullWidth value={date} onChange={(e) => setDate(e.target.value)} />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}><span style={{ color: "#ef4444" }}>* </span>Position</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={position} onChange={(e) => setPosition(e.target.value)}>
                  <MenuItem value="" disabled>Select Position</MenuItem>
                  {positions.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}><span style={{ color: "#ef4444" }}>* </span>Level</Typography>
              <FormControl fullWidth size="small">
                <Select displayEmpty value={level} onChange={(e) => setLevel(e.target.value)}>
                  <MenuItem value="" disabled>Select Level</MenuItem>
                  {levels.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>Hosted By</Typography>
              <TextField size="small" fullWidth placeholder="Hosted By" value={hostedBy} onChange={(e) => setHostedBy(e.target.value)} />
            </Box>

            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>Description</Typography>
              <TextField multiline rows={3} fullWidth value={description} onChange={(e) => setDescription(e.target.value)} />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>Certificate Image</Typography>
              <Button variant="outlined" component="label" startIcon={<UploadIcon />} sx={{ textTransform: "none", borderColor: "#cbd5e1", color: "#334155" }}>
                {certificateFile?.name || "Upload Certificate"}
                <input type="file" accept="image/*" hidden onChange={(e) => setCertificateFile(e.target.files?.[0] || null)} />
              </Button>
              <Typography variant="caption" sx={{ display: "block", color: "#94a3b8", mt: 0.5 }}>Max file size: 5MB</Typography>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>Achievement Photo</Typography>
              <Button variant="outlined" component="label" startIcon={<UploadIcon />} sx={{ textTransform: "none", borderColor: "#cbd5e1", color: "#334155" }}>
                {photoFile?.name || "Upload Photo"}
                <input type="file" accept="image/*" hidden onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
              </Button>
              <Typography variant="caption" sx={{ display: "block", color: "#94a3b8", mt: 0.5 }}>Max file size: 5MB</Typography>
            </Box>
          </Box>

          <Divider sx={{ mb: 2.5 }} />
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" variant="contained" disabled={submitLoading} sx={{ px: 4, borderRadius: "4px", textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}>
              {submitLoading ? "Submitting..." : "Submit"}
            </Button>
          </Box>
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
          {/* Header */}
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 2.5, pb: 1.5, borderBottom: "2px solid #f1f5f9" }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontSize: { xs: "1rem", md: "1.12rem" },
              }}
            >
              ACHIEVEMENTS
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openAddForm} sx={{ borderRadius: "4px", px: 2.5, textTransform: "uppercase", fontWeight: 700, background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}>
              ADD ACHIEVEMENT
            </Button>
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
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr auto auto" },
              gap: 1.5,
              alignItems: "center",
              mb: 2.25,
            }}
          >
            <FormControl fullWidth size="small">
              <Select displayEmpty value={activityTypeFilter} onChange={(e) => setActivityTypeFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">Activity Type</MenuItem>
                {activityTypes.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <Select displayEmpty value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">Level</MenuItem>
                {levels.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
              </Select>
            </FormControl>

            <TextField size="small" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }} />

            <Button type="submit" variant="contained" disabled={loading} sx={{ height: 40, px: 2.5, borderRadius: "4px", textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)" }}>
              Search
            </Button>

            <Button variant="outlined" onClick={handleReset} sx={{ height: 40, px: 2, borderRadius: "4px", textTransform: "none", fontWeight: 600 }}>
              Reset
            </Button>
          </Box>

          {/* Table */}
          <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 880 }}>
              <TableHead>
                <TableRow sx={{ background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)", "& th": { color: "#ffffff", fontWeight: 700, fontSize: "0.82rem", py: 1.35, borderBottom: "none", whiteSpace: "nowrap" } }}>
                  <TableCell>S.No</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75 }}>
                      <span>Event Name</span>
                      <IconButton size="small" onClick={(e) => setEventAnchor(e.currentTarget)} sx={{ color: eventSearch ? "#fde047" : "#ffffff", p: 0.25 }}>
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>Activity Type</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Position</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Hosted By</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {achievements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading ? "Loading achievements..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  achievements.map((row, idx) => {
                    const aStyle = ACTIVITY_STYLE[row.activityType] || ACTIVITY_STYLE.Other;
                    const lStyle = LEVEL_STYLE[row.level] || LEVEL_STYLE.School;
                    return (
                      <TableRow key={row._id || idx} hover sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                        <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a" }}>{row.studentName}</Typography>
                          {row.className && <Typography variant="caption" sx={{ color: "#64748b" }}>{row.className}{row.section ? ` - ${row.section}` : ""}</Typography>}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#4f46e5" }}>{row.eventName}</TableCell>
                        <TableCell>
                          <Chip label={row.activityType} size="small" sx={{ fontWeight: 700, bgcolor: aStyle.bg, color: aStyle.color, border: `1px solid ${aStyle.border}` }} />
                        </TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(row.date)}</TableCell>
                        <TableCell><Chip label={row.position || "-"} size="small" sx={{ fontWeight: 700, bgcolor: "#fef3c7", color: "#b45309" }} /></TableCell>
                        <TableCell><Chip label={row.level || "School"} size="small" sx={{ fontWeight: 700, bgcolor: lStyle.bg, color: lStyle.color }} /></TableCell>
                        <TableCell>{row.hostedBy || "-"}</TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => openEditForm(row)} sx={{ color: "#4f46e5", bgcolor: "#eef2ff" }}>
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton size="small" onClick={() => dispatch(deleteAchievement(row._id))} sx={{ color: "#e11d48", bgcolor: "#fff1f2" }}>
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

      {/* Event Name Search Popover */}
      <Popover open={Boolean(eventAnchor)} anchorEl={eventAnchor} onClose={() => setEventAnchor(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Box sx={{ p: 1.5, width: 240 }}>
          <TextField
            autoFocus
            size="small"
            fullWidth
            placeholder="Search event..."
            value={eventSearch}
            onChange={(e) => setEventSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          />
        </Box>
      </Popover>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((prev) => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Wrap page in the shared School Activity theme: small fonts, tight corners, colourful + smooth.
export default function AchievementsPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <Achievements {...props} />
    </ThemeProvider>
  );
}
