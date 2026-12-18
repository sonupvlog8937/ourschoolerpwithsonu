import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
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
import {
  Add as AddIcon,
  CheckCircleOutline as ActiveIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  ListAltOutlined as ListIcon,
  PauseCircleOutline as PausedIcon,
  SearchOutlined as SearchIcon,
  TuneOutlined as TuneIcon,
  WarningAmber as WarnIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTimetableNotice,
  createTimetable,
  deleteTimetable,
  fetchTimetable,
  updateTimetable,
} from "../../../state/timetableSlice";

/* ---------- design tokens ---------- */
const RADIUS = "4px";
const PAGE_ACCENT = "indigo";
const TONES = {
  indigo: { main: "#4f46e5", dark: "#3730a3", soft: "#eef2ff", border: "#c7d2fe", ring: "rgba(79,70,229,.16)" },
  teal: { main: "#0d9488", dark: "#115e59", soft: "#f0fdfa", border: "#99f6e4", ring: "rgba(13,148,136,.16)" },
  violet: { main: "#7c3aed", dark: "#5b21b6", soft: "#f5f3ff", border: "#ddd6fe", ring: "rgba(124,58,237,.16)" },
  orange: { main: "#ea580c", dark: "#9a3412", soft: "#fff7ed", border: "#fed7aa", ring: "rgba(234,88,12,.16)" },
  sky: { main: "#0284c7", dark: "#075985", soft: "#f0f9ff", border: "#bae6fd", ring: "rgba(2,132,199,.16)" },
  green: { main: "#16a34a", dark: "#166534", soft: "#f0fdf4", border: "#bbf7d0", ring: "rgba(22,163,74,.16)" },
  amber: { main: "#d97706", dark: "#92400e", soft: "#fffbeb", border: "#fde68a", ring: "rgba(217,119,6,.16)" },
  rose: { main: "#e11d48", dark: "#9f1239", soft: "#fff1f2", border: "#fecdd3", ring: "rgba(225,29,72,.16)" },
  slate: { main: "#64748b", dark: "#334155", soft: "#f8fafc", border: "#e2e8f0", ring: "rgba(100,116,139,.16)" },
};
const P = TONES[PAGE_ACCENT];
const STRIP = "linear-gradient(90deg,#4f46e5,#0ea5e9,#10b981,#f59e0b,#ef4444)";

const RESOURCE = "configurations";
const CONFIG_TYPES = ["Default", "Summer", "Winter", "Custom"];
const TYPE_TONE = { Default: "indigo", Summer: "amber", Winter: "sky", Custom: "violet" };
const ALL_WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DEFAULT_WORKING_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON_FRI = ALL_WEEKDAYS.slice(0, 5);

const initialForm = {
  name: "",
  type: "Default",
  effectiveFrom: "",
  effectiveTo: "",
  workingDays: DEFAULT_WORKING_DAYS,
  defaultMaxPeriodsPerDay: 6,
  defaultMaxPeriodsPerWeek: 30,
  isActive: true,
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: "box-shadow .15s ease",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: P.main, borderWidth: "1px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${P.ring}` },
  },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

const menuProps = { PaperProps: { sx: { borderRadius: RADIUS, mt: 0.5 } } };
const menuItemSx = { fontSize: "12.5px", minHeight: 32 };

const thSx = {
  "& th": {
    fontWeight: 600,
    fontSize: "11.5px",
    color: P.dark,
    backgroundColor: P.soft,
    py: 1,
    borderBottom: `1px solid ${P.border}`,
    whiteSpace: "nowrap",
  },
};

const tdSx = {
  "& td": { fontSize: "12.5px", color: "#1e293b", py: 0.9, borderBottom: "1px solid #f1f5f9" },
  transition: "background-color .15s ease",
  "&:hover": { backgroundColor: "#f8faff" },
};

const btnBase = {
  textTransform: "none",
  fontSize: "12.5px",
  fontWeight: 500,
  borderRadius: RADIUS,
  boxShadow: "none",
  transition: "all .15s ease",
};

const primaryBtnSx = {
  ...btnBase,
  backgroundColor: P.main,
  "&:hover": { backgroundColor: P.dark, boxShadow: "none" },
};

const outlineBtnSx = {
  ...btnBase,
  borderColor: "#cbd5e1",
  color: "#334155",
  "&:hover": { borderColor: "#94a3b8", backgroundColor: "#f8fafc" },
};

const chipSx = (tone) => ({
  fontSize: "11px",
  fontWeight: 600,
  height: 20,
  borderRadius: "3px",
  backgroundColor: tone.soft,
  color: tone.dark,
  border: `1px solid ${tone.border}`,
  "& .MuiChip-label": { px: 0.9 },
});

