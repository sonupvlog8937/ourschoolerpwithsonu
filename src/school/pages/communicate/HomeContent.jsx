import React, { useEffect, useState } from "react";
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
  Drawer,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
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
  HomeOutlined,
  ImageOutlined,
  OpenInNew,
  PlayCircleOutline,
  ToggleOn,
  Visibility,
} from "@mui/icons-material";
import {
  clearHomeContentNotice,
  createHomeContent,
  deleteHomeContent,
  fetchHomeContent,
  fetchHomeContentOptions,
  updateHomeContent,
  updateHomeContentActive,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { CommunicateShell, EmptyState, PageHeader } from "./communicateTheme";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  title: "#6366f1",
  description: "#0d9488",
  type: "#ec4899",
  placement: "#0ea5e9",
  target: "#14b8a6",
  position: "#f59e0b",
  link: "#8b5cf6",
  from: "#0ea5e9",
  to: "#8b5cf6",
  ok: "#10b981",
  danger: "#ef4444",
  muted: "#64748b",
};
const EMPTY_FORM = {
  title: "",
  description: "",
  type: "",
  placement: "",
  target: "",
  position: "",
  linkUrl: "",
  startDate: "",
  endDate: "",
  active: true,
};
const EMPTY_FILTERS = { placement: "", target: "", type: "" };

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

const switchSx = (color) => ({
  "& .MuiSwitch-switchBase.Mui-checked": { color },
  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: color },
});

const menuProps = { PaperProps: { sx: { borderRadius: R } } };

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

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

const typeColor = (type) => (type === "Image" ? COLORS.type : COLORS.link);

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

const SectionTitle = ({ color, children }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, pb: 0.75, borderBottom: `1px dashed ${alpha(color, 0.45)}` }}>
    <Box sx={{ width: 3, height: 14, bgcolor: color, borderRadius: "1px" }} />
    <Typography sx={{ fontSize: 12, fontWeight: 700, color, letterSpacing: 0.2 }}>{children}</Typography>
  </Box>
);

