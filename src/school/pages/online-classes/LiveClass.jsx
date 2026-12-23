import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControlLabel, ListItemText, MenuItem, Pagination, Snackbar, Stack, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice, createOnlineClass, deleteOnlineClass, fetchCourseOptions,
  fetchOnlineClass, updateOnlineClass,
} from "../../../state/onlineClassSlice";

const ACCENT = "#4f46e5";
const RESOURCE = "live-class";
const RADIUS = "4px";
const GRADIENT = "linear-gradient(100deg, #4f46e5, #7c3aed 55%, #db2777)";
const EXTERNAL = "External link (Zoom / Google Meet)";
const CLASS_TYPES = [EXTERNAL, "Secure broadcast (teacher video)", "Interactive meeting (RealtimeKit)"];
const BADGE = {
  Scheduled: ["#047857", "#d1fae5"],
  Inactive: ["#b91c1c", "#fee2e2"],
  Expired: ["#475569", "#e2e8f0"],
};
const initialForm = {
  meetingName: "", classType: EXTERNAL, meetingLink: "", startDateTime: "", endDateTime: "",
  coordinatorIds: [], classId: "", subjectId: "", sectionIds: [], isActive: true,
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS, fontSize: "12.5px", backgroundColor: "#fff",
    "&.Mui-focused fieldset": { borderColor: ACCENT },
  },
  "& .MuiInputLabel-root": { fontSize: "13px" },
};
const btnSx = { textTransform: "none", fontSize: "12px", fontWeight: 600, borderRadius: RADIUS, boxShadow: "none" };
const solid = (color) => ({ ...btnSx, backgroundImage: color === ACCENT ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)" : `linear-gradient(135deg, ${color}, ${color}dd)`, color: "#fff", "&:hover": { backgroundImage: color === ACCENT ? "linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)" : `linear-gradient(135deg, ${color}, ${color})`, filter: "brightness(1.04)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(15,23,42,0.18)" } });
const soft = (color) => ({ ...btnSx, color, bgcolor: `${color}14`, minWidth: 0, px: 1.25, "&:hover": { bgcolor: `${color}29` } });
const panelSx = { bgcolor: "#fff", border: "1px solid #e2e8f0", borderRadius: RADIUS, p: { xs: 1.5, md: 2 } };

const toDateTimeLocal = (value) => {
  const d = new Date(value || "");
  if (Number.isNaN(d.getTime())) return "";
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const isExpired = (data) => Boolean(data.endDateTime) && new Date(data.endDateTime).getTime() < Date.now();

export default function LiveClass() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {}, options = {}, loading = false, saving = false, error = null, success = null,
  } = useSelector((state) => state.onlineClass || {});

  const records = recordsByResource[RESOURCE] || [];
  const { classes = [], subjects = [], sections = [], coordinators = [] } = options;

  const [view, setView] = useState("list");
  const [activeTab, setActiveTab] = useState("scheduled");
  const [filters, setFilters] = useState({ classId: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [inviteTarget, setInviteTarget] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  }, [dispatch]);

  const filtered = records.filter(({ data = {} }) => {
    if (isExpired(data) !== (activeTab === "completed")) return false;
    if (filters.classId && String(data.classId) !== String(filters.classId)) return false;
    const start = data.startDateTime ? new Date(data.startDateTime).getTime() : 0;
    if (filters.from && start < new Date(`${filters.from}T00:00:00`).getTime()) return false;
    if (filters.to && start > new Date(`${filters.to}T23:59:59.999`).getTime()) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  const hasFilters = filters.classId || filters.from || filters.to;

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };
  const setValue = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const openForm = (record = null) => {
    const data = record?.data || {};
    setEditingRecord(record);
    setForm(!record ? initialForm : {
      meetingName: data.meetingName || "",
      classType: data.classType || EXTERNAL,
      meetingLink: data.meetingLink || "",
      startDateTime: toDateTimeLocal(data.startDateTime),
      endDateTime: toDateTimeLocal(data.endDateTime),
      coordinatorIds: Array.isArray(data.coordinatorIds) ? data.coordinatorIds : [],
      classId: data.classId || "",
      subjectId: data.subjectId || "",
      sectionIds: Array.isArray(data.sectionIds) ? data.sectionIds : [],
      isActive: typeof data.isActive === "boolean" ? data.isActive : record.status !== "Inactive",
    });
    setErrors({});
    setView("form");
  };

  const validate = () => {
    const next = {};
    if (!form.meetingName.trim()) next.meetingName = "Meeting Name is required";
    if (form.classType === EXTERNAL && !form.meetingLink.trim()) next.meetingLink = "Meeting Link is required";
    if (!form.startDateTime) next.startDateTime = "Meeting Date Time is required";
    if (!form.endDateTime) next.endDateTime = "Meeting End Date Time is required";
    else if (form.startDateTime && new Date(form.endDateTime) < new Date(form.startDateTime))
      next.endDateTime = "End time cannot be before start time";
    if (!form.coordinatorIds.length) next.coordinatorIds = "Select at least one coordinator";
    if (!form.classId) next.classId = "For Class is required";
    if (!form.subjectId) next.subjectId = "Subject is required";
    if (!form.sectionIds.length) next.sectionIds = "Please select For Section!";
    setErrors(next);
    return !Object.keys(next).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = {
      ...form,
      meetingName: form.meetingName.trim(),
      meetingLink: form.meetingLink.trim(),
      coordinatorNames: coordinators.filter((c) => form.coordinatorIds.includes(c._id)).map((c) => c.name || c.label),
      className: classes.find((c) => c._id === form.classId)?.class_text || "",
      subjectName: subjects.find((s) => s._id === form.subjectId)?.subject_name || "",
      sectionNames: sections.filter((s) => form.sectionIds.includes(s._id)).map((s) => s.name),
      status: form.isActive ? "Active" : "Inactive",
    };
    const result = await dispatch(
      editingRecord?._id
        ? updateOnlineClass({ resource: RESOURCE, id: editingRecord._id, data })
        : createOnlineClass({ resource: RESOURCE, data })
    );
    if (!result.error) {
      setView("list");
      setEditingRecord(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteOnlineClass({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(inviteTarget?.data?.meetingLink || window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Common props for form fields
  const field = (key, label, extra = {}) => ({
    fullWidth: true, size: "small", label, required: true, sx: fieldSx,
    value: form[key], onChange: (e) => setValue(key, e.target.value),
    error: Boolean(errors[key]), helperText: errors[key], ...extra,
  });
  const multi = (list, getLabel) => ({
    multiple: true,
    renderValue: (ids) => ids.map((id) => {
      const item = list.find((x) => x._id === id);
      return item ? getLabel(item) : id;
    }).join(", "),
  });
  const clearNotice = () => dispatch(clearOnlineClassNotice());
  const dialogProps = { maxWidth: "xs", fullWidth: true, PaperProps: { sx: { borderRadius: RADIUS } } };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Stack
        direction="row" justifyContent="space-between" alignItems="center"
        sx={{ p: 2, mb: 1.5, borderRadius: RADIUS, color: "#fff", background: GRADIENT }}
      >
        <Box>
          <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>
            {view === "list" ? "Online Classes" : editingRecord ? "Edit Online Class" : "Add Online Class"}
          </Typography>
          <Typography sx={{ fontSize: "12px", opacity: 0.9 }}>
            {view === "list" ? "Classes schedule aur manage karein" : "* wale fields zaroori hain"}
          </Typography>
        </Box>
        {view === "list" && (
          <Button onClick={() => openForm()} sx={{ ...solid("#fff"), color: "#4f46e5" }}>
            + Add Online Class
          </Button>
        )}
      </Stack>

      {view === "list" ? (
        <Box sx={panelSx}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => { setActiveTab(value); setPage(1); }}
            sx={{
              mb: 1.5, minHeight: 36, borderBottom: "1px solid #e2e8f0",
              "& .MuiTab-root": { textTransform: "none", fontSize: "12.5px", fontWeight: 600, minHeight: 36 },
              "& .Mui-selected": { color: `${ACCENT} !important` },
              "& .MuiTabs-indicator": { bgcolor: ACCENT },
            }}
          >
            <Tab value="scheduled" label="Scheduled" />
            <Tab value="completed" label="Completed" />
          </Tabs>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1.5 }}>
            <TextField
              select size="small" value={filters.classId} sx={{ ...fieldSx, minWidth: 170 }}
              onChange={(e) => setFilter("classId", e.target.value)}
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value="">All classes</MenuItem>
              {classes.map((c) => <MenuItem key={c._id} value={c._id}>{c.class_text}</MenuItem>)}
            </TextField>
            {["from", "to"].map((key) => (
              <TextField
                key={key} type="date" size="small" sx={fieldSx}
                label={key === "from" ? "From" : "To"} InputLabelProps={{ shrink: true }}
                value={filters[key]} onChange={(e) => setFilter(key, e.target.value)}
              />
            ))}
            {hasFilters && (
              <Button sx={soft("#db2777")} onClick={() => { setFilters({ classId: "", from: "", to: "" }); setPage(1); }}>
                Clear filters
              </Button>
            )}
          </Stack>

          <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: RADIUS }}>
            <Table size="small" sx={{ minWidth: 820, "& td, & th": { fontSize: "12.5px" } }}>
              <TableHead sx={{ bgcolor: "#eef2ff" }}>
                <TableRow>
                  {["Class Name", "Status", "Class", "Coordinator", "Scheduled At", "Actions"].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700, color: "#3730a3", py: 1.25 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading || !rows.length ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 7, color: "#64748b" }}>
                      {loading ? <CircularProgress size={28} sx={{ color: ACCENT }} /> : "No Data"}
                    </TableCell>
                  </TableRow>
                ) : rows.map((record, index) => {
                  const data = record.data || {};
                  const badge = data.isActive === false || record.status === "Inactive"
                    ? "Inactive" : isExpired(data) ? "Expired" : "Scheduled";
                  const start = data.startDateTime ? new Date(data.startDateTime) : null;
                  return (
                    <TableRow key={record._id || index} hover>
                      <TableCell sx={{ borderLeft: `3px solid ${BADGE[badge][0]}` }}>
                        <Box sx={{ fontWeight: 600 }}>{data.meetingName || "-"}</Box>
                        <Box sx={{ fontSize: "11px", color: "#7c3aed" }}>{data.subjectName}</Box>
                      </TableCell>
                      <TableCell>
                        <Box component="span" sx={{ px: 1, py: 0.4, borderRadius: RADIUS, fontSize: "11px", fontWeight: 700, color: BADGE[badge][0], bgcolor: BADGE[badge][1] }}>
                          {badge}
                        </Box>
                      </TableCell>
                      <TableCell>{data.className || "-"}</TableCell>
                      <TableCell>{data.coordinatorNames?.join(", ") || "-"}</TableCell>
                      <TableCell>
                        <Box>{start ? start.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</Box>
                        <Box sx={{ fontSize: "11px", color: "#64748b" }}>
                          {start?.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.75}>
                          <Button size="small" sx={soft("#2563eb")} onClick={() => openForm(record)}>Edit</Button>
                          <Button size="small" sx={soft("#dc2626")} onClick={() => setDeleteTarget(record)}>Delete</Button>
                          <Button size="small" sx={soft("#059669")} onClick={() => setInviteTarget(record)}>Invite</Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {filtered.length > 0 && (
            <Stack direction="row" justifyContent="flex-end" alignItems="center" flexWrap="wrap" useFlexGap spacing={1.5} sx={{ mt: 1.5 }}>
              <Typography sx={{ fontSize: "12px", color: "#64748b" }}>
                {(currentPage - 1) * rowsPerPage + 1}-{Math.min(currentPage * rowsPerPage, filtered.length)} of {filtered.length} classes
              </Typography>
              <Pagination count={totalPages} page={currentPage} onChange={(_, v) => setPage(v)} size="small" shape="rounded" color="secondary" />
              <TextField
                select size="small" sx={fieldSx} value={rowsPerPage}
                onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
              >
                {[10, 25, 50].map((n) => <MenuItem key={n} value={n}>{n} / page</MenuItem>)}
              </TextField>
            </Stack>
          )}
        </Box>
      ) : (
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ ...panelSx, borderTop: "3px solid #7c3aed" }}>
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, pt: 0.5 }}>
            <TextField {...field("meetingName", "Meeting Name")} />
            <TextField {...field("classType", "Class Type", { select: true, required: false })}>
              {CLASS_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <TextField {...field("meetingLink", "Meeting Link", { required: form.classType === EXTERNAL })} />
            <TextField {...field("startDateTime", "Meeting Date Time", { type: "datetime-local", InputLabelProps: { shrink: true } })} />
            <TextField {...field("endDateTime", "Meeting End Date Time", { type: "datetime-local", InputLabelProps: { shrink: true } })} />
            <TextField {...field("coordinatorIds", "Meeting Coordinator", {
              select: true,
              SelectProps: multi(coordinators, (c) => `${c.username || ""} ${c.name || ""}`.trim() || c.label),
            })}>
              {coordinators.map((c) => (
                <MenuItem key={c._id} value={c._id}>
                  <Checkbox size="small" checked={form.coordinatorIds.includes(c._id)} />
                  <ListItemText primary={c.label} />
                </MenuItem>
              ))}
            </TextField>
            <TextField {...field("classId", "For Class", { select: true })}>
              {classes.map((c) => <MenuItem key={c._id} value={c._id}>{c.class_text}</MenuItem>)}
            </TextField>
            <TextField {...field("subjectId", "Subject", { select: true })}>
              {subjects.map((s) => <MenuItem key={s._id} value={s._id}>{s.subject_name}</MenuItem>)}
            </TextField>
            <TextField {...field("sectionIds", "For Section", { select: true, SelectProps: multi(sections, (s) => s.name) })}>
              {sections.map((s) => (
                <MenuItem key={s._id} value={s._id}>
                  <Checkbox size="small" checked={form.sectionIds.includes(s._id)} />
                  <ListItemText primary={s.name} />
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              label={<Typography sx={{ fontSize: "12.5px" }}>Active</Typography>}
              control={<Checkbox size="small" color="success" checked={form.isActive} onChange={(e) => setValue("isActive", e.target.checked)} />}
            />
          </Box>
          <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2.5 }}>
            <Button sx={soft("#475569")} disabled={saving} onClick={() => setView("list")}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ ...solid(ACCENT), px: 3 }}>
              {saving ? "Submitting..." : editingRecord ? "Update" : "Submit"}
            </Button>
          </Stack>
        </Box>
      )}

      <Dialog {...dialogProps} open={Boolean(inviteTarget)} onClose={() => setInviteTarget(null)}>
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 700, color: "#059669" }}>Class Invite</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px", mb: 1.5 }}>
            Share this link for <strong>{inviteTarget?.data?.meetingName}</strong>:
          </Typography>
          <TextField
            fullWidth size="small" sx={fieldSx} InputProps={{ readOnly: true }}
            value={inviteTarget?.data?.meetingLink || "No external meeting link provided"}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button sx={soft("#475569")} onClick={() => setInviteTarget(null)}>Close</Button>
          <Button variant="contained" sx={solid("#059669")} onClick={handleCopy}>
            {copied ? "Copied!" : "Copy Link"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog {...dialogProps} open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 700, color: "#dc2626" }}>Delete Online Class</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px" }}>
            Are you sure you want to delete <strong>{deleteTarget?.data?.meetingName || "this online class"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button sx={soft("#475569")} onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="contained" sx={solid("#dc2626")} onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>

      {[["error", error, 4000], ["success", success, 3000]].map(([severity, message, duration]) => (
        <Snackbar
          key={severity} open={Boolean(message)} autoHideDuration={duration} onClose={clearNotice}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert severity={severity} variant="filled" onClose={clearNotice} sx={{ borderRadius: RADIUS }}>
            {message}
          </Alert>
        </Snackbar>
      ))}
    </Box>
  );
}