import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Chip, GlobalStyles,
  Grid, LinearProgress, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, TextField, Typography,
} from "@mui/material";
import { ClearAll, GroupAdd, PictureAsPdf, Visibility } from "@mui/icons-material";
import { ExamNotices, ExamPageShell, FSelect, getCurrentAcademicSession, getSessionTermOptions, useExamResource } from "./examShared";
import { createExam, fetchExam, fetchReportCardData } from "../../../state/examSlice";
import { FORMATS, ReportCardPage, scopeExams } from "./reportCardFormats";

const ACC = {
  teal: { main: "#0d9488", dark: "#0f766e", soft: "#f0fdfa", border: "#99f6e4" },
  indigo: { main: "#4f46e5", dark: "#4338ca", soft: "#eef2ff", border: "#c7d2fe" },
  rose: { main: "#e11d48", dark: "#be123c", soft: "#fff1f2", border: "#fecdd3" },
};
const C = { ink: "#0f172a", muted: "#64748b", line: "#e2e8f0", lineStrong: "#cbd5e1" };
const R = { md: "3px", lg: "4px" };
const PAGE_SIZE = 50;

const headCellSx = (a = ACC.teal) => ({
  fontSize: 10.5, fontWeight: 800, color: "#fff", background: `linear-gradient(135deg, ${a.main}, ${a.dark})`,
  border: "1px solid rgba(255,255,255,.25)", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center",
});
const tdSx = { fontSize: 11, color: C.ink, border: `1px solid ${C.lineStrong}`, py: 0.55, px: 1, textAlign: "center" };
const cardSx = { mb: 1.5, borderRadius: R.lg, border: `1px solid ${C.line}`, boxShadow: "0 2px 10px rgba(15,23,42,.05)", bgcolor: "#fff" };

