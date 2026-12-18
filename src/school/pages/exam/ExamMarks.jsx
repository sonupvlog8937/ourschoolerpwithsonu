import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Chip, Grid, LinearProgress, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { GroupAdd, Save } from "@mui/icons-material";
import { ExamNotices, ExamPageShell, FSelect, useExamResource } from "./examShared";
import { fetchExam, fetchExamStudents, importExamMarks } from "../../../state/examSlice";

const RESOURCE = "marks";
const PAGE_SIZE = 50;

const ACC = {
  teal: { main: "#0d9488", dark: "#0f766e", soft: "#f0fdfa", border: "#99f6e4" },
  indigo: { main: "#4f46e5", dark: "#4338ca", soft: "#eef2ff", border: "#c7d2fe" },
  amber: { main: "#d97706", dark: "#b45309", soft: "#fffbeb", border: "#fde68a" },
  rose: { main: "#e11d48", dark: "#be123c", soft: "#fff1f2", border: "#fecdd3" },
  violet: { main: "#7c3aed", dark: "#6d28d9", soft: "#f5f3ff", border: "#ddd6fe" },
  sky: { main: "#0284c7", dark: "#0369a1", soft: "#f0f9ff", border: "#bae6fd" },
  emerald: { main: "#059669", dark: "#047857", soft: "#ecfdf5", border: "#a7f3d0" },
};
const SUBJECT_COLORS = [ACC.sky, ACC.violet, ACC.emerald, ACC.rose, ACC.indigo, ACC.teal];
const C = { ink: "#0f172a", muted: "#64748b", faint: "#94a3b8", line: "#e2e8f0", lineStrong: "#cbd5e1" };
const R = { sm: "2px", md: "3px", lg: "4px" };

const headCellSx = (a = ACC.teal) => ({
  fontSize: 10.5, fontWeight: 800, color: "#fff", background: `linear-gradient(135deg, ${a.main}, ${a.dark})`,
  border: "1px solid rgba(255,255,255,.25)", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center",
});
const tdSx = { fontSize: 11, color: C.ink, border: `1px solid ${C.lineStrong}`, py: 0.55, px: 1, textAlign: "center" };

const cardSx = {
  mb: 1.5, borderRadius: R.lg, border: `1px solid ${C.line}`, boxShadow: "0 2px 10px rgba(15,23,42,.05)", bgcolor: "#fff",
};

