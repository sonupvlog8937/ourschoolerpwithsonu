import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SearchIcon from "@mui/icons-material/Search";
import UploadIcon from "@mui/icons-material/Upload";
import {
  fetchExam,
  fetchExamOptions,
  fetchExamStudents,
  importExamMarks,
} from "../../../state/examSlice";
import { ExamNotices, getCurrentAcademicSession } from "./examShared";

const RESOURCE = "marks";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

// Design tokens
const R = "3px";
const C = {
  indigo: "#6366f1",
  teal: "#0d9488",
  amber: "#f59e0b",
  pink: "#ec4899",
  orange: "#f97316",
  text: "#1e293b",
  muted: "#64748b",
  line: "#e2e8f0",
};
const EASE = "all .18s ease";

/* ---------- Small UI helpers ---------- */

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12.5,
    bgcolor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: C.line },
    "&:hover fieldset": { borderColor: "#a5b4fc" },
    "&.Mui-focused fieldset": { borderColor: C.indigo, borderWidth: "1px" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,0.12)" },
  },
  "& .MuiOutlinedInput-input": { py: "7px", px: "10px" },
};

const menuItemSx = { fontSize: 12.5, minHeight: 32 };

function Field({ label, color = C.indigo, children }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color, mb: 0.4, letterSpacing: 0.2 }}>{label}</Typography>
      {children}
    </Box>
  );
}

function SelectField({ label, color, value, onChange, placeholder, options }) {
  return (
    <Field label={label} color={color}>
      <TextField
        select
        fullWidth
        size="small"
        value={value}
        onChange={onChange}
        sx={fieldSx}
        SelectProps={{ displayEmpty: true, MenuProps: { PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } } }}
      >
        <MenuItem value="" sx={{ ...menuItemSx, color: "#94a3b8" }}>
          {placeholder}
        </MenuItem>
        {options.map((o) => (
          <MenuItem key={o.value} value={o.value} sx={menuItemSx}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>
    </Field>
  );
}

function Section({ step, color, title, hint, action, children }) {
  return (
    <Paper
      elevation={0}
      sx={{
        mb: 1.5,
        bgcolor: "#fff",
        border: `1px solid ${color}33`,
        borderTop: `3px solid ${color}`,
        borderRadius: R,
        overflow: "hidden",
        boxShadow: "0 1px 6px rgba(15,23,42,0.05)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: "wrap",
          px: 1.5,
          py: 0.9,
          bgcolor: `${color}12`,
          borderBottom: `1px solid ${color}22`,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 20,
              height: 20,
              bgcolor: color,
              color: "#fff",
              fontSize: 11,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "2px",
            }}
          >
            {step}
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.text, lineHeight: 1.2 }}>{title}</Typography>
            {hint ? <Typography sx={{ fontSize: 10.5, color: C.muted, lineHeight: 1.3 }}>{hint}</Typography> : null}
          </Box>
        </Stack>
        {action}
      </Box>
      <Box sx={{ p: 1.5 }}>{children}</Box>
    </Paper>
  );
}

const actionBtnSx = (from, to) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  textTransform: "none",
  fontSize: 12,
  fontWeight: 600,
  borderRadius: R,
  boxShadow: "none",
  px: 1.5,
  transition: EASE,
  "&:hover": { boxShadow: `0 3px 10px ${from}55`, transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
});

const outlineBtnSx = (color, bg) => ({
  textTransform: "none",
  fontSize: 12,
  fontWeight: 600,
  borderRadius: R,
  px: 1.5,
  color,
  borderColor: `${color}66`,
  bgcolor: bg,
  transition: EASE,
  "&:hover": { borderColor: color, bgcolor: bg, transform: "translateY(-1px)" },
});

const pageSx = {
  minHeight: "100vh",
  width: "100%",
  overflowX: "hidden",
  background: "linear-gradient(160deg,#eef2ff 0%,#f8fafc 45%,#fff7ed 100%)",
  p: { xs: 1, sm: 1.5, md: 2 },
};

const bannerSx = {
  mb: 1.5,
  px: 1.5,
  py: 1,
  color: "#fff",
  borderRadius: R,
  background: "linear-gradient(90deg,#6366f1,#8b5cf6 40%,#ec4899 75%,#f59e0b)",
  boxShadow: "0 4px 14px rgba(99,102,241,0.25)",
};

