import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Box, Button, Card, CardContent, Chip, GlobalStyles, Grid, LinearProgress, MenuItem, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { CloudUpload, Download, Save, KeyboardArrowDown, GroupAdd } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  ExamNotices, ExamPageShell, useExamResource,
} from "./examShared";
import {
  downloadExamTemplate, fetchExam, fetchExamStudents, importExamMarks,
} from "../../../state/examSlice";

const RESOURCE = "marks-multi-subject";
const PAGE_SIZE = 50;

/* ---------- design tokens ---------- */
const ACC = {
  teal: { main: "#0d9488", dark: "#0f766e", soft: "#f0fdfa", border: "#99f6e4" },
  indigo: { main: "#4f46e5", dark: "#4338ca", soft: "#eef2ff", border: "#c7d2fe" },
  amber: { main: "#d97706", dark: "#b45309", soft: "#fffbeb", border: "#fde68a" },
  rose: { main: "#e11d48", dark: "#be123c", soft: "#fff1f2", border: "#fecdd3" },
  violet: { main: "#7c3aed", dark: "#6d28d9", soft: "#f5f3ff", border: "#ddd6fe" },
  sky: { main: "#0284c7", dark: "#0369a1", soft: "#f0f9ff", border: "#bae6fd" },
  emerald: { main: "#059669", dark: "#047857", soft: "#ecfdf5", border: "#a7f3d0" },
};
const GROUP_COLORS = [ACC.sky, ACC.violet, ACC.emerald, ACC.rose, ACC.indigo, ACC.teal];
const NEUTRAL = { main: "#64748b", dark: "#475569", soft: "#f1f5f9", border: "#cbd5e1" };
const C = { ink: "#0f172a", muted: "#64748b", faint: "#94a3b8", line: "#e2e8f0", lineStrong: "#cbd5e1", surface: "#f8fafc" };
// minimal rounding on purpose
const R = { sm: "2px", md: "3px", lg: "4px" };
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const globalStyles = {
  "@keyframes mmFadeUp": { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "translateY(0)" } },
  "@keyframes mmRowIn": { from: { opacity: 0, transform: "translateX(-8px)" }, to: { opacity: 1, transform: "translateX(0)" } },
  "@keyframes mmDrop": { from: { opacity: 0, transform: "translateY(-6px)" }, to: { opacity: 1, transform: "translateY(0)" } },
  "@media (prefers-reduced-motion: reduce)": { "*": { animation: "none !important", transition: "none !important" } },
};

const btnBase = {
  textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R.md, px: 1.75, py: 0.55,
  transition: `all .25s ${EASE}`,
  "&:hover": { transform: "translateY(-1px)" },
  "&:active": { transform: "translateY(0)" },
};
const solidBtn = (a) => ({
  ...btnBase, color: "#fff", background: `linear-gradient(135deg, ${a.main}, ${a.dark})`, boxShadow: `0 2px 6px ${a.main}40`,
  "&:hover": { transform: "translateY(-1px)", boxShadow: `0 5px 12px ${a.main}55`, background: `linear-gradient(135deg, ${a.dark}, ${a.main})` },
  "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8", boxShadow: "none" },
});
const outlineBtn = (a) => ({
  ...btnBase, color: a.dark, borderColor: a.border, bgcolor: a.soft,
  "&:hover": { transform: "translateY(-1px)", borderColor: a.main, bgcolor: a.soft, boxShadow: `0 3px 8px ${a.main}30` },
});

const cardSx = (delay = 0) => ({
  mb: 1.5, borderRadius: R.lg, border: `1px solid ${C.line}`, borderTop: "3px solid transparent",
  borderImage: "linear-gradient(90deg,#0d9488,#4f46e5,#d97706,#e11d48) 1",
  boxShadow: "0 2px 10px rgba(15,23,42,.05)", bgcolor: "#fff",
  animation: `mmFadeUp .55s ${EASE} ${delay}s both`,
});

const cellSx = {
  fontSize: 10.5, fontWeight: 800, color: "#fff", background: "linear-gradient(135deg,#0f766e,#4f46e5)",
  border: "1px solid rgba(255,255,255,.3)", py: 0.6, px: 0.75, whiteSpace: "nowrap", textAlign: "center", letterSpacing: 0.2,
};
const groupHeadSx = (a) => ({ ...cellSx, background: `linear-gradient(135deg, ${a.main}, ${a.dark})`, fontSize: 10.5 });
const subHeadSx = (a) => ({ ...cellSx, background: a.soft, color: a.dark, border: `1px solid ${a.border}`, fontWeight: 700 });
const tdSx = { fontSize: 11, color: C.ink, border: `1px solid ${C.line}`, py: 0.4, px: 0.75, textAlign: "center" };

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    fontSize: 11.5, bgcolor: "#fff", borderRadius: R.md, transition: `all .2s ${EASE}`,
    "& fieldset": { borderColor: C.lineStrong, transition: "border-color .2s" },
    "&:hover fieldset": { borderColor: C.faint },
    "&.Mui-focused fieldset": { borderColor: ACC.indigo.main, borderWidth: 1.5 },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${ACC.indigo.main}1a` },
  },
  "& .MuiInputLabel-root": { fontSize: 11.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: ACC.indigo.main },
};

/* ---------- select with dropdown arrow icon ---------- */
function FSelect({ label, value, onChange, options, required = false, accent = ACC.indigo }) {
  const opts = (options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <TextField
      select
      fullWidth
      size="small"
      label={label}
      required={required}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      SelectProps={{
        IconComponent: (iconProps) => <KeyboardArrowDown {...iconProps} sx={{ fontSize: 19, color: `${accent.main} !important`, transition: `transform .25s ${EASE}` }} />,
        MenuProps: {
          PaperProps: { sx: { mt: 0.5, borderRadius: R.md, border: `1px solid ${accent.border}`, boxShadow: "0 8px 24px rgba(15,23,42,.12)", animation: `mmDrop .2s ${EASE} both` } },
          MenuListProps: { dense: true },
        },
      }}
      sx={{
        ...fieldSx,
        "& .MuiOutlinedInput-root": { ...fieldSx["& .MuiOutlinedInput-root"], bgcolor: accent.soft, borderLeft: `3px solid ${accent.main}` },
        "& .MuiOutlinedInput-notchedOutline": { borderColor: accent.border },
        "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: accent.main },
        "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent.main, borderWidth: 1.5 },
        "& .MuiInputLabel-root.Mui-focused": { color: accent.dark },
        "& .MuiSelect-select": { fontSize: 11.5, py: "7px" },
        "& .MuiSelect-select[aria-expanded='true'] ~ .MuiSelect-icon": { transform: "rotate(180deg)" },
      }}
    >
      {!required ? <MenuItem value="" sx={{ fontSize: 11.5, color: C.faint }}>All</MenuItem> : null}
      {opts.map((o) => (
        <MenuItem
          key={o.value ?? o.label}
          value={o.value ?? o.label}
          sx={{ fontSize: 11.5, transition: "background-color .15s", "&:hover": { bgcolor: accent.soft }, "&.Mui-selected": { bgcolor: `${accent.soft} !important`, color: accent.dark, fontWeight: 700 } }}
        >
          {o.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
FSelect.propTypes = {
  label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, options: PropTypes.array, required: PropTypes.bool, accent: PropTypes.object,
};

const gradeColor = (pct) => {
  if (!pct) return NEUTRAL;
  if (pct >= 75) return ACC.emerald;
  if (pct >= 50) return ACC.sky;
  if (pct >= 33) return ACC.amber;
  return ACC.rose;
};

export default function MarksMultiSubject() {
  const { error, success, optionList, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const examSystems = useSelector((s) => s.exam.byResource?.system || []);
  const gradingSystems = useSelector((s) => s.exam.byResource?.["grading-system"] || []);
  const schedules = useSelector((s) => s.exam.byResource?.schedule || []);
  const markRecords = useSelector((s) => s.exam.byResource?.marks || []);

  const [filters, setFilters] = useState({ className: "", section: "", examType: "", examName: "", term: "", session: "" });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [grid, setGrid] = useState({}); // {studentKey: {"examType||subject": marks}}
  const [submitError, setSubmitError] = useState("");
  const [submitMsg, setSubmitMsg] = useState("");
  const fileRef = useRef(null);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    reduxDispatch(fetchExam("schedule"));
    reduxDispatch(fetchExam("system"));
    reduxDispatch(fetchExam("grading-system"));
    reduxDispatch(fetchExam("marks"));
  }, [reduxDispatch]);

  useEffect(() => {
    setStudents([]); setGrid({}); setVisibleCount(PAGE_SIZE);
  }, [filters.className, filters.section, filters.examType, filters.session]);

  const classLabel = useMemo(() => optionList("classes").find((c) => c.value === filters.className)?.label || filters.className, [optionList, filters.className]);
  const examTypeLabel = useMemo(() => optionList("examTypes").find((t) => t.value === filters.examType)?.label || filters.examType, [optionList, filters.examType]);

  const examSystem = useMemo(() => {
    return examSystems.find((s) => s.className === classLabel && (!filters.session || s.session === filters.session)) || examSystems.find((s) => s.className === classLabel) || null;
  }, [examSystems, classLabel, filters.session]);

  // subject groups per exam type — from matching exam schedules (grs multi-subject grid)
  const subjectGroups = useMemo(() => {
    if (!classLabel) return [];
    const groups = new Map();
    (schedules || [])
      .filter((s) =>
        s.className === classLabel &&
        (!filters.section || !s.section || s.section === filters.section) &&
        (!filters.session || !s.session || s.session === filters.session) &&
        (!filters.examType || s.examType === examTypeLabel || s.examType === filters.examType || !s.examType)
      )
      .forEach((sch) => {
        const et = sch.examType || examTypeLabel || "Exam";
        if (!groups.has(et)) groups.set(et, { examType: et, examName: sch.examName || "", subjects: new Map() });
        const group = groups.get(et);
        (sch.subjects || []).forEach((sub) => {
          if (sub.subjectName && !group.subjects.has(sub.subjectName)) {
            group.subjects.set(sub.subjectName, { subjectName: sub.subjectName, maxMarks: sub.maxMarks || 100, passingMarks: sub.passingMarks || 0 });
          }
        });
      });
    // fallback — exam system subjects as a single group
    if (!groups.size && examSystem?.subjects?.length) {
      const group = { examType: examTypeLabel || "Exam", examName: "", subjects: new Map() };
      examSystem.subjects.forEach((s) => {
        if (s.subjectName) group.subjects.set(s.subjectName, { subjectName: s.subjectName, maxMarks: s.maxMarks || 100, passingMarks: s.passMarks || 0 });
      });
      groups.set(group.examType, group);
    }
    return [...groups.values()].map((g) => ({ ...g, subjects: [...g.subjects.values()] })).filter((g) => g.subjects.length);
  }, [schedules, classLabel, filters.section, filters.session, filters.examType, examTypeLabel, examSystem]);

  const totalSubjects = subjectGroups.reduce((n, g) => n + g.subjects.length, 0);

  const grading = useMemo(() => {
    const gid = examSystem?.gradingSystemId;
    return gradingSystems.find((g) => String(g._id) === String(gid)) || gradingSystems[0] || null;
  }, [gradingSystems, examSystem]);
  const bands = useMemo(() => (grading?.grades || []).slice().sort((a, b) => (b.minPercentage ?? b.minMarks ?? 0) - (a.minPercentage ?? a.minMarks ?? 0)), [grading]);
  const gradeFor = (pct) => {
    const m = bands.find((g) => pct >= (g.minPercentage ?? g.minMarks ?? 0) && pct <= (g.maxPercentage ?? g.maxMarks ?? 100));
    return { grade: m?.grade || "", gradePoint: m?.gradePoint ?? 0 };
  };

  const subjectKey = (examType, subjectName) => `${examType}||${subjectName}`;
  const groupOfKey = (key) => subjectGroups.find((g) => g.subjects.some((s) => subjectKey(g.examType, s.subjectName) === key));

  const findExistingMark = (admissionNo, subjectName, examType) => markRecords.find((m) =>
    m.admissionNo === admissionNo && m.subject === subjectName &&
    (!examType || !m.examType || m.examType === examType) &&
    (!filters.session || !m.session || m.session === filters.session)
  );

  const loadStudents = async () => {
    if (!filters.className || !filters.section) {
      setSubmitError("Class and Section are required");
      return;
    }
    setStudentsLoading(true); setSubmitError(""); setGrid({});
    try {
      const classId = optionList("classes").find((c) => c.value === filters.className || c.label === filters.className)?.value || filters.className;
      const list = await reduxDispatch(fetchExamStudents({ classId, section: filters.section })).unwrap();
      setStudents(list);
      setVisibleCount(PAGE_SIZE);
      const init = {};
      list.forEach((s) => {
        const cells = {};
        subjectGroups.forEach((g) => g.subjects.forEach((sub) => {
          const existing = findExistingMark(s.admissionNo, sub.subjectName, g.examType);
          cells[subjectKey(g.examType, sub.subjectName)] = existing ? String(existing.obtainedMarks) : "";
        }));
        init[s.value] = cells;
      });
      setGrid(init);
      if (!list.length) setSubmitMsg("No students found for this class/section");
    } catch (e) { setSubmitError(typeof e === "string" ? e : "Unable to load students"); }
    finally { setStudentsLoading(false); }
  };

  const setMark = (sid, key, val) => setGrid((p) => ({ ...p, [sid]: { ...(p[sid] || {}), [key]: val } }));

  const effectiveExamName = filters.examName || subjectGroups[0]?.examName || examTypeLabel || "Exam";

  const downloadTemplate = () => {
    downloadExamTemplate({ kind: "marks", className: classLabel, section: filters.section, examName: effectiveExamName, examType: filters.examType, term: filters.term });
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setSubmitError(""); setSubmitMsg("");
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
      const mapped = rows
        .filter((r) => r["Admission NO"] || r["Admission No"] || r.Name || r.name)
        .flatMap((r) => {
          const name = String(r.Name || r.name || r.studentName || "").trim();
          const adm = String(r["Admission NO"] || r["Admission No"] || r.admissionNo || "");
          const roll = String(r["Roll No"] || r["Roll NO"] || r.rollNumber || "");
          const rowExamType = String(r["Exam Type"] || r.examType || filters.examType || "").trim();
          return Object.keys(r)
            .filter((k) => !["S.No", "SNO", "Admission NO", "Admission No", "Roll No", "Roll NO", "Name", "name", "studentName", "admissionNo", "rollNumber", "Exam Type", "examType"].includes(k) && String(r[k]).trim() !== "")
            .map((k) => {
              const group = subjectGroups.find((g) => g.subjects.some((s) => s.subjectName === k));
              return {
                studentName: name, admissionNo: adm, rollNumber: roll,
                subject: k, maxMarks: group?.subjects.find((s) => s.subjectName === k)?.maxMarks || 100,
                obtainedMarks: Number(r[k]) || 0,
                examType: group?.examType || rowExamType || examTypeLabel,
                examName: group?.examName || effectiveExamName,
              };
            });
        });
      if (!mapped.length) { setSubmitError("No marks found in file"); return; }
      const res = await reduxDispatch(importExamMarks({
        ...filters,
        className: classLabel,
        examType: examTypeLabel || filters.examType,
        examName: effectiveExamName,
        rows: mapped,
      })).unwrap();
      setSubmitMsg(res?.message || `Imported ${mapped.length} marks`);
      reduxDispatch(fetchExam(RESOURCE));
      reduxDispatch(fetchExam("marks"));
    } catch (err) { setSubmitError(typeof err === "string" ? err : "Unable to import file"); }
  };

  const submitGrid = async () => {
    setSubmitError(""); setSubmitMsg("");
    const rows = [];
    students.forEach((s) => {
      Object.entries(grid[s.value] || {}).forEach(([key, marks]) => {
        if (marks === "" || marks === undefined || marks === null) return;
        const group = groupOfKey(key);
        const subjectName = key.split("||")[1];
        const sub = group?.subjects.find((x) => x.subjectName === subjectName);
        rows.push({
          studentId: s.value, studentName: s.studentName || s.label, admissionNo: s.admissionNo, rollNumber: s.rollNumber,
          subject: subjectName, maxMarks: sub?.maxMarks || 100, obtainedMarks: Number(marks) || 0,
          examType: group?.examType || examTypeLabel, examName: group?.examName || effectiveExamName,
        });
      });
    });
    if (!rows.length) { setSubmitError("Enter at least one mark"); return; }
    try {
      const res = await reduxDispatch(importExamMarks({
        ...filters,
        className: classLabel,
        examType: examTypeLabel || filters.examType,
        examName: effectiveExamName,
        rows,
      })).unwrap();
      setSubmitMsg(res?.message || "Marks saved");
      reduxDispatch(fetchExam(RESOURCE));
      reduxDispatch(fetchExam("marks"));
    } catch (e) { setSubmitError(typeof e === "string" ? e : "Unable to save marks"); }
  };

  const studentOverall = (cells) => {
    let total = 0, max = 0;
    subjectGroups.forEach((g) => g.subjects.forEach((sub) => {
      total += Number(cells[subjectKey(g.examType, sub.subjectName)]) || 0;
      max += Number(sub.maxMarks) || 0;
    }));
    const pct = max ? Math.round((total / max) * 10000) / 100 : 0;
    return { total, max, pct, grade: gradeFor(pct) };
  };

  return (
    <>
      <GlobalStyles styles={globalStyles} />
      <ExamPageShell title="Exam Marks — Multi Subject" description="Select class & section — marks grid grouped by exam type with total, percentage and grade." onRefresh={refresh}>
        <Card elevation={0} sx={cardSx(0)}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Grid container spacing={1.2} alignItems="center">
              <Grid item xs={12} sm={6} md={2}><FSelect label="Class *" required accent={ACC.sky} value={filters.className} onChange={setF("className")} options={optionList("classes")} /></Grid>
              <Grid item xs={6} sm={4} md={2}><FSelect label="Section *" required accent={ACC.violet} value={filters.section} onChange={setF("section")} options={optionList("sections")} /></Grid>
              <Grid item xs={6} sm={4} md={2}><FSelect label="Exam Type (all)" accent={ACC.amber} value={filters.examType} onChange={setF("examType")} options={optionList("examTypes")} /></Grid>
              <Grid item xs={12} sm={6} md={2}>
                <Button fullWidth size="small" variant="contained" disableElevation onClick={loadStudents} disabled={studentsLoading}
                  startIcon={<GroupAdd sx={{ fontSize: 15 }} />} sx={{ ...solidBtn(ACC.teal), py: 0.8 }}>{studentsLoading ? "Loading…" : "Load Students"}</Button>
              </Grid>
            </Grid>
            {examSystem || subjectGroups.length ? (
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1.25, animation: `mmFadeUp .4s ${EASE} both` }}>
                {examSystem ? <Chip size="small" label={`Exam System: ${examSystem.className}`} sx={{ height: 22, fontSize: 10.5, fontWeight: 700, borderRadius: R.sm, color: ACC.indigo.dark, bgcolor: ACC.indigo.soft, border: `1px solid ${ACC.indigo.border}` }} /> : null}
                <Chip size="small" label={`${totalSubjects} subject(s) · ${subjectGroups.length} exam type(s)`} sx={{ height: 22, fontSize: 10.5, fontWeight: 700, borderRadius: R.sm, color: ACC.emerald.dark, bgcolor: ACC.emerald.soft, border: `1px solid ${ACC.emerald.border}` }} />
                {grading ? <Chip size="small" label={`Grading: ${grading.name}`} sx={{ height: 22, fontSize: 10.5, fontWeight: 700, borderRadius: R.sm, color: ACC.amber.dark, bgcolor: ACC.amber.soft, border: `1px solid ${ACC.amber.border}` }} /> : null}
              </Stack>
            ) : null}
            {submitError ? <Alert severity="error" sx={{ mt: 1, fontSize: 11.5, py: 0, borderRadius: R.md, animation: `mmDrop .3s ${EASE} both` }}>{submitError}</Alert> : null}
            {submitMsg ? <Alert severity="success" sx={{ mt: 1, fontSize: 11.5, py: 0, borderRadius: R.md, animation: `mmDrop .3s ${EASE} both` }}>{submitMsg}</Alert> : null}
          </CardContent>
          {studentsLoading ? <LinearProgress sx={{ height: 3, bgcolor: "#e0e7ff", "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#0d9488,#4f46e5,#e11d48)" } }} /> : null}
        </Card>

        {students.length ? (
          <Card elevation={0} sx={{ ...cardSx(0.08), overflow: "auto" }}>
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Stack direction="row" spacing={1} sx={{ mb: 1.25 }} flexWrap="wrap" useFlexGap>
                <Button size="small" variant="outlined" startIcon={<Download sx={{ fontSize: 14 }} />} onClick={downloadTemplate} sx={outlineBtn(ACC.sky)}>Excel Template</Button>
                <Button size="small" variant="outlined" startIcon={<CloudUpload sx={{ fontSize: 14 }} />} onClick={() => fileRef.current?.click()} sx={outlineBtn(ACC.violet)}>Upload from Excel</Button>
                <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={onFile} />
                <Button size="small" variant="contained" disableElevation startIcon={<Save sx={{ fontSize: 14 }} />} onClick={submitGrid} sx={solidBtn(ACC.emerald)}>Submit Marks</Button>
              </Stack>
              <Box sx={{ overflowX: "auto", border: `1px solid ${C.line}`, borderRadius: R.md }}>
                <Table size="small" sx={{ "& .MuiTableCell-root": { border: `1px solid ${C.line}` } }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={cellSx} rowSpan={2}>S.No</TableCell>
                      <TableCell sx={cellSx} rowSpan={2}>Username</TableCell>
                      <TableCell sx={cellSx} rowSpan={2}>Name</TableCell>
                      <TableCell sx={cellSx} rowSpan={2}>Admission No</TableCell>
                      <TableCell sx={cellSx} rowSpan={2}>Roll No</TableCell>
                      {subjectGroups.map((g, gi) => (
                        <TableCell key={g.examType} colSpan={g.subjects.length} sx={groupHeadSx(GROUP_COLORS[gi % GROUP_COLORS.length])}>{`${g.examName || g.examType}`}</TableCell>
                      ))}
                      <TableCell sx={{ ...cellSx, background: `linear-gradient(135deg, ${ACC.amber.main}, ${ACC.amber.dark})` }} rowSpan={2}>Overall</TableCell>
                    </TableRow>
                    <TableRow>
                      {subjectGroups.map((g, gi) => g.subjects.map((sub) => (
                        <TableCell key={`${g.examType}-${sub.subjectName}`} sx={subHeadSx(GROUP_COLORS[gi % GROUP_COLORS.length])}>{sub.subjectName} ({sub.maxMarks || "-"})</TableCell>
                      )))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.slice(0, visibleCount).map((s, i) => {
                      const cells = grid[s.value] || {};
                      const overall = studentOverall(cells);
                      const gc = gradeColor(overall.pct);
                      return (
                        <TableRow
                          key={s.value}
                          hover
                          sx={{
                            animation: `mmRowIn .35s ${EASE} ${Math.min(i, 12) * 0.03}s both`,
                            transition: `background-color .2s ${EASE}, box-shadow .2s`,
                            "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                            "&:hover": { bgcolor: "#f0fdfa !important", boxShadow: `inset 3px 0 0 ${GROUP_COLORS[i % GROUP_COLORS.length].main}` },
                          }}
                        >
                          <TableCell sx={{ ...tdSx, color: C.muted, fontWeight: 600 }}>{i + 1}</TableCell>
                          <TableCell sx={tdSx}>{s.username || "-"}</TableCell>
                          <TableCell sx={{ ...tdSx, textAlign: "left", fontWeight: 700, color: ACC.indigo.dark, whiteSpace: "nowrap" }}>{s.studentName || s.label}</TableCell>
                          <TableCell sx={tdSx}>{s.admissionNo}</TableCell>
                          <TableCell sx={tdSx}>{s.rollNumber}</TableCell>
                          {subjectGroups.map((g, gi) => g.subjects.map((sub) => {
                            const key = subjectKey(g.examType, sub.subjectName);
                            const gcol = GROUP_COLORS[gi % GROUP_COLORS.length];
                            const val = cells[key] ?? "";
                            const overMax = val !== "" && Number(val) > Number(sub.maxMarks || 100);
                            return (
                              <TableCell key={key} sx={{ ...tdSx, bgcolor: val !== "" ? `${gcol.soft}` : undefined }}>
                                <TextField
                                  size="small"
                                  type="number"
                                  value={val}
                                  error={overMax}
                                  title={overMax ? `Max marks: ${sub.maxMarks || 100}` : undefined}
                                  onChange={(e) => setMark(s.value, key, e.target.value)}
                                  sx={{
                                    width: 62,
                                    "& .MuiInputBase-root": { fontSize: 11, borderRadius: R.sm, bgcolor: "#fff", transition: `all .2s ${EASE}` },
                                    "& .MuiInputBase-input": { textAlign: "center", py: "4px", px: "4px" },
                                    "& fieldset": { borderColor: gcol.border },
                                    "& .MuiOutlinedInput-root:hover fieldset": { borderColor: gcol.main },
                                    "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: gcol.main, borderWidth: 1.5 },
                                    "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${gcol.main}22` },
                                    "& .MuiOutlinedInput-root.Mui-error fieldset": { borderColor: ACC.rose.main },
                                  }}
                                />
                              </TableCell>
                            );
                          }))}
                          <TableCell sx={{ ...tdSx, fontWeight: 700, whiteSpace: "nowrap", bgcolor: ACC.amber.soft }}>
                            {overall.total}/{overall.max} ({overall.pct || "-"}%)
                            <Box component="span" sx={{ ml: 0.5 }}>
                              <Chip size="small" label={overall.grade.grade || "-"} sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: R.sm, color: gc.dark, bgcolor: gc.soft, border: `1px solid ${gc.border}`, transition: `all .3s ${EASE}` }} />
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>
              {students.length > visibleCount ? (
                <Stack direction="row" justifyContent="center" sx={{ mt: 1.25 }}>
                  <Button size="small" variant="outlined" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)} sx={outlineBtn(ACC.amber)}>
                    Load More ({students.length - visibleCount} remaining)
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