export default function ExamMarks() {
  const { records, error, success, optionList, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const schedules = useSelector((s) => s.exam.byResource?.schedule || []);
  const examSystems = useSelector((s) => s.exam.byResource?.system || []);
  const gradingSystems = useSelector((s) => s.exam.byResource?.["grading-system"] || []);

  const [filters, setFilters] = useState({ classId: "", section: "", examType: "", session: "" });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [marks, setMarks] = useState({}); // { studentId: { subjectName: "marks" } }
  const [activeSubject, setActiveSubject] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitMsg, setSubmitMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    reduxDispatch(fetchExam("schedule"));
    reduxDispatch(fetchExam("system"));
    reduxDispatch(fetchExam("grading-system"));
  }, [reduxDispatch]);

  useEffect(() => {
    setStudents([]); setMarks({}); setActiveSubject(""); setVisibleCount(PAGE_SIZE);
    setSubmitError(""); setSubmitMsg("");
  }, [filters.classId, filters.section, filters.examType, filters.session]);

  const classLabel = useMemo(
    () => optionList("classes").find((c) => c.value === filters.classId)?.label || "",
    [optionList, filters.classId],
  );

  // subjects assigned for this class + section + exam type — schedules first, exam system fallback
  const subjects = useMemo(() => {
    if (!classLabel || !filters.examType) return [];
    const list = [];
    const seen = new Set();
    (schedules || []).forEach((sch) => {
      if (sch.className !== classLabel) return;
      if (filters.section && sch.section && sch.section !== filters.section) return;
      if (filters.session && sch.session && sch.session !== filters.session) return;
      if (sch.examType && sch.examType !== filters.examType) return;
      (sch.subjects || []).forEach((sub) => {
        const name = sub.subjectName;
        if (!name || seen.has(name)) return;
        seen.add(name);
        list.push({
          subjectName: name,
          maxMarks: sub.maxMarks || 100,
          passingMarks: sub.passingMarks || 0,
          examName: sch.examName || "",
          examType: sch.examType || filters.examType,
        });
      });
    });
    if (!list.length) {
      const system = (optionList("examSystems") || []).find((s) =>
        (s.className === classLabel || (s.classes || []).some((c) => c.className === classLabel)) &&
        (!filters.session || !s.session || s.session === filters.session),
      );
      (system?.subjects || []).forEach((sub) => {
        const name = sub.subjectName;
        if (!name || seen.has(name)) return;
        if (sub.examType && sub.examType !== filters.examType) return;
        seen.add(name);
        list.push({
          subjectName: name,
          maxMarks: sub.maxMarks || 100,
          passingMarks: sub.passMarks || 0,
          examName: system?.name || "",
          examType: filters.examType,
        });
      });
    }
    return list;
  }, [schedules, classLabel, filters.section, filters.session, filters.examType, optionList]);

  useEffect(() => {
    if (subjects.length && !subjects.some((s) => s.subjectName === activeSubject)) {
      setActiveSubject(subjects[0].subjectName);
    }
  }, [subjects, activeSubject]);

  const activeSub = useMemo(() => subjects.find((s) => s.subjectName === activeSubject) || null, [subjects, activeSubject]);

  const grading = useMemo(() => {
    const system = (examSystems || []).find((s) =>
      s.className === classLabel || (s.classAssignments || []).some((a) => a.className === classLabel),
    );
    const gid = system?.gradingSystemId;
    return gradingSystems.find((g) => String(g._id) === String(gid)) || gradingSystems[0] || null;
  }, [gradingSystems, examSystems, classLabel]);

  const bands = useMemo(
    () => (grading?.grades || []).slice().sort((a, b) => (b.minPercentage ?? b.minMarks ?? 0) - (a.minPercentage ?? a.minMarks ?? 0)),
    [grading],
  );
  const gradeFor = (pct) => {
    const m = bands.find((g) => pct >= (g.minPercentage ?? g.minMarks ?? 0) && pct <= (g.maxPercentage ?? g.maxMarks ?? 100));
    return m?.grade || "";
  };

  const findExistingMark = (admissionNo, subject) => records.find((m) =>
    m.admissionNo === admissionNo &&
    m.subject === subject.subjectName &&
    m.examName === (subject.examName || filters.examType) &&
    m.className === classLabel &&
    (!m.section || m.section === filters.section),
  );

  // fill marks cells for any subject that appears after students are loaded (keeps user input)
  useEffect(() => {
    if (!students.length || !subjects.length) return;
    setMarks((p) => {
      let changed = false;
      const next = { ...p };
      students.forEach((s) => {
        const cells = { ...(next[s.value] || {}) };
        subjects.forEach((sub) => {
          if (cells[sub.subjectName] === undefined) {
            const ex = findExistingMark(s.admissionNo, sub);
            cells[sub.subjectName] = ex ? String(ex.obtainedMarks) : "";
            changed = true;
          }
        });
        next[s.value] = cells;
      });
      return changed ? next : p;
    });
  }, [subjects, students, records, classLabel, filters.section, filters.examType]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadStudents = async () => {
    if (!filters.classId || !filters.section || !filters.examType) {
      setSubmitError("Class, Section and Exam Type are required");
      return;
    }
    setStudentsLoading(true); setSubmitError(""); setSubmitMsg("");
    try {
      const list = await reduxDispatch(fetchExamStudents({ classId: filters.classId, section: filters.section })).unwrap();
      setStudents(list);
      setVisibleCount(PAGE_SIZE);
      const init = {};
      list.forEach((s) => {
        const cells = {};
        subjects.forEach((sub) => {
          const existing = findExistingMark(s.admissionNo, sub);
          cells[sub.subjectName] = existing ? String(existing.obtainedMarks) : "";
        });
        init[s.value] = cells;
      });
      setMarks(init);
      if (!list.length) setSubmitMsg("No students found for this class/section");
    } catch (e) {
      setSubmitError(typeof e === "string" ? e : "Unable to load students");
    } finally {
      setStudentsLoading(false);
    }
  };

  const setMark = (sid, subjectName, val) =>
    setMarks((p) => ({ ...p, [sid]: { ...(p[sid] || {}), [subjectName]: val } }));

  const saveMarks = async () => {
    if (!activeSub) { setSubmitError("Select a subject first"); return; }
    const rows = students
      .map((s) => {
        const val = marks[s.value]?.[activeSub.subjectName];
        if (val === "" || val === undefined || val === null) return null;
        return {
          studentId: s.value,
          studentName: s.studentName || s.label,
          admissionNo: s.admissionNo,
          rollNumber: s.rollNumber,
          subject: activeSub.subjectName,
          maxMarks: activeSub.maxMarks || 100,
          obtainedMarks: Number(val) || 0,
          examType: activeSub.examType || filters.examType,
          examName: activeSub.examName || filters.examType,
        };
      })
      .filter(Boolean);
    if (!rows.length) { setSubmitError("Enter at least one mark"); return; }
    setSaving(true); setSubmitError(""); setSubmitMsg("");
    try {
      const res = await reduxDispatch(importExamMarks({
        examName: activeSub.examName || filters.examType,
        examType: activeSub.examType || filters.examType,
        className: classLabel,
        section: filters.section,
        session: filters.session,
        rows,
      })).unwrap();
      setSubmitMsg(res?.message || "Marks saved");
      refresh();
    } catch (e) {
      setSubmitError(typeof e === "string" ? e : "Unable to save marks");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ExamPageShell title="Exam Marks" description="Select class, section & exam type — pick a subject to enter marks for all students." onRefresh={() => { refresh(); reduxDispatch(fetchExam("schedule")); reduxDispatch(fetchExam("system")); reduxDispatch(fetchExam("grading-system")); }}>
        <Card elevation={0} sx={cardSx}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Grid container spacing={1.2} alignItems="center">
              <FSelect label="Class *" required value={filters.classId} onChange={setF("classId")} options={optionList("classes")} />
              <FSelect label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
              <FSelect label="Exam Type *" required value={filters.examType} onChange={setF("examType")} options={optionList("examTypes")} />
              <FSelect label="Session" value={filters.session} onChange={setF("session")} options={optionList("sessions")} />
              <Grid item xs={12} sm={6}>
                <Button fullWidth size="small" variant="contained" disableElevation onClick={loadStudents} disabled={studentsLoading}
                  startIcon={<GroupAdd sx={{ fontSize: 15 }} />}
                  sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, background: `linear-gradient(135deg, ${ACC.teal.main}, ${ACC.teal.dark})`, "&:hover": { filter: "brightness(1.06)" } }}>
                  {studentsLoading ? "Loading…" : "Load Students"}
                </Button>
              </Grid>
            </Grid>
            {submitError ? <Alert severity="error" sx={{ mt: 1, fontSize: 11.5, py: 0, borderRadius: R.md }}>{submitError}</Alert> : null}
            {submitMsg ? <Alert severity="success" sx={{ mt: 1, fontSize: 11.5, py: 0, borderRadius: R.md }}>{submitMsg}</Alert> : null}
            {studentsLoading ? <LinearProgress sx={{ mt: 1, height: 3, borderRadius: "3px" }} /> : null}
          </CardContent>
        </Card>

        {students.length ? (
          <>
            <Card elevation={0} sx={cardSx}>
              <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap alignItems="center">
                  <Typography sx={{ fontSize: 11, fontWeight: 800, color: C.muted, mr: 0.5 }}>Subjects:</Typography>
                  {subjects.length ? subjects.map((sub, i) => {
                    const a = SUBJECT_COLORS[i % SUBJECT_COLORS.length];
                    const active = sub.subjectName === activeSubject;
                    return (
                      <Chip
                        key={sub.subjectName}
                        label={`${sub.subjectName} (${sub.maxMarks || 100})`}
                        onClick={() => setActiveSubject(sub.subjectName)}
                        sx={{
                          height: 26, fontSize: 10.5, fontWeight: 700, borderRadius: R.md, cursor: "pointer",
                          color: active ? "#fff" : a.dark, bgcolor: active ? a.main : a.soft, border: `1px solid ${active ? a.main : a.border}`,
                          transition: "all .2s cubic-bezier(0.22,1,0.36,1)",
                          "&:hover": { transform: "translateY(-1px)", boxShadow: `0 3px 8px ${a.main}33` },
                        }}
                      />
                    );
                  }) : <Typography sx={{ fontSize: 11, color: C.faint }}>No subjects assigned for this class / exam type.</Typography>}
                </Stack>
              </CardContent>
            </Card>

            {activeSub ? (
              <Card elevation={0} sx={{ ...cardSx, overflow: "auto" }}>
                <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                  <Stack direction="row" spacing={1} sx={{ mb: 1.25 }} flexWrap="wrap" useFlexGap alignItems="center">
                    <Typography sx={{ fontSize: 12, fontWeight: 800, color: ACC.indigo.dark }}>
                      {activeSub.subjectName}
                      <Box component="span" sx={{ fontSize: 10.5, fontWeight: 600, color: C.muted, ml: 1 }}>
                        Max: {activeSub.maxMarks || 100}{activeSub.examName ? ` · ${activeSub.examName}` : ""}
                      </Box>
                    </Typography>
                    <Box sx={{ flexGrow: 1 }} />
                    <Button size="small" variant="contained" disableElevation disabled={saving} onClick={saveMarks}
                      startIcon={<Save sx={{ fontSize: 14 }} />}
                      sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, background: `linear-gradient(135deg, ${ACC.emerald.main}, ${ACC.emerald.dark})`, "&:hover": { filter: "brightness(1.06)" } }}>
                      {saving ? "Saving…" : "Save Marks"}
                    </Button>
                  </Stack>
                  <Box sx={{ overflowX: "auto", border: `1px solid ${C.line}`, borderRadius: R.md }}>
                    <Table size="small" sx={{ "& .MuiTableCell-root": { border: `1px solid ${C.line}` } }}>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={headCellSx(ACC.teal)}>S.No</TableCell>
                          <TableCell sx={headCellSx(ACC.sky)}>Username</TableCell>
                          <TableCell sx={headCellSx(ACC.indigo)}>Name</TableCell>
                          <TableCell sx={headCellSx(ACC.violet)}>Admission No</TableCell>
                          <TableCell sx={headCellSx(ACC.amber)}>Roll No</TableCell>
                          <TableCell sx={headCellSx(ACC.emerald)}>Marks ({activeSub.maxMarks || 100})</TableCell>
                          <TableCell sx={headCellSx(ACC.rose)}>Grade</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {students.slice(0, visibleCount).map((s, i) => {
                          const val = marks[s.value]?.[activeSub.subjectName] ?? "";
                          const num = val === "" ? null : Number(val);
                          const overMax = num !== null && !Number.isNaN(num) && num > Number(activeSub.maxMarks || 100);
                          const pct = num !== null && !Number.isNaN(num) && activeSub.maxMarks ? Math.round((num / activeSub.maxMarks) * 10000) / 100 : null;
                          const grade = pct !== null ? gradeFor(pct) : "";
                          return (
                            <TableRow key={s.value} hover sx={{ "&:nth-of-type(even)": { bgcolor: "#fafbff" }, "&:hover": { bgcolor: "#f0fdfa" } }}>
                              <TableCell sx={{ ...tdSx, color: C.muted, fontWeight: 600 }}>{i + 1}</TableCell>
                              <TableCell sx={tdSx}>{s.username || "-"}</TableCell>
                              <TableCell sx={{ ...tdSx, textAlign: "left", fontWeight: 700, color: ACC.indigo.dark, whiteSpace: "nowrap" }}>{s.studentName || s.label}</TableCell>
                              <TableCell sx={tdSx}>{s.admissionNo}</TableCell>
                              <TableCell sx={tdSx}>{s.rollNumber}</TableCell>
                              <TableCell sx={tdSx}>
                                <TextField
                                  size="small" type="number" value={val} error={overMax}
                                  onChange={(e) => setMark(s.value, activeSub.subjectName, e.target.value)}
                                  sx={{
                                    width: 80,
                                    "& .MuiInputBase-root": { fontSize: 11, borderRadius: R.sm, bgcolor: "#fff" },
                                    "& .MuiInputBase-input": { textAlign: "center", py: "4px", px: "4px" },
                                    "& fieldset": { borderColor: ACC.emerald.border },
                                    "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: ACC.emerald.main, borderWidth: 1.5 },
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={tdSx}>
                                {pct !== null ? (
                                  <Chip size="small" label={`${grade || "-"} · ${pct}%`} sx={{ height: 20, fontSize: 10, fontWeight: 700, borderRadius: R.sm, color: ACC.emerald.dark, bgcolor: ACC.emerald.soft, border: `1px solid ${ACC.emerald.border}` }} />
                                ) : "-"}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </Box>
                  {students.length > visibleCount ? (
                    <Stack direction="row" justifyContent="center" sx={{ mt: 1.25 }}>
                      <Button size="small" variant="outlined" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                        sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, color: ACC.amber.dark, borderColor: ACC.amber.border, bgcolor: ACC.amber.soft, "&:hover": { borderColor: ACC.amber.main } }}>
                        Load More ({students.length - visibleCount} remaining)
                      </Button>
                    </Stack>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}
          </>
        ) : null}
      </ExamPageShell>
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
