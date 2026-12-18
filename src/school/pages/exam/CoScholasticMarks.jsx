import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Chip, Grid, LinearProgress, MenuItem, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { GroupAdd, Save } from "@mui/icons-material";
import { ExamNotices, ExamPageShell, FSelect, useExamResource } from "./examShared";
import { fetchExam, fetchExamStudents, saveCoScholasticMarksBulk } from "../../../state/examSlice";

const RESOURCE = "co-scholastic-marks";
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
const C = { ink: "#0f172a", muted: "#64748b", faint: "#94a3b8", line: "#e2e8f0", lineStrong: "#cbd5e1" };
const R = { sm: "2px", md: "3px", lg: "4px" };

const headCellSx = (a = ACC.teal) => ({
  fontSize: 10.5, fontWeight: 800, color: "#fff", background: `linear-gradient(135deg, ${a.main}, ${a.dark})`,
  border: "1px solid rgba(255,255,255,.25)", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center",
});
const tdSx = { fontSize: 11, color: C.ink, border: `1px solid ${C.lineStrong}`, py: 0.55, px: 1, textAlign: "center" };
const cardSx = { mb: 1.5, borderRadius: R.lg, border: `1px solid ${C.line}`, boxShadow: "0 2px 10px rgba(15,23,42,.05)", bgcolor: "#fff" };

