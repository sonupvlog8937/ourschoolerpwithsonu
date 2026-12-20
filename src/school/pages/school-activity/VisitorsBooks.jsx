import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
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
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import GroupsIcon from "@mui/icons-material/Groups";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchVisitorsBook,
  createVisitorEntry,
  updateVisitorEntry,
  visitorCheckout,
  deleteVisitorEntry,
  clearMessages,
  selectVisitorsBookState,
} from "../../../state/activityVisitorsBookSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
const PERIOD_OPTIONS = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "thisWeek", label: "This Week" },
  { key: "thisMonth", label: "This Month" },
];

const TYPE_STYLE = {
  Parent: { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd" },
  Vendor: { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" },
  Guest: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  "Interview Candidate": { bg: "#ede9fe", color: "#6d28d9", border: "#c4b5fd" },
  Interview: { bg: "#ede9fe", color: "#6d28d9", border: "#c4b5fd" },
  Other: { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
};

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const fmtTime = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const toTimeInput = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "";
  return `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
};

const combineTodayTime = (timeStr) => {
  if (!timeStr) return undefined;
  const [hh, mm] = String(timeStr).split(":").map(Number);
  const dt = new Date();
  dt.setHours(hh || 0, mm || 0, 0, 0);
  return dt.toISOString();
};

function VisitorsBooks() {
  const dispatch = useDispatch();
  const { visitors = [], stats, loading, submitLoading, error, successMsg } =
    useSelector(selectVisitorsBookState);

  const visitorTypes = Array.isArray(stats?.visitorTypes) ? stats.visitorTypes : [];
  const purposes = Array.isArray(stats?.purposes) ? stats.purposes : [];

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);

  // List filters
  const [period, setPeriod] = useState("today");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [visitorTypeFilter, setVisitorTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);

  // Form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [visitorType, setVisitorType] = useState("");
  const [purpose, setPurpose] = useState("");
  const [numberOfPersons, setNumberOfPersons] = useState("1");
  const [inTime, setInTime] = useState("");
  const [outTime, setOutTime] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(() => {
    dispatch(
      fetchVisitorsBook({
        period: from || to ? "all" : period,
        from,
        to,
        visitorType: visitorTypeFilter,
        search,
        limit: 1000,
      })
    );
  }, [dispatch, period, from, to, visitorTypeFilter, search]);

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
    setName("");
    setPhone("");
    setVisitorType(visitorTypes[0] || "");
    setPurpose("");
    setNumberOfPersons("1");
    setInTime(toTimeInput(new Date()));
    setOutTime("");
    setMode("form");
  };

  const openEditForm = (row) => {
    setEditing(row);
    setName(row.name || "");
    setPhone(row.phone || "");
    setVisitorType(row.visitorType || visitorTypes[0] || "");
    setPurpose(row.purpose || "");
    setNumberOfPersons(String(row.numberOfPersons ?? 1));
    setInTime(toTimeInput(row.inTime));
    setOutTime(toTimeInput(row.outTime));
    setMode("form");
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !visitorType || !numberOfPersons || !inTime) {
      setToast({
        open: true,
        severity: "warning",
        text: "Please fill Name, Phone Number, Visitor Type, No. Of Persons, and In Time",
      });
      return;
    }
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      visitorType,
      purpose,
      numberOfPersons: Math.max(1, Number(numberOfPersons) || 1),
      inTime: combineTodayTime(inTime),
      ...(outTime ? { outTime: combineTodayTime(outTime), status: "Out" } : { status: "In" }),
    };

    const res = editing
      ? await dispatch(updateVisitorEntry({ id: editing._id, data: payload }))
      : await dispatch(createVisitorEntry(payload));

    if (!res.error) {
      setMode("list");
      setEditing(null);
    }
  };

  const handleCheckout = (row) => {
    dispatch(
      visitorCheckout({
        id: row._id,
        action: "checkout",
        data: { outTime: new Date().toISOString() },
      })
    );
  };

  const handleDelete = (row) => {
    dispatch(deleteVisitorEntry(row._id));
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
          onSubmit={handleSubmitForm}
          sx={{
            p: { xs: 2, md: 3.5 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 2.5 }}>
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
              {editing ? "EDIT VISITORS BOOKS" : "ADD VISITORS BOOKS"}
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

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2.25,
              mb: 3,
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Phone Number
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Visitor Type
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={visitorType}
                  onChange={(e) => setVisitorType(e.target.value)}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                  renderValue={(selected) =>
                    selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Select Visitor Type</Typography>
                  }
                >
                  <MenuItem value="" disabled>
                    Select Visitor Type
                  </MenuItem>
                  {visitorTypes.map((vt) => (
                    <MenuItem key={vt} value={vt}>
                      {vt}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Purpose
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                  renderValue={(selected) =>
                    selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Select Purpose</Typography>
                  }
                >
                  <MenuItem value="">Select Purpose</MenuItem>
                  {purposes.map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                No. Of Persons
              </Typography>
              <TextField
                type="number"
                size="small"
                fullWidth
                inputProps={{ min: 1 }}
                value={numberOfPersons}
                onChange={(e) => setNumberOfPersons(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                In Time
              </Typography>
              <TextField
                type="time"
                size="small"
                fullWidth
                value={inTime}
                onChange={(e) => setInTime(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Out Time
              </Typography>
              <TextField
                type="time"
                size="small"
                fullWidth
                value={outTime}
                onChange={(e) => setOutTime(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 2.5, borderColor: "#f1f5f9" }} />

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
        </Paper>
      ) : (
        <Paper
          elevation={0}
          sx={{
            borderRadius: "4px",
            overflow: "hidden",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          {/* Gradient Banner Header */}
          <Box
            sx={{
              px: { xs: 2, md: 3 },
              py: 1.75,
              background: "linear-gradient(90deg, #f97316 0%, #ea580c 55%, #db2777 100%)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, color: "#ffffff" }}>
              <GroupsIcon />
              <Typography variant="subtitle1" sx={{ fontWeight: 800, letterSpacing: 0.3 }}>
                Visitors Book
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openAddForm}
              sx={{
                borderRadius: "4px",
                px: 2,
                textTransform: "none",
                fontWeight: 700,
                "&&": {
                  bgcolor: "#ea580c",
                  backgroundImage: "none",
                  color: "#ffffff",
                },
                boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                "& .MuiButton-startIcon": { color: "#ffffff !important" },
                "&:hover": { bgcolor: "#ea580c !important", backgroundImage: "none", color: "#ffffff !important" },
                "&:hover .MuiButton-startIcon": { color: "#ffffff !important" },
              }}
            >
              Add Visitor
            </Button>
          </Box>

          <Box sx={{ p: { xs: 2, md: 3 } }}>
            {/* Filter Pills & Date Range */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 1,
                mb: 2.25,
              }}
            >
              {PERIOD_OPTIONS.map((p) => {
                const active = !from && !to && period === p.key;
                return (
                  <Chip
                    key={p.key}
                    label={p.label}
                    clickable
                    onClick={() => {
                      setFrom("");
                      setTo("");
                      setPeriod(p.key);
                    }}
                    sx={{
                      fontWeight: 700,
                      borderRadius: "4px",
                      bgcolor: active ? "#ea580c" : "#f8fafc",
                      color: active ? "#ffffff" : "#475569",
                      border: `1px solid ${active ? "#ea580c" : "#cbd5e1"}`,
                    }}
                  />
                );
              })}

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 1,
                  px: 1.25,
                  py: 0.35,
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
                  sx={{ width: 125 }}
                />
                <Typography sx={{ color: "#94a3b8", fontWeight: 700 }}>~</Typography>
                <TextField
                  type="date"
                  size="small"
                  variant="standard"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  InputProps={{ disableUnderline: true }}
                  sx={{ width: 125 }}
                />
              </Box>

              <Divider orientation="vertical" flexItem sx={{ mx: 0.5, display: { xs: "none", md: "block" } }} />

              <Chip
                label="All"
                clickable
                onClick={() => setVisitorTypeFilter("all")}
                sx={{
                  fontWeight: 700,
                  borderRadius: "4px",
                  bgcolor: visitorTypeFilter === "all" ? "#ea580c" : "#f8fafc",
                  color: visitorTypeFilter === "all" ? "#ffffff" : "#475569",
                  border: `1px solid ${visitorTypeFilter === "all" ? "#ea580c" : "#cbd5e1"}`,
                }}
              />
              {visitorTypes.map((vt) => {
                const active = visitorTypeFilter === vt;
                const display = vt === "Interview Candidate" ? "Interview" : vt;
                return (
                  <Chip
                    key={vt}
                    label={display}
                    clickable
                    onClick={() => setVisitorTypeFilter(vt)}
                    sx={{
                      fontWeight: 700,
                      borderRadius: "4px",
                      bgcolor: active ? "#ec4899" : "#f8fafc",
                      color: active ? "#ffffff" : "#475569",
                      border: `1px solid ${active ? "#ec4899" : "#cbd5e1"}`,
                    }}
                  />
                );
              })}
            </Box>

            {/* Table */}
            <TableContainer
              sx={{
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                overflowX: "auto",
              }}
            >
              <Table size="small" sx={{ minWidth: 820 }}>
                <TableHead>
                  <TableRow
                    sx={{
                      background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)",
                      "& th": {
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "0.82rem",
                        py: 1.35,
                        borderBottom: "none",
                        whiteSpace: "nowrap",
                      },
                    }}
                  >
                    <TableCell>#</TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75 }}>
                        <span>Visitor</span>
                        <IconButton
                          size="small"
                          onClick={(e) => setSearchAnchor(e.currentTarget)}
                          sx={{ color: search ? "#fde047" : "#ffffff", p: 0.25 }}
                        >
                          <SearchIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Purpose</TableCell>
                    <TableCell>Persons</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>In / Out</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visitors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                        <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                        <Typography variant="body2" fontWeight={600} color="#94a3b8">
                          {loading ? "Loading visitors..." : "No Data"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    visitors.map((row, idx) => {
                      const tStyle = TYPE_STYLE[row.visitorType] || TYPE_STYLE.Other;
                      return (
                        <TableRow
                          key={row._id || idx}
                          hover
                          sx={{
                            bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                            "&:hover": { bgcolor: "#eef2ff" },
                          }}
                        >
                          <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a" }}>
                              {row.name}
                            </Typography>
                            {row.phone && (
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>
                                {row.phone}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={row.visitorType}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                bgcolor: tStyle.bg,
                                color: tStyle.color,
                                border: `1px solid ${tStyle.border}`,
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ color: "#334155", fontWeight: 600 }}>{row.purpose || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: "#4f46e5" }}>{row.numberOfPersons ?? 1}</TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(row.date)}</TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Typography variant="caption" sx={{ display: "block", color: "#15803d", fontWeight: 700 }}>
                              In: {fmtTime(row.inTime)}
                            </Typography>
                            <Typography variant="caption" sx={{ display: "block", color: row.outTime ? "#b91c1c" : "#94a3b8", fontWeight: 600 }}>
                              Out: {row.outTime ? fmtTime(row.outTime) : "-"}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                              {!row.outTime && (
                                <Tooltip title="Mark Out">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleCheckout(row)}
                                    sx={{ color: "#059669", bgcolor: "#fff7ed" }}
                                  >
                                    <LogoutIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  onClick={() => openEditForm(row)}
                                  sx={{ color: "#4f46e5", bgcolor: "#eef2ff" }}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  onClick={() => handleDelete(row)}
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
          </Box>
        </Paper>
      )}

      {/* Visitor Search Popover */}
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
            placeholder="Search visitor or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
export default function VisitorsBooksPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <VisitorsBooks {...props} />
    </ThemeProvider>
  );
}
