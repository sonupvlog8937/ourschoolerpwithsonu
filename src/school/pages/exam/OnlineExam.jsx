import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Drawer,
  IconButton,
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
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import {
  DeleteConfirmDialog,
  ExamNotices,
  getCurrentAcademicSession,
  useExamResource,
} from "./examShared";
import { uploadExamQuestionFile } from "../../../state/examSlice";
import { useSelector } from "react-redux";

const RESOURCE = "online-exam";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

const EMPTY_FORM = {
  title: "",
  session: "",
  classId: "",
  className: "",
  section: "",
  subject: "",
  fileUrl: "",
  fileName: "",
};

export default function OnlineExam() {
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

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [uploading, setUploading] = useState(false);

  const [classDraft, setClassDraft] = useState("");
  const [appliedClass, setAppliedClass] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const classOptions = useMemo(() => optionList("classes") || [], [optionList]);
  const sectionOptions = useMemo(() => optionList("sections") || [], [optionList]);
  const subjectOptions = useMemo(() => optionList("subjects") || [], [optionList]);
  const formSubjects = useMemo(() => {
    const cls = classOptions.find((c) => c.value === form.classId || c.label === form.className);
    if (!cls || !cls.subjectIds?.length) return subjectOptions;
    const filtered = subjectOptions.filter((s) => cls.subjectIds.includes(s.id));
    return filtered.length ? filtered : subjectOptions;
  }, [classOptions, subjectOptions, form.classId, form.className]);

  const visibleRecords = useMemo(() => {
    if (!appliedClass) return records || [];
    const clsLabel = classOptions.find((c) => c.value === appliedClass)?.label || appliedClass;
    return (records || []).filter((r) => r.className === clsLabel || r.className === appliedClass);
  }, [records, appliedClass, classOptions]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, session: currentSession });
    setFormError("");
    setDrawerOpen(true);
  };

  const openEdit = (rec) => {
    const matchedClass = classOptions.find((c) => c.label === rec.className || c.value === rec.className);
    setEditing(rec);
    setForm({
      title: rec.title || "",
      session: rec.session || currentSession,
      classId: matchedClass?.value || "",
      className: rec.className || "",
      section: rec.section || "",
      subject: rec.subject || "",
      fileUrl: rec.fileUrl || "",
      fileName: rec.fileUrl ? rec.fileUrl.split("/").pop() : "",
    });
    setFormError("");
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Max file size is 5MB.");
      return;
    }
    setFormError("");
    setUploading(true);
    try {
      const url = await dispatch(uploadExamQuestionFile(file)).unwrap();
      setForm((prev) => ({ ...prev, fileUrl: url, fileName: file.name }));
    } catch (err) {
      setFormError(typeof err === "string" ? err : "Unable to upload question file");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const title = String(form.title || "").trim();
    const classLabel = classOptions.find((c) => c.value === form.classId)?.label || form.className;
    if (!title) { setFormError("Exam Name is required."); return; }
    if (!classLabel) { setFormError("Please select Class."); return; }
    if (!form.section) { setFormError("Please select Section."); return; }
    if (!form.subject) { setFormError("Please select Subject."); return; }

    await save(
      {
        title,
        className: classLabel,
        section: form.section,
        subject: form.subject,
        fileUrl: form.fileUrl || "",
        session: form.session || editing?.session || currentSession,
        status: editing?.status || "Active",
      },
      editing?._id
    );
    handleCloseDrawer();
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await save({ ...rec, status: nextStatus }, rec._id);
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
          <Typography
            sx={{
              background: "linear-gradient(90deg,#0d9488,#6366f1)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
              fontSize: 14,
              letterSpacing: 0.4,
              textTransform: "uppercase",
              mb: 2.5,
            }}
          >
            Upload Questions
          </Typography>

          {/* Filter + Add Questions Row */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1.5}
            sx={{ mb: 2.5 }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ xs: "stretch", sm: "center" }}>
              <TextField
                select
                size="small"
                value={classDraft}
                onChange={(e) => setClassDraft(e.target.value)}
                SelectProps={{ displayEmpty: true }}
                sx={{ minWidth: { xs: "100%", sm: 230 }, "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
              >
                <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Class</MenuItem>
                {classOptions.map((c) => (
                  <MenuItem key={c.value} value={c.value} sx={{ fontSize: 12.5 }}>
                    {c.label}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                variant="contained"
                onClick={() => setAppliedClass(classDraft)}
                sx={{
                  background: "linear-gradient(90deg,#f97316,#f59e0b)",
                  textTransform: "none",
                  fontSize: 12.5,
                  fontWeight: 600,
                  px: 2.5,
                  height: 38,
                  borderRadius: "4px",
                }}
              >
                Search
              </Button>
            </Stack>

            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={openCreate}
              sx={{
                background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                textTransform: "none",
                fontSize: 12.5,
                fontWeight: 600,
                px: 2.25,
                height: 38,
                borderRadius: "4px",
                alignSelf: { xs: "flex-start", sm: "auto" },
              }}
            >
              Add Questions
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
              sx={{ border: "1px solid #e6e8f0", borderRadius: "4px", overflowX: "auto" }}
            >
              <Table size="small" sx={{ minWidth: 640 }}>
                <TableHead>
                  <TableRow sx={{ background: "linear-gradient(90deg,#f4f5ff,#f0fdfa)" }}>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Exam Name</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Download Question</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleRecords.length > 0 ? (
                    visibleRecords.map((row, idx) => {
                      const isActive = (row.status || "Active") === "Active";
                      const dot = ACCENTS[idx % ACCENTS.length];
                      return (
                        <TableRow key={row._id} hover sx={{ "&:hover": { bgcolor: "#f8fafc" } }}>
                          <TableCell sx={{ fontSize: 12.5, fontWeight: 600, color: "#1e293b" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: dot, flexShrink: 0 }} />
                              <Box>
                                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#1e293b" }}>{row.title}</Typography>
                                {(row.className || row.subject) ? (
                                  <Typography sx={{ fontSize: 11, color: "#64748b" }}>
                                    {[row.className, row.section, row.subject].filter(Boolean).join(" • ")}
                                  </Typography>
                                ) : null}
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            {row.fileUrl ? (
                              <Button
                                size="small"
                                variant="outlined"
                                component="a"
                                href={row.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                startIcon={<DownloadIcon sx={{ fontSize: 14 }} />}
                                sx={{
                                  textTransform: "none",
                                  fontSize: 11.5,
                                  borderRadius: "3px",
                                  color: "#0d9488",
                                  borderColor: "#99f6e4",
                                  bgcolor: "#f0fdfa",
                                }}
                              >
                                Download
                              </Button>
                            ) : (
                              <Typography sx={{ fontSize: 12, color: "#94a3b8" }}>No file</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Switch
                              size="small"
                              checked={isActive}
                              onChange={() => handleToggleStatus(row)}
                              sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#10b981", opacity: 1 },
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.75}>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<EditOutlinedIcon sx={{ fontSize: 13 }} />}
                                onClick={() => openEdit(row)}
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
                      <TableCell colSpan={4} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                        <Stack alignItems="center" spacing={0.75}>
                          <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                          <Typography sx={{ fontSize: 12.5 }}>No Data</Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Right-Side Drawer: Create Question */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={handleCloseDrawer}
        PaperProps={{ sx: { width: { xs: "100%", sm: 420 }, display: "flex", flexDirection: "column" } }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)" }} />
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.5, py: 1.75, borderBottom: "1px solid #e2e8f0" }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
            {editing ? "Edit Question" : "Create Question"}
          </Typography>
          <IconButton size="small" onClick={handleCloseDrawer}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>

        <Box component="form" onSubmit={handleSubmit} sx={{ p: 2.5, flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
          {formError ? <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>{formError}</Alert> : null}

          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
            <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Exam Name
          </Typography>
          <TextField
            fullWidth
            size="small"
            placeholder="Enter Exam Name"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 13 } }}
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
            sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 13 } }}
          >
            {(optionList("sessions") || []).map((session) => (
              <MenuItem key={session.value} value={session.value} sx={{ fontSize: 12.5 }}>
                {session.label}
              </MenuItem>
            ))}
          </TextField>

          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
            <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Class
          </Typography>
          <TextField
            select
            fullWidth
            size="small"
            value={form.classId}
            onChange={(e) => {
              const id = e.target.value;
              const cls = classOptions.find((c) => c.value === id);
              setForm((p) => ({ ...p, classId: id, className: cls?.label || "", subject: "" }));
            }}
            SelectProps={{ displayEmpty: true }}
            sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 13 } }}
          >
            <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Class</MenuItem>
            {classOptions.map((c) => (
              <MenuItem key={c.value} value={c.value} sx={{ fontSize: 12.5 }}>{c.label}</MenuItem>
            ))}
          </TextField>

          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
            <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Section
          </Typography>
          <TextField
            select
            fullWidth
            size="small"
            value={form.section}
            onChange={(e) => setForm((p) => ({ ...p, section: e.target.value }))}
            SelectProps={{ displayEmpty: true }}
            sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 13 } }}
          >
            <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Section</MenuItem>
            {sectionOptions.map((s) => (
              <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12.5 }}>{s.label}</MenuItem>
            ))}
          </TextField>

          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
            <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Subject
          </Typography>
          <TextField
            select
            fullWidth
            size="small"
            value={form.subject}
            onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
            SelectProps={{ displayEmpty: true }}
            sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 13 } }}
          >
            <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Subject</MenuItem>
            {formSubjects.map((s) => (
              <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12.5 }}>{s.label}</MenuItem>
            ))}
          </TextField>

          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
            Upload File:
          </Typography>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
            <Button
              component="label"
              size="small"
              variant="outlined"
              disabled={uploading}
              sx={{ textTransform: "none", fontSize: 12, borderRadius: "4px", color: "#334155", borderColor: "#cbd5e1", bgcolor: "#f8fafc" }}
            >
              {uploading ? "Uploading..." : "Choose File"}
              <input hidden type="file" accept=".pdf,.doc,.docx,image/*" onChange={handleFileChange} />
            </Button>
            <Typography sx={{ fontSize: 12, color: "#64748b" }}>
              {form.fileName || "No file chosen"}
            </Typography>
          </Stack>
          <Typography sx={{ fontSize: 11, color: "#64748b", mt: 0.75 }}>
            Max file size: 5MB
          </Typography>

          <Box sx={{ mt: "auto", pt: 2.5, borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "flex-end", gap: 1 }}>
            <Button type="button" variant="outlined" onClick={handleCloseDrawer} sx={{ textTransform: "none", fontSize: 12.5, color: "#64748b", borderColor: "#cbd5e1" }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving || uploading}
              sx={{ background: "linear-gradient(90deg,#6366f1,#8b5cf6)", textTransform: "none", fontSize: 12.5, fontWeight: 600, px: 2.5 }}
            >
              {saving ? "Saving..." : editing ? "Update" : "Submit"}
            </Button>
          </Box>
        </Box>
      </Drawer>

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
