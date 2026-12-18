import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box, Button, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, FormControl, Grid, IconButton,
  InputAdornment, InputLabel, MenuItem, Select, Snackbar, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit, Search } from "@mui/icons-material";
import {
  fetchComplaintBooks, createComplaintBook, updateComplaintBook,
  updateComplaintBookStatus, deleteComplaintBook, deleteComplaintBooksBulk,
  clearMessages, selectComplaintBookState,
} from "../../../state/activityComplaintBookSlice";
import {
  fetchComplaintTypes, selectComplaintTypes,
} from "../../../state/activityComplaintTypeSlice";
import {
  fetchDropdownOptions, selectDropdownOptions,
} from "../../../state/studentAdmissionSlice";
import {
  ActivityPage, AddButton, FilterBar, PriorityChip, StatusChip,
  TableMessageRow, fmtDate, fmtDateTime, useActivitySnackbar,
} from "./activityUi";

const EMPTY_FORM = {
  name: "", phone: "", grade: "", section: "", complaintType: "",
  priority: "Medium", message: "", actionStatus: "Pending",
  assignedTo: "", note: "", date: "", image: "",
};

/** Build payload — FormData when an image file is attached, plain object otherwise. */
const buildPayload = (form, imageFile) => {
  if (!imageFile) return { ...form };
  const fd = new FormData();
  Object.entries(form).forEach(([k, v]) => {
    if (v !== undefined && v !== null) fd.append(k, String(v));
  });
  fd.append("image", imageFile);
  return fd;
};

const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const ACTION_STATUSES = ["Pending", "In Progress", "Resolved"];

const optLabel = (o) =>
  typeof o === "string" ? o : o?.name || o?.className || o?.label || o?._id || "";

