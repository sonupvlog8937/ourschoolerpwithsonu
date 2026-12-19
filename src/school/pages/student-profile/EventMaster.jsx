import React, { useEffect, useMemo, useState } from "react";
import { askConfirm, ProfileThemeProvider, shellSx, accents } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Switch,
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
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  clearStudentProfileNotice,
  createStudentProfile,
  deleteStudentProfile,
  fetchStudentProfile,
  updateStudentProfile,
} from "../../../state/studentProfileSlice";

const EMPTY_FORM = {
  eventName: "",
  month: "",
  grades: "",
  pillarId: "",
  pillarName: "",
  eventTypeId: "",
  eventTypeName: "",
  evidenceRequired: "No",
  entryRequirement: "Optional",
  verificationAuthority: "",
  reflectionPrompt: "",
  status: "Active",
};

function EventMasterInner() {
  const dispatch = useDispatch();
  const { byResource, metaByResource, loading, saving, error, success } = useSelector(
    (state) => state.studentProfile || {}
  );

  const records = Array.isArray(byResource?.["event-master"]) ? byResource["event-master"] : [];
  const pillars = Array.isArray(byResource?.pillar) ? byResource.pillar : [];
  const eventTypes = Array.isArray(byResource?.["event-type"]) ? byResource["event-type"] : [];
  const meta = metaByResource?.["event-master"] || {};
  const grades = Array.isArray(meta.grades) ? meta.grades : [];
  const months = Array.isArray(meta.months) ? meta.months : [];
  const evidenceOptions = Array.isArray(meta.evidenceOptions) ? meta.evidenceOptions : [];
  const entryRequirements = Array.isArray(meta.entryRequirements) ? meta.entryRequirements : [];
  const verificationAuthorities = Array.isArray(meta.verificationAuthorities) ? meta.verificationAuthorities : [];

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filters, setFilters] = useState({ pillar: "", month: "", type: "", evidence: "" });
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "event-master" }));
    dispatch(fetchStudentProfile({ resource: "pillar" }));
    dispatch(fetchStudentProfile({ resource: "event-type" }));
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      dispatch(clearStudentProfileNotice());
    }
  }, [success, dispatch]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearStudentProfileNotice());
    }
  }, [error, dispatch]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const d = r.data || {};
      if (filters.pillar) {
        const pName = pillars.find((p) => p._id === filters.pillar)?.data?.name;
        if (d.pillarId !== filters.pillar && (!pName || d.pillarName !== pName)) return false;
      }
      if (filters.month && d.month !== filters.month) return false;
      if (filters.type && d.eventTypeId !== filters.type && d.eventTypeName !== filters.type) return false;
      if (filters.evidence && d.evidenceRequired !== filters.evidence) return false;
      return true;
    });
  }, [records, filters, pillars]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      verificationAuthority: verificationAuthorities[0] || "",
      evidenceRequired: evidenceOptions[1] || "No",
      entryRequirement: entryRequirements[0] || "Optional",
    });
    setMode("form");
  };

  const openEdit = (row) => {
    const d = row.data || {};
    setEditing(row);
    setForm({
      eventName: d.eventName || "",
      month: d.month || "",
      grades: d.grades || "",
      pillarId: d.pillarId || "",
      pillarName: d.pillarName || "",
      eventTypeId: d.eventTypeId || "",
      eventTypeName: d.eventTypeName || "",
      evidenceRequired: d.evidenceRequired || "No",
      entryRequirement: d.entryRequirement || "Optional",
      verificationAuthority: d.verificationAuthority || verificationAuthorities[0] || "",
      reflectionPrompt: d.reflectionPrompt || "",
      status: row.status || "Active",
    });
    setMode("form");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.eventName.trim()) {
      setToast({ open: true, severity: "warning", text: "Event Name is required" });
      return;
    }
    const payload = {
      status: form.status || "Active",
      data: {
        ...form,
        eventName: form.eventName.trim(),
      },
    };
    const res = editing
      ? await dispatch(updateStudentProfile({ resource: "event-master", id: editing._id, data: payload }))
      : await dispatch(createStudentProfile({ resource: "event-master", data: payload }));

    if (!res.error) {
      setMode("list");
      setEditing(null);
      dispatch(fetchStudentProfile({ resource: "event-master" }));
    }
  };

  const isActive = form.status !== "Inactive";

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx(accents.eventMaster), minHeight: "100%" }}
    >
      {mode === "form" ? (
        <Paper
          elevation={0}
          component="form"
          onSubmit={handleSubmit}
          sx={{
            p: { xs: 2.5, md: 3.5 },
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
                color: "#1c2541",
                fontSize: { xs: "1.00rem", md: "1.15rem" },
              }}
            >
              {editing ? "EDIT EVENT" : "ADD EVENT"}
            </Typography>

            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => setMode("list")}
              sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
            >
              Back to List
            </Button>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.25, mb: 2.5 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Event Name
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="e.g. Annual Science Exhibition"
                value={form.eventName}
                onChange={(e) => setForm({ ...form, eventName: e.target.value })}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Month
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.month}
                  onChange={(e) => setForm({ ...form, month: e.target.value })}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  <MenuItem value="">Select Month</MenuItem>
                  {months.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Grade / Class
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.grades}
                  onChange={(e) => setForm({ ...form, grades: e.target.value })}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  <MenuItem value="">All Grades</MenuItem>
                  {grades.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Pillar
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.pillarId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const p = pillars.find((x) => x._id === id);
                    setForm({ ...form, pillarId: id, pillarName: p?.data?.name || "" });
                  }}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  <MenuItem value="">Select Pillar</MenuItem>
                  {pillars.map((p) => (
                    <MenuItem key={p._id} value={p._id}>{p.data?.name || p.data?.title}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Event Type
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.eventTypeId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const t = eventTypes.find((x) => x._id === id);
                    setForm({ ...form, eventTypeId: id, eventTypeName: t?.data?.name || "" });
                  }}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  <MenuItem value="">Select Event Type</MenuItem>
                  {eventTypes.map((t) => (
                    <MenuItem key={t._id} value={t._id}>{t.data?.name || t.data?.title}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Evidence Required
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={form.evidenceRequired}
                  onChange={(e) => setForm({ ...form, evidenceRequired: e.target.value })}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  {evidenceOptions.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Entry Requirement
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={form.entryRequirement}
                  onChange={(e) => setForm({ ...form, entryRequirement: e.target.value })}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  {entryRequirements.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Verification Authority
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={form.verificationAuthority}
                  onChange={(e) => setForm({ ...form, verificationAuthority: e.target.value })}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  {verificationAuthorities.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Status
              </Typography>
              <Chip
                label={isActive ? "Active" : "Inactive"}
                onClick={() => setForm({ ...form, status: isActive ? "Inactive" : "Active" })}
                icon={
                  <Switch
                    size="small"
                    checked={isActive}
                    onChange={(e) => setForm({ ...form, status: e.target.checked ? "Active" : "Inactive" })}
                    sx={{ "& .MuiSwitch-thumb": { bgcolor: "#ffffff" } }}
                  />
                }
                sx={{
                  height: 36,
                  px: 0.5,
                  fontWeight: 700,
                  bgcolor: isActive ? "#0d9488" : "#94a3b8",
                  color: "#ffffff",
                  cursor: "pointer",
                }}
              />
            </Box>

            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Reflection Prompt
              </Typography>
              <TextField
                multiline
                rows={3}
                fullWidth
                placeholder="Prompt shown to students when submitting this event..."
                value={form.reflectionPrompt}
                onChange={(e) => setForm({ ...form, reflectionPrompt: e.target.value })}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 2.5, borderColor: "#f1f5f9" }} />

          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                px: 3.5,
                py: 1,
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #f97316, #ea580c)",
                boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
              }}
            >
              {saving ? "Submitting..." : editing ? "Update" : "Submit"}
            </Button>
          </Box>
        </Paper>
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.5, md: 2 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0", borderTop: "3px solid #14b8a6",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              mb: 2.5,
              pb: 1.5,
              borderBottom: "2px solid #f1f5f9",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CalendarMonthIcon sx={{ color: "#0d9488" }} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  color: "#1c2541",
                  fontSize: { xs: "1.00rem", md: "1.17rem" },
                }}
              >
                Event Master
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openAdd}
              sx={{
                borderRadius: "4px",
                px: 2.5,
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #f97316, #ea580c)",
                boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
              }}
            >
              Add Event
            </Button>
          </Box>

          {/* Filter Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr) auto" },
              gap: 1.5,
              alignItems: "center",
              mb: 2.25,
            }}
          >
            <FormControl fullWidth size="small">
              <Select displayEmpty value={filters.pillar} onChange={(e) => setFilters({ ...filters, pillar: e.target.value })} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">All Pillars</MenuItem>
                {pillars.map((p) => <MenuItem key={p._id} value={p._id}>{p.data?.name || p.data?.title}</MenuItem>)}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <Select displayEmpty value={filters.month} onChange={(e) => setFilters({ ...filters, month: e.target.value })} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">All Months</MenuItem>
                {months.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <Select displayEmpty value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">All Event Types</MenuItem>
                {eventTypes.map((t) => <MenuItem key={t._id} value={t._id}>{t.data?.name || t.data?.title}</MenuItem>)}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <Select displayEmpty value={filters.evidence} onChange={(e) => setFilters({ ...filters, evidence: e.target.value })} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
                <MenuItem value="">Evidence Required</MenuItem>
                {evidenceOptions.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              startIcon={<FilterAltOffIcon />}
              onClick={() => setFilters({ pillar: "", month: "", type: "", evidence: "" })}
              sx={{ height: 38, borderRadius: "4px", textTransform: "none", fontWeight: 600 }}
            >
              Reset
            </Button>
          </Box>

          {/* Table */}
          <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 880 }}>
              <TableHead>
                <TableRow
                  sx={{
                    background: "linear-gradient(90deg, #0d9488, #0284c7, #4f46e5)",
                    "& th": {
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.76rem",
                      py: 1.35,
                      borderBottom: "none",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell>S.No</TableCell>
                  <TableCell>Event Name</TableCell>
                  <TableCell>Month</TableCell>
                  <TableCell>Grades</TableCell>
                  <TableCell>Pillar</TableCell>
                  <TableCell>Event Type</TableCell>
                  <TableCell>Evidence</TableCell>
                  <TableCell>Requirement</TableCell>
                  <TableCell>Verifier</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading?.["event-master"] ? "Loading events..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((row, idx) => {
                    const d = row.data || {};
                    const activeRow = (row.status || "Active") !== "Inactive";
                    return (
                      <TableRow key={row._id || idx} hover sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                        <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{d.eventName || "-"}</TableCell>
                        <TableCell>{d.month || "-"}</TableCell>
                        <TableCell>{d.grades || "All"}</TableCell>
                        <TableCell>
                          {d.pillarName ? (
                            <Chip label={d.pillarName} size="small" sx={{ fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                          ) : "-"}
                        </TableCell>
                        <TableCell>
                          {d.eventTypeName ? (
                            <Chip label={d.eventTypeName} size="small" sx={{ fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1" }} />
                          ) : "-"}
                        </TableCell>
                        <TableCell>{d.evidenceRequired || "No"}</TableCell>
                        <TableCell>{d.entryRequirement || "Optional"}</TableCell>
                        <TableCell>{d.verificationAuthority || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.status || "Active"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: activeRow ? "#dcfce7" : "#fee2e2",
                              color: activeRow ? "#15803d" : "#b91c1c",
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => openEdit(row)} sx={{ color: "#4f46e5", bgcolor: "#eef2ff" }}>
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton size="small" onClick={() => askConfirm(() => dispatch(deleteStudentProfile({ resource: "event-master", id: row._id })))} sx={{ color: "#e11d48", bgcolor: "#fff1f2" }}>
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

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((prev) => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function EventMaster() {
  return (
    <ProfileThemeProvider>
      <EventMasterInner />
    </ProfileThemeProvider>
  );
}
