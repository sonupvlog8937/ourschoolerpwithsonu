import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, Grid, IconButton, InputAdornment, InputLabel, MenuItem,
  Select, Snackbar, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit, Search } from "@mui/icons-material";
import {
  fetchAdmissionQueries, createAdmissionQuery, updateAdmissionQuery,
  updateAdmissionQueryStatus, deleteAdmissionQuery, clearMessages,
  selectAdmissionQueryState,
} from "../../../state/activityAdmissionQuerySlice";
import {
  ActivityPage, AddButton, FilterBar, StatusChip, TableMessageRow,
  fmtDate, useActivitySnackbar,
} from "./activityUi";

const EMPTY_FORM = {
  studentName: "", fatherName: "", fatherContact: "", motherName: "",
  classInterested: "", section: "", dob: "", residentialArea: "",
  fatherEmail: "", currentSchool: "", currentClass: "",
  source: "", query: "", notes: "",
};

const STATUSES = ["New", "Contacted", "Follow Up", "Converted", "Closed"];
const SOURCES = ["Walk-in", "Phone", "Website", "Referral", "Social Media", "Advertisement", "Other"];

const isRegistered = (v) =>
  v === true || v === "true" || v === "Yes" || v === "yes" || v === 1;

export default function AdmissionQuery() {
  const dispatch = useDispatch();
  const { admissionQueries, stats, loading, submitLoading, error, successMsg, pagination } =
    useSelector(selectAdmissionQueryState);

  const [filters, setFilters] = useState({
    status: "", source: "", registered: "", search: "",
    from: "", to: "", page: 1, limit: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const load = useCallback(() => {
    dispatch(fetchAdmissionQueries(filters));
  }, [dispatch, filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" || key === "limit" ? value : 1 }));

  const handleSearch = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setFilter("search", value), 400);
  };

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      studentName: row.studentName || "",
      fatherName: row.fatherName || "",
      fatherContact: row.fatherContact || "",
      motherName: row.motherName || "",
      classInterested: row.classInterested || "",
      section: row.section || "",
      dob: row.dob ? String(row.dob).slice(0, 10) : "",
      residentialArea: row.residentialArea || "",
      fatherEmail: row.fatherEmail || "",
      currentSchool: row.currentSchool || "",
      currentClass: row.currentClass || "",
      source: row.source || "",
      query: row.query || "",
      notes: row.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.studentName.trim()) return;
    const result = editing
      ? await dispatch(updateAdmissionQuery({ id: editing._id, data: form }))
      : await dispatch(createAdmissionQuery(form));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const setStatus = async (row, status) => {
    await dispatch(updateAdmissionQueryStatus({ id: row._id, action: "status", data: { status } }));
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this admission query?")) return;
    await dispatch(deleteAdmissionQuery(id));
    load();
  };

  const statEntries = stats
    ? Object.entries(stats).filter(([, v]) => typeof v === "number")
    : [];

  return (
    <ActivityPage
      title="Admission Query"
      subtitle="Enquiries received for new admissions"
      action={<AddButton label="Add Enquiry" onClick={openAdd} />}
    >
      {statEntries.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
          {statEntries.slice(0, 6).map(([key, value]) => (
            <Chip key={key} size="small" variant="outlined"
              label={`${String(key).replace(/([A-Z])/g, " $1")}: ${value}`}
              sx={{ fontWeight: 600, textTransform: "capitalize" }} />
          ))}
        </Stack>
      )}

      <FilterBar>
        <TextField size="small" sx={{ minWidth: 200 }} placeholder="Search student, father, contact…"
          value={searchInput} onChange={(e) => handleSearch(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search fontSize="small" /></InputAdornment>) }} />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Status</InputLabel>
          <Select label="Status" value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Source</InputLabel>
          <Select label="Source" value={filters.source}
            onChange={(e) => setFilter("source", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {SOURCES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Registered</InputLabel>
          <Select label="Registered" value={filters.registered}
            onChange={(e) => setFilter("registered", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Yes">Yes</MenuItem>
            <MenuItem value="No">No</MenuItem>
          </Select>
        </FormControl>
        <TextField size="small" label="From" type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          value={filters.from} onChange={(e) => setFilter("from", e.target.value)} />
        <TextField size="small" label="To" type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          value={filters.to} onChange={(e) => setFilter("to", e.target.value)} />
      </FilterBar>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Enquiry No</TableCell>
            <TableCell>Student Name</TableCell>
            <TableCell>Father Name</TableCell>
            <TableCell>Father Contact</TableCell>
            <TableCell>Class Interested</TableCell>
            <TableCell>Query Date</TableCell>
            <TableCell>Source</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Registered</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={11}
            loading={loading && admissionQueries.length === 0}
            empty={!loading && admissionQueries.length === 0}
          />
          {admissionQueries.map((row, i) => (
            <TableRow key={row._id} hover>
              <TableCell>{(pagination.page - 1) * pagination.limit + i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{row.enquiryNo || row.queryNo || "—"}</TableCell>
              <TableCell>{row.studentName || "—"}</TableCell>
              <TableCell>{row.fatherName || "—"}</TableCell>
              <TableCell>{row.fatherContact || "—"}</TableCell>
              <TableCell>{[row.classInterested, row.section].filter(Boolean).join(" / ") || "—"}</TableCell>
              <TableCell>{fmtDate(row.queryDate || row.date || row.createdAt)}</TableCell>
              <TableCell>{row.source || "—"}</TableCell>
              <TableCell>
                <FormControl size="small" sx={{ minWidth: 110 }}>
                  <Select
                    value={row.status || "New"}
                    onChange={(e) => setStatus(row, e.target.value)}
                    sx={{ fontSize: "0.75rem" }}
                  >
                    {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </TableCell>
              <TableCell>
                <Chip
                  size="small"
                  label={isRegistered(row.registered) ? "Yes" : "No"}
                  color={isRegistered(row.registered) ? "success" : "default"}
                  variant={isRegistered(row.registered) ? "filled" : "outlined"}
                  sx={{ fontWeight: 600, fontSize: "0.7rem" }}
                />
              </TableCell>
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editing ? "Edit Admission Query" : "Add Admission Query"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Student Name" required value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Date of Birth" type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Father Name" value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Father Contact" value={form.fatherContact}
                onChange={(e) => setForm({ ...form, fatherContact: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Father Email" type="email" value={form.fatherEmail}
                onChange={(e) => setForm({ ...form, fatherEmail: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Mother Name" value={form.motherName}
                onChange={(e) => setForm({ ...form, motherName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Residential Area" value={form.residentialArea}
                onChange={(e) => setForm({ ...form, residentialArea: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Current School" value={form.currentSchool}
                onChange={(e) => setForm({ ...form, currentSchool: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Current Class" value={form.currentClass}
                onChange={(e) => setForm({ ...form, currentClass: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Class Interested" value={form.classInterested}
                onChange={(e) => setForm({ ...form, classInterested: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Section" value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Source</InputLabel>
                <Select label="Source" value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {SOURCES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Query" multiline minRows={2} value={form.query}
                onChange={(e) => setForm({ ...form, query: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Notes" multiline minRows={2} value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || !form.studentName.trim()}>
            {editing ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
