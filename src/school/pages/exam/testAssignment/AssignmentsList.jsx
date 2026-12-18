import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import {
  Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, Grid, IconButton, InputAdornment, LinearProgress, MenuItem, Stack, Table,
  TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  Add, Assignment, CheckCircle, ContentCopy, Delete, Edit, FileDownload, Groups, InboxOutlined,
  Launch, Lock, LockOpen, PlayCircle, Search, TrendingUp,
} from "@mui/icons-material";
import api from "./api";
import {
  C, R, FONT, SOURCE_META, btnSx, cardSx, copyText, fieldSx, fmtDate, headCellSx, toneOf,
} from "./shared";

function Kpi({ icon: Icon, label, value, sub, color }) {
  return (
    <Box sx={{ ...cardSx, p: 1.2, display: "flex", alignItems: "center", gap: 1.2, borderBottom: `3px solid ${color}` }}>
      <Box sx={{ width: 34, height: 34, borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: color, flexShrink: 0 }}>
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 17, fontWeight: 800, color, lineHeight: 1.15 }}>{value}</Typography>
        <Typography sx={{ fontSize: 10.5, color: C.muted, fontWeight: 600 }} noWrap>{label}{sub ? ` · ${sub}` : ""}</Typography>
      </Box>
    </Box>
  );
}
Kpi.propTypes = { icon: PropTypes.elementType, label: PropTypes.string, value: PropTypes.node, sub: PropTypes.string, color: PropTypes.string };

