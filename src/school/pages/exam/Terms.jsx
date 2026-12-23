import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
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
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  DeleteConfirmDialog,
  ExamNotices,
  getCurrentAcademicSession,
  useExamResource,
} from "./examShared";

const RESOURCE = "terms";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

export default function Terms() {
  const {
    records,
    loading,
    saving,
    error,
    success,
    options,
    optionList,
    save,
    remove,
    dispatch,
  } = useExamResource(RESOURCE);
  const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", session: "" });
  const [formError, setFormError] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const defaultSession = getCurrentAcademicSession(options, allMasterSettings);

  useEffect(() => {
    if (!editing && defaultSession) {
      setForm((previous) => ({
        ...previous,
        session: previous.session || defaultSession,
      }));
    }
  }, [defaultSession, editing]);

  const visibleRecords = useMemo(() => {
    const targetStatus = showInactive ? "Inactive" : "Active";
    return (records || []).filter((r) => {
      const status = r.status || "Active";
      if (status !== targetStatus) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        String(r.name || "").toLowerCase().includes(q) ||
        String(r.description || "").toLowerCase().includes(q)
      );
    });
  }, [records, showInactive, search]);

  const handleEdit = (record) => {
    setEditing(record);
    setForm({
      name: record.name || "",
      description: record.description || "",
      session: record.session || defaultSession,
    });
    setFormError("");
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({ name: "", description: "", session: defaultSession });
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const name = String(form.name || "").trim();
    if (!name) {
      setFormError("Term Name is required.");
      return;
    }
    await save(
      {
        name,
        description: String(form.description || "").trim(),
        session: form.session || editing?.session || defaultSession,
        status: editing?.status || "Active",
      },
      editing?._id
    );
    handleCancel();
  };

  const handleToggleStatus = async (record) => {
    const nextStatus = (record.status || "Active") === "Active" ? "Inactive" : "Active";
    await save(
      {
        name: record.name || "",
        description: record.description || "",
        session: record.session || defaultSession,
        status: nextStatus,
      },
      record._id
    );
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        background: "linear-gradient(160deg,#f5f7ff 0%,#f8fafc 48%,#fff7ed 100%)",
        p: { xs: 1.5, sm: 2, md: 2.5 },
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "340px minmax(0, 1fr)" },
          gap: { xs: 2, md: 2.5 },
          width: "100%",
          alignItems: "start",
        }}
      >
        {/* Left Card: EXAM TERM */}
        <Card
          elevation={0}
          sx={{
            borderRadius: "6px",
            border: "1px solid #e6e8f5",
            boxShadow: "0 4px 20px rgba(99,102,241,0.08)",
            overflow: "hidden",
          }}
        >
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography
              sx={{
                background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: 800,
                fontSize: 13.5,
                letterSpacing: 0.4,
                textTransform: "uppercase",
                mb: 2.5,
              }}
            >
              {editing ? "Edit Exam Term" : "Exam Term"}
            </Typography>

            {formError ? (
              <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>
                {formError}
              </Alert>
            ) : null}

            <Box component="form" onSubmit={handleSubmit}>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                Term Name
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Term Name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#6366f1" },
                  },
                }}
              />

              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Academic Session
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={form.session || ""}
                onChange={(e) => setForm((p) => ({ ...p, session: e.target.value }))}
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                  },
                }}
              >
                {(optionList("sessions") || []).map((session) => (
                  <MenuItem key={session.value} value={session.value} sx={{ fontSize: 12.5 }}>
                    {session.label}
                  </MenuItem>
                ))}
              </TextField>

              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Description
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={3}
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                sx={{
                  mb: 2.5,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(139,92,246,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
                  },
                }}
              />

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 2, display: "flex", gap: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  sx={{
                    background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                    "&:hover": {
                      background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                      boxShadow: "0 5px 14px rgba(99,102,241,0.38)",
                    },
                    textTransform: "none",
                    fontSize: 12.5,
                    fontWeight: 600,
                    px: 2.5,
                    borderRadius: "4px",
                    boxShadow: "0 3px 10px rgba(99,102,241,0.28)",
                  }}
                >
                  {saving ? "Saving..." : editing ? "Update" : "Submit"}
                </Button>
                {editing ? (
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={handleCancel}
                    sx={{
                      textTransform: "none",
                      fontSize: 12.5,
                      borderRadius: "4px",
                      color: "#64748b",
                      borderColor: "#cbd5e1",
                    }}
                  >
                    Cancel
                  </Button>
                ) : null}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Right Card: EXAM TERM LIST */}
        <Card
          elevation={0}
          sx={{
            borderRadius: "6px",
            border: "1px solid #e2f5f2",
            boxShadow: "0 4px 20px rgba(20,184,166,0.08)",
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#06b6d4,#10b981)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
              sx={{ mb: 2 }}
            >
              <Typography
                sx={{
                  background: "linear-gradient(90deg,#0d9488,#06b6d4)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontWeight: 800,
                  fontSize: 13.5,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                Exam Term List
              </Typography>

              <Button
                size="small"
                variant="contained"
                startIcon={
                  showInactive ? (
                    <VisibilityOffIcon sx={{ fontSize: 15 }} />
                  ) : (
                    <VisibilityIcon sx={{ fontSize: 15 }} />
                  )
                }
                onClick={() => setShowInactive((v) => !v)}
                sx={{
                  background: showInactive
                    ? "linear-gradient(90deg,#10b981,#14b8a6)"
                    : "linear-gradient(90deg,#f59e0b,#f97316)",
                  "&:hover": { opacity: 0.92 },
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  px: 2,
                  borderRadius: "4px",
                  boxShadow: showInactive
                    ? "0 3px 10px rgba(16,185,129,0.28)"
                    : "0 3px 10px rgba(245,158,11,0.28)",
                }}
              >
                {showInactive ? "Active" : "Inactive"}
              </Button>
            </Stack>

            {showSearch ? (
              <Box sx={{ mb: 1.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  autoFocus
                  placeholder="Search term name or description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16, color: "#14b8a6" }} />
                      </InputAdornment>
                    ),
                    endAdornment: search ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setSearch("")}>
                          <CloseIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                />
              </Box>
            ) : null}

            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                <CircularProgress size={26} sx={{ color: "#6366f1" }} />
              </Box>
            ) : (
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  border: "1px solid #e6e8f0",
                  borderRadius: "4px",
                  overflowX: "auto",
                }}
              >
                <Table size="small" sx={{ minWidth: 520 }}>
                  <TableHead>
                    <TableRow sx={{ background: "linear-gradient(90deg,#f4f5ff,#f0fdfa)" }}>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span>Term Name</span>
                          <IconButton
                            size="small"
                            onClick={() => setShowSearch((v) => !v)}
                            sx={{ p: 0.25, color: showSearch ? "#0d9488" : "#64748b" }}
                          >
                            <SearchIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                        Description
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleRecords.length > 0 ? (
                      visibleRecords.map((row, index) => {
                        const isActive = (row.status || "Active") === "Active";
                        const dotColor = ACCENTS[index % ACCENTS.length];
                        return (
                          <TableRow key={row._id} hover sx={{ "&:hover": { bgcolor: "#f8fafc" } }}>
                            <TableCell sx={{ fontSize: 12.5, color: "#1e293b", fontWeight: 600 }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: "50%",
                                    bgcolor: dotColor,
                                    flexShrink: 0,
                                  }}
                                />
                                <span>{row.name}</span>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: "#475569" }}>
                              {row.description || ""}
                            </TableCell>
                            <TableCell>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(row)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": {
                                    color: "#fff",
                                  },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                    backgroundColor: "#10b981",
                                    opacity: 1,
                                  },
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.75}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<EditOutlinedIcon sx={{ fontSize: 13 }} />}
                                  onClick={() => handleEdit(row)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: 11.5,
                                    py: 0.2,
                                    px: 1.2,
                                    minWidth: 0,
                                    borderRadius: "3px",
                                    color: "#4f46e5",
                                    borderColor: "#a5b4fc",
                                    bgcolor: "#eef2ff",
                                    "&:hover": { borderColor: "#4f46e5", bgcolor: "#e0e7ff" },
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                                  onClick={() => setConfirmDelete(row)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: 11.5,
                                    py: 0.2,
                                    px: 1.2,
                                    minWidth: 0,
                                    borderRadius: "3px",
                                    color: "#e11d48",
                                    borderColor: "#fda4af",
                                    bgcolor: "#fff1f2",
                                    "&:hover": { borderColor: "#e11d48", bgcolor: "#ffe4e6" },
                                  }}
                                >
                                  Remove
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 5, color: "#94a3b8", fontSize: 12.5 }}>
                          No {showInactive ? "inactive" : "active"} exam terms found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Box>

      <DeleteConfirmDialog
        record={confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          remove(confirmDelete._id);
          setConfirmDelete(null);
        }}
      />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}
