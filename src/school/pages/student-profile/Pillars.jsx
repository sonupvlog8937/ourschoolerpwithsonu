import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField } from "@mui/material";
import { Add, Delete, Edit, GridView, Refresh, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearStudentProfileNotice, createStudentProfile, deleteStudentProfile, fetchStudentProfile, updateStudentProfile } from "../../../state/studentProfileSlice";
import { accents, ActionIcon, ConfirmDialog, EmptyRow, FormText, Notice, PageCard, rowIn, SelectField, SnoCell, StatusChip, TableWrap, tagColor } from "./shared";

const emptyForm = { name: "", description: "", status: "Active" };

export default function Pillars() {
  const dispatch = useDispatch();
  const { byResource, loading, saving, error, success } = useSelector((state) => state.studentProfile);
  const records = byResource["pillar"] || [];
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  useEffect(() => { dispatch(fetchStudentProfile({ resource: "pillar" })); }, [dispatch]);

  const filtered = useMemo(() => records.filter((r) => !search || (r.data?.name || "").toLowerCase().includes(search.toLowerCase()) || (r.data?.description || "").toLowerCase().includes(search.toLowerCase())), [records, search]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (record) => { setEditing(record); setForm({ name: record.data?.name || "", description: record.data?.description || "", status: record.status || "Active" }); setOpen(true); };
  const save = () => {
    const payload = { ...form };
    if (editing) dispatch(updateStudentProfile({ resource: "pillar", id: editing._id, data: payload }));
    else dispatch(createStudentProfile({ resource: "pillar", data: payload }));
    setOpen(false);
  };
  const confirmDelete = () => { dispatch(deleteStudentProfile({ resource: "pillar", id: deleting._id })); setDeleting(null); };

  return (
    <PageCard
      title="Profile Pillars"
      subtitle="Manage the pillars used for student growth tracking"
      icon={GridView}
      accent={accents.pillars}
      actions={<>
        <TextField size="small" placeholder="Search pillars" value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchStudentProfile({ resource: "pillar" }))}>Refresh</Button>
        <Button variant="contained" color="cta" startIcon={<Add />} onClick={openAdd}>Add Pillar</Button>
      </>}
    >
      <TableWrap loading={loading}>
        <Table size="small">
          <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Pillar Name</TableCell><TableCell>Description</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {filtered.length ? filtered.map((record, index) => (
              <TableRow key={record._id} hover sx={rowIn(index)}>
                <SnoCell n={index + 1} />
                <TableCell>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Box sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: tagColor(record.data?.name), flexShrink: 0 }} />
                    <strong>{record.data?.name}</strong>
                  </Stack>
                </TableCell>
                <TableCell sx={{ maxWidth: 420, color: "text.secondary" }}>{record.data?.description || "-"}</TableCell>
                <TableCell><StatusChip status={record.status} /></TableCell>
                <TableCell align="right">
                  <ActionIcon title="Edit" color="primary" onClick={() => openEdit(record)}><Edit fontSize="small" /></ActionIcon>
                  <ActionIcon title="Delete" color="error" onClick={() => setDeleting(record)}><Delete fontSize="small" /></ActionIcon>
                </TableCell>
              </TableRow>
            )) : <EmptyRow colSpan={5} message="No pillars found" />}
          </TableBody>
        </Table>
      </TableWrap>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Pillar" : "Add Pillar"}</DialogTitle>
        <DialogContent>
          <FormText label="Pillar Name *" field="name" form={form} setForm={setForm} sx={{ mt: 1 }} required />
          <SelectField label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} sx={{ mt: 2 }}>
            <MenuItem value="Active">Active</MenuItem><MenuItem value="Inactive">Inactive</MenuItem>
          </SelectField>
          <FormText label="Description" field="description" form={form} setForm={setForm} multiline minRows={3} sx={{ mt: 2 }} />
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" disabled={saving || !form.name} onClick={save}>{editing ? "Update" : "Submit"}</Button></DialogActions>
      </Dialog>
      <ConfirmDialog open={!!deleting} title="Delete pillar?" message={`"${deleting?.data?.name || ""}" will be permanently removed. This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      <Notice error={error} success={success} onClose={() => dispatch(clearStudentProfileNotice())} />
    </PageCard>
  );
}
