import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { flushSync, createPortal } from "react-dom";
import {
  Alert, Box, Button, Card, CardContent, Chip, Collapse, Dialog, DialogActions, DialogContent,
  DialogTitle, GlobalStyles, Grid, Stack, TextField, Typography,
} from "@mui/material";
import { Close, ExpandLess, ExpandMore, Print, Refresh, Settings, Visibility } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  ExamNotices, ExamPageShell, FSelect, useExamResource,
} from "./examShared";
import { fetchExam, fetchReportCardConfig, fetchReportCardData } from "../../../state/examSlice";
import { FORMATS, ReportCardPage, scopeExams } from "./reportCardFormats";
import ReportCardSettingsForm, { RC_DEFAULTS, deepMergeConfig } from "./reportCardSettingsForm";
import StudentDetailsModal from "./StudentDetailsModal";

// Print fix:
// - report cards are rendered in a portal directly under <body> (.report-print-root)
// - on screen the root is hidden; on print everything else is display:none
//   so no blank sheets are produced and nothing is pushed off-screen.
const printStyles = {
  ".report-print-root": { display: "none" },
  "@page": { size: "A4 portrait", margin: "6mm" },
  "@media print": {
    "html, body": {
      margin: 0,
      padding: 0,
      background: "#fff",
      height: "auto !important",
      overflow: "visible !important",
    },
    "body > *:not(.report-print-root)": { display: "none !important" },
    ".report-print-root": {
      display: "block !important",
      position: "static !important",
      width: "100% !important",
      background: "#fff",
    },
    ".report-print-root, .report-print-root *": { visibility: "visible !important" },
    "*": { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" },
    ".rc-page": {
      pageBreakAfter: "always",
      breakAfter: "page",
      pageBreakInside: "avoid",
      breakInside: "avoid",
    },
    ".rc-page:last-child": { pageBreakAfter: "auto", breakAfter: "auto" },
  },
};

export default function ReportCard() {
  const { error, success, optionList, refresh, dispatch } = useExamResource("report-card");
  const reduxDispatch = useDispatch();
  const [filters, setFilters] = useState({ classId: "", section: "", examName: "", examType: "", term: "", session: "", attendanceTerm: "" });
  const [payload, setPayload] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [loadingData, setLoadingData] = useState(false);
  const [formatId, setFormatId] = useState("cbse");
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [liveConfig, setLiveConfig] = useState(RC_DEFAULTS);
  const [visibleCount, setVisibleCount] = useState(15);
  const [studentQuery, setStudentQuery] = useState("");
  const [previewStudent, setPreviewStudent] = useState(null);
  const [bulkPreviewOpen, setBulkPreviewOpen] = useState(false);
  const [printListOverride, setPrintListOverride] = useState(null);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    reduxDispatch(fetchExam("schedule"));
  }, [reduxDispatch]);

  const classLabel = useMemo(
    () => optionList("classes").find((c) => c.value === filters.classId)?.label || payload?.className || "",
    [optionList, filters.classId, payload],
  );

  // load saved report-card settings for this class/session scope
  useEffect(() => {
    reduxDispatch(fetchReportCardConfig({ className: classLabel, section: filters.section, session: filters.session }));
  }, [classLabel, filters.section, filters.session, reduxDispatch]);

  const savedConfig = useSelector((s) => s.exam.reportCardConfig);
  useEffect(() => {
    if (savedConfig) {
      setLiveConfig(deepMergeConfig(RC_DEFAULTS, savedConfig));
    }
  }, [savedConfig]);

  const examNameOptions = useMemo(() => {
    const names = new Set();
    (payload?.schedules || []).forEach((s) => { if (s.examName) names.add(s.examName); });
    (payload?.exams || []).forEach((e) => { if (e.examName) names.add(e.examName); });
    return [...names].map((n) => ({ value: n, label: n }));
  }, [payload]);

  const load = async () => {
    if (!filters.classId || !filters.section) { setLoadError("Class and Section are required"); return; }
    setLoadingData(true); setLoadError(""); setSelectedIds([]); setVisibleCount(15);
    try {
      const data = await reduxDispatch(fetchReportCardData({
        classId: filters.classId, section: filters.section,
        session: filters.session, examName: filters.examName,
        examType: filters.examType, term: filters.term, attendanceTerm: filters.attendanceTerm,
      })).unwrap();
      setPayload(data);
      if (data?.config) {
        setLiveConfig(deepMergeConfig(RC_DEFAULTS, data.config));
      }
      if (!data.students?.length) setLoadError(data.message || "No students found for this class/section");
      if (data.config?.formats && data.config.formats[formatId] === false) {
        const first = FORMATS.find((f) => data.config.formats[f.id] !== false);
        if (first) setFormatId(first.id);
      }
    } catch (e) { setLoadError(typeof e === "string" ? e : "Unable to load report card data"); setPayload(null); }
    finally { setLoadingData(false); }
  };

  const effectivePayload = useMemo(
    () => (payload ? { ...payload, config: liveConfig } : null),
    [payload, liveConfig],
  );

  const students = useMemo(() => effectivePayload?.students || [], [effectivePayload]);
  const filteredStudents = useMemo(() => {
    const query = studentQuery.trim().toLowerCase();
    if (!query) return students;
    return students.filter((s) => [
      s.studentName, s.username, s.admissionNo, s.rollNumber,
      s.fatherName, s.mobile, s.className, s.section,
    ].some((value) => String(value || "").toLowerCase().includes(query)));
  }, [students, studentQuery]);
  const chosenExams = useMemo(() => (effectivePayload ? scopeExams(effectivePayload, filters) : []), [effectivePayload, filters]);
  const enabledFormats = FORMATS.filter((f) => liveConfig?.formats?.[f.id] !== false);

  const visibleStudents = filteredStudents.slice(0, visibleCount);
  const isSel = (s) => selectedIds.includes(s.value);
  const selectedStudents = students.filter((s) => selectedIds.includes(s.value));
  const allFilteredSelected = filteredStudents.length > 0 && filteredStudents.every(isSel);
  const toggleStudent = (s) => setSelectedIds((p) => (p.includes(s.value) ? p.filter((id) => id !== s.value) : [...p, s.value]));
  const toggleAll = () => setSelectedIds((p) => (allFilteredSelected
    ? p.filter((id) => !filteredStudents.some((s) => s.value === id))
    : [...new Set([...p, ...filteredStudents.map((s) => s.value)])]));

  const triggerPrint = (fid, list) => {
    flushSync(() => {
      setFormatId(fid);
      setPrintListOverride(list || null);
    });
    setTimeout(() => {
      window.print();
      setPrintListOverride(null);
    }, 300);
  };

  const pickFormatAndPreview = (fid) => {
    setFormatId(fid);
    if (!selectedStudents.length) {
      setLoadError("Select student(s) first — tick checkbox or Select All");
      return;
    }
    setLoadError("");
    setBulkPreviewOpen(true);
  };

  const studentsToPrint = printListOverride || selectedStudents;

  return (
    <>
      <ExamPageShell
        title="Term-wise Report Card"
        description="Report card & progress report — select students, customize settings dynamically, preview & print CBSE Pattern."
        onRefresh={() => { refresh(); reduxDispatch(fetchExam("schedule")); }}
      >
        {/* Filter bar */}
        <Card sx={{ mb: 1.5, borderRadius: "3px", border: "1px solid #e2e8f0" }}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Grid container spacing={1.2} alignItems="center">
              <FSelect label="Session" value={filters.session} onChange={setF("session")} options={optionList("sessions")} />
              <FSelect label="Class *" required value={filters.classId} onChange={setF("classId")} options={optionList("classes")} />
              <FSelect label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
              <FSelect label="Exam Type" value={filters.examType} onChange={setF("examType")} options={optionList("examTypes")} />
              <FSelect label="Term" value={filters.term} onChange={setF("term")} options={optionList("terms")} />
              <FSelect label="Exam Name" value={filters.examName} onChange={setF("examName")} options={examNameOptions} />
              <FSelect label="Attendance Term" value={filters.attendanceTerm} onChange={setF("attendanceTerm")} options={optionList("terms")} />
              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1}>
                  <Button
                    fullWidth
                    size="small"
                    variant="contained"
                    disableElevation
                    startIcon={<Refresh sx={{ fontSize: 14 }} />}
                    onClick={load}
                    disabled={loadingData}
                    sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600 }}
                  >
                    {loadingData ? "Loading…" : "Load Students"}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Settings sx={{ fontSize: 14 }} />}
                    endIcon={settingsOpen ? <ExpandLess sx={{ fontSize: 15 }} /> : <ExpandMore sx={{ fontSize: 15 }} />}
                    onClick={() => setSettingsOpen((o) => !o)}
                    sx={{ textTransform: "none", fontSize: 11.5, whiteSpace: "nowrap", color: "#4f46e5", borderColor: "#c7d2fe" }}
                  >
                    Settings
                  </Button>
                </Stack>
              </Grid>
            </Grid>
            {loadError ? <Alert severity="error" sx={{ mt: 1, fontSize: 11.5 }}>{loadError}</Alert> : null}
          </CardContent>
        </Card>

        {/* Dynamic Report Card Settings Panel (matches settings screenshot) */}
        <Collapse in={settingsOpen} sx={{ mb: 1.5 }}>
          <ReportCardSettingsForm
            embedded
            skipInitialFetch
            value={liveConfig}
            onChange={setLiveConfig}
            scope={{ className: classLabel, section: filters.section, session: filters.session }}
            onSaved={(saved) => {
              if (saved) setLiveConfig(deepMergeConfig(RC_DEFAULTS, saved));
            }}
          />
        </Collapse>

        {effectivePayload ? (
          <>
            <Card sx={{ mb: 1.5, borderRadius: "3px", border: "1px solid #e2e8f0" }}>
              <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }} flexWrap="wrap" spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>Students ({students.length})</Typography>
                    {selectedStudents.length ? (
                      <Chip label={`${selectedStudents.length} selected`} size="small" sx={{ fontSize: 10.5, fontWeight: 700, background: "#ccfbf1", color: "#0f766e" }} />
                    ) : null}
                    {selectedStudents.length ? (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Visibility sx={{ fontSize: 13 }} />}
                        onClick={() => setBulkPreviewOpen(true)}
                        sx={{ textTransform: "none", fontSize: 11, py: 0.2, color: "#0d9488", borderColor: "#99f6e4" }}
                      >
                        Preview Selected ({selectedStudents.length})
                      </Button>
                    ) : null}
                  </Stack>
                  <Stack direction="row" spacing={0.6} flexWrap="wrap" alignItems="center">
                    {enabledFormats.map((f) => (
                      <Chip
                        key={f.id}
                        label={f.label}
                        size="small"
                        clickable={Boolean(selectedStudents.length)}
                        disabled={!selectedStudents.length}
                        onClick={() => pickFormatAndPreview(f.id)}
                        sx={{
                          fontSize: 10.5,
                          fontWeight: 600,
                          background: formatId === f.id ? "#0d9488" : "#f1f5f9",
                          color: formatId === f.id ? "#fff" : "#475569",
                        }}
                      />
                    ))}
                  </Stack>
                </Stack>
                <Box sx={{ overflow: "auto", border: "1px solid #e2e8f0", borderRadius: "3px", maxHeight: "55vh" }}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search students by name, username, admission no, roll no, contact or father name"
                    value={studentQuery}
                    onChange={(event) => { setStudentQuery(event.target.value); setVisibleCount(15); }}
                    sx={{ p: 1, "& .MuiInputBase-root": { fontSize: 11.5 } }}
                  />
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
                    <thead>
                      <tr style={{ background: "#f1f5f9", position: "sticky", top: 0 }}>
                        <th style={{ padding: "6px 8px", borderBottom: "1px solid #e2e8f0", width: 34 }}>
                          <input
                            type="checkbox"
                            checked={allFilteredSelected}
                            onChange={toggleAll}
                            style={{ cursor: "pointer" }}
                          />
                        </th>
                        {["S.No", "Username", "Class", "Section", "Roll No", "Name", "Contact No", "Father Name", "Action"].map((h) => (
                          <th key={h} style={{ padding: "6px 8px", textAlign: "left", borderBottom: "1px solid #e2e8f0", fontSize: 10.5, whiteSpace: "nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleStudents.map((s, i) => {
                        const sel = isSel(s);
                        return (
                          <tr
                            key={s.value || s.admissionNo || i}
                            style={{ background: sel ? "#f0fdfa" : "#fff" }}
                            onMouseEnter={(e) => { if (!sel) e.currentTarget.style.background = "#f8fafc"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = sel ? "#f0fdfa" : "#fff"; }}
                          >
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }} onClick={(e) => e.stopPropagation()}>
                              <input type="checkbox" checked={sel} onChange={() => toggleStudent(s)} style={{ cursor: "pointer" }} />
                            </td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{i + 1}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{s.username || "-"}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{s.className || "-"}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{s.section || "-"}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{s.rollNumber || "-"}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9", fontWeight: 600 }}>{s.studentName}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{s.mobile || "-"}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{s.fatherName || "-"}</td>
                            <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Visibility sx={{ fontSize: 13 }} />}
                                onClick={() => setPreviewStudent(s)}
                                sx={{ textTransform: "none", fontSize: 10.5, py: 0.2, px: 0.8, whiteSpace: "nowrap" }}
                              >
                                View Details
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                      {!filteredStudents.length ? (
                        <tr><td colSpan={10} style={{ padding: 20, textAlign: "center", color: "#64748b" }}>No students match this search</td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </Box>
                {filteredStudents.length > visibleCount ? (
                  <Button
                    size="small"
                    fullWidth
                    onClick={() => setVisibleCount((c) => c + 15)}
                    sx={{ mt: 0.8, textTransform: "none", fontSize: 11, color: "#0d9488" }}
                  >
                    Load More ({filteredStudents.length - visibleCount} remaining)
                  </Button>
                ) : null}
              </CardContent>
            </Card>

            {/* Print area: rendered in a portal under <body>, hidden on screen, shown only in print */}
            {studentsToPrint.length ? (
              <>
                <GlobalStyles styles={printStyles} />
                {createPortal(
                  <div className="report-print-root">
                    {studentsToPrint.map((s) => (
                      <ReportCardPage
                        key={s.value}
                        payload={effectivePayload}
                        student={s}
                        formatId={formatId}
                        classLabel={classLabel}
                        exams={chosenExams}
                      />
                    ))}
                  </div>,
                  document.body,
                )}
              </>
            ) : null}
          </>
        ) : null}
      </ExamPageShell>

      {/* Student Details & Report Card Preview modal */}
      <StudentDetailsModal
        open={Boolean(previewStudent)}
        onClose={() => setPreviewStudent(null)}
        student={previewStudent}
        payload={effectivePayload}
        classLabel={classLabel}
        exams={chosenExams}
        enabledFormats={enabledFormats}
        formatId={formatId}
        onFormatChange={setFormatId}
        onPrint={triggerPrint}
      />

      {/* Selected students format preview modal */}
      <Dialog open={bulkPreviewOpen} onClose={() => setBulkPreviewOpen(false)} maxWidth="md" fullWidth scroll="paper">
        <DialogTitle sx={{ fontSize: 13, fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <span>
            {FORMATS.find((f) => f.id === formatId)?.label || "Report Card"} — Preview ({selectedStudents.length})
          </span>
          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap">
            {enabledFormats.map((f) => (
              <Chip
                key={f.id}
                label={f.label}
                size="small"
                clickable
                onClick={() => setFormatId(f.id)}
                sx={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  background: formatId === f.id ? "#0d9488" : "#f1f5f9",
                  color: formatId === f.id ? "#fff" : "#475569",
                }}
              />
            ))}
            <Button size="small" onClick={() => setBulkPreviewOpen(false)} sx={{ minWidth: 0, p: 0.5 }}><Close sx={{ fontSize: 17 }} /></Button>
          </Stack>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: "#f1f5f9", display: "flex", flexDirection: "column", gap: 2 }}>
          {effectivePayload && selectedStudents.map((s) => (
            <ReportCardPage
              key={s.value}
              payload={effectivePayload}
              student={s}
              formatId={formatId}
              classLabel={classLabel}
              exams={chosenExams}
            />
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.25, bgcolor: "#f8fafc", justifyContent: "flex-end", gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setBulkPreviewOpen(false)}
            sx={{ textTransform: "none", fontSize: 12, fontWeight: 600, color: "#64748b", borderColor: "#cbd5e1" }}
          >
            Close
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            startIcon={<Print sx={{ fontSize: 15 }} />}
            onClick={() => triggerPrint(formatId, selectedStudents)}
            sx={{ textTransform: "none", fontSize: 12, fontWeight: 700, px: 2.2, bgcolor: "#0d9488", "&:hover": { bgcolor: "#0f766e" } }}
          >
            Print / Save PDF ({selectedStudents.length})
          </Button>
        </DialogActions>
      </Dialog>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}

function ExamMiniTable({ records, loading }) {
  if (loading) return <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>Loading…</Typography>;
  if (!records?.length) return <Typography sx={{ fontSize: 11.5, color: "#94a3b8" }}>No generated report cards yet</Typography>;
  return (
    <Box sx={{ overflow: "auto", border: "1px solid #e2e8f0", borderRadius: "3px" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
        <thead>
          <tr style={{ background: "#f1f5f9" }}>
            {["Student", "Adm No", "Class", "Term", "Exam", "Total", "%", "Grade", "Result"].map((h) => (
              <th key={h} style={{ padding: "6px 8px", textAlign: "left", borderBottom: "1px solid #e2e8f0" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.slice(0, 50).map((r) => (
            <tr key={r._id}>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.studentName}</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.admissionNo}</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.className}</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.term}</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.examName}</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.totalMarks}</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.percentage}%</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.grade}</td>
              <td style={{ padding: "5px 8px", borderBottom: "1px solid #f1f5f9" }}>{r.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  );
}
ExamMiniTable.propTypes = { records: PropTypes.array, loading: PropTypes.bool };
