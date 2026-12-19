import React, { useEffect, useMemo, useState } from "react";
import { CommunicateShell, PageHeader, StatChips, StatusPill, FilterBar, EmptyState, accentFor } from "./communicateTheme";
import { alpha, darken } from "@mui/material/styles";
import { Alert, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, InputAdornment, MenuItem, Skeleton, Snackbar, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Tooltip } from "@mui/material";
import { Add, AttachFile, Campaign, Delete, Refresh, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { createCommunication, deleteCommunication, fetchCommunication, clearCommunicationNotice } from "../../../state/communicationSlice";
import { fetchClassesForDropdown } from "../../../state/academicModuleSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const ACCENT = "#0ea5e9";
const resource = "circular";
const emptyForm = { message: "", fromDate: "", toDate: "", className: "", section: "", attachmentUrl: "" };
const fmt = (v) => (v ? new Date(v).toLocaleDateString() : "-");

export default function Circular() {
  useDocumentTitle("Circular");
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.communication);
  const { dropdownData } = useSelector((state) => state.academicModule);
  const [tab, setTab] = useState("student");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => { dispatch(fetchCommunication({ resource, limit: 200 })); dispatch(fetchClassesForDropdown()); }, [dispatch]);
  useEffect(() => () => dispatch(clearCommunicationNotice()), [dispatch]);

  // Tab ke hisaab se filter (purane records jinme audience nahi hai, wo "student" maane jaayenge)
  const tabRecords = useMemo(() => records.filter((r) => ((r.data || {}).audience || "student") === tab), [records, tab]);

  const list = useMemo(() => tabRecords.filter((r) => {
    const d = r.data || {};
    if (search && !(d.message || "").toLowerCase().includes(search.toLowerCase())) return false;
    if (dateFrom && d.fromDate && new Date(d.fromDate) < new Date(dateFrom)) return false;
    if (dateTo && d.toDate && new Date(d.toDate) > new Date(dateTo)) return false;
    return true;
  }), [tabRecords, search, dateFrom, dateTo]);

  const activeCount = tabRecords.filter((r) => ((r.data || {}).status || "Active") === "Active").length;
  const attachCount = tabRecords.filter((r) => (r.data || {}).attachmentUrl).length;

  const save = () => { dispatch(createCommunication({ resource, data: { ...form, audience: tab, status: "Active" } })); setForm(emptyForm); setOpen(false); };
  const label = tab === "student" ? "Student" : "Staff";

  return (
    <CommunicateShell accent={ACCENT}>
      <Card sx={{ maxWidth: 1200, mx: "auto" }}>
        <CardContent sx={{ p: { xs: 1.5, md: 2 } }}>
          <PageHeader
            title="Circular" subtitle="Student & staff circulars with attachments" accent={ACCENT} icon={Campaign}
            actions={<>
              <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchCommunication({ resource, limit: 200 }))}>Refresh</Button>
              <Button variant="contained" color="warning" startIcon={<Add />} onClick={() => setOpen(true)}>Add {label} Circular</Button>
            </>}
          />
          <StatChips items={[{ label: `${label} circulars`, value: tabRecords.length, color: "#0ea5e9" }, { label: "Active", value: activeCount, color: "#22c55e" }, { label: "With attachment", value: attachCount, color: "#8b5cf6" }]} />
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 1.5 }}>
            <Tab label="Student Circular" value="student" /><Tab label="Staff Circular" value="staff" />
          </Tabs>

          <FilterBar>
            <TextField placeholder="Search message" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 200 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: "#8b95b3" }} /></InputAdornment> }} />
            <TextField type="date" label="Start" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ width: 150 }} />
            <TextField type="date" label="End" value={dateTo} onChange={(e) => setDateTo(e.target.value)} InputLabelProps={{ shrink: true }} sx={{ width: 150 }} />
            <Chip size="small" color="primary" variant="outlined" label={`${list.length} records`} sx={{ ml: "auto !important" }} />
          </FilterBar>

          {loading ? (
            <Stack gap={1}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} variant="rectangular" height={34} sx={{ opacity: 1 - i * 0.17 }} />)}</Stack>
          ) : (
            <TableContainer sx={{ border: "1px solid #e8ebf4", borderRadius: "5px", bgcolor: "#fff", animation: "cmFadeUp .6s cubic-bezier(.22,1,.36,1) .2s backwards" }}>
              <Table size="small">
                <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Message</TableCell><TableCell>Class</TableCell><TableCell>Section</TableCell><TableCell>Attachment</TableCell><TableCell>From</TableCell><TableCell>To</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
                <TableBody>
                  {list.map((r, i) => {
                    const d = r.data || {}; const cc = accentFor(d.className || "All");
                    return (
                      <TableRow key={r._id} hover>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell sx={{ maxWidth: 280 }}>{d.message}</TableCell>
                        <TableCell><Chip size="small" label={d.className || "All"} sx={{ bgcolor: alpha(cc, 0.12), color: darken(cc, 0.25), border: `1px solid ${alpha(cc, 0.3)}` }} /></TableCell>
                        <TableCell>{d.section || "All"}</TableCell>
                        <TableCell>{d.attachmentUrl ? <Chip size="small" clickable component="a" href={d.attachmentUrl} target="_blank" rel="noreferrer" icon={<AttachFile sx={{ fontSize: 13 }} />} label="View" color="info" variant="outlined" /> : "-"}</TableCell>
                        <TableCell>{fmt(d.fromDate)}</TableCell>
                        <TableCell>{fmt(d.toDate)}</TableCell>
                        <TableCell><StatusPill status={d.status || "Active"} /></TableCell>
                        <TableCell><Tooltip title="Delete"><IconButton size="small" color="error" aria-label="Delete" onClick={() => dispatch(deleteCommunication({ resource, id: r._id }))} sx={{ bgcolor: alpha("#e11d48", 0.09), "&:hover": { bgcolor: alpha("#e11d48", 0.18) } }}><Delete fontSize="small" /></IconButton></Tooltip></TableCell>
                      </TableRow>
                    );
                  })}
                  {!list.length && <TableRow><TableCell colSpan={9} sx={{ borderBottom: 0 }}><EmptyState icon={Campaign} title="No circulars found" hint={`Add ${label} Circular dabake naya circular banao.`} /></TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
            <DialogTitle>Add {label} Circular</DialogTitle>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}><TextField fullWidth multiline minRows={4} label="Message" value={form.message} onChange={setField("message")} /></Grid>
                <Grid item xs={6}><TextField fullWidth type="date" label="From Date" InputLabelProps={{ shrink: true }} value={form.fromDate} onChange={setField("fromDate")} /></Grid>
                <Grid item xs={6}><TextField fullWidth type="date" label="To Date" InputLabelProps={{ shrink: true }} value={form.toDate} onChange={setField("toDate")} /></Grid>
                {tab === "student" && <>
                  <Grid item xs={6}>
                    <TextField fullWidth select label="Class" value={form.className} onChange={setField("className")}>
                      <MenuItem value="">All Classes</MenuItem>
                      {(dropdownData.classes || []).map((c) => <MenuItem key={c._id || c.class_text} value={c.class_text || c.name}>{c.class_text || c.name}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid item xs={6}><TextField fullWidth label="Section" value={form.section} onChange={setField("section")} /></Grid>
                </>}
                <Grid item xs={12}><TextField fullWidth label="Attachment URL (Image / PDF)" value={form.attachmentUrl} onChange={setField("attachmentUrl")} /></Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="contained" disabled={saving || !form.message.trim()} onClick={save}>Submit</Button>
            </DialogActions>
          </Dialog>
        </CardContent>
      </Card>
      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearCommunicationNotice())}><Alert severity={error ? "error" : "success"}>{error || success}</Alert></Snackbar>
    </CommunicateShell>
  );
}
