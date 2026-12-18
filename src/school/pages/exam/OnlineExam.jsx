import React, { useMemo, useRef, useState } from "react";
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from "@mui/material";
import { CloudUpload, Close, Delete, Edit, FilterAltOutlined, InsertDriveFile, Visibility } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import {
  ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable, ExamToolbar, FDate, FSelect, FText, DeleteConfirmDialog, cellText, fmtDate, useExamResource
} from "./examShared";
import { uploadExamQuestionFile } from "../../../state/examSlice";

const RESOURCE = "online-exam";
const STATUSES = ["Active","Inactive"];
const FIXED = { statuses: STATUSES, examResults: ["Pass","Fail","Absent"] };

export default function OnlineExam() {
  const { records, loading, saving, error, success, optionList, save, remove, refresh, dispatch } = useExamResource(RESOURCE);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: "Active" });
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [preview, setPreview] = useState(null);
  const [viewRecord, setViewRecord] = useState(null);
  const [fullImage, setFullImage] = useState(null);
  const fileRef = useRef(null);
  const reduxDispatch = useDispatch();

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const classOptions = useMemo(() => {
    const map = new Map();
    optionList("classes").forEach((c) => map.set(c.value, c.label));
    records.forEach((r) => { if (r.className) map.set(r.className, r.className); });
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [optionList, records]);

  const visible = useMemo(() => {
    const selected = classOptions.find((c) => c.value === classFilter);
    const classMatch = selected ? [selected.value, selected.label] : [classFilter];
    return records.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (classFilter && !classMatch.includes(r.className) && r.className !== classFilter && r.classId !== classFilter) return false;
      if (!search.trim()) return true;
      return ["title","examType","className","section","session","date","duration","totalMarks","status"].map((k) => cellText(r, k)).join(" ").toLowerCase().includes(search.trim().toLowerCase());
    });
  }, [records, search, statusFilter, classFilter, classOptions]);

  const openCreate = () => { setEditing(null); setForm({ status: "Active", image: "", fileUrl: "" }); setPreview(null); setUploadError(""); setFormError(""); setOpen(true); };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(""); setUploading(true);
    try {
      const res = await reduxDispatch(uploadExamQuestionFile(file)).unwrap();
      if (res?.isImage) { set("image")(res.url); setPreview(res.url); }
      else set("fileUrl")(res.url);
    } catch (err) {
      setUploadError(typeof err === "string" ? err : "Upload failed");
    } finally { setUploading(false); }
  };
  const openEdit = (record) => {
    setEditing(record);
    setForm({ title: record.title, examType: record.examType, classId: record.classId, className: record.className, section: record.section, session: record.session, date: record.date?.slice(0, 10), duration: record.duration, totalMarks: record.totalMarks, link: record.link, image: record.image || "", fileUrl: record.fileUrl || "", status: record.status || "Active" });
    setPreview(record.image || null);
    setUploadError(""); setFormError(""); setOpen(true);
  };

  const submit = () => {
    setFormError("");
    if ((form.title === undefined || form.title === null || form.title === "" || (Array.isArray(form.title) && !form.title.length))) { setFormError("Please fill all required fields"); return; }
    const className = optionList("classes").find((c) => c.value === form.classId)?.label || form.className || "";
    save({ ...form, className }, editing?._id);
    setOpen(false); setForm({ status: "Active" }); setEditing(null);
  };

  const columns = [
    { key: "title", label: "Title" },
    { key: "examType", label: "Exam Type" },
    { key: "className", label: "Class Name" },
    { key: "section", label: "Section" },
    { key: "session", label: "Session" },
    { key: "date", label: "Date" },
    { key: "duration", label: "Duration" },
    { key: "totalMarks", label: "Total Marks" },
    { key: "status", label: "Status" },
  ];

  return (
    <>
      <ExamPageShell title="Online Exam" description="Configure online exams with links, duration and total marks." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES}>
          <FilterAltOutlined sx={{ fontSize: 17, color: "#64748b" }} />
          <TextField select size="small" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}
            SelectProps={{ displayEmpty: true }}
            sx={{ minWidth: 180, "& .MuiInputBase-root": { fontSize: 12, height: 36, borderRadius: "3px" } }}>
            <MenuItem value="" sx={{ fontSize: 12 }}>All Classes</MenuItem>
            {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: 12 }}>{c.label}</MenuItem>)}
          </TextField>
          {classFilter ? <Button size="small" onClick={() => setClassFilter("")} sx={{ fontSize: 11, textTransform: "none", fontWeight: 700 }}>Clear</Button> : null}
        </ExamToolbar>
        <ExamTable columns={columns} records={visible} loading={loading} onEdit={openEdit} onDelete={setConfirmDelete}
          renderActions={(record) => (
            <>
              <Tooltip title="View" arrow>
                <IconButton size="small" onClick={() => (record.image ? setFullImage(record.image) : setViewRecord(record))}
                  sx={{ mr: 0.6, color: "#0d9488", background: "#f0fdfa", borderRadius: "3px", "&:hover": { background: "#0d9488", color: "#fff" } }}>
                  <Visibility sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Edit" arrow>
                <IconButton size="small" onClick={() => openEdit(record)}
                  sx={{ mr: 0.6, color: "#2563eb", background: "#eff6ff", borderRadius: "3px", "&:hover": { background: "#2563eb", color: "#fff" } }}>
                  <Edit sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete" arrow>
                <IconButton size="small" onClick={() => setConfirmDelete(record)}
                  sx={{ color: "#e11d48", background: "#fff1f2", borderRadius: "3px", "&:hover": { background: "#e11d48", color: "#fff" } }}>
                  <Delete sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            </>
          )} />
      </ExamPageShell>

      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Online Exam" : "Add Online Exam"} onSubmit={submit} saving={saving} error={formError}>
        <FText label="Exam Title" required value={form.title ?? ""} onChange={set("title")} />
        <FSelect label="Exam Type" value={form.examType} onChange={set("examType")} options={optionList("examTypes")} />
        <FSelect label="Class" value={form.classId} onChange={set("classId")} options={optionList("classes")} />
        <FSelect label="Section" value={form.section} onChange={set("section")} options={optionList("sections")} />
        <FSelect label="Session" value={form.session} onChange={set("session")} options={optionList("sessions")} />
        <FDate label="Date" value={form.date} onChange={set("date")} />
        <FText label="Duration (min)" type="number" value={form.duration} onChange={set("duration")} />
        <FText label="Total Marks" type="number" value={form.totalMarks} onChange={set("totalMarks")} />
        <Grid item xs={12}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.5 }}>Exam File / Image / PDF</Typography>
          <input ref={fileRef} type="file" accept="image/*,.pdf,.doc,.docx" hidden onChange={handleFile} />
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button size="small" variant="outlined" startIcon={<CloudUpload />} disabled={uploading} onClick={() => fileRef.current?.click()}
              sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600 }}>
              {uploading ? "Uploading…" : "Upload Image / PDF / File"}
            </Button>
            {preview ? (
              <Box sx={{ position: "relative", width: 56, height: 56, borderRadius: "3px", overflow: "hidden", border: "1px solid #e2e8f0" }}>
                <img src={preview} alt="exam" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
        <FSelect label="Status" value={form.status} onChange={set("status")} options={FIXED.statuses} />
      </ExamFormDialog>

      {/* view details dialog */}
      <Dialog open={Boolean(viewRecord)} onClose={() => setViewRecord(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800 }}>Exam Details</DialogTitle>
        <DialogContent dividers>
          {viewRecord ? (
            <Grid container spacing={1.5}>
              {[
                ["Exam Title", viewRecord.title],
                ["Exam Type", viewRecord.examType],
                ["Class", viewRecord.className],
                ["Section", viewRecord.section],
                ["Session", viewRecord.session],
                ["Date", fmtDate(viewRecord.date)],
                ["Duration", viewRecord.duration ? `${viewRecord.duration} min` : "-"],
                ["Total Marks", viewRecord.totalMarks ?? "-"],
                ["Status", viewRecord.status],
              ].map(([label, value]) => (
                <Grid item xs={6} key={label}>
                  <Typography sx={{ fontSize: 10.5, color: "#64748b", fontWeight: 600 }}>{label}</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>{value || "-"}</Typography>
                </Grid>
              ))}
              {viewRecord.image ? (
                <Grid item xs={12}>
                  <Typography sx={{ fontSize: 10.5, color: "#64748b", fontWeight: 600, mb: 0.5 }}>Image — click to view full size</Typography>
                  <Box component="img" src={viewRecord.image} alt="exam" onClick={() => setFullImage(viewRecord.image)}
                    sx={{ width: "100%", borderRadius: "3px", border: "1px solid #e2e8f0", cursor: "zoom-in", "&:hover": { opacity: 0.9 } }} />
                </Grid>
              ) : null}
              {viewRecord.fileUrl ? (
                <Grid item xs={12}>
                  <Typography sx={{ fontSize: 10.5, color: "#64748b", fontWeight: 600, mb: 0.5 }}>Attached File</Typography>
                  <Button size="small" variant="outlined" startIcon={<InsertDriveFile />} component="a" href={viewRecord.fileUrl} target="_blank" rel="noreferrer"
                    sx={{ textTransform: "none", fontSize: 11.5 }}>Open File</Button>
                </Grid>
              ) : null}
              {viewRecord.link ? (
                <Grid item xs={12}>
                  <Typography sx={{ fontSize: 10.5, color: "#64748b", fontWeight: 600, mb: 0.5 }}>Link</Typography>
                  <Button size="small" variant="outlined" component="a" href={viewRecord.link} target="_blank" rel="noreferrer"
                    sx={{ textTransform: "none", fontSize: 11.5 }}>Open Link</Button>
                </Grid>
              ) : null}
            </Grid>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setViewRecord(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* full-size image viewer */}
      <Dialog open={Boolean(fullImage)} onClose={() => setFullImage(null)} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          Exam Image
          <IconButton size="small" onClick={() => setFullImage(null)}><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2, textAlign: "center" }}>
          {fullImage ? <Box component="img" src={fullImage} alt="exam full" sx={{ maxWidth: "100%", maxHeight: "75vh", borderRadius: "3px" }} /> : null}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
