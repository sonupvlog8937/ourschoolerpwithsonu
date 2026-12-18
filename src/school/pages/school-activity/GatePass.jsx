import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, Grid, IconButton, InputAdornment, InputLabel, MenuItem,
  Select, Snackbar, Stack, Tab, Table, TableBody, TableCell, TableHead,
  TableRow, Tabs, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  CheckCircle, Close, Delete, Edit, KeyboardReturn, Print, Search,
} from "@mui/icons-material";
import {
  fetchGatePasses, createGatePass, updateGatePass, gatePassAction,
  deleteGatePass, clearMessages, selectGatePassState,
} from "../../../state/activityGatePassSlice";
import {
  ActivityPage, AddButton, FilterBar, StatusChip, TableMessageRow,
  fmtDate, useActivitySnackbar,
} from "./activityUi";

const PERSON_TYPES = ["Staff", "Student", "Other"];
const PASS_TYPES = ["Early Leave", "Outing", "Other"];
const STATUSES = ["Pending", "Approved", "Issued", "Returned", "Cancelled"];

const EMPTY_FORM = {
  personType: "Staff", personName: "", studentName: "", className: "",
  section: "", rollNo: "", type: "Outing", reason: "", destination: "",
  expectedReturn: "",
};

const printPass = (row) => {
  const d = row.data || row;
  const w = window.open("", "_blank", "width=420,height=600");
  if (!w) return;
  const field = (label, value) => `<tr><td style="padding:4px 8px;color:#64748b;font-size:11px;text-transform:uppercase">${label}</td><td style="padding:4px 8px;font-size:13px;font-weight:600;color:#1e293b">${value ?? "-"}</td></tr>`;
  w.document.write(`<!doctype html><html><head><title>Gate Pass</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}.box{border:2px solid #1e293b;padding:16px;border-radius:8px}.head{text-align:center;border-bottom:2px dashed #94a3b8;padding-bottom:10px;margin-bottom:12px}h2{margin:0;font-size:18px}.id{font-size:11px;color:#64748b;margin-top:4px}@media print{button{display:none}}</style></head><body>
  <div class="box">
    <div class="head"><h2>SCHOOL GATE PASS</h2><div class="id">Pass ID: ${row._id || ""} · ${d.outDate ? new Date(d.outDate).toLocaleDateString("en-IN") : ""}</div></div>
    <table>${field("Name", d.personName)}${field("Type", d.personType)}${field("Student", d.studentName)}${field("Class", [d.className, d.section].filter(Boolean).join(" - "))}${field("Roll No", d.rollNo)}${field("Pass Type", d.type)}${field("Reason", d.reason)}${field("Destination", d.destination)}${field("Expected Return", d.expectedReturn ? new Date(d.expectedReturn).toLocaleDateString("en-IN") : "")}${field("Status", row.status)}</table>
    <div style="margin-top:14px;display:flex;justify-content:space-between"><div style="font-size:11px;color:#64748b">Issued by: ${row.issuedBy || "-"}</div><div style="font-size:11px;color:#64748b">Signature: __________</div></div>
  </div>
  <button onclick="window.print()" style="margin-top:12px;padding:8px 16px">Print</button>
  <script>window.onload=()=>window.print()</script></body></html>`);
  w.document.close();
};

