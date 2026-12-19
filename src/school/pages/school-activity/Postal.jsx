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
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchPostalRecords,
  createPostalRecord,
  updatePostalRecord,
  deletePostalRecord,
  clearMessages,
  selectPostalState,
} from "../../../state/activityPostalSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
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

function Postal() {
  const dispatch = useDispatch();
  const { postalRecords = [], stats, loading, submitLoading, error, successMsg } =
    useSelector(selectPostalState);

  const postalTypes = Array.isArray(stats?.postalTypes) ? stats.postalTypes : [];

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);

  // List filters
  const [showInactive, setShowInactive] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [colFromTitle, setColFromTitle] = useState("");
  const [colToTitle, setColToTitle] = useState("");
  const [colRefNo, setColRefNo] = useState("");
  const [colSearchAnchor, setColSearchAnchor] = useState({ el: null, field: "" });

  // Form fields
  const [fromTitle, setFromTitle] = useState("");
  const [toTitle, setToTitle] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [type, setType] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(() => {
    dispatch(
      fetchPostalRecords({
        status: showInactive ? "Inactive" : "Active",
        from,
        to,
        type: typeFilter || "all",
        fromTitle: colFromTitle || "all",
        toTitle: colToTitle || "all",
        referenceNo: colRefNo,
        limit: 1000,
      })
    );
  }, [dispatch, showInactive, from, to, typeFilter, colFromTitle, colToTitle, colRefNo]);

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
    setFromTitle("");
    setToTitle("");
    setReferenceNo("");
    setDate(new Date().toISOString().slice(0, 10));
    setNote("");
    setType("");
    setMode("form");
  };

  const openEditForm = (row) => {
    setEditing(row);
    setFromTitle(row.fromTitle || "");
    setToTitle(row.toTitle || "");
    setReferenceNo(row.referenceNo || "");
    setDate(toDateInput(row.date) || new Date().toISOString().slice(0, 10));
    setNote(row.note || "");
    setType(row.type || "");
    setMode("form");
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!fromTitle.trim() || !toTitle.trim() || !referenceNo.trim() || !date || !type) {
      setToast({ open: true, severity: "warning", text: "Please fill From Title, To Title, Reference Number, Date, and Postal Type" });
      return;
    }
    const payload = {
      fromTitle: fromTitle.trim(),
      toTitle: toTitle.trim(),
      referenceNo: referenceNo.trim(),
      date,
      note: note.trim(),
      type,
      status: editing ? editing.status || "Active" : "Active",
    };
    const res = editing
      ? await dispatch(updatePostalRecord({ id: editing._id, data: payload }))
      : await dispatch(createPostalRecord(payload));

    if (!res.error) {
      setMode("list");
      setEditing(null);
    }
  };

  const handleToggleStatus = (row) => {
    const next = row.status === "Active" ? "Inactive" : "Active";
    dispatch(updatePostalRecord({ id: row._id, data: { status: next } }));
  };

  const handleDelete = (row) => {
    dispatch(deletePostalRecord(row._id));
  };

  const getColVal = (field) => {
    if (field === "fromTitle") return colFromTitle;
    if (field === "toTitle") return colToTitle;
    if (field === "referenceNo") return colRefNo;
    return "";
  };

  const setColVal = (field, val) => {
    if (field === "fromTitle") setColFromTitle(val);
    if (field === "toTitle") setColToTitle(val);
    if (field === "referenceNo") setColRefNo(val);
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
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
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
              {editing ? "EDIT POSTAL RECEIVED SENT" : "ADD POSTAL RECEIVED SENT"}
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

          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a", mb: 2.25 }}>
            Main Parameters
          </Typography>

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
                From Title
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="From Title"
                value={fromTitle}
                onChange={(e) => setFromTitle(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                To Title
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="To Title"
                value={toTitle}
                onChange={(e) => setToTitle(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Reference Number
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="Ref No"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Date
              </Typography>
              <TextField
                type="date"
                size="small"
                fullWidth
                value={date}
                onChange={(e) => setDate(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Note
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="Note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Postal Type
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                  renderValue={(selected) =>
                    selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Select Postal Type</Typography>
                  }
                >
                  <MenuItem value="" disabled>
                    Select Postal Type
                  </MenuItem>
                  {postalTypes.map((pt) => (
                    <MenuItem key={pt} value={pt}>
                      {pt}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
              POSTAL INVENTORY
            </Typography>

            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              <Button
                variant="contained"
                onClick={() => setShowInactive((prev) => !prev)}
                sx={{
                  borderRadius: "4px",
                  px: 2.5,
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
                  px: 2.5,
                  textTransform: "uppercase",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #f97316, #ec4899)",
                  boxShadow: "0 4px 12px rgba(249, 115, 22, 0.32)",
                }}
              >
                ADD POSTAL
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
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "auto minmax(220px, 1fr) 1fr" },
              gap: 1.75,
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

            <FormControl fullWidth size="small">
              <Select
                displayEmpty
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                renderValue={(selected) =>
                  selected ? selected : <Typography sx={{ color: "#94a3b8", fontSize: "0.88rem" }}>Postal Type</Typography>
                }
              >
                <MenuItem value="">All Postal Types</MenuItem>
                {postalTypes.map((pt) => (
                  <MenuItem key={pt} value={pt}>
                    {pt}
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

          {/* Table */}
          <TableContainer
            sx={{
              borderRadius: "4px",
              border: "1px solid #e2e8f0",
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 880 }}>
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
                  <TableCell>S.no</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75 }}>
                      <span>From Title</span>
                      <IconButton
                        size="small"
                        onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "fromTitle" })}
                        sx={{ color: colFromTitle ? "#fde047" : "#ffffff", p: 0.25 }}
                      >
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75 }}>
                      <span>To Title</span>
                      <IconButton
                        size="small"
                        onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "toTitle" })}
                        sx={{ color: colToTitle ? "#fde047" : "#ffffff", p: 0.25 }}
                      >
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75 }}>
                      <span>Reference No.</span>
                      <IconButton
                        size="small"
                        onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "referenceNo" })}
                        sx={{ color: colRefNo ? "#fde047" : "#ffffff", p: 0.25 }}
                      >
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Note</TableCell>
                  <TableCell>Postal Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {postalRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading ? "Loading postal records..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  postalRecords.map((row, idx) => {
                    const isActive = row.status !== "Inactive";
                    const isReceived = row.type === "Received";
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
                        <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{row.fromTitle}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#334155" }}>{row.toTitle}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{row.referenceNo || "-"}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(row.date)}</TableCell>
                        <TableCell sx={{ maxWidth: 220, color: "#475569" }}>{row.note || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.type}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: isReceived ? "#dcfce7" : "#dbeafe",
                              color: isReceived ? "#15803d" : "#1d4ed8",
                              border: `1px solid ${isReceived ? "#86efac" : "#93c5fd"}`,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Switch
                            size="small"
                            checked={isActive}
                            onChange={() => handleToggleStatus(row)}
                            color="warning"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => openEditForm(row)}
                                sx={{ color: "#4f46e5", bgcolor: "#eef2ff", "&:hover": { bgcolor: "#e0e7ff" } }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => handleDelete(row)}
                                sx={{ color: "#e11d48", bgcolor: "#fff1f2", "&:hover": { bgcolor: "#ffe4e6" } }}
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

      {/* Column Search Popover */}
      <Popover
        open={Boolean(colSearchAnchor.el)}
        anchorEl={colSearchAnchor.el}
        onClose={() => setColSearchAnchor({ el: null, field: "" })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Box sx={{ p: 1.5, width: 240 }}>
          <TextField
            autoFocus
            size="small"
            fullWidth
            placeholder={`Search ${colSearchAnchor.field}...`}
            value={getColVal(colSearchAnchor.field)}
            onChange={(e) => setColVal(colSearchAnchor.field, e.target.value)}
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
export default function PostalPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <Postal {...props} />
    </ThemeProvider>
  );
}
