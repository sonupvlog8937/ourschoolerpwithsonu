import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { CommunicateShell, PageHeader, StatChips, StatusPill, FilterBar, ColorAvatar, EmptyState } from "./communicateTheme";
import { alpha } from "@mui/material/styles";
import { Alert, Button, Card, CardContent, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, InputAdornment, List, ListItemAvatar, ListItemButton, ListItemText, MenuItem, Snackbar, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField } from "@mui/material";
import { Delete, Edit, Person, Search, Send, VpnKey } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { createCommunication, deleteCommunication, fetchCommunication, sendCommunication, updateCommunication, clearCommunicationNotice } from "../../../state/communicationSlice";
import { fetchClassesForDropdown, fetchSectionsForDropdown, fetchTeachersForDropdown } from "../../../state/academicModuleSlice";
import { fetchProfileStudents } from "../../../state/studentProfileSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const isStudent = (kind) => kind === "student";
const emptyForm = { username: "", name: "", contact: "", status: "Active" };
const unameOf = (p) => p?.admissionNo || p?.username || p?.rollNumber || "";

export default function SmsUsernames({ kind }) {
  const student = isStudent(kind);
  const accent = student ? "#14b8a6" : "#0ea5e9";
  const resource = student ? "sms-student-username" : "sms-staff-username";
  const title = student ? "SMS Student Username" : "SMS Staff Username";
  useDocumentTitle(title);
  const dispatch = useDispatch();
  const { records, saving, error, success } = useSelector((state) => state.communication);
  const students = useSelector((state) => state.studentProfile?.students || []);
  const { dropdownData } = useSelector((state) => state.academicModule);
  const [tab, setTab] = useState("list");
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [selected, setSelected] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    dispatch(fetchCommunication({ resource, limit: 200 }));
    dispatch(fetchClassesForDropdown()); dispatch(fetchSectionsForDropdown(classId || undefined));
    if (student) dispatch(fetchProfileStudents()); else dispatch(fetchTeachersForDropdown());
  }, [dispatch, resource, classId, student]);
  useEffect(() => () => dispatch(clearCommunicationNotice()), [dispatch, resource]);

  const base = student ? students : (dropdownData.teachers || []);
  const people = useMemo(() => base.filter((p) => {
    const name = p.name || p.teacherName || "";
    if (search && !name.toLowerCase().includes(search.toLowerCase()) && !(p.admissionNo || "").includes(search)) return false;
    if (student && classId && String(p.classId) !== String(classId)) return false;
    if (student && section && (p.section || "") !== section) return false;
    return true;
  }), [base, student, search, classId, section]);

  const saved = useMemo(() => new Set(records.map((r) => String(r.data?.studentId || r.data?.staffId || r.data?.username))), [records]);
  const toggle = (id) => setSelected((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  // Har person ko uska apna username bheja jaata hai (pehle sabko pehle student ka admission no. jaa raha tha)
  const sendUsernames = () => {
    selected.forEach((id) => {
      const p = base.find((x) => String(x.id || x._id) === String(id));
      const contact = p?.mobileNumber || p?.phone || p?.contact;
      const uname = unameOf(p);
      if (!contact || !uname) return;
      dispatch(sendCommunication({ resource, channel: "sms", recipients: [contact], message: `Your school login username: ${uname}`, title: "Username" }));
    });
    setSelected([]);
  };
  const save = () => {
    if (editing) dispatch(updateCommunication({ resource, id: editing._id, data: form })); else dispatch(createCommunication({ resource, data: form }));
    setOpen(false); setEditing(null); setForm(emptyForm);
  };

  return (
    <CommunicateShell accent={accent}>
      <Card sx={{ maxWidth: 1200, mx: "auto" }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <PageHeader title={title} subtitle="Select users and send their login username via SMS" accent={accent} icon={VpnKey}
            actions={<Button variant="contained" color="info" startIcon={<Send />} disabled={!selected.length || saving} onClick={sendUsernames}>Send Username ({selected.length})</Button>} />
          <StatChips items={[{ label: student ? "Students" : "Staff", value: base.length, color: "#6366f1" }, { label: "Selected", value: selected.length, color: "#ec4899" }, { label: "Saved records", value: records.length, color: "#f59e0b" }]} />
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 1.5 }}><Tab label="People" value="list" /><Tab label="Saved Records" value="saved" /></Tabs>
          {tab === "list" ? (
            <>
              <FilterBar>
                <TextField placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 180 }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#8b95b3" }} /></InputAdornment> }} />
                {student && <>
                  <TextField select label="Class" value={classId} onChange={(e) => { setClassId(e.target.value); setSection(""); }} sx={{ minWidth: 130 }}>
                    <MenuItem value="">All</MenuItem>
                    {(dropdownData.classes || []).map((c) => <MenuItem key={c._id || c.class_text} value={c._id || c.class_text}>{c.class_text || c.name}</MenuItem>)}
                  </TextField>
                  <TextField select label="Section" value={section} onChange={(e) => setSection(e.target.value)} sx={{ minWidth: 120 }}>
                    <MenuItem value="">All</MenuItem>
                    {(dropdownData.sections || []).map((s) => <MenuItem key={s._id || s.name} value={s.name || s.section}>{s.name || s.section}</MenuItem>)}
                  </TextField>
                </>}
                <Chip size="small" color="primary" variant="outlined" label={`${people.length} people`} sx={{ ml: "auto !important" }} />
              </FilterBar>
              <List dense sx={{ maxHeight: 460, overflow: "auto", border: "1px solid #e8ebf4", borderRadius: "6px", bgcolor: "#fff", p: 0, animation: "cmFadeUp .6s cubic-bezier(.22,1,.36,1) .2s backwards" }}>
                {people.map((p) => {
                  const id = p.id || p._id; const name = p.name || p.teacherName || "-"; const already = saved.has(String(id)); const on = selected.includes(id);
                  return (
                    <ListItemButton key={id} selected={on} disabled={already} onClick={() => toggle(id)} sx={{ transition: "background-color .2s", "&.Mui-selected": { bgcolor: alpha(accent, 0.1) }, "&.Mui-selected:hover": { bgcolor: alpha(accent, 0.16) } }}>
                      <Checkbox size="small" checked={on} disabled={already} tabIndex={-1} disableRipple />
                      <ListItemAvatar sx={{ minWidth: 42 }}><ColorAvatar name={name} size={32} /></ListItemAvatar>
                      <ListItemText primary={name} primaryTypographyProps={{ fontWeight: on ? 700 : 500 }} secondary={`${unameOf(p) || "-"} · ${[p.className, p.section].filter(Boolean).join("-") || p.role || ""}`} />
                      {already && <Chip size="small" label="Sent" color="success" variant="outlined" />}
                    </ListItemButton>
                  );
                })}
                {!people.length && <EmptyState icon={Person} title="No Data" hint="Search ya filter change karo." />}
              </List>
            </>
          ) : (
            <TableContainer sx={{ border: "1px solid #e8ebf4", borderRadius: "6px", bgcolor: "#fff", animation: "cmFadeUp .5s cubic-bezier(.22,1,.36,1) backwards" }}>
              <Table size="small">
                <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Username</TableCell><TableCell>Name</TableCell><TableCell>Contact</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
                <TableBody>
                  {records.map((r, i) => {
                    const d = r.data || {};
                    return (
                      <TableRow key={r._id} hover>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{d.username}</TableCell>
                        <TableCell><Stack direction="row" spacing={1} alignItems="center"><ColorAvatar name={d.name} size={24} /><span>{d.name}</span></Stack></TableCell>
                        <TableCell>{d.contact}</TableCell>
                        <TableCell><StatusPill status={d.status || "Active"} /></TableCell>
                        <TableCell>
                          <IconButton size="small" aria-label="Edit" onClick={() => { setEditing(r); setForm({ ...emptyForm, ...(r.data || {}) }); setOpen(true); }} sx={{ mr: 0.5, color: "#4f46e5", bgcolor: alpha("#6366f1", 0.1), "&:hover": { bgcolor: alpha("#6366f1", 0.2) } }}><Edit fontSize="small" /></IconButton>
                          <IconButton size="small" aria-label="Delete" onClick={() => dispatch(deleteCommunication({ resource, id: r._id }))} sx={{ color: "#e11d48", bgcolor: alpha("#e11d48", 0.09), "&:hover": { bgcolor: alpha("#e11d48", 0.18) } }}><Delete fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!records.length && <TableRow><TableCell colSpan={6} sx={{ borderBottom: 0 }}><EmptyState icon={VpnKey} title="No saved records" /></TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
            <DialogTitle>Edit Record</DialogTitle>
            <DialogContent><EditFields form={form} setForm={setForm} /></DialogContent>
            <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" onClick={save}>Save</Button></DialogActions>
          </Dialog>
        </CardContent>
      </Card>
      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearCommunicationNotice())}><Alert severity={error ? "error" : "success"}>{error || success}</Alert></Snackbar>
    </CommunicateShell>
  );
}
SmsUsernames.propTypes = { kind: PropTypes.string.isRequired };

function EditFields({ form, setForm }) {
  return (
    <Grid container spacing={2}>
      {["username", "name", "contact"].map((k) => (
        <Grid item xs={12} key={k}><TextField fullWidth label={k[0].toUpperCase() + k.slice(1)} value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></Grid>
      ))}
    </Grid>
  );
}
EditFields.propTypes = { form: PropTypes.object, setForm: PropTypes.func };
