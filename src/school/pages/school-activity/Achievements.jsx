import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, Grid, IconButton, InputAdornment, InputLabel, MenuItem,
  Select, Snackbar, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit, Search } from "@mui/icons-material";
import {
  fetchAchievements, createAchievement, updateAchievement,
  updateAchievementStatus, deleteAchievement, clearMessages,
  selectAchievementState,
} from "../../../state/activityAchievementSlice";
import {
  ActivityPage, AddButton, FilterBar, StatusChip, TableMessageRow,
  fmtDate, useActivitySnackbar,
} from "./activityUi";

const LEVELS = ["School", "Inter-School", "District", "State", "National", "International"];
const ACTIVITY_TYPES = [
  "Sports", "Academics", "Arts", "Science", "Cultural", "Competition",
  "Community Service", "Other",
];
const STATUSES = ["Active", "Inactive"];

const EMPTY_FORM = {
  studentName: "", className: "", section: "", rollNo: "",
  eventName: "", activityType: "", date: "", position: "",
  level: "School", hostedBy: "", description: "", status: "Active",
};

/** Build payload — FormData when files are attached, plain object otherwise. */
const buildPayload = (form, files) => {
  const hasFiles = files.certificateImage || files.photo;
  if (!hasFiles) return { ...form };
  const fd = new FormData();
  Object.entries(form).forEach(([k, v]) => {
    if (v !== undefined && v !== null) fd.append(k, String(v));
  });
  if (files.certificateImage) fd.append("certificateImage", files.certificateImage);
  if (files.photo) fd.append("photo", files.photo);
  return fd;
};

