import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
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
  Typography,
} from "@mui/material";
import {
  AutoStoriesOutlined as BookIcon,
  EventRepeatOutlined as WeekIcon,
  InboxOutlined as InboxIcon,
  SaveOutlined as SaveIcon,
  TableChartOutlined as TableIcon,
  TouchAppOutlined as TouchIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTimetableNotice,
  createTimetable,
  fetchSubjectRequirementOptions,
  fetchTimetable,
} from "../../../state/timetableSlice";

/* ---------- design tokens ---------- */
const RADIUS = "4px";
const TONES = {
  indigo: { main: "#4f46e5", dark: "#3730a3", soft: "#eef2ff", border: "#c7d2fe", ring: "rgba(79,70,229,.16)" },
  teal: { main: "#0d9488", dark: "#115e59", soft: "#f0fdfa", border: "#99f6e4", ring: "rgba(13,148,136,.16)" },
  violet: { main: "#7c3aed", dark: "#5b21b6", soft: "#f5f3ff", border: "#ddd6fe", ring: "rgba(124,58,237,.16)" },
  sky: { main: "#0284c7", dark: "#075985", soft: "#f0f9ff", border: "#bae6fd", ring: "rgba(2,132,199,.16)" },
  green: { main: "#16a34a", dark: "#166534", soft: "#f0fdf4", border: "#bbf7d0", ring: "rgba(22,163,74,.16)" },
  amber: { main: "#d97706", dark: "#92400e", soft: "#fffbeb", border: "#fde68a", ring: "rgba(217,119,6,.16)" },
  rose: { main: "#e11d48", dark: "#9f1239", soft: "#fff1f2", border: "#fecdd3", ring: "rgba(225,29,72,.16)" },
  slate: { main: "#64748b", dark: "#334155", soft: "#f8fafc", border: "#e2e8f0", ring: "rgba(100,116,139,.16)" },
};
const P = TONES.teal;
const STRIP = "linear-gradient(90deg,#4f46e5,#0ea5e9,#10b981,#f59e0b,#ef4444)";

const RESOURCE = "subject-requirements";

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
  "& td": { fontSize: "12.5px", color: "#1e293b", py: 0.8, borderBottom: "1px solid #f1f5f9" },
  transition: "background-color .15s ease",
  "&:hover": { backgroundColor: "#f6fffd" },
};

const btnBase = {
  textTransform: "none",
  fontSize: "12.5px",
  fontWeight: 500,
  borderRadius: RADIUS,
  boxShadow: "none",
  transition: "all .15s ease",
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

const numberSx = {
  width: 84,
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    height: 30,
    backgroundColor: "#fff",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: P.main, borderWidth: "1px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${P.ring}` },
  },
};

const cardSx = {
  borderRadius: RADIUS,
  border: "1px solid #e2e8f0",
  boxShadow: "0 1px 2px rgba(15,23,42,.04)",
  backgroundColor: "#fff",
  overflow: "hidden",
};

const EmptyMenuState = () => (
  <MenuItem disabled sx={{ justifyContent: "center", py: 2.5, opacity: "1 !important" }}>
    <Stack alignItems="center" spacing={0.5}>
      <InboxIcon sx={{ fontSize: 28, color: "#cbd5e1" }} />
      <Typography sx={{ fontSize: "12px", color: "#94a3b8" }}>No data available</Typography>
    </Stack>
  </MenuItem>
);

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

function FieldLabel({ children, color }) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.6} sx={{ mb: 0.5 }}>
      <Box sx={{ width: 6, height: 6, borderRadius: "1px", backgroundColor: color }} />
      <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>{children}</Typography>
    </Stack>
  );
}

