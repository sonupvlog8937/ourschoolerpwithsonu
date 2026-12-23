import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import {
  Alert, Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, FormControlLabel, Grid, IconButton, InputAdornment, MenuItem,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  Add, Calculate, CalendarMonth, ContentCopy, Delete, Edit, EventAvailable, InboxOutlined,
  Search,
} from "@mui/icons-material";
import api from "./api";
import {
  C, R, FONT, TONE, btnSx, cardSx, fieldSx, fmtDate, headCellSx, termsForSession, toInputDate,
} from "./shared";
import { getCurrentAcademicSession } from "../examShared";

const emptyForm = (session = "") => ({
  name: "",
  session,
  term: "",
  classNames: [],
  workingDays: "",
  startDate: "",
  endDate: "",
  excludeSundays: true,
  excludeHolidays: true,
  remarks: "",
  status: "Active",
});

export default function WorkingDaysTemplates({ theme, optionList, templates, loading, onReload, notify }) {
  const [search, setSearch] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyForm());
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [calcResult, setCalcResult] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const sessions = optionList("sessions");
  const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);
  const currentSession = getCurrentAcademicSession({ sessions }, allMasterSettings);
  const classes = optionList("classes");
  const allTerms = optionList("terms");
  const classLabels = useMemo(() => classes.map((c) => c.label), [classes]);
  const formTerms = useMemo(() => termsForSession(allTerms, form.session), [allTerms, form.session]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (templates || []).filter((t) => {
      if (sessionFilter && t.session !== sessionFilter) return false;
      if (statusFilter && (t.status || "Active") !== statusFilter) return false;
      if (!q) return true;
      return [t.name, t.term, t.session, t.remarks, ...(t.classNames || [])]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [templates, search, sessionFilter, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(currentSession));
    setFormError("");
    setCalcResult(null);
    setDialogOpen(true);
  };

  const openEdit = (tpl, duplicate = false) => {
    setEditingId(duplicate ? null : tpl._id);
    setForm({
      name: duplicate ? `${tpl.name || `${tpl.term} ${tpl.session}`} (Copy)` : (tpl.name || ""),
      session: tpl.session || currentSession,
      term: tpl.term || "",
      classNames: Array.isArray(tpl.classNames) ? [...tpl.classNames] : [],
      workingDays: tpl.workingDays ?? "",
      startDate: toInputDate(tpl.startDate),
      endDate: toInputDate(tpl.endDate),
      excludeSundays: tpl.excludeSundays !== false,
      excludeHolidays: tpl.excludeHolidays !== false,
      remarks: tpl.remarks || "",
      status: tpl.status || "Active",
    });
    setFormError("");
    setCalcResult(null);
    setDialogOpen(true);
  };

  const handleTermChange = (termValue) => {
    const matched = formTerms.find((t) => t.value === termValue);
    setForm((p) => ({
      ...p,
      term: termValue,
      name: p.name || (termValue && p.session ? `${termValue} ${p.session}` : p.name),
      startDate: p.startDate || toInputDate(matched?.startDate),
      endDate: p.endDate || toInputDate(matched?.endDate),
    }));
    setCalcResult(null);
  };

  const handleCalculate = async () => {
    if (!form.startDate && !form.endDate && !form.term) {
      setFormError("Pick start and end dates (or select a term with dates) to calculate working days");
      return;
    }
    setCalculating(true);
    setFormError("");
    try {
      const res = await api.calculate({
        startDate: form.startDate || undefined,
        endDate: form.endDate || undefined,
        term: form.term || undefined,
        session: form.session || undefined,
        excludeSundays: form.excludeSundays,
        excludeHolidays: form.excludeHolidays,
      });
      const d = res.data;
      setCalcResult(d);
      setForm((p) => ({
        ...p,
        workingDays: String(d.workingDays),
        startDate: p.startDate || d.startDate || "",
        endDate: p.endDate || d.endDate || "",
      }));
      notify(`Calculated ${d.workingDays} working days`, "success");
    } catch (e) {
      setFormError(e.message);
    } finally {
      setCalculating(false);
    }
  };

  const handleSave = async () => {
    if (!form.session || !form.term) {
      setFormError("Session and Term are required");
      return;
    }
    const days = Number(form.workingDays);
    if (form.workingDays === "" || Number.isNaN(days) || days < 0 || days > 366) {
      setFormError("Working days must be a number between 0 and 366");
      return;
    }
    if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
      setFormError("End date must be on or after the start date");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        name: form.name.trim() || `${form.term} ${form.session}`,
        workingDays: days,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
      };
      const res = await api.saveTemplate(payload, editingId);
      notify(res.message || (editingId ? "Template updated" : "Template created"), "success");
      setDialogOpen(false);
      onReload();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.removeTemplate(deleteTarget._id);
      notify("Working-days template deleted", "success");
      setDeleteTarget(null);
      onReload();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  const sx = fieldSx(theme.c1);
  const td = { fontSize: FONT, py: 1, px: 1.2, borderColor: C.line, color: C.text };

  return (
    <Box>
      {/* Toolbar */}
      <Stack direction={{ xs: "column", md: "row" }} spacing={1.2} sx={{ mb: 1.5 }} alignItems={{ md: "center" }}>
        <TextField size="small" placeholder="Search template, term, class…" value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ ...sx, minWidth: 250 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: theme.c1 }} /></InputAdornment> }} />
        <TextField select size="small" label="Session" value={sessionFilter} onChange={(e) => setSessionFilter(e.target.value)} sx={{ ...sx, minWidth: 150 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All Sessions</MenuItem>
          {sessions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ ...sx, minWidth: 130 }}>
          <MenuItem value="" sx={{ fontSize: FONT }}>All</MenuItem>
          <MenuItem value="Active" sx={{ fontSize: FONT }}>Active</MenuItem>
          <MenuItem value="Inactive" sx={{ fontSize: FONT }}>Inactive</MenuItem>
        </TextField>
        <Box sx={{ flexGrow: 1 }} />
        <Button size="small" variant="contained" disableElevation startIcon={<Add />} onClick={openCreate}
          sx={{ ...btnSx, height: 36, background: theme.grad }}>
          New Working Days Template
        </Button>
      </Stack>

      {/* Table */}
      <Box sx={{ ...cardSx, overflow: "auto" }}>
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
            <CircularProgress size={30} sx={{ color: theme.c1 }} />
          </Box>
        ) : (
          <Table size="small" sx={{ minWidth: 880 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={headCellSx(theme)}>S.No</TableCell>
                <TableCell sx={headCellSx(theme)}>Template Name</TableCell>
                <TableCell sx={headCellSx(theme)}>Session</TableCell>
                <TableCell sx={headCellSx(theme)}>Term</TableCell>
                <TableCell sx={headCellSx(theme)}>Applicable Classes</TableCell>
                <TableCell sx={headCellSx(theme)}>Date Range</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Working Days</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Status</TableCell>
                <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length ? filtered.map((tpl, idx) => {
                const clsList = tpl.classNames || [];
                const active = (tpl.status || "Active") === "Active";
                const tone = active ? TONE.good : TONE.none;
                return (
                  <TableRow key={tpl._id} hover sx={{ "&:nth-of-type(even)": { background: `${theme.tint}66` } }}>
                    <TableCell sx={{ ...td, color: theme.c1, fontWeight: 700 }}>{idx + 1}</TableCell>
                    <TableCell sx={td}>
                      <Typography sx={{ fontSize: FONT, fontWeight: 700, color: C.ink }}>{tpl.name || `${tpl.term} ${tpl.session}`}</Typography>
                      {tpl.remarks ? <Typography sx={{ fontSize: 10.5, color: C.muted }}>{tpl.remarks}</Typography> : null}
                    </TableCell>
                    <TableCell sx={td}>{tpl.session}</TableCell>
                    <TableCell sx={td}>
                      <Chip size="small" label={tpl.term} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: theme.tint, color: theme.c1 }} />
                    </TableCell>
                    <TableCell sx={{ ...td, maxWidth: 230 }}>
                      {!clsList.length ? (
                        <Chip size="small" label="All Classes" sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: TONE.ok.bg, color: TONE.ok.fg }} />
                      ) : (
                        <Stack direction="row" spacing={0.4} flexWrap="wrap" useFlexGap>
                          {clsList.slice(0, 3).map((c) => (
                            <Chip key={c} size="small" label={c} sx={{ height: 20, fontSize: 10, background: C.bg, border: `1px solid ${C.lineStrong}` }} />
                          ))}
                          {clsList.length > 3 ? (
                            <Tooltip title={clsList.join(", ")}>
                              <Chip size="small" label={`+${clsList.length - 3} more`} sx={{ height: 20, fontSize: 10, fontWeight: 700 }} />
                            </Tooltip>
                          ) : null}
                        </Stack>
                      )}
                    </TableCell>
                    <TableCell sx={{ ...td, whiteSpace: "nowrap" }}>
                      {tpl.startDate || tpl.endDate ? (
                        <Box>
                          <Typography sx={{ fontSize: 11.5, color: C.ink }}>{fmtDate(tpl.startDate)} – {fmtDate(tpl.endDate)}</Typography>
                          <Typography sx={{ fontSize: 10, color: C.muted }}>
                            {[tpl.excludeSundays !== false && "No Sundays", tpl.excludeHolidays !== false && "No Holidays"].filter(Boolean).join(" · ") || "All calendar days"}
                          </Typography>
                        </Box>
                      ) : <Typography sx={{ fontSize: 11, color: C.faint }}>Manual entry</Typography>}
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center" }}>
                      <Chip size="small" icon={<EventAvailable sx={{ fontSize: 13 }} />} label={`${tpl.workingDays} days`}
                        sx={{ height: 22, fontSize: 11, fontWeight: 800, background: TONE.ok.bg, color: TONE.ok.fg, border: `1px solid ${TONE.ok.bd}` }} />
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center" }}>
                      <Chip size="small" label={tpl.status || "Active"}
                        sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: R, background: tone.bg, color: tone.fg, border: `1px solid ${tone.bd}` }} />
                    </TableCell>
                    <TableCell sx={{ ...td, textAlign: "center", whiteSpace: "nowrap" }}>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => openEdit(tpl, false)}
                          sx={{ mr: 0.4, color: "#2563eb", background: "#eff6ff", borderRadius: R, "&:hover": { background: "#2563eb", color: "#fff" } }}>
                          <Edit sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Duplicate">
                        <IconButton size="small" onClick={() => openEdit(tpl, true)}
                          sx={{ mr: 0.4, color: "#7c3aed", background: "#f5f3ff", borderRadius: R, "&:hover": { background: "#7c3aed", color: "#fff" } }}>
                          <ContentCopy sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => setDeleteTarget(tpl)}
                          sx={{ color: "#e11d48", background: "#fff1f2", borderRadius: R, "&:hover": { background: "#e11d48", color: "#fff" } }}>
                          <Delete sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 7, border: 0 }}>
                    <InboxOutlined sx={{ fontSize: 40, color: theme.c2 }} />
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: C.ink, mt: 0.8 }}>
                      {templates.length ? "No templates match your filter" : "No Working Days Templates yet"}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 0.3, mb: 1.5 }}>
                      Create a template per term so teachers get pre-filled working days automatically when updating attendance.
                    </Typography>
                    {!templates.length ? (
                      <Button size="small" variant="contained" disableElevation startIcon={<Add />} onClick={openCreate}
                        sx={{ ...btnSx, background: theme.grad }}>
                        Create First Template
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Box>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => !saving && setDialogOpen(false)} fullWidth maxWidth="md" PaperProps={{ sx: { borderRadius: R, overflow: "hidden" } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800, color: "#fff", background: theme.grad, py: 1.3, display: "flex", alignItems: "center", gap: 1 }}>
          <CalendarMonth fontSize="small" />
          {editingId ? "Edit Working Days Template" : "New Working Days Template"}
        </DialogTitle>
        <DialogContent dividers sx={{ background: "#fafbfc", pt: 2 }}>
          {formError ? <Alert severity="error" sx={{ mb: 1.8, fontSize: FONT, borderRadius: R }}>{formError}</Alert> : null}
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Template Name" placeholder="e.g. Term 1 Working Days" value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} sx={sx} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField select fullWidth size="small" required label="Session" value={form.session}
                onChange={(e) => setForm((p) => ({ ...p, session: e.target.value }))} sx={sx}>
                {sessions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField select fullWidth size="small" required label="Term" value={form.term}
                onChange={(e) => handleTermChange(e.target.value)} sx={sx}>
                {formTerms.map((t) => <MenuItem key={t.id || t.value} value={t.value} sx={{ fontSize: FONT }}>{t.label}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Autocomplete
                multiple disableCloseOnSelect size="small" options={classLabels} value={form.classNames}
                onChange={(_, val) => setForm((p) => ({ ...p, classNames: val }))}
                sx={sx}
                renderOption={(props, option, { selected }) => (
                  <li {...props} key={option} style={{ fontSize: FONT }}>
                    <Checkbox size="small" checked={selected} sx={{ mr: 1, p: 0.3 }} />
                    {option}
                  </li>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Applicable Classes (leave empty for All Classes)" placeholder="All classes" />
                )}
              />
            </Grid>

            {/* Date calculator card */}
            <Grid item xs={12}>
              <Box sx={{ p: 1.5, borderRadius: R, border: `1px solid ${theme.c1}33`, background: `${theme.tint}66` }}>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: theme.c1, textTransform: "uppercase", letterSpacing: 0.4, mb: 1 }}>
                  Auto-Calculate Working Days from Calendar
                </Typography>
                <Grid container spacing={1.2} alignItems="center">
                  <Grid item xs={12} sm={4}>
                    <TextField fullWidth size="small" type="date" label="Start Date" value={form.startDate}
                      onChange={(e) => { setForm((p) => ({ ...p, startDate: e.target.value })); setCalcResult(null); }}
                      InputLabelProps={{ shrink: true }} sx={sx} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField fullWidth size="small" type="date" label="End Date" value={form.endDate}
                      onChange={(e) => { setForm((p) => ({ ...p, endDate: e.target.value })); setCalcResult(null); }}
                      InputLabelProps={{ shrink: true }} sx={sx} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button fullWidth size="small" variant="contained" disableElevation onClick={handleCalculate} disabled={calculating}
                      startIcon={calculating ? <CircularProgress size={13} color="inherit" /> : <Calculate />}
                      sx={{ ...btnSx, height: 36, background: theme.grad }}>
                      {calculating ? "Calculating…" : "Calculate Days"}
                    </Button>
                  </Grid>
                  <Grid item xs={12}>
                    <Stack direction="row" spacing={2} flexWrap="wrap">
                      <FormControlLabel control={<Checkbox size="small" checked={form.excludeSundays} onChange={(e) => setForm((p) => ({ ...p, excludeSundays: e.target.checked }))} />}
                        label={<Typography sx={{ fontSize: FONT }}>Exclude Sundays</Typography>} />
                      <FormControlLabel control={<Checkbox size="small" checked={form.excludeHolidays} onChange={(e) => setForm((p) => ({ ...p, excludeHolidays: e.target.checked }))} />}
                        label={<Typography sx={{ fontSize: FONT }}>Exclude School Holidays (from Events)</Typography>} />
                    </Stack>
                  </Grid>
                </Grid>

                {calcResult ? (
                  <Alert severity="success" sx={{ mt: 1, fontSize: 11.5, borderRadius: R }}>
                    <b>{calcResult.workingDays} working days</b> calculated from {calcResult.totalDays} calendar days
                    ({calcResult.sundays} Sunday(s) and {calcResult.holidays} holiday(s) excluded).
                    {calcResult.holidayList?.length ? (
                      <Typography sx={{ fontSize: 10.5, color: C.text, mt: 0.4 }}>
                        Holidays skipped: {calcResult.holidayList.slice(0, 6).map((h) => `${h.title} (${fmtDate(h.date)})`).join(", ")}
                        {calcResult.holidayList.length > 6 ? ` +${calcResult.holidayList.length - 6} more` : ""}
                      </Typography>
                    ) : null}
                  </Alert>
                ) : null}
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" required type="number" label="Total Working Days" value={form.workingDays}
                onChange={(e) => setForm((p) => ({ ...p, workingDays: e.target.value }))}
                inputProps={{ min: 0, max: 366, step: 0.5 }} sx={sx} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select fullWidth size="small" label="Status" value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} sx={sx}>
                <MenuItem value="Active" sx={{ fontSize: FONT }}>Active</MenuItem>
                <MenuItem value="Inactive" sx={{ fontSize: FONT }}>Inactive</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Remarks" value={form.remarks}
                onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))} sx={sx} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.3 }}>
          <Button size="small" onClick={() => setDialogOpen(false)} disabled={saving} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={handleSave} disabled={saving}
            startIcon={saving ? <CircularProgress size={13} color="inherit" /> : null}
            sx={{ ...btnSx, background: theme.grad }}>
            {saving ? "Saving…" : editingId ? "Update Template" : "Save Template"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 13.5, fontWeight: 800, color: "#be123c" }}>Delete Working Days Template</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: FONT, color: C.text }}>
            Delete <b>{deleteTarget?.name || deleteTarget?.term}</b> ({deleteTarget?.workingDays} days)? Existing saved attendance sheets will not be affected.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setDeleteTarget(null)} disabled={deleting} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={handleDelete} disabled={deleting}
            sx={{ ...btnSx, background: "#e11d48", "&:hover": { background: "#be123c" } }}>
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

WorkingDaysTemplates.propTypes = {
  theme: PropTypes.object.isRequired,
  optionList: PropTypes.func.isRequired,
  templates: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  onReload: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,
};
