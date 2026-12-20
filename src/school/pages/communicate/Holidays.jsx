import { useEffect, useMemo, useState } from "react";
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
  Grid,
  IconButton,
  InputAdornment,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  BeachAccessOutlined,
  Delete,
  Edit,
  EventAvailableOutlined,
  PowerSettingsNew,
  Refresh,
  Search,
  TodayOutlined,
} from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader, StatusPill } from "./communicateTheme";
import {
  clearHolidayNotice,
  createHoliday,
  deleteHoliday,
  fetchHolidays,
  updateHoliday,
  updateHolidayStatus,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere

// Table header: explicit gradient + white bold text so it stays readable over the shell theme
const headSx = (from, to, solid) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: solid ? `${solid} !important` : "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
});
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  name: "#6366f1",
  from: "#0ea5e9",
  to: "#14b8a6",
  days: "#f59e0b",
  desc: "#ec4899",
  ok: "#10b981",
  danger: "#ef4444",
  muted: "#64748b",
  purple: "#8b5cf6",
};
const EMPTY_FORM = {
  holidayName: "",
  fromDate: "",
  toDate: "",
  noOfDays: "",
  description: "",
};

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
  "& .MuiFormHelperText-root": { fontSize: 10.5, mx: 0.5 },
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

const getNoOfDays = (fromDate, toDate) => {
  if (!fromDate || !toDate || toDate < fromDate) return "";
  const start = Date.parse(`${fromDate}T00:00:00.000Z`);
  const end = Date.parse(`${toDate}T00:00:00.000Z`);
  return Number.isNaN(start) || Number.isNaN(end) ? "" : Math.floor((end - start) / 86400000) + 1;
};

const parseDate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day) : null;
};

const dateLabel = (value) => {
  const date = parseDate(value);
  return date ? date.toLocaleDateString() : "-";
};

// Ongoing / upcoming / past badge based on today's date
const periodStatus = (fromDate, toDate) => {
  const from = parseDate(fromDate);
  const to = parseDate(toDate);
  if (!from || !to) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (today < from) {
    const diff = Math.round((from - today) / 86400000);
    return { label: diff === 1 ? "Tomorrow" : `In ${diff} days`, color: COLORS.from };
  }
  if (today > to) return { label: "Past", color: COLORS.muted };
  return { label: "Ongoing", color: COLORS.ok };
};

const getData = (record) => record?.data || record || {};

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

