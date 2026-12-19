import React, { useCallback, useEffect, useState } from "react";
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
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchComplaintBooks,
  updateComplaintBookStatus,
  deleteComplaintBook,
  clearMessages,
  selectComplaintBookState,
} from "../../../state/activityComplaintBookSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
const PRIORITY_STYLE = {
  Low: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  Medium: { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd" },
  High: { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" },
  Critical: { bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5" },
};

const ACTION_STYLE = {
  "Not Set": { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
  Pending: { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
  Seen: { bg: "#e0f2fe", color: "#0369a1", border: "#7dd3fc" },
  Initiated: { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" },
  Progressed: { bg: "#ede9fe", color: "#6d28d9", border: "#c4b5fd" },
  "In Progress": { bg: "#ede9fe", color: "#6d28d9", border: "#c4b5fd" },
  Resolved: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
};

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

function ComplaintBooks() {
  const dispatch = useDispatch();
  const { complaintBooks = [], stats, pagination, loading, submitLoading, error, successMsg } =
    useSelector(selectComplaintBookState);

  const priorities = Array.isArray(stats?.priorities) ? stats.priorities : [];
  const actionStatuses = Array.isArray(stats?.actionStatuses) ? stats.actionStatuses : [];

  const [showInactive, setShowInactive] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searchName, setSearchName] = useState("");
  const [actionStatusFilter, setActionStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  // Take Action modal
  const [actionModal, setActionModal] = useState({ open: false, row: null });
  const [modalActionStatus, setModalActionStatus] = useState("");
  const [modalPriority, setModalPriority] = useState("");
  const [modalNote, setModalNote] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(
    (overridePage) => {
      dispatch(
        fetchComplaintBooks({
          status: showInactive ? "Inactive" : "Active",
          from,
          to,
          search: searchName,
          actionStatus: actionStatusFilter,
          priority: priorityFilter,
          page: overridePage ?? page,
          limit,
        })
      );
    },
    [dispatch, showInactive, from, to, searchName, actionStatusFilter, priorityFilter, page, limit]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (successMsg) {
      setToast({ open: true, severity: "success", text: successMsg });
      setActionModal({ open: false, row: null });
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

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setPage(1);
    load(1);
  };

  const handleToggleRowStatus = (row) => {
    const isCurrentlyActive = row.status === "Active" || row.status === "Open";
    dispatch(
      updateComplaintBookStatus({
        id: row._id,
        action: "status",
        data: { status: isCurrentlyActive ? "Inactive" : "Active" },
      })
    );
  };

  const openTakeAction = (row) => {
    setActionModal({ open: true, row });
    setModalActionStatus(row.actionStatus && row.actionStatus !== "Not Set" ? row.actionStatus : "");
    setModalPriority(row.priority || "");
    setModalNote(row.note || "");
  };

  const handleSaveAction = (e) => {
    e.preventDefault();
    if (!actionModal.row) return;
    dispatch(
      updateComplaintBookStatus({
        id: actionModal.row._id,
        action: "status",
        data: {
          ...(modalActionStatus ? { actionStatus: modalActionStatus } : {}),
          ...(modalPriority ? { priority: modalPriority } : {}),
          note: modalNote,
        },
      })
    );
  };

  const handleRemove = (row) => {
    dispatch(deleteComplaintBook(row._id));
  };

  const totalPages = Math.max(1, pagination?.pages || 1);
  const currentPage = pagination?.page || page;

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fdf2f8 100%)",
      }}
    >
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
            COMPLAINT BOOK
          </Typography>

          <Button
            variant="contained"
            onClick={() => {
              setShowInactive((prev) => !prev);
              setPage(1);
            }}
            sx={{
              borderRadius: "4px",
              px: 2.5,
              textTransform: "uppercase",
              fontWeight: 700,
              background: showInactive
                ? "linear-gradient(135deg, #10b981, #059669)"
                : "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
              boxShadow: "0 4px 12px rgba(234, 88, 12, 0.25)",
            }}
          >
            {showInactive ? "ACTIVE" : "INACTIVE"}
          </Button>
        </Box>

        {/* Filter Row */}
        <Box
          component="form"
          onSubmit={handleSearch}
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1.5,
            alignItems: "center",
            mb: 2.25,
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

          <TextField
            size="small"
            placeholder="Name"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            sx={{
              minWidth: { xs: "100%", sm: 170 },
              "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" },
            }}
          />

          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 170 } }}>
            <Select
              displayEmpty
              value={actionStatusFilter}
              onChange={(e) => setActionStatusFilter(e.target.value)}
              sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
              renderValue={(selected) =>
                selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Action Status</Typography>
              }
            >
              <MenuItem value="">All Action Statuses</MenuItem>
              {actionStatuses.map((st) => (
                <MenuItem key={st} value={st}>
                  {st}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 150 } }}>
            <Select
              displayEmpty
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
              renderValue={(selected) =>
                selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Priority</Typography>
              }
            >
              <MenuItem value="">All Priorities</MenuItem>
              {priorities.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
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
              px: 2.5,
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

        {/* Table */}
        <TableContainer
          sx={{
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            overflowX: "auto",
          }}
        >
          <Table size="small" sx={{ minWidth: 1120 }}>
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
                <TableCell>S.no</TableCell>
                <TableCell>User</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Grade</TableCell>
                <TableCell>Section</TableCell>
                <TableCell>Complain Type</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Complain</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Action Status</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {complaintBooks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={13} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                    <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                    <Typography variant="body2" fontWeight={600} color="#94a3b8">
                      {loading ? "Loading complaints..." : "No Data"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                complaintBooks.map((row, idx) => {
                  const pStyle = PRIORITY_STYLE[row.priority] || PRIORITY_STYLE.Medium;
                  const aStatus = row.actionStatus || "Not Set";
                  const aStyle = ACTION_STYLE[aStatus] || ACTION_STYLE["Not Set"];
                  const isActive = row.status === "Active" || row.status === "Open";

                  return (
                    <TableRow
                      key={row._id || idx}
                      hover
                      sx={{
                        bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                        "&:hover": { bgcolor: "#eef2ff" },
                      }}
                    >
                      <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>
                        {(currentPage - 1) * limit + idx + 1}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#4f46e5", whiteSpace: "nowrap" }}>
                        {row.userLabel || row.name || "-"}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap" }}>
                        {row.name || "-"}
                      </TableCell>
                      <TableCell>
                        {row.grade ? (
                          <Chip
                            label={row.grade}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              fontSize: "0.7rem",
                              bgcolor: "#eef2ff",
                              color: "#4338ca",
                              border: "1px solid #c7d2fe",
                              borderRadius: "2px",
                            }}
                          />
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{row.section || "-"}</TableCell>
                      <TableCell>{row.complaintType || "-"}</TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{row.phone || "-"}</TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(row.date)}</TableCell>
                      <TableCell sx={{ maxWidth: 240, color: "#334155" }}>{row.message || "-"}</TableCell>
                      <TableCell>
                        <Chip
                          label={String(row.priority || "Medium").toUpperCase()}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.7rem",
                            bgcolor: pStyle.bg,
                            color: pStyle.color,
                            border: `1px solid ${pStyle.border}`,
                            borderRadius: "2px",
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={String(aStatus).toUpperCase()}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.7rem",
                            bgcolor: aStyle.bg,
                            color: aStyle.color,
                            border: `1px solid ${aStyle.border}`,
                            borderRadius: "2px",
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Switch
                          size="small"
                          checked={isActive}
                          onChange={() => handleToggleRowStatus(row)}
                          color="warning"
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => openTakeAction(row)}
                            sx={{
                              textTransform: "none",
                              fontWeight: 700,
                              fontSize: "0.74rem",
                              borderRadius: "3px",
                              whiteSpace: "nowrap",
                              borderColor: "#93c5fd",
                              color: "#ea580c",
                              bgcolor: "#fff7ed",
                            }}
                          >
                            Take Action
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleRemove(row)}
                            sx={{
                              textTransform: "none",
                              fontWeight: 700,
                              fontSize: "0.74rem",
                              borderRadius: "3px",
                              whiteSpace: "nowrap",
                              borderColor: "#fca5a5",
                              color: "#e11d48",
                              bgcolor: "#fff1f2",
                            }}
                          >
                            ✕ Remove
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dynamic Pagination */}
        <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 0.75 }}>
          <IconButton
            size="small"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            sx={{ border: "1px solid #e2e8f0", borderRadius: "3px" }}
          >
            <ChevronLeftIcon fontSize="small" />
          </IconButton>
          <Box
            sx={{
              minWidth: 30,
              height: 30,
              px: 1,
              borderRadius: "3px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: "0.82rem",
              color: "#ffffff",
              background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
            }}
          >
            {currentPage}
          </Box>
          <IconButton
            size="small"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            sx={{ border: "1px solid #e2e8f0", borderRadius: "3px" }}
          >
            <ChevronRightIcon fontSize="small" />
          </IconButton>
        </Box>
      </Paper>

      {/* Take Action Modal */}
      <Dialog open={actionModal.open} onClose={() => setActionModal({ open: false, row: null })} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={handleSaveAction}>
          <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 800 }}>
            <span>Take Action — {actionModal.row?.name}</span>
            <IconButton size="small" onClick={() => setActionModal({ open: false, row: null })}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Action Status
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={modalActionStatus}
                  onChange={(e) => setModalActionStatus(e.target.value)}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  <MenuItem value="" disabled>
                    Select Action Status
                  </MenuItem>
                  {actionStatuses.map((st) => (
                    <MenuItem key={st} value={st}>
                      {st}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Priority
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={modalPriority}
                  onChange={(e) => setModalPriority(e.target.value)}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  <MenuItem value="" disabled>
                    Select Priority
                  </MenuItem>
                  {priorities.map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Action Note / Remarks
              </Typography>
              <TextField
                multiline
                rows={3}
                fullWidth
                value={modalNote}
                onChange={(e) => setModalNote(e.target.value)}
                placeholder="Write action taken..."
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setActionModal({ open: false, row: null })} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitLoading}
              sx={{
                fontWeight: 700,
                background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
              }}
            >
              {submitLoading ? "Saving..." : "Save Action"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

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
export default function ComplaintBooksPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <ComplaintBooks {...props} />
    </ThemeProvider>
  );
}
