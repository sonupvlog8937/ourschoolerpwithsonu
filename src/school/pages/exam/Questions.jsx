import React, { useMemo, useRef, useState } from "react";
import {
  Alert, Box, Button, Chip, Grid, IconButton, Stack, Typography,
} from "@mui/material";
import { CloudUpload, Delete, InsertDriveFile } from "@mui/icons-material";
import {
  ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable, ExamToolbar,
  FCustomRows, FSelect, FText, DeleteConfirmDialog, cellText, getCurrentAcademicSession, useExamResource,
} from "./examShared";
import { uploadExamQuestionFile } from "../../../state/examSlice";
import { useDispatch, useSelector } from "react-redux";

const RESOURCE = "questions";
const STATUSES = ["Active", "Inactive"];
const QUESTION_TYPES = ["MCQ", "Short", "Long", "TrueFalse", "FillBlank", "Other"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function Questions() {
  const { records, loading, saving, error, success, optionList, save, remove, refresh, dispatch } = useExamResource(RESOURCE);
  const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);
  const currentSession = getCurrentAcademicSession(
    { sessions: optionList("sessions") || [] },
    allMasterSettings
  );
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: "Active", questionType: "MCQ", difficulty: "", source: "Manual" });
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);
  const reduxDispatch = useDispatch();

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const visible = useMemo(() => records.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (!search.trim()) return true;
    return ["examName", "className", "subject", "questionType", "question", "marks", "status"].map((k) => cellText(r, k)).join(" ").toLowerCase().includes(search.trim().toLowerCase());
  }), [records, search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm({ status: "Active", questionType: "MCQ", source: "Manual", image: "", fileUrl: "", session: currentSession }); setPreview(null); setUploadError(""); setFormError(""); setOpen(true); };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(""); setUploading(true);
    try {
      const res = await reduxDispatch(uploadExamQuestionFile(file)).unwrap();
      if (res?.isImage) {
        set("image")(res.url);
        setPreview(res.url);
      } else {
        set("fileUrl")(res.url);
      }
    } catch (err) {
      setUploadError(typeof err === "string" ? err : "Upload failed");
    } finally { setUploading(false); }
  };
  const openEdit = (record) => {
    setEditing(record);
    setForm({
      examName: record.examName, className: record.className, section: record.section,
      subject: record.subject, session: record.session || currentSession, questionType: record.questionType || "MCQ",
      question: record.question, options: record.options, correctAnswer: record.correctAnswer,
      marks: record.marks, difficulty: record.difficulty, source: record.source, status: record.status || "Active",
      image: record.image || "", fileUrl: record.fileUrl || "",
    });
    setPreview(record.image || null);
    setFormError(""); setOpen(true);
  };

  const submit = () => {
    setFormError("");
    if (!form.examName || !form.question) { setFormError("Exam Name and Question are required"); return; }
    save({ ...form }, editing?._id);
    setOpen(false); setForm({ status: "Active", questionType: "MCQ" }); setEditing(null);
  };

  const columns = [
    { key: "examName", label: "Exam" },
    { key: "className", label: "Class" },
    { key: "subject", label: "Subject" },
    { key: "questionType", label: "Type" },
    { key: "question", label: "Question", render: (rec) => (r) => (r.question || "").length > 60 ? `${r.question.slice(0, 60)}…` : (r.question || "-") },
    { key: "marks", label: "Marks" },
    { key: "difficulty", label: "Difficulty" },
    { key: "status", label: "Status" },
  ];

  return (
    <>
      <ExamPageShell title="Upload Questions" description="Question bank for online exams — add questions manually or via Excel import." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />
        <ExamTable columns={columns} records={visible} loading={loading} onEdit={openEdit} onDelete={setConfirmDelete} />
      </ExamPageShell>

      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Question" : "Add Question"} onSubmit={submit} saving={saving} error={formError}>
        <FText label="Exam Name" required value={form.examName ?? ""} onChange={set("examName")} />
        <FSelect label="Class" value={form.className} onChange={set("className")} options={optionList("classes")} />
        <FSelect label="Section" value={form.section} onChange={set("section")} options={optionList("sections")} />
        <FSelect label="Subject" value={form.subject} onChange={set("subject")} options={optionList("subjects")} />
        <FSelect label="Session" value={form.session} onChange={set("session")} options={optionList("sessions")} />
        <FSelect label="Question Type" value={form.questionType} onChange={set("questionType")} options={QUESTION_TYPES} />
        <FText label="Question" required multiline rows={2} value={form.question ?? ""} onChange={set("question")} />
        {form.questionType === "MCQ" ? (
          <FCustomRows label="Options" rows={form.options} onChange={set("options")} columns={[
            { key: "text", label: "Option", type: "text" },
            { key: "isCorrect", label: "Correct (true/false)", type: "text" },
          ]} />
        ) : null}
        <FText label="Correct Answer" value={form.correctAnswer ?? ""} onChange={set("correctAnswer")} />
        <Grid item xs={12}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.5 }}>Question Image / File</Typography>
          <input ref={fileRef} type="file" accept="image/*,.pdf,.doc,.docx" hidden onChange={handleFile} />
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button size="small" variant="outlined" startIcon={<CloudUpload />} disabled={uploading} onClick={() => fileRef.current?.click()}
              sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600 }}>
              {uploading ? "Uploading…" : "Upload Image / File"}
            </Button>
            {preview ? (
              <Box sx={{ position: "relative", width: 56, height: 56, borderRadius: "3px", overflow: "hidden", border: "1px solid #e2e8f0" }}>
                <img src={preview} alt="question" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <IconButton size="small" onClick={() => { set("image")(""); setPreview(null); }}
                  sx={{ position: "absolute", top: 0, right: 0, bgcolor: "rgba(255,255,255,.85)", p: 0.25 }}>
                  <Delete sx={{ fontSize: 12 }} />
                </IconButton>
              </Box>
            ) : null}
            {form.fileUrl && !preview ? (
              <Chip size="small" icon={<InsertDriveFile />} label="File attached" onDelete={() => set("fileUrl")("")} />
            ) : null}
          </Stack>
          {uploadError ? <Alert severity="error" sx={{ mt: 1, fontSize: 11.5 }}>{uploadError}</Alert> : null}
          <Typography sx={{ fontSize: 10.5, color: "#94a3b8", mt: 0.5 }}>Image (PNG/JPG) ya file (PDF/DOC) — max 10 MB</Typography>
        </Grid>
        <FText label="Marks" type="number" value={form.marks ?? 1} onChange={set("marks")} />
        <FSelect label="Difficulty" value={form.difficulty} onChange={set("difficulty")} options={DIFFICULTIES} />
        <FSelect label="Source" value={form.source} onChange={set("source")} options={["Manual", "Excel"]} />
        <FSelect label="Status" value={form.status} onChange={set("status")} options={STATUSES} />
      </ExamFormDialog>

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
