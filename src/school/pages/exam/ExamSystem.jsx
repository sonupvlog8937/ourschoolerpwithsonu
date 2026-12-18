import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Autocomplete, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, IconButton, MenuItem, Stack, Switch, TablePagination, TextField, Tooltip, Typography,
} from "@mui/material";
import { CloudUpload, DeleteOutline, EditOutlined, ManageAccounts, Save } from "@mui/icons-material";
import {
  DeleteConfirmDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable,
  ExamToolbar, themeFor, useExamResource,
} from "./examShared";
import ExamSystemAssignments from "./ExamSystemAssignments";
import { uploadExamSignature } from "../../../state/examSlice";

const RESOURCE = "system";
const STATUSES = ["Active", "Inactive"];
const FONT = 12;

const REPORT_DESIGNS = [
  "Standard (Results page summary)", "Report Card with CBSE Pattern", "Progress Report Card",
  "Modern Report Card Design", "Modern Report Card (Converted Marks)",
  "Modern Report Card (Weightage Total)", "Kids Progress Report Card", "IB Report Card",
];

export default function ExamSystem() {
  const { records, loading, saving, error, success, options, optionList, save, remove, refresh, dispatch } = useExamResource(RESOURCE);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: "Active" });
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [manageRecord, setManageRecord] = useState(null);
  const [signatureUploading, setSignatureUploading] = useState(false);

  const t = useMemo(() => themeFor("Exam System"), []);
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const uploadSignature = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { setFormError("Choose an image file for the signature"); return; }
    if (file.size > 5 * 1024 * 1024) { setFormError("Signature image must be 5 MB or smaller"); return; }
    setFormError("");
    setSignatureUploading(true);
    try {
      const url = await dispatch(uploadExamSignature(file)).unwrap();
      set("signatureImage")(url);
    } catch (uploadError) {
      setFormError(typeof uploadError === "string" ? uploadError : "Unable to upload signature image");
    } finally {
      setSignatureUploading(false);
    }
  };

  const visible = useMemo(() => records.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const subs = (r.subjectAssignments || r.subjects || []).map((s) => s.subjectName || s.subject).join(" ");
    return [r.name, r.description, r.className, r.gradingSystem, r.reportCardDesign, subs, r.status]
      .join(" ").toLowerCase().includes(search.trim().toLowerCase());
  }), [records, search, statusFilter]);
  const safePage = Math.min(page, Math.max(0, Math.ceil(visible.length / rowsPerPage) - 1));
  const paginated = visible.slice(safePage * rowsPerPage, safePage * rowsPerPage + rowsPerPage);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "", reportCardDesign: REPORT_DESIGNS[0], status: "Active", session: optionList("sessions")?.[0]?.value || "" });
    setFormError(""); setOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      name: record.name || record.className || "",
      description: record.description || "",
      reportCardDesign: record.reportCardDesign || REPORT_DESIGNS[0],
      classId: record.classId ? String(record.classId) : "",
      className: record.className || "",
      section: record.section || "",
      examType: record.examType || "",
      term: record.term || "",
      session: record.session || "",
      gradingSystemId: record.gradingSystemId ? String(record.gradingSystemId) : "",
      gradingSystem: record.gradingSystem || "",
      signatureTitle: record.signatureTitle || "",
      signatureImage: record.signatureImage || "",
      status: record.status || "Active",
    });
    setFormError(""); setOpen(true);
  };

  const submit = () => {
    setFormError("");
    if (!form.name?.trim()) { setFormError("Please enter an Exam System Name"); return; }
    const grading = optionList("gradingSystems").find((g) => g.value === form.gradingSystemId);
    save({
      ...form,
      className: form.className || "",
      gradingSystem: grading?.label || form.gradingSystem || "",
      subjects: editing?.subjects || [],
    }, editing?._id);
    setOpen(false); setForm({ status: "Active" }); setEditing(null);
  };

  const toggleStatus = (record) => save({ ...record, status: record.status === "Active" ? "Inactive" : "Active" }, record._id);

  const columns = [
    { key: "name", label: "Exam System", render: () => (r) => r.name || r.className || "Unnamed system" },
    { key: "description", label: "Description" },
    { key: "gradingSystem", label: "Grade System", render: () => (r) => r.gradingSystem || "-" },
    { key: "status", label: "Status", render: () => (r) => (
      <Stack direction="row" spacing={0.5} alignItems="center">
        <Switch size="small" checked={r.status === "Active"} onChange={() => toggleStatus(r)} inputProps={{ "aria-label": `Set ${r.name || "Exam System"} ${r.status === "Active" ? "inactive" : "active"}` }} />
        <Typography sx={{ fontSize: 10.5, color: r.status === "Active" ? "#15803d" : "#64748b" }}>{r.status || "Inactive"}</Typography>
      </Stack>
    ) },
  ];

  return (
    <>
      <ExamPageShell title="Exam System" description="Create report-card templates and configure class, subject, term and exam-type assignments." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />
        <ExamTable columns={columns} records={paginated} loading={loading} onEdit={openEdit} onDelete={setConfirmDelete} actionsLabel="Actions"
          renderActions={(record) => <Stack direction="row" spacing={0.5} justifyContent="center">
            <Tooltip title="Configure assignments" arrow><IconButton size="small" aria-label={`Configure ${record.name || record.className || "exam system"}`} onClick={() => setManageRecord(record)} sx={{ color: "#c2410c", background: "#fff7ed", borderRadius: "3px" }}><ManageAccounts sx={{ fontSize: 16 }} /></IconButton></Tooltip>
            <Tooltip title="Edit" arrow><IconButton size="small" aria-label={`Edit ${record.name || "exam system"}`} onClick={() => openEdit(record)} sx={{ color: "#2563eb", background: "#eff6ff", borderRadius: "3px" }}><EditOutlined sx={{ fontSize: 16 }} /></IconButton></Tooltip>
            <Tooltip title="Delete" arrow><IconButton size="small" aria-label={`Delete ${record.name || "exam system"}`} onClick={() => setConfirmDelete(record)} sx={{ color: "#be123c", background: "#fff1f2", borderRadius: "3px" }}><DeleteOutline sx={{ fontSize: 16 }} /></IconButton></Tooltip>
          </Stack>} />
        <TablePagination component="div" count={visible.length} page={safePage} onPageChange={(_, nextPage) => setPage(nextPage)}
          rowsPerPage={rowsPerPage} onRowsPerPageChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(0); }} rowsPerPageOptions={[5, 10, 25]}
          sx={{ borderTop: "1px solid #e2e8f0", "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": { fontSize: 11 } }} />
      </ExamPageShell>

      {/* ═══ Premium Exam System builder dialog (grs-style 3-panel) ═══ */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="lg"
        PaperProps={{ sx: { borderRadius: "3px", overflow: "hidden", boxShadow: "0 24px 60px #0f172a33" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg,#4f46e5,#06b6d4,#16a34a,#f59e0b,#ef4444,#db2777)", backgroundSize: "200% 100%", animation: "flow 6s linear infinite", "@keyframes flow": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } } }} />
        <DialogTitle sx={{ fontSize: 13.5, fontWeight: 800, color: "#fff", background: `linear-gradient(135deg, ${t.c1}, ${t.c2})`, py: 1.3 }}>
          {editing ? "Edit Exam System" : "Add Exam System"}
        </DialogTitle>
        <DialogContent dividers sx={{ background: t.tint, p: 2 }}>
          {formError ? <Alert severity="error" sx={{ mb: 2, fontSize: FONT, borderRadius: "3px" }}>{formError}</Alert> : null}

          {/* Core template settings */}
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid item xs={12} sm={6}>
              <FTextInner label="Exam System Name *" value={form.name ?? ""} onChange={set("name")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FSelectInner label="Grading System" value={form.gradingSystemId || form.gradingSystem}
                onChange={(v) => setForm((p) => ({ ...p, gradingSystemId: v, gradingSystem: optionList("gradingSystems").find((g) => g.value === v)?.label || "" }))}
                options={optionList("gradingSystems")} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={2} size="small" label="Description" value={form.description ?? ""}
                onChange={(event) => set("description")(event.target.value)} sx={{ ...useFieldSx() }} />
            </Grid>
          </Grid>

          {/* Report-card layout and signature details */}
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth size="small" label="Report Card Design" value={form.reportCardDesign || REPORT_DESIGNS[0]}
                onChange={(event) => set("reportCardDesign")(event.target.value)} sx={{ ...useFieldSx() }}>
                {REPORT_DESIGNS.map((design) => <MenuItem key={design} value={design} sx={{ fontSize: FONT }}>{design}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FSelectInner label="Exam Starting Session" value={form.session || ""} onChange={set("session")} options={optionList("sessions")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FTextInner label="Signature Title" value={form.signatureTitle ?? ""} onChange={set("signatureTitle")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack spacing={0.8}>
                <FTextInner label="Signature Image URL" value={form.signatureImage ?? ""} onChange={set("signatureImage")} />
                <Button component="label" size="small" variant="outlined" disabled={signatureUploading}
                  startIcon={signatureUploading ? <CircularProgress size={14} /> : <CloudUpload sx={{ fontSize: 15 }} />}
                  sx={{ alignSelf: "flex-start", textTransform: "none", fontSize: 11, borderColor: `${t.c1}55`, color: t.c1 }}>
                  Upload signature image
                  <input hidden type="file" accept="image/*" onChange={uploadSignature} />
                </Button>
                <Typography sx={{ fontSize: 10.5, color: "#64748b" }}>Recommended 150 × 80 px. Maximum file size 5 MB.</Typography>
                {form.signatureImage ? <Box component="img" src={form.signatureImage} alt="Signature preview" sx={{ width: 150, height: 80, objectFit: "contain", border: "1px solid #e2e8f0", borderRadius: "3px", bgcolor: "#fff" }} /> : null}
              </Stack>
            </Grid>
          </Grid>

          {/* Status */}
          <Box sx={{ mt: 1.5, maxWidth: 220 }}>
            <FSelectInner label="Status" value={form.status} onChange={set("status")} options={STATUSES} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.3 }}>
          <Button size="small" onClick={() => setOpen(false)}
            sx={{ textTransform: "none", fontSize: FONT, fontWeight: 600, color: "#64748b", borderRadius: "3px", "&:hover": { background: "#f1f5f9" } }}>
            Cancel
          </Button>
          <Button size="small" variant="contained" disableElevation disabled={saving} onClick={submit} startIcon={<Save sx={{ fontSize: 14 }} />}
            sx={{ textTransform: "none", fontSize: FONT, fontWeight: 600, borderRadius: "3px", background: `linear-gradient(135deg, ${t.c1}, ${t.c2})`, boxShadow: `0 4px 12px ${t.c1}40`, "&:hover": { transform: "translateY(-1px)", filter: "brightness(1.06)" } }}>
            {editing ? "Update" : "Save Exam System"}
          </Button>
        </DialogActions>
      </Dialog>

      <ExamSystemAssignments
        open={Boolean(manageRecord)}
        record={manageRecord}
        options={options || {}}
        saving={saving}
        onClose={() => setManageRecord(null)}
        onSave={(data) => save(data, manageRecord?._id)}
      />

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}

/* Inner field helpers (dialog-local, same styling family) */
function useFieldSx() {
  const t = themeFor("Exam System");
  return {
    "& .MuiInputBase-root": { fontSize: FONT, borderRadius: "3px", background: "#fff" },
    "& .MuiInputBase-input": { fontSize: FONT },
    "& .MuiInputLabel-root": { fontSize: FONT },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ea" },
    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: t.c1, borderWidth: 1.5 },
    "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${t.c1}1f` },
    "& .MuiInputLabel-root.Mui-focused": { color: t.c1 },
  };
}

function FSelectInner({ label, value, onChange, options }) {
  const sx = useFieldSx();
  const opts = (options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Autocomplete
      freeSolo size="small" fullWidth options={opts} sx={sx}
      getOptionLabel={(option) => (typeof option === "string" ? option : option?.label || "")}
      isOptionEqualToValue={(option, val) => (typeof val === "string" ? option?.value === val || option?.label === val : option?.value === val?.value)}
      value={(() => {
        if (value === undefined || value === null || value === "") return null;
        return opts.find((o) => o.value === value || o.label === value) || value;
      })()}
      onChange={(_, val) => {
        if (val === null) { onChange(""); return; }
        if (typeof val === "string") { onChange(val); return; }
        onChange(val.value ?? val.label);
      }}
      onInputChange={(_, val, reason) => { if (reason === "input") onChange(val); }}
      renderInput={(params) => <TextField {...params} label={label} size="small" />}
    />
  );
}
FSelectInner.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, options: PropTypes.array };

function FTextInner({ label, value, onChange }) {
  const sx = useFieldSx();
  return (
    <TextField fullWidth size="small" label={label} value={value ?? ""} sx={sx}
      onChange={(e) => onChange(e.target.value)} />
  );
}
FTextInner.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired };
