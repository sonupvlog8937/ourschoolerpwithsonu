import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Grid, LinearProgress, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { keyframes } from "@mui/system";
import { Save, People, MenuBook, Search, ArrowBack, Refresh as RefreshIcon, KeyboardArrowDown } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  ExamNotices, ExamPageShell,
  FSelect, useExamResource,
} from "./examShared";
import {
  fetchExam, fetchExamStudents, saveSubjectRemarksBulk,
} from "../../../state/examSlice";

const RESOURCE = "subject-remarks";
const PAGE_SIZE = 50;

/* ------------------------------------------------------------------ */
/* Animations                                                          */
/* ------------------------------------------------------------------ */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;
const slideLeft = keyframes`
  from { opacity: 0; transform: translateX(-12px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const popIn = keyframes`
  0%   { opacity: 0; transform: scale(.94); }
  100% { opacity: 1; transform: scale(1); }
`;
const flow = keyframes`
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
`;

/* ------------------------------------------------------------------ */
/* Colors / shared styles                                              */
/* ------------------------------------------------------------------ */
const PALETTE = [
  { c: "#0ea5e9", bg: "#f0f9ff" }, // sky
  { c: "#8b5cf6", bg: "#f5f3ff" }, // violet
  { c: "#f59e0b", bg: "#fffbeb" }, // amber
  { c: "#10b981", bg: "#ecfdf5" }, // emerald
  { c: "#ef4444", bg: "#fef2f2" }, // red
  { c: "#ec4899", bg: "#fdf2f8" }, // pink
  { c: "#14b8a6", bg: "#f0fdfa" }, // teal
  { c: "#6366f1", bg: "#eef2ff" }, // indigo
];
const FILTER_COLORS = [PALETTE[0], PALETTE[1], PALETTE[2], PALETTE[3]];

const RAINBOW = "linear-gradient(90deg,#0ea5e9,#8b5cf6,#ec4899,#f59e0b,#10b981,#0ea5e9)";
const R = "3px"; // common small radius

const EASE = "cubic-bezier(.22,.61,.36,1)";

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 11, borderRadius: "2px", background: "#fff", transition: `all .25s ${EASE}` },
  "& .MuiInputLabel-root": { fontSize: 11 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0", transition: "border-color .25s" },
  "& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#8b5cf6" },
  "& .MuiInputBase-root.Mui-focused": { boxShadow: "0 0 0 3px rgba(139,92,246,.14)" },
  "& .MuiInputBase-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#8b5cf6", borderWidth: 1 },
};

const thSx = {
  fontWeight: 700, fontSize: 10.5, color: "#fff", whiteSpace: "nowrap", borderBottom: "none", py: 0.9,
};
const tdSx = { fontSize: 11, color: "#0f172a", borderBottom: "1px solid #eef2f7", py: 0.6 };

const cardSx = (delay = 0) => ({
  mb: 1.5,
  borderRadius: R,
  border: "1px solid #e2e8f0",
  boxShadow: "0 1px 2px rgba(15,23,42,.04), 0 6px 18px rgba(99,102,241,.07)",
  position: "relative",
  overflow: "hidden",
  background: "#fff",
  animation: `${fadeUp} .45s ${EASE} both`,
  animationDelay: `${delay}ms`,
  transition: `box-shadow .3s ${EASE}`,
  "&:hover": { boxShadow: "0 1px 2px rgba(15,23,42,.05), 0 10px 26px rgba(99,102,241,.13)" },
  "&::before": {
    content: '""', position: "absolute", top: 0, left: 0, right: 0, height: 3,
    background: RAINBOW, backgroundSize: "200% 100%", animation: `${flow} 6s linear infinite`,
  },
});

const filterWrapSx = (col) => ({
  position: "relative",
  width: { xs: "calc(50% - 6px)", sm: 170 },
  flexShrink: 0,
  borderLeft: `3px solid ${col.c}`,
  background: col.bg,
  borderRadius: "2px",
  transition: `transform .25s ${EASE}, box-shadow .25s ${EASE}`,
  "&:hover": { transform: "translateY(-1px)", boxShadow: `0 4px 12px ${col.c}33` },
  "& .MuiInputBase-root": { fontSize: 11, borderRadius: "2px", background: "transparent" },
  "& .MuiInputLabel-root": { fontSize: 11, color: col.c },
  "& .MuiInputLabel-root.Mui-focused": { color: col.c },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: `${col.c}44`, borderLeft: "none", transition: "border-color .25s" },
  "& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: col.c },
  "& .MuiInputBase-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: col.c, borderWidth: 1 },
  "& .MuiInputBase-input": { fontSize: 11, pr: "28px !important" },
  // native icon hide — custom dropdown icon neeche lagaya hai
  "& .MuiSelect-icon, & .MuiAutocomplete-popupIndicator": { display: "none" },
  "& .MuiAutocomplete-endAdornment": { right: 24 },
  "& .dd-icon": {
    position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", fontSize: 17, color: col.c,
    pointerEvents: "none", transition: `transform .25s ${EASE}`,
  },
  "&:focus-within .dd-icon": { transform: "translateY(-50%) rotate(180deg)" },
});

const primaryBtnSx = {
  textTransform: "none", fontSize: 11, fontWeight: 600, borderRadius: "2px", py: 0.85,
  background: "linear-gradient(135deg,#0d9488,#0ea5e9)",
  boxShadow: "0 3px 10px rgba(13,148,136,.28)",
  transition: `all .25s ${EASE}`,
  "&:hover": { background: "linear-gradient(135deg,#0f766e,#0284c7)", transform: "translateY(-1px)", boxShadow: "0 6px 16px rgba(13,148,136,.38)" },
  "&:active": { transform: "translateY(0)" },
  "&.Mui-disabled": { opacity: 0.6, color: "#fff" },
};

const alertSx = { mt: 1, fontSize: 11, borderRadius: "2px", py: 0.2, animation: `${popIn} .3s ${EASE} both` };

export default function SubjectRemarks() {
  const { records, error, success, optionList, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const examSystems = useSelector((s) => s.exam.byResource?.system || []);
  const schedules = useSelector((s) => s.exam.byResource?.schedule || []);
  const allRemarkDocs = useSelector((s) => s.exam.byResource?.["subject-remarks-all"] || []);

  // bulk remarks entry state
  const [filters, setFilters] = useState({ className: "", section: "", term: "", examType: "" });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [grid, setGrid] = useState({}); // {studentId: remark}
  const [submitError, setSubmitError] = useState("");
  const [submitMsg, setSubmitMsg] = useState("");
  const [bulkSaving, setBulkSaving] = useState(false);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    reduxDispatch(fetchExam("schedule"));
    reduxDispatch(fetchExam("system"));
    reduxDispatch(fetchExam("subject-remarks-all"));
  }, [reduxDispatch]);

  useEffect(() => {
    setStudents([]); setGrid({}); setSelectedSubject(""); setVisibleCount(PAGE_SIZE); setStudentSearch("");
  }, [filters.className, filters.section, filters.examType, filters.term]);

  const classLabel = useMemo(() => optionList("classes").find((c) => c.value === filters.className)?.label || filters.className, [optionList, filters.className]);
  const examTypeLabel = useMemo(() => optionList("examTypes").find((t) => t.value === filters.examType)?.label || filters.examType, [optionList, filters.examType]);
  const termLabel = useMemo(() => optionList("terms").find((t) => t.value === filters.term)?.label || filters.term, [optionList, filters.term]);

  const examSystem = useMemo(() => examSystems.find((s) => s.className === classLabel) || null, [examSystems, classLabel]);

  // us class ke subjects — matching schedules se, fallback exam system
  const subjects = useMemo(() => {
    const names = new Set();
    (schedules || [])
      .filter((s) =>
        s.className === classLabel &&
        (!filters.section || !s.section || s.section === filters.section) &&
        (!filters.examType || s.examType === examTypeLabel || s.examType === filters.examType || !s.examType)
      )
      .forEach((sch) => (sch.subjects || []).forEach((sub) => { if (sub.subjectName) names.add(sub.subjectName); }));
    if (names.size) return [...names];
    return (examSystem?.subjects || []).map((s) => s.subjectName).filter(Boolean);
  }, [schedules, classLabel, filters.section, filters.examType, examTypeLabel, examSystem]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => [s.rollNumber, s.username, s.studentName, s.label, s.admissionNo, s.section]
      .some((v) => String(v || "").toLowerCase().includes(q)));
  }, [students, studentSearch]);

  const loadStudents = async () => {
    if (!filters.className || !filters.section) { setSubmitError("Class and Section are required"); return; }
    setStudentsLoading(true); setSubmitError(""); setSubmitMsg("");
    try {
      const classId = optionList("classes").find((c) => c.value === filters.className || c.label === filters.className)?.value || filters.className;
      const [list] = await Promise.all([
        reduxDispatch(fetchExamStudents({ classId, section: filters.section })).unwrap(),
        reduxDispatch(fetchExam(RESOURCE)),
        reduxDispatch(fetchExam("subject-remarks-all")),
      ]);
      setStudents(list);
      setVisibleCount(PAGE_SIZE); setStudentSearch(""); setSelectedSubject(""); setGrid({});
    } catch (e) { setSubmitError(typeof e === "string" ? e : "Unable to load students"); }
    finally { setStudentsLoading(false); }
  };

  const normText = (v) => String(v || "").trim().toLowerCase();

  const remarkFor = (student, subject) => {
    const sid = String(student?.value || "");
    const adm = normText(student?.admissionNo);
    const sName = normText(student?.studentName || student?.label);
    const targetSub = normText(subject);
    const matchesStudent = (r) =>
      (sid && r.studentId && String(r.studentId) === sid) ||
      (adm && normText(r.admissionNo) === adm) ||
      (sName && normText(r.studentName) === sName);
    const matchesScope = (doc) =>
      (!filters.term || !doc.term || doc.term === filters.term || doc.term === termLabel) &&
      (!filters.examType || !doc.examType || doc.examType === filters.examType || doc.examType === examTypeLabel);

    let best = null;
    const consider = (text, ts) => {
      const clean = String(text || "").trim();
      if (!clean) return;
      const time = ts ? new Date(ts).getTime() || 0 : 0;
      if (!best || time >= best.time) best = { text: clean, time };
    };

    // 1. Check SubjectRemarks collection
    (records || []).forEach((r) => {
      if (normText(r.subject) === targetSub && matchesStudent(r) && matchesScope(r)) {
        consider(r.remark, r.updatedAt || r.createdAt);
      }
    });

    // 2. Check SubjectRemarksAll collection (remarks entered via "Subject Remarks (All)")
    (allRemarkDocs || []).forEach((doc) => {
      const classOk = !doc.className || doc.className === filters.className || doc.className === classLabel;
      const sectionOk = !doc.section || !filters.section || doc.section === filters.section;
      if (!classOk || !sectionOk || !matchesScope(doc)) return;
      (doc.remarks || []).forEach((r) => {
        if (normText(r.subject) === targetSub && matchesStudent(r)) {
          consider(r.remark, doc.updatedAt || doc.createdAt);
        }
      });
    });

    return best?.text || "";
  };

  const pickSubject = (sub) => {
    setSelectedSubject(sub);
    setStudentSearch(""); setVisibleCount(PAGE_SIZE);
    const init = {};
    students.forEach((s) => { init[s.value] = remarkFor(s, sub); });
    setGrid(init);
  };

  const handleRefreshAll = () => {
    refresh();
    reduxDispatch(fetchExam("subject-remarks-all"));
  };

  const filledCount = useMemo(() => Object.values(grid).filter((v) => String(v || "").trim()).length, [grid]);
  const progress = students.length ? Math.round((filledCount / students.length) * 100) : 0;

  const submitBulk = async () => {
    setSubmitError(""); setSubmitMsg("");
    if (!selectedSubject) { setSubmitError("Pehle subject select karo"); return; }
    const rows = students
      .map((s) => ({
        studentId: s.value, studentName: s.studentName || s.label,
        admissionNo: s.admissionNo, rollNumber: s.rollNumber,
        remark: String(grid[s.value] || "").trim(),
      }))
      .filter((r) => r.remark);
    if (!rows.length) { setSubmitError("Enter at least one remark"); return; }
    setBulkSaving(true);
    try {
      const res = await reduxDispatch(saveSubjectRemarksBulk({
        className: classLabel,
        section: filters.section,
        term: filters.term,
        examType: filters.examType,
        session: optionList("sessions")[0]?.value || "",
        subject: selectedSubject,
        rows,
      })).unwrap();
      setSubmitMsg(res?.message || "Remarks saved");
      handleRefreshAll();
    } catch (e) { setSubmitError(typeof e === "string" ? e : "Unable to save remarks"); }
    finally { setBulkSaving(false); }
  };

  return (
    <>
      <ExamPageShell title="Subject Remarks" description="Select class, section, term & exam type — pick a subject and enter remarks for every student." onRefresh={handleRefreshAll}>
        {/* ---------------- filters ---------------- */}
        <Card sx={cardSx(0)}>
          <CardContent sx={{ p: 1.5, pt: 2, "&:last-child": { pb: 1.5 } }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.2, alignItems: "center" }}>
              <Box sx={filterWrapSx(FILTER_COLORS[0])}>
                <FSelect label="Class *" required value={filters.className} onChange={setF("className")} options={optionList("classes")} />
                <KeyboardArrowDown className="dd-icon" />
              </Box>
              <Box sx={filterWrapSx(FILTER_COLORS[1])}>
                <FSelect label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
                <KeyboardArrowDown className="dd-icon" />
              </Box>
              <Box sx={filterWrapSx(FILTER_COLORS[2])}>
                <FSelect label="Term" value={filters.term} onChange={setF("term")} options={optionList("terms")} />
                <KeyboardArrowDown className="dd-icon" />
              </Box>
              <Box sx={filterWrapSx(FILTER_COLORS[3])}>
                <FSelect label="Exam Type" value={filters.examType} onChange={setF("examType")} options={optionList("examTypes")} />
                <KeyboardArrowDown className="dd-icon" />
              </Box>
              <Button size="small" variant="contained" disableElevation onClick={loadStudents} disabled={studentsLoading}
                startIcon={studentsLoading
                  ? <RefreshIcon sx={{ fontSize: 14, animation: "spin 1s linear infinite", "@keyframes spin": { to: { transform: "rotate(360deg)" } } }} />
                  : <People sx={{ fontSize: 14 }} />}
                sx={{ ...primaryBtnSx, px: 2, minWidth: 130 }}>{studentsLoading ? "Loading…" : "Load Students"}</Button>
            </Box>

            {examSystem ? (
              <Box sx={{ mt: 1.2, display: "inline-flex", alignItems: "center", gap: 0.8, px: 1, py: 0.4, borderRadius: "2px", background: "#eef2ff", borderLeft: "3px solid #6366f1", animation: `${slideLeft} .35s ${EASE} both` }}>
                <Typography sx={{ fontSize: 10.5, color: "#4338ca", fontWeight: 600 }}>
                  Exam System: {examSystem.className} — {subjects.length} subject(s)
                </Typography>
              </Box>
            ) : null}
            {submitError ? <Alert severity="error" sx={alertSx}>{submitError}</Alert> : null}
            {submitMsg ? <Alert severity="success" sx={alertSx}>{submitMsg}</Alert> : null}
          </CardContent>
        </Card>

        {/* ---------------- subject picker ---------------- */}
        {students.length && !selectedSubject ? (
          <Card sx={cardSx(60)}>
            <CardContent sx={{ p: 1.5, pt: 2, "&:last-child": { pb: 1.5 } }}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.2 }} flexWrap="wrap" useFlexGap>
                <Box sx={{ width: 22, height: 22, borderRadius: "2px", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#8b5cf6,#ec4899)" }}>
                  <MenuBook sx={{ fontSize: 13, color: "#fff" }} />
                </Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#1e293b" }}>Select Subject</Typography>
                <Box sx={{ px: 0.9, py: 0.15, borderRadius: "2px", background: "#ecfdf5", color: "#047857", fontSize: 10.5, fontWeight: 700 }}>
                  {students.length} student(s) loaded
                </Box>
              </Stack>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)", md: "repeat(4, 1fr)" }, gap: 1 }}>
                {subjects.map((sub, i) => {
                  const col = PALETTE[i % PALETTE.length];
                  const countForSub = students.reduce((acc, st) => acc + (remarkFor(st, sub) ? 1 : 0), 0);
                  return (
                    <Button key={sub} variant="outlined" onClick={() => pickSubject(sub)}
                      sx={{
                        textTransform: "none", fontSize: 11, fontWeight: 600, py: 1.1, justifyContent: "space-between", px: 1.4,
                        borderRadius: "2px", color: "#0f172a", bgcolor: col.bg,
                        border: `1px solid ${col.c}33`, borderLeft: `3px solid ${col.c}`,
                        animation: `${fadeUp} .4s ${EASE} both`, animationDelay: `${80 + Math.min(i, 12) * 40}ms`,
                        transition: `all .25s ${EASE}`,
                        "&:hover": {
                          borderColor: col.c, bgcolor: "#fff", color: col.c,
                          transform: "translateY(-2px)", boxShadow: `0 6px 16px ${col.c}33`,
                          borderLeftWidth: 6,
                        },
                        "&:active": { transform: "translateY(0)" },
                      }}>
                      <span>{sub}</span>
                      {countForSub > 0 ? (
                        <Box component="span" sx={{ fontSize: 10, fontWeight: 700, px: 0.7, py: 0.1, borderRadius: "2px", bgcolor: "#fff", color: col.c, border: `1px solid ${col.c}55` }}>
                          {countForSub}/{students.length}
                        </Box>
                      ) : null}
                    </Button>
                  );
                })}
                {!subjects.length ? <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>No subjects found — pehle Exam Schedule banaye</Typography> : null}
              </Box>
            </CardContent>
          </Card>
        ) : null}

        {/* ---------------- remarks grid — single subject ---------------- */}
        {selectedSubject ? (
          <Card sx={{ ...cardSx(0), overflow: "auto" }}>
            <CardContent sx={{ p: 1.5, pt: 2, "&:last-child": { pb: 1.5 } }}>
              <Stack direction="row" spacing={1} sx={{ mb: 1 }} flexWrap="wrap" useFlexGap alignItems="center">
                <Button size="small" variant="outlined" startIcon={<ArrowBack sx={{ fontSize: 13 }} />}
                  onClick={() => { setSelectedSubject(""); setGrid({}); }}
                  sx={{
                    textTransform: "none", fontSize: 11, borderRadius: "2px", color: "#6366f1", borderColor: "#c7d2fe", bgcolor: "#eef2ff",
                    transition: `all .25s ${EASE}`,
                    "&:hover": { borderColor: "#6366f1", bgcolor: "#e0e7ff", transform: "translateX(-2px)" },
                  }}>All Subjects</Button>
                <Box sx={{ px: 1, py: 0.25, borderRadius: "2px", background: "linear-gradient(135deg,#0d9488,#0ea5e9)", animation: `${popIn} .35s ${EASE} both` }}>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#fff" }}>{selectedSubject}</Typography>
                </Box>
                <Box sx={{ px: 0.9, py: 0.2, borderRadius: "2px", background: "#fff7ed", color: "#c2410c", fontSize: 10.5, fontWeight: 700, borderLeft: "3px solid #f59e0b" }}>
                  {filledCount} / {students.length} filled
                </Box>
                <Box sx={{ flexGrow: 1 }} />
                <Button size="small" variant="contained" disableElevation startIcon={<Save sx={{ fontSize: 14 }} />} onClick={submitBulk} disabled={bulkSaving}
                  sx={{ ...primaryBtnSx, background: "linear-gradient(135deg,#8b5cf6,#ec4899)", boxShadow: "0 3px 10px rgba(139,92,246,.3)", "&:hover": { background: "linear-gradient(135deg,#7c3aed,#db2777)", transform: "translateY(-1px)", boxShadow: "0 6px 16px rgba(139,92,246,.4)" }, "&:active": { transform: "translateY(0)" }, "&.Mui-disabled": { opacity: 0.6, color: "#fff" } }}>
                  {bulkSaving ? "Saving…" : "Submit Remarks"}
                </Button>
              </Stack>

              <LinearProgress variant="determinate" value={progress}
                sx={{
                  mb: 1.2, height: 3, borderRadius: 0, bgcolor: "#e2e8f0",
                  "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#0ea5e9,#10b981,#f59e0b)", transition: "transform .5s cubic-bezier(.22,.61,.36,1)" },
                }} />

              <Grid container spacing={1} sx={{ mb: 1 }} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth size="small" placeholder="Search roll no / username / name…" value={studentSearch}
                    onChange={(e) => { setStudentSearch(e.target.value); setVisibleCount(PAGE_SIZE); }}
                    InputProps={{ startAdornment: <Search sx={{ fontSize: 14, color: "#8b5cf6", mr: 0.75 }} /> }} sx={fieldSx} />
                </Grid>
              </Grid>

              <Box sx={{ border: "1px solid #e2e8f0", borderRadius: "2px", overflow: "auto" }}>
                <Table size="small" sx={{ "& .MuiTableCell-root": { fontSize: 11, py: 0.6 } }}>
                  <TableHead>
                    <TableRow sx={{ background: "linear-gradient(90deg,#0d9488,#0ea5e9,#8b5cf6,#ec4899)" }}>
                      <TableCell sx={thSx}>Roll No</TableCell>
                      <TableCell sx={thSx}>Username</TableCell>
                      <TableCell sx={thSx}>Name</TableCell>
                      <TableCell sx={thSx}>Section</TableCell>
                      <TableCell sx={{ ...thSx, minWidth: 220 }}>{selectedSubject} — Remark</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStudents.slice(0, visibleCount).map((s, i) => {
                      const filled = !!String(grid[s.value] || "").trim();
                      return (
                        <TableRow key={s.value} hover
                          sx={{
                            animation: `${fadeIn} .35s ${EASE} both`, animationDelay: `${Math.min(i, 14) * 25}ms`,
                            background: i % 2 ? "#fafbff" : "#fff",
                            transition: "background .2s",
                            "&:hover": { background: "#f5f3ff !important" },
                          }}>
                          <TableCell sx={{ ...tdSx, color: "#0d9488", fontWeight: 700, borderLeft: `3px solid ${filled ? "#10b981" : "transparent"}`, transition: "border-color .3s" }}>{s.rollNumber}</TableCell>
                          <TableCell sx={{ ...tdSx, color: "#6366f1" }}>{s.username || "-"}</TableCell>
                          <TableCell sx={{ ...tdSx, fontWeight: 600 }}>{s.studentName || s.label}</TableCell>
                          <TableCell sx={tdSx}>
                            <Box component="span" sx={{ px: 0.8, py: 0.1, borderRadius: "2px", background: "#fff7ed", color: "#c2410c", fontWeight: 700, fontSize: 10.5 }}>
                              {s.section || filters.section || "-"}
                            </Box>
                          </TableCell>
                          <TableCell sx={tdSx}>
                            <TextField size="small" placeholder="Enter remarks" value={grid[s.value] ?? ""}
                              onChange={(e) => setGrid((p) => ({ ...p, [s.value]: e.target.value }))}
                              sx={{
                                minWidth: 200, ...fieldSx,
                                "& .MuiInputBase-root": {
                                  ...fieldSx["& .MuiInputBase-root"],
                                  background: filled ? "#ecfdf5" : "#fff",
                                },
                                "& .MuiOutlinedInput-notchedOutline": { borderColor: filled ? "#6ee7b7" : "#e2e8f0", transition: "border-color .25s" },
                                "& .MuiInputBase-input": { fontSize: 11, py: "6px" },
                              }} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>

              {filteredStudents.length > visibleCount ? (
                <Stack direction="row" justifyContent="center" sx={{ mt: 1.25 }}>
                  <Button size="small" variant="outlined" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    sx={{
                      textTransform: "none", fontSize: 11, borderRadius: "2px", color: "#0ea5e9", borderColor: "#bae6fd", bgcolor: "#f0f9ff",
                      transition: `all .25s ${EASE}`,
                      "&:hover": { borderColor: "#0ea5e9", bgcolor: "#e0f2fe", transform: "translateY(-1px)" },
                    }}>
                    Load More ({filteredStudents.length - visibleCount} remaining)
                  </Button>
                </Stack>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

      </ExamPageShell>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}