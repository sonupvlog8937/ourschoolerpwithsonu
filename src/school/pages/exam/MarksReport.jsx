import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Link,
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
import SearchIcon from "@mui/icons-material/Search";
import {
  fetchExam,
  fetchExamOptions,
  fetchExamStudents,
} from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";
import { ExamNotices } from "./examShared";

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

// Multi-select with checkboxes inside the menu
function MultiSelectField({ label, color, value, onChange, placeholder, options }) {
  return (
    <Field label={label} color={color}>
      <TextField
        select
        fullWidth
        size="small"
        value={value}
        onChange={onChange}
        sx={fieldSx}
        SelectProps={{
          multiple: true,
          displayEmpty: true,
          renderValue: (selected) =>
            selected.length ? selected.join(", ") : <span style={{ color: "#94a3b8" }}>{placeholder}</span>,
          MenuProps: { PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } },
        }}
      >
        {options.map((o) => (
          <MenuItem key={o.value} value={o.value} sx={menuItemSx}>
            <Checkbox
              size="small"
              checked={value.indexOf(o.value) > -1}
              sx={{ p: 0.5, mr: 0.75, color: "#94a3b8", "&.Mui-checked": { color }, "& .MuiSvgIcon-root": { fontSize: 17 } }}
            />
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

export default function MarksReport() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const schoolData = useSelector((s) => s.school?.data || s.school?.schoolData);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const options = useSelector((s) => s.exam?.options || {});
  const schedules = useSelector((s) => s.exam?.byResource?.schedule || []);
  const examSystems = useSelector((s) => s.exam?.byResource?.system || []);
  const gradingSystems = useSelector((s) => s.exam?.byResource?.["grading-system"] || []);
  const marksList = useSelector((s) => s.exam?.byResource?.marks || []);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [filters, setFilters] = useState({ classId: "", sections: [], examTypes: [] });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [selectedIds, setSelectedIds] = useState({});
  const [studentFilter, setStudentFilter] = useState("");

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

  const schoolInfo = useMemo(() => {
    const s = schoolData || allMasterSettings?.schoolInfo || {};
    return {
      name: s.school_name || "SCHOOL",
      address: s.address || "",
      email: s.email || "",
      phone: s.phone || "",
      logo: s.school_image || "",
    };
  }, [schoolData, allMasterSettings]);

  const classLabel = useMemo(
    () => classOptions.find((c) => c.value === filters.classId)?.label || "",
    [classOptions, filters.classId]
  );

  // Resolve subjects dynamically from ExamSchedule / ExamSystem
  const subjectsList = useMemo(() => {
    if (!classLabel) return [];
    const matchedSch = (schedules || []).filter((sch) => {
      if (sch.status === "Inactive") return false;
      if (sch.className !== classLabel) return false;
      if (filters.sections.length && sch.section && !filters.sections.includes(sch.section)) return false;
      if (filters.examTypes.length && !filters.examTypes.includes(sch.examType) && !filters.examTypes.includes(sch.examName)) return false;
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
    if (bySubj.size > 0) return Array.from(bySubj.values()).sort((a, b) => a.subjectName.localeCompare(b.subjectName));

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
    return Array.from(bySubj.values()).sort((a, b) => a.subjectName.localeCompare(b.subjectName));
  }, [schedules, examSystems, classLabel, filters.sections, filters.examTypes]);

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

  const gradeForPct = (pct) => gradeBands.find((g) => pct >= (g.minPercentage ?? 0))?.grade || "";

  const handleMulti = (key) => (e) =>
    setFilters((p) => ({
      ...p,
      [key]: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value,
    }));

  const handleSearch = async () => {
    setErrMsg("");
    if (!filters.classId) {
      setErrMsg("Please select Class.");
      return;
    }
    setLoading(true);
    setHasSearched(true);
    setStudentFilter("");
    try {
      const [list] = await Promise.all([
        dispatch(
          fetchExamStudents({
            classId: filters.classId,
            section: filters.sections.length === 1 ? filters.sections[0] : undefined,
          })
        ).unwrap(),
        dispatch(fetchExam("marks")).unwrap().catch(() => null),
      ]);
      let arr = Array.isArray(list) ? list : [];
      if (filters.sections.length > 1) {
        arr = arr.filter((s) => filters.sections.includes(s.section));
      }
      setStudents(arr);
      setSelectedIds({});
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Unable to load students.");
    } finally {
      setLoading(false);
    }
  };

  const onEnterSearch = (e) => {
    if (e.key === "Enter" && !loading) handleSearch();
  };

  // Build lookup map of marks per student & subject
  const studentRows = useMemo(() => {
    return students.map((stu) => {
      const subjectValues = {};
      let totalObtained = 0;
      let totalMax = 0;

      subjectsList.forEach((sub) => {
        const matched = (marksList || []).filter(
          (m) =>
            m.subject === sub.subjectName &&
            (m.admissionNo === stu.admissionNo || String(m.studentId) === String(stu.value)) &&
            (!filters.examTypes.length || filters.examTypes.includes(m.examType))
        );
        if (!matched.length) {
          subjectValues[sub.subjectName] = "-";
          totalMax += sub.maxMarks;
          return;
        }
        const anyAbsent = matched.every((m) => m.isAbsent || m.grade === "AB");
        if (anyAbsent) {
          subjectValues[sub.subjectName] = "A";
          totalMax += matched.reduce((acc, m) => acc + (Number(m.maxMarks) || sub.maxMarks), 0);
        } else {
          const sumObt = matched.reduce((acc, m) => acc + (m.isAbsent ? 0 : Number(m.obtainedMarks) || 0), 0);
          const sumMax = matched.reduce((acc, m) => acc + (Number(m.maxMarks) || sub.maxMarks), 0);
          subjectValues[sub.subjectName] = sumObt;
          totalObtained += sumObt;
          totalMax += sumMax;
        }
      });

      const pct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
      return {
        ...stu,
        subjectValues,
        totalMarks: totalObtained,
        grade: gradeForPct(pct),
      };
    });
  }, [students, subjectsList, marksList, filters.examTypes, gradeBands]);

  const selectedRows = useMemo(
    () => studentRows.filter((s) => selectedIds[s.value]),
    [studentRows, selectedIds]
  );
  const allChecked = studentRows.length > 0 && selectedRows.length === studentRows.length;

  const toggleAll = (checked) => {
    if (!checked) {
      setSelectedIds({});
      return;
    }
    const next = {};
    studentRows.forEach((s) => { next[s.value] = true; });
    setSelectedIds(next);
  };

  const visibleRows = useMemo(() => {
    const q = studentFilter.trim().toLowerCase();
    if (!q) return studentRows;
    return studentRows.filter((s) =>
      [s.studentName, s.label, s.rollNumber, s.username, s.admissionNo]
        .filter((v) => v !== undefined && v !== null)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [studentRows, studentFilter]);

  const handleExportExcel = () => {
    if (!selectedRows.length) return;
    const headers = [
      "S.No",
      "Username",
      "Name",
      "Class",
      "Section",
      "Roll No",
      "Admn No",
      "Contact No",
      ...subjectsList.map((s) => s.subjectName),
      "Total Marks",
      "Grade",
    ];
    const data = selectedRows.map((r, idx) => [
      idx + 1,
      r.username || "-",
      r.studentName || r.label,
      r.className || classLabel,
      r.section || "-",
      r.rollNumber || "-",
      r.admissionNo || "-",
      r.mobile || "-",
      ...subjectsList.map((s) => r.subjectValues[s.subjectName] ?? "-"),
      r.totalMarks,
      r.grade || "-",
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Exam Marks Report");
    XLSX.writeFile(wb, `exam-marks-report-${classLabel || "all"}.xlsx`);
  };

  const handleDownloadPdf = () => {
    if (!selectedRows.length) return;
    const win = window.open("", "_blank", "width=1120,height=780");
    if (!win) return;
    const contactLine = [
      schoolInfo.address,
      schoolInfo.email ? `Email: ${schoolInfo.email}` : "",
      schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : "",
    ].filter(Boolean).join(" | ");

    const secText = filters.sections.length ? filters.sections.join(", ") : "All";
    const subjHeaders = subjectsList.map((s) => `<th>${escHtml(s.subjectName)}</th>`).join("");
    const rowsHtml = selectedRows
      .map(
        (r, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td style="text-align:left;font-weight:600;">${escHtml(r.studentName || r.label)}</td>
        <td>${escHtml(r.className || classLabel)}</td>
        <td>${escHtml(r.section || "-")}</td>
        <td>${escHtml(r.rollNumber || "-")}</td>
        <td>${escHtml(r.admissionNo || "-")}</td>
        ${subjectsList.map((s) => `<td>${escHtml(r.subjectValues[s.subjectName] ?? "-")}</td>`).join("")}
        <td><b>${escHtml(r.totalMarks)}</b></td>
        <td><b>${escHtml(r.grade || "-")}</b></td>
      </tr>`
      )
      .join("");

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Exam Marks Report</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; }
    .top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
    .logo { width: 58px; height: 58px; object-fit: contain; }
    .hdr { text-align: center; flex: 1; }
    .hdr h1 { margin: 0; font-size: 17px; font-weight: 800; }
    .hdr p { margin: 2px 0; font-size: 11px; color: #334155; }
    .hdr h2 { margin: 6px 0 0; font-size: 13.5px; font-weight: 700; }
    .meta { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #1e293b; color: #fff; padding: 6px 8px; text-align: left; border: 1px solid #1e293b; }
    td { padding: 6px 8px; border: 1px solid #cbd5e1; }
  </style>
</head>
<body>
  <div class="top">
    ${schoolInfo.logo ? `<img class="logo" src="${escHtml(schoolInfo.logo)}" alt="logo" />` : `<div style="width:58px"></div>`}
    <div class="hdr">
      <h1>${escHtml(schoolInfo.name)}</h1>
      ${contactLine ? `<p>${escHtml(contactLine)}</p>` : ""}
      <h2>Exam Marks Report</h2>
    </div>
    <div style="width:58px"></div>
  </div>
  <div class="meta">
    <span>Class: ${escHtml(classLabel)} | Section: ${escHtml(secText)}</span>
    <span>Print Date: ${new Date().toLocaleDateString("en-GB")}</span>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No</th>
        <th>Name</th>
        <th>Class</th>
        <th>Section</th>
        <th>Roll No</th>
        <th>Admn No</th>
        ${subjHeaders}
        <th>Total</th>
        <th>Grade</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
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

  const hasRows = studentRows.length > 0;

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
        <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Exam Marks Report</Typography>
        <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
          View marks for a class, then select students to download PDF or Excel
        </Typography>
      </Box>

      {/* STEP 1 */}
      <Section step={1} color={C.indigo} title="Find students" hint="Only Class is required; sections and exam types can be multiple (press Enter to search)">
        <Box
          onKeyDown={onEnterSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr auto" },
            gap: 1.25,
            alignItems: "end",
          }}
        >
          <SelectField
            label="Class *"
            color={C.teal}
            placeholder="Select Class"
            value={filters.classId}
            onChange={(e) => setFilters((p) => ({ ...p, classId: e.target.value }))}
            options={classOptions}
          />
          <MultiSelectField
            label="Sections"
            color={C.amber}
            placeholder="All sections"
            value={filters.sections}
            onChange={handleMulti("sections")}
            options={sectionOptions}
          />
          <MultiSelectField
            label="Exam Types"
            color={C.pink}
            placeholder="All exam types"
            value={filters.examTypes}
            onChange={handleMulti("examTypes")}
            options={examTypeOptions}
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={13} sx={{ color: "#fff" }} /> : <SearchIcon sx={{ fontSize: 16 }} />}
            sx={{ ...actionBtnSx(C.orange, C.amber), height: 34, minWidth: 110 }}
          >
            {loading ? "Searching..." : "Search"}
          </Button>
        </Box>
      </Section>

      {errMsg ? <Alert severity="error" sx={{ mb: 1.5, fontSize: 12, py: 0, borderRadius: R }}>{errMsg}</Alert> : null}

      {/* STEP 2 */}
      <Section
        step={2}
        color={C.pink}
        title="Select students & download"
        hint={
          hasRows
            ? `${studentRows.length} student(s) · ${selectedRows.length} selected · ${subjectsList.length} subject(s)`
            : "Search a class above to see the report"
        }
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<PictureAsPdfIcon sx={{ fontSize: 15 }} />}
              disabled={!selectedRows.length}
              onClick={handleDownloadPdf}
              sx={actionBtnSx("#e11d48", "#f97316")}
            >
              Download PDF
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<DownloadIcon sx={{ fontSize: 15 }} />}
              disabled={!selectedRows.length}
              onClick={handleExportExcel}
              sx={actionBtnSx("#10b981", "#14b8a6")}
            >
              Export to Excel
            </Button>
          </Stack>
        }
      >
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={26} sx={{ color: C.indigo }} />
          </Box>
        ) : (
          <>
            {hasRows ? (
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
                <Box component="span" sx={chipSx(C.teal)}>{selectedRows.length}/{studentRows.length} selected</Box>
                {classLabel ? <Box component="span" sx={chipSx(C.indigo)}>{classLabel}</Box> : null}
                {filters.examTypes.length ? <Box component="span" sx={chipSx(C.pink)}>{filters.examTypes.join(", ")}</Box> : null}
              </Stack>
            ) : null}

            <TableContainer
              component={Paper}
              elevation={0}
              sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto", maxHeight: 520 }}
            >
              <Table size="small" stickyHeader sx={{ minWidth: 960 }}>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" sx={headCellSx}>
                      <Checkbox
                        size="small"
                        checked={allChecked}
                        indeterminate={selectedRows.length > 0 && !allChecked}
                        onChange={(e) => toggleAll(e.target.checked)}
                        sx={{ color: "#e0e7ff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                      />
                    </TableCell>
                    {["S.No", "Username", "Class", "Section", "Admn No", "Roll No", "Name", "Contact No"].map((h) => (
                      <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                    ))}
                    <TableCell sx={{ ...headCellSx, background: "#0f766e" }}>Total Marks</TableCell>
                    <TableCell sx={{ ...headCellSx, background: "#0d9488" }}>Grade</TableCell>
                    {subjectsList.map((s, idx) => (
                      <TableCell key={s.subjectName} sx={{ ...headCellSx, background: ACCENTS[idx % ACCENTS.length] }}>
                        {s.subjectName}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {hasRows && visibleRows.length > 0 ? (
                    visibleRows.map((stu, idx) => {
                      const dot = ACCENTS[idx % ACCENTS.length];
                      const checked = Boolean(selectedIds[stu.value]);
                      const sno = studentRows.indexOf(stu) + 1; // stable S.No. while filtering
                      return (
                        <TableRow
                          key={stu.value}
                          hover
                          selected={checked}
                          onClick={() => setSelectedIds((p) => ({ ...p, [stu.value]: !p[stu.value] }))}
                          sx={{
                            cursor: "pointer",
                            transition: EASE,
                            "& td": { borderBottom: "1px solid #f1f5f9" },
                            "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                            "&:hover": { bgcolor: "#eef2ff !important" },
                            "&.Mui-selected": { bgcolor: "#e0e7ff !important", boxShadow: `inset 3px 0 0 ${dot}` },
                          }}
                        >
                          <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              size="small"
                              checked={checked}
                              onChange={(e) => setSelectedIds((p) => ({ ...p, [stu.value]: e.target.checked }))}
                              sx={{ color: "#94a3b8", "&.Mui-checked": { color: dot }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontSize: 11.5, color: C.muted }}>{sno}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{stu.username || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>{stu.className || classLabel}</TableCell>
                          <TableCell sx={{ fontSize: 11.5 }}>{stu.section || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>{stu.admissionNo || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5 }}>{stu.rollNumber || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                              <Box sx={{ width: 7, height: 7, borderRadius: "1px", bgcolor: dot, flexShrink: 0 }} />
                              <Link
                                component="button"
                                type="button"
                                underline="hover"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/school/students/admission/view/${stu.value}`);
                                }}
                                sx={{ fontSize: 11.5, fontWeight: 600, color: "#2563eb", textAlign: "left" }}
                              >
                                {stu.studentName || stu.label}
                              </Link>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>{stu.mobile || "-"}</TableCell>
                          <TableCell>
                            <Box component="span" sx={{ ...chipSx("#0f766e"), fontSize: 11.5 }}>{stu.totalMarks}</Box>
                          </TableCell>
                          <TableCell>
                            {stu.grade ? (
                              <Box component="span" sx={{ ...chipSx(C.indigo), fontSize: 11.5 }}>{stu.grade}</Box>
                            ) : (
                              <Typography component="span" sx={{ fontSize: 11.5, color: "#94a3b8" }}>-</Typography>
                            )}
                          </TableCell>
                          {subjectsList.map((s, si) => {
                            const val = stu.subjectValues[s.subjectName] ?? "-";
                            const color = ACCENTS[si % ACCENTS.length];
                            return (
                              <TableCell key={s.subjectName} sx={{ bgcolor: `${color}0a` }}>
                                {val === "A" ? (
                                  <Box component="span" sx={{ px: 0.7, fontSize: 11, fontWeight: 700, color: "#be123c", bgcolor: "#ffe4e6", borderRadius: "2px" }}>
                                    A
                                  </Box>
                                ) : (
                                  <Typography component="span" sx={{ fontSize: 11.5, fontWeight: val === "-" ? 400 : 600, color: val === "-" ? "#94a3b8" : C.text }}>
                                    {val}
                                  </Typography>
                                )}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={11 + subjectsList.length} align="center" sx={{ py: 5, color: "#94a3b8", border: "none" }}>
                        <Stack alignItems="center" spacing={0.75}>
                          <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                          <Typography sx={{ fontSize: 12 }}>
                            {!hasSearched
                              ? "Select a class and click Search"
                              : hasRows
                                ? "No students match your search"
                                : "No students found for these filters"}
                          </Typography>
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