export default function AssignmentsList({
  theme, optionList, records, loading, onOpenDetail, onEdit, onCreateNew, onReload, notify,
}) {
  const [search, setSearch] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dupTarget, setDupTarget] = useState(null);
  const [dupForm, setDupForm] = useState({ title: "", classId: "", section: "", assignAllClass: true });

  const sessions = optionList("sessions");
  const classes = optionList("classes");
  const sections = optionList("sections");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (records || []).filter((r) => {
      if (sessionFilter && r.session !== sessionFilter) return false;
      if (classFilter && r.className !== classFilter) return false;
      if (sourceFilter && r.sourceType !== sourceFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (!q) return true;
      return [r.title, r.testCode, r.subject, r.className, r.section, r.term]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [records, search, sessionFilter, classFilter, sourceFilter, statusFilter]);

  const kpis = useMemo(() => {
    const total = filtered.length;
    const active = filtered.filter((r) => r.status === "Active" || r.status === "Scheduled").length;
    const assigned = filtered.reduce((s, r) => s + (r.stats?.total ?? r.studentsCount ?? 0), 0);
    const completed = filtered.reduce((s, r) => s + (r.stats?.completed ?? r.completedCount ?? 0), 0);
    const completionPct = assigned ? Math.round((completed / assigned) * 100) : 0;
    const withAvg = filtered.filter((r) => (r.stats?.avgPercentage || 0) > 0);
    const avgPct = withAvg.length
      ? Math.round((withAvg.reduce((s, r) => s + r.stats.avgPercentage, 0) / withAvg.length) * 10) / 10
      : 0;
    return { total, active, assigned, completed, completionPct, avgPct };
  }, [filtered]);

  const handleCopyCode = async (code) => {
    try {
      await copyText(code);
      notify(`Copied test code: ${code}`, "success");
    } catch {
      notify("Could not copy code", "error");
    }
  };

  const handleToggleStatus = async (rec) => {
    const next = rec.status === "Active" ? "Closed" : "Active";
    setBusyId(rec._id);
    try {
      const res = await api.toggleStatus(rec._id, next);
      notify(res.message, "success");
      onReload();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      const res = await api.remove(deleteTarget._id);
      notify(res.message || "Assignment deleted", "success");
      setDeleteTarget(null);
      onReload();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId("");
    }
  };

  const openDuplicate = (rec) => {
    const cls = classes.find((c) => c.label === rec.className);
    setDupTarget(rec);
    setDupForm({ title: `${rec.title} (Copy)`, classId: cls?.value || "", section: "", assignAllClass: true });
  };

  const handleDuplicate = async () => {
    if (!dupTarget) return;
    setBusyId(dupTarget._id);
    try {
      const cls = classes.find((c) => c.value === dupForm.classId);
      const res = await api.duplicate(dupTarget._id, {
        title: dupForm.title.trim() || `${dupTarget.title} (Copy)`,
        classId: dupForm.classId || undefined,
        className: cls?.label || dupTarget.className,
        section: dupForm.section,
        assignAllClass: dupForm.assignAllClass,
      });
      notify(res.message || "Assignment duplicated", "success");
      setDupTarget(null);
      onReload();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId("");
    }
  };

  const exportSummary = () => {
    if (!filtered.length) return;
    const header = ["S.No", "Title", "Test Code", "Source", "Class", "Section", "Subject", "Session", "Duration (m)", "Total Marks", "Assigned", "Completed", "Avg %", "Status", "Created"];
    const aoa = [
      header,
      ...filtered.map((r, i) => [
        i + 1, r.title, r.testCode, SOURCE_META[r.sourceType]?.label || r.sourceType, r.className || "-",
        r.section || "All", r.subject || "-", r.session || "-", r.durationMinutes || 30, r.totalMarks || 0,
        r.stats?.total ?? r.studentsCount ?? 0, r.stats?.completed ?? r.completedCount ?? 0,
        r.stats?.avgPercentage ?? 0, r.status, fmtDate(r.createdAt || r.date),
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = header.map(() => ({ wch: 15 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Test Assignments");
    XLSX.writeFile(wb, "test-assignments-summary.xlsx");
  };

  const sx = fieldSx(theme.c1);
  const td = { fontSize: FONT, py: 0.9, px: 1.1, borderColor: C.line, color: C.text };

  return (
    <Box>
      {/* KPI Strip */}
      <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
        <Grid item xs={6} sm={4} md={2.4}><Kpi icon={Assignment} label="Total Tests" value={kpis.total} color="#2563eb" /></Grid>
        <Grid item xs={6} sm={4} md={2.4}><Kpi icon={PlayCircle} label="Active / Open" value={kpis.active} color="#16a34a" /></Grid>
        <Grid item xs={6} sm={4} md={2.4}><Kpi icon={Groups} label="Students Assigned" value={kpis.assigned} color="#0d9488" /></Grid>
        <Grid item xs={6} sm={6} md={2.4}><Kpi icon={CheckCircle} label="Completed" value={kpis.completed} sub={`${kpis.completionPct}%`} color="#7c3aed" /></Grid>
        <Grid item xs={12} sm={6} md={2.4}><Kpi icon={TrendingUp} label="Avg Score" value={`${kpis.avgPct}%`} color="#d97706" /></Grid>
      </Grid>

      {/* Filter Toolbar */}
      <Stack direction={{ xs: "column", lg: "row" }} spacing={1} sx={{ mb: 1.5 }} alignItems={{ lg: "center" }}>
        <TextField size="small" placeholder="Search test name, code, subject…" value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ ...sx, minWidth: 230 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: theme.c1 }} /></InputAdornment> }} />
        <TextField select size="small" label="Session" value={sessionFilter} onChange={(e) => setSessionFilter(e.target.value)} sx={{ ...sx, minWidth: 135 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All Sessions</MenuItem>
          {sessions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Class" value={classFilter} onChange={(e) => setClassFilter(e.target.value)} sx={{ ...sx, minWidth: 130 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All Classes</MenuItem>
          {classes.map((c) => <MenuItem key={c.value} value={c.label} sx={{ fontSize: FONT }}>{c.label}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Source" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} sx={{ ...sx, minWidth: 135 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All Sources</MenuItem>
          {Object.entries(SOURCE_META).map(([k, v]) => <MenuItem key={k} value={k} sx={{ fontSize: FONT }}>{v.label}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ ...sx, minWidth: 120 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All</MenuItem>
          {["Active", "Scheduled", "Draft", "Completed", "Closed"].map((s) => <MenuItem key={s} value={s} sx={{ fontSize: FONT }}>{s}</MenuItem>)}
        </TextField>
        <Box sx={{ flexGrow: 1 }} />
        <Stack direction="row" spacing={0.8}>
          <Button size="small" variant="outlined" startIcon={<FileDownload />} onClick={exportSummary} disabled={!filtered.length}
            sx={{ ...btnSx, height: 36, color: theme.c1, borderColor: `${theme.c1}66` }}>
            Export
          </Button>
          <Button size="small" variant="contained" disableElevation startIcon={<Add />} onClick={onCreateNew}
            sx={{ ...btnSx, height: 36, background: theme.grad }}>
            Assign Test
          </Button>
        </Stack>
      </Stack>

      {/* Table */}
      <Box sx={{ ...cardSx, overflow: "auto" }}>
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
            <CircularProgress size={30} sx={{ color: theme.c1 }} />
          </Box>
        ) : (
          <Table size="small" sx={{ minWidth: 1040 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={headCellSx(theme)}>S.No</TableCell>
                <TableCell sx={headCellSx(theme)}>Test Name & Subject</TableCell>
                <TableCell sx={headCellSx(theme)}>Test Code</TableCell>
                <TableCell sx={headCellSx(theme)}>Source</TableCell>
                <TableCell sx={headCellSx(theme)}>Class</TableCell>
                <TableCell sx={headCellSx(theme)}>Specs & Due</TableCell>
                <TableCell sx={headCellSx(theme)}>Progress</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Avg %</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Status</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length ? filtered.map((rec, idx) => {
                const st = rec.stats || {};
                const total = st.total ?? rec.studentsCount ?? 0;
                const completed = st.completed ?? rec.completedCount ?? 0;
                const pct = total ? Math.round((completed / total) * 100) : 0;
                const sMeta = SOURCE_META[rec.sourceType] || SOURCE_META.External;
                const stTone = toneOf(rec.status);
                const busy = busyId === rec._id;

                return (
                  <TableRow key={rec._id} hover sx={{ "&:nth-of-type(even)": { background: `${theme.tint}66` } }}>
                    <TableCell sx={{ ...td, color: theme.c1, fontWeight: 700 }}>{idx + 1}</TableCell>
                    <TableCell sx={{ ...td, maxWidth: 230 }}>
                      <Typography onClick={() => onOpenDetail(rec._id)}
                        sx={{ fontSize: FONT, fontWeight: 700, color: C.ink, cursor: "pointer", "&:hover": { color: theme.c1, textDecoration: "underline" } }}>
                        {rec.title}
                      </Typography>
                      <Typography sx={{ fontSize: 10.5, color: C.muted }}>
                        {[rec.subject, rec.term, rec.session].filter(Boolean).join(" · ") || fmtDate(rec.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={td}>
                      <Tooltip title="Click to copy test code">
                        <Chip size="small" label={rec.testCode || "-"} onClick={() => handleCopyCode(rec.testCode)}
                          icon={<ContentCopy sx={{ fontSize: "12px !important" }} />}
                          sx={{ height: 22, fontSize: 10.5, fontWeight: 700, fontFamily: "monospace", bgcolor: C.bg, border: `1px solid ${C.lineStrong}`, cursor: "pointer" }} />
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={td}>
                      <Chip size="small" label={sMeta.label}
                        sx={{ height: 20, fontSize: 10, fontWeight: 700, background: sMeta.bg, color: sMeta.fg, border: `1px solid ${sMeta.bd}` }} />
                    </TableCell>
                    <TableCell sx={{ ...td, whiteSpace: "nowrap", fontWeight: 600 }}>
                      {rec.className ? `${rec.className}${rec.section ? ` – ${rec.section}` : ""}` : "-"}
                    </TableCell>
                    <TableCell sx={{ ...td, whiteSpace: "nowrap" }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 600, color: C.ink }}>
                        {rec.questionsCount ? `${rec.questionsCount} Qs · ` : ""}{rec.totalMarks ? `${rec.totalMarks} M · ` : ""}{rec.durationMinutes || 30}m
                      </Typography>
                      <Typography sx={{ fontSize: 10, color: C.muted }}>
                        {rec.dueAt ? `Due ${fmtDate(rec.dueAt)}` : `Created ${fmtDate(rec.createdAt || rec.date)}`}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ ...td, minWidth: 120 }}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.ink }}>{completed}/{total}</Typography>
                        <Typography sx={{ fontSize: 10.5, color: C.muted }}>{pct}%</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={pct}
                        sx={{ height: 5, borderRadius: 3, background: C.line, "& .MuiLinearProgress-bar": { background: theme.c1 } }} />
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center", fontWeight: 700, color: st.avgPercentage ? theme.c1 : C.faint }}>
                      {st.avgPercentage ? `${st.avgPercentage}%` : "-"}
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center" }}>
                      <Chip size="small" label={rec.status || "Active"}
                        sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: R, background: stTone.bg, color: stTone.fg, border: `1px solid ${stTone.bd}` }} />
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center", whiteSpace: "nowrap" }}>
                      <Tooltip title="Open Live Tracker & Student Links">
                        <IconButton size="small" onClick={() => onOpenDetail(rec._id)}
                          sx={{ mr: 0.4, color: theme.c1, background: theme.tint, borderRadius: R, "&:hover": { background: theme.c1, color: "#fff" } }}>
                          <Launch sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => onEdit(rec)}
                          sx={{ mr: 0.4, color: "#2563eb", background: "#eff6ff", borderRadius: R, "&:hover": { background: "#2563eb", color: "#fff" } }}>
                          <Edit sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Duplicate for Another Class">
                        <IconButton size="small" onClick={() => openDuplicate(rec)}
                          sx={{ mr: 0.4, color: "#7c3aed", background: "#f5f3ff", borderRadius: R, "&:hover": { background: "#7c3aed", color: "#fff" } }}>
                          <ContentCopy sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={rec.status === "Active" ? "Close Test" : "Reopen Test"}>
                        <span>
                          <IconButton size="small" disabled={busy} onClick={() => handleToggleStatus(rec)}
                            sx={{ mr: 0.4, color: rec.status === "Active" ? "#d97706" : "#16a34a", background: rec.status === "Active" ? "#fffbeb" : "#f0fdf4", borderRadius: R }}>
                            {rec.status === "Active" ? <Lock sx={{ fontSize: 14 }} /> : <LockOpen sx={{ fontSize: 14 }} />}
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <span>
                          <IconButton size="small" disabled={busy} onClick={() => setDeleteTarget(rec)}
                            sx={{ color: "#e11d48", background: "#fff1f2", borderRadius: R, "&:hover": { background: "#e11d48", color: "#fff" } }}>
                            <Delete sx={{ fontSize: 14 }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 7, border: 0 }}>
                    <InboxOutlined sx={{ fontSize: 42, color: theme.c2 }} />
                    <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: C.ink, mt: 0.8 }}>
                      {records.length ? "No test assignments match your filter" : "No Test Assignments yet"}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 0.3, mb: 1.5 }}>
                      Create an auto-graded Question Bank test, link an Online Exam, or assign an external test with unique student links.
                    </Typography>
                    {!records.length ? (
                      <Button size="small" variant="contained" disableElevation startIcon={<Add />} onClick={onCreateNew}
                        sx={{ ...btnSx, background: theme.grad }}>
                        Assign Your First Test
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Box>

      {/* Duplicate Dialog */}
      <Dialog open={Boolean(dupTarget)} onClose={() => !busyId && setDupTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800 }}>Duplicate Test Assignment</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="New Test Title" value={dupForm.title}
              onChange={(e) => setDupForm((p) => ({ ...p, title: e.target.value }))} sx={sx} />
            <TextField select size="small" fullWidth label="Target Class" value={dupForm.classId}
              onChange={(e) => setDupForm((p) => ({ ...p, classId: e.target.value }))} sx={sx}>
              {classes.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: FONT }}>{c.label}</MenuItem>)}
            </TextField>
            <TextField select size="small" fullWidth label="Target Section" value={dupForm.section}
              onChange={(e) => setDupForm((p) => ({ ...p, section: e.target.value }))} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>All sections</em></MenuItem>
              {sections.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
            </TextField>
            <FormControlLabel control={<Checkbox size="small" checked={dupForm.assignAllClass}
              onChange={(e) => setDupForm((p) => ({ ...p, assignAllClass: e.target.checked }))} />}
              label={<Typography sx={{ fontSize: FONT }}>Auto-assign all students in target class with fresh links</Typography>} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setDupTarget(null)} disabled={Boolean(busyId)} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={handleDuplicate} disabled={Boolean(busyId)}
            sx={{ ...btnSx, background: theme.grad }}>
            {busyId ? "Duplicating…" : "Duplicate"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => !busyId && setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 13.5, fontWeight: 800, color: "#be123c" }}>Delete Test Assignment</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: FONT, color: C.text }}>
            Permanently delete <b>{deleteTarget?.title}</b> ({deleteTarget?.testCode}) and revoke all student test links?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setDeleteTarget(null)} disabled={Boolean(busyId)} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={handleDelete} disabled={Boolean(busyId)}
            sx={{ ...btnSx, background: "#e11d48", "&:hover": { background: "#be123c" } }}>
            {busyId ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

AssignmentsList.propTypes = {
  theme: PropTypes.object.isRequired,
  optionList: PropTypes.func.isRequired,
  records: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  onOpenDetail: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onCreateNew: PropTypes.func.isRequired,
  onReload: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,
};