const cardSx = {
  borderRadius: RADIUS,
  border: "1px solid #e2e8f0",
  boxShadow: "0 1px 2px rgba(15,23,42,.04)",
  backgroundColor: "#fff",
  overflow: "hidden",
};

/* ---------- small helpers ---------- */
const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const toDateInputValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const isRecordActive = (record) =>
  typeof record.data?.isActive === "boolean"
    ? record.data.isActive
    : (record.status || "Active") === "Active";

function StatTile({ label, value, tone, icon }) {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 140,
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        px: 1.5,
        py: 1,
        border: `1px solid ${tone.border}`,
        borderLeft: `3px solid ${tone.main}`,
        borderRadius: RADIUS,
        backgroundColor: tone.soft,
      }}
    >
      <Box sx={{ color: tone.main, display: "flex" }}>{icon}</Box>
      <Box>
        <Typography sx={{ fontSize: "11px", color: "#64748b", lineHeight: 1.2 }}>{label}</Typography>
        <Typography sx={{ fontSize: "16px", fontWeight: 700, color: tone.dark, lineHeight: 1.3 }}>{value}</Typography>
      </Box>
    </Box>
  );
}

function FieldLabel({ children, required }) {
  return (
    <Typography
      component="label"
      sx={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#334155", mb: 0.5 }}
    >
      {required && (
        <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>
          *
        </Box>
      )}
      {children}
    </Typography>
  );
}

function SectionTitle({ color, children }) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.9} sx={{ mb: 1.25 }}>
      <Box sx={{ width: 3, height: 13, borderRadius: "1px", backgroundColor: color }} />
      <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#0f172a" }}>{children}</Typography>
    </Stack>
  );
}