export default function Holidays() {
  useDocumentTitle("Holidays");
  const dispatch = useDispatch();
  const {
    holidayRecords,
    holidayLoading,
    holidaySaving,
    holidayDeletingId,
    holidayError,
    holidaySuccess,
  } = useSelector((state) => state.communication);

  const [statusView, setStatusView] = useState("Active");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [localError, setLocalError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    dispatch(fetchHolidays(statusView));
  }, [dispatch, statusView]);

  const dateOrderError = Boolean(form.fromDate && form.toDate && form.toDate < form.fromDate);

  const visibleRecords = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return holidayRecords;
    return holidayRecords.filter((record) => {
      const data = getData(record);
      return `${data.holidayName || ""} ${data.description || ""}`.toLowerCase().includes(text);
    });
  }, [holidayRecords, query]);

  const stats = useMemo(() => {
    let upcoming = 0;
    let ongoing = 0;
    let totalDays = 0;
    visibleRecords.forEach((record) => {
      const data = getData(record);
      const period = periodStatus(data.fromDate, data.toDate);
      if (period?.label === "Ongoing") ongoing += 1;
      else if (period && period.label !== "Past") upcoming += 1;
      totalDays += Number(data.noOfDays ?? getNoOfDays(data.fromDate, data.toDate)) || 0;
    });
    return { total: visibleRecords.length, upcoming, ongoing, totalDays };
  }, [visibleRecords]);

  const updateField = (key, value) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "fromDate" || key === "toDate") {
        next.noOfDays = getNoOfDays(next.fromDate, next.toDate);
      }
      return next;
    });
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditing(null);
    setLocalError("");
  };

  const handleEdit = (record) => {
    const data = getData(record);
    setEditing(record);
    setForm({
      holidayName: data.holidayName || "",
      fromDate: String(data.fromDate || "").slice(0, 10),
      toDate: String(data.toDate || "").slice(0, 10),
      noOfDays: getNoOfDays(String(data.fromDate || "").slice(0, 10), String(data.toDate || "").slice(0, 10)),
      description: data.description || "",
    });
    setLocalError("");
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError("");
    if (!form.holidayName.trim() || !form.fromDate || !form.toDate) {
      setLocalError("Holiday Name, From Date and To Date are required.");
      return;
    }
    if (form.toDate < form.fromDate) {
      setLocalError("To Date cannot be before From Date.");
      return;
    }

    const data = {
      ...form,
      holidayName: form.holidayName.trim(),
      noOfDays: getNoOfDays(form.fromDate, form.toDate),
      status: editing ? (getData(editing).status || editing.status || "Active") : "Active",
    };
    try {
      if (editing) await dispatch(updateHoliday({ id: editing._id, data })).unwrap();
      else await dispatch(createHoliday(data)).unwrap();
      resetForm();
      await dispatch(fetchHolidays(statusView)).unwrap();
    } catch {
      // The rejected thunk message is displayed in the page notification.
    }
  };

  const toggleHolidayStatus = async (record) => {
    const data = getData(record);
    const currentStatus = data.status || record.status || "Active";
    const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
    try {
      await dispatch(updateHolidayStatus({ id: record._id, status: nextStatus })).unwrap();
      await dispatch(fetchHolidays(statusView)).unwrap();
    } catch {
      // The rejected thunk message is displayed in the page notification.
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteHoliday(deleteTarget._id)).unwrap();
      setDeleteTarget(null);
    } catch {
      // Keep the dialog open so the failed action can be retried.
    }
  };

  const closeNotice = () => {
    setLocalError("");
    dispatch(clearHolidayNotice());
  };

  const formColor = editing ? COLORS.purple : ACCENT;

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1500, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#6366f1", 0.05)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Holidays"
              subtitle="Add school holidays and manage their status"
              accent={ACCENT}
              actions={
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<Refresh sx={{ fontSize: 16 }} />}
                  onClick={() => dispatch(fetchHolidays(statusView))}
                  disabled={holidayLoading}
                  sx={{ ...btnBase, fontWeight: 600, borderColor: alpha("#0ea5e9", 0.5), color: "#0284c7", "&:hover": { borderColor: "#0ea5e9", bgcolor: alpha("#0ea5e9", 0.08) } }}
                >
                  Refresh
                </Button>
              }
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<BeachAccessOutlined sx={{ fontSize: 20 }} />} label={`${statusView} holidays`} value={stats.total} color={COLORS.name} />
              <StatBox icon={<TodayOutlined sx={{ fontSize: 20 }} />} label="Ongoing now" value={stats.ongoing} color={COLORS.ok} />
              <StatBox icon={<EventAvailableOutlined sx={{ fontSize: 20 }} />} label="Upcoming" value={stats.upcoming} color={COLORS.from} />
              <StatBox icon={<BeachAccessOutlined sx={{ fontSize: 20 }} />} label="Total days" value={stats.totalDays} color={COLORS.days} />
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={2} alignItems="flex-start">
          {/* Form */}
          <Grid item xs={12} md={4} lg={3.5}>
            <Card sx={{ ...cardSx(formColor), position: { md: "sticky" }, top: { md: 12 } }}>
              <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.75 }}>
                  <Typography sx={{ color: editing ? "#6d28d9" : "#c2410c", fontWeight: 700, fontSize: 13 }}>
                    {editing ? "Edit holiday" : "Add holiday"}
                  </Typography>
                  {editing && <Chip size="small" label="Editing" sx={tagSx(COLORS.purple)} />}
                </Stack>
                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={1.75}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Holiday Name"
                      placeholder="e.g. Diwali Break"
                      value={form.holidayName}
                      onChange={(event) => updateField("holidayName", event.target.value)}
                      inputProps={{ maxLength: 150 }}
                      sx={fieldSx(COLORS.name)}
                    />
                    <Grid container spacing={1.25}>
                      <Grid item xs={12} sm={6} md={12} lg={6}>
                        <TextField
                          fullWidth
                          required
                          size="small"
                          type="date"
                          label="From Date"
                          InputLabelProps={{ shrink: true }}
                          value={form.fromDate}
                          onChange={(event) => updateField("fromDate", event.target.value)}
                          sx={fieldSx(COLORS.from)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={12} lg={6}>
                        <TextField
                          fullWidth
                          required
                          size="small"
                          type="date"
                          label="To Date"
                          InputLabelProps={{ shrink: true }}
                          inputProps={{ min: form.fromDate }}
                          value={form.toDate}
                          onChange={(event) => updateField("toDate", event.target.value)}
                          error={dateOrderError}
                          helperText={dateOrderError ? "To Date cannot be before From Date." : ""}
                          sx={fieldSx(COLORS.to)}
                        />
                      </Grid>
                    </Grid>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      type="number"
                      label="No of Days"
                      value={form.noOfDays}
                      helperText="Calculated automatically from the dates"
                      InputProps={{ readOnly: true }}
                      inputProps={{ min: 1 }}
                      sx={{ ...fieldSx(COLORS.days), "& .MuiOutlinedInput-root": { ...fieldSx(COLORS.days)["& .MuiOutlinedInput-root"], bgcolor: alpha(COLORS.days, 0.06) } }}
                    />
                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      size="small"
                      label="Description"
                      placeholder="Optional note"
                      value={form.description}
                      onChange={(event) => updateField("description", event.target.value)}
                      inputProps={{ maxLength: 2000 }}
                      sx={fieldSx(COLORS.desc)}
                    />
                    <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ pt: 1.25, borderTop: `1px dashed ${alpha(formColor, 0.4)}` }}>
                      {editing && (
                        <Button size="small" onClick={resetForm} disabled={holidaySaving} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>
                          Cancel edit
                        </Button>
                      )}
                      <Button
                        type="submit"
                        variant="contained"
                        size="small"
                        disabled={holidaySaving || !form.noOfDays || dateOrderError}
                        sx={editing ? gradientBtn("#8b5cf6", "#6366f1") : gradientBtn("#f4511e", "#f59e0b")}
                      >
                        {holidaySaving ? "Saving..." : editing ? "Update holiday" : "Add holiday"}
                      </Button>
                    </Stack>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* List */}
          <Grid item xs={12} md={8} lg={8.5}>
            <Card sx={cardSx("#6366f1")}>
              <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ sm: "center" }} justifyContent="space-between" sx={{ mb: 1.75 }}>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={statusView}
                    onChange={(_, value) => value && setStatusView(value)}
                    sx={{
                      "& .MuiToggleButton-root": {
                        textTransform: "none",
                        fontSize: 11.5,
                        fontWeight: 700,
                        px: 1.75,
                        py: 0.5,
                        borderRadius: R,
                        color: COLORS.muted,
                        borderColor: alpha("#6366f1", 0.3),
                        transition: `all .2s ${EASE}`,
                      },
                      "& .MuiToggleButton-root.Mui-selected": { color: "#fff", bgcolor: statusView === "Active" ? COLORS.ok : COLORS.danger },
                      "& .MuiToggleButton-root.Mui-selected:hover": { filter: "brightness(1.06)", bgcolor: statusView === "Active" ? COLORS.ok : COLORS.danger },
                    }}
                  >
                    <ToggleButton value="Active">Active</ToggleButton>
                    <ToggleButton value="Inactive">Inactive</ToggleButton>
                  </ToggleButtonGroup>
                  <TextField
                    size="small"
                    placeholder="Search holiday"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    sx={{ ...fieldSx("#6366f1"), width: { xs: "100%", sm: 260 } }}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#6366f1" }} /></InputAdornment>,
                    }}
                  />
                </Stack>

                {holidayLoading ? (
                  <Stack spacing={1}>{[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={40} sx={{ borderRadius: R }} />)}</Stack>
                ) : (
                  <TableContainer sx={{ border: `1px solid ${alpha("#6366f1", 0.3)}`, borderRadius: R, minHeight: 166, overflowX: "auto" }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={headSx("#6366f1", "#ec4899")}>
                          <TableCell>Holiday Name</TableCell>
                          <TableCell>From Date</TableCell>
                          <TableCell>To Date</TableCell>
                          <TableCell>No of Days</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell align="center">Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {visibleRecords.length ? visibleRecords.map((record) => {
                          const data = getData(record);
                          const status = data.status || record.status || "Active";
                          const days = data.noOfDays ?? getNoOfDays(data.fromDate, data.toDate);
                          const period = periodStatus(data.fromDate, data.toDate);
                          return (
                            <TableRow
                              key={record._id}
                              hover
                              selected={editing?._id === record._id}
                              sx={{
                                transition: "background-color .15s",
                                "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                                "&:hover": { bgcolor: `${alpha("#6366f1", 0.06)} !important` },
                                "&.Mui-selected": { bgcolor: `${alpha(COLORS.purple, 0.1)} !important` },
                                "& td": { fontSize: 11.5, color: "#334155" },
                              }}
                            >
                              <TableCell sx={{ minWidth: 150 }}>
                                <Typography fontSize={12} fontWeight={700} color="#1e293b">{data.holidayName || "-"}</Typography>
                                {data.description && (
                                  <Typography fontSize={10.5} color="#94a3b8" sx={{ maxWidth: 280 }} noWrap title={data.description}>
                                    {data.description}
                                  </Typography>
                                )}
                              </TableCell>
                              <TableCell sx={{ whiteSpace: "nowrap" }}><Chip size="small" label={dateLabel(data.fromDate)} sx={tagSx(COLORS.from)} /></TableCell>
                              <TableCell sx={{ whiteSpace: "nowrap" }}><Chip size="small" label={dateLabel(data.toDate)} sx={tagSx(COLORS.to)} /></TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={0.75} alignItems="center">
                                  <Chip size="small" label={days === "" || days == null ? "-" : `${days} ${Number(days) === 1 ? "day" : "days"}`} sx={tagSx(COLORS.days)} />
                                  {period && <Chip size="small" label={period.label} sx={tagSx(period.color)} />}
                                </Stack>
                              </TableCell>
                              <TableCell><StatusPill status={status} /></TableCell>
                              <TableCell align="center">
                                <Stack direction="row" justifyContent="center" spacing={0.5}>
                                  <Tooltip title="Edit holiday">
                                    <IconButton
                                      size="small"
                                      aria-label="Edit holiday"
                                      onClick={() => handleEdit(record)}
                                      sx={{ borderRadius: R, color: "#6366f1", "&:hover": { bgcolor: alpha("#6366f1", 0.12) } }}
                                    >
                                      <Edit sx={{ fontSize: 17 }} />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title={status === "Active" ? "Deactivate holiday" : "Activate holiday"}>
                                    <span>
                                      <IconButton
                                        size="small"
                                        aria-label={status === "Active" ? "Deactivate holiday" : "Activate holiday"}
                                        onClick={() => toggleHolidayStatus(record)}
                                        disabled={holidaySaving}
                                        sx={{
                                          borderRadius: R,
                                          color: status === "Active" ? COLORS.days : COLORS.ok,
                                          "&:hover": { bgcolor: alpha(status === "Active" ? COLORS.days : COLORS.ok, 0.14) },
                                        }}
                                      >
                                        <PowerSettingsNew sx={{ fontSize: 17 }} />
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                  <Tooltip title="Delete holiday">
                                    <span>
                                      <IconButton
                                        size="small"
                                        aria-label="Delete holiday"
                                        onClick={() => setDeleteTarget(record)}
                                        disabled={holidayDeletingId === record._id}
                                        sx={{ borderRadius: R, color: COLORS.danger, "&:hover": { bgcolor: alpha(COLORS.danger, 0.12) } }}
                                      >
                                        <Delete sx={{ fontSize: 17 }} />
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          );
                        }) : (
                          <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 4, borderBottom: 0 }}>
                              <EmptyState
                                title="No Data"
                                hint={query ? "No holiday matches your search." : `No ${statusView.toLowerCase()} holidays found.`}
                              />
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
                <Box sx={{ pt: 1.25, textAlign: "right" }}>
                  <Chip size="small" label={`${visibleRecords.length} holidays`} sx={tagSx(COLORS.muted)} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete holiday?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>Delete “{getData(deleteTarget).holidayName || "this holiday"}”?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={confirmDelete}
            disabled={Boolean(holidayDeletingId)}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(localError || holidayError || holidaySuccess)}
        autoHideDuration={4500}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={localError || holidayError ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {localError || holidayError || holidaySuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}