export default function SubjectRequirements() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { classes: [], sections: [], subjects: [] },
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.timetable || {});

  const configurations = recordsByResource.configurations || [];
  const classes = options.classes || [];
  const sections = options.sections || [];
  const subjects = options.subjects || [];

  const [configId, setConfigId] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    dispatch(fetchSubjectRequirementOptions());
  }, [dispatch]);

  const canLoad = Boolean(configId && classId);

  const handleLoadSubjects = async () => {
    if (!canLoad) return;

    const action = await dispatch(
      fetchTimetable({
        resource: RESOURCE,
        params: { configId, classId, sectionId: sectionId || "" },
      })
    );

    const savedRecords = action.payload?.records || [];
    const exactMatch =
      savedRecords.find((r) => (r.data?.sectionId || "") === (sectionId || "")) ||
      savedRecords[0];
    const savedItems = exactMatch?.data?.items || [];

    const selectedClass = classes.find((c) => c._id === classId);
    const assignedSubjectIds = new Set(
      (selectedClass?.asignSubTeach || [])
        .map((entry) => (typeof entry.subject === "object" ? entry.subject?._id : entry.subject))
        .filter(Boolean)
    );

    const relevantSubjects =
      assignedSubjectIds.size > 0
        ? subjects.filter((s) => assignedSubjectIds.has(s._id))
        : subjects;

    const nextRows = relevantSubjects.map((sub) => {
      const existing = savedItems.find((item) => item.subjectId === sub._id);
      return {
        subjectId: sub._id,
        subjectName: sub.subject_name,
        subjectType: sub.subject_type || "theory",
        periodsPerWeek: existing ? existing.periodsPerWeek : 5,
        maxPerDay: existing ? existing.maxPerDay : 1,
        allowConsecutive: existing ? Boolean(existing.allowConsecutive) : false,
      };
    });

    setRows(nextRows);
    setHasLoaded(true);
  };

  const updateRow = (subjectId, field, value) => {
    setRows((prev) =>
      prev.map((row) => (row.subjectId === subjectId ? { ...row, [field]: value } : row))
    );
  };

  const handleSave = async () => {
    if (!canLoad) return;

    const selectedConfig = configurations.find((c) => c._id === configId);
    const selectedClass = classes.find((c) => c._id === classId);
    const selectedSection = sections.find((s) => s._id === sectionId);

    await dispatch(
      createTimetable({
        resource: RESOURCE,
        data: {
          configId,
          configName: selectedConfig?.data?.name || "",
          classId,
          className: selectedClass?.class_text || "",
          sectionId: sectionId || "",
          sectionName: selectedSection?.name || "",
          items: rows,
          status: "Active",
        },
      })
    );
  };

  const totalWeeklyPeriods = rows.reduce((sum, r) => sum + (Number(r.periodsPerWeek) || 0), 0);

  const renderPlaceholder = (text) => (val) =>
    val ? null : <Typography sx={{ color: "#94a3b8", fontSize: "12.5px" }}>{text}</Typography>;

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f1f5f9", minHeight: "calc(100vh - 64px)" }}>
      <Card elevation={0} sx={cardSx}>
        <Box sx={{ height: 3, background: STRIP }} />
        <CardContent sx={{ p: { xs: 1.5, md: 2.5 }, "&:last-child": { pb: { xs: 1.5, md: 2.5 } } }}>
          {/* Title */}
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: RADIUS, display: "grid", placeItems: "center", backgroundColor: P.soft, color: P.main, border: `1px solid ${P.border}` }}>
              <BookIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}>
                Subject Period Requirements
              </Typography>
              <Typography sx={{ fontSize: "11.5px", color: "#64748b" }}>
                Choose config and class, load subjects, then set periods for each one
              </Typography>
            </Box>
          </Stack>

          {/* Selection Row */}
          <Box sx={{ p: 1.5, borderRadius: RADIUS, backgroundColor: "#f8fafc", border: "1px solid #e2e8f0" }}>
            <Grid container spacing={1.5} alignItems="flex-end">
              <Grid item xs={12} sm={6} md={3}>
                <FieldLabel color={TONES.indigo.main}>Timetable Config</FieldLabel>
                <FormControl fullWidth size="small" sx={selectSx}>
                  <Select
                    displayEmpty
                    value={configId}
                    MenuProps={menuProps}
                    onChange={(e) => {
                      setConfigId(e.target.value);
                      setHasLoaded(false);
                    }}
                    renderValue={(val) =>
                      val ? configurations.find((c) => c._id === val)?.data?.name || val : renderPlaceholder("Select config")(val)
                    }
                  >
                    {configurations.length === 0 ? (
                      <EmptyMenuState />
                    ) : (
                      configurations.map((cfg) => (
                        <MenuItem key={cfg._id} value={cfg._id} sx={{ fontSize: "12.5px", minHeight: 32 }}>
                          {cfg.data?.name || "Unnamed Config"}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <FieldLabel color={TONES.teal.main}>Class</FieldLabel>
                <FormControl fullWidth size="small" sx={selectSx}>
                  <Select
                    displayEmpty
                    value={classId}
                    MenuProps={menuProps}
                    onChange={(e) => {
                      setClassId(e.target.value);
                      setHasLoaded(false);
                    }}
                    renderValue={(val) =>
                      val ? classes.find((c) => c._id === val)?.class_text || val : renderPlaceholder("Select class")(val)
                    }
                  >
                    {classes.length === 0 ? (
                      <EmptyMenuState />
                    ) : (
                      classes.map((cls) => (
                        <MenuItem key={cls._id} value={cls._id} sx={{ fontSize: "12.5px", minHeight: 32 }}>
                          {cls.class_text}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <FieldLabel color={TONES.violet.main}>Section (optional)</FieldLabel>
                <FormControl fullWidth size="small" sx={selectSx}>
                  <Select
                    displayEmpty
                    value={sectionId}
                    MenuProps={menuProps}
                    onChange={(e) => {
                      setSectionId(e.target.value);
                      setHasLoaded(false);
                    }}
                    renderValue={(val) =>
                      val ? sections.find((s) => s._id === val)?.name || val : renderPlaceholder("Select section")(val)
                    }
                  >
                    {sections.length === 0 ? (
                      <EmptyMenuState />
                    ) : (
                      sections.map((sec) => (
                        <MenuItem key={sec._id} value={sec._id} sx={{ fontSize: "12.5px", minHeight: 32 }}>
                          {sec.name}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md="auto">
                <Button
                  variant="contained"
                  size="small"
                  startIcon={loading ? <CircularProgress size={14} sx={{ color: "inherit" }} /> : <TableIcon fontSize="small" />}
                  onClick={handleLoadSubjects}
                  disabled={!canLoad || loading}
                  sx={{
                    ...btnBase,
                    height: 36,
                    px: 2.25,
                    backgroundColor: P.main,
                    "&:hover": { backgroundColor: P.dark, boxShadow: "none" },
                    "&.Mui-disabled": { backgroundColor: "#f1f5f9", color: "#cbd5e1", border: "1px solid #e2e8f0" },
                  }}
                >
                  {loading ? "Loading..." : "Load Subjects"}
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* Before loading */}
          {!hasLoaded && (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <Stack alignItems="center" spacing={0.75}>
                <TouchIcon sx={{ fontSize: 38, color: "#cbd5e1" }} />
                <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: "#475569" }}>
                  {canLoad ? "Click Load Subjects to continue" : "Select a config and a class to begin"}
                </Typography>
                <Typography sx={{ fontSize: "11.5px", color: "#94a3b8" }}>
                  Previously saved values will be filled in automatically.
                </Typography>
              </Stack>
            </Box>
          )}

          {/* Subjects Requirements Table */}
          {hasLoaded && (
            <Box sx={{ mt: 2 }}>
              <Stack direction="row" flexWrap="wrap" gap={1.25} sx={{ mb: 1.75 }}>
                <StatTile label="Subjects" value={rows.length} tone={TONES.teal} icon={<BookIcon sx={{ fontSize: 20 }} />} />
                <StatTile label="Total Weekly Periods" value={totalWeeklyPeriods} tone={TONES.indigo} icon={<WeekIcon sx={{ fontSize: 20 }} />} />
                <StatTile
                  label="Practical Subjects"
                  value={rows.filter((r) => r.subjectType === "practical").length}
                  tone={TONES.amber}
                  icon={<TableIcon sx={{ fontSize: 20 }} />}
                />
              </Stack>

              <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: RADIUS, maxHeight: "calc(100vh - 460px)", minHeight: 160 }}>
                <Table size="small" stickyHeader sx={{ minWidth: 720 }}>
                  <TableHead>
                    <TableRow sx={thSx}>
                      <TableCell sx={{ width: 56 }}>S.No</TableCell>
                      <TableCell>Subject</TableCell>
                      <TableCell sx={{ width: 110 }}>Type</TableCell>
                      <TableCell sx={{ width: 140 }}>Periods / Week</TableCell>
                      <TableCell sx={{ width: 150 }}>Max Periods / Day</TableCell>
                      <TableCell sx={{ width: 150 }}>Consecutive Allowed</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6, border: 0 }}>
                          <CircularProgress size={26} sx={{ color: P.main }} />
                        </TableCell>
                      </TableRow>
                    ) : rows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6, border: 0 }}>
                          <Stack alignItems="center" spacing={0.75}>
                            <InboxIcon sx={{ fontSize: 38, color: "#cbd5e1" }} />
                            <Typography sx={{ fontSize: "12.5px", color: "#475569", fontWeight: 600 }}>
                              No subjects found for this class
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      rows.map((row, index) => {
                        const practical = row.subjectType === "practical";
                        return (
                          <TableRow key={row.subjectId} sx={tdSx}>
                            <TableCell sx={{ color: "#94a3b8 !important" }}>{index + 1}</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>{row.subjectName}</TableCell>
                            <TableCell>
                              <Chip
                                label={practical ? "Practical" : "Theory"}
                                size="small"
                                sx={chipSx(practical ? TONES.amber : TONES.sky)}
                              />
                            </TableCell>
                            <TableCell>
                              <TextField
                                size="small"
                                type="number"
                                inputProps={{ min: 0, max: 50 }}
                                value={row.periodsPerWeek}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) =>
                                  updateRow(row.subjectId, "periodsPerWeek", Math.max(0, Number(e.target.value) || 0))
                                }
                                sx={numberSx}
                              />
                            </TableCell>
                            <TableCell>
                              <TextField
                                size="small"
                                type="number"
                                inputProps={{ min: 1, max: 10 }}
                                value={row.maxPerDay}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) =>
                                  updateRow(row.subjectId, "maxPerDay", Math.max(1, Number(e.target.value) || 1))
                                }
                                sx={numberSx}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" alignItems="center" spacing={0.5}>
                                <Switch
                                  size="small"
                                  checked={row.allowConsecutive}
                                  onChange={(e) => updateRow(row.subjectId, "allowConsecutive", e.target.checked)}
                                  sx={{
                                    "& .MuiSwitch-switchBase.Mui-checked": { color: TONES.green.main },
                                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: TONES.green.main },
                                  }}
                                />
                                <Typography sx={{ fontSize: "11.5px", color: row.allowConsecutive ? TONES.green.dark : "#94a3b8" }}>
                                  {row.allowConsecutive ? "Yes" : "No"}
                                </Typography>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {rows.length > 0 && (
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.75 }}>
                  <Typography sx={{ fontSize: "12px", color: "#64748b" }}>
                    Total Weekly Periods: <strong style={{ color: TONES.indigo.dark }}>{totalWeeklyPeriods}</strong>
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<SaveIcon fontSize="small" />}
                    onClick={handleSave}
                    disabled={saving}
                    sx={{
                      ...btnBase,
                      px: 2.25,
                      backgroundColor: TONES.green.main,
                      "&:hover": { backgroundColor: TONES.green.dark, boxShadow: "none" },
                    }}
                  >
                    {saving ? "Saving..." : "Save Requirements"}
                  </Button>
                </Stack>
              )}
            </Box>
          )}
        </CardContent>
      </Card>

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