import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, Grid, IconButton, InputAdornment, InputLabel, MenuItem,
  Select, Snackbar, Stack, Tab, Table, TableBody, TableCell, TableHead,
  TableRow, Tabs, TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit, Logout as LogoutIcon, Search } from "@mui/icons-material";
import {
  fetchVisitorsBook, createVisitorEntry, updateVisitorEntry,
  visitorCheckout, deleteVisitorEntry, clearMessages,
  selectVisitorsBookState,
} from "../../../state/activityVisitorsBookSlice";
import {
  fetchVisitorPurposes, selectVisitorPurposes,
} from "../../../state/activityVisitorPurposeSlice";
import {
  ActivityPage, AddButton, FilterBar, StatusChip, TableMessageRow,
  fmtDateTime, useActivitySnackbar,
} from "./activityUi";

const PERIODS = [
  { label: "This Month", value: "thisMonth" },
  { label: "This Week", value: "thisWeek" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Today", value: "today" },
  { label: "All", value: "" },
];

const VISITOR_TYPES = ["Parent", "Staff", "Student", "Vendor", "Guest", "Other"];

const EMPTY_FORM = {
  name: "", phone: "", visitorType: "Guest", numberOfPersons: 1,
  purpose: "", meetingWith: "", inTime: "", outTime: "",
  vehicleNumber: "", note: "",
};

export default function VisitorsBooks() {
  const dispatch = useDispatch();
  const { visitors, stats, loading, submitLoading, error, successMsg, pagination } =
    useSelector(selectVisitorsBookState);
  const purposes = useSelector(selectVisitorPurposes);

  const [period, setPeriod] = useState("thisMonth");
  const [filters, setFilters] = useState({
    visitorType: "", purpose: "", status: "", search: "", date: "", page: 1, limit: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [checkoutRow, setCheckoutRow] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({ outTime: "", note: "" });

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const params = useCallback(() => {
    const p = { ...filters };
    if (period) p.period = period;
    return p;
  }, [filters, period]);

  const load = useCallback(() => {
    dispatch(fetchVisitorsBook(params()));
  }, [dispatch, params]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { dispatch(fetchVisitorPurposes()); }, [dispatch]);

  const setFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" || key === "limit" ? value : 1 }));

  const handleSearch = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setFilter("search", value), 400);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, inTime: new Date().toISOString().slice(0, 16) });
    setDialogOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || "", phone: row.phone || "",
      visitorType: row.visitorType || "Guest",
      numberOfPersons: row.numberOfPersons ?? 1,
      purpose: row.purpose || "", meetingWith: row.meetingWith || "",
      inTime: row.inTime ? String(row.inTime).slice(0, 16) : "",
      outTime: row.outTime ? String(row.outTime).slice(0, 16) : "",
      vehicleNumber: row.vehicleNumber || "", note: row.note || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    const payload = { ...form, numberOfPersons: Number(form.numberOfPersons) || 1 };
    const result = editing
      ? await dispatch(updateVisitorEntry({ id: editing._id, data: payload }))
      : await dispatch(createVisitorEntry(payload));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const openCheckout = (row) => {
    setCheckoutRow(row);
    setCheckoutForm({
      outTime: new Date().toISOString().slice(0, 16),
      note: "",
    });
  };

  const handleCheckout = async () => {
    if (!checkoutRow) return;
    const result = await dispatch(visitorCheckout({
      id: checkoutRow._id, action: "checkout", data: checkoutForm,
    }));
    if (!result.error) { setCheckoutRow(null); load(); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this visitor record?")) return;
    await dispatch(deleteVisitorEntry(id));
    load();
  };

  const statChips = stats
    ? [
        ["Total", stats.total, "default"],
        ["In", stats.in, "success"],
        ["Out", stats.out, "default"],
        ["Today", stats.today, "info"],
      ]
    : [];

  return (
    <ActivityPage
      title="Visitors Book"
      subtitle="Visitor check-in / check-out register"
      action={<AddButton label="Add Visitor" onClick={openAdd} />}
    >
      <Tabs
        value={PERIODS.findIndex((p) => p.value === period)}
        onChange={(_, v) => { setPeriod(PERIODS[v].value); setFilters((f) => ({ ...f, page: 1 })); }}
        sx={{ mb: 2, minHeight: 40, "& .MuiTab-root": { minHeight: 40, textTransform: "none", fontWeight: 600 } }}
      >
        {PERIODS.map((p) => <Tab key={p.value || "all"} label={p.label} />)}
      </Tabs>

      {statChips.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
          {statChips.map(([label, value, color]) => (
            <Chip key={label} size="small" variant="outlined" color={color}
              label={`${label}: ${value ?? 0}`} sx={{ fontWeight: 600 }} />
          ))}
        </Stack>
      )}

      <FilterBar>
        <TextField size="small" sx={{ minWidth: 200 }} placeholder="Search name, phone…"
          value={searchInput} onChange={(e) => handleSearch(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search fontSize="small" /></InputAdornment>) }} />
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Visitor Type</InputLabel>
          <Select label="Visitor Type" value={filters.visitorType}
            onChange={(e) => setFilter("visitorType", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {VISITOR_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Purpose</InputLabel>
          <Select label="Purpose" value={filters.purpose}
            onChange={(e) => setFilter("purpose", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {purposes.map((p) => (
              <MenuItem key={p._id} value={p.purpose}>{p.purpose}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 110 }}>
          <InputLabel>Status</InputLabel>
          <Select label="Status" value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="In">In</MenuItem>
            <MenuItem value="Out">Out</MenuItem>
          </Select>
        </FormControl>
        <TextField size="small" label="Date" type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          value={filters.date}
          onChange={(e) => setFilter("date", e.target.value)} />
      </FilterBar>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Visitor No</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Persons</TableCell>
            <TableCell>Purpose</TableCell>
            <TableCell>In Time</TableCell>
            <TableCell>Out Time</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={11}
            loading={loading && visitors.length === 0}
            empty={!loading && visitors.length === 0}
          />
          {visitors.map((row, i) => {
            const isIn = (row.status || "In") === "In" && !row.outTime;
            return (
              <TableRow key={row._id} hover>
                <TableCell>{(pagination.page - 1) * pagination.limit + i + 1}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{row.visitorNo || row._id?.slice(-6) || "—"}</TableCell>
                <TableCell>{row.name || "—"}</TableCell>
                <TableCell>{row.phone || "—"}</TableCell>
                <TableCell>{row.visitorType || "—"}</TableCell>
                <TableCell>{row.numberOfPersons ?? "—"}</TableCell>
                <TableCell>{row.purpose || "—"}</TableCell>
                <TableCell>{fmtDateTime(row.inTime)}</TableCell>
                <TableCell>{fmtDateTime(row.outTime)}</TableCell>
                <TableCell><StatusChip status={isIn ? "In" : "Out"} /></TableCell>
                <TableCell align="right">
                  {isIn && (
                    <Tooltip title="Check Out">
                      <IconButton size="small" color="warning" onClick={() => openCheckout(row)}>
                        <LogoutIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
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
            );
          })}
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

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Visitor" : "Add Visitor"}</DialogTitle>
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
                <InputLabel>Visitor Type</InputLabel>
                <Select label="Visitor Type" value={form.visitorType}
                  onChange={(e) => setForm({ ...form, visitorType: e.target.value })}>
                  {VISITOR_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="No. of Persons" type="number"
                value={form.numberOfPersons}
                onChange={(e) => setForm({ ...form, numberOfPersons: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Purpose</InputLabel>
                <Select label="Purpose" value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}>
                  <MenuItem value="">—</MenuItem>
                  {purposes.map((p) => (
                    <MenuItem key={p._id} value={p.purpose}>{p.purpose}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Meeting With" value={form.meetingWith}
                onChange={(e) => setForm({ ...form, meetingWith: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="In Time" type="datetime-local"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.inTime}
                onChange={(e) => setForm({ ...form, inTime: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" label="Out Time" type="datetime-local"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.outTime}
                onChange={(e) => setForm({ ...form, outTime: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Vehicle Number" value={form.vehicleNumber}
                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Note" multiline minRows={2}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || !form.name.trim()}>
            {editing ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Checkout dialog */}
      <Dialog open={!!checkoutRow} onClose={() => setCheckoutRow(null)} fullWidth maxWidth="xs">
        <DialogTitle>Check Out Visitor</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {checkoutRow?.name}
          </Typography>
          <TextField fullWidth size="small" label="Out Time" type="datetime-local"
            slotProps={{ inputLabel: { shrink: true } }}
            value={checkoutForm.outTime}
            onChange={(e) => setCheckoutForm({ ...checkoutForm, outTime: e.target.value })} />
          <TextField fullWidth size="small" label="Note" multiline minRows={2} sx={{ mt: 1.5 }}
            value={checkoutForm.note}
            onChange={(e) => setCheckoutForm({ ...checkoutForm, note: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckoutRow(null)}>Cancel</Button>
          <Button variant="contained" color="warning" onClick={handleCheckout}
            disabled={submitLoading}>
            Check Out
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
