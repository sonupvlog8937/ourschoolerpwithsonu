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
  IconButton,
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
  Tooltip,
  Typography,
} from "@mui/material";
import {
  BoltOutlined as BoltIcon,
  CheckCircleOutline as OkIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  DescriptionOutlined as DocIcon,
  ErrorOutline as IssueIcon,
  InboxOutlined as InboxIcon,
  ListAltOutlined as ListIcon,
  VisibilityOutlined as ViewIcon,
  WarningAmber as WarnIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTimetableNotice,
  createTimetable,
  deleteTimetable,
  fetchGenerateTimetableData,
  updateTimetable,
} from "../../../state/timetableSlice";

/* ---------- design tokens ---------- */
const RADIUS = "4px";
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
  pink: { main: "#db2777", dark: "#9d174d", soft: "#fdf2f8", border: "#fbcfe8", ring: "rgba(219,39,119,.16)" },
};
const P = TONES.orange;
const STRIP = "linear-gradient(90deg,#4f46e5,#0ea5e9,#10b981,#f59e0b,#ef4444)";
const SUBJECT_KEYS = ["indigo", "teal", "violet", "orange", "sky", "green", "amber", "rose", "pink"];

const RESOURCE = "generate";

const subjectTone = (name = "") => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return TONES[SUBJECT_KEYS[hash % SUBJECT_KEYS.length]];
};

const selectSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: "box-shadow .15s ease",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: P.main, borderWidth: "1px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${P.ring}` },
  },
};

const menuProps = { PaperProps: { sx: { borderRadius: RADIUS, mt: 0.5 } } };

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
  "&:hover": { backgroundColor: "#fffaf5" },
};

const btnBase = {
  textTransform: "none",
  fontSize: "12.5px",
  fontWeight: 500,
  borderRadius: RADIUS,
  boxShadow: "none",
  transition: "all .15s ease",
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

const formatDateTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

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

function Step({ number, title, text, tone }) {
  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="flex-start"
      sx={{ flex: 1, minWidth: 190, p: 1.1, borderRadius: RADIUS, backgroundColor: tone.soft, border: `1px solid ${tone.border}` }}
    >
      <Box
        sx={{
          width: 20,
          height: 20,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: "3px",
          backgroundColor: tone.main,
          color: "#fff",
          fontSize: "11px",
          fontWeight: 700,
        }}
      >
        {number}
      </Box>
      <Box>
        <Typography sx={{ fontSize: "12px", fontWeight: 700, color: tone.dark, lineHeight: 1.3 }}>{title}</Typography>
        <Typography sx={{ fontSize: "11.5px", color: "#475569", lineHeight: 1.4 }}>{text}</Typography>
      </Box>
    </Stack>
  );
}

