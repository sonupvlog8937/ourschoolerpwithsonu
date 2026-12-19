import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Paper,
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
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchComplaintTypes,
  createComplaintType,
  updateComplaintType,
  updateComplaintTypeStatus,
  deleteComplaintType,
  clearMessages,
  selectComplaintTypeState,
} from "../../../state/activityComplaintTypeSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
function ComplaintType() {
  const dispatch = useDispatch();
  const { complaintTypes = [], loading, submitLoading, error, successMsg } =
    useSelector(selectComplaintTypeState);

  const [showInactive, setShowInactive] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(() => {
    dispatch(fetchComplaintTypes({ status: showInactive ? "Inactive" : "Active" }));
  }, [dispatch, showInactive]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (successMsg) {
      setToast({ open: true, severity: "success", text: successMsg });
      dispatch(clearMessages());
    }
  }, [successMsg, dispatch]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearMessages());
    }
  }, [error, dispatch]);

  const resetForm = () => {
    setEditing(null);
    setName("");
    setDescription("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setToast({ open: true, severity: "warning", text: "Complain Type is required" });
      return;
    }
    const payload = {
      name: name.trim(),
      description: description.trim(),
      status: editing ? editing.status || "Active" : "Active",
    };
    const res = editing
      ? await dispatch(updateComplaintType({ id: editing._id, data: payload }))
      : await dispatch(createComplaintType(payload));

    if (!res.error) {
      resetForm();
      load();
    }
  };

  const handleEdit = (row) => {
    setEditing(row);
    setName(row.name || "");
    setDescription(row.description || "");
  };

  const handleToggleStatus = async (row) => {
    const next = row.status === "Active" ? "Inactive" : "Active";
    const res = await dispatch(updateComplaintTypeStatus({ id: row._id, action: "status", data: { status: next } }));
    if (!res.error) load();
  };

  const handleDelete = async (row) => {
    const res = await dispatch(deleteComplaintType(row._id));
    if (!res.error) {
      if (editing?._id === row._id) resetForm();
      load();
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fdf2f8 100%)",
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "340px 1fr" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Left Card: COMPLAIN TYPE Form */}
        <Paper
          elevation={0}
          component="form"
          onSubmit={handleSubmit}
          sx={{
            p: { xs: 2, md: 2.75 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 800,
              letterSpacing: 0.4,
              mb: 2.25,
              background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {editing ? "EDIT COMPLAIN TYPE" : "COMPLAIN TYPE"}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
              <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
              Complain Type
            </Typography>
            <TextField
              size="small"
              fullWidth
              placeholder="Complain Type"
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
            />
          </Box>

          <Box sx={{ mb: 2.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#334155", mb: 0.75 }}>
              Description
            </Typography>
            <TextField
              multiline
              rows={3}
              fullWidth
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
            />
          </Box>

          <Divider sx={{ mb: 2, borderColor: "#f1f5f9" }} />

          <Stack direction="row" spacing={1} justifyContent="flex-end">
            {editing && (
              <Button
                variant="outlined"
                color="inherit"
                onClick={resetForm}
                sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 600 }}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              variant="contained"
              disabled={submitLoading}
              sx={{
                px: 3,
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
                boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
                "&:hover": { background: "linear-gradient(135deg, #f97316, #ea580c 50%, #db2777)" },
              }}
            >
              {submitLoading ? "Saving..." : editing ? "Update" : "Submit"}
            </Button>
          </Stack>
        </Paper>

        {/* Right Card: COMPLAIN TYPE LIST */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 2.75 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              mb: 2.25,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 800,
                letterSpacing: 0.4,
                background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              COMPLAIN TYPE LIST
            </Typography>

            <Button
              variant="contained"
              onClick={() => setShowInactive((prev) => !prev)}
              sx={{
                borderRadius: "4px",
                px: 2.5,
                textTransform: "none",
                fontWeight: 700,
                background: showInactive
                  ? "linear-gradient(135deg, #10b981, #059669)"
                  : "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
                boxShadow: "0 4px 12px rgba(234, 88, 12, 0.25)",
              }}
            >
              {showInactive ? "Active" : "Inactive"}
            </Button>
          </Box>

          <TableContainer
            sx={{
              borderRadius: "4px",
              border: "1px solid #e2e8f0",
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 540 }}>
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
                  <TableCell>Complain Type</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {complaintTypes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading ? "Loading..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  complaintTypes.map((row, idx) => {
                    const isActive = row.status !== "Inactive";
                    return (
                      <TableRow
                        key={row._id || idx}
                        hover
                        sx={{
                          bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                          "&:hover": { bgcolor: "#eef2ff" },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{row.name}</TableCell>
                        <TableCell sx={{ color: "#475569" }}>{row.description || "-"}</TableCell>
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
                              <IconButton
                                size="small"
                                onClick={() => handleEdit(row)}
                                sx={{ color: "#4f46e5", bgcolor: "#eef2ff", "&:hover": { bgcolor: "#e0e7ff" } }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={isActive ? "Mark Inactive" : "Mark Active"}>
                              <IconButton
                                size="small"
                                onClick={() => handleToggleStatus(row)}
                                sx={{
                                  color: isActive ? "#ea580c" : "#059669",
                                  bgcolor: isActive ? "#fff7ed" : "#ecfdf5",
                                }}
                              >
                                {isActive ? <ToggleOffIcon fontSize="small" /> : <ToggleOnIcon fontSize="small" />}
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
      </Box>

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
export default function ComplaintTypePage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <ComplaintType {...props} />
    </ThemeProvider>
  );
}
