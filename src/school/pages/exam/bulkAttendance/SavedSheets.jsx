import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import {
  Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, IconButton, InputAdornment, LinearProgress, MenuItem, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  AssignmentTurnedIn, Delete, FileDownload, Groups, InboxOutlined, Lock, LockOpen,
  OpenInNew, Search, TrendingUp, WarningAmber,
} from "@mui/icons-material";
import api from "./api";
import {
  C, R, FONT, TONE, btnSx, cardSx, fieldSx, fmtDateTime, headCellSx, round1, termsForSession, toneFor,
} from "./shared";

function KpiCard({ icon: Icon, label, value, color }) {
  return (
    <Box sx={{ ...cardSx, p: 1.2, display: "flex", alignItems: "center", gap: 1.2, borderBottom: `3px solid ${color}` }}>
      <Box sx={{ width: 34, height: 34, borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: color, flexShrink: 0 }}>
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 17, fontWeight: 800, color, lineHeight: 1.15 }}>{value}</Typography>
        <Typography sx={{ fontSize: 10.5, color: C.muted, fontWeight: 600 }} noWrap>{label}</Typography>
      </Box>
    </Box>
  );
}
KpiCard.propTypes = { icon: PropTypes.elementType, label: PropTypes.string, value: PropTypes.node, color: PropTypes.string };

