import React, { useEffect, useMemo, useState } from "react";
import { CommunicateShell, PageHeader, StatChips, StatusPill, accentFor, colorAt, R_CARD, R_CTRL } from "./communicateTheme";
import { alpha, darken } from "@mui/material/styles";
import PropTypes from "prop-types";
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, IconButton, InputAdornment, MenuItem, Skeleton, Snackbar, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography } from "@mui/material";
import { Add, Clear, Delete, Edit, FilterAltOff, Inbox, Refresh, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { createCommunication, deleteCommunication, fetchCommunication, updateCommunication, clearCommunicationNotice } from "../../../state/communicationSlice";
import { fetchClassesForDropdown, fetchTeachersForDropdown } from "../../../state/academicModuleSlice";
import { fetchProfileStudents } from "../../../state/studentProfileSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { resourceConfigs } from "./communicateConfigs";
import axios from "axios";


const messageResources = new Set(["group-message", "particular-student", "particular-staff", "particular-number-sms", "particular-email"]);
const fallbackTitles = { "particular-student": "Particular Student Message", "particular-staff": "Particular Staff Message", "particular-number-sms": "Send SMS to Numbers", "particular-email": "Send Email to Addresses", "group-message": "Group Message" };

const cellText = (record, key) => {
  const d = record.data || record;
  if (key === "status") return d.status || record.status || "Active";
  if (key === "isAppPopup") return d.isAppPopup === false ? "No" : "Yes";
  if (["fromDate", "toDate", "startDate", "endDate", "dateOfBirth"].includes(key) && d[key]) return new Date(d[key]).toLocaleDateString();
  const v = d[key] ?? record[key];
  return v === undefined || v === null || v === "" ? "-" : String(v);
};

const CommunicationPage = ({ resource: resourceProp }) => {
  const params = useParams();
  const resource = resourceProp || params.resource || "group-message";
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.communication);
  const { dropdownData } = useSelector((state) => state.academicModule);
  const students = useSelector((state) => state.studentProfile?.students || []);
  const config = resourceConfigs[resource];
  const title = config?.title || fallbackTitles[resource] || "Communication";
  useDocumentTitle(title);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [confirmDel, setConfirmDel] = useState(null);

  useEffect(() => {
    dispatch(fetchCommunication({ resource, limit: 200 }));
    dispatch(fetchClassesForDropdown());
    dispatch(fetchTeachersForDropdown());
    dispatch(fetchProfileStudents());
  }, [dispatch, resource]);
  useEffect(() => () => dispatch(clearCommunicationNotice()), [dispatch, resource]);

  const fields = config?.fields || [];
  const columns = config?.columns || ["title", "message", "status"];
  const optionsFor = (fieldDef) => {
    const src = fieldDef.options;
    if (Array.isArray(src)) return src.map((o) => ({ value: o, label: o }));
    if (src?.from === "classes") return (dropdownData.classes || []).map((c) => ({ value: c._id || c.id || c.class_text || c.name, label: c.class_text || c.name || c._id }));
    if (src?.from === "sections") return (dropdownData.sections || []).map((s) => ({ value: s._id || s.name, label: s.name || s.section || s._id }));
    if (src?.from === "students") return students.map((s) => ({ value: s.id, label: `${s.name}${s.className ? ` · ${s.className}` : ""}` }));
    if (src?.from === "teachers") return (dropdownData.teachers || []).map((t) => ({ value: t._id || t.id, label: t.name || t.teacherName || t._id }));
    if (src?.from === "groups") return (records.length ? [...new Set(records.map((r) => r.data?.groupName).filter(Boolean))] : []).map((g) => ({ value: g, label: g }));
    return [];
  };

  const filtered = useMemo(() => records.filter((record) => {
    const d = record.data || record;
    if (statusFilter !== "all" && (d.status || record.status || "Active") !== statusFilter) return false;
    if (typeFilter && d.type !== typeFilter) return false;
    if (dateFrom || dateTo) {
      const dateKeys = ["fromDate", "toDate", "startDate", "endDate", "date"];
      const dates = dateKeys.map((k) => d[k]).filter(Boolean).map((v) => new Date(v).getTime());
      if (!dates.length) return false;
      if (dateFrom && Math.min(...dates) < new Date(dateFrom).getTime()) return false;
      if (dateTo && Math.max(...dates) > new Date(dateTo).getTime() + 86400000) return false;
    }
    if (search) {
      const hay = [d.title, d.message, d.name, d.holidayName, d.eventName, d.studentName, d.groupName, d.smsName].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  }), [records, search, statusFilter, typeFilter, dateFrom, dateTo]);

  const counts = useMemo(() => {
    const c = { total: records.length, active: 0, inactive: 0 };
    records.forEach((r) => {
      const st = (r.data || r).status || r.status || "Active";
      if (["Inactive", "Draft", "Rejected"].includes(st)) c.inactive += 1; else c.active += 1;
    });
    return c;
  }, [records]);

  const openAdd = () => { setEditing(null); const init = {}; fields.forEach((f) => { if (f.defaultValue !== undefined) init[f.key] = f.defaultValue; }); setForm(init); setOpen(true); };
  const openEdit = (record) => { setEditing(record); setForm({ ...(record.data || record) }); setOpen(true); };
  const setField = (key, value) => setForm((f) => {
    const next = { ...f, [key]: value };
    // fromDate/toDate badalte hi "No. of Days" khud calculate ho jaye
    if ((key === "fromDate" || key === "toDate") && next.fromDate && next.toDate && fields.some((x) => x.key === "noOfDays")) {
      const diff = Math.round((new Date(next.toDate) - new Date(next.fromDate)) / 86400000) + 1;
      if (diff > 0) next.noOfDays = diff;
    }
    return next;
  });
  const isEmpty = (v) => v === undefined || v === null || v === "";
  const missingRequired = fields.some((f) => f.required && f.type !== "boolean" && isEmpty(form[f.key]));
  const badDateRange = Boolean(form.fromDate && form.toDate && new Date(form.toDate) < new Date(form.fromDate));
  const filtersActive = Boolean(search || dateFrom || dateTo || typeFilter || statusFilter !== "all");
  const resetFilters = () => { setSearch(""); setDateFrom(""); setDateTo(""); setTypeFilter(""); setStatusFilter("all"); };

  const pickStudent = (id) => { const s = students.find((x) => String(x.id) === String(id)); setForm((f) => ({ ...f, studentId: id, studentName: s?.name || "" })); };

  const save = () => {
    if (missingRequired || badDateRange) return;
    const payload = { ...form, status: form.status || "Active" };
    if (editing) dispatch(updateCommunication({ resource, id: editing._id, data: payload }));
    else dispatch(createCommunication({ resource, data: payload }));
    setOpen(false); setEditing(null);
  };

  const statuses = ["Active", "Inactive", "Sent", "Scheduled", "Draft"];
  const typeOptions = [...new Set(fields.filter((f) => f.type === "select" && Array.isArray(f.options)).flatMap((f) => f.options))];

  return (
    <CommunicateShell accent={accentFor(resource)}>
      <Card key={resource}>
        <CardContent sx={{ p: { xs: 1.5, md: 2 } }}>
          <PageHeader title={title} subtitle={config?.subtitle || "Manage school communication records"} accent={accentFor(resource)} actions={<>
            {config && <Button variant="contained" color="warning" startIcon={<Add />} onClick={openAdd}>Add</Button>}
            <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchCommunication({ resource, limit: 200 }))}>Refresh</Button>
          </>} />
          {config && <StatChips items={[{ label: "Total", value: counts.total, color: "#6366f1" }, { label: "Active", value: counts.active, color: "#14b8a6" }, { label: "Inactive", value: counts.inactive, color: "#f59e0b" }, { label: "Matching", value: filtered.length, color: "#ec4899" }]} />}
          {config && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2, p: 1.25, border: "1px solid #e8ebf4", borderRadius: `${R_CARD}px`, background: "linear-gradient(100deg,rgba(99,102,241,.07),rgba(14,165,233,.05) 40%,rgba(236,72,153,.06))", animation: "cmFadeUp .6s cubic-bezier(.22,1,.36,1) .2s backwards" }} alignItems="center">
              <TextField size="small" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: "#6366f1" }} /></InputAdornment>, endAdornment: search ? <InputAdornment position="end"><IconButton size="small" aria-label="Clear search" onClick={() => setSearch("")} edge="end"><Clear sx={{ fontSize: 15 }} /></IconButton></InputAdornment> : null }} sx={{ minWidth: 220, "& .MuiInputBase-input": { fontSize: 12 } }} />
              <TextField size="small" type="date" label="From" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ width: 150, "& .MuiInputBase-input": { fontSize: 12 } }} />
              <TextField size="small" type="date" label="To" value={dateTo} onChange={(e) => setDateTo(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ width: 150, "& .MuiInputBase-input": { fontSize: 12 } }} />
              <TextField size="small" select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ minWidth: 130, "& .MuiInputBase-input": { fontSize: 12 } }}>
                <MenuItem value="all">All</MenuItem>{statuses.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
              {typeOptions.length > 0 && (
                <TextField size="small" select label="Type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} sx={{ minWidth: 130, "& .MuiInputBase-input": { fontSize: 12 } }}>
                  <MenuItem value="">All</MenuItem>{typeOptions.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </TextField>
              )}
              {filtersActive && <Button size="small" color="secondary" variant="text" startIcon={<FilterAltOff sx={{ fontSize: 15 }} />} onClick={resetFilters} sx={{ ml: "auto !important" }}>Reset</Button>}
              <Chip size="small" color="primary" label={`${filtered.length} of ${records.length}`} variant="outlined" sx={filtersActive ? undefined : { ml: "auto !important" }} />
            </Stack>
          )}
          {loading ? <Stack gap={1} sx={{ py: 1 }}>{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} variant="rectangular" height={34} sx={{ opacity: 1 - i * 0.14 }} />)}</Stack> : (
            <TableContainer sx={{ border: "1px solid #e8ebf4", borderRadius: `${R_CARD}px`, bgcolor: "#fff", boxShadow: "0 1px 2px rgba(16,24,40,.04), 0 10px 24px -18px rgba(79,70,229,.35)", maxHeight: "62vh", animation: "cmFadeUp .65s cubic-bezier(.22,1,.36,1) .3s backwards" }}><Table size="small" stickyHeader><TableHead><TableRow><TableCell>S.No</TableCell>{columns.map((column) => <TableCell key={column}>{column.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}</TableCell>)}<TableCell>Status</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
              <TableBody>{filtered.length ? filtered.map((record, index) => {
                const status = cellText(record, "status");
                return <TableRow key={record._id} hover>
                  <TableCell><Box component="span" sx={{ display: "inline-grid", placeItems: "center", minWidth: 24, height: 22, px: 0.75, borderRadius: `${R_CTRL}px`, fontWeight: 700, fontSize: "0.68rem", color: colorAt(index), bgcolor: alpha(colorAt(index), 0.12), border: `1px solid ${alpha(colorAt(index), 0.25)}` }}>{index + 1}</Box></TableCell>
                  {columns.map((column, ci) => <TableCell key={column} sx={{ maxWidth: 260, ...(ci === 0 && { fontWeight: 600 }) }}>
                    {config?.imageColumn === column && cellText(record, column) !== "-" ? <Avatar src={cellText(record, column)} variant="rounded" sx={{ width: 56, height: 36, borderRadius: `${R_CTRL}px` }} /> : ["type", "target", "placement", "groupName"].includes(column) && cellText(record, column) !== "-" ? (() => { const c = accentFor(cellText(record, column)); return <Chip size="small" label={cellText(record, column)} sx={{ bgcolor: alpha(c, 0.12), color: darken(c, 0.3), border: `1px solid ${alpha(c, 0.3)}` }} />; })() : cellText(record, column)}
                  </TableCell>)}
                  <TableCell><StatusPill status={status} /></TableCell>
                  <TableCell><Tooltip title="Edit"><span><IconButton size="small" color="primary" aria-label="Edit" onClick={() => openEdit(record)} disabled={!config} sx={{ mr: 0.5, bgcolor: alpha("#6366f1", 0.1), "&:hover": { bgcolor: alpha("#6366f1", 0.2) } }}><Edit fontSize="small" /></IconButton></span></Tooltip><Tooltip title="Delete"><IconButton size="small" color="error" aria-label="Delete" onClick={() => setConfirmDel(record)} sx={{ bgcolor: alpha("#e11d48", 0.09), "&:hover": { bgcolor: alpha("#e11d48", 0.18) } }}><Delete fontSize="small" /></IconButton></Tooltip></TableCell>
                </TableRow>;
              }) : <TableRow><TableCell colSpan={columns.length + 3} align="center" sx={{ py: 7, borderBottom: 0, color: "text.secondary" }}><Stack alignItems="center" gap={1}><Box sx={{ width: 48, height: 48, display: "grid", placeItems: "center", borderRadius: `${R_CARD}px`, color: "#fff", background: "linear-gradient(135deg,#a5b4fc,#c4b5fd 50%,#f9a8d4)", boxShadow: "0 12px 20px -12px #8b5cf6", animation: "cmFloat 3.2s ease-in-out infinite" }}><Inbox /></Box><Typography sx={{ fontWeight: 700, fontSize: "0.85rem", color: "text.primary" }}>No records found</Typography><Typography variant="body2" color="text.secondary">{config ? "Add dabake nayi entry banao ya filters change karo." : "Is section ke liye abhi configuration available nahi hai."}</Typography></Stack></TableCell></TableRow>}</TableBody></Table></TableContainer>
          )}
        </CardContent>
      </Card>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm"><DialogTitle>{editing ? `Edit ${title}` : title}</DialogTitle><DialogContent><Grid container spacing={2} sx={{ pt: 1 }}>
        {fields.map((f) => {
          const opts = f.type === "select" ? optionsFor(f) : null;
          const common = { fullWidth: true, size: "small", autoFocus: f.key === fields[0]?.key, label: f.label, required: f.required, error: Boolean(f.required && f.type !== "boolean" && form[f.key] === ""), value: form[f.key] ?? "", onChange: (e) => setField(f.key, f.type === "boolean" ? e.target.checked : e.target.value), sx: { mb: 0.5 } };
          if (f.type === "boolean") return <Grid item xs={12} key={f.key}><FormControlLabel control={<Switch checked={Boolean(form[f.key])} onChange={(e) => setField(f.key, e.target.checked)} />} label={f.label} /></Grid>;
          if (f.type === "textarea") return <Grid item xs={12} key={f.key}><TextField {...common} multiline minRows={3} /></Grid>;
          if (f.type === "date") return <Grid item xs={6} key={f.key}><TextField {...common} type="date" InputLabelProps={{ shrink: true }} {...(f.key === "toDate" && badDateRange ? { error: true, helperText: "To Date, From Date se pehle nahi ho sakti" } : {})} /></Grid>;
          if (f.type === "number") return <Grid item xs={6} key={f.key}><TextField {...common} type="number" /></Grid>;
          if (opts) return <Grid item xs={12} key={f.key}><TextField {...common} select>{opts.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}</TextField></Grid>;
          return <Grid item xs={12} key={f.key}><TextField {...common} /></Grid>;
        })}
      </Grid></DialogContent><DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" disabled={saving || missingRequired || badDateRange} onClick={save}>{editing ? "Update" : "Save"}</Button></DialogActions></Dialog>
      <Dialog open={Boolean(confirmDel)} onClose={() => setConfirmDel(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete record?</DialogTitle>
        <DialogContent><Typography variant="body1" sx={{ pt: 1 }}>Ye entry hamesha ke liye delete ho jayegi. Pakka delete karna hai?</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDel(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={() => { dispatch(deleteCommunication({ resource, id: confirmDel._id })); setConfirmDel(null); }}>Delete</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearCommunicationNotice())}><Alert severity={error ? "error" : "success"}>{error || success}</Alert></Snackbar>
    </CommunicateShell>
  );
};

CommunicationPage.propTypes = { resource: PropTypes.string };
export default CommunicationPage;
