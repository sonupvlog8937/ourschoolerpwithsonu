import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  CancelOutlined,
  CheckCircleOutline,
  Close as CloseIcon,
  InboxOutlined,
  LogoutOutlined,
  ScheduleOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const pad2 = (n) => String(Number(n || 0)).padStart(2, "0");

const formatDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const openNativeDatePicker = (inputRef) => {
  const input = inputRef?.current;
  if (!input) return;
  input.focus();
  try {
    if (typeof input.showPicker === "function") {
      input.showPicker();
    }
  } catch {
    // Ignore when blocked
  }
};

export default function StudentLeaveApplicationsView() {
  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const fromRef = useRef(null);
  const toRef = useRef(null);

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
    };
  };

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseUrl}/student-info/student-leave/records`, {
        params: { limit: 100 },
        headers: authHeaders(),
      });
      if (res.data?.success) {
        setLeaves(res.data.data || []);
      }
    } catch {
      setLeaves([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const l of leaves) {
      const st = String(l.status || "Pending").toLowerCase();
      if (st === "approved") approved += 1;
      else if (st === "rejected") rejected += 1;
      else pending += 1;
    }
    return { pending, approved, rejected };
  }, [leaves]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fromDate || !toDate || !reason.trim()) {
      setToast({ open: true, severity: "warning", text: "Please fill From Date, To Date, and Reason." });
      return;
    }
    if (toDate < fromDate) {
      setToast({ open: true, severity: "warning", text: "To Date must be on or after From Date." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post(
        `${baseUrl}/student-info/student-leave/apply`,
        {
          from_date: fromDate,
          to_date: toDate,
          reason: reason.trim(),
        },
        { headers: authHeaders() }
      );
      if (res.data?.success) {
        setToast({ open: true, severity: "success", text: res.data.message || "Leave applied successfully." });
        setModalOpen(false);
        setFromDate("");
        setToDate("");
        setReason("");
        loadLeaves();
      }
    } catch (err) {
      setToast({
        open: true,
        severity: "error",
        text: err.response?.data?.message || "Unable to submit leave application.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const summaryCards = [
    { label: "PENDING", count: counts.pending, bg: "#fff7ed", color: "#ea580c", icon: ScheduleOutlined },
    { label: "APPROVED", count: counts.approved, bg: "#ecfdf5", color: "#15803d", icon: CheckCircleOutline },
    { label: "REJECTED", count: counts.rejected, bg: "#fef2f2", color: "#dc2626", icon: CancelOutlined },
  ];

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f8fafc", minHeight: "calc(100vh - 64px)" }}>
      <Card elevation={0} sx={{ borderRadius: "8px", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Header */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              <LogoutOutlined sx={{ fontSize: 18, color: "#ea580c" }} />
              <Typography fontSize={15} fontWeight={700} color="#ea580c">
                Leave Applications
              </Typography>
            </Stack>
            <Button
              variant="contained"
              disableElevation
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={() => setModalOpen(true)}
              sx={{
                bgcolor: "#f26522",
                "&:hover": { bgcolor: "#d95318" },
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12.5,
                borderRadius: "4px",
                px: 1.75,
                py: 0.7,
              }}
            >
              Apply Leave
            </Button>
          </Stack>

          {/* Summary Cards */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {summaryCards.map((c) => {
              const Icon = c.icon;
              return (
                <Grid item xs={12} sm={4} key={c.label}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: "8px",
                      bgcolor: c.bg,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Box>
                      <Box
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          bgcolor: "#fff",
                          color: c.color,
                          display: "grid",
                          placeItems: "center",
                          mb: 0.75,
                        }}
                      >
                        <Icon sx={{ fontSize: 15 }} />
                      </Box>
                      <Typography fontSize={10.5} fontWeight={700} color={c.color} letterSpacing={0.5}>
                        {c.label}
                      </Typography>
                    </Box>
                    <Typography fontSize={26} fontWeight={800} color={c.color}>
                      {pad2(c.count)}
                    </Typography>
                  </Box>
                </Grid>
              );
            })}
          </Grid>

          {/* Leave Applications List / Empty State */}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress size={26} sx={{ color: "#f26522" }} />
            </Box>
          ) : leaves.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 5, color: "#94a3b8" }}>
              <InboxOutlined sx={{ fontSize: 44, color: "#cbd5e1", mb: 1 }} />
              <Typography fontSize={13} color="#64748b">
                No leave applications
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.25}>
              {leaves.map((l) => {
                const st = String(l.status || "Pending");
                const isApproved = st.toLowerCase() === "approved";
                const isRejected = st.toLowerCase() === "rejected";
                return (
                  <Box
                    key={l._id}
                    sx={{
                      p: 1.75,
                      borderRadius: "6px",
                      border: "1px solid #e2e8f0",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 2,
                      flexWrap: "wrap",
                    }}
                  >
                    <Box>
                      <Typography fontSize={13} fontWeight={700} color="#1e293b">
                        {formatDate(l.from_date)} – {formatDate(l.to_date)}{" "}
                        <Typography component="span" fontSize={11.5} color="#64748b" fontWeight={500}>
                          ({l.days || 1} day{(l.days || 1) > 1 ? "s" : ""})
                        </Typography>
                      </Typography>
                      <Typography fontSize={12} color="#475569" mt={0.35}>
                        {l.reason}
                      </Typography>
                    </Box>
                    <Chip
                      size="small"
                      label={st}
                      sx={{
                        fontSize: 11,
                        fontWeight: 700,
                        borderRadius: "4px",
                        bgcolor: isApproved ? "#ecfdf5" : isRejected ? "#fef2f2" : "#fff7ed",
                        color: isApproved ? "#15803d" : isRejected ? "#dc2626" : "#ea580c",
                      }}
                    />
                  </Box>
                );
              })}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Apply for Leave Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "6px" } }}
      >
        <DialogTitle sx={{ px: 2.5, py: 1.75, borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography fontSize={15} fontWeight={700} color="#1e293b">
            Apply for Leave
          </Typography>
          <IconButton size="small" onClick={() => !submitting && setModalOpen(false)}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <Typography fontSize={12} fontWeight={600} color="#334155" mb={0.6}>
                  <span style={{ color: "#ef4444" }}>*</span> From Date
                </Typography>
                <Box
                  onClick={() => openNativeDatePicker(fromRef)}
                  sx={{
                    height: 36,
                    px: 1.25,
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                    "&:hover": { borderColor: "#f26522" },
                  }}
                >
                  <input
                    ref={fromRef}
                    type="date"
                    value={fromDate}
                    max={toDate || undefined}
                    onChange={(e) => setFromDate(e.target.value)}
                    style={{
                      border: "none",
                      outline: "none",
                      width: "100%",
                      fontSize: 12.5,
                      color: fromDate ? "#1e293b" : "#94a3b8",
                      background: "transparent",
                      cursor: "pointer",
                    }}
                  />
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Typography fontSize={12} fontWeight={600} color="#334155" mb={0.6}>
                  <span style={{ color: "#ef4444" }}>*</span> To Date
                </Typography>
                <Box
                  onClick={() => openNativeDatePicker(toRef)}
                  sx={{
                    height: 36,
                    px: 1.25,
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                    "&:hover": { borderColor: "#f26522" },
                  }}
                >
                  <input
                    ref={toRef}
                    type="date"
                    value={toDate}
                    min={fromDate || undefined}
                    onChange={(e) => setToDate(e.target.value)}
                    style={{
                      border: "none",
                      outline: "none",
                      width: "100%",
                      fontSize: 12.5,
                      color: toDate ? "#1e293b" : "#94a3b8",
                      background: "transparent",
                      cursor: "pointer",
                    }}
                  />
                </Box>
              </Grid>
            </Grid>

            <Typography fontSize={12} fontWeight={600} color="#334155" mb={0.6}>
              <span style={{ color: "#ef4444" }}>*</span> Reason
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Enter reason for leave..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              size="small"
              sx={{ "& .MuiOutlinedInput-root": { fontSize: 12.5, borderRadius: "4px" } }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #f1f5f9" }}>
            <Button
              variant="outlined"
              disabled={submitting}
              onClick={() => setModalOpen(false)}
              sx={{ textTransform: "none", fontSize: 12.5, color: "#475569", borderColor: "#cbd5e1", borderRadius: "4px" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={submitting}
              sx={{
                textTransform: "none",
                fontSize: 12.5,
                fontWeight: 600,
                bgcolor: "#f26522",
                "&:hover": { bgcolor: "#d95318" },
                borderRadius: "4px",
              }}
            >
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity={toast.severity} onClose={() => setToast((p) => ({ ...p, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
