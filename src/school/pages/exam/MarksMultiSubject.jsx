import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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
import DownloadIcon from "@mui/icons-material/Download";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import UploadIcon from "@mui/icons-material/Upload";
import SearchIcon from "@mui/icons-material/Search";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import {
  downloadExamTemplate,
  fetchExam,
  fetchExamOptions,
  fetchExamStudents,
  importExamMarks,
} from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";
import { ExamNotices, getCurrentAcademicSession } from "./examShared";

const RESOURCE = "marks-multi-subject";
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

const escHtml = (v) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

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

export default function MarksMultiSubject() {
  const dispatch = useDispatch();
  const schoolData = useSelector((s) => s.school?.data || s.school?.schoolData);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const options = useSelector((s) => s.exam?.options || {});
  const schedules = useSelector((s) => s.exam?.byResource?.schedule || []);
  const examSystems = useSelector((s) => s.exam?.byResource?.system || []);
  const gradingSystems = useSelector((s) => s.exam?.byResource?.["grading-system"] || []);
  const marksList = useSelector((s) => s.exam?.byResource?.marks || []);
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [filters, setFilters] = useState({ classId: "", section: "", examType: "" });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [grid, setGrid] = useState({});
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    dispatch(fetchExamOptions());
    dispatch(fetchExam("schedule"));
    dispatch(fetchExam("system"));
    dispatch(fetchExam("grading-system"));
    dispatch(fetchExam("marks"));
    if (!schoolData) dispatch(fetchSchoolData());
  }, [dispatch, schoolData]);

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
    const matchedSchedules = (schedules || []).filter((sch) => {
      if (sch.status === "Inactive") return false;
      if (sch.className !== classLabel) return false;
      if (filters.section && sch.section && sch.section !== filters.section) return false;
      if (filters.examType && sch.examType !== filters.examType && sch.examName !== filters.examType) return false;
      return true;
    });

    const bySubj = new Map();
    for (const sch of matchedSchedules) {
      for (const sub of sch.subjects || []) {
        if (sub.subjectName && !bySubj.has(sub.subjectName)) {
          bySubj.set(sub.subjectName, {
            subjectName: sub.subjectName,
            maxMarks: Number(sub.maxMarks) || 100,
            passingMarks: Number(sub.passingMarks) || 33,
          });
        }
      }
    }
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
          bySubj.set(s.subjectName, {
            subjectName: s.subjectName,
            maxMarks: Number(s.maxMarks) || 100,
            passingMarks: Number(s.passMarks ?? s.passingMarks) || 33,
          });
        }
      });
    }
    if (bySubj.size > 0) return Array.from(bySubj.values());

    const cls = classOptions.find((c) => c.value === filters.classId);
    if (cls?.subjectIds?.length) {
      allSubjects
        .filter((s) => cls.subjectIds.includes(s.id))
        .forEach((s) => bySubj.set(s.label, { subjectName: s.label, maxMarks: 100, passingMarks: 33 }));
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

  const handleSearch = async () => {
    setErrMsg("");
    setMsg("");
    if (!filters.classId || !filters.section || !filters.examType) {
      setErrMsg("Please select Class, Section, and Exam Type.");
      return;
    }
    setStudentsLoading(true);
    setHasSearched(true);
    try {
      const [list, freshMarks] = await Promise.all([
        dispatch(
          fetchExamStudents({ classId: filters.classId, section: filters.section })
        ).unwrap(),
        dispatch(fetchExam("marks")).unwrap().catch(() => null),
      ]);
      const studentArr = Array.isArray(list) ? list : [];
      setStudents(studentArr);

      const docs = freshMarks?.records || marksList || [];
      const norm = (v) => String(v || "").trim().toLowerCase();
      const init = {};
      studentArr.forEach((stu) => {
        const stuAdm = String(stu.admissionNo || "").trim();
        const rowMap = {};
        subjectsList.forEach((sub) => {
          const targetSub = norm(sub.subjectName);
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
          rowMap[sub.subjectName] = {
            present: existing ? !isAbsent : true,
            marks: existing ? (isAbsent ? "0" : String(existing.obtainedMarks ?? "")) : "",
          };
        });
        init[stu.value] = rowMap;
      });
      setGrid(init);
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Unable to load students");
    } finally {
      setStudentsLoading(false);
    }
  };

  const onEnterSearch = (e) => {
    if (e.key === "Enter" && !studentsLoading) handleSearch();
  };

  const setCell = (sid, subj, patch) => {
    setGrid((prev) => ({
      ...prev,
      [sid]: {
        ...(prev[sid] || {}),
        [subj]: {
          ...(prev[sid]?.[subj] || { present: true, marks: "" }),
          ...patch,
        },
      },
    }));
  };

  const effectiveExamName = `${classLabel} - ${filters.examType}`;

  const handleSubmitMarks = async () => {
    setErrMsg("");
    setMsg("");
    const rows = [];
    students.forEach((stu) => {
      subjectsList.forEach((sub) => {
        const cell = grid[stu.value]?.[sub.subjectName];
        if (!cell) return;
        if (cell.present && (cell.marks === "" || cell.marks === undefined)) return;
        rows.push({
          studentId: stu.value,
          studentName: stu.studentName || stu.label,
          admissionNo: stu.admissionNo,
          rollNumber: stu.rollNumber,
          subject: sub.subjectName,
          maxMarks: sub.maxMarks,
          obtainedMarks: cell.present ? Number(cell.marks) || 0 : 0,
          isAbsent: !cell.present,
          examType: filters.examType,
          examName: effectiveExamName,
        });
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
      dispatch(fetchExam("marks"));
      dispatch(fetchExam(RESOURCE));
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Failed to submit marks.");
    }
  };

  const handleDownloadTemplate = () => {
    downloadExamTemplate({
      kind: "marks",
      className: classLabel,
      section: filters.section,
      examName: effectiveExamName,
      examType: filters.examType,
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
      const mapped = [];
      const ignoredCols = new Set([
        "s.no", "sno", "admission no", "admission no.", "roll no", "roll no.",
        "name", "studentname", "admissionno", "rollnumber", "exam type", "examtype",
      ]);
      const norm = (v) => String(v || "").trim().toLowerCase();
      rows.forEach((r) => {
        const name = String(r.Name || r.name || r.studentName || "").trim();
        const adm = String(r["Admission NO"] || r["Admission No"] || r.admissionNo || "").trim();
        const roll = String(r["Roll No"] || r["Roll NO"] || r.rollNumber || "").trim();
        if (!adm && !name) return;
        const matchedStu = students.find(
          (s) =>
            (adm && String(s.admissionNo || "").trim() === adm) ||
            (roll && String(s.rollNumber || "").trim() === roll) ||
            (name && norm(s.studentName || s.label) === norm(name))
        );
        Object.keys(r).forEach((k) => {
          const cleanKey = String(k || "").trim();
          if (!cleanKey || ignoredCols.has(norm(cleanKey))) return;
          const valStr = String(r[k]).trim();
          if (valStr === "") return;
          const isAb = valStr.toUpperCase() === "AB";
          const subjMeta = subjectsList.find((s) => norm(s.subjectName) === norm(cleanKey));
          mapped.push({
            studentId: matchedStu?.value || null,
            studentName: name || matchedStu?.studentName || matchedStu?.label || "",
            admissionNo: adm || matchedStu?.admissionNo || "",
            rollNumber: roll || matchedStu?.rollNumber || "",
            subject: subjMeta?.subjectName || cleanKey,
            maxMarks: subjMeta?.maxMarks || 100,
            obtainedMarks: isAb ? 0 : Number(valStr) || 0,
            isAbsent: isAb,
            examType: filters.examType,
            examName: effectiveExamName,
          });
        });
      });
      if (!mapped.length) {
        setErrMsg("No marks found in Excel file.");
        return;
      }
      const res = await dispatch(
        importExamMarks({
          className: classLabel,
          section: filters.section,
          examType: filters.examType,
          examName: effectiveExamName,
          session: defaultSession,
          rows: mapped,
        })
      ).unwrap();
      setMsg(res?.message || `Imported ${mapped.length} marks.`);
      dispatch(fetchExam("marks"));
      handleSearch();
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Unable to upload Excel file.");
    }
  };

  const computeOverall = (sid) => {
    let obtained = 0;
    let totalMax = 0;
    subjectsList.forEach((sub) => {
      totalMax += Number(sub.maxMarks) || 0;
      const cell = grid[sid]?.[sub.subjectName];
      if (cell && cell.present) {
        obtained += Number(cell.marks) || 0;
      }
    });
    const pct = totalMax > 0 ? ((obtained / totalMax) * 100).toFixed(2) : "0.00";
    const grade = gradeForPct(Number(pct));
    return { obtained, totalMax, pct, grade };
  };

  const handleDownloadPdf = () => {
    if (!students.length) return;
    const win = window.open("", "_blank", "width=1100,height=780");
    if (!win) return;
    const totalMaxAll = subjectsList.reduce((acc, s) => acc + (Number(s.maxMarks) || 0), 0);
    const subjHeaders = subjectsList
      .map((s) => `<th>${escHtml(s.subjectName)}<br/><small>(MM: ${s.maxMarks})</small></th>`)
      .join("");

    const bodyRows = students
      .map((stu, idx) => {
        const ov = computeOverall(stu.value);
        const subjCells = subjectsList
          .map((sub) => {
            const cell = grid[stu.value]?.[sub.subjectName] || { present: true, marks: "" };
            if (!cell.present) {
              return `<td style="color:#dc2626;font-weight:700;">AB</td>`;
            }
            return `<td>${escHtml(cell.marks === "" ? "0" : cell.marks)}</td>`;
          })
          .join("");
        return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escHtml(stu.username || "-")}</td>
          <td style="text-align:left;font-weight:600;">${escHtml(stu.studentName || stu.label)}</td>
          <td>${escHtml(stu.admissionNo || "-")}</td>
          <td>${escHtml(stu.rollNumber || "-")}</td>
          ${subjCells}
          <td>${ov.obtained}/${totalMaxAll}</td>
          <td>${ov.pct}%</td>
        </tr>`;
      })
      .join("");

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Marks - ${escHtml(filters.examType)}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; }
    .hdr { text-align: center; margin-bottom: 10px; }
    .hdr h2 { margin: 0; font-size: 16px; font-weight: 800; }
    .hdr p { margin: 3px 0; font-size: 12px; color: #334155; }
    .meta { text-align: right; font-size: 10px; color: #475569; margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #334155; padding: 5px 7px; text-align: center; }
    th { background: #f1f5f9; font-weight: 700; }
  </style>
</head>
<body>
  <div class="hdr">
    <h2>${escHtml(filters.examType)} - Marks Report</h2>
    <p>Class: ${escHtml(classLabel)} | Section: ${escHtml(filters.section)}${defaultSession ? ` | Session: "${escHtml(defaultSession)}"` : ""}</p>
  </div>
  <div class="meta">Print Date: ${new Date().toLocaleDateString("en-GB")}</div>
  <table>
    <thead>
      <tr>
        <th>S.No.</th>
        <th>Username</th>
        <th>Name</th>
        <th>Adm No.</th>
        <th>Roll No.</th>
        ${subjHeaders}
        <th>Total</th>
        <th>%</th>
      </tr>
    </thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  const headCellSx = {
    fontWeight: 700,
    fontSize: 11.5,
    color: "#fff",
    py: 0.9,
    whiteSpace: "nowrap",
    background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
    borderBottom: "none",
  };

  const hasStudents = students.length > 0;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        background: "linear-gradient(160deg,#eef2ff 0%,#f8fafc 45%,#fff7ed 100%)",
        p: { xs: 1, sm: 1.5, md: 2 },
      }}
    >
      {/* Page header */}
      <Box
        sx={{
          mb: 1.5,
          px: 1.5,
          py: 1,
          color: "#fff",
          borderRadius: R,
          background: "linear-gradient(90deg,#6366f1,#8b5cf6 40%,#ec4899 75%,#f59e0b)",
          boxShadow: "0 4px 14px rgba(99,102,241,0.25)",
        }}
      >
        <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Exam Marks (Multi Subject)</Typography>
        <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
          Pick class, section and exam, then enter marks for all subjects in one place
        </Typography>
      </Box>

      {/* STEP 1 */}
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
            disabled={studentsLoading}
            startIcon={studentsLoading ? <CircularProgress size={13} sx={{ color: "#fff" }} /> : <SearchIcon sx={{ fontSize: 16 }} />}
            sx={{ ...actionBtnSx(C.orange, C.amber), height: 34, minWidth: 110 }}
          >
            {studentsLoading ? "Searching..." : "Search"}
          </Button>
        </Box>
      </Section>

      {/* STEP 2 */}
      <Section
        step={2}
        color={C.teal}
        title="Enter marks"
        hint={
          hasStudents
            ? `${students.length} students · ${subjectsList.length} subjects · untick the box for Absent`
            : "Search a class above to load students"
        }
        action={
          hasStudents ? (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                startIcon={<DownloadIcon sx={{ fontSize: 15 }} />}
                onClick={handleDownloadTemplate}
                sx={outlineBtnSx("#334155", "#fff")}
              >
                Excel Template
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
                variant="outlined"
                startIcon={<PictureAsPdfIcon sx={{ fontSize: 15 }} />}
                onClick={handleDownloadPdf}
                sx={outlineBtnSx("#4f46e5", "#eef2ff")}
              >
                PDF
              </Button>
              <Button
                size="small"
                variant="contained"
                disabled={saving}
                onClick={handleSubmitMarks}
                startIcon={saving ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <SaveOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={actionBtnSx("#f97316", "#ea580c")}
              >
                {saving ? "Submitting..." : "Submit Marks"}
              </Button>
            </Stack>
          ) : null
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
            <CircularProgress size={26} sx={{ color: C.indigo }} />
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto", maxHeight: 520 }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  {["S.No.", "Username", "Name", "Admission No.", "Roll No."].map((h) => (
                    <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                  ))}
                  {subjectsList.map((sub, i) => (
                    <TableCell
                      key={sub.subjectName}
                      sx={{ ...headCellSx, background: ACCENTS[i % ACCENTS.length], minWidth: 150 }}
                    >
                      {sub.subjectName}
                      <Box component="span" sx={{ fontWeight: 500, opacity: 0.9, ml: 0.5 }}>(MM {sub.maxMarks})</Box>
                    </TableCell>
                  ))}
                  <TableCell sx={headCellSx}>Overall</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {hasStudents ? (
                  students.map((stu, idx) => {
                    const ov = computeOverall(stu.value);
                    const dot = ACCENTS[idx % ACCENTS.length];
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
                        <TableCell sx={{ fontSize: 11.5, color: C.muted }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontSize: 11.5, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{stu.username || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                            <Box sx={{ width: 7, height: 7, borderRadius: "1px", bgcolor: dot, flexShrink: 0 }} />
                            <span>{stu.studentName || stu.label}</span>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>{stu.admissionNo || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{stu.rollNumber || "-"}</TableCell>

                        {subjectsList.map((sub, si) => {
                          const cell = grid[stu.value]?.[sub.subjectName] || { present: true, marks: "" };
                          const hasMarks = cell.present && cell.marks !== "";
                          const pct = sub.maxMarks > 0 && hasMarks ? (Number(cell.marks) / sub.maxMarks) * 100 : null;
                          const g = pct !== null ? gradeForPct(pct) : "";
                          const failed = hasMarks && Number(cell.marks) < sub.passingMarks;
                          const over = hasMarks && Number(cell.marks) > sub.maxMarks;
                          const color = ACCENTS[si % ACCENTS.length];
                          return (
                            <TableCell key={sub.subjectName} sx={{ bgcolor: `${color}0a` }}>
                              <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="nowrap">
                                <Checkbox
                                  size="small"
                                  checked={Boolean(cell.present)}
                                  onChange={(e) =>
                                    setCell(stu.value, sub.subjectName, {
                                      present: e.target.checked,
                                      marks: e.target.checked ? cell.marks : "0",
                                    })
                                  }
                                  sx={{ p: 0.25, color: "#94a3b8", "&.Mui-checked": { color }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                                />
                                <TextField
                                  size="small"
                                  type="number"
                                  disabled={!cell.present}
                                  error={over}
                                  value={cell.present ? cell.marks : "0"}
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => setCell(stu.value, sub.subjectName, { marks: e.target.value })}
                                  inputProps={{ min: 0, max: sub.maxMarks, style: { padding: "3px 6px", fontSize: 12, width: 44 } }}
                                  sx={{
                                    "& .MuiOutlinedInput-root": {
                                      borderRadius: R,
                                      bgcolor: !cell.present ? "#f1f5f9" : failed ? "#fff1f2" : "#fff",
                                      transition: EASE,
                                      "& fieldset": { borderColor: failed ? "#fda4af" : C.line },
                                      "&.Mui-focused fieldset": { borderColor: color, borderWidth: "1px" },
                                    },
                                  }}
                                />
                                {cell.present && g ? (
                                  <Box
                                    component="span"
                                    sx={{
                                      px: 0.6,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      borderRadius: "2px",
                                      color: failed ? "#be123c" : "#0f766e",
                                      bgcolor: failed ? "#ffe4e6" : "#ccfbf1",
                                    }}
                                  >
                                    {g}
                                  </Box>
                                ) : null}
                                {!cell.present ? (
                                  <Box component="span" sx={{ px: 0.6, fontSize: 10.5, fontWeight: 700, color: "#be123c", bgcolor: "#ffe4e6", borderRadius: "2px" }}>
                                    AB
                                  </Box>
                                ) : null}
                              </Stack>
                            </TableCell>
                          );
                        })}

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          <Typography sx={{ fontSize: 10.5, color: C.muted }}>Total {ov.totalMax}</Typography>
                          <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#4f46e5" }}>
                            {ov.obtained} {ov.grade} {ov.pct}%
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6 + subjectsList.length} align="center" sx={{ py: 5, color: "#94a3b8", border: "none" }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                        <Typography sx={{ fontSize: 12 }}>
                          {hasSearched ? "No students found for these filters" : "Select class, section and exam, then click Search"}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Section>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}