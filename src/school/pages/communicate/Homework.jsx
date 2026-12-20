import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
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
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Add,
  AssignmentOutlined,
  AttachFile,
  Delete,
  Edit,
  EventBusyOutlined,
  FilterAltOff,
  Refresh,
  Search,
  StarBorderRounded,
} from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader } from "./communicateTheme";
import {
  clearHomeworkNotice,
  deleteCommunicateHomework,
  fetchCommunicateHomeworkOptions,
  fetchCommunicateHomeworks,
} from "../../../state/homeworkSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f59e0b";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  date: "#6366f1",
  class: "#0ea5e9",
  section: "#14b8a6",
  subject: "#8b5cf6",
  teacher: "#ec4899",
  marks: "#f59e0b",
  ok: "#10b981",
  danger: "#ef4444",
  muted: "#64748b",
};
const EMPTY_FILTERS = { date: "", classId: "", sectionId: "", teacherId: "" };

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
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.07)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

// Parse "YYYY-MM-DD..." into a local Date at midnight (avoids timezone shifts)
const parseDate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const dateLabel = (value) => {
  const date = parseDate(value);
  return date ? date.toLocaleDateString() : "-";
};

// Submission status: overdue / due today / upcoming
const dueStatus = (value) => {
  const due = parseDate(value);
  if (!due) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((due - today) / 86400000);
  if (diff < 0) return { label: "Overdue", color: COLORS.danger };
  if (diff === 0) return { label: "Due today", color: COLORS.marks };
  return { label: `${diff}d left`, color: COLORS.ok };
};

const nameOf = (value, field) => (value && typeof value === "object" ? value[field] || "-" : "-");

// Render a value as a colored tag, or "-" when empty
const Tag = ({ value, color }) => (value && value !== "-" ? <Chip size="small" label={value} sx={tagSx(color)} /> : "-");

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

