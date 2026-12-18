import React, { useEffect, useMemo, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { Add, Delete, Edit, Label, Refresh, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearStudentProfileNotice, createStudentProfile, deleteStudentProfile, fetchStudentProfile, updateStudentProfile } from "../../../state/studentProfileSlice";
import { accents, ActionIcon, ConfirmDialog, EmptyRow, FormText, levelColors, levels, Notice, PageCard, rowIn, SelectField, SnoCell, StatusChip, TableWrap, TagChip } from "./shared";

const emptyForm = { name: "", level: "School", description: "", status: "Active" };

export default function EventTypes() {
  const dispatch = useDispatch();
  const { byResource, loading, saving, error, success } = useSelector((state) => state.studentProfile);
  const records = byResource["event-type"] || [];
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  useEffect(() => { dispatch(fetchStudentProfile({ resource: "event-type" })); }, [dispatch]);

  const filtered = useMemo(() => records.filter((r) => !search || (r.data?.name || "").toLowerCase().includes(search.toLowerCase()) || (r.data?.description || "").toLowerCase().includes(search.toLowerCase())), [records, search]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (record) => { setEditing(record); setForm({ name: record.data?.name || "", level: record.data?.level || "School", description: record.data?.description || "", status: record.status || "Active" }); setOpen(true); };
  const save = () => {
    const payload = { ...form };
    if (editing) dispatch(updateStudentProfile({ resource: "event-type", id: editing._id, data: payload }));
    else dispatch(createStudentProfile({ resource: "event-type", data: payload }));
    setOpen(false);
  };
  const confirmDelete = () => { dispatch(deleteStudentProfile({ resource: "event-type", id: deleting._id })); setDeleting(null); };

  return (
    <PageCard
      title="Event Types"
      subtitle="Configure event types like Competition, Service, Project, etc. The School CV gives more weight to higher levels."
      icon={Label}
      accent={accents.eventTypes}
      actions={<>
        <TextField size="small" placeholder="Search types" value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchStudentProfile({ resource: "event-type" }))}>Refresh</Button>
        <Button variant="contained" color="cta" startIcon={<Add />} onClick={openAdd}>Add Event Type</Button>
      </>}
    >
      <TableWrap loading={loading}>
        <Table size="small">
          <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Event Type</TableCell><TableCell>Description</TableCell><TableCell>Level</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {filtered.length ? filtered.map((record, index) => {
              const level = record.data?.level || "School";
              return (
                <TableRow key={record._id} hover sx={rowIn(index)}>
                  <SnoCell n={index + 1} />
                  <TableCell><strong>{record.data?.name}</strong></TableCell>
                  <TableCell sx={{ maxWidth: 360, color: "text.secondary" }}>{record.data?.description || "-"}</TableCell>
                  <TableCell><TagChip label={level} color={levelColors[level]} /></TableCell>
                  <TableCell><StatusChip status={record.status} /></TableCell>
                  <TableCell align="right">
                    <ActionIcon title="Edit" color="primary" onClick={() => openEdit(record)}><Edit fontSize="small" /></ActionIcon>
                    <ActionIcon title="Delete" color="error" onClick={() => setDeleting(record)}><Delete fontSize="small" /></ActionIcon>
                  </TableCell>
                </TableRow>
              );
            }) : <EmptyRow colSpan={6} message="No event types found" />}
          </TableBody>
        </Table>
      </TableWrap>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Event Type" : "Add Event Type"}</DialogTitle>
        <DialogContent>
          <FormText label="Event Type Name *" field="name" form={form} setForm={setForm} sx={{ mt: 1 }} required />
          <SelectField label="Level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} sx={{ mt: 2, mb: 0.5 }}>
            {levels.map((level) => <MenuItem key={level} value={level}>{level}</MenuItem>)}
          </SelectField>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>How far the event reaches. The School CV gives more weight to higher levels.</Typography>
          <SelectField label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <MenuItem value="Active">Active</MenuItem><MenuItem value="Inactive">Inactive</MenuItem>
          </SelectField>
          <FormText label="Description" field="description" form={form} setForm={setForm} multiline minRows={3} sx={{ mt: 2 }} />
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" disabled={saving || !form.name} onClick={save}>{editing ? "Update" : "Submit"}</Button></DialogActions>
      </Dialog>
      <ConfirmDialog open={!!deleting} title="Delete event type?" message={`"${deleting?.data?.name || ""}" will be permanently removed. This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      <Notice error={error} success={success} onClose={() => dispatch(clearStudentProfileNotice())} />
    </PageCard>
  );
}
