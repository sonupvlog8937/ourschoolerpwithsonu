import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { flushSync, createPortal } from "react-dom";
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Chip, Collapse, Dialog, DialogActions, DialogContent,
  DialogTitle, GlobalStyles, Grid, Stack, TextField, Typography,
} from "@mui/material";
import {
  Close, ExpandLess, ExpandMore, Print, Refresh, Search, Settings, Visibility, FilterAlt, People, Description,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ExamNotices, ExamPageShell, FSelect, getCurrentAcademicSession, getSessionTermOptions, useExamResource,
} from "./examShared";
import { fetchExam, fetchReportCardConfig, fetchReportCardData } from "../../../state/examSlice";
import { FORMATS, ReportCardPage, scopeExams } from "./reportCardFormats";
import ReportCardSettingsForm, { RC_DEFAULTS, deepMergeConfig } from "./reportCardSettingsForm";
import StudentDetailsModal from "./StudentDetailsModal";

/* ------------------------------------------------------------------ */
/* Design tokens: multi-colour palette, small fonts, minimal radius    */
/* ------------------------------------------------------------------ */
const RADIUS = "2px";
const RAINBOW = "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b,#10b981,#06b6d4)";
const C = {
  indigo: "#4f46e5", violet: "#7c3aed", pink: "#db2777", amber: "#d97706",
  teal: "#0d9488", sky: "#0284c7", slate: "#475569", line: "#e2e8f0", soft: "#f8fafc",
};
const FORMAT_COLORS = [C.teal, C.indigo, C.pink, C.amber, C.sky, C.violet];
const AVATAR_COLORS = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#06b6d4", "#8b5cf6", "#ef4444", "#14b8a6"];

const ease = "all .22s cubic-bezier(.4,0,.2,1)";

const cardSx = (accent) => ({
  mb: 1.5,
  borderRadius: RADIUS,
  border: `1px solid ${C.line}`,
  borderTop: `3px solid ${accent}`,
  boxShadow: "0 1px 3px rgba(15,23,42,.06)",
  transition: ease,
  "&:hover": { boxShadow: "0 4px 14px rgba(15,23,42,.09)" },
  animation: "rcFadeIn .35s ease both",
});

const th = {
  padding: "7px 9px", textAlign: "left", fontSize: 10.5, fontWeight: 700, whiteSpace: "nowrap",
  color: "#312e81", borderBottom: `2px solid #c7d2fe`,
  background: "linear-gradient(90deg,#eef2ff,#fdf2f8)",
};
const td = { padding: "6px 9px", borderBottom: "1px solid #f1f5f9", fontSize: 11.5 };

const initials = (name) => String(name || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

function SectionTitle({ icon, color, children, extra }) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.8} sx={{ mb: 1 }}>
      <Box sx={{
        width: 22, height: 22, display: "grid", placeItems: "center", color: "#fff",
        background: color, borderRadius: RADIUS,
      }}
      >
        {icon}
      </Box>
      <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>{children}</Typography>
      {extra}
    </Stack>
  );
}
SectionTitle.propTypes = {
  icon: PropTypes.node, color: PropTypes.string, children: PropTypes.node, extra: PropTypes.node,
};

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

// screen-only helpers (animation + scrollbar + reduced motion)
const screenStyles = {
  "@keyframes rcFadeIn": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
  "@keyframes rcShine": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
  ".rc-scroll::-webkit-scrollbar": { width: 7, height: 7 },
  ".rc-scroll::-webkit-scrollbar-thumb": { background: "#c7d2fe", borderRadius: 1 },
  ".rc-row": { transition: "background .15s ease" },
  "@media (prefers-reduced-motion: reduce)": { "*": { animation: "none !important", transition: "none !important" } },
};

