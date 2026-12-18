import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, IconButton, LinearProgress, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from "@mui/material";
import { Close, GroupAdd, Download, PictureAsPdf, Print } from "@mui/icons-material";
import { ExamNotices, ExamPageShell, FSelect, useExamResource } from "./examShared";
import { fetchExam, fetchExamStudents } from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";
import * as XLSX from "xlsx";

const RESOURCE = "marks";
const PAGE_SIZE = 50;

const ACC = {
  teal: { main: "#0d9488", dark: "#0f766e", soft: "#f0fdfa", border: "#99f6e4" },
  indigo: { main: "#4f46e5", dark: "#4338ca", soft: "#eef2ff", border: "#c7d2fe" },
  amber: { main: "#d97706", dark: "#b45309", soft: "#fffbeb", border: "#fde68a" },
  rose: { main: "#e11d48", dark: "#be123c", soft: "#fff1f2", border: "#fecdd3" },
  sky: { main: "#0284c7", dark: "#0369a1", soft: "#f0f9ff", border: "#bae6fd" },
  emerald: { main: "#059669", dark: "#047857", soft: "#ecfdf5", border: "#a7f3d0" },
};
const C = { ink: "#0f172a", muted: "#64748b", faint: "#94a3b8", line: "#e2e8f0" };
const R = { md: "3px", lg: "4px" };

const cardSx = { mb: 1.5, borderRadius: R.lg, border: `1px solid ${C.line}`, boxShadow: "0 2px 10px rgba(15,23,42,.05)", bgcolor: "#fff" };

