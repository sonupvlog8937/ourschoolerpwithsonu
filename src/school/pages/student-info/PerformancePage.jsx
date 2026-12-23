import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import PersonIcon from "@mui/icons-material/Person";
import InboxIcon from "@mui/icons-material/Inbox";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import QuizIcon from "@mui/icons-material/Quiz";
import {
  clearStudentInfoNotice,
  fetchClassDropdown,
  fetchStudentPerformance,
  saveStudentPerformanceMarks,
} from "../../../state/studentInfoSlice";
import { useStudentDropdownOptions } from "./studentInfoHooks";

/* ---------- design tokens ---------- */
const R = "4px";
const BAR_COLORS = [
  ["#34d399", "#059669"],
  ["#818cf8", "#4338ca"],
  ["#fb923c", "#ea580c"],
  ["#f472b6", "#be185d"],
  ["#22d3ee", "#0e7490"],
  ["#fbbf24", "#b45309"],
];
const barGradient = (i) => {
  const [a, b] = BAR_COLORS[i % BAR_COLORS.length];
  return `linear-gradient(180deg, ${a} 0%, ${b} 100%)`;
};

const studentLabel = (s) => {
  const name = `${s.firstName || ""} ${s.lastName || ""}`.trim() || "Student";
  return s.admissionNo ? `${name} (${s.admissionNo})` : name;
};
const classIdOf = (classItem) => String(classItem.id || classItem._id || "");
const classNameOf = (classItem) => classItem.name || classItem.class_text || "";

const fieldSx = (color = "#4f46e5") => ({
  borderRadius: R,
  bgcolor: "#f8fafc",
  fontSize: "0.8rem",
  "& fieldset": { borderColor: "#e2e8f0" },
  "&:hover fieldset": { borderColor: color },
  "&.Mui-focused": { bgcolor: "#fff", boxShadow: `0 0 0 3px ${color}22` },
  "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
});
const textFieldSx = (color) => ({ "& .MuiOutlinedInput-root": fieldSx(color) });
const menuItemSx = { fontSize: "0.8rem" };
const placeholder = (t) => <span style={{ color: "#94a3b8" }}>{t}</span>;

const Label = ({ color, children, required }) => (
  <Typography sx={{ fontWeight: 700, color, fontSize: "0.74rem", mb: 0.5 }}>
    {children} {required && <span style={{ color: "#ef4444" }}>*</span>}
  </Typography>
);

const StatTile = ({ icon, label, value, color, bg }) => (
  <Box
    sx={{
      flex: "1 1 150px",
      display: "flex",
      alignItems: "center",
      gap: 1.25,
      p: 1.25,
      borderRadius: "6px",
      bgcolor: bg,
      border: `1px solid ${color}33`,
      borderLeft: `4px solid ${color}`,
    }}
  >
    <Box sx={{ color, display: "flex" }}>{React.cloneElement(icon, { sx: { fontSize: 22 } })}</Box>
    <Box>
      <Typography sx={{ fontSize: "1.15rem", fontWeight: 800, color, lineHeight: 1 }}>{value}</Typography>
      <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: "#475569", mt: 0.3 }}>{label}</Typography>
    </Box>
  </Box>
);