export default function Achievements() {
  const dispatch = useDispatch();
  const { achievements, stats, loading, submitLoading, error, successMsg, pagination } =
    useSelector(selectAchievementState);

  const [filters, setFilters] = useState({
    activityType: "", level: "", search: "", page: 1, limit: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState({ certificateImage: null, photo: null });
  const [previews, setPreviews] = useState({ certificateImage: "", photo: "" });

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const load = useCallback(() => {
    dispatch(fetchAchievements(filters));
  }, [dispatch, filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" || key === "limit" ? value : 1 }));

  const handleSearch = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setFilter("search", value), 400);
  };

  const handleFile = (key) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFiles((prev) => ({ ...prev, [key]: file }));
    const reader = new FileReader();
    reader.onload = () => setPreviews((prev) => ({ ...prev, [key]: reader.result }));
    reader.readAsDataURL(file);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFiles({ certificateImage: null, photo: null });
    setPreviews({ certificateImage: "", photo: "" });
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      studentName: row.studentName || "",
      className: row.className || "",
      section: row.section || "",
      rollNo: row.rollNo || "",
      eventName: row.eventName || "",
      activityType: row.activityType || "",
      date: row.date ? String(row.date).slice(0, 10) : "",
      position: row.position || "",
      level: row.level || "School",
      hostedBy: row.hostedBy || "",
      description: row.description || "",
      status: row.status || "Active",
    });
    setFiles({ certificateImage: null, photo: null });
    setPreviews({
      certificateImage: row.certificateImage || row.certificateImageUrl || "",
      photo: row.photo || row.photoUrl || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.studentName.trim() || !form.eventName.trim()) return;
    const payload = buildPayload(form, files);
    const result = editing
      ? await dispatch(updateAchievement({ id: editing._id, data: payload }))
      : await dispatch(createAchievement(payload));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const toggleStatus = async (row) => {
    const next = row.status === "Active" ? "Inactive" : "Active";
    await dispatch(updateAchievementStatus({ id: row._id, action: "status", data: { status: next } }));
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this achievement?")) return;
    await dispatch(deleteAchievement(id));
    load();
  };

  const statEntries = stats
    ? Object.entries(stats).filter(([, v]) => typeof v === "number")
    : [];

  return (
    <ActivityPage
      title="Achievements"
      subtitle="Student achievements, awards and certificates"
      action={<AddButton label="Add Achievement" onClick={openAdd} />}
    >
      {statEntries.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
          {statEntries.slice(0, 6).map(([key, value]) => (
            <Typography key={key} variant="caption"
              sx={{
                px: 1.5, py: 0.5, borderRadius: 1, fontWeight: 700,
                border: "1px solid", borderColor: "divider", color: "text.secondary",
              }}>
              {String(key).replace(/([A-Z])/g, " $1")}: {value}
            </Typography>
          ))}
        </Stack>
      )}

      <FilterBar>
        <TextField size="small" sx={{ minWidth: 200 }} placeholder="Search student, event…"
          value={searchInput} onChange={(e) => handleSearch(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search fontSize="small" /></InputAdornment>) }} />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Activity Type</InputLabel>
          <Select label="Activity Type" value={filters.activityType}
            onChange={(e) => setFilter("activityType", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {ACTIVITY_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Level</InputLabel>
          <Select label="Level" value={filters.level}
            onChange={(e) => setFilter("level", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {LEVELS.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
          </Select>
        </FormControl>
      </FilterBar>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Student</TableCell>
            <TableCell>Class</TableCell>
            <TableCell>Event Name</TableCell>
            <TableCell>Activity Type</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Position</TableCell>
            <TableCell>Level</TableCell>
            <TableCell>Hosted By</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={11}
            loading={loading && achievements.length === 0}
            empty={!loading && achievements.length === 0}
          />
          {achievements.map((row, i) => (
            <TableRow key={row._id} hover>
              <TableCell>{(pagination.page - 1) * pagination.limit + i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{row.studentName || "—"}</TableCell>
              <TableCell>{[row.className, row.section].filter(Boolean).join(" / ") || "—"}</TableCell>
              <TableCell>{row.eventName || "—"}</TableCell>
              <TableCell>{row.activityType || "—"}</TableCell>
              <TableCell>{fmtDate(row.date)}</TableCell>
              <TableCell>{row.position || "—"}</TableCell>
              <TableCell>{row.level || "—"}</TableCell>
              <TableCell>{row.hostedBy || "—"}</TableCell>
              <TableCell><StatusChip status={row.status} /></TableCell>
              <TableCell align="right">
                <Tooltip title={row.status === "Active" ? "Deactivate" : "Activate"}>
                  <IconButton size="small" onClick={() => toggleStatus(row)}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: row.status === "Active" ? "success.main" : "text.secondary" }}>
                      {row.status === "Active" ? "Active" : "Inactive"}
                    </Typography>
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit">
                  <IconButton size="small" color="primary" onClick={() => openEdit(row)}>
                    <Edit fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton size="small" color="error" onClick={() => handleDelete(row._id)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pagination.pages > 1 && (
        <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2 }}>
          <Button size="small" disabled={pagination.page <= 1}
            onClick={() => setFilter("page", pagination.page - 1)}>Previous</Button>
          <Typography variant="body2" sx={{ alignSelf: "center" }}>
            Page {pagination.page} of {pagination.pages} ({pagination.total} records)
          </Typography>
          <Button size="small" disabled={pagination.page >= pagination.pages}
            onClick={() => setFilter("page", pagination.page + 1)}>Next</Button>
        </Stack>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editing ? "Edit Achievement" : "Add Achievement"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Student Name" required value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Class" value={form.className}
                onChange={(e) => setForm({ ...form, className: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Section" value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Roll No" value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Event Name" required value={form.eventName}
                onChange={(e) => setForm({ ...form, eventName: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Activity Type</InputLabel>
                <Select label="Activity Type" value={form.activityType}
                  onChange={(e) => setForm({ ...form, activityType: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {ACTIVITY_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Date" type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Position" value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Level</InputLabel>
                <Select label="Level" value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}>
                  {LEVELS.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth size="small" label="Hosted By" value={form.hostedBy}
                onChange={(e) => setForm({ ...form, hostedBy: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Description" multiline minRows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>
                Certificate Image
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                {previews.certificateImage && (
                  <Box component="img" src={previews.certificateImage} alt="cert"
                    sx={{ width: 56, height: 56, objectFit: "cover", borderRadius: 1, border: "1px solid #ddd" }} />
                )}
                <Button variant="outlined" component="label" size="small">
                  {files.certificateImage ? files.certificateImage.name : "Upload"}
                  <input hidden type="file" accept="image/*" onChange={handleFile("certificateImage")} />
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>
                Student Photo
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                {previews.photo && (
                  <Box component="img" src={previews.photo} alt="student"
                    sx={{ width: 56, height: 56, objectFit: "cover", borderRadius: "50%", border: "1px solid #ddd" }} />
                )}
                <Button variant="outlined" component="label" size="small">
                  {files.photo ? files.photo.name : "Upload"}
                  <input hidden type="file" accept="image/*" onChange={handleFile("photo")} />
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select label="Status" value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || !form.studentName.trim() || !form.eventName.trim()}>
            {editing ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