const escHtml = (val) => String(val ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

const gradeChipStyle = (pct) => {
  if (pct === null || pct === undefined) return { bg: "#f1f5f9", fg: "#64748b", bd: "#cbd5e1" };
  if (pct >= 81) return { bg: "#dcfce7", fg: "#15803d", bd: "#4ade80" };
  if (pct >= 61) return { bg: "#dbeafe", fg: "#1d4ed8", bd: "#60a5fa" };
  if (pct >= 41) return { bg: "#fef3c7", fg: "#b45309", bd: "#fbbf24" };
  if (pct >= 33) return { bg: "#ffedd5", fg: "#c2410c", bd: "#fb923c" };
  return { bg: "#ffe4e6", fg: "#be123c", bd: "#fb7185" };
};

const todayStr = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

export default function MarksReport() {
  const { records, error, success, optionList, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const schedules = useSelector((s) => s.exam.byResource?.schedule || []);
  const examSystems = useSelector((s) => s.exam.byResource?.system || []);
  const gradingSystems = useSelector((s) => s.exam.byResource?.["grading-system"] || []);
  const schoolData = useSelector((s) => s.school?.data);

  const [filters, setFilters] = useState({ classId: "", section: "", examType: "", session: "" });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [errorMsg, setErrorMsg] = useState("");
  const [selected, setSelected] = useState({});
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    reduxDispatch(fetchExam("schedule"));
    reduxDispatch(fetchExam("system"));
    reduxDispatch(fetchExam("grading-system"));
    if (!schoolData) reduxDispatch(fetchSchoolData());
  }, [reduxDispatch, schoolData]);

  useEffect(() => {
    setStudents([]);
    setVisibleCount(PAGE_SIZE);
    setErrorMsg("");
    setSelected({});
    setPdfPreviewOpen(false);
  }, [filters.classId, filters.section, filters.examType, filters.session]);

  const classLabel = useMemo(() => optionList("classes").find((c) => c.value === filters.classId)?.label || "", [optionList, filters.classId]);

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
        list.push({ subjectName: name, maxMarks: sub.maxMarks || 100, examName: sch.examName || "", examType: sch.examType || filters.examType });
      });
    });
    if (!list.length) {
      const system = (optionList("examSystems") || []).find((s) =>
        (s.className === classLabel || (s.classes || []).some((c) => c.className === classLabel)) &&
        (!filters.session || !s.session || s.session === filters.session),
      );
      (system?.subjects || []).forEach((sub) => {
        const name = sub.subjectName;
        if (!name || seen.has(name) || (sub.examType && sub.examType !== filters.examType)) return;
        seen.add(name);
        list.push({ subjectName: name, maxMarks: sub.maxMarks || 100, examName: system?.name || "", examType: filters.examType });
      });
    }
    return list;
  }, [schedules, classLabel, filters.section, filters.session, filters.examType, optionList]);

  const grading = useMemo(() => {
    const system = (examSystems || []).find((s) => s.className === classLabel || (s.classAssignments || []).some((a) => a.className === classLabel));
    const gid = system?.gradingSystemId;
    return gradingSystems.find((g) => String(g._id) === String(gid)) || gradingSystems[0] || null;
  }, [gradingSystems, examSystems, classLabel]);

  const bands = useMemo(() => (grading?.grades || []).slice().sort((a, b) => (b.minPercentage ?? b.minMarks ?? 0) - (a.minPercentage ?? a.minMarks ?? 0)), [grading]);

  const gradeFor = (pct) => bands.find((g) => pct >= (g.minPercentage ?? g.minMarks ?? 0) && pct <= (g.maxPercentage ?? g.maxMarks ?? 100))?.grade || "";

  const marksMap = useMemo(() => {
    const map = new Map();
    records.forEach((rec) => {
      if (rec.className !== classLabel || (filters.section && rec.section && rec.section !== filters.section)) return;
      const keys = [`${rec.admissionNo}|${rec.subject}`, `${String(rec.studentId || "")}|${rec.subject}`].filter((k) => !k.startsWith("|"));
      keys.forEach((key) => {
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(rec);
      });
    });
    return map;
  }, [records, classLabel, filters.section]);

  const getStudentMark = (student, subject) => {
    const keys = [`${student.admissionNo}|${subject.subjectName}`, `${student.value}|${subject.subjectName}`];
    const marks = keys.flatMap((k) => marksMap.get(k) || []).filter((m) => m.examType === filters.examType || !m.examType || m.examType === subject.examType);
    return marks.find((m) => m.examName === subject.examName) || marks[0] || null;
  };

  const studentResult = (student) => {
    let totalObtained = 0;
    let totalMax = 0;
    let hasAnyMark = false;
    const cells = subjects.map((sub) => {
      const mark = getStudentMark(student, sub);
      const max = sub.maxMarks || 100;
      const obtained = mark && Number(mark.obtainedMarks) || 0;
      if (mark) hasAnyMark = true;
      totalObtained += obtained;
      totalMax += max;
      return { sub, mark, obtained, max };
    });
    const pct = totalMax ? Math.round((totalObtained / totalMax) * 10000) / 100 : 0;
    return { cells, totalObtained, totalMax, pct: hasAnyMark ? pct : null, grade: hasAnyMark ? gradeFor(pct) : "" };
  };

  const schoolInfo = useMemo(() => {
    let user = {};
    try {
      user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch { user = {}; }
    const school = schoolData || user.school || user;
    return {
      name: school.school_name || school.schoolName || school.name || "",
      logo: school.school_image || school.logo || "",
      address: [school.address || school.schoolAddress, school.city, school.state, school.pincode].filter(Boolean).join(", "),
      phone: school.phone || school.officeNo || school.helpNo || school.mobile || school.contactNumber || "",
      email: school.email || school.schoolEmail || "",
    };
  }, [schoolData]);

  const selectedCount = Object.keys(selected).length;
  const allSelected = students.length > 0 && students.every((s) => selected[s.value]);
  const someSelected = selectedCount > 0 && !allSelected;

  const toggleSelectAll = (checked) => {
    setSelected(checked ? Object.fromEntries(students.map((s) => [s.value, true])) : {});
  };

  const toggleSelect = (student) => {
    setSelected((prev) => {
      const updated = { ...prev };
      if (updated[student.value]) {
        delete updated[student.value];
      } else {
        updated[student.value] = true;
      }
      return updated;
    });
  };

  const selectedStudents = useMemo(() => {
    return students.filter((s) => selected[s.value]);
  }, [students, selected]);

  const loadStudents = async () => {
    if (!filters.classId || !filters.section || !filters.examType) {
      setErrorMsg("Class, Section and Exam Type are required");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const list = await reduxDispatch(fetchExamStudents({ classId: filters.classId, section: filters.section })).unwrap();
      setStudents(list);
      setSelected({});
      setPdfPreviewOpen(false);
      setVisibleCount(PAGE_SIZE);
      if (!list.length) setErrorMsg("No students found for this class/section");
    } catch (e) {
      setErrorMsg(typeof e === "string" ? e : "Unable to load students");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = () => {
    if (!students.length) return;
    const headers = ["S.No", "Username", "Class", "Admission No", "Roll No", "Name", "Contact No", "Total Marks", "Grade", ...subjects.map((s) => s.subjectName)];
    const rows = [headers];
    students.forEach((student, idx) => {
      const result = studentResult(student);
      rows.push([
        idx + 1,
        student.username || "",
        classLabel,
        student.admissionNo,
        student.rollNumber,
        student.studentName || student.label,
        student.mobile || "",
        result.pct !== null ? `${result.totalObtained}/${result.totalMax}` : "-",
        result.grade || "-",
        ...result.cells.map((c) => (c.mark ? `${c.obtained}/${c.max}` : "-")),
      ]);
    });
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    worksheet["!cols"] = headers.map(() => ({ wch: 14 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Marks Report");
    XLSX.writeFile(workbook, `marks-report-${classLabel}-${filters.examType}.xlsx`);
  };

  const selectedItems = useMemo(
    () => selectedStudents.map((s) => ({ student: s, result: studentResult(s) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedStudents, subjects, marksMap, bands, filters.examType],
  );

  const reportStats = useMemo(() => {
    const marked = selectedItems.filter((it) => it.result.pct !== null);
    const avgPct = marked.length
      ? Math.round((marked.reduce((sum, it) => sum + it.result.pct, 0) / marked.length) * 100) / 100
      : null;
    const topItem = marked.reduce((best, it) => (!best || it.result.pct > best.result.pct ? it : best), null);
    const passCount = marked.filter((it) => it.result.pct >= 33).length;
    const passRate = marked.length ? Math.round((passCount / marked.length) * 100) : null;
    const subjectAverages = subjects.map((sub, idx) => {
      const vals = selectedItems
        .map((it) => it.result.cells[idx])
        .filter((c) => c?.mark)
        .map((c) => c.obtained);
      return vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
    });
    return { markedCount: marked.length, avgPct, topItem, passCount, passRate, subjectAverages };
  }, [selectedItems, subjects]);

  const openPdfPreview = () => {
    if (!selectedStudents.length) {
      setErrorMsg("Please select at least one student first");
      return;
    }
    setErrorMsg("");
    setPdfPreviewOpen(true);
  };

  const printSelectedPdf = () => {
    if (!selectedItems.length) return;
    const generatedDate = todayStr();
    const subjectHeaders = subjects
      .map((s) => `<th>${escHtml(s.subjectName)}<div class="th-sub">Max ${escHtml(s.maxMarks || 100)}</div></th>`)
      .join("");
    const rows = selectedItems.map(({ student, result }, idx) => {
      const subjectCells = result.cells
        .map((c) => {
          if (!c.mark) return `<td class="muted">-</td>`;
          const subPct = c.max ? (c.obtained / c.max) * 100 : 0;
          const cls = subPct < 33 ? "mark-low" : "";
          return `<td class="${cls}"><b>${escHtml(c.obtained)}</b><span class="max-dim">/${escHtml(c.max)}</span></td>`;
        })
        .join("");
      const gStyle = gradeChipStyle(result.pct);
      const isPass = result.pct !== null && result.pct >= 33;
      const statusHtml = result.pct === null
        ? `<span class="muted">-</span>`
        : `<span class="pill" style="background:${isPass ? "#dcfce7" : "#ffe4e6"};color:${isPass ? "#15803d" : "#be123c"};border-color:${isPass ? "#86efac" : "#fda4af"}">${isPass ? "PASS" : "FAIL"}</span>`;
      const gradeHtml = result.grade
        ? `<span class="pill" style="background:${gStyle.bg};color:${gStyle.fg};border-color:${gStyle.bd}">${escHtml(result.grade)}</span>`
        : `<span class="muted">-</span>`;
      return `<tr>
        <td class="sno">${idx + 1}</td>
        <td>${escHtml(student.admissionNo || "-")}</td>
        <td>${escHtml(student.rollNumber || "-")}</td>
        <td class="name-cell">${escHtml(student.studentName || student.label || "-")}</td>
        ${subjectCells}
        <td class="tot-cell">${result.pct !== null ? `${escHtml(result.totalObtained)}/${escHtml(result.totalMax)}` : "-"}</td>
        <td class="pct-cell">${result.pct !== null ? `${escHtml(result.pct)}%` : "-"}</td>
        <td>${gradeHtml}</td>
        <td>${statusHtml}</td>
      </tr>`;
    }).join("");

    const avgRowCells = reportStats.subjectAverages
      .map((v) => `<td>${v !== null ? escHtml(v) : "-"}</td>`)
      .join("");

    const contactLine = [
      schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : "",
      schoolInfo.email ? `Email: ${schoolInfo.email}` : "",
    ].filter(Boolean).join(" &nbsp;|&nbsp; ");

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Marks Report - ${escHtml(classLabel)}</title>
  <style>
    @page { size: A4 landscape; margin: 7mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; color: #0f172a; background: #fff; }
    .outer-frame { border: 2.5px solid #1e3a8a; border-radius: 6px; padding: 3px; background: #fff; }
    .inner-frame { border: 1.5px solid #f59e0b; border-radius: 4px; padding: 10px 12px 12px; }
    .banner {
      background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0d9488 100%);
      color: #fff; border-radius: 5px 5px 0 0; padding: 9px 14px;
      display: grid; grid-template-columns: 52px 1fr 52px; align-items: center; gap: 10px;
    }
    .logo-wrap { width: 46px; height: 46px; border-radius: 50%; background: #fff; padding: 2.5px; border: 2px solid #f59e0b; display: flex; align-items: center; justify-content: center; }
    .logo-wrap img { width: 100%; height: 100%; object-fit: contain; border-radius: 50%; }
    .school-name { font-size: 17px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; text-align: center; color: #fff; }
    .school-sub { font-size: 9.5px; color: #e0f2fe; text-align: center; margin-top: 2px; }
    .ribbon {
      border-top: 3px solid #f59e0b;
      background: linear-gradient(90deg, #eff6ff 0%, #f5f3ff 50%, #f0fdfa 100%);
      border-bottom: 1px solid #bfdbfe; border-radius: 0 0 5px 5px;
      padding: 6px 12px; margin-bottom: 10px; text-align: center;
    }
    .ribbon-pill {
      display: inline-block; background: linear-gradient(90deg, #1e3a8a, #4f46e5, #0d9488);
      color: #fff; padding: 2px 16px; border-radius: 12px; font-size: 10.5px; font-weight: 800; letter-spacing: 1.4px; text-transform: uppercase;
    }
    .meta-row { display: flex; justify-content: center; flex-wrap: wrap; gap: 14px; margin-top: 4px; font-size: 9.8px; color: #334155; font-weight: 600; }
    .meta-row b { color: #1e3a8a; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
    .kpi { border-radius: 4px; padding: 5px 8px; text-align: center; }
    .kpi-lbl { font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
    .kpi-val { font-size: 13px; font-weight: 800; margin-top: 1px; }
    .kpi-sub { font-size: 8.2px; font-weight: 600; margin-top: 1px; }
    .kpi-blue { background: #eff6ff; border: 1px solid #93c5fd; border-top: 3px solid #2563eb; color: #1d4ed8; }
    .kpi-purple { background: #f5f3ff; border: 1px solid #c4b5fd; border-top: 3px solid #7c3aed; color: #6d28d9; }
    .kpi-amber { background: #fffbeb; border: 1px solid #fcd34d; border-top: 3px solid #f59e0b; color: #b45309; }
    .kpi-green { background: #ecfdf5; border: 1px solid #6ee7b7; border-top: 3px solid #10b981; color: #047857; }
    table { width: 100%; border-collapse: collapse; font-size: 9.8px; }
    thead th {
      background: #1e3a8a; color: #fff; font-weight: 700; padding: 6px 5px;
      text-align: center; border: 1px solid #3b82f6; white-space: nowrap; font-size: 9px; text-transform: uppercase; letter-spacing: 0.25px;
    }
    .th-sub { font-size: 7.6px; font-weight: 600; color: #bfdbfe; text-transform: none; margin-top: 1px; }
    tbody td { padding: 5px 5px; text-align: center; border: 1px solid #cbd5e1; white-space: nowrap; }
    tbody tr:nth-child(even) { background: #f0f9ff; }
    .sno { font-weight: 700; color: #4f46e5; }
    .name-cell { text-align: left !important; font-weight: 700; color: #0f172a; }
    .tot-cell { font-weight: 800; color: #1e3a8a; background: rgba(37, 99, 235, 0.06); }
    .pct-cell { font-weight: 800; color: #0f766e; }
    .max-dim { color: #64748b; font-size: 8.5px; }
    .mark-low { background: #fff1f2 !important; color: #be123c; }
    .muted { color: #94a3b8; }
    .pill { display: inline-block; padding: 1px 6px; border-radius: 9px; font-size: 8.4px; font-weight: 800; border: 1px solid transparent; }
    .avg-row td { background: linear-gradient(90deg, #dbeafe 0%, #e0e7ff 55%, #ccfbf1 100%) !important; font-weight: 800; color: #1e3a8a; border: 1px solid #93c5fd; }
    .sigs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px; margin-top: 30px; padding: 0 18px; }
    .sig { text-align: center; }
    .sig-line { border-top: 1.5px solid #1e3a8a; padding-top: 4px; font-size: 9.5px; font-weight: 700; color: #0f172a; }
    .sig-sub { font-size: 8px; color: #64748b; margin-top: 1px; }
  </style>
</head>
<body>
  <div class="outer-frame">
    <div class="inner-frame">
      <div class="banner">
        <div>${schoolInfo.logo ? `<div class="logo-wrap"><img src="${escHtml(schoolInfo.logo)}" alt="Logo" /></div>` : ""}</div>
        <div>
          <div class="school-name">${escHtml(schoolInfo.name || "School")}</div>
          ${schoolInfo.address ? `<div class="school-sub">${escHtml(schoolInfo.address)}</div>` : ""}
          ${contactLine ? `<div class="school-sub">${contactLine}</div>` : ""}
        </div>
        <div></div>
      </div>
      <div class="ribbon">
        <div class="ribbon-pill">Consolidated Marks Report</div>
        <div class="meta-row">
          <span>Class: <b>${escHtml(classLabel)}${filters.section ? ` - ${escHtml(filters.section)}` : ""}</b></span>
          <span>Exam: <b>${escHtml(filters.examType)}</b></span>
          ${filters.session ? `<span>Session: <b>${escHtml(filters.session)}</b></span>` : ""}
          <span>Date: <b>${escHtml(generatedDate)}</b></span>
        </div>
      </div>

      <div class="kpis">
        <div class="kpi kpi-blue">
          <div class="kpi-lbl">Selected Students</div>
          <div class="kpi-val">${selectedItems.length}</div>
          <div class="kpi-sub">${subjects.length} Subject(s)</div>
        </div>
        <div class="kpi kpi-purple">
          <div class="kpi-lbl">Average Percentage</div>
          <div class="kpi-val">${reportStats.avgPct !== null ? `${reportStats.avgPct}%` : "-"}</div>
          <div class="kpi-sub">${reportStats.markedCount} Evaluated</div>
        </div>
        <div class="kpi kpi-amber">
          <div class="kpi-lbl">Highest Score</div>
          <div class="kpi-val">${reportStats.topItem ? `${reportStats.topItem.result.pct}%` : "-"}</div>
          <div class="kpi-sub">${reportStats.topItem ? escHtml(reportStats.topItem.student.studentName || reportStats.topItem.student.label) : "-"}</div>
        </div>
        <div class="kpi kpi-green">
          <div class="kpi-lbl">Pass Rate</div>
          <div class="kpi-val">${reportStats.passRate !== null ? `${reportStats.passRate}%` : "-"}</div>
          <div class="kpi-sub">${reportStats.markedCount ? `${reportStats.passCount}/${reportStats.markedCount} Passed` : "Pending"}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>S.No</th>
            <th>Adm No</th>
            <th>Roll No</th>
            <th style="text-align:left">Student Name</th>
            ${subjectHeaders}
            <th>Total</th>
            <th>%</th>
            <th>Grade</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          ${selectedItems.length > 1 ? `
            <tr class="avg-row">
              <td colspan="4" style="text-align:right">CLASS AVERAGE</td>
              ${avgRowCells}
              <td>-</td>
              <td>${reportStats.avgPct !== null ? `${reportStats.avgPct}%` : "-"}</td>
              <td>-</td>
              <td>${reportStats.passRate !== null ? `${reportStats.passRate}% Pass` : "-"}</td>
            </tr>` : ""}
        </tbody>
      </table>

      <div class="sigs">
        <div class="sig"><div class="sig-line" style="border-color:#2563eb">Class Teacher's Signature</div><div class="sig-sub">Class ${escHtml(classLabel)}${filters.section ? ` - ${escHtml(filters.section)}` : ""}</div></div>
        <div class="sig"><div class="sig-line" style="border-color:#7c3aed">Exam Incharge's Signature</div><div class="sig-sub">Examination Cell</div></div>
        <div class="sig"><div class="sig-line" style="border-color:#0d9488">Principal's Signature</div><div class="sig-sub">Head of Institution</div></div>
      </div>
    </div>
  </div>
</body>
</html>`;

    // Isolated off-screen iframe print (immune to global fee print.css & MUI Dialog portals)
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-10000px";
    iframe.style.top = "0";
    iframe.style.width = "1120px";
    iframe.style.height = "800px";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const win = iframe.contentWindow;
    const doc = win?.document || iframe.contentDocument;
    if (!win || !doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const cleanup = () => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };
    win.addEventListener?.("afterprint", cleanup, { once: true });

    const imgs = Array.from(doc.images || []);
    const waitImages = Promise.all(
      imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      }))),
    );
    Promise.race([waitImages, new Promise((resolve) => setTimeout(resolve, 1200))]).then(() => {
      setTimeout(() => {
        win.focus();
        win.print();
        setTimeout(cleanup, 60000);
      }, 120);
    });
  };

  return (
    <>
      <ExamPageShell
        title="Marks Report"
        description="Select class, section & exam type — view consolidated marks table and download PDF."
        onRefresh={() => {
          refresh();
          reduxDispatch(fetchExam("schedule"));
          reduxDispatch(fetchExam("system"));
          reduxDispatch(fetchExam("grading-system"));
        }}
      >
        <Card elevation={0} sx={cardSx}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Grid container spacing={1.2} alignItems="center">
              <FSelect label="Class *" required value={filters.classId} onChange={setF("classId")} options={optionList("classes")} />
              <FSelect label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
              <FSelect label="Exam Type *" required value={filters.examType} onChange={setF("examType")} options={optionList("examTypes")} />
              <FSelect label="Session" value={filters.session} onChange={setF("session")} options={optionList("sessions")} />
              <Grid item xs={12} sm={6}>
                <Button fullWidth size="small" variant="contained" disableElevation onClick={loadStudents} disabled={loading}
                  startIcon={<GroupAdd sx={{ fontSize: 15 }} />}
                  sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, background: `linear-gradient(135deg, ${ACC.teal.main}, ${ACC.teal.dark})`, "&:hover": { filter: "brightness(1.06)" } }}>
                  {loading ? "Loading…" : "Load Report"}
                </Button>
              </Grid>
            </Grid>
            {errorMsg ? <Alert severity="error" sx={{ mt: 1, fontSize: 11.5, py: 0, borderRadius: R.md }}>{errorMsg}</Alert> : null}
            {loading ? <LinearProgress sx={{ mt: 1, height: 3, borderRadius: "3px" }} /> : null}
          </CardContent>
        </Card>

        {students.length ? (
          <Card elevation={0} sx={{ ...cardSx, overflow: "auto" }}>
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Stack direction="row" spacing={1} sx={{ mb: 1.25 }} flexWrap="wrap" useFlexGap alignItems="center">
                <Typography sx={{ fontSize: 12, fontWeight: 800, color: ACC.indigo.dark }}>
                  {classLabel}{filters.section ? `-${filters.section}` : ""} · {filters.examType}
                  <Box component="span" sx={{ fontSize: 10.5, fontWeight: 600, color: C.muted, ml: 1 }}>
                    {students.length} student(s) · {subjects.length} subject(s)
                    {selectedCount > 0 ? ` · ${selectedCount} selected` : ""}
                  </Box>
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Button size="small" variant="outlined" startIcon={<Download sx={{ fontSize: 15 }} />} onClick={exportExcel}
                  sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, color: ACC.sky.dark, borderColor: ACC.sky.border, bgcolor: ACC.sky.soft, "&:hover": { borderColor: ACC.sky.main } }}>
                  Export Excel
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  disabled={selectedCount === 0}
                  onClick={openPdfPreview}
                  startIcon={<PictureAsPdf sx={{ fontSize: 15 }} />}
                  sx={{
                    textTransform: "none",
                    fontSize: 11.5,
                    fontWeight: 600,
                    background: `linear-gradient(135deg, ${ACC.rose.main}, ${ACC.rose.dark})`,
                    "&:hover": { filter: "brightness(1.06)" },
                    "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
                  }}
                >
                  Download PDF{selectedCount > 0 ? ` (${selectedCount})` : ""}
                </Button>
              </Stack>
              <Box sx={{ overflowX: "auto", border: `1px solid ${C.line}`, borderRadius: R.md }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ background: `linear-gradient(135deg, ${ACC.teal.main}, ${ACC.teal.dark})` }}>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 0.5, width: 34, textAlign: "center" }}>
                        <Checkbox
                          size="small"
                          checked={allSelected}
                          indeterminate={someSelected}
                          onChange={(e) => toggleSelectAll(e.target.checked)}
                          sx={{ color: "rgba(255,255,255,0.7)", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" }, p: 0.5 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>S.No</TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>Username</TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>Admission No</TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>Roll No</TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>Name</TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>Contact No</TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>Total Marks</TableCell>
                      <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>Grade</TableCell>
                      {subjects.map((sub) => (
                        <TableCell key={sub.subjectName} sx={{ fontSize: 10.5, fontWeight: 800, color: "#fff", py: 0.7, px: 1, whiteSpace: "nowrap", textAlign: "center" }}>
                          {sub.subjectName} ({sub.maxMarks || 100})
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.slice(0, visibleCount).map((student, idx) => {
                      const result = studentResult(student);
                      return (
                        <TableRow key={student.value} hover sx={{ "&:nth-of-type(even)": { bgcolor: "#fafbff" }, "&:hover": { bgcolor: "#f0fdfa" }, ...(selected[student.value] ? { bgcolor: "#eef2ff" } : {}) }}>
                          <TableCell sx={{ fontSize: 11, py: 0.55, px: 0.5, textAlign: "center" }}>
                            <Checkbox
                              size="small"
                              checked={!!selected[student.value]}
                              onChange={() => toggleSelect(student)}
                              sx={{ color: C.muted, "&.Mui-checked": { color: ACC.indigo.main }, p: 0.5 }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontSize: 11, color: C.muted, fontWeight: 600, py: 0.55, px: 1, textAlign: "center" }}>{idx + 1}</TableCell>
                          <TableCell sx={{ fontSize: 11, color: C.ink, py: 0.55, px: 1, textAlign: "center" }}>{student.username || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11, color: C.ink, py: 0.55, px: 1, textAlign: "center" }}>{student.admissionNo}</TableCell>
                          <TableCell sx={{ fontSize: 11, color: C.ink, py: 0.55, px: 1, textAlign: "center" }}>{student.rollNumber}</TableCell>
                          <TableCell sx={{ fontSize: 11, color: ACC.indigo.dark, fontWeight: 700, py: 0.55, px: 1, textAlign: "left", whiteSpace: "nowrap" }}>
                            {student.studentName || student.label}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11, color: C.ink, py: 0.55, px: 1, textAlign: "center" }}>{student.mobile || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11, color: C.ink, fontWeight: 700, py: 0.55, px: 1, textAlign: "center", whiteSpace: "nowrap" }}>
                            {result.pct !== null ? `${result.totalObtained}/${result.totalMax} (${result.pct}%)` : "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11, color: C.ink, py: 0.55, px: 1, textAlign: "center" }}>{result.grade || "-"}</TableCell>
                          {result.cells.map((cell) => (
                            <TableCell key={cell.sub.subjectName} sx={{ fontSize: 11, color: C.ink, py: 0.55, px: 1, textAlign: "center" }}>
                              {cell.mark ? `${cell.obtained}/${cell.max}` : "-"}
                            </TableCell>
                          ))}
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

      {/* Marks Report PDF Preview Modal */}
      <Dialog
        open={pdfPreviewOpen}
        onClose={() => setPdfPreviewOpen(false)}
        maxWidth="lg"
        fullWidth
        scroll="paper"
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 1.25,
            px: 2.5,
            borderBottom: `1px solid ${C.line}`,
            bgcolor: "#fff",
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 800, color: C.ink }}>
              Marks Report Preview ({selectedItems.length} Student{selectedItems.length === 1 ? "" : "s"})
            </Typography>
            <Typography sx={{ fontSize: 11, color: C.muted }}>
              Class {classLabel}{filters.section ? ` - ${filters.section}` : ""} · {filters.examType}
              {filters.session ? ` · Session ${filters.session}` : ""}
            </Typography>
          </Box>
          <IconButton size="small" onClick={() => setPdfPreviewOpen(false)} aria-label="Close preview">
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2, bgcolor: "#e2e8f0" }}>
          <Box
            sx={{
              bgcolor: "#fff",
              border: "2.5px solid #1e3a8a",
              borderRadius: "6px",
              p: "4px",
              boxShadow: "0 10px 28px rgba(15,23,42,.12)",
            }}
          >
            <Box sx={{ border: "1.5px solid #f59e0b", borderRadius: "4px", p: { xs: 1.5, sm: 2 } }}>
              {/* Vibrant Gradient School Header */}
              <Box
                sx={{
                  background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0d9488 100%)",
                  color: "#fff",
                  borderRadius: "5px 5px 0 0",
                  px: 2,
                  py: 1.4,
                  display: "grid",
                  gridTemplateColumns: "56px 1fr 56px",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
                  {schoolInfo.logo ? (
                    <Box sx={{ width: 50, height: 50, borderRadius: "50%", bgcolor: "#fff", p: 0.4, border: "2px solid #f59e0b", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img src={schoolInfo.logo} alt="School Logo" style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "50%" }} />
                    </Box>
                  ) : null}
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#fff", textTransform: "uppercase", letterSpacing: 0.7, lineHeight: 1.2 }}>
                    {schoolInfo.name || "School"}
                  </Typography>
                  {schoolInfo.address ? (
                    <Typography sx={{ fontSize: 10.5, color: "#e0f2fe", mt: 0.3 }}>{schoolInfo.address}</Typography>
                  ) : null}
                  {schoolInfo.phone || schoolInfo.email ? (
                    <Typography sx={{ fontSize: 10, color: "#e0f2fe", mt: 0.2 }}>
                      {[schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : "", schoolInfo.email ? `Email: ${schoolInfo.email}` : ""].filter(Boolean).join("  |  ")}
                    </Typography>
                  ) : null}
                </Box>
                <Box />
              </Box>

              {/* Colorful Title Ribbon */}
              <Box
                sx={{
                  borderTop: "3px solid #f59e0b",
                  background: "linear-gradient(90deg, #eff6ff 0%, #f5f3ff 50%, #f0fdfa 100%)",
                  borderBottom: "1px solid #bfdbfe",
                  borderRadius: "0 0 5px 5px",
                  py: 0.9,
                  px: 1.5,
                  mb: 1.5,
                  textAlign: "center",
                }}
              >
                <Box
                  component="span"
                  sx={{
                    display: "inline-block",
                    background: "linear-gradient(90deg, #1e3a8a, #4f46e5, #0d9488)",
                    color: "#fff",
                    px: 2.2,
                    py: 0.35,
                    borderRadius: "14px",
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 1.4,
                    textTransform: "uppercase",
                  }}
                >
                  Consolidated Marks Report
                </Box>
                <Stack direction="row" justifyContent="center" flexWrap="wrap" spacing={2} sx={{ mt: 0.7, fontSize: 11, fontWeight: 600, color: "#334155" }}>
                  <span>Class: <b style={{ color: "#1e3a8a" }}>{classLabel}{filters.section ? ` - ${filters.section}` : ""}</b></span>
                  <span>Exam: <b style={{ color: "#6d28d9" }}>{filters.examType}</b></span>
                  {filters.session ? <span>Session: <b style={{ color: "#0f766e" }}>{filters.session}</b></span> : null}
                  <span>Date: <b style={{ color: "#b45309" }}>{todayStr()}</b></span>
                </Stack>
              </Box>

              {/* 4 Color-Coded Summary KPI Cards */}
              <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
                {[
                  {
                    lbl: "Selected Students",
                    val: selectedItems.length,
                    sub: `${subjects.length} Subject(s)`,
                    bg: "#eff6ff", bd: "#93c5fd", top: "#2563eb", fg: "#1d4ed8",
                  },
                  {
                    lbl: "Average Percentage",
                    val: reportStats.avgPct !== null ? `${reportStats.avgPct}%` : "-",
                    sub: `${reportStats.markedCount} Evaluated`,
                    bg: "#f5f3ff", bd: "#c4b5fd", top: "#7c3aed", fg: "#6d28d9",
                  },
                  {
                    lbl: "Highest Score",
                    val: reportStats.topItem ? `${reportStats.topItem.result.pct}%` : "-",
                    sub: reportStats.topItem ? (reportStats.topItem.student.studentName || reportStats.topItem.student.label) : "-",
                    bg: "#fffbeb", bd: "#fcd34d", top: "#f59e0b", fg: "#b45309",
                  },
                  {
                    lbl: "Pass Rate",
                    val: reportStats.passRate !== null ? `${reportStats.passRate}%` : "-",
                    sub: reportStats.markedCount ? `${reportStats.passCount}/${reportStats.markedCount} Passed` : "Pending",
                    bg: "#ecfdf5", bd: "#6ee7b7", top: "#10b981", fg: "#047857",
                  },
                ].map((k) => (
                  <Grid item xs={6} sm={3} key={k.lbl}>
                    <Box sx={{ bgcolor: k.bg, border: `1px solid ${k.bd}`, borderTop: `3px solid ${k.top}`, borderRadius: "5px", py: 0.8, px: 1, textAlign: "center" }}>
                      <Typography sx={{ fontSize: 9.5, fontWeight: 800, color: k.fg, textTransform: "uppercase", letterSpacing: 0.4 }}>{k.lbl}</Typography>
                      <Typography sx={{ fontSize: 16, fontWeight: 800, color: k.fg, lineHeight: 1.25 }}>{k.val}</Typography>
                      <Typography sx={{ fontSize: 10, fontWeight: 600, color: "#475569" }} noWrap>{k.sub}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {/* Marks Table */}
              <Box sx={{ overflowX: "auto" }}>
                <Table size="small" sx={{ borderCollapse: "collapse" }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#1e3a8a" }}>
                      {["S.No", "Adm No", "Roll No", "Student Name"].map((h) => (
                        <TableCell
                          key={h}
                          sx={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#fff",
                            border: "1px solid #3b82f6",
                            py: 0.8,
                            px: 0.9,
                            whiteSpace: "nowrap",
                            textTransform: "uppercase",
                            textAlign: h === "Student Name" ? "left" : "center",
                          }}
                        >
                          {h}
                        </TableCell>
                      ))}
                      {subjects.map((sub) => (
                        <TableCell
                          key={sub.subjectName}
                          sx={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#fff",
                            border: "1px solid #3b82f6",
                            py: 0.7,
                            px: 0.9,
                            whiteSpace: "nowrap",
                            textAlign: "center",
                            textTransform: "uppercase",
                          }}
                        >
                          <div>{sub.subjectName}</div>
                          <div style={{ fontSize: 8.5, fontWeight: 600, color: "#bfdbfe", textTransform: "none" }}>
                            Max {sub.maxMarks || 100}
                          </div>
                        </TableCell>
                      ))}
                      {["Total", "%", "Grade", "Result"].map((h) => (
                        <TableCell
                          key={h}
                          sx={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#fff",
                            border: "1px solid #3b82f6",
                            py: 0.8,
                            px: 0.9,
                            whiteSpace: "nowrap",
                            textAlign: "center",
                            textTransform: "uppercase",
                          }}
                        >
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedItems.map(({ student, result }, idx) => {
                      const gStyle = gradeChipStyle(result.pct);
                      const isPass = result.pct !== null && result.pct >= 33;
                      return (
                        <TableRow key={student.value} sx={{ "&:nth-of-type(even)": { bgcolor: "#f0f9ff" } }}>
                          <TableCell sx={{ fontSize: 11, fontWeight: 700, color: "#4f46e5", border: "1px solid #cbd5e1", py: 0.6, px: 0.8, textAlign: "center" }}>{idx + 1}</TableCell>
                          <TableCell sx={{ fontSize: 11, border: "1px solid #cbd5e1", py: 0.6, px: 0.8, textAlign: "center" }}>{student.admissionNo || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11, border: "1px solid #cbd5e1", py: 0.6, px: 0.8, textAlign: "center" }}>{student.rollNumber || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11, border: "1px solid #cbd5e1", py: 0.6, px: 0.8, textAlign: "left", fontWeight: 700, whiteSpace: "nowrap" }}>
                            {student.studentName || student.label || "-"}
                          </TableCell>
                          {result.cells.map((cell) => {
                            const subPct = cell.mark && cell.max ? (cell.obtained / cell.max) * 100 : null;
                            const low = subPct !== null && subPct < 33;
                            return (
                              <TableCell
                                key={cell.sub.subjectName}
                                sx={{
                                  fontSize: 11,
                                  border: "1px solid #cbd5e1",
                                  py: 0.6,
                                  px: 0.8,
                                  textAlign: "center",
                                  whiteSpace: "nowrap",
                                  bgcolor: low ? "#fff1f2" : "inherit",
                                  color: low ? "#be123c" : C.ink,
                                }}
                              >
                                {cell.mark ? (
                                  <>
                                    <b>{cell.obtained}</b>
                                    <span style={{ color: "#64748b", fontSize: 9.5 }}>/{cell.max}</span>
                                  </>
                                ) : <span style={{ color: "#94a3b8" }}>-</span>}
                              </TableCell>
                            );
                          })}
                          <TableCell sx={{ fontSize: 11, border: "1px solid #cbd5e1", py: 0.6, px: 0.8, textAlign: "center", fontWeight: 800, color: "#1e3a8a", bgcolor: "rgba(37,99,235,0.06)", whiteSpace: "nowrap" }}>
                            {result.pct !== null ? `${result.totalObtained}/${result.totalMax}` : "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11, border: "1px solid #cbd5e1", py: 0.6, px: 0.8, textAlign: "center", fontWeight: 800, color: ACC.teal.dark }}>
                            {result.pct !== null ? `${result.pct}%` : "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11, border: "1px solid #cbd5e1", py: 0.5, px: 0.7, textAlign: "center" }}>
                            {result.grade ? (
                              <Box component="span" sx={{ display: "inline-block", px: 0.9, py: 0.15, borderRadius: "10px", fontSize: 10, fontWeight: 800, bgcolor: gStyle.bg, color: gStyle.fg, border: `1px solid ${gStyle.bd}` }}>
                                {result.grade}
                              </Box>
                            ) : <span style={{ color: "#94a3b8" }}>-</span>}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11, border: "1px solid #cbd5e1", py: 0.5, px: 0.7, textAlign: "center" }}>
                            {result.pct !== null ? (
                              <Box component="span" sx={{ display: "inline-block", px: 0.9, py: 0.15, borderRadius: "10px", fontSize: 9.5, fontWeight: 800, bgcolor: isPass ? "#dcfce7" : "#ffe4e6", color: isPass ? "#15803d" : "#be123c", border: `1px solid ${isPass ? "#86efac" : "#fda4af"}` }}>
                                {isPass ? "PASS" : "FAIL"}
                              </Box>
                            ) : <span style={{ color: "#94a3b8" }}>-</span>}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {selectedItems.length > 1 ? (
                      <TableRow sx={{ background: "linear-gradient(90deg, #dbeafe 0%, #e0e7ff 55%, #ccfbf1 100%)" }}>
                        <TableCell colSpan={4} sx={{ fontSize: 10.5, fontWeight: 800, color: "#1e3a8a", border: "1px solid #93c5fd", py: 0.7, px: 1, textAlign: "right" }}>
                          CLASS AVERAGE
                        </TableCell>
                        {reportStats.subjectAverages.map((avg, idx) => (
                          <TableCell key={subjects[idx]?.subjectName || idx} sx={{ fontSize: 10.5, fontWeight: 800, color: "#1e3a8a", border: "1px solid #93c5fd", py: 0.7, px: 0.8, textAlign: "center" }}>
                            {avg !== null ? avg : "-"}
                          </TableCell>
                        ))}
                        <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#1e3a8a", border: "1px solid #93c5fd", py: 0.7, textAlign: "center" }}>-</TableCell>
                        <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#0f766e", border: "1px solid #93c5fd", py: 0.7, textAlign: "center" }}>
                          {reportStats.avgPct !== null ? `${reportStats.avgPct}%` : "-"}
                        </TableCell>
                        <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#1e3a8a", border: "1px solid #93c5fd", py: 0.7, textAlign: "center" }}>-</TableCell>
                        <TableCell sx={{ fontSize: 10.5, fontWeight: 800, color: "#047857", border: "1px solid #93c5fd", py: 0.7, textAlign: "center", whiteSpace: "nowrap" }}>
                          {reportStats.passRate !== null ? `${reportStats.passRate}% Pass` : "-"}
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </TableBody>
                </Table>
              </Box>

              {/* Official Signatures Footer */}
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, mt: 4.5, px: 2 }}>
                {[
                  { label: "Class Teacher's Signature", sub: `Class ${classLabel}${filters.section ? ` - ${filters.section}` : ""}`, color: "#2563eb" },
                  { label: "Exam Incharge's Signature", sub: "Examination Cell", color: "#7c3aed" },
                  { label: "Principal's Signature", sub: "Head of Institution", color: "#0d9488" },
                ].map((sig) => (
                  <Box key={sig.label} sx={{ textAlign: "center" }}>
                    <Box sx={{ borderTop: `1.5px solid ${sig.color}`, pt: 0.5 }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.ink }}>{sig.label}</Typography>
                      <Typography sx={{ fontSize: 9.5, color: C.muted }}>{sig.sub}</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${C.line}`, bgcolor: "#f8fafc", justifyContent: "flex-end", gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setPdfPreviewOpen(false)}
            sx={{ textTransform: "none", fontSize: 12, fontWeight: 600, color: C.muted, borderColor: "#cbd5e1" }}
          >
            Close
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            startIcon={<Print sx={{ fontSize: 15 }} />}
            onClick={printSelectedPdf}
            sx={{
              textTransform: "none",
              fontSize: 12,
              fontWeight: 700,
              px: 2.2,
              background: `linear-gradient(135deg, ${ACC.teal.main}, ${ACC.teal.dark})`,
              "&:hover": { filter: "brightness(1.06)" },
            }}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
