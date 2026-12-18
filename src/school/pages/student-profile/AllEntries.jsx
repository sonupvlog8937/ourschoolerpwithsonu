import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { Add, CheckCircle, Delete, Description, Edit, ListAlt, Refresh, ReportProblem, Search, Send, Visibility } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearStudentProfileNotice, createStudentProfile, deleteStudentProfile, fetchProfileStats, fetchProfileStudents, fetchStudentProfile, updateStudentProfile } from "../../../state/studentProfileSlice";
import { accents, ActionIcon, ConfirmDialog, DetailItem, EmptyRow, entryStatuses, FilterChips, findStudent, FormText, Notice, PageCard, rowIn, SelectField, SnoCell, StatCard, StatusChip, StudentAvatar, studentLabel, TableWrap, TagChip, tagColor } from "./shared";

const emptyForm = { studentId: "", studentName: "", className: "", section: "", eventId: "", eventName: "", pillarName: "", month: "", description: "", evidenceUrl: "", status: "Submitted" };

export function EntryFormDialog({ open, onClose, students, events, editing, onSubmit, saving }) {
  const [form, setForm] = useState(emptyForm);
  useEffect(() => { if (open) setForm(editing ? { ...emptyForm, ...(editing.data || {}), status: editing.status || "Submitted" } : emptyForm); }, [open, editing]);
  const pickStudent = (id) => { const s = students.find((x) => x.id === id); setForm({ ...form, studentId: id, studentName: s?.name || "", className: s?.className || "", section: s?.section || "" }); };
  const pickEvent = (id) => { const e = events.find((x) => x._id === id); const d = e?.data || {}; setForm({ ...form, eventId: id, eventName: d.eventName || "", pillarName: d.pillarName || "", month: d.month || "" }); };
  const valid = form.studentId && form.eventName;
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{editing ? "Edit Entry" : "Add Entry"}</DialogTitle>
      <DialogContent>
        <SelectField label="Student *" value={form.studentId} onChange={(e) => pickStudent(e.target.value)} sx={{ mt: 1 }}>
          <MenuItem value="">Select student</MenuItem>
          {students.map((s) => <MenuItem key={s.id} value={s.id}>{studentLabel(s)}</MenuItem>)}
        </SelectField>
        <SelectField label="Event *" value={form.eventId} onChange={(e) => pickEvent(e.target.value)} sx={{ mt: 2 }}>
          <MenuItem value="">Select event</MenuItem>
          {events.filter((e) => e.status !== "Inactive").map((e) => <MenuItem key={e._id} value={e._id}>{e.data?.eventName} · {e.data?.month}</MenuItem>)}
        </SelectField>
        <FormText label="Description / Reflection" field="description" form={form} setForm={setForm} multiline minRows={3} sx={{ mt: 2 }} />
        <FormText label="Evidence URL (certificate / photo link)" field="evidenceUrl" form={form} setForm={setForm} sx={{ mt: 2 }} />
        <SelectField label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} sx={{ mt: 2 }}>
          {entryStatuses.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </SelectField>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Cancel</Button><Button variant="contained" disabled={saving || !valid} onClick={() => { onSubmit(form); onClose(); }}>Submit</Button></DialogActions>
    </Dialog>
  );
}

