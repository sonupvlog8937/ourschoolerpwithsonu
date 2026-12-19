import React, { useEffect, useState } from "react";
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
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  clearStudentProfileNotice,
  createStudentProfile,
  deleteStudentProfile,
  fetchStudentProfile,
  updateStudentProfile,
} from "../../../state/studentProfileSlice";

function EventTypesInner() {
  const dispatch = useDispatch();
  const { byResource, metaByResource, loading, saving, error, success } = useSelector(
    (state) => state.studentProfile || {}
  );
  const records = Array.isArray(byResource?.["event-type"]) ? byResource["event-type"] : [];
  const levels = Array.isArray(metaByResource?.["event-type"]?.levels)
    ? metaByResource["event-type"].levels
    : [];

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [level, setLevel] = useState("");
  const [active, setActive] = useState(true);
  const [description, setDescription] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  useEffect(() => {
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

  const openAdd = () => {
    setEditing(null);
    setName("");
    setLevel(levels[0] || "");
    setActive(true);
    setDescription("");
    setMode("form");
  };

  const openEdit = (row) => {
    setEditing(row);
    setName(row.data?.name || row.data?.title || "");
    setLevel(row.data?.level || levels[0] || "");
    setActive((row.status || "Active") !== "Inactive");
    setDescription(row.data?.description || "");
    setMode("form");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setToast({ open: true, severity: "warning", text: "Event Type Name is required" });
      return;
    }
    const payload = {
      status: active ? "Active" : "Inactive",
      data: {
        name: name.trim(),
        level: level || levels[0] || "",
        description: description.trim(),
      },
    };
    const res = editing
      ? await dispatch(updateStudentProfile({ resource: "event-type", id: editing._id, data: payload }))
      : await dispatch(createStudentProfile({ resource: "event-type", data: payload }));

    if (!res.error) {
      setMode("list");
      setEditing(null);
      dispatch(fetchStudentProfile({ resource: "event-type" }));
    }
  };

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx(accents.eventTypes), minHeight: "100%" }}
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
              {editing ? "EDIT EVENT TYPE" : "ADD EVENT TYPE"}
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
              gap: 2.5,
              mb: 2.5,
            }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                Event Type Name
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="e.g. Competition"
                value={name}
                onChange={(e) => setName(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
                Level
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}
                >
                  {levels.map((lv) => (
                    <MenuItem key={lv} value={lv}>
                      {lv}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 0.5 }}>
                How far the event reaches. The School CV gives more weight to higher levels.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 2.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
              Status
            </Typography>
            <Chip
              label={active ? "Active" : "Inactive"}
              onClick={() => setActive((p) => !p)}
              icon={
                <Switch
                  size="small"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  sx={{ "& .MuiSwitch-thumb": { bgcolor: "#ffffff" } }}
                />
              }
              sx={{
                height: 36,
                px: 0.5,
                fontWeight: 700,
                bgcolor: active ? "#ea580c" : "#94a3b8",
                color: "#ffffff",
                cursor: "pointer",
              }}
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
              Description
            </Typography>
            <TextField
              multiline
              rows={3}
              fullWidth
              placeholder="Brief description of this event type"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
            />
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
                "&:hover": { background: "linear-gradient(135deg, #ea580c, #c2410c)" },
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
            border: "1px solid #e2e8f0", borderTop: "3px solid #0ea5e9",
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
              <LocalOfferIcon sx={{ color: "#0284c7" }} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  color: "#1c2541",
                  fontSize: { xs: "1.00rem", md: "1.17rem" },
                }}
              >
                Event Types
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
                "&:hover": { background: "linear-gradient(135deg, #ea580c, #c2410c)" },
              }}
            >
              Add Event Type
            </Button>
          </Box>

          {/* Table */}
          <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 680 }}>
              <TableHead>
                <TableRow
                  sx={{
                    background: "linear-gradient(90deg, #0284c7, #4f46e5, #7c3aed)",
                    "& th": {
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.78rem",
                      py: 1.35,
                      borderBottom: "none",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell>S.No</TableCell>
                  <TableCell>Event Type</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading?.["event-type"] ? "Loading event types..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((row, idx) => {
                    const isActive = (row.status || "Active") !== "Inactive";
                    return (
                      <TableRow key={row._id || idx} hover sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                        <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{row.data?.name || row.data?.title || "-"}</TableCell>
                        <TableCell sx={{ color: "#475569", maxWidth: 340 }}>{row.data?.description || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.data?.level || "School"}
                            size="small"
                            sx={{ fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1", border: "1px solid #bae6fd" }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={row.status || "Active"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: isActive ? "#dcfce7" : "#fee2e2",
                              color: isActive ? "#15803d" : "#b91c1c",
                              border: `1px solid ${isActive ? "#86efac" : "#fca5a5"}`,
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => openEdit(row)} sx={{ color: "#4f46e5", bgcolor: "#eef2ff" }}>
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton size="small" onClick={() => askConfirm(() => dispatch(deleteStudentProfile({ resource: "event-type", id: row._id })))} sx={{ color: "#e11d48", bgcolor: "#fff1f2" }}>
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

export default function EventTypes() {
  return (
    <ProfileThemeProvider>
      <EventTypesInner />
    </ProfileThemeProvider>
  );
}
