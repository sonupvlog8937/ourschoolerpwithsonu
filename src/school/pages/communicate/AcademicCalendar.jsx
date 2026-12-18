import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { CommunicateShell, PageHeader, FilterBar, EmptyState, StatusPill, R_CARD, lineColor } from "./communicateTheme";
import { alpha, darken } from "@mui/material/styles";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, InputAdornment, MenuItem, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { Add, ChevronLeft, ChevronRight, Delete, EventNote, Refresh, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { createCommunication, deleteCommunication, fetchCommunication } from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const ACCENT = "#8b5cf6";
const ease = "cubic-bezier(.22,1,.36,1)";
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const typeColors = { Exam: "#ef4444", Event: "#6366f1", Holiday: "#22c55e", Meeting: "#f59e0b", Other: "#ec4899" };
const types = Object.keys(typeColors);
const pad = (n) => String(n).padStart(2, "0");
const localKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const emptyForm = { title: "", type: "Event", fromDate: "", toDate: "", description: "" };

export default function AcademicCalendar() {
  useDocumentTitle("Academic Calendar");
  const dispatch = useDispatch();
  const { records, loading, saving } = useSelector((state) => state.communication);
  const [view, setView] = useState("calendar");
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  // Holidays ka alag fetch hata diya: dono fetch same `records` overwrite karte the, jo last aaya wahi dikhta tha.
  useEffect(() => { dispatch(fetchCommunication({ resource: "academic-calendar", limit: 200 })); }, [dispatch]);

  const list = useMemo(() => records.filter((r) => {
    const d = r.data || {};
    if (typeFilter && d.type !== typeFilter) return false;
    if (search && !(d.title || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [records, typeFilter, search]);

  const byDay = useMemo(() => {
    const map = {};
    list.forEach((r) => {
      const d = r.data || {};
      if (!d.fromDate) return;
      const start = new Date(d.fromDate); const end = d.toDate ? new Date(d.toDate) : start;
      for (let t = start.getTime(); t <= end.getTime(); t += 86400000) {
        const key = new Date(t).toISOString().slice(0, 10);
        (map[key] = map[key] || []).push(d);
      }
    });
    return map;
  }, [list]);

  const typeCounts = useMemo(() => {
    const c = {};
    records.forEach((r) => {
      const d = r.data || {};
      if (!d.fromDate) return;
      const dt = new Date(d.fromDate);
      if (dt.getFullYear() === cursor.y && dt.getMonth() === cursor.m) c[d.type] = (c[d.type] || 0) + 1;
    });
    return c;
  }, [records, cursor]);

  const days = useMemo(() => {
    const startOffset = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7; // Monday start
    const total = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const cells = Array(startOffset).fill(null);
    for (let d = 1; d <= total; d++) cells.push(d);
    return cells;
  }, [cursor]);

  const todayKey = localKey(new Date());
  const prev = () => setCursor((c) => ({ y: c.m === 0 ? c.y - 1 : c.y, m: c.m === 0 ? 11 : c.m - 1 }));
  const next = () => setCursor((c) => ({ y: c.m === 11 ? c.y + 1 : c.y, m: c.m === 11 ? 0 : c.m + 1 }));
  const goToday = () => { const d = new Date(); setCursor({ y: d.getFullYear(), m: d.getMonth() }); };

  const save = () => {
    dispatch(createCommunication({ resource: "academic-calendar", data: { ...form, status: "Active" } }));
    setForm(emptyForm); setOpen(false);
  };

  return (
    <CommunicateShell accent={ACCENT}>
      <Card sx={{ maxWidth: 1100, mx: "auto" }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <PageHeader
            title="Academic Calendar" subtitle="Term-wise events, exams and holidays" accent={ACCENT} icon={EventNote}
            actions={<>
              <Button size="small" variant={view === "calendar" ? "contained" : "outlined"} onClick={() => setView("calendar")}>Calendar</Button>
              <Button size="small" variant={view === "list" ? "contained" : "outlined"} onClick={() => setView("list")}>List</Button>
              <Button variant="contained" color="warning" size="small" startIcon={<Add />} onClick={() => setOpen(true)}>Add</Button>
              <IconButton size="small" aria-label="Refresh" onClick={() => dispatch(fetchCommunication({ resource: "academic-calendar", limit: 200 }))}><Refresh fontSize="small" /></IconButton>
            </>}
          />

          <FilterBar>
            <IconButton size="small" aria-label="Previous month" onClick={prev}><ChevronLeft /></IconButton>
            <Typography sx={{ fontWeight: 800, minWidth: 130, textAlign: "center", fontSize: "0.9rem" }}>{monthNames[cursor.m]} {cursor.y}</Typography>
            <IconButton size="small" aria-label="Next month" onClick={next}><ChevronRight /></IconButton>
            <Button size="small" onClick={goToday}>Today</Button>
            <TextField placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 180, ml: "auto !important" }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#8b95b3" }} /></InputAdornment> }} />
            <TextField select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} SelectProps={{ displayEmpty: true }} sx={{ minWidth: 130 }}>
              <MenuItem value="">All types</MenuItem>
              {types.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </FilterBar>

          <Stack direction="row" gap={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
            {types.map((t) => {
              const c = typeColors[t]; const active = typeFilter === t;
              return (
                <Chip key={t} size="small" clickable onClick={() => setTypeFilter(active ? "" : t)}
                  label={`${t}${typeCounts[t] ? ` · ${typeCounts[t]}` : ""}`}
                  sx={{ bgcolor: alpha(c, active ? 0.26 : 0.1), color: darken(c, 0.25), border: `1px solid ${alpha(c, active ? 0.7 : 0.3)}`, "&:hover": { bgcolor: alpha(c, 0.2), transform: "translateY(-1px)" } }} />
              );
            })}
          </Stack>

          {view === "calendar" ? (
            <Box key={`${cursor.y}-${cursor.m}`} sx={{ animation: `cmFadeUp .45s ${ease} backwards` }}>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", mb: 0.5 }}>
                {weekDays.map((d, i) => <Typography key={d} align="center" variant="caption" sx={{ py: 0.5, fontWeight: 700, color: i > 4 ? "#ec4899" : "text.secondary" }}>{d}</Typography>)}
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", border: `1px solid ${lineColor}`, borderRadius: `${R_CARD}px`, overflow: "hidden", bgcolor: "#fff" }}>
                {days.map((d, i) => {
                  const key = d ? `${cursor.y}-${pad(cursor.m + 1)}-${pad(d)}` : null;
                  const items = key ? byDay[key] || [] : [];
                  const isToday = key === todayKey;
                  const weekend = i % 7 > 4;
                  return (
                    <Box key={i} sx={{ minHeight: { xs: 64, md: 96 }, p: 0.6, borderRight: `1px solid ${lineColor}`, borderBottom: `1px solid ${lineColor}`, bgcolor: weekend ? "#fbf9ff" : "#fff", transition: "background-color .25s", "&:hover": d ? { bgcolor: alpha(ACCENT, 0.06) } : undefined }}>
                      {d && <>
                        <Box sx={{ display: "inline-grid", placeItems: "center", minWidth: 22, height: 22, borderRadius: "4px", fontSize: "0.7rem", fontWeight: isToday ? 800 : 500, color: isToday ? "#fff" : "text.primary", background: isToday ? "linear-gradient(135deg,#8b5cf6,#ec4899)" : "transparent", boxShadow: isToday ? "0 6px 12px -6px #8b5cf6" : "none" }}>{d}</Box>
                        {items.slice(0, 2).map((it, j) => {
                          const c = typeColors[it.type] || typeColors.Other;
                          return <Box key={j} title={it.title} sx={{ mt: 0.4, px: 0.6, py: 0.1, fontSize: 10, fontWeight: 600, borderRadius: "3px", borderLeft: `3px solid ${c}`, bgcolor: alpha(c, 0.14), color: darken(c, 0.3), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", animation: `cmBadgeIn .4s ${ease} backwards` }}>{it.title}</Box>;
                        })}
                        {items.length > 2 && <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>+{items.length - 2} more</Typography>}
                      </>}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          ) : loading ? (
            <Stack gap={1}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rectangular" height={34} sx={{ opacity: 1 - i * 0.2 }} />)}</Stack>
          ) : (
            <TableContainer sx={{ border: `1px solid ${lineColor}`, borderRadius: `${R_CARD}px`, bgcolor: "#fff", animation: `cmFadeUp .5s ${ease} backwards` }}>
              <Table size="small">
                <TableHead><TableRow><TableCell>Title</TableCell><TableCell>Type</TableCell><TableCell>From</TableCell><TableCell>To</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
                <TableBody>
                  {list.map((r) => {
                    const d = r.data || {}; const c = typeColors[d.type] || typeColors.Other;
                    return (
                      <TableRow key={r._id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{d.title}</TableCell>
                        <TableCell><Chip size="small" label={d.type} sx={{ bgcolor: alpha(c, 0.12), color: darken(c, 0.25), border: `1px solid ${alpha(c, 0.3)}` }} /></TableCell>
                        <TableCell>{d.fromDate ? new Date(d.fromDate).toLocaleDateString() : "-"}</TableCell>
                        <TableCell>{d.toDate ? new Date(d.toDate).toLocaleDateString() : "-"}</TableCell>
                        <TableCell><StatusPill status={d.status || "Active"} /></TableCell>
                        <TableCell><IconButton size="small" color="error" aria-label="Delete" onClick={() => dispatch(deleteCommunication({ resource: "academic-calendar", id: r._id }))} sx={{ bgcolor: alpha("#e11d48", 0.09), "&:hover": { bgcolor: alpha("#e11d48", 0.18) } }}><Delete fontSize="small" /></IconButton></TableCell>
                      </TableRow>
                    );
                  })}
                  {!list.length && <TableRow><TableCell colSpan={6} sx={{ borderBottom: 0 }}><EmptyState icon={EventNote} title="No calendar entries" hint="Add dabake nayi entry banao." /></TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <AddDialog open={open} onClose={() => setOpen(false)} form={form} setForm={setForm} onSave={save} saving={saving} />
        </CardContent>
      </Card>
    </CommunicateShell>
  );
}

function AddDialog({ open, onClose, form, setForm, onSave, saving }) {
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add Calendar Entry</DialogTitle>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12}><TextField fullWidth label="Title" value={form.title} onChange={set("title")} /></Grid>
          <Grid item xs={6}><TextField fullWidth select label="Type" value={form.type} onChange={set("type")}>{types.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}</TextField></Grid>
          <Grid item xs={6}><TextField fullWidth label="From Date" type="date" InputLabelProps={{ shrink: true }} value={form.fromDate} onChange={set("fromDate")} /></Grid>
          <Grid item xs={12}><TextField fullWidth label="To Date" type="date" InputLabelProps={{ shrink: true }} value={form.toDate} onChange={set("toDate")} /></Grid>
          <Grid item xs={12}><TextField fullWidth label="Description" multiline minRows={3} value={form.description} onChange={set("description")} /></Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={saving || !form.title.trim() || !form.fromDate} onClick={onSave}>Submit</Button>
      </DialogActions>
    </Dialog>
  );
}
AddDialog.propTypes = { open: PropTypes.bool, onClose: PropTypes.func, form: PropTypes.object, setForm: PropTypes.func, onSave: PropTypes.func, saving: PropTypes.bool };
