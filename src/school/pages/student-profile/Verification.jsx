import React, { useEffect, useMemo, useState } from "react";
import { ProfileThemeProvider, shellSx, accents } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import { IconButton,
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputAdornment,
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
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ListAltIcon from "@mui/icons-material/ListAlt";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  clearStudentProfileNotice,
  fetchStudentProfile,
  reviewStudentProfile,
} from "../../../state/studentProfileSlice";

const STATUS_STYLE = {
  Submitted: { bg: "#fff7ed", color: "#ea580c", border: "#fdba74" },
  Pending: { bg: "#fff7ed", color: "#ea580c", border: "#fdba74" },
  "Sent Back": { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" },
  Verified: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  Approved: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  Rejected: { bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5" },
};

const pad2 = (n) => String(Number(n) || 0).padStart(2, "0");

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

function VerificationInner() {
  const dispatch = useDispatch();
  const { byResource, metaByResource, loading, error, success } = useSelector(
    (state) => state.studentProfile || {}
  );
  const records = Array.isArray(byResource?.entry) ? byResource.entry : [];
  const meta = metaByResource?.entry || {};
  const classes = Array.isArray(meta.classes) ? meta.classes : [];
  const titles = Array.isArray(meta.titles) ? meta.titles : [];
  const pillars = Array.isArray(meta.pillars) ? meta.pillars : [];
  const statuses = useMemo(
    () =>
      (Array.isArray(meta.statuses) ? meta.statuses : []).filter((s) =>
        ["Submitted", "Sent Back", "Verified", "Rejected"].includes(s)
      ),
    [meta.statuses]
  );

  const summary = {
    waiting: records.filter((r) => ["Submitted", "Pending"].includes(r.status)).length,
    verified: records.filter((r) => ["Verified", "Approved"].includes(r.status)).length,
    total: records.length,
  };

  const [q, setQ] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [titleFilter, setTitleFilter] = useState("");
  const [pillarFilter, setPillarFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reviewDialog, setReviewDialog] = useState({ open: false, row: null, action: "" });
  const [remark, setRemark] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "entry" }));
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      setReviewDialog({ open: false, row: null, action: "" });
      setRemark("");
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
      if (r.status === "Draft") return false;
      const d = r.data || {};
      if (q.trim()) {
        const s = q.trim().toLowerCase();
        const hay = `${d.studentName || ""} ${d.admissionNo || ""} ${d.eventName || ""} ${d.title || ""}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      if (classFilter && d.className !== classFilter) return false;
      if (titleFilter && (d.eventName || d.title) !== titleFilter) return false;
      if (pillarFilter && (d.pillar || d.pillarName) !== pillarFilter) return false;
      if (statusFilter) {
        const st = r.status === "Pending" ? "Submitted" : r.status === "Approved" ? "Verified" : r.status;
        if (st !== statusFilter && r.status !== statusFilter) return false;
      }
      return true;
    });
  }, [records, q, classFilter, titleFilter, pillarFilter, statusFilter]);

  const handleReset = () => {
    setQ("");
    setClassFilter("");
    setTitleFilter("");
    setPillarFilter("");
    setStatusFilter("");
  };

  const handleQuickAction = (row, action) => {
    if (action === "approve") {
      dispatch(reviewStudentProfile({ resource: "entry", id: row._id, action: "approve", remark: "" }));
    } else {
      setRemark("");
      setReviewDialog({ open: true, row, action });
    }
  };

  const submitReview = () => {
    if (!reviewDialog.row) return;
    dispatch(
      reviewStudentProfile({
        resource: "entry",
        id: reviewDialog.row._id,
        action: reviewDialog.action,
        remark,
      })
    );
  };

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx(accents.verification), minHeight: "100%" }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, md: 2 },
          borderRadius: "4px",
          border: "1px solid #e2e8f0", borderTop: "3px solid #22c55e",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2.5 }}>
          <CheckCircleIcon sx={{ color: "#0f172a" }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              color: "#1c2541",
              fontSize: { xs: "1.00rem", md: "1.15rem" },
            }}
          >
            Teacher Verification
          </Typography>
        </Box>

        {/* 3 Soft Colourful Stat Cards: WAITING, VERIFIED, TOTAL */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
            gap: 2,
            mb: 2.5,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: "4px",
              bgcolor: "#fff7ed",
              border: "1px solid #ffedd5",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Box sx={{ width: 32, height: 32, borderRadius: "4px", bgcolor: "#ffedd5", color: "#ea580c", display: "flex", alignItems: "center", justifyContent: "center", mb: 1 }}>
                <AccessTimeIcon fontSize="small" />
              </Box>
              <Typography variant="caption" sx={{ fontWeight: 800, color: "#ea580c", letterSpacing: 0.4 }}>
                WAITING
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: "#ea580c" }}>
              {pad2(summary.waiting)}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: "4px",
              bgcolor: "#ecfdf5",
              border: "1px solid #d1fae5",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Box sx={{ width: 32, height: 32, borderRadius: "4px", bgcolor: "#d1fae5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center", mb: 1 }}>
                <CheckCircleOutlineIcon fontSize="small" />
              </Box>
              <Typography variant="caption" sx={{ fontWeight: 800, color: "#059669", letterSpacing: 0.4 }}>
                VERIFIED
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: "#059669" }}>
              {pad2(summary.verified)}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: "4px",
              bgcolor: "#eef4ff",
              border: "1px solid #dbeafe",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Box sx={{ width: 32, height: 32, borderRadius: "4px", bgcolor: "#dbeafe", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", mb: 1 }}>
                <ListAltIcon fontSize="small" />
              </Box>
              <Typography variant="caption" sx={{ fontWeight: 800, color: "#2563eb", letterSpacing: 0.4 }}>
                TOTAL
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: "#2563eb" }}>
              {pad2(summary.total)}
            </Typography>
          </Paper>
        </Box>

        {/* Filter Row */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1.2fr 0.9fr 1fr 1fr 1fr auto" },
            gap: 1.5,
            alignItems: "center",
            mb: 2.5,
          }}
        >
          <TextField
            size="small"
            placeholder="Search student / admission ..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  {q ? <IconButton size="small" aria-label="Clear search" onClick={() => setQ("")} edge="end" sx={{ mr: 0.25 }}><CloseIcon sx={{ fontSize: 15 }} /></IconButton> : null}
                  <SearchIcon fontSize="small" sx={{ color: "#6366f1" }} />
                </InputAdornment>
              ),
            }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
          />

          <FormControl fullWidth size="small">
            <Select displayEmpty value={classFilter} onChange={(e) => setClassFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Class</MenuItem>
              {classes.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <Select displayEmpty value={titleFilter} onChange={(e) => setTitleFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Title</MenuItem>
              {titles.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <Select displayEmpty value={pillarFilter} onChange={(e) => setPillarFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Pillar</MenuItem>
              {pillars.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <Select displayEmpty value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Status</MenuItem>
              {statuses.map((st) => <MenuItem key={st} value={st}>{st}</MenuItem>)}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            onClick={handleReset}
            sx={{ height: 38, borderRadius: "4px", textTransform: "none", fontWeight: 600, borderColor: "#cbd5e1", color: "#475569" }}
          >
            Reset
          </Button>
        </Box>

        {/* Verification Table or Empty State */}
        {filtered.length === 0 ? (
          <Box sx={{ py: 8, textAlign: "center", color: "#94a3b8" }}>
            <InboxIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1 }} />
            <Typography variant="body2" fontWeight={600} color="#64748b">
              {loading?.entry ? "Loading entries..." : "No entries found"}
            </Typography>
          </Box>
        ) : (
          <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 860 }}>
              <TableHead>
                <TableRow sx={{ background: "linear-gradient(90deg, #ea580c, #059669, #2563eb)", "& th": { color: "#ffffff", fontWeight: 700, fontSize: "0.67rem", py: 1.3, borderBottom: "none" } }}>
                  <TableCell>S.No</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Pillar</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((row, idx) => {
                  const d = row.data || {};
                  const st = STATUS_STYLE[row.status] || STATUS_STYLE.Submitted;
                  return (
                    <TableRow key={row._id || idx} hover sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                      <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{d.studentName || "-"}</TableCell>
                      <TableCell>{d.className || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{d.eventName || d.title || "-"}</TableCell>
                      <TableCell>
                        {d.pillar || d.pillarName ? (
                          <Chip label={d.pillar || d.pillarName} size="small" sx={{ fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                        ) : "-"}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(d.date || row.createdAt)}</TableCell>
                      <TableCell>
                        <Chip label={row.status || "Submitted"} size="small" sx={{ fontWeight: 700, bgcolor: st.bg, color: st.color, border: `1px solid ${st.border}` }} />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                          <Button size="small" variant="contained" onClick={() => handleQuickAction(row, "approve")} sx={{ textTransform: "none", fontWeight: 700, bgcolor: "#16a34a" }}>
                            Approve
                          </Button>
                          <Button size="small" variant="outlined" onClick={() => handleQuickAction(row, "send-back")} sx={{ textTransform: "none", fontWeight: 700, borderColor: "#f59e0b", color: "#b45309" }}>
                            Send Back
                          </Button>
                          <Button size="small" variant="outlined" onClick={() => handleQuickAction(row, "reject")} sx={{ textTransform: "none", fontWeight: 700, borderColor: "#ef4444", color: "#dc2626" }}>
                            Reject
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Send Back / Reject Remark Dialog */}
      <Dialog open={reviewDialog.open} onClose={() => setReviewDialog({ open: false, row: null, action: "" })} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {reviewDialog.action === "send-back" ? "Send Back Entry" : "Reject Entry"}
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            multiline
            rows={3}
            fullWidth
            label="Review Remark"
            placeholder="Enter reason or feedback..."
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog({ open: false, row: null, action: "" })} color="inherit">
            Cancel
          </Button>
          <Button variant="contained" onClick={submitReview} sx={{ bgcolor: reviewDialog.action === "send-back" ? "#f59e0b" : "#dc2626", fontWeight: 700 }}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((prev) => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function Verification() {
  return (
    <ProfileThemeProvider>
      <VerificationInner />
    </ProfileThemeProvider>
  );
}
