import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  Alert,
  Box,
  Button,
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
import DownloadIcon from "@mui/icons-material/Download";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SearchIcon from "@mui/icons-material/Search";
import UploadIcon from "@mui/icons-material/Upload";
import {
  downloadExamTemplate,
  fetchExam,
  fetchExamOptions,
  fetchExamStudents,
  saveSubjectRemarksBulk,
} from "../../../state/examSlice";
import { ExamNotices } from "./examShared";

const RESOURCE = "subject-remarks";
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

export default function SubjectRemarks() {
  const dispatch = useDispatch();
  const options = useSelector((s) => s.exam?.options || {});
  const schedules = useSelector((s) => s.exam?.byResource?.schedule || []);
  const examSystems = useSelector((s) => s.exam?.byResource?.system || []);
  const singleRemarkDocs = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const allRemarkDocs = useSelector((s) => s.exam?.byResource?.["subject-remarks-all"] || []);
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [filters, setFilters] = useState({ classId: "", section: "", term: "", examType: "" });
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [remarksMap, setRemarksMap] = useState({});
  const [studentFilter, setStudentFilter] = useState("");
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    dispatch(fetchExamOptions());
    dispatch(fetchExam("schedule"));
    dispatch(fetchExam("system"));
    dispatch(fetchExam(RESOURCE));
    dispatch(fetchExam("subject-remarks-all"));
  }, [dispatch]);

  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const termOptions = useMemo(() => options?.terms || [], [options]);
  const examTypeOptions = useMemo(() => options?.examTypes || [], [options]);
  const allSubjects = useMemo(() => options?.subjects || [], [options]);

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
    const set = new Set();
    matchedSch.forEach((sch) => (sch.subjects || []).forEach((s) => s.subjectName && set.add(s.subjectName)));
    if (set.size > 0) return Array.from(set);

    const sys = (examSystems || []).find(
      (s) => s.className === classLabel || (s.classAssignments || []).some((a) => a.className === classLabel)
    );
    if (sys) {
      const subs = sys.subjects?.length
        ? sys.subjects
        : (sys.subjectAssignments || []).filter((a) => a.enabled !== false);
      subs.forEach((s) => s.subjectName && set.add(s.subjectName));
    }
    if (set.size > 0) return Array.from(set);

    const cls = classOptions.find((c) => c.value === filters.classId);
    if (cls?.subjectIds?.length) {
      allSubjects.filter((s) => cls.subjectIds.includes(s.id)).forEach((s) => set.add(s.label));
    }
    return Array.from(set);
  }, [schedules, examSystems, classOptions, allSubjects, classLabel, filters.classId, filters.section, filters.examType]);

  const setFilter = (key) => (e) => setFilters((p) => ({ ...p, [key]: e.target.value }));

  const handleSearch = () => {
    setErrMsg("");
    setMsg("");
    if (!filters.classId || !filters.term) {
      setErrMsg("Please select Class and Term.");
      return;
    }
    setSelectedSubject("");
    setHasSearched(true);
  };

  const onEnterSearch = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const openSubjectEntry = async (subj) => {
    setErrMsg("");
    setMsg("");
    setStudentFilter("");
    setSelectedSubject(subj);
    setStudentsLoading(true);
    try {
      const [list, freshSingle, freshAll] = await Promise.all([
        dispatch(fetchExamStudents({ classId: filters.classId, section: filters.section || undefined })).unwrap(),
        dispatch(fetchExam(RESOURCE)).unwrap().catch(() => null),
        dispatch(fetchExam("subject-remarks-all")).unwrap().catch(() => null),
      ]);
      const studentArr = Array.isArray(list) ? list : [];
      setStudents(studentArr);

      const docsSingle = freshSingle?.records || singleRemarkDocs || [];
      const docsAll = freshAll?.records || allRemarkDocs || [];
      const combined = [...docsSingle, ...docsAll];

      const init = {};
      studentArr.forEach((stu) => {
        const found = combined.find(
          (r) =>
            r.subject === subj &&
            (r.admissionNo === stu.admissionNo || String(r.studentId) === String(stu.value)) &&
            (!filters.term || r.term === filters.term || !r.term) &&
            (!filters.examType || r.examType === filters.examType || !r.examType)
        );
        init[stu.value] = found?.remark || "";
      });
      setRemarksMap(init);
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Unable to load students.");
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleSaveRemarks = async () => {
    setErrMsg("");
    setMsg("");
    const rows = students
      .filter((stu) => String(remarksMap[stu.value] || "").trim() !== "")
      .map((stu) => ({
        studentId: stu.value,
        studentName: stu.studentName || stu.label,
        admissionNo: stu.admissionNo,
        rollNumber: stu.rollNumber,
        remark: String(remarksMap[stu.value]).trim(),
      }));
    if (!rows.length) {
      setErrMsg("Enter at least one remark before saving.");
      return;
    }
    try {
      const res = await dispatch(
        saveSubjectRemarksBulk({
          className: classLabel,
          section: filters.section || "",
          term: filters.term,
          examType: filters.examType || "",
          subject: selectedSubject,
          rows,
        })
      ).unwrap();
      setMsg(res?.message || "Remarks saved successfully.");
      dispatch(fetchExam(RESOURCE));
      dispatch(fetchExam("subject-remarks-all"));
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Failed to save remarks.");
    }
  };

  const handleDownloadTemplate = () => {
    downloadExamTemplate({
      kind: "remarks",
      className: classLabel,
      section: filters.section,
      examName: `${classLabel} - ${selectedSubject}`,
      examType: filters.examType,
      term: filters.term,
    });
  };

  const handleUploadExcel = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrMsg("");
    setMsg("");
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
      const next = { ...remarksMap };
      let matched = 0;
      rows.forEach((r) => {
        const adm = String(r["Admission NO"] || r["Admission No"] || r.admissionNo || "").trim();
        const roll = String(r["Roll No"] || r["Roll NO"] || r.rollNumber || "").trim();
        const val = String(r[selectedSubject] ?? r.Remark ?? r.remark ?? "").trim();
        if (!val) return;
        const stu = students.find((s) => (adm && s.admissionNo === adm) || (roll && String(s.rollNumber) === roll));
        if (stu) {
          next[stu.value] = val;
          matched += 1;
        }
      });
      setRemarksMap(next);
      setMsg(`Loaded ${matched} remark(s) from Excel. Click Save Remarks to persist.`);
    } catch (err) {
      setErrMsg("Unable to parse Excel file.");
    }
  };

  const filledCount = useMemo(
    () => students.filter((s) => String(remarksMap[s.value] || "").trim() !== "").length,
    [students, remarksMap]
  );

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

  /* ======================= ENTRY VIEW ======================= */
  if (selectedSubject) {
    const subjColor = ACCENTS[Math.max(0, subjectsList.indexOf(selectedSubject)) % ACCENTS.length];
    return (
      <Box sx={pageSx}>
        <Box sx={{ ...bannerSx, background: `linear-gradient(90deg,${subjColor},#8b5cf6 55%,#ec4899)` }}>
          <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>{selectedSubject} — Remarks</Typography>
          <Typography sx={{ fontSize: 11, opacity: 0.92 }}>
            {[classLabel, filters.section, filters.term, filters.examType || "Whole term"].filter(Boolean).join("  ·  ")}
          </Typography>
        </Box>

        <Section
          step={2}
          color={subjColor}
          title="Write remarks"
          hint={`${students.length} student(s) · ${filledCount} remark(s) filled`}
          action={
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
                onClick={() => setSelectedSubject("")}
                sx={outlineBtnSx("#334155", "#fff")}
              >
                Back
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<DownloadIcon sx={{ fontSize: 15 }} />}
                onClick={handleDownloadTemplate}
                sx={outlineBtnSx("#334155", "#fff")}
              >
                Template
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<UploadIcon sx={{ fontSize: 15 }} />}
                onClick={() => fileRef.current?.click()}
                sx={outlineBtnSx("#0d9488", "#f0fdfa")}
              >
                Upload
              </Button>
              <input ref={fileRef} type="file" hidden accept=".xlsx,.xls,.csv" onChange={handleUploadExcel} />
              <Button
                size="small"
                variant="contained"
                disabled={saving}
                onClick={handleSaveRemarks}
                startIcon={saving ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <SaveOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={actionBtnSx("#f97316", "#ea580c")}
              >
                {saving ? "Saving..." : "Save Remarks"}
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
                <Box component="span" sx={chipSx(C.teal)}>{filledCount}/{students.length} filled</Box>
                <Box component="span" sx={chipSx(C.pink)}>{filters.term}</Box>
                <Box component="span" sx={chipSx(C.amber)}>{filters.examType || "Whole term"}</Box>
              </Stack>

              <TableContainer
                component={Paper}
                elevation={0}
                sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto", maxHeight: 520 }}
              >
                <Table size="small" stickyHeader sx={{ minWidth: 680 }}>
                  <TableHead>
                    <TableRow>
                      {["Roll No", "Username", "Name", "Sec"].map((h) => (
                        <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                      ))}
                      <TableCell sx={{ ...headCellSx, background: subjColor, minWidth: 260 }}>{selectedSubject} — Remark</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleStudents.length > 0 ? (
                      visibleStudents.map((stu, idx) => {
                        const dot = ACCENTS[idx % ACCENTS.length];
                        const filled = String(remarksMap[stu.value] || "").trim() !== "";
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
                            <TableCell sx={{ fontSize: 11.5, color: C.muted }}>{stu.rollNumber || "-"}</TableCell>
                            <TableCell sx={{ fontSize: 11.5, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{stu.username || "-"}</TableCell>
                            <TableCell sx={{ fontSize: 11.5, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                <Box sx={{ width: 7, height: 7, borderRadius: "1px", bgcolor: dot, flexShrink: 0 }} />
                                <span>{stu.studentName || stu.label}</span>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ fontSize: 11.5 }}>{stu.section || "-"}</TableCell>
                            <TableCell sx={{ bgcolor: `${subjColor}0a` }}>
                              <TextField
                                fullWidth
                                size="small"
                                placeholder="Enter remark"
                                value={remarksMap[stu.value] || ""}
                                onChange={(e) => setRemarksMap((p) => ({ ...p, [stu.value]: e.target.value }))}
                                inputProps={{ style: { padding: "5px 8px", fontSize: 12 } }}
                                sx={{
                                  "& .MuiOutlinedInput-root": {
                                    borderRadius: R,
                                    bgcolor: "#fff",
                                    transition: EASE,
                                    "& fieldset": { borderColor: filled ? `${subjColor}88` : C.line },
                                    "&:hover fieldset": { borderColor: subjColor },
                                    "&.Mui-focused fieldset": { borderColor: subjColor, borderWidth: "1px" },
                                  },
                                }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 5, color: "#94a3b8", border: "none" }}>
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
        <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Subject Remarks</Typography>
        <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
          Choose class and term, then open a subject to write remarks for all students
        </Typography>
      </Box>

      <Section step={1} color={C.indigo} title="Select class & term" hint="Class and Term are required (press Enter to search)">
        <Box
          onKeyDown={onEnterSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 1fr auto" },
            gap: 1.25,
            alignItems: "end",
          }}
        >
          <SelectField label="Class *" color={C.teal} placeholder="Select Class" value={filters.classId} onChange={setFilter("classId")} options={classOptions} />
          <SelectField label="Section" color={C.amber} placeholder="All Sections" value={filters.section} onChange={setFilter("section")} options={sectionOptions} />
          <SelectField label="Term *" color={C.pink} placeholder="Select Term" value={filters.term} onChange={setFilter("term")} options={termOptions} />
          <SelectField label="Exam (PT / SEM)" color={C.indigo} placeholder="Whole term" value={filters.examType} onChange={setFilter("examType")} options={examTypeOptions} />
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
        hint={hasSearched && subjectsList.length ? `${subjectsList.length} subject(s) · click one to write remarks` : "Search above to see subjects"}
      >
        {!hasSearched ? (
          <Stack alignItems="center" spacing={0.75} sx={{ py: 4, color: "#94a3b8" }}>
            <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
            <Typography sx={{ fontSize: 12 }}>Select class and term, then click Search to view subjects</Typography>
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
                  key={subj}
                  role="button"
                  tabIndex={0}
                  onClick={() => openSubjectEntry(subj)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openSubjectEntry(subj);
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
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.text, lineHeight: 1.25 }}>{subj}</Typography>
                  <Typography sx={{ fontSize: 10.5, color }}>Write remarks</Typography>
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