import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  LinearProgress,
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
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import InboxIcon from "@mui/icons-material/Inbox";
import CategoryIcon from "@mui/icons-material/Category";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  clearStudentInfoNotice,
  deleteLeaveQuota,
  fetchLeaveQuotas,
  saveLeaveQuota,
} from "../../../state/studentInfoSlice";

/* ---------- design tokens ---------- */
const R = "4px";
const CHIP_PALETTE = [
  { bg: "#ede9fe", color: "#5b21b6", border: "#c4b5fd", bar: "#7c3aed" },
  { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd", bar: "#2563eb" },
  { bg: "#dcfce7", color: "#15803d", border: "#86efac", bar: "#16a34a" },
  { bg: "#fef3c7", color: "#b45309", border: "#fcd34d", bar: "#f59e0b" },
  { bg: "#fce7f3", color: "#be185d", border: "#f9a8d4", bar: "#db2777" },
];
const PRESETS = [0.5, 1, 5, 10, 12, 15];

const fieldSx = {
  borderRadius: R,
  bgcolor: "#f8fafc",
  fontSize: "0.82rem",
  "& fieldset": { borderColor: "#e2e8f0" },
  "&:hover fieldset": { borderColor: "#4f46e5" },
  "&.Mui-focused": { bgcolor: "#fff", boxShadow: "0 0 0 3px #4f46e522" },
  "&.Mui-focused fieldset": { borderColor: "#4f46e5", borderWidth: 1 },
};

const StatTile = ({ icon, label, value, color, bg }) => (
  <Box
    sx={{
      flex: "1 1 170px",
      display: "flex",
      alignItems: "center",
      gap: 1.25,
      p: 1.25,
      borderRadius: "6px",
      bgcolor: bg,
      border: `1px solid ${color}33`,
      borderLeft: `4px solid ${color}`,
    }}
  >
    <Box sx={{ color, display: "flex" }}>{React.cloneElement(icon, { sx: { fontSize: 22 } })}</Box>
    <Box>
      <Typography sx={{ fontSize: "1.15rem", fontWeight: 800, color, lineHeight: 1 }}>{value}</Typography>
      <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: "#475569", mt: 0.3 }}>{label}</Typography>
    </Box>
  </Box>
);