export default function PerformancePage() {
  const dispatch = useDispatch();
  const { classes = [], extra = {}, loading, saving, error, success } = useSelector(
    (state) => state.studentInfo || {}
  );
  const perfData = extra?.studentPerformance || {};
  const sections = Array.isArray(perfData.sections) ? perfData.sections : [];
  const examTypes = Array.isArray(perfData.examTypes) ? perfData.examTypes : [];
  const selectedStudentInfo = perfData.student || null;
  const series = Array.isArray(perfData.series) ? perfData.series : [];

  // Filter state
  const [filterClassId, setFilterClassId] = useState("");
  const [filterSection, setFilterSection] = useState("");
  const [filterStudentId, setFilterStudentId] = useState("");
  const [filterStudentSearch, setFilterStudentSearch] = useState("");
  const [filterSelectedStudent, setFilterSelectedStudent] = useState(null);

  // Modal state
  const [open, setOpen] = useState(false);
  const [formClassId, setFormClassId] = useState("");
  const [formSection, setFormSection] = useState("");
  const [formStudentId, setFormStudentId] = useState("");
  const [formStudentSearch, setFormStudentSearch] = useState("");
  const [formSelectedStudent, setFormSelectedStudent] = useState(null);
  const [formExamType, setFormExamType] = useState("");
  const [formTotalMarks, setFormTotalMarks] = useState("");
  const [formGpa, setFormGpa] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });
  const filterStudentResults = useStudentDropdownOptions(
    dispatch,
    filterStudentSearch,
    filterClassId,
    filterSection
  );
  const formStudentResults = useStudentDropdownOptions(
    dispatch,
    formStudentSearch,
    formClassId,
    formSection
  );

  useEffect(() => {
    dispatch(fetchClassDropdown());
    dispatch(fetchStudentPerformance(""));
  }, [dispatch]);

  useEffect(() => {
    if (filterStudentId) dispatch(fetchStudentPerformance(filterStudentId));
  }, [dispatch, filterStudentId]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      setOpen(false);
      if (formStudentId && formStudentId === filterStudentId) {
        dispatch(fetchStudentPerformance(filterStudentId));
      } else if (formStudentId && !filterStudentId) {
        setFilterClassId(formClassId || "");
        setFilterSection(formSection || "");
        setFilterStudentId(formStudentId);
        setFilterSelectedStudent(formSelectedStudent);
        setFilterStudentSearch(formSelectedStudent ? studentLabel(formSelectedStudent) : "");
      }
      dispatch(clearStudentInfoNotice());
    }
  }, [success, dispatch, formStudentId, filterStudentId, formClassId, formSection, formSelectedStudent]);

  useEffect(() => {
    if (error) setToast({ open: true, severity: "error", text: error });
  }, [error]);

  useEffect(() => {
    const searchError = filterStudentResults.error || formStudentResults.error;
    if (searchError) setToast({ open: true, severity: "error", text: searchError });
  }, [filterStudentResults.error, formStudentResults.error]);

  const filteredFilterStudents = useMemo(
    () => filterSelectedStudent && !filterStudentResults.options.some((s) => s._id === filterSelectedStudent._id)
      ? [filterSelectedStudent, ...filterStudentResults.options]
      : filterStudentResults.options,
    [filterSelectedStudent, filterStudentResults.options]
  );
  const filteredFormStudents = useMemo(
    () => formSelectedStudent && !formStudentResults.options.some((s) => s._id === formSelectedStudent._id)
      ? [formSelectedStudent, ...formStudentResults.options]
      : formStudentResults.options,
    [formSelectedStudent, formStudentResults.options]
  );

  // Summary numbers computed from the existing series
  const summary = useMemo(() => {
    const vals = series.map((s) => Math.min(100, Math.max(0, Number(s.percentage || 0))));
    if (!vals.length) return null;
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return {
      best: Math.max(...vals),
      lowest: Math.min(...vals),
      avg: Math.round(avg * 10) / 10,
      count: vals.length,
    };
  }, [series]);

  const openModal = () => {
    setFormClassId(filterClassId || "");
    setFormSection(filterSection || "");
    setFormStudentId(filterStudentId || "");
    setFormSelectedStudent(filterSelectedStudent);
    setFormStudentSearch(filterSelectedStudent ? studentLabel(filterSelectedStudent) : "");
    setFormExamType("");
    setFormTotalMarks("");
    setFormGpa("");
    setOpen(true);
  };

  const handleSubmitMarks = (e) => {
    e.preventDefault();
    if (!formStudentId || !formExamType || formTotalMarks === "") {
      setToast({ open: true, severity: "warning", text: "Please fill Student, Exam Type, and Total Marks" });
      return;
    }
    dispatch(
      saveStudentPerformanceMarks({
        classId: formClassId,
        section: formSection,
        studentId: formStudentId,
        examType: formExamType,
        totalMarks: Number(formTotalMarks),
        gpa: formGpa,
      })
    );
  };

  const yTicks = [100, 80, 60, 40, 20, 0];

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #ecfdf5 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
          overflow: "hidden",
          background: "#fff",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg,#f97316,#db2777,#4f46e5,#0d9488)" }} />

        <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>
          {/* Header */}
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 2 }}>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "#1e293b", lineHeight: 1.2 }}>
                Student Performance Graph
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: "#64748b" }}>
                Compare a student&apos;s results across exams.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: 17 }} />}
              onClick={openModal}
              sx={{
                borderRadius: R,
                px: 2,
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "none",
                background: "linear-gradient(135deg, #f97316, #db2777)",
                "&:hover": { boxShadow: "0 4px 12px rgba(219,39,119,.3)", filter: "brightness(.95)" },
              }}
            >
              Enter Marks
            </Button>
          </Box>

          {/* Filters */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 1.25,
              p: 1.25,
              mb: 2,
              borderRadius: R,
              bgcolor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderLeft: "4px solid #10b981",
            }}
          >
            <Box>
              <Label color="#4f46e5">Class</Label>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={filterClassId}
                  onChange={(e) => {
                    setFilterClassId(e.target.value);
                    setFilterStudentId("");
                    setFilterStudentSearch("");
                    setFilterSelectedStudent(null);
                  }}
                  sx={fieldSx("#4f46e5")}
                  renderValue={(sel) => (sel ? classNameOf(classes.find((c) => classIdOf(c) === sel) || {}) || "Select Class" : placeholder("All Classes"))}
                >
                  <MenuItem value="" sx={menuItemSx}>All Classes</MenuItem>
                  {classes.map((c) => (
                    <MenuItem key={classIdOf(c)} value={classIdOf(c)} sx={menuItemSx}>{classNameOf(c)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Label color="#0d9488">Section</Label>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={filterSection}
                  onChange={(e) => {
                    setFilterSection(e.target.value);
                    setFilterStudentId("");
                    setFilterStudentSearch("");
                    setFilterSelectedStudent(null);
                  }}
                  sx={fieldSx("#0d9488")}
                  renderValue={(sel) => sel || placeholder("All Sections")}
                >
                  <MenuItem value="" sx={menuItemSx}>All Sections</MenuItem>
                  {sections.map((sec) => (
                    <MenuItem key={sec} value={sec} sx={menuItemSx}>{sec}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Label color="#db2777">Student</Label>
              <Autocomplete
                fullWidth
                size="small"
                options={filteredFilterStudents}
                value={filterSelectedStudent}
                inputValue={filterStudentSearch}
                loading={filterStudentResults.loading}
                filterOptions={(options) => options}
                getOptionLabel={studentLabel}
                isOptionEqualToValue={(option, value) => option?._id === value?._id}
                onInputChange={(_, value, reason) => {
                  if (reason === "input" || reason === "clear") {
                    setFilterStudentSearch(value);
                    setFilterStudentId("");
                    setFilterSelectedStudent(null);
                  }
                }}
                onChange={(_, value) => {
                  setFilterSelectedStudent(value);
                  setFilterStudentId(value?._id || "");
                  setFilterStudentSearch(value ? studentLabel(value) : "");
                }}
                noOptionsText={filterStudentSearch ? "No matching students" : "No students found"}
                loadingText="Loading students..."
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select or search student" sx={textFieldSx("#db2777")} />
                )}
              />
            </Box>
          </Box>

          {/* Empty state or graph */}
          {!filterStudentId ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <InboxIcon sx={{ fontSize: 44, color: "#cbd5e1", mb: 0.5 }} />
              <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#94a3b8" }}>
                Select a student to view performance comparison
              </Typography>
            </Box>
          ) : (
            <Box>
              {/* Student banner */}
              {selectedStudentInfo && (
                <Box
                  sx={{
                    p: 1.25,
                    mb: 2,
                    borderRadius: R,
                    background: "linear-gradient(90deg, #fff7ed 0%, #fdf2f8 50%, #eef2ff 100%)",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1.25,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: R,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "linear-gradient(135deg, #f97316, #db2777)",
                        color: "#fff",
                      }}
                    >
                      <PersonIcon sx={{ fontSize: 18 }} />
                    </Box>
                    <Typography sx={{ fontWeight: 800, color: "#0f172a", fontSize: "0.9rem" }}>
                      {selectedStudentInfo.name}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                    <Chip
                      label={[selectedStudentInfo.className, selectedStudentInfo.section].filter(Boolean).join(" - ") || "Student"}
                      size="small"
                      sx={{ height: 22, fontSize: "0.72rem", fontWeight: 700, bgcolor: "#dbeafe", color: "#1d4ed8", border: "1px solid #93c5fd", borderRadius: "3px" }}
                    />
                    {selectedStudentInfo.session && (
                      <Chip
                        label={selectedStudentInfo.session}
                        size="small"
                        sx={{ height: 22, fontSize: "0.72rem", fontWeight: 700, bgcolor: "#d1fae5", color: "#047857", border: "1px solid #6ee7b7", borderRadius: "3px" }}
                      />
                    )}
                  </Box>
                </Box>
              )}

              {loading ? (
                <LinearProgress sx={{ height: 2, my: 6 }} />
              ) : series.length === 0 ? (
                <Box sx={{ py: 7, textAlign: "center" }}>
                  <InboxIcon sx={{ fontSize: 40, color: "#cbd5e1", mb: 0.5 }} />
                  <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#94a3b8" }}>
                    No marks found for this student. Click &ldquo;Enter Marks&rdquo; to add.
                  </Typography>
                </Box>
              ) : (
                <>
                  {/* Summary tiles */}
                  {summary && (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, mb: 2.5 }}>
                      <StatTile icon={<QuizIcon />} label="Exams recorded" value={summary.count} color="#4f46e5" bg="#eef2ff" />
                      <StatTile icon={<EmojiEventsIcon />} label="Best score" value={`${summary.best}%`} color="#16a34a" bg="#f0fdf4" />
                      <StatTile icon={<TrendingDownIcon />} label="Lowest score" value={`${summary.lowest}%`} color="#e11d48" bg="#fff1f2" />
                      <StatTile icon={<ShowChartIcon />} label="Average" value={`${summary.avg}%`} color="#ea580c" bg="#fff7ed" />
                    </Box>
                  )}

                  {/* Bar chart */}
                  <Box sx={{ pt: 1, pb: 1, border: "1px solid #e2e8f0", borderRadius: R, p: 2, bgcolor: "#fcfdff" }}>
                    <Box sx={{ position: "relative", pl: 5.5, pr: 1, overflowX: "auto" }}>
                      <Box sx={{ minWidth: Math.max(420, series.length * 110), position: "relative", height: 250 }}>
                        {yTicks.map((tick) => (
                          <Box
                            key={tick}
                            sx={{
                              position: "absolute",
                              left: 0,
                              right: 0,
                              bottom: `${tick}%`,
                              borderBottom: tick === 0 ? "1px solid #94a3b8" : "1px dashed #e2e8f0",
                            }}
                          >
                            <Typography
                              sx={{
                                position: "absolute",
                                left: -40,
                                bottom: -8,
                                color: "#64748b",
                                fontWeight: 600,
                                fontSize: "0.66rem",
                                width: 34,
                                textAlign: "right",
                              }}
                            >
                              {tick}%
                            </Typography>
                          </Box>
                        ))}

                        <Box
                          sx={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "flex-end",
                            justifyContent: "space-around",
                            px: 2,
                          }}
                        >
                          {series.map((item, idx) => {
                            const pct = Math.min(100, Math.max(0, Number(item.percentage || 0)));
                            return (
                              <Tooltip
                                key={item.examType}
                                title={`${item.examType}: ${pct}%${item.gpa ? ` (GPA: ${item.gpa})` : ""}`}
                                arrow
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "flex-end",
                                    height: "100%",
                                    minWidth: 64,
                                    cursor: "default",
                                    "&:hover .bar": { filter: "brightness(1.08)", transform: "scaleX(1.08)" },
                                  }}
                                >
                                  <Typography sx={{ fontWeight: 800, color: "#0f172a", fontSize: "0.72rem", mb: 0.4 }}>
                                    {pct}%
                                  </Typography>
                                  <Box
                                    className="bar"
                                    sx={{
                                      width: { xs: 26, md: 34 },
                                      height: `${pct}%`,
                                      minHeight: pct > 0 ? 6 : 2,
                                      background: barGradient(idx),
                                      borderRadius: "3px 3px 0 0",
                                      boxShadow: "0 4px 10px rgba(15, 23, 42, 0.12)",
                                      transition: "height .4s ease, transform .15s ease, filter .15s ease",
                                    }}
                                  />
                                </Box>
                              </Tooltip>
                            );
                          })}
                        </Box>
                      </Box>

                      {/* X-axis labels */}
                      <Box
                        sx={{
                          minWidth: Math.max(420, series.length * 110),
                          display: "flex",
                          justifyContent: "space-around",
                          px: 2,
                          pt: 1,
                        }}
                      >
                        {series.map((item, idx) => (
                          <Box key={item.examType} sx={{ minWidth: 64, textAlign: "center" }}>
                            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                              <Box sx={{ width: 8, height: 8, borderRadius: "2px", background: barGradient(idx) }} />
                              <Typography sx={{ fontWeight: 700, color: "#334155", fontSize: "0.72rem" }}>
                                {item.examType}
                              </Typography>
                            </Box>
                            {item.gpa ? (
                              <Typography sx={{ fontSize: "0.66rem", color: "#64748b" }}>GPA {item.gpa}</Typography>
                            ) : null}
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                </>
              )}
            </Box>
          )}
        </Box>
      </Paper>

      {/* Enter Marks dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "6px" } }}>
        <Box component="form" onSubmit={handleSubmitMarks}>
          <Box sx={{ height: 4, background: "linear-gradient(90deg,#f97316,#db2777,#4f46e5)" }} />
          <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 800, color: "#0f172a", fontSize: "0.95rem", py: 1.5 }}>
            <span>Enter Student Marks</span>
            <IconButton size="small" onClick={() => setOpen(false)}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, mb: 1.5 }}>
              <Box>
                <Label color="#4f46e5" required>Class</Label>
                <FormControl fullWidth size="small">
                  <Select
                    displayEmpty
                    value={formClassId}
                    onChange={(e) => {
                      setFormClassId(e.target.value);
                      setFormStudentId("");
                      setFormStudentSearch("");
                      setFormSelectedStudent(null);
                    }}
                    sx={fieldSx("#4f46e5")}
                    renderValue={(sel) => (sel ? classNameOf(classes.find((c) => classIdOf(c) === sel) || {}) || "Select Class" : placeholder("Select Class"))}
                  >
                    <MenuItem value="" disabled sx={menuItemSx}>Select Class</MenuItem>
                    {classes.map((c) => (
                      <MenuItem key={classIdOf(c)} value={classIdOf(c)} sx={menuItemSx}>{classNameOf(c)}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Label color="#0d9488" required>Section</Label>
                <FormControl fullWidth size="small">
                  <Select
                    displayEmpty
                    value={formSection}
                    onChange={(e) => {
                      setFormSection(e.target.value);
                      setFormStudentId("");
                      setFormStudentSearch("");
                      setFormSelectedStudent(null);
                    }}
                    sx={fieldSx("#0d9488")}
                    renderValue={(sel) => sel || placeholder("Select Section")}
                  >
                    <MenuItem value="" disabled sx={menuItemSx}>Select Section</MenuItem>
                    {sections.map((sec) => (
                      <MenuItem key={sec} value={sec} sx={menuItemSx}>{sec}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            <Box sx={{ mb: 1.5 }}>
              <Label color="#db2777" required>Student</Label>
              <Autocomplete
                fullWidth
                size="small"
                options={filteredFormStudents}
                value={formSelectedStudent}
                inputValue={formStudentSearch}
                loading={formStudentResults.loading}
                filterOptions={(options) => options}
                getOptionLabel={studentLabel}
                isOptionEqualToValue={(option, value) => option?._id === value?._id}
                onInputChange={(_, value, reason) => {
                  if (reason === "input" || reason === "clear") {
                    setFormStudentSearch(value);
                    setFormStudentId("");
                    setFormSelectedStudent(null);
                  }
                }}
                onChange={(_, value) => {
                  setFormSelectedStudent(value);
                  setFormStudentId(value?._id || "");
                  setFormStudentSearch(value ? studentLabel(value) : "");
                }}
                noOptionsText={formStudentSearch ? "No matching students" : "No students found"}
                loadingText="Loading students..."
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select or search student" sx={textFieldSx("#db2777")} />
                )}
              />
            </Box>

            <Box sx={{ mb: 1.5 }}>
              <Label color="#ea580c" required>Exam Type</Label>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={formExamType}
                  onChange={(e) => setFormExamType(e.target.value)}
                  sx={fieldSx("#ea580c")}
                  renderValue={(sel) => sel || placeholder("Select Exam Type")}
                >
                  <MenuItem value="" disabled sx={menuItemSx}>Select Exam Type</MenuItem>
                  {examTypes.map((et) => (
                    <MenuItem key={et} value={et} sx={menuItemSx}>{et}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
              <Box>
                <Label color="#16a34a" required>Total Marks (%)</Label>
                <TextField
                  type="number"
                  size="small"
                  fullWidth
                  inputProps={{ min: 0, max: 100 }}
                  placeholder="0 - 100"
                  value={formTotalMarks}
                  onChange={(e) => setFormTotalMarks(e.target.value)}
                  sx={textFieldSx("#16a34a")}
                />
              </Box>
              <Box>
                <Label color="#7c3aed">GPA (optional)</Label>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="GPA"
                  value={formGpa}
                  onChange={(e) => setFormGpa(e.target.value)}
                  sx={textFieldSx("#7c3aed")}
                />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button onClick={() => setOpen(false)} variant="outlined" color="inherit" sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem" }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                borderRadius: R,
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "none",
                background: "linear-gradient(135deg, #f97316, #db2777)",
                "&:hover": { filter: "brightness(.95)", boxShadow: "none" },
              }}
            >
              {saving ? "Submitting..." : "Submit Marks"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((p) => ({ ...p, open: false }))} sx={{ borderRadius: R, fontSize: "0.8rem" }}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}