export default function AllEntries() {
  const dispatch = useDispatch();
  const { byResource, students, stats, loading, saving, error, success } = useSelector((state) => state.studentProfile);
  const records = byResource["entry"] || [];
  const events = byResource["event-master"] || [];
  const entryStats = stats["entry"] || { total: records.length, byStatus: {} };
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "entry" }));
    dispatch(fetchStudentProfile({ resource: "event-master" }));
    dispatch(fetchProfileStudents());
    dispatch(fetchProfileStats("entry"));
  }, [dispatch]);

  const filtered = useMemo(() => records.filter((r) => {
    if (statusFilter && (r.status || "Submitted") !== statusFilter) return false;
    if (search) {
      const hay = `${r.data?.studentName || ""} ${r.data?.eventName || ""} ${r.data?.pillarName || ""}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  }), [records, statusFilter, search]);

  // Stats tabhi refresh hote hain jab save/delete poora ho jaye (pehle turant fetch hota tha, to purane numbers aate the)
  const refreshStats = () => dispatch(fetchProfileStats("entry"));
  const submit = (form) => {
    const job = editing
      ? dispatch(updateStudentProfile({ resource: "entry", id: editing._id, data: { ...form, status: form.status } }))
      : dispatch(createStudentProfile({ resource: "entry", data: { ...form, status: form.status || "Submitted" } }));
    Promise.resolve(job).then(refreshStats);
  };
  const confirmDelete = () => {
    Promise.resolve(dispatch(deleteStudentProfile({ resource: "entry", id: deleting._id }))).then(refreshStats);
    setDeleting(null);
  };

  const byStatus = entryStats.byStatus || {};
  return (
    <PageCard
      title="All Student Entries"
      subtitle="View all student profile entries across classes and months"
      icon={Description}
      accent={accents.entries}
      actions={<>
        <TextField size="small" placeholder="Search student / event" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 220 }} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => { dispatch(fetchStudentProfile({ resource: "entry" })); dispatch(fetchProfileStats("entry")); }}>Refresh</Button>
        <Button variant="contained" color="cta" startIcon={<Add />} onClick={() => { setEditing(null); setOpen(true); }}>Add Entry</Button>
      </>}
    >
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid item xs={6} sm={3}><StatCard label="Total" value={entryStats.total} color="#4f46e5" icon={ListAlt} delay={0} /></Grid>
        <Grid item xs={6} sm={3}><StatCard label="Submitted" value={(byStatus.Submitted || 0) + (byStatus.Draft || 0)} color="#0ea5e9" icon={Send} delay={70} /></Grid>
        <Grid item xs={6} sm={3}><StatCard label="Verified" value={byStatus.Verified || 0} color="#16a34a" icon={CheckCircle} delay={140} /></Grid>
        <Grid item xs={6} sm={3}><StatCard label="Sent Back / Rejected" value={(byStatus["Sent Back"] || 0) + (byStatus.Rejected || 0)} color="#dc2626" icon={ReportProblem} delay={210} /></Grid>
      </Grid>
      <FilterChips options={["", ...entryStatuses]} value={statusFilter} onChange={setStatusFilter} counts={{ __all: entryStats.total, ...byStatus }} />
      <TableWrap loading={loading}>
        <Table size="small">
          <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Student</TableCell><TableCell>Event</TableCell><TableCell>Pillar</TableCell><TableCell>Month</TableCell><TableCell>Description</TableCell><TableCell>Status</TableCell><TableCell>Submitted</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {filtered.length ? filtered.map((record, index) => {
              const d = record.data || {};
              const student = findStudent(students, record);
              return (
                <TableRow key={record._id} hover sx={rowIn(index)}>
                  <SnoCell n={index + 1} />
                  <TableCell><Stack direction="row" spacing={1.25} alignItems="center"><StudentAvatar student={student} size={30} /><Box><Typography variant="body2" fontWeight={600} sx={{ color: "text.primary" }}>{d.studentName || student.name}</Typography><Typography variant="caption" color="text.secondary">{[d.className || student.className, d.section || student.section].filter(Boolean).join("-") || "-"}</Typography></Box></Stack></TableCell>
                  <TableCell>{d.eventName || "-"}</TableCell>
                  <TableCell>{d.pillarName ? <TagChip label={d.pillarName} color={tagColor(d.pillarName)} /> : "-"}</TableCell>
                  <TableCell>{d.month || "-"}</TableCell>
                  <TableCell sx={{ maxWidth: 220 }}><Typography variant="body2" noWrap>{d.description || "-"}</Typography>{d.evidenceUrl && <Typography variant="caption" component="a" href={d.evidenceUrl} target="_blank" rel="noreferrer" color="primary" sx={{ textDecoration: "none", fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>Evidence link</Typography>}</TableCell>
                  <TableCell><StatusChip status={record.status || "Submitted"} /></TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{record.createdAt ? new Date(record.createdAt).toLocaleDateString() : "-"}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <ActionIcon title="View" onClick={() => setViewing(record)}><Visibility fontSize="small" /></ActionIcon>
                    <ActionIcon title="Edit" color="primary" onClick={() => { setEditing(record); setOpen(true); }}><Edit fontSize="small" /></ActionIcon>
                    <ActionIcon title="Delete" color="error" onClick={() => setDeleting(record)}><Delete fontSize="small" /></ActionIcon>
                  </TableCell>
                </TableRow>
              );
            }) : <EmptyRow colSpan={9} message="No entries found" />}
          </TableBody>
        </Table>
      </TableWrap>
      <EntryFormDialog open={open} onClose={() => setOpen(false)} students={students} events={events} editing={editing} onSubmit={submit} saving={saving} />
      <Dialog open={!!viewing} onClose={() => setViewing(null)} fullWidth maxWidth="sm">
        <DialogTitle>Entry Details</DialogTitle>
        <DialogContent>
          {viewing && (
            <Grid container spacing={2.25}>
              <Grid item xs={6}><DetailItem label="Student">{viewing.data?.studentName}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Status"><StatusChip status={viewing.status || "Submitted"} /></DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Event">{viewing.data?.eventName}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Month">{viewing.data?.month}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Pillar">{viewing.data?.pillarName}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Submitted">{viewing.createdAt ? new Date(viewing.createdAt).toLocaleString() : "-"}</DetailItem></Grid>
              <Grid item xs={12}><DetailItem label="Description">{viewing.data?.description}</DetailItem></Grid>
              {viewing.data?.evidenceUrl && <Grid item xs={12}><DetailItem label="Evidence"><Typography component="a" variant="body1" href={viewing.data.evidenceUrl} target="_blank" rel="noreferrer" color="primary" sx={{ wordBreak: "break-all" }}>{viewing.data.evidenceUrl}</Typography></DetailItem></Grid>}
            </Grid>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setViewing(null)}>Close</Button></DialogActions>
      </Dialog>
      <ConfirmDialog open={!!deleting} title="Delete entry?" message={`The entry for "${deleting?.data?.studentName || "this student"}" will be permanently removed. This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      <Notice error={error} success={success} onClose={() => dispatch(clearStudentProfileNotice())} />
    </PageCard>
  );
}