export default function HomeContent() {
  useDocumentTitle("Home Content");
  const dispatch = useDispatch();
  const {
    homeContentOptions,
    homeContentOptionsLoading,
    homeContentRecords,
    homeContentLoading,
    homeContentSaving,
    homeContentUpdatingId,
    homeContentDeletingId,
    homeContentError,
    homeContentSuccess,
  } = useSelector((state) => state.communication);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchHomeContentOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchHomeContent(filters));
  }, [dispatch, filters]);

  const options = homeContentOptions || { contentTypes: [], placements: [], targets: [] };
  const hasFilters = Object.values(filters).some(Boolean);
  const activeCount = homeContentRecords.filter((record) => record.active !== false).length;
  const imageCount = homeContentRecords.filter((record) => record.type === "Image").length;
  const videoCount = homeContentRecords.filter((record) => record.type !== "Image").length;
  const dateOrderError = Boolean(form.startDate && form.endDate && form.endDate < form.startDate);

  const setFilter = (key) => (event) => {
    setFilters((current) => ({ ...current, [key]: event.target.value }));
  };

  const openAddDrawer = () => {
    setEditingContent(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    dispatch(clearHomeContentNotice());
    setDrawerOpen(true);
  };

  const openEditDrawer = (record) => {
    setEditingContent(record);
    setForm({
      title: record.title || "",
      description: record.description || "",
      type: record.type || "",
      placement: record.placement || "",
      target: record.target || "",
      position: record.position === "" || record.position === undefined ? "" : String(record.position),
      linkUrl: record.linkUrl || "",
      startDate: String(record.startDate || "").slice(0, 10),
      endDate: String(record.endDate || "").slice(0, 10),
      active: record.active !== false,
    });
    setFormError("");
    dispatch(clearHomeContentNotice());
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setFormError("");
  };

  const setField = (field) => (event) => {
    const value = field === "active" ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  };

  const submitContent = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.type || !form.placement || !form.target) {
      setFormError("Title, Content Type, Placement, and Target are required.");
      return;
    }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setFormError("End Date cannot be before Start Date.");
      return;
    }
    if (form.position !== "" && (!Number.isInteger(Number(form.position)) || Number(form.position) < 0)) {
      setFormError("Position must be a non-negative whole number.");
      return;
    }
    if (form.linkUrl.trim()) {
      try {
        const url = new URL(form.linkUrl.trim());
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid URL protocol.");
      } catch {
        setFormError("Enter a valid http or https Link URL.");
        return;
      }
    }

    const data = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      position: form.position === "" ? "" : Number(form.position),
      linkUrl: form.linkUrl.trim(),
    };
    try {
      if (editingContent) {
        await dispatch(updateHomeContent({ id: editingContent._id, data })).unwrap();
      } else {
        await dispatch(createHomeContent(data)).unwrap();
      }
      setDrawerOpen(false);
      dispatch(fetchHomeContent(filters));
    } catch {
      // The server validation message is displayed in the notification.
    }
  };

  const toggleActive = async (record) => {
    try {
      await dispatch(updateHomeContentActive({ id: record._id, active: !record.active })).unwrap();
    } catch {
      // The Redux error is displayed in the page notification.
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteHomeContent(deleteTarget._id)).unwrap();
      setDeleteTarget(null);
    } catch {
      // The Redux error is displayed in the page notification.
    }
  };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2.5 }, py: { xs: 1, md: 2 }, maxWidth: 1350, mx: "auto" }}>
        {/* Header + quick stats */}
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#8b5cf6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="HOME CONTENT"
              subtitle="Images and videos shown on the app home screen"
              accent={ACCENT}
              icon={HomeOutlined}
              actions={
                <Button variant="contained" size="small" startIcon={<Add sx={{ fontSize: 16 }} />} onClick={openAddDrawer} sx={gradientBtn("#f4511e", "#f59e0b")}>
                  Add Content
                </Button>
              }
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<HomeOutlined sx={{ fontSize: 20 }} />} label="Total content" value={homeContentRecords.length} color={COLORS.title} />
              <StatBox icon={<ToggleOn sx={{ fontSize: 20 }} />} label="Active" value={activeCount} color={COLORS.ok} />
              <StatBox icon={<ImageOutlined sx={{ fontSize: 20 }} />} label="Images" value={imageCount} color={COLORS.type} />
              <StatBox icon={<PlayCircleOutline sx={{ fontSize: 20 }} />} label="Videos / other" value={videoCount} color={COLORS.link} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx(COLORS.title)}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            {/* Filters (applied instantly) */}
            <Grid container spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
              <Grid item xs={12} sm={4} md={3.5}>
                <TextField fullWidth select size="small" label="Placement" value={filters.placement} onChange={setFilter("placement")} disabled={homeContentOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.placement)}>
                  <MenuItem value="" sx={{ fontSize: 12 }}>All Placements</MenuItem>
                  {options.placements.map((value) => <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>{value}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4} md={3.5}>
                <TextField fullWidth select size="small" label="Target" value={filters.target} onChange={setFilter("target")} disabled={homeContentOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.target)}>
                  <MenuItem value="" sx={{ fontSize: 12 }}>All Targets</MenuItem>
                  {options.targets.map((value) => <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>{value}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4} md={3.5}>
                <TextField fullWidth select size="small" label="Content Type" value={filters.type} onChange={setFilter("type")} disabled={homeContentOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.type)}>
                  <MenuItem value="" sx={{ fontSize: 12 }}>All Content Types</MenuItem>
                  {options.contentTypes.map((value) => <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>{value}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} md={1.5}>
                <Tooltip title="Reset filters">
                  <span>
                    <Button
                      fullWidth
                      size="small"
                      variant="outlined"
                      startIcon={<FilterAltOff sx={{ fontSize: 16 }} />}
                      onClick={() => setFilters(EMPTY_FILTERS)}
                      disabled={!hasFilters}
                      sx={{ ...btnBase, height: 34, color: COLORS.danger, borderColor: alpha(COLORS.danger, 0.4), "&:hover": { borderColor: COLORS.danger, bgcolor: alpha(COLORS.danger, 0.08) } }}
                    >
                      Reset
                    </Button>
                  </span>
                </Tooltip>
              </Grid>
            </Grid>

            {homeContentLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={44} sx={{ borderRadius: R }} />)}
              </Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha(COLORS.title, 0.3)}`, borderRadius: R, overflowX: "auto", bgcolor: "#fff" }}>
                <Table size="small" sx={{ minWidth: 900 }}>
                  <TableHead>
                    <TableRow sx={headSx("#6366f1", "#ec4899")}>
                      <TableCell>#</TableCell>
                      <TableCell>Title</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Placement</TableCell>
                      <TableCell>Target</TableCell>
                      <TableCell>Start</TableCell>
                      <TableCell>End</TableCell>
                      <TableCell>Active</TableCell>
                      <TableCell align="center">Preview</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {homeContentRecords.map((record, index) => {
                      const isActive = record.active !== false;
                      const period = periodStatus(record.startDate, record.endDate);
                      return (
                        <TableRow
                          key={record._id}
                          hover
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&:hover": { bgcolor: `${alpha(COLORS.title, 0.06)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155", verticalAlign: "middle" },
                          }}
                        >
                          <TableCell>{index + 1}</TableCell>
                          <TableCell sx={{ minWidth: 150, fontWeight: 700, color: "#4338ca !important" }}>{record.title}</TableCell>
                          <TableCell><Chip size="small" label={record.type || "-"} sx={tagSx(typeColor(record.type))} /></TableCell>
                          <TableCell><Chip size="small" label={record.placement || "-"} sx={tagSx(COLORS.placement)} /></TableCell>
                          <TableCell><Chip size="small" label={record.target || "-"} sx={tagSx(COLORS.target)} /></TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {record.startDate ? <Chip size="small" label={formatDate(record.startDate)} sx={tagSx(COLORS.from)} /> : "-"}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              {record.endDate ? <Chip size="small" label={formatDate(record.endDate)} sx={tagSx(COLORS.to)} /> : "-"}
                              {period && <Chip size="small" label={period.label} sx={tagSx(period.color)} />}
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  checked={isActive}
                                  onChange={() => toggleActive(record)}
                                  disabled={homeContentUpdatingId === record._id}
                                  inputProps={{ "aria-label": `Active status for ${record.title}` }}
                                  sx={switchSx(COLORS.ok)}
                                />
                              }
                              label={isActive ? "Active" : "Inactive"}
                              sx={{ m: 0, "& .MuiFormControlLabel-label": { fontSize: 11, fontWeight: 700, color: isActive ? COLORS.ok : COLORS.muted } }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            {record.linkUrl ? (
                              <Tooltip title="Preview content">
                                <IconButton size="small" aria-label={`Preview ${record.title}`} onClick={() => setPreviewTarget(record)} sx={{ borderRadius: R, color: COLORS.link, "&:hover": { bgcolor: alpha(COLORS.link, 0.12) } }}>
                                  <Visibility sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                            ) : "-"}
                          </TableCell>
                          <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                            <Tooltip title="Edit">
                              <span>
                                <IconButton size="small" aria-label="Edit content" onClick={() => openEditDrawer(record)} disabled={homeContentSaving} sx={{ borderRadius: R, color: COLORS.from, "&:hover": { bgcolor: alpha(COLORS.from, 0.12) } }}>
                                  <Edit sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <span>
                                <IconButton size="small" aria-label="Delete content" onClick={() => setDeleteTarget(record)} disabled={homeContentDeletingId === record._id} sx={{ borderRadius: R, color: COLORS.danger, "&:hover": { bgcolor: alpha(COLORS.danger, 0.12) } }}>
                                  <Delete sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {!homeContentRecords.length && (
                      <TableRow>
                        <TableCell colSpan={10} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={Add} title="No Data" hint="Add Home Content to get started." />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {!homeContentLoading && (
              <Box sx={{ pt: 1.25, textAlign: "right" }}>
                <Chip size="small" label={`${homeContentRecords.length} items`} sx={tagSx(COLORS.muted)} />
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
        PaperProps={{ sx: { width: { xs: "100%", sm: 560 }, maxWidth: "100%", borderRadius: 0 } }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 2.5, py: 1.5, color: "#fff", background: "linear-gradient(110deg,#6366f1,#ec4899)" }}
        >
          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{editingContent ? "Edit Home Content" : "Add Home Content"}</Typography>
          <IconButton size="small" aria-label="Close" onClick={closeDrawer} sx={{ color: "#fff", borderRadius: R, "&:hover": { bgcolor: "rgba(255,255,255,.18)" } }}>
            <Close sx={{ fontSize: 18 }} />
          </IconButton>
        </Stack>

        <Box component="form" onSubmit={submitContent} sx={{ p: 2.5, overflowY: "auto" }}>
          <Stack spacing={2.5}>
            <Box>
              <SectionTitle color={COLORS.title}>Basic details</SectionTitle>
              <Grid container spacing={2} sx={{ mt: 0 }}>
                <Grid item xs={12}>
                  <TextField fullWidth required size="small" label="Title" placeholder="Title" value={form.title} onChange={setField("title")} inputProps={{ maxLength: 150 }} sx={fieldSx(COLORS.title)} />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    label="Description"
                    placeholder="Description"
                    value={form.description}
                    onChange={setField("description")}
                    inputProps={{ maxLength: 5000 }}
                    helperText={`${form.description.length}/5000 characters`}
                    sx={fieldSx(COLORS.description)}
                  />
                </Grid>
              </Grid>
            </Box>

            <Box>
              <SectionTitle color={COLORS.placement}>Type, placement and target</SectionTitle>
              <Grid container spacing={2} sx={{ mt: 0 }}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth required select size="small" label="Content Type" value={form.type} onChange={setField("type")} disabled={homeContentOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.type)}>
                    {options.contentTypes.map((value) => <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>{value}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth required select size="small" label="Placement" value={form.placement} onChange={setField("placement")} disabled={homeContentOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.placement)}>
                    {options.placements.map((value) => <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>{value}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth required select size="small" label="Target" value={form.target} onChange={setField("target")} disabled={homeContentOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.target)}>
                    {options.targets.map((value) => <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>{value}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" type="number" label="Position" value={form.position} onChange={setField("position")} inputProps={{ min: 0, step: 1 }} sx={fieldSx(COLORS.position)} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth size="small" label="Link URL" placeholder="https://..." value={form.linkUrl} onChange={setField("linkUrl")} inputProps={{ maxLength: 2048 }} sx={fieldSx(COLORS.link)} />
                </Grid>
              </Grid>
            </Box>

            <Box>
              <SectionTitle color={COLORS.to}>Schedule</SectionTitle>
              <Grid container spacing={2} sx={{ mt: 0 }}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth size="small" type="date" label="Start Date" value={form.startDate} onChange={setField("startDate")} InputLabelProps={{ shrink: true }} sx={fieldSx(COLORS.from)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="End Date"
                    value={form.endDate}
                    onChange={setField("endDate")}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ min: form.startDate || undefined }}
                    error={dateOrderError}
                    helperText={dateOrderError ? "End Date cannot be before Start Date." : ""}
                    sx={fieldSx(COLORS.to)}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ px: 1.25, py: 0.5, borderRadius: R, border: `1px dashed ${alpha(COLORS.ok, 0.5)}`, bgcolor: alpha(COLORS.ok, 0.05) }}>
                    <FormControlLabel
                      control={<Switch size="small" checked={form.active} onChange={setField("active")} sx={switchSx(COLORS.ok)} />}
                      label="Active"
                      sx={{ "& .MuiFormControlLabel-label": { fontSize: 12, fontWeight: 600, color: "#334155" } }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Box>

            {formError && <Alert severity="error" variant="outlined" sx={{ borderRadius: R, fontSize: 12 }}>{formError}</Alert>}

            <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ pt: 1.5, borderTop: "1px solid #e8ebf1" }}>
              <Button size="small" onClick={closeDrawer} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Close</Button>
              <Button type="submit" size="small" variant="contained" disabled={homeContentSaving || dateOrderError} sx={gradientBtn("#6366f1", "#ec4899")}>
                {homeContentSaving ? "Submitting..." : editingContent ? "Update Content" : "Submit"}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Drawer>

      {/* Preview */}
      <Dialog
        open={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.link}` } }}
      >
        <DialogTitle sx={{ py: 1.25 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#4338ca" }}>{previewTarget?.title}</Typography>
            <IconButton size="small" aria-label="Close preview" onClick={() => setPreviewTarget(null)} sx={{ borderRadius: R }}><Close sx={{ fontSize: 18 }} /></IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent>
          {previewTarget?.type === "Image" ? (
            <Box component="img" src={previewTarget.linkUrl} alt={previewTarget.title} sx={{ display: "block", maxWidth: "100%", maxHeight: "70vh", mx: "auto", borderRadius: R }} />
          ) : (
            <Box component="video" src={previewTarget?.linkUrl} controls sx={{ display: "block", width: "100%", maxHeight: "70vh", bgcolor: "#111", borderRadius: R }} />
          )}
          {previewTarget?.description && <Typography sx={{ mt: 2, fontSize: 12.5, color: "#475569" }}>{previewTarget.description}</Typography>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" href={previewTarget?.linkUrl} target="_blank" rel="noreferrer" endIcon={<OpenInNew sx={{ fontSize: 15 }} />} sx={{ ...btnBase, color: COLORS.link }}>Open Link</Button>
          <Button size="small" onClick={() => setPreviewTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete home content?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569", overflowWrap: "anywhere" }}>Delete “{deleteTarget?.title}”?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={confirmDelete}
            disabled={homeContentDeletingId === deleteTarget?._id}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(homeContentError || homeContentSuccess)}
        autoHideDuration={4500}
        onClose={() => dispatch(clearHomeContentNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={homeContentError ? "error" : "success"} variant="filled" onClose={() => dispatch(clearHomeContentNotice())} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {homeContentError || homeContentSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}