export default function ReportCard() {
  const { error, success, options, optionList, refresh, dispatch } = useExamResource("report-card");
  const navigate = useNavigate();
  const reduxDispatch = useDispatch();
  const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);
  const currentSession = getCurrentAcademicSession(options, allMasterSettings);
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
  const [sessionInitialized, setSessionInitialized] = useState(false);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));
  const termOptions = useMemo(
    () => getSessionTermOptions(optionList("terms"), filters.session || currentSession),
    [optionList, filters.session, currentSession]
  );

  useEffect(() => {
    reduxDispatch(fetchExam("schedule"));
  }, [reduxDispatch]);

  useEffect(() => {
    if (!sessionInitialized && currentSession) {
      setFilters((previous) => ({ ...previous, session: currentSession }));
      setSessionInitialized(true);
    }
  }, [currentSession, sessionInitialized]);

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

  const visibleStudents = filteredStudents;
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

  const formatColor = (id) => {
    const idx = Math.max(0, FORMATS.findIndex((f) => f.id === id));
    return FORMAT_COLORS[idx % FORMAT_COLORS.length];
  };

  const formatChipSx = (id, active, disabled) => {
    const col = formatColor(id);
    return {
      fontSize: 10.5,
      fontWeight: 600,
      height: 22,
      borderRadius: RADIUS,
      transition: ease,
      border: `1px solid ${active ? col : `${col}55`}`,
      background: active ? col : `${col}12`,
      color: active ? "#fff" : col,
      opacity: disabled ? 0.5 : 1,
      "&:hover": { background: active ? col : `${col}26`, transform: disabled ? "none" : "translateY(-1px)" },
    };
  };

  const stat = (label, value, color) => (
    <Box sx={{
      px: 1.2, py: 0.5, borderRadius: RADIUS, background: `${color}14`, borderLeft: `3px solid ${color}`, minWidth: 82,
    }}
    >
      <Typography sx={{ fontSize: 9.5, color: C.slate, lineHeight: 1.2 }}>{label}</Typography>
      <Typography sx={{ fontSize: 13, fontWeight: 800, color, lineHeight: 1.3 }}>{value}</Typography>
    </Box>
  );

  const primaryBtn = {
    textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: RADIUS, transition: ease,
    background: "linear-gradient(90deg,#4f46e5,#7c3aed,#db2777)", backgroundSize: "200% 100%",
    "&:hover": { backgroundPosition: "100% 0", transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(79,70,229,.3)" },
    "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
  };

  return (
    <>
      <GlobalStyles styles={screenStyles} />
      <ExamPageShell
        title="Term-wise Report Card"
        description="Report card & progress report — select students, customize settings dynamically, preview & print CBSE Pattern."
        onRefresh={() => { refresh(); reduxDispatch(fetchExam("schedule")); }}
      >
        {/* Rainbow strip */}
        <Box sx={{ height: 3, mb: 1.2, background: RAINBOW, backgroundSize: "200% 100%", animation: "rcShine 6s linear infinite", borderRadius: RADIUS }} />

        {/* Filter bar */}
        <Card sx={cardSx(C.indigo)}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 }, background: "linear-gradient(180deg,#f5f3ff 0%,#fff 60%)" }}>
            <SectionTitle icon={<FilterAlt sx={{ fontSize: 14 }} />} color={C.indigo}>
              Step 1 · Choose class &amp; exam
            </SectionTitle>
            <Grid container spacing={1.2} alignItems="center">
              <FSelect label="Session" value={filters.session} onChange={setF("session")} options={optionList("sessions")} />
              <FSelect label="Class *" required value={filters.classId} onChange={setF("classId")} options={optionList("classes")} />
              <FSelect label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
              <FSelect label="Exam Type" value={filters.examType} onChange={setF("examType")} options={optionList("examTypes")} />
              <FSelect label="Term" value={filters.term} onChange={setF("term")} options={termOptions} />
              <FSelect label="Exam Name" value={filters.examName} onChange={setF("examName")} options={examNameOptions} />
              <FSelect label="Attendance Term" value={filters.attendanceTerm} onChange={setF("attendanceTerm")} options={termOptions} />
              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Box sx={{ display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    <Checkbox
                      size="small"
                      checked={Boolean(liveConfig.studentFilters?.showRank)}
                      onChange={(event) => setLiveConfig((previous) => ({
                        ...previous,
                        studentFilters: {
                          ...previous.studentFilters,
                          showRank: event.target.checked,
                        },
                      }))}
                      sx={{ p: 0.5, color: "#94a3b8", "&.Mui-checked": { color: C.amber } }}
                    />
                    <Typography sx={{ fontSize: 11.5, color: C.slate }}>Show Rank</Typography>
                  </Box>
                  <Button
                    fullWidth
                    size="small"
                    variant="contained"
                    disableElevation
                    startIcon={<Refresh sx={{ fontSize: 14 }} />}
                    onClick={load}
                    disabled={loadingData}
                    sx={primaryBtn}
                  >
                    {loadingData ? "Loading…" : "Load Students"}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Settings sx={{ fontSize: 14 }} />}
                    endIcon={settingsOpen ? <ExpandLess sx={{ fontSize: 15 }} /> : <ExpandMore sx={{ fontSize: 15 }} />}
                    onClick={() => setSettingsOpen((o) => !o)}
                    sx={{
                      textTransform: "none", fontSize: 11.5, whiteSpace: "nowrap", color: C.violet, borderColor: "#c4b5fd",
                      borderRadius: RADIUS, transition: ease, "&:hover": { background: "#f5f3ff", borderColor: C.violet },
                    }}
                  >
                    Settings
                  </Button>
                </Stack>
              </Grid>
            </Grid>
            {loadError ? <Alert severity="error" sx={{ mt: 1, fontSize: 11.5, py: 0, borderRadius: RADIUS }}>{loadError}</Alert> : null}
          </CardContent>
        </Card>

        {/* Dynamic Report Card Settings Panel (matches settings screenshot) */}
        <Collapse in={settingsOpen} timeout={280} sx={{ mb: settingsOpen ? 1.5 : 0 }}>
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
            <Card sx={cardSx(C.teal)}>
              <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.2 }} flexWrap="wrap" gap={1}>
                  <Box>
                    <SectionTitle icon={<People sx={{ fontSize: 14 }} />} color={C.teal}>
                      Step 2 · Select students
                    </SectionTitle>
                    <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                      {stat("Total", students.length, C.indigo)}
                      {stat("Showing", filteredStudents.length, C.sky)}
                      {stat("Selected", selectedStudents.length, C.pink)}
                    </Stack>
                  </Box>

                  <Box>
                    <SectionTitle icon={<Description sx={{ fontSize: 14 }} />} color={C.amber}>
                      Step 3 · Pick a format to preview
                    </SectionTitle>
                    <Stack direction="row" spacing={0.6} flexWrap="wrap" alignItems="center" useFlexGap>
                      {enabledFormats.map((f) => (
                        <Chip
                          key={f.id}
                          label={f.label}
                          size="small"
                          clickable={Boolean(selectedStudents.length)}
                          disabled={!selectedStudents.length}
                          onClick={() => pickFormatAndPreview(f.id)}
                          sx={formatChipSx(f.id, formatId === f.id, !selectedStudents.length)}
                        />
                      ))}
                      {selectedStudents.length ? (
                        <Button
                          size="small"
                          variant="contained"
                          disableElevation
                          startIcon={<Visibility sx={{ fontSize: 13 }} />}
                          onClick={() => setBulkPreviewOpen(true)}
                          sx={{ ...primaryBtn, fontSize: 11, py: 0.25 }}
                        >
                          Preview ({selectedStudents.length})
                        </Button>
                      ) : null}
                    </Stack>
                  </Box>
                </Stack>

                <Box className="rc-scroll" sx={{ overflow: "auto", border: `1px solid ${C.line}`, borderRadius: RADIUS, maxHeight: "55vh" }}>
                  <Box sx={{ position: "sticky", top: 0, zIndex: 2, background: "#fff", p: 1, borderBottom: `1px solid ${C.line}` }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Search by name, username, admission no, roll no, contact or father name"
                      value={studentQuery}
                      onChange={(event) => { setStudentQuery(event.target.value); setVisibleCount(15); }}
                      InputProps={{ startAdornment: <Search sx={{ fontSize: 16, color: C.indigo, mr: 0.6 }} /> }}
                      sx={{
                        "& .MuiInputBase-root": {
                          fontSize: 11.5, borderRadius: RADIUS, background: C.soft, transition: ease,
                        },
                        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#c7d2fe" },
                        "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.indigo, borderWidth: 1.5 },
                      }}
                    />
                  </Box>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
                    <thead>
                      <tr style={{ position: "sticky", top: 51, zIndex: 1 }}>
                        <th style={{ ...th, width: 34 }}>
                          <input
                            type="checkbox"
                            checked={allFilteredSelected}
                            onChange={toggleAll}
                            style={{ cursor: "pointer", accentColor: C.indigo }}
                          />
                        </th>
                        {["S.No", "Username", "Class", "Section", "Roll No", "Name", "Contact No", "Father Name", "Action"].map((h) => (
                          <th key={h} style={th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleStudents.map((s, i) => {
                        const sel = isSel(s);
                        const rowBg = sel ? "#ecfeff" : i % 2 ? "#fafaff" : "#fff";
                        return (
                          <tr
                            key={s.value || s.admissionNo || i}
                            className="rc-row"
                            style={{ background: rowBg, boxShadow: sel ? `inset 3px 0 0 ${C.teal}` : "none", cursor: "pointer" }}
                            onClick={() => toggleStudent(s)}
                            onMouseEnter={(e) => { if (!sel) e.currentTarget.style.background = "#eef2ff"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = rowBg; }}
                          >
                            <td style={td} onClick={(e) => e.stopPropagation()}>
                              <input type="checkbox" checked={sel} onChange={() => toggleStudent(s)} style={{ cursor: "pointer", accentColor: C.teal }} />
                            </td>
                            <td style={{ ...td, color: "#94a3b8" }}>{i + 1}</td>
                            <td style={{ ...td, color: C.sky }}>{s.username || "-"}</td>
                            <td style={td}>
                              <span style={{ background: "#ede9fe", color: "#6d28d9", padding: "1px 6px", borderRadius: 2, fontSize: 10.5, fontWeight: 600 }}>{s.className || "-"}</span>
                            </td>
                            <td style={td}>
                              <span style={{ background: "#fce7f3", color: "#be185d", padding: "1px 6px", borderRadius: 2, fontSize: 10.5, fontWeight: 600 }}>{s.section || "-"}</span>
                            </td>
                            <td style={td}>{s.rollNumber || "-"}</td>
                            <td style={{ ...td, fontWeight: 600 }}>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                                <span
                                  style={{
                                    width: 20, height: 20, display: "inline-grid", placeItems: "center", color: "#fff",
                                    fontSize: 9, fontWeight: 700, borderRadius: 2, background: AVATAR_COLORS[i % AVATAR_COLORS.length],
                                  }}
                                >
                                  {initials(s.studentName)}
                                </span>
                                {s.studentName}
                              </span>
                            </td>
                            <td style={td}>{s.mobile || "-"}</td>
                            <td style={td}>{s.fatherName || "-"}</td>
                            <td style={td} onClick={(e) => e.stopPropagation()}>
                              <Stack direction="row" spacing={0.6}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Visibility sx={{ fontSize: 13 }} />}
                                  onClick={() => setPreviewStudent(s)}
                                  sx={{
                                    textTransform: "none", fontSize: 10.5, py: 0.1, px: 0.8, whiteSpace: "nowrap", borderRadius: RADIUS,
                                    color: C.teal, borderColor: "#99f6e4", transition: ease, "&:hover": { background: "#f0fdfa", borderColor: C.teal },
                                  }}
                                >
                                  Preview
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => navigate(`/school/students/admission/view/${s.value || s.studentId || s._id}`)}
                                  sx={{
                                    textTransform: "none", fontSize: 10.5, py: 0.1, px: 0.8, whiteSpace: "nowrap", borderRadius: RADIUS,
                                    color: C.indigo, borderColor: "#c7d2fe", transition: ease, "&:hover": { background: "#eef2ff", borderColor: C.indigo },
                                  }}
                                >
                                  View Details
                                </Button>
                              </Stack>
                            </td>
                          </tr>
                        );
                      })}
                      {!filteredStudents.length ? (
                        <tr><td colSpan={10} style={{ padding: 24, textAlign: "center", color: "#64748b" }}>No students match this search</td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </Box>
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
      <Dialog
        open={bulkPreviewOpen}
        onClose={() => setBulkPreviewOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="paper"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box sx={{ height: 3, background: RAINBOW }} />
        <DialogTitle
          sx={{
            fontSize: 13, fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap",
            background: "linear-gradient(90deg,#eef2ff,#fdf2f8)", color: "#312e81", py: 1.2,
          }}
        >
          <span>
            {FORMATS.find((f) => f.id === formatId)?.label || "Report Card"} — Preview ({selectedStudents.length})
          </span>
          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
            {enabledFormats.map((f) => (
              <Chip
                key={f.id}
                label={f.label}
                size="small"
                clickable
                onClick={() => setFormatId(f.id)}
                sx={formatChipSx(f.id, formatId === f.id, false)}
              />
            ))}
            <Button size="small" onClick={() => setBulkPreviewOpen(false)} sx={{ minWidth: 0, p: 0.5, color: C.pink, borderRadius: RADIUS }}>
              <Close sx={{ fontSize: 17 }} />
            </Button>
          </Stack>
        </DialogTitle>
        <DialogContent className="rc-scroll" dividers sx={{ bgcolor: "#eef2f7", display: "flex", flexDirection: "column", gap: 2 }}>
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
        <DialogActions sx={{ px: 2.5, py: 1.25, bgcolor: C.soft, justifyContent: "flex-end", gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setBulkPreviewOpen(false)}
            sx={{
              textTransform: "none", fontSize: 12, fontWeight: 600, color: "#64748b", borderColor: "#cbd5e1", borderRadius: RADIUS,
              transition: ease, "&:hover": { background: "#f1f5f9" },
            }}
          >
            Close
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            startIcon={<Print sx={{ fontSize: 15 }} />}
            onClick={() => triggerPrint(formatId, selectedStudents)}
            sx={{ ...primaryBtn, fontSize: 12, px: 2.2 }}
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
  const resultColor = (r) => (String(r).toLowerCase().startsWith("pass") ? "#059669" : "#dc2626");
  return (
    <Box className="rc-scroll" sx={{ overflow: "auto", border: `1px solid ${C.line}`, borderRadius: RADIUS }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
        <thead>
          <tr>
            {["Student", "Adm No", "Class", "Term", "Exam", "Total", "%", "Grade", "Result"].map((h) => (
              <th key={h} style={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.slice(0, 50).map((r, i) => (
            <tr key={r._id} style={{ background: i % 2 ? "#fafaff" : "#fff" }}>
              <td style={{ ...td, fontWeight: 600 }}>{r.studentName}</td>
              <td style={td}>{r.admissionNo}</td>
              <td style={td}>{r.className}</td>
              <td style={td}>{r.term}</td>
              <td style={td}>{r.examName}</td>
              <td style={{ ...td, color: C.indigo, fontWeight: 600 }}>{r.totalMarks}</td>
              <td style={{ ...td, color: C.sky, fontWeight: 600 }}>{r.percentage}%</td>
              <td style={{ ...td, color: C.amber, fontWeight: 700 }}>{r.grade}</td>
              <td style={{ ...td, color: resultColor(r.result), fontWeight: 700 }}>{r.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  );
}
ExamMiniTable.propTypes = { records: PropTypes.array, loading: PropTypes.bool };