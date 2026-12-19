import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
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
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  DeleteConfirmDialog,
  ExamNotices,
  useExamResource,
} from "./examShared";

const RESOURCE = "type";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

const EMPTY_FORM = {
  name: "",
  commonType: "",
  maxMarks: "",
  description: "",
  duration: "",
};

export default function ExamType() {
  const {
    records,
    loading,
    saving,
    error,
    success,
    optionList,
    save,
    remove,
    dispatch,
  } = useExamResource(RESOURCE);

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const commonTypeOptions = useMemo(() => {
    const list = optionList("commonTypes") || [];
    const values = list.map((o) => o.value || o.label).filter(Boolean);
    if (form.commonType && !values.includes(form.commonType)) {
      values.push(form.commonType);
    }
    return Array.from(new Set(values));
  }, [optionList, form.commonType]);

  const visibleRecords = useMemo(() => {
    const targetStatus = showInactive ? "Inactive" : "Active";
    return (records || []).filter((r) => (r.status || "Active") === targetStatus);
  }, [records, showInactive]);

  const handleEdit = (record) => {
    setEditing(record);
    setForm({
      name: record.name || "",
      commonType: record.commonType || "",
      maxMarks: record.maxMarks ?? "",
      description: record.description || "",
      duration: record.duration ?? "",
    });
    setFormError("");
  };

  const handleCancel = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const name = String(form.name || "").trim();
    const commonType = String(form.commonType || "").trim();
    const maxMarksStr = String(form.maxMarks ?? "").trim();

    if (!name) {
      setFormError("Exam Type is required.");
      return;
    }
    if (!commonType) {
      setFormError("Please select Common Type.");
      return;
    }
    if (!maxMarksStr || Number.isNaN(Number(maxMarksStr))) {
      setFormError("Valid Max. Marks is required.");
      return;
    }

    await save(
      {
        name,
        commonType,
        maxMarks: Number(maxMarksStr),
        description: String(form.description || "").trim(),
        duration: form.duration !== "" && !Number.isNaN(Number(form.duration)) ? Number(form.duration) : 0,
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
        commonType: record.commonType || "",
        maxMarks: Number(record.maxMarks ?? 0),
        description: record.description || "",
        duration: Number(record.duration ?? 0),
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
        {/* Left Card: EXAM TYPE */}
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
              {editing ? "Edit Exam Type" : "Exam Type"}
            </Typography>

            {formError ? (
              <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>
                {formError}
              </Alert>
            ) : null}

            <Box component="form" onSubmit={handleSubmit}>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                Exam Type
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Exam Type"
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
                <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                Select Common Type
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={form.commonType}
                onChange={(e) => setForm((p) => ({ ...p, commonType: e.target.value }))}
                SelectProps={{ displayEmpty: true }}
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(20,184,166,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#14b8a6" },
                  },
                }}
              >
                <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>
                  Select Common Type
                </MenuItem>
                {commonTypeOptions.map((ct) => (
                  <MenuItem key={ct} value={ct} sx={{ fontSize: 12.5 }}>
                    {ct}
                  </MenuItem>
                ))}
              </TextField>

              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                Max. Marks
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                placeholder="Max. Marks"
                value={form.maxMarks}
                onChange={(e) => setForm((p) => ({ ...p, maxMarks: e.target.value }))}
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(245,158,11,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#f59e0b" },
                  },
                }}
              />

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
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(139,92,246,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
                  },
                }}
              />

              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Duration(Min)
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                placeholder="Duration (Min)"
                value={form.duration}
                onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                sx={{
                  mb: 2.5,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(6,182,212,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#06b6d4" },
                  },
                }}
              />

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 2, display: "flex", justifyContent: "flex-end", gap: 1 }}>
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
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Right Card: EXAM TYPE LIST */}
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
                Exam Type List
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
                <Table size="small" sx={{ minWidth: 700 }}>
                  <TableHead>
                    <TableRow sx={{ background: "linear-gradient(90deg,#f4f5ff,#f0fdfa)" }}>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Exam Type</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Description</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Exam Common Type</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Max. Marks</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Duration (min)</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Action</TableCell>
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
                            <TableCell sx={{ fontSize: 12.5, color: "#4f46e5", fontWeight: 500 }}>
                              {row.commonType || "-"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: "#0f766e", fontWeight: 600 }}>
                              {row.maxMarks ?? 0}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: "#475569" }}>
                              {row.duration ?? 0}
                            </TableCell>
                            <TableCell>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(row)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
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
                        <TableCell colSpan={7} align="center" sx={{ py: 5, color: "#94a3b8", fontSize: 12.5 }}>
                          No {showInactive ? "inactive" : "active"} exam types found.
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