export default function SavedSheets({ theme, optionList, records, loading, canLock, onOpenSheet, onReload, notify }) {
  const [search, setSearch] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [termFilter, setTermFilter] = useState("");
  const [lockFilter, setLockFilter] = useState("");
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const sessions = optionList("sessions");
  const terms = useMemo(() => termsForSession(optionList("terms"), sessionFilter), [optionList, sessionFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (records || []).filter((r) => {
      if (sessionFilter && r.session !== sessionFilter) return false;
      if (termFilter && r.term !== termFilter) return false;
      if (lockFilter === "locked" && !r.locked) return false;
      if (lockFilter === "open" && r.locked) return false;
      if (!q) return true;
      return [r.className, r.section, r.term, r.session, r.examName]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [records, search, sessionFilter, termFilter, lockFilter]);

  const kpis = useMemo(() => {
    const totalSheets = filtered.length;
    const totalStudents = filtered.reduce((s, r) => s + (r.stats?.filled || 0), 0);
    const totalShortage = filtered.reduce((s, r) => s + (r.stats?.shortage || 0), 0);
    const lockedCount = filtered.filter((r) => r.locked).length;
    const weighted = filtered.filter((r) => (r.stats?.filled || 0) > 0);
    const avgPct = weighted.length
      ? round1(weighted.reduce((s, r) => s + (r.stats.avgPercentage || 0) * r.stats.filled, 0) / totalStudents)
      : 0;
    return { totalSheets, totalStudents, totalShortage, lockedCount, avgPct };
  }, [filtered]);

  const handleToggleLock = async (rec) => {
    setBusyId(rec._id);
    try {
      const res = await api.lock(rec._id, !rec.locked);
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
      const res = await api.removeSheet(deleteTarget._id);
      notify(res.message || "Sheet deleted", "success");
      setDeleteTarget(null);
      onReload();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId("");
    }
  };

  const exportSummary = () => {
    if (!filtered.length) return;
    const header = ["S.No", "Class", "Section", "Term", "Session", "Working Days", "Filled", "Total Students", "Avg %", "Shortage", "Status", "Last Updated"];
    const aoa = [
      header,
      ...filtered.map((r, i) => [
        i + 1,
        r.className,
        r.section || "All",
        r.term || "-",
        r.session,
        r.totalWorkingDays || 0,
        r.stats?.filled || 0,
        r.stats?.students || 0,
        r.stats?.avgPercentage ?? 0,
        r.stats?.shortage || 0,
        r.locked ? "Locked" : "Open",
        fmtDateTime(r.updatedAt),
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = header.map(() => ({ wch: 15 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance Summary");
    XLSX.writeFile(wb, `exam-attendance-summary${sessionFilter ? `_${sessionFilter}` : ""}.xlsx`);
  };

  const sx = fieldSx(theme.c1);
  const td = { fontSize: FONT, py: 0.9, px: 1.2, borderColor: C.line, color: C.text };

  return (
    <Box>
      {/* Summary KPIs */}
      <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
        <Grid item xs={6} sm={4} md={2.4}><KpiCard icon={AssignmentTurnedIn} label="Saved Sheets" value={kpis.totalSheets} color="#2563eb" /></Grid>
        <Grid item xs={6} sm={4} md={2.4}><KpiCard icon={Groups} label="Students Marked" value={kpis.totalStudents} color="#0d9488" /></Grid>
        <Grid item xs={6} sm={4} md={2.4}><KpiCard icon={TrendingUp} label="Overall Avg %" value={`${kpis.avgPct}%`} color="#7c3aed" /></Grid>
        <Grid item xs={6} sm={6} md={2.4}><KpiCard icon={WarningAmber} label="Shortage Cases" value={kpis.totalShortage} color="#dc2626" /></Grid>
        <Grid item xs={12} sm={6} md={2.4}><KpiCard icon={Lock} label="Locked Sheets" value={`${kpis.lockedCount}/${kpis.totalSheets}`} color="#d97706" /></Grid>
      </Grid>

      {/* Filters */}
      <Stack direction={{ xs: "column", md: "row" }} spacing={1.2} sx={{ mb: 1.5 }} alignItems={{ md: "center" }}>
        <TextField size="small" placeholder="Search class, section, term…" value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ ...sx, minWidth: 230 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: theme.c1 }} /></InputAdornment> }} />
        <TextField select size="small" label="Session" value={sessionFilter} onChange={(e) => setSessionFilter(e.target.value)} sx={{ ...sx, minWidth: 145 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All Sessions</MenuItem>
          {sessions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Term" value={termFilter} onChange={(e) => setTermFilter(e.target.value)} sx={{ ...sx, minWidth: 150 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All Terms</MenuItem>
          {terms.map((t) => <MenuItem key={t.id || t.value} value={t.value} sx={{ fontSize: FONT }}>{t.label}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Lock State" value={lockFilter} onChange={(e) => setLockFilter(e.target.value)} sx={{ ...sx, minWidth: 130 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All</MenuItem>
          <MenuItem value="open" sx={{ fontSize: FONT }}>Open</MenuItem>
          <MenuItem value="locked" sx={{ fontSize: FONT }}>Locked</MenuItem>
        </TextField>
        <Box sx={{ flexGrow: 1 }} />
        <Button size="small" variant="outlined" startIcon={<FileDownload />} onClick={exportSummary} disabled={!filtered.length}
          sx={{ ...btnSx, height: 36, color: theme.c1, borderColor: `${theme.c1}66` }}>
          Export Summary
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ ...cardSx, overflow: "auto" }}>
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
            <CircularProgress size={30} sx={{ color: theme.c1 }} />
          </Box>
        ) : (
          <Table size="small" sx={{ minWidth: 960 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={headCellSx(theme)}>S.No</TableCell>
                <TableCell sx={headCellSx(theme)}>Class & Section</TableCell>
                <TableCell sx={headCellSx(theme)}>Term</TableCell>
                <TableCell sx={headCellSx(theme)}>Session</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Working Days</TableCell>
                <TableCell sx={headCellSx(theme)}>Coverage</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Avg %</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Shortage</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Status</TableCell>
                <TableCell sx={headCellSx(theme)}>Last Updated</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length ? filtered.map((rec, idx) => {
                const st = rec.stats || {};
                const total = st.students || 0;
                const filled = st.filled || 0;
                const covPct = total ? Math.round((filled / total) * 100) : 0;
                const avgTone = toneFor(st.avgPercentage, st.threshold || 75);
                const busy = busyId === rec._id;
                return (
                  <TableRow key={rec._id} hover sx={{ "&:nth-of-type(even)": { background: `${theme.tint}66` } }}>
                    <TableCell sx={{ ...td, color: theme.c1, fontWeight: 700 }}>{idx + 1}</TableCell>
                    <TableCell sx={td}>
                      <Typography sx={{ fontSize: FONT, fontWeight: 700, color: C.ink }}>
                        {rec.className}{rec.section ? ` – ${rec.section}` : " (All)"}
                      </Typography>
                    </TableCell>
                    <TableCell sx={td}>
                      <Chip size="small" label={rec.term || rec.examName || "-"} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: theme.tint, color: theme.c1 }} />
                    </TableCell>
                    <TableCell sx={td}>{rec.session}</TableCell>
                    <TableCell sx={{ ...td, textAlign: "center", fontWeight: 700 }}>{rec.totalWorkingDays || "-"}</TableCell>
                    <TableCell sx={{ ...td, minWidth: 120 }}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.ink }}>{filled}/{total}</Typography>
                        <Typography sx={{ fontSize: 10.5, color: C.muted }}>{covPct}%</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={covPct}
                        sx={{ height: 5, borderRadius: 3, background: C.line, "& .MuiLinearProgress-bar": { background: theme.c1 } }} />
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center" }}>
                      <Chip size="small" label={`${st.avgPercentage ?? 0}%`}
                        sx={{ height: 20, fontSize: 10.5, fontWeight: 800, background: avgTone.bg, color: avgTone.fg, border: `1px solid ${avgTone.bd}` }} />
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center" }}>
                      {st.shortage ? (
                        <Chip size="small" label={`${st.shortage} (<${st.threshold || 75}%)`}
                          sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: TONE.bad.bg, color: TONE.bad.fg }} />
                      ) : <Typography sx={{ fontSize: 11, color: TONE.good.fg, fontWeight: 600 }}>0</Typography>}
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center" }}>
                      <Chip size="small" icon={rec.locked ? <Lock sx={{ fontSize: 12 }} /> : <LockOpen sx={{ fontSize: 12 }} />}
                        label={rec.locked ? "Locked" : "Open"}
                        sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: rec.locked ? TONE.bad.bg : TONE.good.bg, color: rec.locked ? TONE.bad.fg : TONE.good.fg }} />
                    </TableCell>
                    <TableCell sx={{ ...td, whiteSpace: "nowrap", fontSize: 11, color: C.muted }}>{fmtDateTime(rec.updatedAt)}</TableCell>
                    <TableCell sx={{ ...td, textAlign: "center", whiteSpace: "nowrap" }}>
                      <Tooltip title="Open in Attendance Editor">
                        <IconButton size="small" onClick={() => onOpenSheet(rec)}
                          sx={{ mr: 0.4, color: theme.c1, background: theme.tint, borderRadius: R, "&:hover": { background: theme.c1, color: "#fff" } }}>
                          <OpenInNew sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      {canLock ? (
                        <Tooltip title={rec.locked ? "Unlock sheet" : "Lock sheet"}>
                          <span>
                            <IconButton size="small" disabled={busy} onClick={() => handleToggleLock(rec)}
                              sx={{ mr: 0.4, color: rec.locked ? "#16a34a" : "#d97706", background: rec.locked ? "#f0fdf4" : "#fffbeb", borderRadius: R }}>
                              {rec.locked ? <LockOpen sx={{ fontSize: 14 }} /> : <Lock sx={{ fontSize: 14 }} />}
                            </IconButton>
                          </span>
                        </Tooltip>
                      ) : null}
                      <Tooltip title={rec.locked ? "Unlock before deleting" : "Delete sheet"}>
                        <span>
                          <IconButton size="small" disabled={busy || rec.locked} onClick={() => setDeleteTarget(rec)}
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
                  <TableCell colSpan={11} align="center" sx={{ py: 7, border: 0 }}>
                    <InboxOutlined sx={{ fontSize: 40, color: theme.c2 }} />
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: C.ink, mt: 0.8 }}>
                      {records.length ? "No saved sheets match your filter" : "No Attendance Sheets saved yet"}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 0.3 }}>
                      Switch to the <b>Attendance Entry</b> tab, select a class & term, and save your first sheet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Box>

      {/* Delete confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => !busyId && setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 13.5, fontWeight: 800, color: "#be123c" }}>Delete Attendance Sheet</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: FONT, color: C.text }}>
            Permanently delete exam attendance for <b>{deleteTarget?.className}{deleteTarget?.section ? ` – ${deleteTarget.section}` : ""}</b> ({deleteTarget?.term}, {deleteTarget?.session})?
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

SavedSheets.propTypes = {
  theme: PropTypes.object.isRequired,
  optionList: PropTypes.func.isRequired,
  records: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  canLock: PropTypes.bool,
  onOpenSheet: PropTypes.func.isRequired,
  onReload: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,
};
