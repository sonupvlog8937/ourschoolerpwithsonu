import React, { useCallback, useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert, Avatar, Box, Button, CircularProgress, InputAdornment, LinearProgress,
  MenuItem, Paper, Snackbar, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TablePagination, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import {
  fetchClassDropdown, fetchStudentLeaveRecords, updateStudentLeaveStatus,
} from "../../../state/studentInfoSlice";
import { AuthContext } from "../../../context/AuthContext";

const R = "4px";
const EMPTY = { classId: "", fromDate: "", toDate: "", search: "" };

const STATUS = {
  All: { color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe" },
  Pending: { color: "#b45309", bg: "#fffbeb", border: "#fde68a" },
  Approved: { color: "#047857", bg: "#ecfdf5", border: "#a7f3d0" },
  Rejected: { color: "#be123c", bg: "#fff1f2", border: "#fecdd3" },
};
const AVATAR_COLORS = ["#4f46e5", "#db2777", "#0d9488", "#ea580c", "#7c3aed", "#0284c7"];

const fieldSx = {
  "& .MuiOutlinedInput-root": { borderRadius: R, bgcolor: "#fff", fontSize: "0.78rem" },
  "& .MuiInputLabel-root": { fontSize: "0.78rem" },
};
const btnSx = { borderRadius: R, textTransform: "none", fontSize: "0.73rem", fontWeight: 700, boxShadow: "none" };
const cellSx = { fontSize: "0.74rem", color: "#334155", py: 1 };
const subSx = { fontSize: "0.65rem", color: "#64748b" };

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

const statusOf = (record) => (STATUS[record.status] ? record.status : "Pending");
const colorFor = (name) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

export default function StudentLeaveRecords() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { classes = [], extra = {}, loading, saving } = useSelector((state) => state.studentInfo || {});
  const recordsData = extra.studentLeaveRecords || {};
  const records = Array.isArray(recordsData.records) ? recordsData.records : [];
  const total = recordsData.pagination?.total ?? records.length;
  const role = String(user?.role || "").toUpperCase();
  const canManage = ["SCHOOL", "VICEADMIN", "VICE_ADMIN"].includes(role);

  const [filters, setFilters] = useState(EMPTY);
  const [activeFilters, setActiveFilters] = useState({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [view, setView] = useState("All");
  const [busy, setBusy] = useState(null); // { id, status }
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const showError = useCallback((error, fallback) => {
    setToast({ open: true, severity: "error", text: error || fallback });
  }, []);

  const requestRecords = useCallback(async (query, nextPage, nextPageSize) => {
    setView("All");
    try {
      await dispatch(fetchStudentLeaveRecords({ ...query, page: nextPage, limit: nextPageSize })).unwrap();
    } catch (error) {
      showError(error, "Unable to load student leave records");
    }
  }, [dispatch, showError]);

  useEffect(() => {
    dispatch(fetchClassDropdown()).unwrap().catch((error) => showError(error, "Unable to load classes"));
    requestRecords({}, 1, 20);
  }, [dispatch, requestRecords, showError]);

  const handleFilterChange = (key) => (event) => {
    setFilters((current) => ({ ...current, [key]: event.target.value }));
  };

  const applyFilters = (values) => {
    const next = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
    setActiveFilters(next);
    setPage(1);
    requestRecords(next, 1, pageSize);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    applyFilters(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY);
    applyFilters(EMPTY);
  };

  const handleStatusChange = async (record, status) => {
    setBusy({ id: record._id, status });
    try {
      const result = await dispatch(updateStudentLeaveStatus({ id: record._id, status })).unwrap();
      setToast({ open: true, severity: "success", text: result?.message || `Leave ${status.toLowerCase()} successfully` });
    } catch (error) {
      showError(error, "Unable to update leave status");
    } finally {
      setBusy(null);
    }
  };

  const countFor = (key) => (key === "All" ? records.length : records.filter((r) => statusOf(r) === key).length);
  const visible = view === "All" ? records : records.filter((r) => statusOf(r) === view);
  const columns = canManage ? 7 : 6;
  const hasFilters = Object.values(filters).some(Boolean) || Object.keys(activeFilters).length > 0;

  const actionButton = (record, status, label, Icon, color) => (
    <Button
      size="small"
      variant="outlined"
      disabled={saving || Boolean(busy)}
      startIcon={busy?.id === record._id && busy.status === status
        ? <CircularProgress size={11} color="inherit" />
        : <Icon sx={{ fontSize: "14px !important" }} />}
      onClick={() => handleStatusChange(record, status)}
      sx={{ ...btnSx, fontSize: "0.68rem", color, borderColor: color, "&:hover": { bgcolor: color, borderColor: color, color: "#fff" } }}
    >
      {label}
    </Button>
  );

  return (
    <Box sx={{ p: { xs: 1, md: 2 }, minHeight: "100%", bgcolor: "#f5f7ff" }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
        sx={{ p: 1.75, mb: 1.25, borderRadius: R, color: "#fff", background: "linear-gradient(110deg,#4f46e5,#7c3aed 50%,#db2777)" }}
      >
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: "0.95rem" }}>Student leave records</Typography>
          <Typography sx={{ fontSize: "0.72rem", opacity: 0.9 }}>
            View and manage student leave applications. Total: {total}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/school/leave/apply")}
          sx={{ ...btnSx, bgcolor: "#fff", color: "#4f46e5", "&:hover": { bgcolor: "#fef3c7" } }}
        >
          Apply leave
        </Button>
      </Stack>

      {/* Quick status filter (current page) */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2,1fr)", sm: "repeat(4,1fr)" }, gap: 1, mb: 1.25 }}>
        {Object.entries(STATUS).map(([key, s]) => (
          <Box
            key={key}
            component="button"
            type="button"
            aria-pressed={view === key}
            onClick={() => setView(key)}
            sx={{
              textAlign: "left", cursor: "pointer", font: "inherit", p: 1.25, borderRadius: R,
              bgcolor: view === key ? s.color : s.bg, color: view === key ? "#fff" : s.color,
              border: `1px solid ${view === key ? s.color : s.border}`,
              borderLeft: `4px solid ${s.color}`, transition: "background-color .2s, color .2s",
              "&:focus-visible": { outline: `2px solid ${s.color}`, outlineOffset: 2 },
            }}
          >
            <Box sx={{ fontSize: "1.1rem", fontWeight: 800 }}>{countFor(key)}</Box>
            <Box sx={{ fontSize: "0.68rem", fontWeight: 600 }}>{key} on this page</Box>
          </Box>
        ))}
      </Box>

      <Paper elevation={0} sx={{ p: { xs: 1, md: 1.5 }, border: "1px solid #e0e7ff", borderRadius: R }}>
        {/* Filters */}
        <Box
          component="form"
          onSubmit={handleSearch}
          sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "1.5fr 1fr 1fr 1fr auto" }, gap: 1, mb: 1.25 }}
        >
          <TextField
            size="small"
            placeholder="Search student or reason"
            value={filters.search}
            onChange={handleFilterChange("search")}
            sx={fieldSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#7c3aed", fontSize: 17 }} />
                </InputAdornment>
              ),
            }}
          />
          <TextField select size="small" label="Class" value={filters.classId} onChange={handleFilterChange("classId")} sx={fieldSx}>
            <MenuItem value="" sx={{ fontSize: "0.76rem" }}>All classes</MenuItem>
            {classes.map((c) => (
              <MenuItem key={c.id} value={c.id} sx={{ fontSize: "0.76rem" }}>{c.name}</MenuItem>
            ))}
          </TextField>
          <TextField size="small" type="date" label="Leave from" value={filters.fromDate}
            onChange={handleFilterChange("fromDate")} InputLabelProps={{ shrink: true }} sx={fieldSx} />
          <TextField size="small" type="date" label="Leave to" value={filters.toDate}
            onChange={handleFilterChange("toDate")} InputLabelProps={{ shrink: true }}
            inputProps={{ min: filters.fromDate || undefined }} sx={fieldSx} />
          <Stack direction="row" spacing={0.75}>
            <Button type="submit" variant="contained" disabled={loading}
              sx={{ ...btnSx, bgcolor: "#4f46e5", "&:hover": { bgcolor: "#4338ca" } }}>
              Search
            </Button>
            <Button variant="outlined" onClick={handleReset} disabled={!hasFilters} sx={{ ...btnSx, color: "#db2777", borderColor: "#f9a8d4" }}>
              Reset
            </Button>
          </Stack>
        </Box>

        {/* Table */}
        <Box sx={{ height: 3 }}>{loading && <LinearProgress color="secondary" sx={{ height: 3 }} />}</Box>
        <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: R, maxHeight: 520 }}>
          <Table stickyHeader size="small" sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ "& th": { bgcolor: "#eef2ff", color: "#3730a3", fontWeight: 700, fontSize: "0.72rem", whiteSpace: "nowrap" } }}>
                <TableCell>Student</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Leave period</TableCell>
                <TableCell>Applied on</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
                {canManage && <TableCell align="right">Action</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((record) => {
                const name = record.studentName || "Student";
                const status = statusOf(record);
                const s = STATUS[status];
                return (
                  <TableRow key={record._id} hover sx={{ "& td:first-of-type": { borderLeft: `3px solid ${s.color}` } }}>
                    <TableCell sx={cellSx}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar variant="rounded" sx={{ width: 28, height: 28, borderRadius: R, fontSize: "0.72rem", bgcolor: colorFor(name) }}>
                          {name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Box sx={{ fontWeight: 700 }}>{name}</Box>
                          {record.username && <Box sx={subSx}>{record.username}</Box>}
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell sx={cellSx}>{record.className || "-"}</TableCell>
                    <TableCell sx={{ ...cellSx, whiteSpace: "nowrap" }}>
                      {formatDate(record.from_date)} – {formatDate(record.to_date)}
                      <Box sx={{ ...subSx, color: "#7c3aed", fontWeight: 700 }}>
                        {record.days || 1} {Number(record.days || 1) === 1 ? "day" : "days"}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ ...cellSx, whiteSpace: "nowrap" }}>{formatDate(record.appliedOn)}</TableCell>
                    <TableCell sx={{ ...cellSx, maxWidth: 220 }}>
                      <Tooltip title={record.reason || ""} placement="top">
                        <Typography noWrap sx={{ fontSize: "0.74rem" }}>{record.reason || "-"}</Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={cellSx}>
                      <Box component="span" sx={{ px: 1, py: 0.35, borderRadius: R, fontSize: "0.66rem", fontWeight: 700, color: s.color, bgcolor: s.bg, border: `1px solid ${s.border}` }}>
                        {status}
                      </Box>
                    </TableCell>
                    {canManage && (
                      <TableCell align="right" sx={{ ...cellSx, whiteSpace: "nowrap" }}>
                        {record.status === "Pending" ? (
                          <Stack direction="row" spacing={0.6} justifyContent="flex-end">
                            {actionButton(record, "Approved", "Approve", CheckIcon, "#047857")}
                            {actionButton(record, "Rejected", "Reject", CloseIcon, "#be123c")}
                          </Stack>
                        ) : "—"}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
              {!loading && visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns} align="center" sx={{ py: 5, fontSize: "0.76rem", color: "#64748b" }}>
                    {view === "All"
                      ? "No leave applications found. Try changing the filters."
                      : `No ${view.toLowerCase()} applications on this page.`}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={total}
          page={page - 1}
          rowsPerPage={pageSize}
          rowsPerPageOptions={[10, 20, 50]}
          onPageChange={(_, zeroBased) => {
            setPage(zeroBased + 1);
            requestRecords(activeFilters, zeroBased + 1, pageSize);
          }}
          onRowsPerPageChange={(event) => {
            const size = Number(event.target.value);
            setPageSize(size);
            setPage(1);
            requestRecords(activeFilters, 1, size);
          }}
          sx={{ "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows, & .MuiTablePagination-select": { fontSize: "0.72rem" } }}
        />
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ borderRadius: R, fontSize: "0.76rem" }}
          onClose={() => setToast((t) => ({ ...t, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}