const printStyles = {
  "@page": { size: "A4 portrait", margin: "6mm" },
  ".print-area": {
    position: "absolute", left: "-10000px", top: 0, width: "100%", background: "#fff",
    padding: "2mm", boxSizing: "border-box",
  },
  ".rc-page": { pageBreakAfter: "always", pageBreakInside: "avoid" },
  ".rc-page:last-child": { pageBreakAfter: "auto" },
  "@media print": {
    "*": { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" },
    "body *": { visibility: "hidden" },
    ".print-area, .print-area *": { visibility: "visible" },
    ".print-area": { position: "absolute", left: 0, top: 0, width: "100%", padding: "2mm", boxShadow: "none" },
    ".rc-page": { pageBreakAfter: "always" },
    ".rc-page:last-child": { pageBreakAfter: "auto" },
  },
};

export default function ReportCardGenerator() {
  const { options, optionList, refresh } = useExamResource("report-card-generation");
  const reduxDispatch = useDispatch();
  const examError = useSelector((s) => s.exam.error);
  const examSuccess = useSelector((s) => s.exam.success);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const currentSession = getCurrentAcademicSession(options, allMasterSettings);

  const [filters, setFilters] = useState({ session: "", classId: "", section: "", examType: "", term: "", examName: "", attendanceTerm: "" });
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [selected, setSelected] = useState({});
  const [previewStudent, setPreviewStudent] = useState(null);
  const [formatId, setFormatId] = useState("cbse");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [printTick, setPrintTick] = useState(0);
  const [printData, setPrintData] = useState(null);
  const [search, setSearch] = useState("");
  const [sessionInitialized, setSessionInitialized] = useState(false);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));
  const termOptions = useMemo(
    () => getSessionTermOptions(
      payload?.terms?.length ? payload.terms : optionList("terms"),
      filters.session || currentSession
    ),
    [payload, optionList, filters.session, currentSession]
  );

  useEffect(() => { reduxDispatch(fetchExam("schedule")); }, [reduxDispatch]);

  useEffect(() => {
    if (!sessionInitialized && currentSession) {
      setFilters((previous) => ({ ...previous, session: currentSession }));
      setSessionInitialized(true);
    }
  }, [currentSession, sessionInitialized]);

  useEffect(() => {
    setPayload(null); setSelected({}); setPreviewStudent(null); setVisibleCount(PAGE_SIZE); setPrintData(null);
  }, [filters.session, filters.classId, filters.section, filters.examType, filters.term, filters.examName, filters.attendanceTerm]);

  const classLabel = useMemo(
    () => optionList("classes").find((c) => c.value === filters.classId)?.label || payload?.className || "",
    [optionList, filters.classId, payload],
  );

  const examNameOptions = useMemo(() => {
    const names = new Set();
    (payload?.schedules || []).forEach((s) => { if (s.examName) names.add(s.examName); });
    (payload?.exams || []).forEach((e) => { if (e.examName) names.add(e.examName); });
    return [...names].map((n) => ({ value: n, label: n }));
  }, [payload]);

  const load = async () => {
    if (!filters.classId || !filters.section) {
      setLoadError("Class and Section are required");
      return;
    }
    setLoading(true); setLoadError("");
    try {
      const data = await reduxDispatch(fetchReportCardData({
        classId: filters.classId, section: filters.section,
        session: filters.session, examName: filters.examName,
        examType: filters.examType, term: filters.term, attendanceTerm: filters.attendanceTerm,
      })).unwrap();
      setPayload(data);
      if (!data.students?.length) setLoadError(data.message || "No students found for this class/section");
      if (data.config?.formats && !data.config.formats[formatId]) {
        const first = FORMATS.find((f) => data.config.formats[f.id] !== false);
        if (first) setFormatId(first.id);
      }
    } catch (e) {
      setLoadError(typeof e === "string" ? e : "Unable to load report card data");
      setPayload(null);
    } finally { setLoading(false); }
  };

  const students = useMemo(() => payload?.students || [], [payload]);
  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.studentName, s.username, s.admissionNo, s.rollNumber, s.fatherName, s.mobile]
        .some((v) => String(v || "").toLowerCase().includes(q)));
  }, [students, search]);

  const selectedCount = Object.keys(selected).length;
  const allSelected = filteredStudents.length > 0 && filteredStudents.every((s) => selected[s.value]);
  const someSelected = selectedCount > 0 && !allSelected;
  const toggleAll = (checked) => setSelected(checked ? Object.fromEntries(filteredStudents.map((s) => [s.value, true])) : {});
  const toggleOne = (s) => setSelected((p) => { const n = { ...p }; if (n[s.value]) delete n[s.value]; else n[s.value] = true; return n; });

  const chosenExams = useMemo(() => (payload ? scopeExams(payload, filters) : []), [payload, filters]);

  const printItems = useMemo(() => {
    if (!payload) return [];
    const list = selectedCount ? students.filter((s) => selected[s.value]) : students;
    return list;
  }, [payload, selected, selectedCount, students]);

  const downloadPdf = () => {
    if (!payload || !printItems.length) return;
    setPrintData({ items: printItems });
    // audit log
    reduxDispatch(createExam({
      resource: "report-card-generation",
      data: {
        className: classLabel, section: filters.section, session: filters.session || payload.session,
        examName: filters.examName || "", format: formatId,
        studentCount: printItems.length, studentIds: printItems.map((s) => s.value),
      },
    }));
    setPrintTick((t) => t + 1);
  };

  useEffect(() => {
    if (!printData || !printTick) return;
    const timer = setTimeout(() => window.print(), 200);
    return () => clearTimeout(timer);
  }, [printData, printTick]);

  const enabledFormats = FORMATS.filter((f) => payload?.config?.formats?.[f.id] !== false);

  return (
    <>
      <ExamPageShell title="Report Card Generator" description="Select class & section → pick students → choose format → preview, print or download PDF." onRefresh={() => { refresh(); reduxDispatch(fetchExam("schedule")); }}>
        <Card elevation={0} sx={cardSx}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Grid container spacing={1.2} alignItems="center">
              <FSelect label="Session" value={filters.session} onChange={setF("session")} options={optionList("sessions")} />
              <FSelect label="Class *" required value={filters.classId} onChange={setF("classId")} options={optionList("classes")} />
              <FSelect label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
              <FSelect label="Exam Type" value={filters.examType} onChange={setF("examType")} options={payload?.examTypes?.length ? payload.examTypes : optionList("examTypes")} />
              <FSelect label="Term" value={filters.term} onChange={setF("term")} options={termOptions} />
              <FSelect label="Exam Name" value={filters.examName} onChange={setF("examName")} options={examNameOptions} />
              <FSelect label="Attendance Term" value={filters.attendanceTerm} onChange={setF("attendanceTerm")} options={termOptions} />
              <Grid item xs={12} sm={6}>
                <Button fullWidth size="small" variant="contained" disableElevation onClick={load} disabled={loading}
                  startIcon={<GroupAdd sx={{ fontSize: 15 }} />}
                  sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, background: `linear-gradient(135deg, ${ACC.teal.main}, ${ACC.teal.dark})`, "&:hover": { filter: "brightness(1.06)" } }}>
                  {loading ? "Loading…" : "Load Students"}
                </Button>
              </Grid>
            </Grid>
            {loadError ? <Alert severity="error" sx={{ mt: 1, fontSize: 11.5, py: 0, borderRadius: R.md }}>{loadError}</Alert> : null}
            {loading ? <LinearProgress sx={{ mt: 1, height: 3, borderRadius: "3px" }} /> : null}
          </CardContent>
        </Card>

        {payload ? (
          <Grid container spacing={1.5}>
            <Grid item xs={12} lg={7}>
              <Card elevation={0} sx={{ ...cardSx, overflow: "hidden" }}>
                <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                  <Stack direction="row" spacing={1} sx={{ mb: 1 }} flexWrap="wrap" useFlexGap alignItems="center">
                    <Typography sx={{ fontSize: 12, fontWeight: 800, color: ACC.indigo.dark }}>
                      {classLabel}{filters.section ? `-${filters.section}` : ""} · {students.length} student(s){selectedCount ? ` · ${selectedCount} selected` : ""}
                    </Typography>
                    <Box sx={{ flexGrow: 1 }} />
                    {selectedCount ? (
                      <Button size="small" variant="text" startIcon={<ClearAll sx={{ fontSize: 13 }} />} onClick={() => setSelected({})}
                        sx={{ textTransform: "none", fontSize: 10.5, color: ACC.rose.dark }}>Clear</Button>
                    ) : null}
                    <Button size="small" variant="contained" disableElevation disabled={!printItems.length} onClick={downloadPdf}
                      startIcon={<PictureAsPdf sx={{ fontSize: 14 }} />}
                      sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, background: `linear-gradient(135deg, ${ACC.rose.main}, ${ACC.rose.dark})`, "&:hover": { filter: "brightness(1.06)" }, "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" } }}>
                      Download PDF{printItems.length ? ` (${printItems.length})` : ""}
                    </Button>
                  </Stack>
                  <TextField size="small" fullWidth placeholder="Search student (name, username, admission no, roll no, father, contact)…" value={search}
                    onChange={(e) => setSearch(e.target.value)} sx={{ mb: 1, "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11.5 } }} />
                  <Box sx={{ overflow: "auto", border: `1px solid ${C.line}`, borderRadius: R.md, maxHeight: 520 }}>
                    <Table size="small" stickyHeader sx={{ "& .MuiTableCell-root": { border: `1px solid ${C.line}` } }}>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ ...headCellSx(ACC.teal), width: 34, px: 0.5 }}>
                            <Checkbox size="small" checked={allSelected} indeterminate={someSelected} onChange={(e) => toggleAll(e.target.checked)}
                              sx={{ color: "#94a3b8", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#5eead4" }, p: 0.5 }} />
                          </TableCell>
                          {["S.No", "Username", "Class", "Section", "Roll No", "Student Name", "Contact No", "Father's Name", "Action"].map((h) => (
                            <TableCell key={h} sx={headCellSx(ACC.teal)}>{h}</TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredStudents.slice(0, visibleCount).map((s, i) => (
                          <TableRow key={s.value} hover sx={{ "&:nth-of-type(even)": { bgcolor: "#fafbff" }, ...(selected[s.value] ? { bgcolor: "#eef2ff" } : {}) }}>
                            <TableCell sx={{ ...tdSx, px: 0.5 }}>
                              <Checkbox size="small" checked={Boolean(selected[s.value])} onChange={() => toggleOne(s)} sx={{ color: C.lineStrong, p: 0.5, "&.Mui-checked": { color: ACC.indigo.main } }} />
                            </TableCell>
                            <TableCell sx={{ ...tdSx, color: C.muted, fontWeight: 600 }}>{i + 1}</TableCell>
                            <TableCell sx={tdSx}>{s.username || "-"}</TableCell>
                            <TableCell sx={tdSx}>{s.className || "-"}</TableCell>
                            <TableCell sx={tdSx}>{s.section || "-"}</TableCell>
                            <TableCell sx={tdSx}>{s.rollNumber || "-"}</TableCell>
                            <TableCell sx={{ ...tdSx, textAlign: "left", fontWeight: 700, color: ACC.indigo.dark, whiteSpace: "nowrap" }}>{s.studentName}</TableCell>
                            <TableCell sx={tdSx}>{s.mobile || "-"}</TableCell>
                            <TableCell sx={{ ...tdSx, textAlign: "left" }}>{s.fatherName || "-"}</TableCell>
                            <TableCell sx={tdSx}>
                              <Button size="small" variant="outlined" startIcon={<Visibility sx={{ fontSize: 13 }} />} onClick={() => setPreviewStudent(s)}
                                sx={{ textTransform: "none", fontSize: 10.5, py: 0.2, px: 0.8, color: ACC.teal.dark, borderColor: ACC.teal.border }}>
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {!filteredStudents.length ? (
                          <TableRow><TableCell colSpan={10} align="center" sx={{ py: 4, color: C.muted, fontSize: 11.5 }}>No students match</TableCell></TableRow>
                        ) : null}
                      </TableBody>
                    </Table>
                  </Box>
                  {filteredStudents.length > visibleCount ? (
                    <Button size="small" variant="text" onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                      sx={{ mt: 1, textTransform: "none", fontSize: 11.5, color: ACC.teal.dark }}>
                      Load More ({filteredStudents.length - visibleCount} remaining)
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={5}>
              <Card elevation={0} sx={cardSx}>
                <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 800, color: ACC.teal.dark, mb: 1 }}>Report Format</Typography>
                  <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                    {enabledFormats.map((f) => (
                      <Chip key={f.id} label={f.label} size="small" clickable onClick={() => setFormatId(f.id)}
                        sx={{ fontSize: 10.5, fontWeight: 600, height: 26, background: formatId === f.id ? ACC.teal.main : "#f1f5f9", color: formatId === f.id ? "#fff" : "#475569" }} />
                    ))}
                  </Stack>
                  {previewStudent ? (
                    <Box sx={{ border: `1px solid ${C.line}`, borderRadius: R.md, overflow: "auto", maxHeight: "70vh", bgcolor: "#fff" }}>
                      <ReportCardPage payload={payload} student={previewStudent} formatId={formatId} classLabel={classLabel} exams={chosenExams} />
                    </Box>
                  ) : (
                    <Box sx={{ border: `1px dashed ${C.lineStrong}`, borderRadius: R.md, p: 4, textAlign: "center" }}>
                      <Typography sx={{ fontSize: 11.5, color: C.muted }}>Click “View” on a student to preview the report card</Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        ) : null}

        {printData ? (
          <>
            <GlobalStyles styles={printStyles} />
            <Box className="print-area">
              {printData.items.map((s) => (
                <ReportCardPage key={s.value} payload={payload} student={s} formatId={formatId} classLabel={classLabel} exams={chosenExams} />
              ))}
            </Box>
          </>
        ) : null}
      </ExamPageShell>
      <ExamNotices error={examError} success={examSuccess} dispatch={reduxDispatch} />
    </>
  );
}