export default function CoScholasticMarks() {
  const { records, error, success, optionList, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const examSystems = useSelector((s) => s.exam.byResource?.system || []);

  const [filters, setFilters] = useState({ classId: "", section: "", examSystemId: "", term: "", area: "", session: "" });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [evals, setEvals] = useState({}); // { studentId: { grade, gradePoint, remark } }
  const [submitError, setSubmitError] = useState("");
  const [submitMsg, setSubmitMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    reduxDispatch(fetchExam("system"));
  }, [reduxDispatch]);

  useEffect(() => {
    setStudents([]); setEvals({}); setVisibleCount(PAGE_SIZE);
    setSubmitError(""); setSubmitMsg("");
  }, [filters.classId, filters.section, filters.examSystemId, filters.term, filters.area, filters.session]);

  const classLabel = useMemo(
    () => optionList("classes").find((c) => c.value === filters.classId)?.label || "",
    [optionList, filters.classId],
  );

  // default to the latest session so saved grades match the current academic session
  useEffect(() => {
    const sessions = optionList("sessions");
    if (!filters.session && sessions.length) setF("session")(sessions[0].value);
  }, [optionList, filters.session]);

  const examSystem = useMemo(
    () => (examSystems || []).find((s) => String(s._id) === String(filters.examSystemId)) || null,
    [examSystems, filters.examSystemId],
  );
  const examTypeValue = examSystem ? (examSystem.examType || examSystem.name || "") : "";

  const systemOptions = useMemo(() => (examSystems || []).map((s) => ({
    value: String(s._id),
    label: `${s.name || s.className || "Exam System"}${s.section ? `-${s.section}` : ""}${s.session ? ` (${s.session})` : ""}`,
  })), [examSystems]);

  // areas assigned to the selected exam system; fallback to all areas
  const areaOptions = useMemo(() => {
    const assigned = (examSystem?.coScholasticAssignments || []).filter((a) => a.enabled !== false && a.area);
    if (assigned.length) return assigned.map((a) => ({ value: a.area, label: a.area }));
    return optionList("areas");
  }, [examSystem, optionList]);

  // reset area if it is not valid for the newly selected exam system
  useEffect(() => {
    if (filters.area && areaOptions.length && !areaOptions.some((a) => a.value === filters.area)) {
      setF("area")("");
    }
  }, [areaOptions, filters.area]);

  const gradeOptions = useMemo(() => optionList("coScholasticGrades"), [optionList]);

  const findExisting = (studentId) => records.find((m) =>
    String(m.studentId || "") === String(studentId) &&
    m.area === filters.area &&
    m.term === filters.term &&
    m.examType === examTypeValue &&
    m.className === classLabel &&
    (!m.section || m.section === filters.section) &&
    (!filters.session || !m.session || m.session === filters.session),
  );

  const loadStudents = async () => {
    if (!filters.classId || !filters.section || !filters.examSystemId || !filters.term || !filters.area) {
      setSubmitError("Class, Section, Exam System, Term and Co-Scholastic Area are required");
      return;
    }
    setStudentsLoading(true); setSubmitError(""); setSubmitMsg("");
    try {
      const list = await reduxDispatch(fetchExamStudents({ classId: filters.classId, section: filters.section })).unwrap();
      setStudents(list);
      setVisibleCount(PAGE_SIZE);
      const init = {};
      list.forEach((s) => {
        const ex = findExisting(s.value);
        init[s.value] = ex
          ? { grade: ex.grade || "", gradePoint: ex.gradePoint ?? "", remark: ex.remark || "" }
          : { grade: "", gradePoint: "", remark: "" };
      });
      setEvals(init);
      if (!list.length) setSubmitMsg("No students found for this class/section");
    } catch (e) {
      setSubmitError(typeof e === "string" ? e : "Unable to load students");
    } finally {
      setStudentsLoading(false);
    }
  };

  const setEval = (sid, patch) => setEvals((p) => ({ ...p, [sid]: { ...(p[sid] || {}), ...patch } }));

  const onGradeChange = (sid, value) => {
    const match = gradeOptions.find((g) => g.value === value || g.label === value);
    setEval(sid, {
      grade: value,
      gradePoint: match ? (match.gradePoint ?? "") : "",
      remark: match?.description || "",
    });
  };

  const saveMarks = async () => {
    const rows = students
      .map((s) => {
        const ev = evals[s.value];
        if (!ev?.grade) return null;
        return {
          studentId: s.value,
          studentName: s.studentName || s.label,
          admissionNo: s.admissionNo,
          rollNumber: s.rollNumber,
          area: filters.area,
          term: filters.term,
          examType: examTypeValue,
          grade: ev.grade,
          gradePoint: Number(ev.gradePoint) || 0,
          remark: ev.remark || "",
        };
      })
      .filter(Boolean);
    if (!rows.length) { setSubmitError("Select grade for at least one student"); return; }
    setSaving(true); setSubmitError(""); setSubmitMsg("");
    try {
      const res = await reduxDispatch(saveCoScholasticMarksBulk({
        className: classLabel,
        section: filters.section,
        term: filters.term,
        examType: examTypeValue,
        session: filters.session,
        area: filters.area,
        rows,
      })).unwrap();
      setSubmitMsg(res?.message || "Co-scholastic marks saved");
      refresh();
    } catch (e) {
      setSubmitError(typeof e === "string" ? e : "Unable to save marks");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ExamPageShell title="Co-Scholastic Marks" description="Select class, section, exam system, term & area — enter grades for all students." onRefresh={() => { refresh(); reduxDispatch(fetchExam("system")); }}>
        <Card elevation={0} sx={cardSx}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Grid container spacing={1.2} alignItems="center">
              <FSelect label="Class *" required value={filters.classId} onChange={setF("classId")} options={optionList("classes")} />
              <FSelect label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
              <FSelect label="Exam System *" required value={filters.examSystemId} onChange={setF("examSystemId")} options={systemOptions} />
              <FSelect label="Term *" required value={filters.term} onChange={setF("term")} options={optionList("terms")} />
              <FSelect label="Co-Scholastic Area *" required value={filters.area} onChange={setF("area")} options={areaOptions} />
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
          <Card elevation={0} sx={{ ...cardSx, overflow: "auto" }}>
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Stack direction="row" spacing={1} sx={{ mb: 1.25 }} flexWrap="wrap" useFlexGap alignItems="center">
                <Typography sx={{ fontSize: 12, fontWeight: 800, color: ACC.indigo.dark }}>
                  {filters.area}
                  <Box component="span" sx={{ fontSize: 10.5, fontWeight: 600, color: C.muted, ml: 1 }}>
                    {filters.term}{examTypeValue ? ` · ${examTypeValue}` : ""}{classLabel ? ` · ${classLabel}${filters.section ? `-${filters.section}` : ""}` : ""}
                  </Box>
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Button size="small" variant="contained" disableElevation disabled={saving} onClick={saveMarks}
                  startIcon={<Save sx={{ fontSize: 14 }} />}
                  sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, background: `linear-gradient(135deg, ${ACC.emerald.main}, ${ACC.emerald.dark})`, "&:hover": { filter: "brightness(1.06)" } }}>
                  {saving ? "Saving…" : "Save Grades"}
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
                      <TableCell sx={headCellSx(ACC.emerald)}>Grade</TableCell>
                      <TableCell sx={headCellSx(ACC.rose)}>Points</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.slice(0, visibleCount).map((s, i) => {
                      const ev = evals[s.value] || {};
                      return (
                        <TableRow key={s.value} hover sx={{ "&:nth-of-type(even)": { bgcolor: "#fafbff" }, "&:hover": { bgcolor: "#f0fdfa" } }}>
                          <TableCell sx={{ ...tdSx, color: C.muted, fontWeight: 600 }}>{i + 1}</TableCell>
                          <TableCell sx={tdSx}>{s.username || "-"}</TableCell>
                          <TableCell sx={{ ...tdSx, textAlign: "left", fontWeight: 700, color: ACC.indigo.dark, whiteSpace: "nowrap" }}>{s.studentName || s.label}</TableCell>
                          <TableCell sx={tdSx}>{s.admissionNo}</TableCell>
                          <TableCell sx={tdSx}>{s.rollNumber}</TableCell>
                          <TableCell sx={tdSx}>
                            <TextField
                              select size="small" value={ev.grade || ""}
                              onChange={(e) => onGradeChange(s.value, e.target.value)}
                              sx={{
                                minWidth: 110,
                                "& .MuiInputBase-root": { fontSize: 11, borderRadius: R.sm, bgcolor: "#fff" },
                                "& .MuiInputBase-input": { py: "4px", px: "6px" },
                                "& fieldset": { borderColor: ACC.emerald.border },
                                "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: ACC.emerald.main, borderWidth: 1.5 },
                              }}
                            >
                              <MenuItem value="" sx={{ fontSize: 11, color: C.faint }}>-</MenuItem>
                              {gradeOptions.map((g) => (
                                <MenuItem key={g.value} value={g.value} sx={{ fontSize: 11 }}>{g.label}</MenuItem>
                              ))}
                            </TextField>
                          </TableCell>
                          <TableCell sx={tdSx}>
                            {ev.gradePoint !== "" && ev.gradePoint !== undefined && ev.gradePoint !== null ? (
                              <Chip size="small" label={ev.gradePoint} sx={{ height: 20, fontSize: 10, fontWeight: 700, borderRadius: R.sm, color: ACC.emerald.dark, bgcolor: ACC.emerald.soft, border: `1px solid ${ACC.emerald.border}` }} />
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
      </ExamPageShell>
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
