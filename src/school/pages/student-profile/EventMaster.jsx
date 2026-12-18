import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { Add, CalendarMonth, Delete, Edit, FilterList, Refresh } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearStudentProfileNotice, createStudentProfile, deleteStudentProfile, fetchStudentProfile, updateStudentProfile } from "../../../state/studentProfileSlice";
import { accents, ActionIcon, ConfirmDialog, EmptyRow, FormText, gradeOptions, months, panelSx, Notice, PageCard, rowIn, SelectField, SnoCell, StatusChip, TableWrap, TagChip, tagColor, verificationAuthorities } from "./shared";

const emptyForm = { eventName: "", month: "", grades: "", pillarId: "", pillarName: "", eventTypeId: "", eventTypeName: "", evidenceRequired: "No", entryRequirement: "Optional", verificationAuthority: "Class Teacher", reflectionPrompt: "", status: "Active" };
const emptyFilters = { pillar: "", month: "", type: "", evidence: "" };

export default function EventMaster() {
  const dispatch = useDispatch();
  const { byResource, loading, saving, error, success } = useSelector((state) => state.studentProfile);
  const records = byResource["event-master"] || [];
  const pillars = byResource["pillar"] || [];
  const eventTypes = byResource["event-type"] || [];
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState(emptyFilters);

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "event-master" }));
    dispatch(fetchStudentProfile({ resource: "pillar" }));
    dispatch(fetchStudentProfile({ resource: "event-type" }));
  }, [dispatch]);

  const filtered = useMemo(() => records.filter((r) => {
    const d = r.data || {};
    if (filters.pillar) {
      const selectedName = pillars.find((p) => p._id === filters.pillar)?.data?.name;
      if (d.pillarId !== filters.pillar && (!selectedName || d.pillarName !== selectedName)) return false;
    }
    if (filters.month && d.month !== filters.month) return false;
    if (filters.type && d.eventTypeId !== filters.type && d.eventTypeName !== filters.type) return false;
    if (filters.evidence && d.evidenceRequired !== filters.evidence) return false;
    return true;
  }), [records, filters, pillars]);

  const hasFilters = Object.values(filters).some(Boolean);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (record) => {
    const d = record.data || {};
    setEditing(record);
    setForm({ eventName: d.eventName || "", month: d.month || "", grades: d.grades || "", pillarId: d.pillarId || "", pillarName: d.pillarName || "", eventTypeId: d.eventTypeId || "", eventTypeName: d.eventTypeName || "", evidenceRequired: d.evidenceRequired || "No", entryRequirement: d.entryRequirement || "Optional", verificationAuthority: d.verificationAuthority || "Class Teacher", reflectionPrompt: d.reflectionPrompt || "", status: record.status || "Active" });
    setOpen(true);
  };
  const pickPillar = (id) => { const p = pillars.find((x) => x._id === id); setForm({ ...form, pillarId: id, pillarName: p?.data?.name || "" }); };
  const pickType = (id) => { const t = eventTypes.find((x) => x._id === id); setForm({ ...form, eventTypeId: id, eventTypeName: t?.data?.name || "" }); };
  const save = () => {
    const payload = { ...form };
    if (editing) dispatch(updateStudentProfile({ resource: "event-master", id: editing._id, data: payload }));
    else dispatch(createStudentProfile({ resource: "event-master", data: payload }));
    setOpen(false);
  };
  const confirmDelete = () => { dispatch(deleteStudentProfile({ resource: "event-master", id: deleting._id })); setDeleting(null); };
  const reset = () => { setFilters(emptyFilters); dispatch(fetchStudentProfile({ resource: "event-master" })); };

  const filterSelect = (label, value, onChange, options) => (
    <SelectField size="small" label={label} value={value} onChange={(e) => onChange(e.target.value)} sx={{ minWidth: 160, width: { xs: "100%", sm: 170 } }}>
      <MenuItem value="">All</MenuItem>
      {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
    </SelectField>
  );

  return (
    <PageCard
      title="Event Master"
      subtitle="Create and manage monthly events that students can select from"
      icon={CalendarMonth}
      accent={accents.eventMaster}
      actions={<>
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={reset}>Reset</Button>
        <Button variant="contained" color="cta" startIcon={<Add />} onClick={openAdd}>Add Event</Button>
      </>}
    >
      <Stack direction="row" gap={1.5} flexWrap="wrap" alignItems="center" sx={{ mb: 2, ...panelSx, p: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={0.75} sx={{ color: "text.secondary", pr: 0.5 }}><FilterList fontSize="small" /><Typography variant="body2" fontWeight={600}>Filters</Typography></Stack>
        {filterSelect("Pillar", filters.pillar, (v) => setFilters({ ...filters, pillar: v }), pillars.map((p) => ({ value: p._id, label: p.data?.name })))}
        {filterSelect("Month", filters.month, (v) => setFilters({ ...filters, month: v }), months.map((m) => ({ value: m, label: m })))}
        {filterSelect("Type", filters.type, (v) => setFilters({ ...filters, type: v }), eventTypes.map((t) => ({ value: t._id, label: t.data?.name })))}
        {filterSelect("Evidence Req.", filters.evidence, (v) => setFilters({ ...filters, evidence: v }), [{ value: "Yes", label: "Yes" }, { value: "No", label: "No" }])}
        {hasFilters && <Button size="small" onClick={() => setFilters(emptyFilters)}>Clear</Button>}
      </Stack>
      <TableWrap loading={loading}>
        <Table size="small">
          <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Event Name</TableCell><TableCell>Pillar</TableCell><TableCell>Type</TableCell><TableCell>Month</TableCell><TableCell>Grades</TableCell><TableCell>Evidence</TableCell><TableCell>Entry</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {filtered.length ? filtered.map((record, index) => {
              const d = record.data || {};
              const pillarLabel = d.pillarName || d.pillarId;
              return (
                <TableRow key={record._id} hover sx={rowIn(index)}>
                  <SnoCell n={index + 1} />
                  <TableCell sx={{ minWidth: 180 }}><strong>{d.eventName}</strong>{d.reflectionPrompt && <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>{d.reflectionPrompt}</Typography>}</TableCell>
                  <TableCell>{pillarLabel ? <TagChip label={pillarLabel} color={tagColor(pillarLabel)} /> : "-"}</TableCell>
                  <TableCell>{d.eventTypeName || "-"}</TableCell>
                  <TableCell>{d.month || "-"}</TableCell>
                  <TableCell>{d.grades || "All"}</TableCell>
                  <TableCell>{d.evidenceRequired === "Yes" ? <TagChip label="Required" color="#d97706" /> : "-"}</TableCell>
                  <TableCell>{d.entryRequirement === "Required" ? <TagChip label="Required" color="#dc2626" /> : <Box component="span" sx={{ color: "text.secondary" }}>Optional</Box>}</TableCell>
                  <TableCell><StatusChip status={record.status} /></TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <ActionIcon title="Edit" color="primary" onClick={() => openEdit(record)}><Edit fontSize="small" /></ActionIcon>
                    <ActionIcon title="Delete" color="error" onClick={() => setDeleting(record)}><Delete fontSize="small" /></ActionIcon>
                  </TableCell>
                </TableRow>
              );
            }) : <EmptyRow colSpan={10} message={hasFilters ? "No events match the selected filters" : "No events found"} />}
          </TableBody>
        </Table>
      </TableWrap>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editing ? "Edit Event" : "Add Event"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={12} sm={6}><FormText label="Event Name *" field="eventName" form={form} setForm={setForm} required /></Grid>
            <Grid item xs={12} sm={6}>
              <SelectField label="Month *" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })}>
                <MenuItem value="">Select month</MenuItem>
                {months.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </SelectField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <SelectField label="Pillar *" value={form.pillarId} onChange={(e) => pickPillar(e.target.value)}>
                <MenuItem value="">Select pillar</MenuItem>
                {pillars.filter((p) => p.status !== "Inactive").map((p) => <MenuItem key={p._id} value={p._id}>{p.data?.name}</MenuItem>)}
              </SelectField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <SelectField label="Event Type" value={form.eventTypeId} onChange={(e) => pickType(e.target.value)}>
                <MenuItem value="">Select event type</MenuItem>
                {eventTypes.filter((t) => t.status !== "Inactive").map((t) => <MenuItem key={t._id} value={t._id}>{t.data?.name} ({t.data?.level})</MenuItem>)}
              </SelectField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <SelectField label="Grade Eligibility" value={form.grades} onChange={(e) => setForm({ ...form, grades: e.target.value })}>
                <MenuItem value="">All grades</MenuItem>
                {gradeOptions.map((g) => <MenuItem key={g} value={g}>Grade {g}</MenuItem>)}
              </SelectField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <SelectField label="Evidence Required" value={form.evidenceRequired} onChange={(e) => setForm({ ...form, evidenceRequired: e.target.value })}>
                <MenuItem value="No">No</MenuItem><MenuItem value="Yes">Yes</MenuItem>
              </SelectField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <SelectField label="Entry Requirement" value={form.entryRequirement} onChange={(e) => setForm({ ...form, entryRequirement: e.target.value })}>
                <MenuItem value="Optional">Optional</MenuItem><MenuItem value="Required">Required</MenuItem>
              </SelectField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <SelectField label="Verification Authority" value={form.verificationAuthority} onChange={(e) => setForm({ ...form, verificationAuthority: e.target.value })}>
                {verificationAuthorities.map((a) => <MenuItem key={a} value={a}>{a}</MenuItem>)}
              </SelectField>
            </Grid>
            <Grid item xs={12}>
              <FormText label="Reflection Prompt" field="reflectionPrompt" form={form} setForm={setForm} multiline minRows={2} placeholder="Question the student answers when submitting this entry" />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel control={<Checkbox size="small" checked={form.status === "Active"} onChange={(e) => setForm({ ...form, status: e.target.checked ? "Active" : "Inactive" })} />} label={<Typography variant="body1">Active</Typography>} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" disabled={saving || !form.eventName || !form.month} onClick={save}>{editing ? "Update" : "Submit"}</Button></DialogActions>
      </Dialog>
      <ConfirmDialog open={!!deleting} title="Delete event?" message={`"${deleting?.data?.eventName || ""}" will be permanently removed. This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      <Notice error={error} success={success} onClose={() => dispatch(clearStudentProfileNotice())} />
    </PageCard>
  );
}