export default function GatePass() {
  const dispatch = useDispatch();
  const { gatePasses, stats, loading, submitLoading, error, successMsg, pagination } =
    useSelector(selectGatePassState);

  const [tab, setTab] = useState(0);
  const [filters, setFilters] = useState({
    period: "", personType: "", type: "", status: "",
    search: "", from: "", to: "", page: 1, limit: 10,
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
    dispatch(fetchGatePasses(filters));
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
      personType: row.personType || "Staff",
      personName: row.personName || "",
      studentName: row.studentName || "",
      className: row.className || "",
      section: row.section || "",
      rollNo: row.rollNo || "",
      type: row.type || "Outing",
      reason: row.reason || "",
      destination: row.destination || "",
      expectedReturn: row.expectedReturn ? String(row.expectedReturn).slice(0, 10) : "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.personName.trim() && !form.studentName.trim()) return;
    const result = editing
      ? await dispatch(updateGatePass({ id: editing._id, data: form }))
      : await dispatch(createGatePass(form));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const approve = async (row) => {
    await dispatch(gatePassAction({ id: row._id, action: "status", data: { status: "Approved" } }));
    load();
  };
  const markReturn = async (row) => {
    await dispatch(gatePassAction({ id: row._id, action: "return", data: {} }));
    load();
  };
  const cancelPass = async (row) => {
    if (!window.confirm("Cancel this gate pass?")) return;
    await dispatch(gatePassAction({ id: row._id, action: "status", data: { status: "Cancelled" } }));
    load();
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this gate pass?")) return;
    await dispatch(deleteGatePass(id));
    load();
  };

  const personLabel = (row) =>
    row.personType === "Student"
      ? `${row.studentName || row.personName || "—"} (${[row.className, row.section].filter(Boolean).join("-")}${row.rollNo ? `, Roll ${row.rollNo}` : ""})`
      : row.personName || row.studentName || "—";

  const statChips = stats
    ? [
        ["Total", stats.total, "default"],
        ["Pending", stats.pending, "warning"],
        ["Issued", stats.issued, "info"],
        ["Returned", stats.returned, "success"],
      ]
    : [];

  return (
    <ActivityPage
      title="Gate Pass / Outing Register"
      subtitle="Issue gate passes and track student / staff outings"
      action={<AddButton label="Issue Gate Pass" onClick={openAdd} />}
    >
      <Tabs value={tab} onChange={(_, v) => setTab(v)}
        sx={{ mb: 2, minHeight: 40, "& .MuiTab-root": { minHeight: 40, textTransform: "none", fontWeight: 600 } }}>
        <Tab label="Issue Gate Pass" />
        <Tab label="Outing Register" />
      </Tabs>

      {tab === 0 ? (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Person Type</InputLabel>
              <Select label="Person Type" value={form.personType}
                onChange={(e) => setForm({ ...form, personType: e.target.value })}>
                {PERSON_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField fullWidth size="small" label="Person Name" required
              value={form.personName}
              onChange={(e) => setForm({ ...form, personName: e.target.value })} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Pass Type</InputLabel>
              <Select label="Pass Type" value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {PASS_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          {form.personType === "Student" && (
            <>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth size="small" label="Student Name"
                  value={form.studentName}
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
              <Grid item xs={12} sm={2}>
                <TextField fullWidth size="small" label="Roll No" value={form.rollNo}
                  onChange={(e) => setForm({ ...form, rollNo: e.target.value })} />
              </Grid>
            </>
          )}
          <Grid item xs={12}>
            <TextField fullWidth size="small" label="Reason" multiline minRows={2}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Destination" value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth size="small" label="Expected Return" type="date"
              slotProps={{ inputLabel: { shrink: true } }}
              value={form.expectedReturn}
              onChange={(e) => setForm({ ...form, expectedReturn: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <Stack direction="row" spacing={1.5}>
              <Button variant="contained" color="error" onClick={handleSave}
                disabled={submitLoading || (!form.personName.trim() && !form.studentName.trim())}>
                {editing ? "Update Gate Pass" : "Issue Gate Pass"}
              </Button>
              {editing && (
                <Button variant="outlined" onClick={() => { setEditing(null); setForm(EMPTY_FORM); }}>
                  Cancel Edit
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      ) : (
        <>
          {statChips.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
              {statChips.map(([label, value, color]) => (
                <Typography key={label} variant="caption"
                  sx={{
                    px: 1.5, py: 0.5, borderRadius: 1, fontWeight: 700,
                    border: "1px solid", borderColor: "divider", color: "text.secondary",
                  }}>
                  {label}: {value ?? 0}
                </Typography>
              ))}
            </Stack>
          )}
          <FilterBar>
            <TextField size="small" sx={{ minWidth: 200 }} placeholder="Search…"
              value={searchInput} onChange={(e) => handleSearch(e.target.value)}
              InputProps={{ startAdornment: (<InputAdornment position="start"><Search fontSize="small" /></InputAdornment>) }} />
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Period</InputLabel>
              <Select label="Period" value={filters.period}
                onChange={(e) => setFilter("period", e.target.value)}>
                <MenuItem value="">All</MenuItem>
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="thisWeek">This Week</MenuItem>
                <MenuItem value="thisMonth">This Month</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Person Type</InputLabel>
              <Select label="Person Type" value={filters.personType}
                onChange={(e) => setFilter("personType", e.target.value)}>
                <MenuItem value="">All</MenuItem>
                {PERSON_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select label="Type" value={filters.type}
                onChange={(e) => setFilter("type", e.target.value)}>
                <MenuItem value="">All</MenuItem>
                {PASS_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Status</InputLabel>
              <Select label="Status" value={filters.status}
                onChange={(e) => setFilter("status", e.target.value)}>
                <MenuItem value="">All</MenuItem>
                {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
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
                <TableCell>Pass No</TableCell>
                <TableCell>Person</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Destination</TableCell>
                <TableCell>Out Date</TableCell>
                <TableCell>Expected Return</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Return Info</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableMessageRow
                colSpan={11}
                loading={loading && gatePasses.length === 0}
                empty={!loading && gatePasses.length === 0}
              />
              {gatePasses.map((row, i) => (
                <TableRow key={row._id} hover>
                  <TableCell>{(pagination.page - 1) * pagination.limit + i + 1}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{row.passNo || row._id?.slice(-6) || "—"}</TableCell>
                  <TableCell>
                    {personLabel(row)}
                    <Typography variant="caption" display="block" color="text.secondary">
                      {row.personType}
                    </Typography>
                  </TableCell>
                  <TableCell>{row.type || "—"}</TableCell>
                  <TableCell sx={{ maxWidth: 160 }}>{row.reason || "—"}</TableCell>
                  <TableCell>{row.destination || "—"}</TableCell>
                  <TableCell>{fmtDate(row.outDate || row.date || row.createdAt)}</TableCell>
                  <TableCell>{fmtDate(row.expectedReturn)}</TableCell>
                  <TableCell><StatusChip status={row.status} /></TableCell>
                  <TableCell sx={{ fontSize: "0.75rem" }}>
                    {row.returnDate || row.returnedAt
                      ? fmtDate(row.returnDate || row.returnedAt)
                      : "—"}
                  </TableCell>
                  <TableCell align="right">
                    {(row.status === "Issued" || row.status === "Approved") && (
                      <Tooltip title="Mark Return">
                        <IconButton size="small" color="success" onClick={() => markReturn(row)}>
                          <KeyboardReturn fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {row.status === "Pending" && (
                      <Tooltip title="Approve">
                        <IconButton size="small" color="info" onClick={() => approve(row)}>
                          <CheckCircle fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {row.status !== "Cancelled" && row.status !== "Returned" && (
                      <Tooltip title="Cancel">
                        <IconButton size="small" color="warning" onClick={() => cancelPass(row)}>
                          <Close fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Print Pass">
                      <IconButton size="small" color="secondary" onClick={() => printPass(row)}>
                        <Print fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" color="primary" onClick={() => { setTab(0); openEdit(row); }}>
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
        </>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Gate Pass" : "Issue Gate Pass"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            <Grid item xs={6} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Person Type</InputLabel>
                <Select label="Person Type" value={form.personType}
                  onChange={(e) => setForm({ ...form, personType: e.target.value })}>
                  {PERSON_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField fullWidth size="small" label="Person Name" required
                value={form.personName}
                onChange={(e) => setForm({ ...form, personName: e.target.value })} />
            </Grid>
            <Grid item xs={6} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Pass Type</InputLabel>
                <Select label="Pass Type" value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {PASS_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            {form.personType === "Student" && (
              <>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" label="Student Name"
                    value={form.studentName}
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
                <Grid item xs={12} sm={2}>
                  <TextField fullWidth size="small" label="Roll No" value={form.rollNo}
                    onChange={(e) => setForm({ ...form, rollNo: e.target.value })} />
                </Grid>
              </>
            )}
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Reason" multiline minRows={2}
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Destination" value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Expected Return" type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.expectedReturn}
                onChange={(e) => setForm({ ...form, expectedReturn: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || (!form.personName.trim() && !form.studentName.trim())}>
            {editing ? "Update" : "Issue"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
