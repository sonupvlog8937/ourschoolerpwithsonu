import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Add, Delete, Edit, EmojiEvents, Refresh } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearStudentProfileNotice, createStudentProfile, deleteStudentProfile, fetchStudentProfile, updateStudentProfile } from "../../../state/studentProfileSlice";
import { accents, ActionIcon, ConfirmDialog, EmptyRow, FormText, lineColor, Notice, PageCard, rowIn, SelectField, SnoCell, StatusChip, TableWrap } from "./shared";

const tabs = [
  { key: "game", label: "Games", singular: "Game", fields: ["name"], hint: "Sports games students can be evaluated in" },
  { key: "technique", label: "Techniques", singular: "Technique", fields: ["name", "unit"], hint: "Measurable technique parameters (e.g. Height in Cms, V. Jump in inch)" },
  { key: "activity", label: "Special Activities", singular: "Special Activity", fields: ["name"], hint: "Special activities tracked for sports profile" },
  { key: "attitude", label: "General Attitude", singular: "Attitude", fields: ["name", "unit"], hint: "Attitude parameters like Punctuality, Behaviour" },
  { key: "term", label: "Terms", singular: "Term", fields: ["name"], hint: "Evaluation terms (e.g. Term 1, Term 2, Term 3)" },
];
const emptyForm = { name: "", unit: "", description: "", status: "Active" };

export default function SportsSetup() {
  const dispatch = useDispatch();
  const { byResource, loading, saving, error, success } = useSelector((state) => state.studentProfile);
  const all = byResource["sports-setup"] || [];
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const category = tabs[tab].key;
  const records = useMemo(() => all.filter((r) => (r.data?.category || "game") === category), [all, category]);
  const counts = useMemo(() => tabs.map((t) => all.filter((r) => (r.data?.category || "game") === t.key).length), [all]);
  const tabDef = tabs[tab];
  const hasUnit = tabDef.fields.includes("unit");

  useEffect(() => { dispatch(fetchStudentProfile({ resource: "sports-setup" })); }, [dispatch]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (record) => { setEditing(record); setForm({ name: record.data?.name || "", unit: record.data?.unit || "", description: record.data?.description || "", status: record.status || "Active" }); setOpen(true); };
  const save = () => {
    const payload = { ...form, category };
    if (editing) dispatch(updateStudentProfile({ resource: "sports-setup", id: editing._id, data: payload }));
    else dispatch(createStudentProfile({ resource: "sports-setup", data: payload }));
    setOpen(false);
  };
  const confirmDelete = () => { dispatch(deleteStudentProfile({ resource: "sports-setup", id: deleting._id })); setDeleting(null); };

  return (
    <PageCard
      title="Sports Profile - Setup"
      subtitle={tabDef.hint}
      icon={EmojiEvents}
      accent={accents.sportsSetup}
      actions={<>
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchStudentProfile({ resource: "sports-setup" }))}>Refresh</Button>
        <Button variant="contained" color="cta" startIcon={<Add />} onClick={openAdd}>Add {tabDef.singular}</Button>
      </>}
    >
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: `1px solid ${lineColor}` }} variant="scrollable" scrollButtons="auto">
        {tabs.map((t, i) => (
          <Tab
            key={t.key}
            disableRipple
            label={(
              <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.9 }}>
                {t.label}
                <Box component="span" sx={{ px: 0.7, minWidth: 20, textAlign: "center", borderRadius: "3px", fontSize: 10.5, lineHeight: "18px", fontWeight: 700, color: i === tab ? "primary.main" : "text.secondary", bgcolor: i === tab ? alpha("#4f46e5", 0.12) : "#eef0f6", transition: "all .2s" }}>{counts[i]}</Box>
              </Box>
            )}
          />
        ))}
      </Tabs>
      <TableWrap loading={loading} key={category}>
        <Table size="small">
          <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Name</TableCell>{hasUnit && <TableCell>Unit</TableCell>}<TableCell>Description</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {records.length ? records.map((record, index) => (
              <TableRow key={record._id} hover sx={rowIn(index)}>
                <SnoCell n={index + 1} />
                <TableCell><strong>{record.data?.name}</strong></TableCell>
                {hasUnit && <TableCell>{record.data?.unit || "-"}</TableCell>}
                <TableCell sx={{ maxWidth: 320, color: "text.secondary" }}>{record.data?.description || "-"}</TableCell>
                <TableCell><StatusChip status={record.status} /></TableCell>
                <TableCell align="right">
                  <ActionIcon title="Edit" color="primary" onClick={() => openEdit(record)}><Edit fontSize="small" /></ActionIcon>
                  <ActionIcon title="Delete" color="error" onClick={() => setDeleting(record)}><Delete fontSize="small" /></ActionIcon>
                </TableCell>
              </TableRow>
            )) : <EmptyRow colSpan={hasUnit ? 6 : 5} message={`No ${tabDef.label.toLowerCase()} added yet`} />}
          </TableBody>
        </Table>
      </TableWrap>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit" : "Add"} {tabDef.singular}</DialogTitle>
        <DialogContent>
          <FormText label="Name *" field="name" form={form} setForm={setForm} sx={{ mt: 1 }} required />
          {hasUnit && <FormText label="Unit (e.g. Cms, Kg, inch)" field="unit" form={form} setForm={setForm} sx={{ mt: 2 }} />}
          <FormText label="Description" field="description" form={form} setForm={setForm} multiline minRows={2} sx={{ mt: 2 }} />
          <SelectField label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} sx={{ mt: 2 }}>
            <MenuItem value="Active">Active</MenuItem><MenuItem value="Inactive">Inactive</MenuItem>
          </SelectField>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" disabled={saving || !form.name} onClick={save}>{editing ? "Update" : "Submit"}</Button></DialogActions>
      </Dialog>
      <ConfirmDialog open={!!deleting} title={`Delete ${tabDef.singular.toLowerCase()}?`} message={`"${deleting?.data?.name || ""}" will be permanently removed. This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      <Notice error={error} success={success} onClose={() => dispatch(clearStudentProfileNotice())} />
    </PageCard>
  );
}
