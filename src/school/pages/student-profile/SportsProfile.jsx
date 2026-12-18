import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { Add, CheckCircle, Delete, Edit, EmojiEvents, Groups, ListAlt, Refresh, Search, SportsSoccer } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearStudentProfileNotice, createStudentProfile, deleteStudentProfile, fetchProfileStudents, fetchStudentProfile, updateStudentProfile } from "../../../state/studentProfileSlice";
import { accents, ActionIcon, ConfirmDialog, EmptyRow, findStudent, FormText, Notice, PageCard, rowIn, SelectField, SnoCell, StatCard, StatusChip, StudentAvatar, studentLabel, TableWrap, TagChip, tagColor } from "./shared";

const emptyForm = { studentId: "", studentName: "", className: "", section: "", game: "", eventDate: "", scores: "", achievement: "", coachRemark: "", status: "Active" };

export default function SportsProfile() {
  const dispatch = useDispatch();
  const { byResource, students, loading, saving, error, success } = useSelector((state) => state.studentProfile);
  const records = byResource["sports-profile"] || [];
  const games = useMemo(() => (byResource["sports-setup"] || []).filter((r) => r.data?.category === "game" && r.status !== "Inactive"), [byResource]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "sports-profile" }));
    dispatch(fetchStudentProfile({ resource: "sports-setup" }));
    dispatch(fetchProfileStudents());
  }, [dispatch]);

  const filtered = useMemo(() => records.filter((r) => !search || `${r.data?.studentName || ""} ${r.data?.game || ""}`.toLowerCase().includes(search.toLowerCase())), [records, search]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (record) => { setEditing(record); setForm({ ...emptyForm, ...(record.data || {}), status: record.status || "Active" }); setOpen(true); };
  const pickStudent = (id) => { const s = students.find((x) => x.id === id); setForm({ ...form, studentId: id, studentName: s?.name || "", className: s?.className || "", section: s?.section || "" }); };
  const save = () => {
    const payload = { ...form, eventDate: form.eventDate || new Date().toISOString().slice(0, 10) };
    if (editing) dispatch(updateStudentProfile({ resource: "sports-profile", id: editing._id, data: payload }));
    else dispatch(createStudentProfile({ resource: "sports-profile", data: payload }));
    setOpen(false);
  };
  const confirmDelete = () => { dispatch(deleteStudentProfile({ resource: "sports-profile", id: deleting._id })); setDeleting(null); };

  return (
    <PageCard
      title="Sports Profile"
      subtitle="Student sports participation, scores and achievements"
      icon={SportsSoccer}
      accent={accents.sports}
      actions={<>
        <TextField size="small" placeholder="Search student / game" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 220 }} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchStudentProfile({ resource: "sports-profile" }))}>Refresh</Button>
        <Button variant="contained" color="cta" startIcon={<Add />} onClick={openAdd}>Add Entry</Button>
      </>}
    >
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid item xs={6} sm={3}><StatCard label="Total Entries" value={records.length} color="#f4512c" icon={ListAlt} delay={0} /></Grid>
        <Grid item xs={6} sm={3}><StatCard label="Students" value={new Set(records.map((r) => r.data?.studentId || r.data?.studentName)).size} color="#0ea5e9" icon={Groups} delay={70} /></Grid>
        <Grid item xs={6} sm={3}><StatCard label="Games" value={games.length} color="#14b8a6" icon={EmojiEvents} delay={140} /></Grid>
        <Grid item xs={6} sm={3}><StatCard label="Verified" value={records.filter((r) => r.status === "Verified").length} color="#16a34a" icon={CheckCircle} delay={210} /></Grid>
      </Grid>
      <TableWrap loading={loading}>
        <Table size="small">
          <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Student</TableCell><TableCell>Game</TableCell><TableCell>Date</TableCell><TableCell>Scores</TableCell><TableCell>Achievement</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {filtered.length ? filtered.map((record, index) => {
              const d = record.data || {};
              const student = findStudent(students, record);
              return (
                <TableRow key={record._id} hover sx={rowIn(index)}>
                  <SnoCell n={index + 1} />
                  <TableCell><Stack direction="row" spacing={1.25} alignItems="center"><StudentAvatar student={student} size={30} /><Box><Typography variant="body2" fontWeight={600} sx={{ color: "text.primary" }}>{d.studentName || student.name}</Typography><Typography variant="caption" color="text.secondary">{[d.className || student.className, d.section || student.section].filter(Boolean).join("-")}</Typography></Box></Stack></TableCell>
                  <TableCell>{d.game ? <TagChip label={d.game} color={tagColor(d.game)} /> : "-"}</TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{d.eventDate ? new Date(d.eventDate).toLocaleDateString() : "-"}</TableCell>
                  <TableCell sx={{ maxWidth: 200 }}><Typography variant="body2" noWrap>{d.scores || "-"}</Typography></TableCell>
                  <TableCell>{d.achievement ? <TagChip label={d.achievement} color="#d97706" /> : "-"}</TableCell>
                  <TableCell><StatusChip status={record.status} /></TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <ActionIcon title="Edit" color="primary" onClick={() => openEdit(record)}><Edit fontSize="small" /></ActionIcon>
                    <ActionIcon title="Delete" color="error" onClick={() => setDeleting(record)}><Delete fontSize="small" /></ActionIcon>
                  </TableCell>
                </TableRow>
              );
            }) : <EmptyRow colSpan={8} message="No sports entries found" />}
          </TableBody>
        </Table>
      </TableWrap>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Sports Entry" : "Add Sports Entry"}</DialogTitle>
        <DialogContent>
          <SelectField label="Student *" value={form.studentId} onChange={(e) => pickStudent(e.target.value)} sx={{ mt: 1 }}>
            <MenuItem value="">Select student</MenuItem>
            {students.map((s) => <MenuItem key={s.id} value={s.id}>{studentLabel(s)}</MenuItem>)}
          </SelectField>
          <SelectField label="Game *" value={form.game} onChange={(e) => setForm({ ...form, game: e.target.value })} sx={{ mt: 2 }}>
            <MenuItem value="">Select game</MenuItem>
            {games.map((g) => <MenuItem key={g._id} value={g.data?.name}>{g.data?.name}</MenuItem>)}
          </SelectField>
          <FormText label="Scores / Performance" field="scores" form={form} setForm={setForm} sx={{ mt: 2 }} placeholder="e.g. 100m - 11.2s, Long jump - 5.8m" />
          <FormText label="Achievement" field="achievement" form={form} setForm={setForm} sx={{ mt: 2 }} placeholder="e.g. School Champion, Inter-house winner" />
          <FormText label="Coach Remark" field="coachRemark" form={form} setForm={setForm} multiline minRows={2} sx={{ mt: 2 }} />
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" disabled={saving || !form.studentId} onClick={save}>{editing ? "Update" : "Submit"}</Button></DialogActions>
      </Dialog>
      <ConfirmDialog open={!!deleting} title="Delete sports entry?" message={`The entry for "${deleting?.data?.studentName || "this student"}" will be permanently removed. This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      <Notice error={error} success={success} onClose={() => dispatch(clearStudentProfileNotice())} />
    </PageCard>
  );
}
