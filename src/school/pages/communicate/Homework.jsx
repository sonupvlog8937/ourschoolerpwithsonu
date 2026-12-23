import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import { baseUrl } from "../../../environment";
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
  Close,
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
const isImageAttachment = (record) =>
  /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)(?:$|[?#\s])/i.test(`${record.attachmentName || ""} ${record.attachment || ""}`)
  || /^data:image\//i.test(record.attachment || "");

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

const studentRequestConfig = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
    },
  };
};

function StudentHomework() {
  useDocumentTitle("My Homework");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [attachment, setAttachment] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadHomework = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${baseUrl}/homework/all`, studentRequestConfig());
      setRecords(response.data.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load your homework.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomework();
  }, [loadHomework]);

  const closeSubmission = () => {
    if (saving) return;
    setSelected(null);
    setSubmissionText("");
    setAttachment("");
  };

  const submitHomework = async (event) => {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await axios.post(
        `${baseUrl}/homework/submit`,
        { homeworkId: selected._id, submission_text: submissionText, attachment },
        studentRequestConfig()
      );
      setRecords((current) => current.map((record) => (
        record._id === selected._id ? { ...record, studentSubmission: response.data.data } : record
      )));
      setSelected(null);
      setSubmissionText("");
      setAttachment("");
      setSuccess(response.data.message || "Homework submitted successfully.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to submit your homework.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <CommunicateShell accent={ACCENT}>
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1100, mx: "auto" }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={800}>My Homework</Typography>
            <Typography color="text.secondary">Assignments for your class</Typography>
          </Box>
          <Button onClick={loadHomework} disabled={loading} startIcon={<Refresh />}>Refresh</Button>
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>{success}</Alert>}
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 6 }}><CircularProgress /></Box>
        ) : records.length === 0 ? (
          <Card><CardContent><Typography color="text.secondary">No homework is currently available for your class.</Typography></CardContent></Card>
        ) : (
          <Stack spacing={1.5}>
            {records.map((record) => (
              <Card key={record._id} sx={cardSx(ACCENT)}>
                <CardContent>
                  <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1.5}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="h6" fontWeight={700}>{record.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {[record.subject?.subject_name, record.class?.class_text, record.teacher?.name].filter(Boolean).join(" | ")}
                      </Typography>
                      <Typography sx={{ mt: 1, whiteSpace: "pre-wrap" }}>{record.description}</Typography>
                      {record.attachment && (
                        isImageAttachment(record) ? (
                          <Box sx={{ mt: 1.25 }}>
                            <Box
                              component="img"
                              src={record.attachment}
                              alt={record.attachmentName || record.title || "Homework attachment"}
                              onClick={() =>
                                setImagePreview({
                                  src: record.attachment,
                                  name: record.attachmentName || record.title || "Homework image",
                                })
                              }
                              sx={{
                                maxWidth: 220,
                                maxHeight: 160,
                                borderRadius: "4px",
                                border: "1px solid #e2e8f0",
                                cursor: "pointer",
                                display: "block",
                                objectFit: "cover",
                                mb: 0.5,
                                "&:hover": { opacity: 0.9 },
                              }}
                            />
                            <Button
                              size="small"
                              variant="text"
                              onClick={() =>
                                setImagePreview({
                                  src: record.attachment,
                                  name: record.attachmentName || record.title || "Homework image",
                                })
                              }
                              sx={{ p: 0, textTransform: "none", fontSize: 12.5, fontWeight: 600 }}
                            >
                              View assignment image
                            </Button>
                          </Box>
                        ) : (
                          <Typography sx={{ mt: 1 }}>
                            <a href={record.attachment} target="_blank" rel="noreferrer">View assignment attachment</a>
                          </Typography>
                        )
                      )}
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        Due: {record.submission_date ? new Date(record.submission_date).toLocaleDateString() : "Not specified"}
                      </Typography>
                      {record.studentSubmission && (
                        <Alert severity="info" sx={{ mt: 1 }}>
                          Submitted {record.studentSubmission.submitted_date ? new Date(record.studentSubmission.submitted_date).toLocaleString() : ""}
                          {record.studentSubmission.status === "Evaluated" && ` - Marks: ${record.studentSubmission.marks}/${record.studentSubmission.max_marks}`}
                        </Alert>
                      )}
                    </Box>
                    {!record.studentSubmission && (
                      <Button variant="contained" onClick={() => setSelected(record)} sx={{ alignSelf: { sm: "flex-start" }, flexShrink: 0 }}>
                        Submit homework
                      </Button>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}

        <Dialog open={Boolean(selected)} onClose={closeSubmission} fullWidth maxWidth="sm">
          <Box component="form" onSubmit={submitHomework}>
            <DialogTitle>Submit: {selected?.title}</DialogTitle>
            <DialogContent>
              <TextField
                autoFocus
                fullWidth
                multiline
                minRows={4}
                label="Your submission"
                value={submissionText}
                onChange={(event) => setSubmissionText(event.target.value)}
                sx={{ mt: 1, mb: 2 }}
              />
              <TextField
                fullWidth
                label="Attachment URL (optional)"
                type="url"
                value={attachment}
                onChange={(event) => setAttachment(event.target.value)}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={closeSubmission} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={saving || (!submissionText.trim() && !attachment.trim())}>
                {saving ? "Submitting..." : "Submit"}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
        <Dialog
          fullScreen
          open={Boolean(imagePreview)}
          onClose={() => setImagePreview(null)}
          PaperProps={{ sx: { bgcolor: "rgba(15, 23, 42, 0.96)", color: "#fff" } }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: 2.5,
              py: 1.5,
              borderBottom: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <Typography fontSize={14} fontWeight={600} noWrap>
              {imagePreview?.name || "Homework Image"}
            </Typography>
            <IconButton
              aria-label="Close image preview"
              onClick={() => setImagePreview(null)}
              sx={{
                color: "#fff",
                bgcolor: "rgba(255,255,255,0.12)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.24)" },
              }}
            >
              <Close />
            </IconButton>
          </Box>
          <Box
            onClick={() => setImagePreview(null)}
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: 2,
              overflow: "auto",
            }}
          >
            {imagePreview?.src ? (
              <Box
                component="img"
                src={imagePreview.src}
                alt={imagePreview.name || "Homework image"}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  maxWidth: "100%",
                  maxHeight: "calc(100vh - 88px)",
                  objectFit: "contain",
                  borderRadius: "4px",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
                }}
              />
            ) : null}
          </Box>
        </Dialog>
      </Box>
    </CommunicateShell>
  );
}

export default function Homework() {
  const { user } = useContext(AuthContext);
  const roleUpper = String(user?.portalRole || user?.role || "").toUpperCase();
  return roleUpper === "STUDENT" || roleUpper === "PARENT" ? <StudentHomework /> : <ManageHomework />;
}

function ManageHomework() {
  useDocumentTitle("Homework");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { options, records, loading, loadingOptions, deletingId, error, success } = useSelector((state) => state.homework);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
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
                      const imageAttachment = isImageAttachment(record);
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
                                onClick={imageAttachment ? () => setImagePreview({
                                  src: record.attachment,
                                  name: record.attachmentName || "Homework image",
                                }) : undefined}
                                href={imageAttachment ? undefined : record.attachment}
                                target={imageAttachment ? undefined : "_blank"}
                                rel={imageAttachment ? undefined : "noreferrer"}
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

      <Dialog
        fullScreen
        open={Boolean(imagePreview)}
        onClose={() => setImagePreview(null)}
        PaperProps={{ sx: { bgcolor: "#080b13", color: "#fff", display: "flex" } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1 }}>
          <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, pr: 2 }}>
            {imagePreview?.name}
          </Typography>
          <IconButton aria-label="Close image preview" onClick={() => setImagePreview(null)} sx={{ color: "#fff" }}>
            <Close />
          </IconButton>
        </Stack>
        <Box sx={{ flex: 1, minHeight: 0, display: "grid", placeItems: "center", p: 2, overflow: "hidden" }}>
          {imagePreview && (
            <Box
              component="img"
              src={imagePreview.src}
              alt={imagePreview.name}
              sx={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
          )}
        </Box>
      </Dialog>

      <Snackbar open={Boolean(error || success)} autoHideDuration={4500} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={error ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>{error || success}</Alert>
      </Snackbar>
    </CommunicateShell>
  );
}