export default function ComplaintBooks() {
  const dispatch = useDispatch();
  const { complaintBooks, stats, loading, submitLoading, error, successMsg, pagination } =
    useSelector(selectComplaintBookState);
  const complaintTypes = useSelector(selectComplaintTypes);
  const dropdownOptions = useSelector(selectDropdownOptions);

  const [filters, setFilters] = useState({
    grade: "", section: "", complaintType: "", priority: "",
    actionStatus: "", status: "", from: "", to: "",
    search: "", page: 1, limit: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const load = useCallback(() => {
    dispatch(fetchComplaintBooks(filters));
  }, [dispatch, filters]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    dispatch(fetchComplaintTypes());
    dispatch(fetchDropdownOptions());
  }, [dispatch]);

  const setFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" || key === "limit" ? value : 1 }));

  const handleSearch = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setFilter("search", value), 400);
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const openAdd = () => {
    setEditing(null); setForm(EMPTY_FORM);
    setImageFile(null); setImagePreview(""); setDialogOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || "", phone: row.phone || "", grade: row.grade || "",
      section: row.section || "", complaintType: row.complaintType || "",
      priority: row.priority || "Medium", message: row.message || "",
      actionStatus: row.actionStatus || "Pending", assignedTo: row.assignedTo || "",
      note: row.note || "", date: row.date ? String(row.date).slice(0, 10) : "",
      image: row.image || "",
    });
    setImageFile(null);
    setImagePreview(row.image || "");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.message.trim()) return;
    const payload = buildPayload(form, imageFile);
    const result = editing
      ? await dispatch(updateComplaintBook({ id: editing._id, data: payload }))
      : await dispatch(createComplaintBook(payload));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const setActionStatus = async (row, actionStatus) => {
    await dispatch(updateComplaintBookStatus({ id: row._id, action: "status", data: { actionStatus } }));
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this complaint record?")) return;
    await dispatch(deleteComplaintBook(id));
    load();
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected record(s)?`)) return;
    await dispatch(deleteComplaintBooksBulk(selectedIds));
    setSelectedIds([]);
    load();
  };

  const toggleSelect = (id) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const statChips = stats
    ? [
        ["Total", stats.total, "default"],
        ["Open", stats.open, "warning"],
        ["In Progress", stats.inProgress, "info"],
        ["Resolved", stats.resolved, "success"],
        ["Critical", stats.critical, "error"],
      ]
    : [];

  return (
    <ActivityPage
      title="Complaint Books"
      subtitle="Student / public complaint register"
      action={<AddButton label="Add Complaint" onClick={openAdd} />}
    >
      {statChips.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
          {statChips.map(([label, value, color]) => (
            <Chip key={label} size="small" variant="outlined" color={color}
              label={`${label}: ${value ?? 0}`} sx={{ fontWeight: 600 }} />
          ))}
          {selectedIds.length > 0 && (
            <Button size="small" color="error" variant="outlined"
              startIcon={<Delete />} onClick={handleBulkDelete}>
              Delete Selected ({selectedIds.length})
            </Button>
          )}
        </Stack>
      )}

      <FilterBar>
        <TextField size="small" sx={{ minWidth: 200 }} placeholder="Search name, phone, message…"
          value={searchInput} onChange={(e) => handleSearch(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search fontSize="small" /></InputAdornment>) }} />
        <FormControl size="small" sx={{ minWidth: 110 }}>
          <InputLabel>Grade</InputLabel>
          <Select label="Grade" value={filters.grade} onChange={(e) => setFilter("grade", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {(dropdownOptions.classes || []).map((c) => (
              <MenuItem key={optLabel(c)} value={optLabel(c)}>{optLabel(c)}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 110 }}>
          <InputLabel>Section</InputLabel>
          <Select label="Section" value={filters.section} onChange={(e) => setFilter("section", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {(dropdownOptions.sections || []).map((s) => (
              <MenuItem key={optLabel(s)} value={optLabel(s)}>{optLabel(s)}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Complaint Type</InputLabel>
          <Select label="Complaint Type" value={filters.complaintType} onChange={(e) => setFilter("complaintType", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {complaintTypes.map((t) => (
              <MenuItem key={t._id} value={t.name}>{t.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Priority</InputLabel>
          <Select label="Priority" value={filters.priority} onChange={(e) => setFilter("priority", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {PRIORITIES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Action Status</InputLabel>
          <Select label="Action Status" value={filters.actionStatus} onChange={(e) => setFilter("actionStatus", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {ACTION_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <TextField size="small" label="From" type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          value={filters.from} onChange={(e) => setFilter("from", e.target.value)} />
        <TextField size="small" label="To" type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          value={filters.to} onChange={(e) => setFilter("to", e.target.value)} />
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select label="Status" value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox">
              <input
                type="checkbox"
                checked={complaintBooks.length > 0 && selectedIds.length === complaintBooks.length}
                onChange={(e) =>
                  setSelectedIds(e.target.checked ? complaintBooks.map((r) => r._id) : [])
                }
              />
            </TableCell>
            <TableCell>S.No</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Grade</TableCell>
            <TableCell>Section</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Message</TableCell>
            <TableCell>Image</TableCell>
            <TableCell>Action Status</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={13}
            loading={loading && complaintBooks.length === 0}
            empty={!loading && complaintBooks.length === 0}
          />
          {complaintBooks.map((row, i) => (
            <TableRow key={row._id} hover>
              <TableCell padding="checkbox">
                <input type="checkbox" checked={selectedIds.includes(row._id)} onChange={() => toggleSelect(row._id)} />
              </TableCell>
              <TableCell>{(pagination.page - 1) * pagination.limit + i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{row.name || "—"}</TableCell>
              <TableCell>{row.phone || "—"}</TableCell>
              <TableCell>{row.grade || "—"}</TableCell>
              <TableCell>{row.section || "—"}</TableCell>
              <TableCell>{row.complaintType || "—"}</TableCell>
              <TableCell><PriorityChip priority={row.priority} /></TableCell>
              <TableCell sx={{ maxWidth: 220 }}>{row.message || "—"}</TableCell>
              <TableCell>
                {row.image ? (
                  <Box component="a" href={row.image} target="_blank" rel="noreferrer">
                    <Box component="img" src={row.image} alt="complaint"
                      sx={{ width: 40, height: 40, objectFit: "cover", borderRadius: 1, border: "1px solid #ddd" }} />
                  </Box>
                ) : "—"}
              </TableCell>
              <TableCell>
                <FormControl size="small" sx={{ minWidth: 110 }}>
                  <Select
                    value={row.actionStatus || "Pending"}
                    onChange={(e) => setActionStatus(row, e.target.value)}
                    sx={{ fontSize: "0.75rem" }}
                  >
                    {ACTION_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </TableCell>
              <TableCell><StatusChip status={row.status} /></TableCell>
              <TableCell align="right">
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Complaint" : "Add Complaint"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Name" required value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Phone" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Grade</InputLabel>
                <Select label="Grade" value={form.grade}
                  onChange={(e) => setForm({ ...form, grade: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {(dropdownOptions.classes || []).map((c) => (
                    <MenuItem key={optLabel(c)} value={optLabel(c)}>{optLabel(c)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Section</InputLabel>
                <Select label="Section" value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {(dropdownOptions.sections || []).map((s) => (
                    <MenuItem key={optLabel(s)} value={optLabel(s)}>{optLabel(s)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Complaint Type</InputLabel>
                <Select label="Complaint Type" value={form.complaintType}
                  onChange={(e) => setForm({ ...form, complaintType: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {complaintTypes.map((t) => (
                    <MenuItem key={t._id} value={t.name}>{t.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Priority</InputLabel>
                <Select label="Priority" value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  {PRIORITIES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Message" required multiline minRows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Action Status</InputLabel>
                <Select label="Action Status" value={form.actionStatus}
                  onChange={(e) => setForm({ ...form, actionStatus: e.target.value })}>
                  {ACTION_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Assigned To" value={form.assignedTo}
                onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Date" type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Note" multiline minRows={2}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>
                Complaint Image (max 5MB)
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                {imagePreview && (
                  <Box component="img" src={imagePreview} alt="complaint"
                    sx={{ width: 64, height: 64, objectFit: "cover", borderRadius: 1, border: "1px solid #ddd" }} />
                )}
                <Button variant="outlined" component="label" size="small">
                  {imageFile ? imageFile.name : "Upload Image"}
                  <input hidden type="file" accept="image/*" onChange={handleImage} />
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || !form.name.trim() || !form.message.trim()}>
            {editing ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