export default function Generate() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.timetable || {});

  const configurations = recordsByResource.configurations || [];
  const generatedRecords = recordsByResource[RESOURCE] || [];

  const [configId, setConfigId] = useState("");
  const [previewRecord, setPreviewRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchGenerateTimetableData());
  }, [dispatch]);

  const isRecordActive = (record) =>
    typeof record.data?.isActive === "boolean"
      ? record.data.isActive
      : (record.status || "Active") === "Active";

  const stats = useMemo(() => {
    const total = generatedRecords.length;
    const active = generatedRecords.filter(isRecordActive).length;
    const withIssues = generatedRecords.filter((r) => Number(r.data?.unresolved || 0) > 0).length;
    return { total, active, withIssues };
  }, [generatedRecords]);

  const handleGenerate = async () => {
    if (!configId) return;
    await dispatch(
      createTimetable({
        resource: RESOURCE,
        data: { configId },
      })
    );
  };

  const handleToggleActive = async (record) => {
    const currentActive = isRecordActive(record);

    await dispatch(
      updateTimetable({
        resource: RESOURCE,
        id: record._id,
        data: {
          isActive: !currentActive,
        },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteTimetable({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const previewSchedule = previewRecord?.data?.schedule || [];

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f1f5f9", minHeight: "calc(100vh - 64px)" }}>
      {/* Top Card: Auto-Generate Timetable */}
      <Card elevation={0} sx={{ ...cardSx, mb: 2 }}>
        <Box sx={{ height: 3, background: STRIP }} />
        <CardContent sx={{ p: { xs: 1.5, md: 2.5 }, "&:last-child": { pb: { xs: 1.5, md: 2.5 } } }}>
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1.75 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: RADIUS, display: "grid", placeItems: "center", backgroundColor: P.soft, color: P.main, border: `1px solid ${P.border}` }}>
              <BoltIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}>
                Auto-Generate Timetable
              </Typography>
              <Typography sx={{ fontSize: "11.5px", color: "#64748b" }}>
                Pick a configuration and create class-wise schedules in one click
              </Typography>
            </Box>
          </Stack>

          {/* Quick steps */}
          <Stack direction={{ xs: "column", md: "row" }} spacing={1} sx={{ mb: 2 }}>
            <Step number="1" title="Subject Requirements" text="Set periods per week for every subject." tone={TONES.teal} />
            <Step number="2" title="Teacher Workload" text="Set daily and weekly limits for teachers." tone={TONES.violet} />
            <Step number="3" title="Generate" text="Choose a configuration and click Generate." tone={TONES.orange} />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} alignItems={{ xs: "stretch", md: "center" }} spacing={1.5}>
            <FormControl size="small" sx={{ minWidth: { xs: "100%", md: 400 }, ...selectSx }}>
              <Select
                displayEmpty
                value={configId}
                onChange={(e) => setConfigId(e.target.value)}
                MenuProps={menuProps}
                renderValue={(val) => {
                  if (!val) {
                    return <Typography sx={{ color: "#94a3b8", fontSize: "12.5px" }}>Select Timetable Configuration</Typography>;
                  }
                  return configurations.find((c) => c._id === val)?.data?.name || val;
                }}
              >
                {configurations.length === 0 ? (
                  <MenuItem disabled sx={{ justifyContent: "center", py: 2.5, opacity: "1 !important" }}>
                    <Stack alignItems="center" spacing={0.5}>
                      <InboxIcon sx={{ fontSize: 28, color: "#cbd5e1" }} />
                      <Typography sx={{ fontSize: "12px", color: "#94a3b8" }}>
                        No configuration found. Create one first.
                      </Typography>
                    </Stack>
                  </MenuItem>
                ) : (
                  configurations.map((cfg) => (
                    <MenuItem key={cfg._id} value={cfg._id} sx={{ fontSize: "12.5px", minHeight: 32 }}>
                      {cfg.data?.name || "Unnamed Configuration"}
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              size="small"
              startIcon={saving ? <CircularProgress size={14} sx={{ color: "inherit" }} /> : <DocIcon fontSize="small" />}
              onClick={handleGenerate}
              disabled={!configId || saving}
              sx={{
                ...btnBase,
                height: 36,
                px: 2.25,
                whiteSpace: "nowrap",
                backgroundColor: P.main,
                "&:hover": { backgroundColor: P.dark, boxShadow: "none" },
                "&.Mui-disabled": { backgroundColor: "#f1f5f9", color: "#cbd5e1", border: "1px solid #e2e8f0" },
              }}
            >
              {saving ? "Generating..." : "Generate Timetable"}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Bottom Card: Generated Timetables */}
      <Card elevation={0} sx={cardSx}>
        <Box sx={{ height: 3, background: STRIP }} />
        <CardContent sx={{ p: { xs: 1.5, md: 2.5 }, "&:last-child": { pb: { xs: 1.5, md: 2.5 } } }}>
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1.75 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: RADIUS, display: "grid", placeItems: "center", backgroundColor: TONES.indigo.soft, color: TONES.indigo.main, border: `1px solid ${TONES.indigo.border}` }}>
              <ListIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}>
                Generated Timetables
              </Typography>
              <Typography sx={{ fontSize: "11.5px", color: "#64748b" }}>
                Turn on Active for the one that should be used
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" flexWrap="wrap" gap={1.25} sx={{ mb: 2 }}>
            <StatTile label="Total" value={stats.total} tone={TONES.indigo} icon={<ListIcon sx={{ fontSize: 20 }} />} />
            <StatTile label="Active" value={stats.active} tone={TONES.green} icon={<OkIcon sx={{ fontSize: 20 }} />} />
            <StatTile label="With Unresolved Slots" value={stats.withIssues} tone={stats.withIssues ? TONES.rose : TONES.amber} icon={<IssueIcon sx={{ fontSize: 20 }} />} />
          </Stack>

          <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: RADIUS, maxHeight: "calc(100vh - 220px)", minHeight: 160 }}>
            <Table size="small" stickyHeader sx={{ minWidth: 820 }}>
              <TableHead>
                <TableRow sx={thSx}>
                  <TableCell sx={{ width: 56 }}>S.No</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Config</TableCell>
                  <TableCell>Method</TableCell>
                  <TableCell sx={{ width: 80 }}>Active</TableCell>
                  <TableCell sx={{ width: 110 }}>Unresolved</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell sx={{ width: 90 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 8, border: 0 }}>
                      <CircularProgress size={26} sx={{ color: P.main }} />
                    </TableCell>
                  </TableRow>
                ) : generatedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 7, border: 0 }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxIcon sx={{ fontSize: 40, color: "#cbd5e1" }} />
                        <Typography sx={{ color: "#475569", fontSize: "12.5px", fontWeight: 600 }}>
                          No timetable generated yet
                        </Typography>
                        <Typography sx={{ color: "#94a3b8", fontSize: "11.5px" }}>
                          Select a configuration above and click Generate Timetable.
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  generatedRecords.map((record, index) => {
                    const data = record.data || {};
                    const isActive = isRecordActive(record);
                    const unresolved = Number(data.unresolved || 0);

                    return (
                      <TableRow key={record._id || index} sx={tdSx}>
                        <TableCell sx={{ color: "#94a3b8 !important" }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{data.name || "-"}</TableCell>
                        <TableCell>
                          <Chip label={data.configName || "-"} size="small" sx={chipSx(TONES.violet)} />
                        </TableCell>
                        <TableCell>
                          <Chip label={data.method || "Auto"} size="small" sx={chipSx(TONES.sky)} />
                        </TableCell>
                        <TableCell>
                          <Switch
                            size="small"
                            checked={isActive}
                            onChange={() => handleToggleActive(record)}
                            sx={{
                              "& .MuiSwitch-switchBase.Mui-checked": { color: TONES.green.main },
                              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: TONES.green.main },
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip label={unresolved} size="small" sx={chipSx(unresolved > 0 ? TONES.rose : TONES.green)} />
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{formatDateTime(record.createdAt)}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.25}>
                            <Tooltip title="View Schedule" arrow>
                              <IconButton
                                size="small"
                                onClick={() => setPreviewRecord(record)}
                                sx={{ borderRadius: RADIUS, color: "#64748b", "&:hover": { color: TONES.indigo.main, backgroundColor: TONES.indigo.soft } }}
                              >
                                <ViewIcon sx={{ fontSize: 17 }} />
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

      {/* Preview Generated Schedule Dialog */}
      <Dialog
        open={Boolean(previewRecord)}
        onClose={() => setPreviewRecord(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS } }}
      >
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
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          {previewRecord?.data?.name || "Generated Schedule"}
          <IconButton size="small" onClick={() => setPreviewRecord(null)} sx={{ borderRadius: RADIUS }}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ px: 2.5, pt: "16px !important" }}>
          {previewSchedule.length === 0 ? (
            <Typography sx={{ py: 3, textAlign: "center", fontSize: "12.5px", color: "#64748b" }}>
              No class slots generated. Ensure classes, subject requirements, and teacher assignments exist.
            </Typography>
          ) : (
            <Stack spacing={2.25}>
              {previewSchedule.map((clsItem) => (
                <Box key={clsItem.classId || clsItem.className}>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                    <Box sx={{ width: 3, height: 14, borderRadius: "1px", backgroundColor: P.main }} />
                    <Typography sx={{ fontWeight: 700, fontSize: "13px", color: "#0f172a" }}>{clsItem.className}</Typography>
                    <Chip label={`${clsItem.slots?.length || 0} slots`} size="small" sx={chipSx(TONES.sky)} />
                  </Stack>
                  {clsItem.slots?.length ? (
                    <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: RADIUS, maxHeight: 280 }}>
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow sx={thSx}>
                            <TableCell>Day</TableCell>
                            <TableCell>Period</TableCell>
                            <TableCell>Subject</TableCell>
                            <TableCell>Teacher</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {clsItem.slots.map((slot, idx) => (
                            <TableRow key={idx} sx={tdSx}>
                              <TableCell>{slot.day}</TableCell>
                              <TableCell>
                                <Chip label={`P${slot.period}`} size="small" sx={chipSx(TONES.slate)} />
                              </TableCell>
                              <TableCell>
                                <Chip label={slot.subjectName || "-"} size="small" sx={chipSx(subjectTone(slot.subjectName))} />
                              </TableCell>
                              <TableCell>{slot.teacherName}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography sx={{ fontSize: "12px", color: "#64748b" }}>No slots assigned for this class.</Typography>
                  )}
                </Box>
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.25, borderTop: "1px solid #f1f5f9" }}>
          <Button variant="outlined" size="small" onClick={() => setPreviewRecord(null)} sx={outlineBtnSx}>
            Close
          </Button>
        </DialogActions>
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
              <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>Delete generated timetable</Typography>
              <Typography sx={{ fontSize: "12.5px", color: "#475569", mt: 0.5 }}>
                Are you sure you want to delete <strong>{deleteTarget?.data?.name || "this timetable"}</strong>? This cannot be undone.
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