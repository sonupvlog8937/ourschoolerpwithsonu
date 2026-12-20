import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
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
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { AttachFile, ArrowBack, Save } from "@mui/icons-material";
import { CommunicateShell, PageHeader } from "./communicateTheme";
import {
  clearCurrentHomework,
  clearHomeworkNotice,
  createCommunicateHomework,
  fetchCommunicateHomeworkById,
  fetchCommunicateHomeworkOptions,
  updateCommunicateHomework,
} from "../../../state/homeworkSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f59e0b";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  class: "#0ea5e9",
  section: "#14b8a6",
  title: "#6366f1",
  subject: "#8b5cf6",
  homeworkDate: "#10b981",
  submissionDate: "#ec4899",
  marks: "#f59e0b",
  description: "#0d9488",
  file: "#0284c7",
};
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_FILES = ".csv,.doc,.docx,.jpeg,.jpg,.pdf,.png,.ppt,.pptx,.txt,.xls,.xlsx,.zip";

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12.5,
    bgcolor: alpha(color, 0.03),
    transition: "box-shadow .2s, background-color .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { bgcolor: "#fff", boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color },
  "& textarea": { fontSize: 12.5, lineHeight: 1.55 },
});

const getLocalDate = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
};

const dateValue = (value) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) return String(value).slice(0, 10);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const createEmptyForm = () => ({
  classId: "",
  sectionId: "",
  subjectId: "",
  title: "",
  description: "",
  homework_date: getLocalDate(),
  submission_date: getLocalDate(),
  marks: "0",
});

// Small colored heading that groups related fields
function SectionTitle({ color, children }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, pb: 0.75, borderBottom: `1px dashed ${alpha(color, 0.45)}` }}>
      <Box sx={{ width: 3, height: 14, bgcolor: color, borderRadius: "1px" }} />
      <Typography sx={{ fontSize: 12, fontWeight: 700, color, letterSpacing: 0.2 }}>{children}</Typography>
    </Box>
  );
}

