import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, IconButton, InputAdornment, InputLabel, MenuItem, Select,
  Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField,
  Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit, Search } from "@mui/icons-material";
import {
  fetchPostalRecords, createPostalRecord, updatePostalRecord,
  deletePostalRecord, clearMessages, selectPostalState,
} from "../../../state/activityPostalSlice";
import {
  ActivityPage, AddButton, FilterBar, StatusChip, TableMessageRow,
  fmtDate, useActivitySnackbar,
} from "./activityUi";

const EMPTY_FORM = {
  postalNo: "", type: "Received", fromTitle: "", toTitle: "",
  referenceNo: "", note: "", date: "", status: "Active",
};

const TYPE_COLORS = { Received: "info", Sent: "secondary" };

export default function Postal() {
  const dispatch = useDispatch();
  const { postalRecords, loading, submitLoading, error, successMsg, pagination } =
    useSelector(selectPostalState);

  const [filters, setFilters] = useState({
    type: "", fromTitle: "", toTitle: "", status: "",
    from: "", to: "", search: "", page: 1, limit: 10,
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
    dispatch(fetchPostalRecords(filters));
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
      postalNo: row.postalNo || "", type: row.type || "Received",
      fromTitle: row.fromTitle || "", toTitle: row.toTitle || "",
      referenceNo: row.referenceNo || "", note: row.note || "",
      date: row.date ? String(row.date).slice(0, 10) : "",
      status: row.status || "Active",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.postalNo.trim() || !form.fromTitle.trim() || !form.toTitle.trim()) return;
    const payload = { ...form };
    const result = editing
      ? await dispatch(updatePostalRecord({ id: editing._id, data: payload }))
      : await dispatch(createPostalRecord(payload));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this postal record?")) return;
    await dispatch(deletePostalRecord(id));
    load();
  };

  return (
    <ActivityPage
      title="Postal"
      subtitle="Postal receive / dispatch register"
      action={<AddButton label="Add Postal" onClick={openAdd} />}
    >
      <FilterBar>
        <TextField
          size="small" sx={{ minWidth: 220 }} placeholder="Search…"
          value={searchInput}
          onChange={(e) => handleSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Type</InputLabel>
          <Select label="Type" value={filters.type}
            onChange={(e) => setFilter("type", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Received">Received</MenuItem>
            <MenuItem value="Sent">Sent</MenuItem>
          </Select>
        </FormControl>
        <TextField
          size="small" sx={{ minWidth: 160 }} label="From Title"
          value={filters.fromTitle}
          onChange={(e) => setFilter("fromTitle", e.target.value)}
        />
        <TextField
          size="small" sx={{ minWidth: 160 }} label="To Title"
          value={filters.toTitle}
          onChange={(e) => setFilter("toTitle", e.target.value)}
        />
        <TextField
          size="small" sx={{ minWidth: 140 }} label="From Date" type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          value={filters.from}
          onChange={(e) => setFilter("from", e.target.value)}
        />
        <TextField
          size="small" sx={{ minWidth: 140 }} label="To Date" type="date"
          slotProps={{ inputLabel: { shrink: true } }}
          value={filters.to}
          onChange={(e) => setFilter("to", e.target.value)}
        />
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Status</InputLabel>
          <Select label="Status" value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Postal No</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>From Title</TableCell>
            <TableCell>To Title</TableCell>
            <TableCell>Reference No</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Note</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={10}
            loading={loading && postalRecords.length === 0}
            empty={!loading && postalRecords.length === 0}
          />
          {postalRecords.map((row, i) => (
            <TableRow key={row._id} hover>
              <TableCell>{(pagination.page - 1) * pagination.limit + i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{row.postalNo || "—"}</TableCell>
              <TableCell>
                <Chip
                  size="small"
                  label={row.type || "—"}
                  color={TYPE_COLORS[row.type] || "default"}
                  variant="outlined"
                  sx={{ fontWeight: 600, fontSize: "0.7rem" }}
                />
              </TableCell>
              <TableCell>{row.fromTitle || "—"}</TableCell>
              <TableCell>{row.toTitle || "—"}</TableCell>
              <TableCell>{row.referenceNo || "—"}</TableCell>
              <TableCell>{fmtDate(row.date)}</TableCell>
              <TableCell sx={{ maxWidth: 200 }}>{row.note || "—"}</TableCell>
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
          <Button
            size="small" disabled={pagination.page <= 1}
            onClick={() => setFilter("page", pagination.page - 1)}
          >
            Previous
          </Button>
          <Typography variant="body2" sx={{ alignSelf: "center" }}>
            Page {pagination.page} of {pagination.pages} ({pagination.total} records)
          </Typography>
          <Button
            size="small" disabled={pagination.page >= pagination.pages}
            onClick={() => setFilter("page", pagination.page + 1)}
          >
            Next
          </Button>
        </Stack>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Postal Record" : "Add Postal Record"}</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="dense" label="Postal No" required
            value={form.postalNo}
            onChange={(e) => setForm({ ...form, postalNo: e.target.value })} />
          <FormControl fullWidth margin="dense" size="small">
            <InputLabel>Type</InputLabel>
            <Select label="Type" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <MenuItem value="Received">Received</MenuItem>
              <MenuItem value="Sent">Sent</MenuItem>
            </Select>
          </FormControl>
          <TextField fullWidth margin="dense" label="From Title" required
            value={form.fromTitle}
            onChange={(e) => setForm({ ...form, fromTitle: e.target.value })} />
          <TextField fullWidth margin="dense" label="To Title" required
            value={form.toTitle}
            onChange={(e) => setForm({ ...form, toTitle: e.target.value })} />
          <TextField fullWidth margin="dense" label="Reference No"
            value={form.referenceNo}
            onChange={(e) => setForm({ ...form, referenceNo: e.target.value })} />
          <TextField fullWidth margin="dense" label="Date" type="date"
            slotProps={{ inputLabel: { shrink: true } }}
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <TextField fullWidth margin="dense" label="Note" multiline minRows={2}
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })} />
          <FormControl fullWidth margin="dense" size="small">
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || !form.postalNo.trim() || !form.fromTitle.trim() || !form.toTitle.trim()}>
            {editing ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