export default function Homework() {
  useDocumentTitle("Homework");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { options, records, loading, loadingOptions, deletingId, error, success } = useSelector((state) => state.homework);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const hasFilters = Object.values(filters).some(Boolean);

  useEffect(() => {
    dispatch(fetchCommunicateHomeworkOptions());
    dispatch(fetchCommunicateHomeworks());
  }, [dispatch]);

  const sections = useMemo(() => {
    const selectedClass = options.classes.find((item) => item._id === filters.classId);
    if (selectedClass?.sectionId) {
      return options.sections.filter((section) => section._id === selectedClass.sectionId);
    }
    return options.sections;
  }, [filters.classId, options.classes, options.sections]);

  // Quick client-side search on top of the server filters
  const visibleRecords = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return records;
    return records.filter((record) => {
      const haystack = [
        record.title,
        record.assignedByName,
        nameOf(record.teacher, "name"),
        nameOf(record.subject, "subject_name"),
        nameOf(record.class, "class_text"),
        nameOf(record.section, "name"),
      ].join(" ").toLowerCase();
      return haystack.includes(text);
    });
  }, [records, query]);

  const stats = useMemo(() => ({
    total: visibleRecords.length,
    overdue: visibleRecords.filter((record) => dueStatus(record.submission_date)?.label === "Overdue").length,
    attachments: visibleRecords.filter((record) => record.attachment).length,
    marks: visibleRecords.reduce((sum, record) => sum + (Number(record.marks) || 0), 0),
  }), [visibleRecords]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value, ...(key === "classId" ? { sectionId: "" } : {}) }));
  };

  const applyFilters = () => {
    dispatch(fetchCommunicateHomeworks(filters));
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setQuery("");
    dispatch(fetchCommunicateHomeworks(EMPTY_FILTERS));
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteCommunicateHomework(deleteTarget._id)).unwrap();
    } catch {
      // error message is shown through the slice notice
    } finally {
      setDeleteTarget(null);
    }
  };

  const closeNotice = () => dispatch(clearHomeworkNotice());

  const selectMenuProps = { PaperProps: { sx: { borderRadius: R } } };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1500, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#ec4899", 0.05)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Homework List"
              subtitle="View and manage class homework assignments"
              accent={ACCENT}
              actions={
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Refresh sx={{ fontSize: 16 }} />}
                    onClick={applyFilters}
                    disabled={loading}
                    sx={{ ...btnBase, fontWeight: 600, borderColor: alpha("#0ea5e9", 0.5), color: "#0284c7", "&:hover": { borderColor: "#0ea5e9", bgcolor: alpha("#0ea5e9", 0.08) } }}
                  >
                    Refresh
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Add sx={{ fontSize: 16 }} />}
                    onClick={() => navigate("/school/communicate/homework/new")}
                    sx={gradientBtn("#f59e0b", "#ea580c")}
                  >
                    Add Homework
                  </Button>
                </Stack>
              }
            />
            {/* Quick stats */}
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<AssignmentOutlined sx={{ fontSize: 20 }} />} label="Homework" value={stats.total} color={COLORS.class} />
              <StatBox icon={<EventBusyOutlined sx={{ fontSize: 20 }} />} label="Overdue" value={stats.overdue} color={COLORS.danger} />
              <StatBox icon={<AttachFile sx={{ fontSize: 20 }} />} label="With attachment" value={stats.attachments} color={COLORS.subject} />
              <StatBox icon={<StarBorderRounded sx={{ fontSize: 20 }} />} label="Total marks" value={stats.marks} color={COLORS.marks} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx("#6366f1")}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            {/* Filters */}
            <Grid container spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
              <Grid item xs={12} sm={6} md={2.4}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Homework Date"
                  InputLabelProps={{ shrink: true }}
                  value={filters.date}
                  onChange={(event) => updateFilter("date", event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && applyFilters()}
                  sx={fieldSx(COLORS.date)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2.4}>
                <FormControl fullWidth size="small" disabled={loadingOptions} sx={fieldSx(COLORS.class)}>
                  <InputLabel>Class</InputLabel>
                  <Select value={filters.classId} label="Class" onChange={(event) => updateFilter("classId", event.target.value)} MenuProps={selectMenuProps}>
                    <MenuItem value="" sx={{ fontSize: 12 }}>All classes</MenuItem>
                    {options.classes.map((item) => <MenuItem key={item._id} value={item._id} sx={{ fontSize: 12 }}>{item.class_text}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2.4}>
                <FormControl fullWidth size="small" disabled={loadingOptions} sx={fieldSx(COLORS.section)}>
                  <InputLabel>Section</InputLabel>
                  <Select value={filters.sectionId} label="Section" onChange={(event) => updateFilter("sectionId", event.target.value)} MenuProps={selectMenuProps}>
                    <MenuItem value="" sx={{ fontSize: 12 }}>All sections</MenuItem>
                    {sections.map((item) => <MenuItem key={item._id} value={item._id} sx={{ fontSize: 12 }}>{item.name}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2.4}>
                <FormControl fullWidth size="small" disabled={loadingOptions} sx={fieldSx(COLORS.teacher)}>
                  <InputLabel>Teacher</InputLabel>
                  <Select value={filters.teacherId} label="Teacher" onChange={(event) => updateFilter("teacherId", event.target.value)} MenuProps={selectMenuProps}>
                    <MenuItem value="" sx={{ fontSize: 12 }}>All teachers</MenuItem>
                    {options.teachers.map((item) => <MenuItem key={item._id} value={item._id} sx={{ fontSize: 12 }}>{item.name}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2.4}>
                <Stack direction="row" spacing={0.75}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="small"
                    startIcon={<Search sx={{ fontSize: 16 }} />}
                    onClick={applyFilters}
                    disabled={loading}
                    sx={{ ...gradientBtn("#6366f1", "#0ea5e9"), height: 34 }}
                  >
                    Search
                  </Button>
                  {(hasFilters || query) && (
                    <Tooltip title="Clear filters">
                      <IconButton
                        size="small"
                        aria-label="Clear filters"
                        onClick={resetFilters}
                        sx={{ borderRadius: R, height: 34, width: 34, color: COLORS.danger, border: `1px solid ${alpha(COLORS.danger, 0.4)}`, "&:hover": { bgcolor: alpha(COLORS.danger, 0.08) } }}
                      >
                        <FilterAltOff sx={{ fontSize: 17 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Stack>
              </Grid>
            </Grid>

            {/* Quick text search on loaded results */}
            <TextField
              fullWidth
              size="small"
              placeholder="Quick find in the list: title, subject, class or teacher"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              sx={{ ...fieldSx("#ec4899"), mb: 2 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#ec4899" }} /></InputAdornment>,
              }}
            />

            {loading ? (
              <Stack spacing={1}>{[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={40} sx={{ borderRadius: R }} />)}</Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha(ACCENT, 0.3)}`, borderRadius: R, maxHeight: "62vh" }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow sx={{ "& th": { fontWeight: 700, fontSize: 10.5, textTransform: "uppercase", letterSpacing: 0.3, whiteSpace: "nowrap", color: "#b45309", bgcolor: "#fef3dc", borderBottom: `2px solid ${alpha(ACCENT, 0.5)}` } }}>
                      <TableCell>Homework Date</TableCell>
                      <TableCell>Class</TableCell>
                      <TableCell>Section</TableCell>
                      <TableCell>Subject</TableCell>
                      <TableCell>Title</TableCell>
                      <TableCell>Assigned By</TableCell>
                      <TableCell>Submission Date</TableCell>
                      <TableCell align="right">Marks</TableCell>
                      <TableCell>Attachment</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleRecords.length ? visibleRecords.map((record) => {
                      const status = dueStatus(record.submission_date);
                      return (
                        <TableRow
                          key={record._id}
                          hover
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&:hover": { bgcolor: `${alpha(ACCENT, 0.07)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155" },
                          }}
                        >
                          <TableCell sx={{ whiteSpace: "nowrap" }}>{dateLabel(record.homework_date)}</TableCell>
                          <TableCell><Tag value={nameOf(record.class, "class_text")} color={COLORS.class} /></TableCell>
                          <TableCell><Tag value={nameOf(record.section, "name")} color={COLORS.section} /></TableCell>
                          <TableCell><Tag value={nameOf(record.subject, "subject_name")} color={COLORS.subject} /></TableCell>
                          <TableCell sx={{ minWidth: 150, fontWeight: 600 }}>{record.title || "-"}</TableCell>
                          <TableCell>{record.assignedByName || nameOf(record.teacher, "name")}</TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              <span>{dateLabel(record.submission_date)}</span>
                              {status && <Chip size="small" label={status.label} sx={tagSx(status.color)} />}
                            </Stack>
                          </TableCell>
                          <TableCell align="right"><Chip size="small" label={record.marks ?? 0} sx={tagSx(COLORS.marks)} /></TableCell>
                          <TableCell>
                            {record.attachment ? (
                              <Button
                                size="small"
                                startIcon={<AttachFile sx={{ fontSize: 14 }} />}
                                href={record.attachment}
                                target="_blank"
                                rel="noreferrer"
                                sx={{ ...btnBase, fontSize: 10.5, fontWeight: 600, color: "#0284c7", "&:hover": { bgcolor: alpha("#0ea5e9", 0.1) } }}
                              >
                                {record.attachmentName || "View"}
                              </Button>
                            ) : "-"}
                          </TableCell>
                          <TableCell align="center">
                            <Stack direction="row" justifyContent="center" spacing={0.5}>
                              <Tooltip title="Edit homework">
                                <IconButton
                                  size="small"
                                  aria-label="Edit homework"
                                  onClick={() => navigate(`/school/communicate/homework/${record._id}/edit`)}
                                  sx={{ borderRadius: R, color: "#6366f1", "&:hover": { bgcolor: alpha("#6366f1", 0.12) } }}
                                >
                                  <Edit sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete homework">
                                <span>
                                  <IconButton
                                    size="small"
                                    aria-label="Delete homework"
                                    disabled={deletingId === record._id}
                                    onClick={() => setDeleteTarget(record)}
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
                        <TableCell colSpan={10} align="center" sx={{ py: 5, borderBottom: 0 }}>
                          <EmptyState
                            title="No homework found"
                            hint={query ? "No match for your quick find. Try another word." : "Change the filters or add homework to see records here."}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            <Box sx={{ pt: 1.25, textAlign: "right" }}>
              <Chip size="small" label={`${visibleRecords.length} records`} sx={tagSx(COLORS.muted)} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete homework?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5 }}>Delete “{deleteTarget?.title || "this homework"}”? Student submissions for it will also be removed.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={handleDelete}
            disabled={Boolean(deletingId)}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error || success)} autoHideDuration={4500} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={error ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>{error || success}</Alert>
      </Snackbar>
    </CommunicateShell>
  );
}