SectionTitle.propTypes = {
  color: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default function HomeworkForm() {
  const { homeworkId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useDocumentTitle(homeworkId ? "Edit Homework" : "Add Homework");

  const { options, current, loadingOptions, loadingCurrent, saving, error } = useSelector((state) => state.homework);
  const [form, setForm] = useState(createEmptyForm);
  const [file, setFile] = useState(null);
  const [removeExistingAttachment, setRemoveExistingAttachment] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(clearHomeworkNotice());
    dispatch(fetchCommunicateHomeworkOptions());
    if (homeworkId) dispatch(fetchCommunicateHomeworkById(homeworkId));
    else dispatch(clearCurrentHomework());
    return () => dispatch(clearCurrentHomework());
  }, [dispatch, homeworkId]);

  useEffect(() => {
    if (!homeworkId || !current || current._id !== homeworkId) return;
    setForm({
      classId: current.class?._id || current.class || "",
      sectionId: current.section?._id || current.section || "",
      subjectId: current.subject?._id || current.subject || "",
      title: current.title || "",
      description: current.description || "",
      homework_date: dateValue(current.homework_date),
      submission_date: dateValue(current.submission_date),
      marks: String(current.marks ?? 0),
    });
    setFile(null);
    setRemoveExistingAttachment(false);
  }, [current, homeworkId]);

  const selectedClass = options.classes.find((item) => item._id === form.classId);
  const sections = useMemo(() => {
    if (selectedClass?.sectionId) {
      return options.sections.filter((section) => section._id === selectedClass.sectionId);
    }
    return options.sections;
  }, [options.sections, selectedClass]);

  const subjects = useMemo(() => {
    if (!selectedClass?.subjectIds?.length) return options.subjects;
    return options.subjects.filter((subject) => selectedClass.subjectIds.includes(subject._id));
  }, [options.subjects, selectedClass]);

  const setField = (name, value) => setForm((currentForm) => ({ ...currentForm, [name]: value }));

  const handleClassChange = (classId) => {
    const nextClass = options.classes.find((item) => item._id === classId);
    setForm((currentForm) => ({
      ...currentForm,
      classId,
      sectionId: nextClass?.sectionId || "",
      subjectId: "",
    }));
  };

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    event.target.value = "";
    if (!selected) return;
    if (selected.size > MAX_FILE_SIZE) {
      setLocalError("The attachment must be 5 MB or smaller.");
      return;
    }
    setLocalError("");
    setFile(selected);
    setRemoveExistingAttachment(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError("");
    if (!form.classId || !form.sectionId || !form.subjectId || !form.title.trim() || !form.description.trim() ||
      !form.homework_date || !form.submission_date) {
      setLocalError("Complete all required fields before saving.");
      return;
    }
    if (form.submission_date < form.homework_date) {
      setLocalError("Submission date cannot be before homework date.");
      return;
    }
    if (!Number.isFinite(Number(form.marks)) || Number(form.marks) < 0) {
      setLocalError("Marks must be a non-negative number.");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append("attachmentFile", file);
    if (removeExistingAttachment) formData.append("removeAttachment", "true");

    try {
      if (homeworkId) await dispatch(updateCommunicateHomework({ id: homeworkId, formData })).unwrap();
      else await dispatch(createCommunicateHomework(formData)).unwrap();
      navigate("/school/communicate/homework");
    } catch {
      // The rejected thunk message is displayed from Redux state.
    }
  };

  const isLoading = loadingOptions || (Boolean(homeworkId) && loadingCurrent);
  const recordReady = !homeworkId || (current && current._id === homeworkId);
  const backBtnSx = { textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, borderColor: alpha("#6366f1", 0.5), color: "#4f46e5", "&:hover": { borderColor: "#6366f1", bgcolor: alpha("#6366f1", 0.08) } };
  const menuProps = { PaperProps: { sx: { borderRadius: R } } };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper: moderate left/right padding */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2.5 }, py: { xs: 1, md: 2 } }}>
        <Card
          sx={{
            width: "100%",
            maxWidth: 1400,
            mx: "auto",
            borderRadius: R,
            border: `1px solid ${alpha(ACCENT, 0.3)}`,
            borderTop: `3px solid ${ACCENT}`,
            boxShadow: `0 6px 22px -14px ${alpha(ACCENT, 0.6)}`,
          }}
        >
          <CardContent sx={{ p: { xs: 1.25, md: 2 }, "&:last-child": { pb: { xs: 1.25, md: 2 } } }}>
            <PageHeader
              title={homeworkId ? "Edit Homework" : "Add Homework"}
              subtitle="Enter assignment details and choose the class, section, and subject from school records."
              accent={ACCENT}
              actions={
                <Button variant="outlined" size="small" startIcon={<ArrowBack sx={{ fontSize: 16 }} />} onClick={() => navigate("/school/communicate/homework")} sx={backBtnSx}>
                  Back to list
                </Button>
              }
            />

            {(localError || error) && <Alert severity="error" variant="filled" sx={{ mb: 2, borderRadius: R, fontSize: 12.5 }}>{localError || error}</Alert>}
            {isLoading ? (
              <Box sx={{ minHeight: 220, display: "grid", placeItems: "center" }}>
                <CircularProgress sx={{ color: ACCENT }} />
              </Box>
            ) : !recordReady ? (
              <Stack spacing={2} alignItems="flex-start">
                <Alert severity="error" sx={{ borderRadius: R, fontSize: 12.5 }}>{error || "Homework could not be found."}</Alert>
                <Button variant="outlined" size="small" startIcon={<ArrowBack sx={{ fontSize: 16 }} />} onClick={() => navigate("/school/communicate/homework")} sx={backBtnSx}>
                  Back to list
                </Button>
              </Stack>
            ) : (
              <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1.5 }}>
                <Stack spacing={2.5}>
                  {/* Class details */}
                  <Box>
                    <SectionTitle color={COLORS.class}>Class details</SectionTitle>
                    <Grid container spacing={2} sx={{ mt: 0 }}>
                      <Grid item xs={12} md={4}>
                        <FormControl fullWidth required size="small" sx={fieldSx(COLORS.class)}>
                          <InputLabel>Class</InputLabel>
                          <Select value={form.classId} label="Class" onChange={(event) => handleClassChange(event.target.value)} MenuProps={menuProps}>
                            {options.classes.map((item) => (
                              <MenuItem key={item._id} value={item._id} sx={{ fontSize: 12.5 }}>{item.class_text}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <FormControl fullWidth required size="small" disabled={!form.classId} sx={fieldSx(COLORS.section)}>
                          <InputLabel>Section</InputLabel>
                          <Select value={form.sectionId} label="Section" onChange={(event) => setField("sectionId", event.target.value)} MenuProps={menuProps}>
                            {sections.map((item) => <MenuItem key={item._id} value={item._id} sx={{ fontSize: 12.5 }}>{item.name}</MenuItem>)}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <FormControl fullWidth required size="small" disabled={!form.classId} sx={fieldSx(COLORS.subject)}>
                          <InputLabel>For Subject</InputLabel>
                          <Select value={form.subjectId} label="For Subject" onChange={(event) => setField("subjectId", event.target.value)} MenuProps={menuProps}>
                            {subjects.map((item) => <MenuItem key={item._id} value={item._id} sx={{ fontSize: 12.5 }}>{item.subject_name}</MenuItem>)}
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Assignment */}
                  <Box>
                    <SectionTitle color={COLORS.title}>Assignment</SectionTitle>
                    <Grid container spacing={2} sx={{ mt: 0 }}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          required
                          size="small"
                          label="Homework Title"
                          value={form.title}
                          onChange={(event) => setField("title", event.target.value)}
                          inputProps={{ maxLength: 200 }}
                          sx={fieldSx(COLORS.title)}
                        />
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label="Marks"
                          value={form.marks}
                          onChange={(event) => setField("marks", event.target.value)}
                          inputProps={{ min: 0, step: "any" }}
                          sx={fieldSx(COLORS.marks)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4} />
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          fullWidth
                          required
                          size="small"
                          type="date"
                          label="Homework Date"
                          InputLabelProps={{ shrink: true }}
                          value={form.homework_date}
                          onChange={(event) => setField("homework_date", event.target.value)}
                          sx={fieldSx(COLORS.homeworkDate)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={4}>
                        <TextField
                          fullWidth
                          required
                          size="small"
                          type="date"
                          label="Submission Date"
                          InputLabelProps={{ shrink: true }}
                          inputProps={{ min: form.homework_date }}
                          value={form.submission_date}
                          onChange={(event) => setField("submission_date", event.target.value)}
                          sx={fieldSx(COLORS.submissionDate)}
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Description */}
                  <Box>
                    <SectionTitle color={COLORS.description}>Description</SectionTitle>
                    <TextField
                      fullWidth
                      required
                      multiline
                      minRows={4}
                      placeholder="Write the homework instructions here..."
                      value={form.description}
                      onChange={(event) => setField("description", event.target.value)}
                      inputProps={{ maxLength: 5000 }}
                      sx={{ mt: 1.5, ...fieldSx(COLORS.description) }}
                    />
                    <Typography sx={{ mt: 0.5, textAlign: "right", fontSize: 10, color: form.description.length > 4800 ? "#dc2626" : "#94a3b8" }}>
                      {form.description.length} / 5000
                    </Typography>
                  </Box>

                  {/* Attachment */}
                  <Box>
                    <SectionTitle color={COLORS.file}>Attachment</SectionTitle>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "center" }} sx={{ mt: 1.5 }}>
                      <Button
                        component="label"
                        variant="outlined"
                        size="small"
                        startIcon={<AttachFile sx={{ fontSize: 15 }} />}
                        sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, borderColor: alpha(COLORS.file, 0.5), color: COLORS.file, "&:hover": { borderColor: COLORS.file, bgcolor: alpha(COLORS.file, 0.08) } }}
                      >
                        Choose File
                        <input hidden type="file" accept={ACCEPTED_FILES} onChange={handleFileChange} />
                      </Button>
                      {file ? (
                        <Chip size="small" label={file.name} onDelete={() => setFile(null)} sx={{ maxWidth: 260, height: 22, fontSize: 10.5, fontWeight: 600, borderRadius: R, color: COLORS.file, bgcolor: alpha(COLORS.file, 0.1), border: `1px solid ${alpha(COLORS.file, 0.35)}`, "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" } }} />
                      ) : (
                        <Typography sx={{ fontSize: 11.5, color: "text.secondary" }}>
                          {current?.attachment && !removeExistingAttachment
                            ? current.attachmentName || "Current attachment"
                            : "No file selected"}
                        </Typography>
                      )}
                      <Typography sx={{ fontSize: 10.5, color: "#94a3b8" }}>Maximum 5 MB</Typography>
                      {current?.attachment && !removeExistingAttachment && !file && (
                        <Stack direction="row" spacing={1}>
                          <Button size="small" href={current.attachment} target="_blank" rel="noreferrer" sx={{ textTransform: "none", fontSize: 11, fontWeight: 600, borderRadius: R, color: "#0284c7" }}>View current</Button>
                          <Button size="small" onClick={() => setRemoveExistingAttachment(true)} sx={{ textTransform: "none", fontSize: 11, fontWeight: 600, borderRadius: R, color: "#ef4444", "&:hover": { bgcolor: alpha("#ef4444", 0.08) } }}>Remove</Button>
                        </Stack>
                      )}
                      {removeExistingAttachment && (
                        <Button size="small" onClick={() => setRemoveExistingAttachment(false)} sx={{ textTransform: "none", fontSize: 11, fontWeight: 600, borderRadius: R, color: "#f59e0b" }}>Undo remove</Button>
                      )}
                    </Stack>
                  </Box>

                  {/* Actions */}
                  <Stack direction="row" justifyContent="flex-end" spacing={1.25} sx={{ pt: 1.5, borderTop: "1px solid #e8ebf1" }}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => navigate("/school/communicate/homework")}
                      disabled={saving}
                      sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R, borderColor: "#cbd5e1", color: "#64748b", "&:hover": { borderColor: "#94a3b8", bgcolor: "#f8fafc" } }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      size="small"
                      startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <Save sx={{ fontSize: 15 }} />}
                      disabled={saving}
                      sx={{
                        minWidth: 140,
                        textTransform: "none",
                        fontSize: 11.5,
                        fontWeight: 700,
                        borderRadius: R,
                        color: "#fff !important",
                        boxShadow: "none",
                        background: "linear-gradient(110deg,#f59e0b,#ea580c)",
                        transition: `all .25s ${EASE}`,
                        "&:hover": { boxShadow: `0 6px 16px -4px ${alpha("#ea580c", 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
                        "&.Mui-disabled": { background: alpha("#f59e0b", 0.45), color: "#fff !important" },
                      }}
                    >
                      {saving ? "Saving..." : homeworkId ? "Update Homework" : "Save Homework"}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </CommunicateShell>
  );
}