export default function LeaveQuotaPage() {
  const dispatch = useDispatch();
  const { extra = {}, loading, saving, error, success } = useSelector((state) => state.studentInfo || {});
  const quotaData = extra?.leaveQuotas || {};
  const records = Array.isArray(quotaData.records) ? quotaData.records : [];
  const leaveTypes = Array.isArray(quotaData.leaveTypes) ? quotaData.leaveTypes : [];

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [leaveType, setLeaveType] = useState("");
  const [totalAllowed, setTotalAllowed] = useState("0.0");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  useEffect(() => {
    dispatch(fetchLeaveQuotas());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      setOpen(false);
      setEditId(null);
      setLeaveType("");
      setTotalAllowed("0.0");
      setDeleteTarget(null);
      dispatch(clearStudentInfoNotice());
      dispatch(fetchLeaveQuotas());
    }
  }, [success, dispatch]);

  useEffect(() => {
    if (error) setToast({ open: true, severity: "error", text: error });
  }, [error]);

  const openAddModal = () => {
    setEditId(null);
    setLeaveType("");
    setTotalAllowed("0.0");
    setOpen(true);
  };

  const openEditModal = (row) => {
    setEditId(row._id);
    setLeaveType(row.leaveType || "");
    setTotalAllowed(String(row.totalAllowed ?? 0));
    setOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!leaveType) {
      setToast({ open: true, severity: "warning", text: "Please select a Leave Type" });
      return;
    }
    const num = Number(totalAllowed);
    if (Number.isNaN(num) || num < 0) {
      setToast({ open: true, severity: "warning", text: "Please enter valid allowed days" });
      return;
    }
    dispatch(saveLeaveQuota({ id: editId, leaveType, totalAllowed: num }));
  };

  const confirmDelete = () => {
    if (deleteTarget) dispatch(deleteLeaveQuota(deleteTarget._id));
  };

  // Merge configured leaveTypes with any existing quota leaveType so edit always shows it
  const availableLeaveTypes = Array.from(new Set([...leaveTypes, ...(leaveType ? [leaveType] : [])]));
  const totalDays = records.reduce((sum, r) => sum + Number(r.totalAllowed ?? 0), 0);
  const maxDays = Math.max(1, ...records.map((r) => Number(r.totalAllowed ?? 0)));

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #fdf2f8 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
          overflow: "hidden",
          background: "#fff",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg,#f97316,#db2777,#4f46e5,#0d9488)" }} />

        <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>
          {/* Header */}
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 1.5 }}>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "#1e293b", lineHeight: 1.2 }}>
                Student Leave Quota
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: "#64748b" }}>
                School-wide allowance per leave type for the current session.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: 17 }} />}
              onClick={openAddModal}
              sx={{
                borderRadius: R,
                px: 2,
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "none",
                background: "linear-gradient(135deg, #f97316, #db2777)",
                "&:hover": { boxShadow: "0 4px 12px rgba(219,39,119,.3)", filter: "brightness(.95)" },
              }}
            >
              Add Quota
            </Button>
          </Box>

          {/* Info note */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              px: 1.25,
              py: 0.75,
              mb: 2,
              borderRadius: R,
              bgcolor: "#eff6ff",
              border: "1px solid #bfdbfe",
              color: "#1d4ed8",
            }}
          >
            <InfoOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography sx={{ fontSize: "0.72rem", fontWeight: 600 }}>
              Informational only — a quota never blocks a leave approval.
            </Typography>
          </Box>

          {/* Stat tiles */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, mb: 2 }}>
            <StatTile icon={<CategoryIcon />} label="Leave types with quota" value={records.length} color="#7c3aed" bg="#f5f3ff" />
            <StatTile icon={<EventAvailableIcon />} label="Total allowed days / session" value={totalDays} color="#0d9488" bg="#f0fdfa" />
          </Box>

          {/* Table */}
          <TableContainer sx={{ borderRadius: R, border: "1px solid #e2e8f0", overflowX: "auto" }}>
            {loading && <LinearProgress sx={{ height: 2 }} />}
            <Table size="small" sx={{ minWidth: 560 }}>
              <TableHead>
                <TableRow
                  sx={{
                    background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)",
                    "& th": { color: "#fff", fontWeight: 700, fontSize: "0.75rem", py: 1, borderBottom: "none", whiteSpace: "nowrap" },
                  }}
                >
                  <TableCell>Leave Type</TableCell>
                  <TableCell>Allowed (days / session)</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 38, color: "#cbd5e1", mb: 0.5 }} />
                      <Typography sx={{ fontSize: "0.8rem", fontWeight: 600, color: "#94a3b8" }}>
                        {loading ? "Loading leave quotas..." : "No quota added yet. Click “Add Quota” to start."}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((row, idx) => {
                    const tone = CHIP_PALETTE[idx % CHIP_PALETTE.length];
                    const days = Number(row.totalAllowed ?? 0);
                    return (
                      <TableRow
                        key={row._id || idx}
                        hover
                        sx={{
                          bgcolor: idx % 2 === 0 ? "#fff" : "#f8fafc",
                          "&:hover": { bgcolor: "#eef2ff" },
                          "& td": { py: 0.9 },
                        }}
                      >
                        <TableCell sx={{ borderLeft: `4px solid ${tone.bar}` }}>
                          <Chip
                            label={row.leaveType}
                            size="small"
                            sx={{
                              borderRadius: "3px",
                              height: 22,
                              fontSize: "0.74rem",
                              fontWeight: 700,
                              bgcolor: tone.bg,
                              color: tone.color,
                              border: `1px solid ${tone.border}`,
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ width: "45%" }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                            <Typography sx={{ fontSize: "0.82rem", fontWeight: 800, color: "#0f172a", minWidth: 56 }}>
                              {days} days
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={(days / maxDays) * 100}
                              sx={{
                                flex: 1,
                                height: 6,
                                borderRadius: "2px",
                                bgcolor: `${tone.bar}22`,
                                "& .MuiLinearProgress-bar": { bgcolor: tone.bar, borderRadius: "2px" },
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                            <Tooltip title="Edit quota">
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(row)}
                                sx={{ borderRadius: R, color: "#4f46e5", bgcolor: "#eef2ff", "&:hover": { bgcolor: "#e0e7ff" } }}
                              >
                                <EditIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete quota">
                              <span>
                                <IconButton
                                  size="small"
                                  disabled={saving}
                                  onClick={() => setDeleteTarget(row)}
                                  sx={{ borderRadius: R, color: "#e11d48", bgcolor: "#fff1f2", "&:hover": { bgcolor: "#ffe4e6" } }}
                                >
                                  <DeleteOutlineIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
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
        </Box>
      </Paper>

      {/* Add / Edit Quota Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "6px" } }}>
        <Box component="form" onSubmit={handleSave}>
          <Box sx={{ height: 4, background: "linear-gradient(90deg,#f97316,#db2777,#4f46e5)" }} />
          <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 800, color: "#0f172a", fontSize: "0.95rem", py: 1.5 }}>
            <span>{editId ? "Edit Quota" : "Add Quota"}</span>
            <IconButton size="small" onClick={() => setOpen(false)}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Box sx={{ mb: 2 }}>
              <Typography sx={{ fontWeight: 700, color: "#4f46e5", mb: 0.6, fontSize: "0.78rem" }}>Leave Type</Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  sx={fieldSx}
                  renderValue={(selected) =>
                    selected ? selected : <span style={{ color: "#94a3b8" }}>Select leave type</span>
                  }
                >
                  <MenuItem value="" disabled sx={{ fontSize: "0.82rem" }}>Select leave type</MenuItem>
                  {availableLeaveTypes.map((lt) => (
                    <MenuItem key={lt} value={lt} sx={{ fontSize: "0.82rem" }}>
                      {lt}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {availableLeaveTypes.length === 0 && (
                <Typography sx={{ color: "#ea580c", display: "block", mt: 0.75, fontSize: "0.7rem" }}>
                  No leave types found. Add leave types in Leave Management → Leave Type first.
                </Typography>
              )}
            </Box>

            <Box>
              <Typography sx={{ fontWeight: 700, color: "#0d9488", mb: 0.6, fontSize: "0.78rem" }}>
                Total Allowed (days per session)
              </Typography>
              <TextField
                type="number"
                size="small"
                fullWidth
                inputProps={{ min: 0, step: "0.5" }}
                value={totalAllowed}
                onChange={(e) => setTotalAllowed(e.target.value)}
                InputProps={{ sx: fieldSx }}
              />
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6, mt: 1 }}>
                {PRESETS.map((p, i) => {
                  const tone = CHIP_PALETTE[i % CHIP_PALETTE.length];
                  const active = Number(totalAllowed) === p;
                  return (
                    <Chip
                      key={p}
                      size="small"
                      label={`${p} d`}
                      onClick={() => setTotalAllowed(String(p))}
                      sx={{
                        borderRadius: "3px",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        bgcolor: active ? tone.bar : tone.bg,
                        color: active ? "#fff" : tone.color,
                        border: `1px solid ${tone.border}`,
                        "&:hover": { bgcolor: tone.bar, color: "#fff" },
                      }}
                    />
                  );
                })}
              </Box>
            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button onClick={() => setOpen(false)} variant="outlined" color="inherit" sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem" }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                borderRadius: R,
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "none",
                background: "linear-gradient(135deg, #f97316, #db2777)",
                "&:hover": { filter: "brightness(.95)", boxShadow: "none" },
              }}
            >
              {saving ? "Saving..." : "Save Quota"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "6px" } }}>
        <Box sx={{ height: 4, bgcolor: "#e11d48" }} />
        <DialogTitle sx={{ fontWeight: 800, fontSize: "0.95rem", color: "#be123c" }}>Delete quota?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "0.82rem", color: "#334155" }}>
            The quota for <b>{deleteTarget?.leaveType}</b> will be removed. This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 1.5 }}>
          <Button onClick={() => setDeleteTarget(null)} variant="outlined" color="inherit" sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem" }}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            variant="contained"
            disabled={saving}
            sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem", fontWeight: 700, boxShadow: "none", bgcolor: "#e11d48", "&:hover": { bgcolor: "#be123c", boxShadow: "none" } }}
          >
            {saving ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((p) => ({ ...p, open: false }))}
          sx={{ borderRadius: R, fontSize: "0.8rem" }}
        >
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}