const chipSx = (color) => ({
  display: "inline-block",
  px: 0.9,
  py: 0.15,
  fontSize: 10.5,
  fontWeight: 700,
  borderRadius: "2px",
  color,
  bgcolor: `${color}18`,
  border: `1px solid ${color}44`,
});

export default function ExamMarks() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const options = useSelector((s) => s.exam?.options || {});
  const schedules = useSelector((s) => s.exam?.byResource?.schedule || []);
  const examSystems = useSelector((s) => s.exam?.byResource?.system || []);
  const gradingSystems = useSelector((s) => s.exam?.byResource?.["grading-system"] || []);
  const marksList = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [filters, setFilters] = useState({ classId: "", section: "", examType: "" });
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null); // { subjectName, maxMarks }
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [grid, setGrid] = useState({}); // grid[studentId] = { present, marks }
  const [studentFilter, setStudentFilter] = useState("");
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    dispatch(fetchExamOptions());
    dispatch(fetchExam("schedule"));
    dispatch(fetchExam("system"));
    dispatch(fetchExam("grading-system"));
    dispatch(fetchExam(RESOURCE));
  }, [dispatch]);

  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const examTypeOptions = useMemo(() => options?.examTypes || [], [options]);
  const allSubjects = useMemo(() => options?.subjects || [], [options]);
  const defaultSession = getCurrentAcademicSession(options, allMasterSettings);

  const classLabel = useMemo(
    () => classOptions.find((c) => c.value === filters.classId)?.label || "",
    [classOptions, filters.classId]
  );

  const subjectsList = useMemo(() => {
    if (!classLabel) return [];
    const matchedSch = (schedules || []).filter((sch) => {
      if (sch.status === "Inactive") return false;
      if (sch.className !== classLabel) return false;
      if (filters.section && sch.section && sch.section !== filters.section) return false;
      if (filters.examType && sch.examType !== filters.examType && sch.examName !== filters.examType) return false;
      return true;
    });
    const bySubj = new Map();
    matchedSch.forEach((sch) =>
      (sch.subjects || []).forEach((s) => {
        if (s.subjectName && !bySubj.has(s.subjectName)) {
          bySubj.set(s.subjectName, { subjectName: s.subjectName, maxMarks: Number(s.maxMarks) || 100 });
        }
      })
    );
    if (bySubj.size > 0) return Array.from(bySubj.values());

    const sys = (examSystems || []).find(
      (s) => s.className === classLabel || (s.classAssignments || []).some((a) => a.className === classLabel)
    );
    if (sys) {
      const subs = sys.subjects?.length
        ? sys.subjects
        : (sys.subjectAssignments || []).filter((a) => a.enabled !== false);
      subs.forEach((s) => {
        if (s.subjectName && !bySubj.has(s.subjectName)) {
          bySubj.set(s.subjectName, { subjectName: s.subjectName, maxMarks: Number(s.maxMarks) || 100 });
        }
      });
    }
    if (bySubj.size > 0) return Array.from(bySubj.values());

    const cls = classOptions.find((c) => c.value === filters.classId);
    if (cls?.subjectIds?.length) {
      allSubjects
        .filter((s) => cls.subjectIds.includes(s.id))
        .forEach((s) => bySubj.set(s.label, { subjectName: s.label, maxMarks: 100 }));
    }
    return Array.from(bySubj.values());
  }, [schedules, examSystems, classOptions, allSubjects, classLabel, filters.classId, filters.section, filters.examType]);

  const gradeBands = useMemo(() => {
    const sys = (examSystems || []).find(
      (s) => s.className === classLabel || (s.classAssignments || []).some((a) => a.className === classLabel)
    );
    const gs =
      (gradingSystems || []).find((g) => sys?.gradingSystemId && String(g._id) === String(sys.gradingSystemId)) ||
      (gradingSystems || []).find((g) => sys?.gradingSystem && g.name === sys.gradingSystem) ||
      gradingSystems?.[0];
    return (gs?.grades || []).slice().sort((a, b) => (b.minPercentage ?? 0) - (a.minPercentage ?? 0));
  }, [examSystems, gradingSystems, classLabel]);

  const gradeForPct = (pct) => {
    const band = gradeBands.find((g) => pct >= (g.minPercentage ?? 0));
    return band?.grade || "";
  };

  const setFilter = (key) => (e) => setFilters((p) => ({ ...p, [key]: e.target.value }));

  const handleSearch = () => {
    setErrMsg("");
    setMsg("");
    if (!filters.classId || !filters.section || !filters.examType) {
      setErrMsg("Please select Class, Section, and Exam Type.");
      return;
    }
    setSelectedSubject(null);
    setHasSearched(true);
  };

  const onEnterSearch = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const openSubjectMarks = async (subj) => {
    setErrMsg("");
    setMsg("");
    setStudentFilter("");
    setSelectedSubject(subj);
    setStudentsLoading(true);
    try {
      const [list, freshMarks] = await Promise.all([
        dispatch(fetchExamStudents({ classId: filters.classId, section: filters.section })).unwrap(),
        dispatch(fetchExam(RESOURCE)).unwrap().catch(() => null),
      ]);
      const studentArr = Array.isArray(list) ? list : [];
      setStudents(studentArr);

      const docs = freshMarks?.records || marksList || [];
      const norm = (v) => String(v || "").trim().toLowerCase();
      const targetSub = norm(subj.subjectName);
      const init = {};
      studentArr.forEach((stu) => {
        const stuAdm = String(stu.admissionNo || "").trim();
        const existing = docs.find(
          (m) =>
            norm(m.subject) === targetSub &&
            ((stuAdm && String(m.admissionNo || "").trim() === stuAdm) ||
              (stu.value && String(m.studentId) === String(stu.value))) &&
            (!filters.examType ||
              m.examType === filters.examType ||
              m.examName?.includes(filters.examType))
        );
        const isAbsent = Boolean(existing?.isAbsent || existing?.grade === "AB");
        init[stu.value] = {
          present: existing ? !isAbsent : true,
          marks: existing ? (isAbsent ? "0" : String(existing.obtainedMarks ?? "")) : "",
        };
      });
      setGrid(init);
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Unable to load students.");
    } finally {
      setStudentsLoading(false);
    }
  };

  const effectiveExamName = `${classLabel} - ${filters.examType}`;

  const handleSubmitMarks = async () => {
    setErrMsg("");
    setMsg("");
    if (!selectedSubject) return;
    const rows = [];
    students.forEach((stu) => {
      const cell = grid[stu.value];
      if (!cell) return;
      if (cell.present && (cell.marks === "" || cell.marks === undefined)) return;
      rows.push({
        studentId: stu.value,
        studentName: stu.studentName || stu.label,
        admissionNo: stu.admissionNo,
        rollNumber: stu.rollNumber,
        subject: selectedSubject.subjectName,
        maxMarks: selectedSubject.maxMarks,
        obtainedMarks: cell.present ? Number(cell.marks) || 0 : 0,
        isAbsent: !cell.present,
        examType: filters.examType,
        examName: effectiveExamName,
      });
    });
    if (!rows.length) {
      setErrMsg("Enter marks for at least one student.");
      return;
    }
    try {
      const res = await dispatch(
        importExamMarks({
          className: classLabel,
          section: filters.section,
          examType: filters.examType,
          examName: effectiveExamName,
          session: defaultSession,
          rows,
        })
      ).unwrap();
      setMsg(res?.message || "Marks submitted successfully.");
      dispatch(fetchExam(RESOURCE));
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Failed to submit marks.");
    }
  };

  const handleUploadExcel = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedSubject) return;
    setErrMsg("");
    setMsg("");
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
      const next = { ...grid };
      let matched = 0;
      rows.forEach((r) => {
        const adm = String(r["Admission NO"] || r["Admission No"] || r.admissionNo || "").trim();
        const roll = String(r["Roll No"] || r["Roll NO"] || r.rollNumber || "").trim();
        const raw = String(r[selectedSubject.subjectName] ?? r.Marks ?? r.marks ?? "").trim();
        if (raw === "") return;
        const stu = students.find((s) => (adm && s.admissionNo === adm) || (roll && String(s.rollNumber) === roll));
        if (stu) {
          const isAb = raw.toUpperCase() === "AB";
          next[stu.value] = { present: !isAb, marks: isAb ? "0" : raw };
          matched += 1;
        }
      });
      setGrid(next);
      setMsg(`Loaded marks for ${matched} student(s) from Excel. Click Submit Marks to save.`);
    } catch (err) {
      setErrMsg("Unable to parse Excel file.");
    }
  };

  // Counters for the entry view
  const stats = useMemo(() => {
    let filled = 0;
    let absent = 0;
    students.forEach((s) => {
      const c = grid[s.value];
      if (!c) return;
      if (!c.present) absent += 1;
      else if (c.marks !== "" && c.marks !== undefined) filled += 1;
    });
    return { filled, absent };
  }, [students, grid]);

  const visibleStudents = useMemo(() => {
    const q = studentFilter.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.studentName, s.label, s.rollNumber, s.username, s.admissionNo]
        .filter((v) => v !== undefined && v !== null)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [students, studentFilter]);

  const headCellSx = {
    fontWeight: 700,
    fontSize: 11.5,
    color: "#fff",
    py: 0.9,
    whiteSpace: "nowrap",
    background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
    borderBottom: "none",
  };

  /* ======================= MARKS ENTRY VIEW ======================= */
  if (selectedSubject) {
    const subjIdx = subjectsList.findIndex((s) => s.subjectName === selectedSubject.subjectName);
    const subjColor = ACCENTS[Math.max(0, subjIdx) % ACCENTS.length];
    return (
      <Box sx={pageSx}>
        <Box sx={{ ...bannerSx, background: `linear-gradient(90deg,${subjColor},#8b5cf6 55%,#ec4899)` }}>
          <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>
            Add Exam Marks — {selectedSubject.subjectName}
          </Typography>
          <Typography sx={{ fontSize: 11, opacity: 0.92 }}>
            {[filters.examType, classLabel, `Section ${filters.section}`, `Max marks ${selectedSubject.maxMarks}`].join("  ·  ")}
          </Typography>
        </Box>

        <Section
          step={2}
          color={subjColor}
          title="Enter marks"
          hint={`${students.length} student(s) · ${stats.filled} entered · ${stats.absent} absent · untick the box for Absent`}
          action={
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
                onClick={() => setSelectedSubject(null)}
                sx={outlineBtnSx("#334155", "#fff")}
              >
                Back
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<UploadIcon sx={{ fontSize: 15 }} />}
                onClick={() => fileRef.current?.click()}
                sx={outlineBtnSx("#16a34a", "#f0fdf4")}
              >
                Upload Excel
              </Button>
              <input ref={fileRef} type="file" hidden accept=".xlsx,.xls,.csv" onChange={handleUploadExcel} />
              <Button
                size="small"
                variant="contained"
                disabled={saving || studentsLoading}
                onClick={handleSubmitMarks}
                startIcon={saving ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <SaveOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={actionBtnSx("#f97316", "#ea580c")}
              >
                {saving ? "Submitting..." : "Submit Marks"}
              </Button>
            </Stack>
          }
        >
          {errMsg ? <Alert severity="error" sx={{ mb: 1.25, fontSize: 12, py: 0, borderRadius: R }}>{errMsg}</Alert> : null}
          {msg ? (
            <Alert severity="success" sx={{ mb: 1.25, fontSize: 12, py: 0, borderRadius: R }} onClose={() => setMsg("")}>
              {msg}
            </Alert>
          ) : null}

          {studentsLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress size={26} sx={{ color: subjColor }} />
            </Box>
          ) : (
            <>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }} sx={{ mb: 1.25 }}>
                <Box sx={{ width: { xs: "100%", sm: 280 } }}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Find student by name, roll no..."
                    value={studentFilter}
                    onChange={(e) => setStudentFilter(e.target.value)}
                    sx={fieldSx}
                  />
                </Box>
                <Box component="span" sx={chipSx(C.teal)}>{stats.filled}/{students.length} entered</Box>
                <Box component="span" sx={chipSx("#e11d48")}>{stats.absent} absent</Box>
                <Box component="span" sx={chipSx(C.amber)}>{filters.examType}</Box>
              </Stack>

              <TableContainer
                component={Paper}
                elevation={0}
                sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto", maxHeight: 520 }}
              >
                <Table size="small" stickyHeader sx={{ minWidth: 720 }}>
                  <TableHead>
                    <TableRow>
                      {["S.No.", "Username", "Name", "Admission No.", "Roll No."].map((h) => (
                        <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                      ))}
                      <TableCell sx={{ ...headCellSx, background: subjColor, minWidth: 190 }}>
                        {selectedSubject.subjectName} (MM {selectedSubject.maxMarks})
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleStudents.length > 0 ? (
                      visibleStudents.map((stu, idx) => {
                        const cell = grid[stu.value] || { present: true, marks: "" };
                        const studentId = stu.value || stu._id || stu.studentId;
                        const hasMarks = cell.present && cell.marks !== "";
                        const pct =
                          selectedSubject.maxMarks > 0 && hasMarks
                            ? (Number(cell.marks) / selectedSubject.maxMarks) * 100
                            : null;
                        const g = pct !== null ? gradeForPct(pct) : "";
                        const over = hasMarks && Number(cell.marks) > selectedSubject.maxMarks;
                        const dot = ACCENTS[idx % ACCENTS.length];
                        // original position in the full class list, so S.No. stays stable while filtering
                        const sno = students.indexOf(stu) + 1;
                        return (
                          <TableRow
                            key={stu.value}
                            hover
                            sx={{
                              transition: EASE,
                              "& td": { borderBottom: "1px solid #f1f5f9" },
                              "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                              "&:hover": { bgcolor: "#eef2ff !important" },
                            }}
                          >
                            <TableCell sx={{ fontSize: 11.5, color: C.muted }}>{sno}</TableCell>
                            <TableCell sx={{ fontSize: 11.5, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{stu.username || "-"}</TableCell>
                            <TableCell sx={{ fontSize: 11.5, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                <Box sx={{ width: 7, height: 7, borderRadius: "1px", bgcolor: dot, flexShrink: 0 }} />
                                <Box
                                  component="button"
                                  type="button"
                                  disabled={!studentId}
                                  onClick={() => navigate(`/school/students/admission/view/${studentId}`)}
                                  sx={{
                                    border: 0,
                                    p: 0,
                                    bgcolor: "transparent",
                                    color: "inherit",
                                    font: "inherit",
                                    fontWeight: "inherit",
                                    textAlign: "left",
                                    cursor: studentId ? "pointer" : "default",
                                    "&:hover": studentId ? { textDecoration: "underline", color: "#4f46e5" } : {},
                                    "&:disabled": { color: "inherit" },
                                  }}
                                >
                                  {stu.studentName || stu.label}
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>{stu.admissionNo || "-"}</TableCell>
                            <TableCell sx={{ fontSize: 11.5 }}>{stu.rollNumber || "-"}</TableCell>
                            <TableCell sx={{ bgcolor: `${subjColor}0a` }}>
                              <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="nowrap">
                                <Checkbox
                                  size="small"
                                  checked={Boolean(cell.present)}
                                  onChange={(e) =>
                                    setGrid((p) => ({
                                      ...p,
                                      [stu.value]: {
                                        present: e.target.checked,
                                        marks: e.target.checked ? cell.marks : "0",
                                      },
                                    }))
                                  }
                                  sx={{ p: 0.25, color: "#94a3b8", "&.Mui-checked": { color: subjColor }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                                />
                                <TextField
                                  size="small"
                                  type="number"
                                  disabled={!cell.present}
                                  error={over}
                                  value={cell.present ? cell.marks : "0"}
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) =>
                                    setGrid((p) => ({
                                      ...p,
                                      [stu.value]: { ...cell, marks: e.target.value },
                                    }))
                                  }
                                  inputProps={{ min: 0, max: selectedSubject.maxMarks, style: { padding: "3px 6px", fontSize: 12, width: 60 } }}
                                  sx={{
                                    "& .MuiOutlinedInput-root": {
                                      borderRadius: R,
                                      bgcolor: cell.present ? "#fff" : "#f1f5f9",
                                      transition: EASE,
                                      "& fieldset": { borderColor: C.line },
                                      "&.Mui-focused fieldset": { borderColor: subjColor, borderWidth: "1px" },
                                    },
                                  }}
                                />
                                {cell.present && g ? (
                                  <Box component="span" sx={{ px: 0.6, fontSize: 11, fontWeight: 700, borderRadius: "2px", color: "#0f766e", bgcolor: "#ccfbf1" }}>
                                    {g}
                                  </Box>
                                ) : null}
                                {!cell.present ? (
                                  <Box component="span" sx={{ px: 0.6, fontSize: 10.5, fontWeight: 700, color: "#be123c", bgcolor: "#ffe4e6", borderRadius: "2px" }}>
                                    AB
                                  </Box>
                                ) : null}
                                {over ? (
                                  <Typography sx={{ fontSize: 10.5, color: "#be123c" }}>max {selectedSubject.maxMarks}</Typography>
                                ) : null}
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 5, color: "#94a3b8", border: "none" }}>
                          <Stack alignItems="center" spacing={0.75}>
                            <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                            <Typography sx={{ fontSize: 12 }}>No students found</Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1.5 }}>
                <Button
                  variant="contained"
                  disabled={saving}
                  onClick={handleSubmitMarks}
                  startIcon={saving ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <SaveOutlinedIcon sx={{ fontSize: 15 }} />}
                  sx={{ ...actionBtnSx("#f97316", "#ea580c"), px: 3 }}
                >
                  {saving ? "Submitting..." : "Submit Marks"}
                </Button>
              </Box>
            </>
          )}
        </Section>

        <ExamNotices error={error} success={success} dispatch={dispatch} />
      </Box>
    );
  }

  /* ======================= SUBJECT SELECTION VIEW ======================= */
  return (
    <Box sx={pageSx}>
      <Box sx={bannerSx}>
        <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Exam Marks</Typography>
        <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
          Choose class, section and exam, then open a subject to enter marks
        </Typography>
      </Box>

      <Section step={1} color={C.indigo} title="Select exam" hint="Class, Section and Exam Type are required (press Enter to search)">
        <Box
          onKeyDown={onEnterSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr auto" },
            gap: 1.25,
            alignItems: "end",
          }}
        >
          <SelectField label="Class *" color={C.teal} placeholder="Select Class" value={filters.classId} onChange={setFilter("classId")} options={classOptions} />
          <SelectField label="Section *" color={C.amber} placeholder="Select Section" value={filters.section} onChange={setFilter("section")} options={sectionOptions} />
          <SelectField label="Exam Type *" color={C.pink} placeholder="Select Exam Type" value={filters.examType} onChange={setFilter("examType")} options={examTypeOptions} />
          <Button
            variant="contained"
            onClick={handleSearch}
            startIcon={<SearchIcon sx={{ fontSize: 16 }} />}
            sx={{ ...actionBtnSx(C.orange, C.amber), height: 34, minWidth: 110 }}
          >
            Search
          </Button>
        </Box>
      </Section>

      {errMsg ? <Alert severity="error" sx={{ mb: 1.5, fontSize: 12, py: 0, borderRadius: R }}>{errMsg}</Alert> : null}

      <Section
        step={2}
        color={C.teal}
        title="Pick a subject"
        hint={hasSearched && subjectsList.length ? `${subjectsList.length} subject(s) · click one to enter marks` : "Search above to see subjects"}
      >
        {!hasSearched ? (
          <Stack alignItems="center" spacing={0.75} sx={{ py: 4, color: "#94a3b8" }}>
            <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
            <Typography sx={{ fontSize: 12 }}>Select class, section and exam type, then click Search</Typography>
          </Stack>
        ) : subjectsList.length === 0 ? (
          <Stack alignItems="center" spacing={0.75} sx={{ py: 4, color: "#94a3b8" }}>
            <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
            <Typography sx={{ fontSize: 12 }}>No subjects found for this class</Typography>
          </Stack>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)", md: "repeat(5, 1fr)" },
              gap: 1.25,
            }}
          >
            {subjectsList.map((subj, idx) => {
              const color = ACCENTS[idx % ACCENTS.length];
              return (
                <Box
                  key={subj.subjectName}
                  role="button"
                  tabIndex={0}
                  onClick={() => openSubjectMarks(subj)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openSubjectMarks(subj);
                    }
                  }}
                  sx={{
                    cursor: "pointer",
                    px: 1.25,
                    py: 1,
                    borderRadius: R,
                    border: `1px solid ${color}44`,
                    borderLeft: `4px solid ${color}`,
                    bgcolor: `${color}10`,
                    transition: EASE,
                    outline: "none",
                    "&:hover, &:focus-visible": {
                      bgcolor: `${color}22`,
                      transform: "translateY(-2px)",
                      boxShadow: `0 4px 12px ${color}33`,
                    },
                  }}
                >
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.text, lineHeight: 1.25 }}>{subj.subjectName}</Typography>
                  <Typography sx={{ fontSize: 10.5, color }}>Max marks {subj.maxMarks}</Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Section>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}