export default function Configurations() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.timetable || {});

  const records = useMemo(() => recordsByResource[RESOURCE] || [], [recordsByResource]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    dispatch(fetchTimetable(RESOURCE));
  }, [dispatch]);

  const activeCount = useMemo(() => records.filter(isRecordActive).length, [records]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => {
      const d = r.data || {};
      return `${d.name || ""} ${d.type || ""}`.toLowerCase().includes(q);
    });
  }, [records, query]);

  const openAddModal = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const data = record.data || {};
    setEditingRecord(record);
    setForm({
      name: data.name || "",
      type: CONFIG_TYPES.includes(data.type) ? data.type : "Default",
      effectiveFrom: toDateInputValue(data.effectiveFrom),
      effectiveTo: toDateInputValue(data.effectiveTo),
      workingDays: Array.isArray(data.workingDays) ? data.workingDays : DEFAULT_WORKING_DAYS,
      defaultMaxPeriodsPerDay: data.defaultMaxPeriodsPerDay ?? 6,
      defaultMaxPeriodsPerWeek: data.defaultMaxPeriodsPerWeek ?? 30,
      isActive: typeof data.isActive === "boolean" ? data.isActive : (record.status || "Active") === "Active",
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingRecord(null);
    setForm(initialForm);
    setErrors({});
  };

  const toggleWorkingDay = (day) => {
    setForm((prev) => {
      const has = prev.workingDays.includes(day);
      const next = has ? prev.workingDays.filter((d) => d !== day) : [...prev.workingDays, day];
      return { ...prev, workingDays: ALL_WEEKDAYS.filter((d) => next.includes(d)) };
    });
  };

  const setDaysPreset = (days) => setForm((prev) => ({ ...prev, workingDays: days }));

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = "Configuration name is required";
    }
    if (form.effectiveFrom && form.effectiveTo && new Date(form.effectiveTo) < new Date(form.effectiveFrom)) {
      nextErrors.effectiveTo = "Effective To cannot be before Effective From";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      type: form.type,
      effectiveFrom: form.effectiveFrom || "",
      effectiveTo: form.effectiveTo || "",
      workingDays: form.workingDays,
      defaultMaxPeriodsPerDay: Number(form.defaultMaxPeriodsPerDay) || 6,
      defaultMaxPeriodsPerWeek: Number(form.defaultMaxPeriodsPerWeek) || 30,
      isActive: form.isActive,
      status: form.isActive ? "Active" : "Inactive",
    };

    let result;
    if (editingRecord?._id) {
      result = await dispatch(updateTimetable({ resource: RESOURCE, id: editingRecord._id, data: payload }));
    } else {
      result = await dispatch(createTimetable({ resource: RESOURCE, data: payload }));
    }

    if (!result.error) {
      closeModal();
    }
  };

  const handleToggleActive = async (record) => {
    const nextActive = !isRecordActive(record);

    await dispatch(
      updateTimetable({
        resource: RESOURCE,
        id: record._id,
        data: {
          ...(record.data || {}),
          isActive: nextActive,
          status: nextActive ? "Active" : "Inactive",
        },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteTimetable({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f1f5f9", minHeight: "calc(100vh - 64px)" }}>
      <Card elevation={0} sx={cardSx}>
        <Box sx={{ height: 3, background: STRIP }} />
        <CardContent sx={{ p: { xs: 1.5, md: 2.5 }, "&:last-child": { pb: { xs: 1.5, md: 2.5 } } }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: RADIUS,
                  display: "grid",
                  placeItems: "center",
                  backgroundColor: P.soft,
                  color: P.main,
                  border: `1px solid ${P.border}`,
                }}
              >
                <TuneIcon sx={{ fontSize: 18 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}>
                  Timetable Configurations
                </Typography>
                <Typography sx={{ fontSize: "11.5px", color: "#64748b" }}>
                  Working days, period limits and validity of each timetable setup
                </Typography>
              </Box>
            </Stack>

            <Button variant="contained" size="small" startIcon={<AddIcon fontSize="small" />} onClick={openAddModal} sx={{ ...primaryBtnSx, px: 1.75, py: 0.7 }}>
              Add Configuration
            </Button>
          </Stack>

          {/* Stats */}
          <Stack direction="row" flexWrap="wrap" gap={1.25} sx={{ mb: 2 }}>
            <StatTile label="Total" value={records.length} tone={TONES.indigo} icon={<ListIcon sx={{ fontSize: 20 }} />} />
            <StatTile label="Active" value={activeCount} tone={TONES.green} icon={<ActiveIcon sx={{ fontSize: 20 }} />} />
            <StatTile label="Inactive" value={records.length - activeCount} tone={TONES.amber} icon={<PausedIcon sx={{ fontSize: 20 }} />} />
          </Stack>

          {/* Search */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }} spacing={1}>
            <TextField
              size="small"
              placeholder="Search by name or type"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ ...fieldSx, width: { xs: "100%", sm: 280 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                  </InputAdornment>
                ),
              }}
            />
            <Typography sx={{ fontSize: "11.5px", color: "#64748b", whiteSpace: "nowrap" }}>
              {`Showing ${filteredRecords.length} of ${records.length}`}
            </Typography>
          </Stack>

          {/* Table */}
          <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: RADIUS, maxHeight: "calc(100vh - 390px)", minHeight: 180 }}>
            <Table size="small" stickyHeader sx={{ minWidth: 980 }}>
              <TableHead>
                <TableRow sx={thSx}>
                  <TableCell sx={{ width: 56 }}>S.No</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Working Days</TableCell>
                  <TableCell>Classes</TableCell>
                  <TableCell>Periods</TableCell>
                  <TableCell>Effective From</TableCell>
                  <TableCell>Effective To</TableCell>
                  <TableCell sx={{ width: 80 }}>Active</TableCell>
                  <TableCell sx={{ width: 90 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 8, border: 0 }}>
                      <CircularProgress size={26} sx={{ color: P.main }} />
                    </TableCell>
                  </TableRow>
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 7, border: 0 }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxIcon sx={{ fontSize: 40, color: "#cbd5e1" }} />
                        <Typography sx={{ color: "#475569", fontSize: "12.5px", fontWeight: 600 }}>
                          {records.length ? "No configuration matches your search" : "No configurations yet"}
                        </Typography>
                        {!records.length && (
                          <Typography sx={{ color: "#94a3b8", fontSize: "11.5px" }}>
                            Click "Add Configuration" to create your first one.
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record, index) => {
                    const data = record.data || {};
                    const isActive = isRecordActive(record);
                    const classesCount = Array.isArray(data.classes) && data.classes.length > 0 ? data.classes.length : "All";
                    const maxPerDay = data.defaultMaxPeriodsPerDay ?? 6;
                    const maxPerWeek = data.defaultMaxPeriodsPerWeek ?? 30;
                    const typeTone = TONES[TYPE_TONE[data.type] || "indigo"];
                    const days = Array.isArray(data.workingDays) ? data.workingDays : null;

                    return (
                      <TableRow key={record._id || index} sx={{ ...tdSx, "& td": { ...tdSx["& td"], opacity: isActive ? 1 : 0.65 } }}>
                        <TableCell sx={{ color: "#94a3b8 !important" }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{data.name || "-"}</TableCell>
                        <TableCell>
                          <Chip label={data.type || "Default"} size="small" sx={chipSx(typeTone)} />
                        </TableCell>
                        <TableCell>
                          {days ? (
                            <Stack direction="row" spacing={0.4}>
                              {ALL_WEEKDAYS.map((d) => {
                                const on = days.includes(d);
                                return (
                                  <Tooltip key={d} title={d} arrow>
                                    <Box
                                      sx={{
                                        width: 20,
                                        height: 20,
                                        display: "grid",
                                        placeItems: "center",
                                        fontSize: "10.5px",
                                        fontWeight: 600,
                                        borderRadius: "3px",
                                        backgroundColor: on ? TONES.indigo.soft : "#f1f5f9",
                                        color: on ? TONES.indigo.dark : "#cbd5e1",
                                        border: `1px solid ${on ? TONES.indigo.border : "#e2e8f0"}`,
                                      }}
                                    >
                                      {d[0]}
                                    </Box>
                                  </Tooltip>
                                );
                              })}
                            </Stack>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip label={classesCount} size="small" sx={chipSx(TONES.sky)} />
                        </TableCell>
                        <TableCell>
                          <Chip label={`${maxPerDay}/day`} size="small" sx={{ ...chipSx(TONES.teal), mr: 0.5 }} />
                          <Chip label={`${maxPerWeek}/wk`} size="small" sx={chipSx(TONES.violet)} />
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{formatDate(data.effectiveFrom)}</TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{formatDate(data.effectiveTo)}</TableCell>
                        <TableCell>
                          <Tooltip title={isActive ? "Click to deactivate" : "Click to activate"} arrow>
                            <Switch
                              size="small"
                              checked={isActive}
                              onChange={() => handleToggleActive(record)}
                              sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": { color: TONES.green.main },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: TONES.green.main },
                              }}
                            />
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.25}>
                            <Tooltip title="Edit" arrow>
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(record)}
                                sx={{ borderRadius: RADIUS, color: "#64748b", "&:hover": { color: TONES.indigo.main, backgroundColor: TONES.indigo.soft } }}
                              >
                                <EditIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                size="small"
                                onClick={() => setDeleteTarget(record)}
                                sx={{ borderRadius: RADIUS, color: "#64748b", "&:hover": { color: TONES.rose.main, backgroundColor: TONES.rose.soft } }}
                              >
                                <DeleteIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add / Edit Configuration Modal */}
      <Dialog
        open={modalOpen}
        onClose={closeModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: RADIUS, boxShadow: "0 12px 32px rgba(15,23,42,.18)" } }}
      >
        <form onSubmit={handleSubmit}>
          <Box sx={{ height: 3, background: STRIP }} />
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              px: 2.5,
              fontSize: "14.5px",
              fontWeight: 700,
              color: "#0f172a",
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            {editingRecord ? "Edit Configuration" : "Add Configuration"}
            <IconButton size="small" onClick={closeModal} sx={{ color: "#64748b", borderRadius: RADIUS }}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: "18px !important", pb: 1 }}>
            <Stack spacing={2.5}>
              {/* Basic */}
              <Box>
                <SectionTitle color={TONES.indigo.main}>Basic details</SectionTitle>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={7}>
                    <FieldLabel required>Name</FieldLabel>
                    <TextField
                      fullWidth
                      size="small"
                      autoFocus
                      placeholder="e.g. Summer - Primary, Winter - Senior"
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                      }}
                      error={Boolean(errors.name)}
                      helperText={errors.name}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid item xs={12} sm={5}>
                    <FieldLabel>Type</FieldLabel>
                    <FormControl fullWidth size="small" sx={fieldSx}>
                      <Select value={form.type} onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))} MenuProps={menuProps}>
                        {CONFIG_TYPES.map((type) => (
                          <MenuItem key={type} value={type} sx={menuItemSx}>
                            {type}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Box>

              {/* Validity */}
              <Box>
                <SectionTitle color={TONES.teal.main}>Validity</SectionTitle>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <FieldLabel>Effective From</FieldLabel>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={form.effectiveFrom}
                      onChange={(e) => setForm((prev) => ({ ...prev, effectiveFrom: e.target.value }))}
                      InputLabelProps={{ shrink: true }}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FieldLabel>Effective To</FieldLabel>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={form.effectiveTo}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, effectiveTo: e.target.value }));
                        if (errors.effectiveTo) setErrors((prev) => ({ ...prev, effectiveTo: "" }));
                      }}
                      error={Boolean(errors.effectiveTo)}
                      helperText={errors.effectiveTo}
                      InputLabelProps={{ shrink: true }}
                      sx={fieldSx}
                    />
                  </Grid>
                </Grid>
              </Box>

              {/* Working Days */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <SectionTitle color={TONES.amber.main}>Working days</SectionTitle>
                  <Stack direction="row" spacing={0.5} sx={{ mb: 1.25 }}>
                    <Button size="small" onClick={() => setDaysPreset(MON_FRI)} sx={{ ...btnBase, fontSize: "11.5px", minWidth: 0, py: 0, px: 0.9, color: TONES.amber.dark }}>
                      Mon–Fri
                    </Button>
                    <Button size="small" onClick={() => setDaysPreset(DEFAULT_WORKING_DAYS)} sx={{ ...btnBase, fontSize: "11.5px", minWidth: 0, py: 0, px: 0.9, color: TONES.amber.dark }}>
                      Mon–Sat
                    </Button>
                  </Stack>
                </Stack>
                <Stack direction="row" flexWrap="wrap" gap={0.75}>
                  {ALL_WEEKDAYS.map((day) => {
                    const on = form.workingDays.includes(day);
                    return (
                      <Chip
                        key={day}
                        label={day}
                        size="small"
                        clickable
                        onClick={() => toggleWorkingDay(day)}
                        sx={{
                          borderRadius: RADIUS,
                          height: 26,
                          fontSize: "12px",
                          fontWeight: 500,
                          transition: "all .15s ease",
                          backgroundColor: on ? TONES.indigo.main : "#fff",
                          color: on ? "#fff" : "#475569",
                          border: `1px solid ${on ? TONES.indigo.main : "#cbd5e1"}`,
                          "&:hover": { backgroundColor: on ? TONES.indigo.dark : TONES.indigo.soft },
                        }}
                      />
                    );
                  })}
                </Stack>
                <Typography sx={{ fontSize: "11px", color: "#94a3b8", mt: 0.75 }}>
                  Click a day to turn it on or off.
                </Typography>
              </Box>

              {/* Limits */}
              <Box>
                <SectionTitle color={TONES.violet.main}>Default limits</SectionTitle>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <FieldLabel>Max Periods / Day</FieldLabel>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      inputProps={{ min: 1, max: 20 }}
                      value={form.defaultMaxPeriodsPerDay}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setForm((prev) => ({ ...prev, defaultMaxPeriodsPerDay: e.target.value }))}
                      sx={fieldSx}
                    />
                    <Typography sx={{ fontSize: "11px", color: "#64748b", mt: 0.5, lineHeight: 1.4 }}>
                      Used when a teacher has no explicit workload row.
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FieldLabel>Max Periods / Week</FieldLabel>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      inputProps={{ min: 1, max: 100 }}
                      value={form.defaultMaxPeriodsPerWeek}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setForm((prev) => ({ ...prev, defaultMaxPeriodsPerWeek: e.target.value }))}
                      sx={fieldSx}
                    />
                    <Typography sx={{ fontSize: "11px", color: "#64748b", mt: 0.5, lineHeight: 1.4 }}>
                      Used when a teacher has no explicit workload row.
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, borderTop: "1px solid #f1f5f9", mt: 1 }}>
            <Button variant="outlined" size="small" onClick={closeModal} disabled={saving} sx={{ ...outlineBtnSx, px: 2 }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" size="small" disabled={saving} sx={{ ...primaryBtnSx, px: 2.5 }}>
              {saving ? (editingRecord ? "Updating..." : "Creating...") : editingRecord ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS } }}
      >
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box sx={{ width: 32, height: 32, borderRadius: RADIUS, display: "grid", placeItems: "center", backgroundColor: TONES.rose.soft, color: TONES.rose.main, flexShrink: 0 }}>
              <WarnIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>Delete configuration</Typography>
              <Typography sx={{ fontSize: "12.5px", color: "#475569", mt: 0.5 }}>
                Are you sure you want to delete <strong>{deleteTarget?.data?.name || "this configuration"}</strong>? This cannot be undone.
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button variant="outlined" size="small" onClick={() => setDeleteTarget(null)} sx={outlineBtnSx}>
            Cancel
          </Button>
          <Button variant="contained" size="small" onClick={handleConfirmDelete} sx={{ ...btnBase, backgroundColor: TONES.rose.main, "&:hover": { backgroundColor: TONES.rose.dark } }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={() => dispatch(clearTimetableNotice())} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="error" onClose={() => dispatch(clearTimetableNotice())} variant="filled" sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => dispatch(clearTimetableNotice())} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="success" onClose={() => dispatch(clearTimetableNotice())} variant="filled" sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}