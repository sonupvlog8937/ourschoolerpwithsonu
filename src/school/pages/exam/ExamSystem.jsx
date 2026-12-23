import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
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
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import {
  DeleteConfirmDialog,
  ExamNotices,
  getCurrentAcademicSession,
  useExamResource,
} from "./examShared";
import ExamSystemAssignments from "./ExamSystemAssignments";
import { uploadExamSignature } from "../../../state/examSlice";
import { removeSignatureBackground } from "../../../utils/removeSignatureBackground";

const RESOURCE = "system";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

export default function ExamSystem() {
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
  const currentSession = getCurrentAcademicSession(options, allMasterSettings);

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    gradingSystemId: "",
    gradingSystem: "",
    reportCardDesign: "",
    signatureTitle: "",
    signatureImage: "",
    signatureFileName: "",
    status: "Active",
  });
  const [formError, setFormError] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [manageState, setManageState] = useState({ record: null, initialTab: 0 });
  const [signatureUploading, setSignatureUploading] = useState(false);

  const gradingOptions = useMemo(() => optionList("gradingSystems") || [], [optionList]);
  const sessionOptions = useMemo(() => optionList("sessions") || [], [optionList]);
  const designOptions = useMemo(() => optionList("reportCardDesigns") || [], [optionList]);
  const formatGradingSystem = (label) => {
    const text = String(label || "").trim();
    if (!text || !currentSession) return text || "-";
    const savedSession = sessionOptions.find((session) => text.endsWith(` (${session.value})`))?.value;
    const name = savedSession
      ? text.slice(0, -(savedSession.length + 3))
      : text.replace(/\s+\(\d{4}-\d{2,4}\)$/, "");
    return `${name} (${currentSession})`;
  };

  const visibleRecords = useMemo(() => {
    const targetStatus = showInactive ? "Inactive" : "Active";
    return (records || []).filter((r) => (r.status || "Active") === targetStatus);
  }, [records, showInactive]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      gradingSystemId: "",
      gradingSystem: "",
      reportCardDesign: designOptions[0]?.value || "",
      signatureTitle: "",
      signatureImage: "",
      signatureFileName: "",
      session: currentSession,
      status: "Active",
    });
    setFormError("");
    setMode("form");
  };

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      name: record.name || record.className || "",
      description: record.description || "",
      gradingSystemId: record.gradingSystemId ? String(record.gradingSystemId) : "",
      gradingSystem: record.gradingSystem || "",
      reportCardDesign: record.reportCardDesign || designOptions[0]?.value || "",
      signatureTitle: record.signatureTitle || "",
      signatureImage: record.signatureImage || "",
      signatureFileName: record.signatureImage ? "Uploaded image" : "",
      session: record.session || currentSession,
      status: record.status || "Active",
    });
    setFormError("");
    setMode("form");
  };

  const handleBackToList = () => {
    setEditing(null);
    setFormError("");
    setMode("list");
  };

  const handleUploadSignature = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Choose an image file for the signature.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Signature image must be 5 MB or smaller.");
      return;
    }
    setFormError("");
    setSignatureUploading(true);
    try {
      const signature = await removeSignatureBackground(file);
      if (signature.file.size > 5 * 1024 * 1024) {
        throw new Error("Processed signature image must be 5 MB or smaller.");
      }
      const url = await dispatch(uploadExamSignature(signature.file)).unwrap();
      setForm((prev) => ({ ...prev, signatureImage: url, signatureFileName: file.name }));
    } catch (uploadError) {
      setFormError(typeof uploadError === "string" ? uploadError : uploadError?.message || "Unable to upload signature image");
    } finally {
      setSignatureUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const name = String(form.name || "").trim();
    if (!name) {
      setFormError("Exam System Name is required.");
      return;
    }
    if (!form.gradingSystemId && !form.gradingSystem) {
      setFormError("Please select a Grading System.");
      return;
    }
    const grading = gradingOptions.find((g) => g.value === form.gradingSystemId);
    await save(
      {
        ...editing,
        name,
        description: String(form.description || "").trim(),
        gradingSystemId: form.gradingSystemId || undefined,
        gradingSystem: formatGradingSystem(grading?.label || form.gradingSystem),
        reportCardDesign: form.reportCardDesign || designOptions[0]?.value || "",
        signatureTitle: String(form.signatureTitle || "").trim(),
        signatureImage: form.signatureImage || "",
        session: form.session || currentSession,
        status: editing?.status || "Active",
      },
      editing?._id
    );
    handleBackToList();
  };

  const handleToggleStatus = async (record) => {
    const nextStatus = (record.status || "Active") === "Active" ? "Inactive" : "Active";
    await save({ ...record, status: nextStatus }, record._id);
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
      {mode === "form" ? (
        /* EXAM SYSTEM ADD / EDIT FORM */
        <Card
          elevation={0}
          sx={{
            borderRadius: "6px",
            border: "1px solid #e6e8f5",
            boxShadow: "0 4px 20px rgba(99,102,241,0.08)",
            overflow: "hidden",
          }}
        >
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
              sx={{ mb: 3 }}
            >
              <Typography
                sx={{
                  background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontWeight: 800,
                  fontSize: 14,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                {editing ? "Edit Exam System" : "Exam System"}
              </Typography>

              <Button
                size="small"
                variant="outlined"
                startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
                onClick={handleBackToList}
                sx={{
                  textTransform: "none",
                  fontSize: 12,
                  borderRadius: "4px",
                  color: "#4f46e5",
                  borderColor: "#c7d2fe",
                  bgcolor: "#eef2ff",
                  "&:hover": { borderColor: "#4f46e5", bgcolor: "#e0e7ff" },
                }}
              >
                Back to List
              </Button>
            </Stack>

            {formError ? (
              <Alert severity="error" sx={{ mb: 2, fontSize: 12.5 }}>
                {formError}
              </Alert>
            ) : null}

            <Box component="form" onSubmit={handleSubmit}>
              <Box sx={{ mb: 2.25 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                  Exam System Name
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Exam System Name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "4px",
                      fontSize: 13,
                      bgcolor: "#fff",
                      "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,0.14)" },
                      "&.Mui-focused fieldset": { borderColor: "#6366f1" },
                    },
                  }}
                />
              </Box>

              <Box sx={{ mb: 2.25 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  Description
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "4px",
                      fontSize: 13,
                      bgcolor: "#fff",
                      "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(139,92,246,0.14)" },
                      "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
                    },
                  }}
                />
              </Box>

              <Box sx={{ mb: 2.25 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  Academic Session
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={form.session || ""}
                  onChange={(e) => setForm((p) => ({ ...p, session: e.target.value }))}
                  sx={{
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
              </Box>

              <Box sx={{ mb: 2.25 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                  Select Grading System
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={form.gradingSystemId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const found = gradingOptions.find((g) => g.value === id);
                    setForm((p) => ({
                      ...p,
                      gradingSystemId: id,
                      gradingSystem: formatGradingSystem(found?.label),
                    }));
                  }}
                  SelectProps={{ displayEmpty: true }}
                  sx={{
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
                    Select Grading System
                  </MenuItem>
                  {gradingOptions.map((g) => (
                    <MenuItem key={g.value} value={g.value} sx={{ fontSize: 12.5 }}>
                      {formatGradingSystem(g.label)}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              <Box sx={{ mb: 2.25 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  Report Card Design
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={form.reportCardDesign || designOptions[0]?.value || ""}
                  onChange={(e) => setForm((p) => ({ ...p, reportCardDesign: e.target.value }))}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "4px",
                      fontSize: 13,
                      bgcolor: "#fff",
                      "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(245,158,11,0.14)" },
                      "&.Mui-focused fieldset": { borderColor: "#f59e0b" },
                    },
                  }}
                >
                  {designOptions.map((d) => (
                    <MenuItem key={d.value} value={d.value} sx={{ fontSize: 12.5 }}>
                      {d.label}
                    </MenuItem>
                  ))}
                </TextField>
                <Typography sx={{ fontSize: 11, color: "#64748b", mt: 0.6 }}>
                  The report card students and parents download from Results.
                </Typography>
              </Box>

              <Box sx={{ mb: 2.25 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  Signature Title
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Principal's Signature"
                  value={form.signatureTitle}
                  onChange={(e) => setForm((p) => ({ ...p, signatureTitle: e.target.value }))}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "4px",
                      fontSize: 13,
                      bgcolor: "#fff",
                      "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(6,182,212,0.14)" },
                      "&.Mui-focused fieldset": { borderColor: "#06b6d4" },
                    },
                  }}
                />
                <Typography sx={{ fontSize: 11, color: "#64748b", mt: 0.6 }}>
                  Printed exactly as entered, below the signature on the report card. Leave blank to print &quot;Principal&apos;s Signature&quot;.
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  Signature Image (150 X 80)
                </Typography>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                  <Button
                    component="label"
                    size="small"
                    variant="outlined"
                    disabled={signatureUploading}
                    sx={{
                      textTransform: "none",
                      fontSize: 12,
                      borderRadius: "4px",
                      color: "#334155",
                      borderColor: "#cbd5e1",
                      bgcolor: "#f8fafc",
                    }}
                  >
                    {signatureUploading ? "Uploading..." : "Choose File"}
                    <input hidden type="file" accept="image/*" onChange={handleUploadSignature} />
                  </Button>
                  <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                    {form.signatureFileName || "No file chosen"}
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: 11, color: "#64748b", mt: 0.6 }}>
                  Background is removed automatically before upload. Max file size: 5MB.
                </Typography>
                {form.signatureImage ? (
                  <Box
                    component="img"
                    src={form.signatureImage}
                    alt="Signature preview"
                    sx={{
                      mt: 1,
                      width: 150,
                      height: 80,
                      objectFit: "contain",
                      border: "1px solid #e2e8f0",
                      borderRadius: "4px",
                      bgcolor: "#fff",
                      backgroundImage: "linear-gradient(45deg,#e2e8f0 25%,transparent 25%),linear-gradient(-45deg,#e2e8f0 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e2e8f0 75%),linear-gradient(-45deg,transparent 75%,#e2e8f0 75%)",
                      backgroundSize: "12px 12px",
                      backgroundPosition: "0 0,0 6px,6px -6px,-6px 0",
                    }}
                  />
                ) : null}
              </Box>

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 2.25, display: "flex", gap: 1.25 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving || signatureUploading}
                  sx={{
                    background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                    "&:hover": {
                      background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                      boxShadow: "0 5px 14px rgba(99,102,241,0.38)",
                    },
                    textTransform: "none",
                    fontSize: 12.5,
                    fontWeight: 600,
                    px: 3,
                    borderRadius: "4px",
                    boxShadow: "0 3px 10px rgba(99,102,241,0.28)",
                  }}
                >
                  {saving ? "Saving..." : editing ? "Update" : "Submit"}
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleBackToList}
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
              </Box>
            </Box>
          </CardContent>
        </Card>
      ) : (
        /* EXAM SYSTEM LIST */
        <Card
          elevation={0}
          sx={{
            borderRadius: "6px",
            border: "1px solid #e2f5f2",
            boxShadow: "0 4px 20px rgba(20,184,166,0.08)",
            overflow: "hidden",
          }}
        >
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#6366f1,#ec4899,#f59e0b)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.5}
              sx={{ mb: 2.5 }}
            >
              <Typography
                sx={{
                  background: "linear-gradient(90deg,#0d9488,#6366f1)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontWeight: 800,
                  fontSize: 14,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                Exam System List
              </Typography>

              <Box sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                  onClick={openCreate}
                  sx={{
                    background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                    "&:hover": {
                      background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                      boxShadow: "0 5px 14px rgba(99,102,241,0.38)",
                    },
                    textTransform: "uppercase",
                    fontSize: 11.5,
                    fontWeight: 700,
                    px: 2,
                    borderRadius: "4px",
                    boxShadow: "0 3px 10px rgba(99,102,241,0.28)",
                  }}
                >
                  Add Exam System
                </Button>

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
              </Box>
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
                <Table size="small" sx={{ minWidth: 820 }}>
                  <TableHead>
                    <TableRow sx={{ background: "linear-gradient(90deg,#f4f5ff,#f0fdfa)" }}>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Exam System Name</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Description</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Grade System</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleRecords.length > 0 ? (
                      visibleRecords.map((row, index) => {
                        const isActive = (row.status || "Active") === "Active";
                        const dotColor = ACCENTS[index % ACCENTS.length];
                        const assignBtns = [
                          { label: "Class", tab: 0, color: "#16a34a", border: "#86efac", bg: "#f0fdf4" },
                          { label: "Subject", tab: 1, color: "#0d9488", border: "#99f6e4", bg: "#f0fdfa" },
                          { label: "Term", tab: 2, color: "#7c3aed", border: "#ddd6fe", bg: "#f5f3ff" },
                          { label: "Exam Type", tab: 3, color: "#d97706", border: "#fde68a", bg: "#fffbeb" },
                        ];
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
                                <span>{row.name || row.className || "-"}</span>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: "#475569" }}>
                              {row.description || ""}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: "#4f46e5", fontWeight: 500 }}>
                              {formatGradingSystem(
                                gradingOptions.find((grade) => grade.value === String(row.gradingSystemId || ""))?.label ||
                                  row.gradingSystem
                              )}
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
                              <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                                {assignBtns.map((b) => (
                                  <Button
                                    key={b.label}
                                    size="small"
                                    variant="outlined"
                                    onClick={() => setManageState({ record: row, initialTab: b.tab })}
                                    sx={{
                                      textTransform: "none",
                                      fontSize: 11.5,
                                      py: 0.2,
                                      px: 1.1,
                                      minWidth: 0,
                                      borderRadius: "3px",
                                      color: b.color,
                                      borderColor: b.border,
                                      bgcolor: b.bg,
                                      "&:hover": { borderColor: b.color, bgcolor: b.bg },
                                    }}
                                  >
                                    {b.label}
                                  </Button>
                                ))}
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<EditOutlinedIcon sx={{ fontSize: 13 }} />}
                                  onClick={() => openEdit(row)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: 11.5,
                                    py: 0.2,
                                    px: 1.1,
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
                                    px: 1.1,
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
                        <TableCell colSpan={5} align="center" sx={{ py: 5, color: "#94a3b8", fontSize: 12.5 }}>
                          No {showInactive ? "inactive" : "active"} exam systems found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      )}

      <ExamSystemAssignments
        open={Boolean(manageState.record)}
        record={manageState.record}
        initialTab={manageState.initialTab}
        options={options || {}}
        saving={saving}
        onClose={() => setManageState({ record: null, initialTab: 0 })}
        onSave={(data) => save(data, manageState.record?._id)}
      />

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
