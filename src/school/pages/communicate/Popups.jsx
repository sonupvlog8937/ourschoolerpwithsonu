import React, { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  FormControlLabel,
  Grid,
  IconButton,
  Skeleton,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Add,
  Close,
  Delete,
  Edit,
  FilterAltOff,
  NotificationsActive,
  PhoneAndroid,
  Search,
} from "@mui/icons-material";
import { clearPopupNotice, createPopup, deletePopup, searchPopups, updatePopup } from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { CommunicateShell, EmptyState, PageHeader } from "./communicateTheme";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  title: "#6366f1",
  message: "#0d9488",
  from: "#0ea5e9",
  to: "#8b5cf6",
  ok: "#10b981",
  warn: "#f59e0b",
  danger: "#ef4444",
  muted: "#64748b",
  pink: "#ec4899",
};
const EMPTY_FORM = {
  title: "",
  message: "",
  fromDate: "",
  toDate: "",
  isAppPopup: false,
};
const EMPTY_FILTERS = { title: "", fromDate: "", toDate: "" };

const headSx = (from, to) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
});

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
});

const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.25)}`,
  borderTop: `3px solid ${color}`,
  boxShadow: `0 6px 22px -14px ${alpha(color, 0.6)}`,
});

const btnBase = {
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  borderRadius: R,
  boxShadow: "none",
  transition: `all .25s ${EASE}`,
};

const gradientBtn = (from, to) => ({
  ...btnBase,
  color: "#fff !important",
  background: `linear-gradient(110deg,${from},${to})`,
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

const switchSx = (color) => ({
  "& .MuiSwitch-switchBase.Mui-checked": { color },
  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: color },
});

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

// Expired / upcoming / running badge from the popup date range
const periodStatus = (fromDate, toDate) => {
  const parse = (value) => {
    if (!value) return null;
    const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
    return year && month && day ? new Date(year, month - 1, day) : null;
  };
  const from = parse(fromDate);
  const to = parse(toDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (to && today > to) return { label: "Expired", color: COLORS.muted };
  if (from && today < from) return { label: "Upcoming", color: COLORS.from };
  if (from || to) return { label: "Running", color: COLORS.ok };
  return null;
};

const StatBox = ({ icon, label, value, color }) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ px: 1.25, py: 0.75, borderRadius: R, border: `1px solid ${alpha(color, 0.3)}`, bgcolor: alpha(color, 0.07), minWidth: 120 }}
  >
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography fontSize={15} fontWeight={800} color={color} lineHeight={1.1}>{value}</Typography>
      <Typography fontSize={10} color="#64748b">{label}</Typography>
    </Box>
  </Stack>
);

export default function Popups() {
  useDocumentTitle("App Popups");
  const dispatch = useDispatch();
  const {
    popupRecords,
    popupLoading,
    popupSaving,
    popupUpdatingId,
    popupDeletingId,
    popupError,
    popupSuccess,
  } = useSelector((state) => state.communication);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [searchApplied, setSearchApplied] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPopup, setEditingPopup] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const rows = useMemo(() => (searchApplied ? popupRecords : []), [searchApplied, popupRecords]);
  const appPopupCount = rows.filter((record) => record.isAppPopup).length;
  const hasFilters = Object.values(filters).some(Boolean);

  const setFilter = (key) => (event) => {
    setFilters((current) => ({ ...current, [key]: event.target.value }));
    setSearchApplied(false);
  };

  const runSearch = () => {
    if (filters.fromDate && filters.toDate && filters.toDate < filters.fromDate) {
      setFormError("To Date cannot be before From Date.");
      return;
    }
    setFormError("");
    setSearchApplied(true);
    dispatch(searchPopups({
      ...(filters.title.trim() ? { title: filters.title.trim() } : {}),
      ...(filters.fromDate ? { fromDate: filters.fromDate } : {}),
      ...(filters.toDate ? { toDate: filters.toDate } : {}),
    }));
  };

  const resetSearch = () => {
    setFilters(EMPTY_FILTERS);
    setFormError("");
    setSearchApplied(false);
  };

  const openAddDrawer = () => {
    setEditingPopup(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    dispatch(clearPopupNotice());
    setDrawerOpen(true);
  };

  const openEditDrawer = (record) => {
    setEditingPopup(record);
    setForm({
      title: record.title || "",
      message: record.message || "",
      fromDate: String(record.fromDate || "").slice(0, 10),
      toDate: String(record.toDate || "").slice(0, 10),
      isAppPopup: Boolean(record.isAppPopup),
    });
    setFormError("");
    dispatch(clearPopupNotice());
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setFormError("");
  };

  const setFormField = (field) => (event) => {
    const value = field === "isAppPopup" ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitPopup = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.message.trim()) {
      setFormError("Title and Message are required.");
      return;
    }
    if (form.fromDate && form.toDate && form.toDate < form.fromDate) {
      setFormError("To Date cannot be before From Date.");
      return;
    }

    const data = {
      ...form,
      title: form.title.trim(),
      message: form.message.trim(),
    };
    try {
      if (editingPopup) {
        await dispatch(updatePopup({ id: editingPopup._id, data })).unwrap();
      } else {
        await dispatch(createPopup(data)).unwrap();
      }
      setDrawerOpen(false);
      setSearchApplied(false);
    } catch {
      // The server validation message is displayed in the notification.
    }
  };

  const toggleAppPopup = async (record) => {
    const data = {
      title: record.title || "",
      message: record.message || "",
      fromDate: String(record.fromDate || "").slice(0, 10),
      toDate: String(record.toDate || "").slice(0, 10),
      isAppPopup: !record.isAppPopup,
    };
    try {
      await dispatch(updatePopup({ id: record._id, data })).unwrap();
    } catch {
      // The Redux error is displayed in the page notification.
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deletePopup(deleteTarget._id)).unwrap();
      setDeleteTarget(null);
    } catch {
      // The Redux error is displayed in the page notification.
    }
  };

  const dateOrderError = Boolean(form.fromDate && form.toDate && form.toDate < form.fromDate);

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2.5 }, py: { xs: 1, md: 2 }, maxWidth: 1300, mx: "auto" }}>
        {/* Header + quick stats */}
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#8b5cf6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="APP POPUPS"
              subtitle="Create and manage popups shown to users"
              accent={ACCENT}
              icon={NotificationsActive}
              actions={
                <Button variant="contained" size="small" startIcon={<Add sx={{ fontSize: 16 }} />} onClick={openAddDrawer} sx={gradientBtn("#f4511e", "#f59e0b")}>
                  Add Popup
                </Button>
              }
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<NotificationsActive sx={{ fontSize: 20 }} />} label={searchApplied ? "Popups found" : "Press Search to load"} value={searchApplied ? rows.length : "-"} color={COLORS.title} />
              <StatBox icon={<PhoneAndroid sx={{ fontSize: 20 }} />} label="App popups" value={searchApplied ? appPopupCount : "-"} color={COLORS.ok} />
              <StatBox icon={<Search sx={{ fontSize: 20 }} />} label="Filters applied" value={Object.values(filters).filter(Boolean).length} color={COLORS.pink} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx(COLORS.title)}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            {/* Filters */}
            <Grid container spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth size="small" label="Title" placeholder="Search title" value={filters.title} onChange={setFilter("title")} sx={fieldSx(COLORS.title)} />
              </Grid>
              <Grid item xs={12} sm={6} md={2.5}>
                <TextField fullWidth size="small" type="date" label="From Date" value={filters.fromDate} onChange={setFilter("fromDate")} InputLabelProps={{ shrink: true }} sx={fieldSx(COLORS.from)} />
              </Grid>
              <Grid item xs={12} sm={6} md={2.5}>
                <TextField fullWidth size="small" type="date" label="To Date" value={filters.toDate} onChange={setFilter("toDate")} InputLabelProps={{ shrink: true }} sx={fieldSx(COLORS.to)} />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Search sx={{ fontSize: 16 }} />}
                    onClick={runSearch}
                    disabled={popupLoading}
                    sx={{ ...gradientBtn("#6366f1", "#0ea5e9"), height: 34, flex: 1 }}
                  >
                    Search
                  </Button>
                  <Tooltip title="Reset filters">
                    <span>
                      <IconButton
                        size="small"
                        aria-label="Reset filters"
                        onClick={resetSearch}
                        disabled={!hasFilters && !searchApplied}
                        sx={{ borderRadius: R, height: 34, width: 34, color: COLORS.danger, border: `1px solid ${alpha(COLORS.danger, 0.4)}`, "&:hover": { bgcolor: alpha(COLORS.danger, 0.08) } }}
                      >
                        <FilterAltOff sx={{ fontSize: 17 }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Stack>
              </Grid>
            </Grid>

            {formError && !drawerOpen && (
              <Alert severity="error" variant="outlined" sx={{ mb: 1.5, borderRadius: R, fontSize: 12 }}>{formError}</Alert>
            )}

            {popupLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={44} sx={{ borderRadius: R }} />)}
              </Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha(COLORS.title, 0.3)}`, borderRadius: R, overflowX: "auto", bgcolor: "#fff" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={headSx("#6366f1", "#0ea5e9")}>
                      <TableCell>Title</TableCell>
                      <TableCell>Message</TableCell>
                      <TableCell>From</TableCell>
                      <TableCell>To</TableCell>
                      <TableCell>App Popup</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!searchApplied ? (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={Search} title="Search popups" hint="Set filters if needed, then press Search to view popup records." />
                        </TableCell>
                      </TableRow>
                    ) : rows.map((record) => {
                      const period = periodStatus(record.fromDate, record.toDate);
                      const isApp = Boolean(record.isAppPopup);
                      return (
                        <TableRow
                          key={record._id}
                          hover
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&:hover": { bgcolor: `${alpha(COLORS.title, 0.06)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155", verticalAlign: "top" },
                          }}
                        >
                          <TableCell sx={{ minWidth: 140, fontWeight: 700, color: "#4338ca !important" }}>{record.title}</TableCell>
                          <TableCell sx={{ minWidth: 220, maxWidth: 420 }}>
                            <Typography
                              title={record.message}
                              sx={{ fontSize: 11.5, lineHeight: 1.55, color: "#1e293b", whiteSpace: "pre-wrap", overflowWrap: "anywhere", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                            >
                              {record.message}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {record.fromDate ? <Chip size="small" label={formatDate(record.fromDate)} sx={tagSx(COLORS.from)} /> : "-"}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              {record.toDate ? <Chip size="small" label={formatDate(record.toDate)} sx={tagSx(COLORS.to)} /> : "-"}
                              {period && <Chip size="small" label={period.label} sx={tagSx(period.color)} />}
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  checked={isApp}
                                  onChange={() => toggleAppPopup(record)}
                                  disabled={popupUpdatingId === record._id}
                                  inputProps={{ "aria-label": `App popup for ${record.title}` }}
                                  sx={switchSx(COLORS.ok)}
                                />
                              }
                              label={isApp ? "Yes" : "No"}
                              sx={{ m: 0, "& .MuiFormControlLabel-label": { fontSize: 11, fontWeight: 700, color: isApp ? COLORS.ok : COLORS.muted } }}
                            />
                          </TableCell>
                          <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                            <Tooltip title="Edit">
                              <span>
                                <IconButton size="small" aria-label="Edit popup" onClick={() => openEditDrawer(record)} disabled={popupSaving} sx={{ borderRadius: R, color: COLORS.from, "&:hover": { bgcolor: alpha(COLORS.from, 0.12) } }}>
                                  <Edit sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <span>
                                <IconButton size="small" aria-label="Delete popup" onClick={() => setDeleteTarget(record)} disabled={popupDeletingId === record._id} sx={{ borderRadius: R, color: COLORS.danger, "&:hover": { bgcolor: alpha(COLORS.danger, 0.12) } }}>
                                  <Delete sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {searchApplied && !popupLoading && !rows.length && (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={Search} title="No popups found" hint="Try changing the search filters or add a popup." />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {searchApplied && !popupLoading && (
              <Box sx={{ pt: 1.25, textAlign: "right" }}>
                <Chip size="small" label={`${rows.length} popups`} sx={tagSx(COLORS.muted)} />
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Add / Edit drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={closeDrawer}
        PaperProps={{ sx: { width: { xs: "100%", sm: 480 }, maxWidth: "100%", borderRadius: 0 } }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 2.5, py: 1.5, color: "#fff", background: "linear-gradient(110deg,#6366f1,#0ea5e9)" }}
        >
          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{editingPopup ? "Edit Popup" : "Add Popup"}</Typography>
          <IconButton size="small" aria-label="Close" onClick={closeDrawer} sx={{ color: "#fff", borderRadius: R, "&:hover": { bgcolor: "rgba(255,255,255,.18)" } }}>
            <Close sx={{ fontSize: 18 }} />
          </IconButton>
        </Stack>
        <Box component="form" onSubmit={submitPopup} sx={{ p: 2.5, overflowY: "auto" }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField fullWidth required size="small" label="Title" placeholder="Title" value={form.title} onChange={setFormField("title")} inputProps={{ maxLength: 150 }} sx={fieldSx(COLORS.title)} />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                minRows={5}
                label="Message"
                placeholder="Message"
                value={form.message}
                onChange={setFormField("message")}
                inputProps={{ maxLength: 10000 }}
                helperText={`${form.message.length}/10000 characters`}
                sx={{ ...fieldSx(COLORS.message), "& .MuiFormHelperText-root": { fontSize: 10.5, mx: 0.5 } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" type="date" label="From Date" value={form.fromDate} onChange={setFormField("fromDate")} InputLabelProps={{ shrink: true }} sx={fieldSx(COLORS.from)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="To Date"
                value={form.toDate}
                onChange={setFormField("toDate")}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: form.fromDate || undefined }}
                error={dateOrderError}
                helperText={dateOrderError ? "To Date cannot be before From Date." : ""}
                sx={fieldSx(COLORS.to)}
              />
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ px: 1.25, py: 0.5, borderRadius: R, border: `1px dashed ${alpha(COLORS.ok, 0.5)}`, bgcolor: alpha(COLORS.ok, 0.05) }}>
                <FormControlLabel
                  control={<Switch size="small" checked={form.isAppPopup} onChange={setFormField("isAppPopup")} sx={switchSx(COLORS.ok)} />}
                  label="Show as App Popup"
                  sx={{ "& .MuiFormControlLabel-label": { fontSize: 12, fontWeight: 600, color: "#334155" } }}
                />
              </Box>
            </Grid>
            {formError && <Grid item xs={12}><Alert severity="error" variant="outlined" sx={{ borderRadius: R, fontSize: 12 }}>{formError}</Alert></Grid>}
            <Grid item xs={12}>
              <Divider sx={{ mb: 1.5 }} />
              <Stack direction="row" justifyContent="flex-end" spacing={1}>
                <Button size="small" onClick={closeDrawer} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Close</Button>
                <Button type="submit" size="small" variant="contained" disabled={popupSaving || dateOrderError} sx={gradientBtn("#6366f1", "#0ea5e9")}>
                  {popupSaving ? "Submitting..." : editingPopup ? "Update Popup" : "Submit"}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Drawer>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete popup?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569", overflowWrap: "anywhere" }}>Delete “{deleteTarget?.title}”?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={confirmDelete}
            disabled={popupDeletingId === deleteTarget?._id}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(popupError || popupSuccess)}
        autoHideDuration={4500}
        onClose={() => dispatch(clearPopupNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={popupError ? "error" : "success"} variant="filled" onClose={() => dispatch(clearPopupNotice())} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {popupError || popupSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}