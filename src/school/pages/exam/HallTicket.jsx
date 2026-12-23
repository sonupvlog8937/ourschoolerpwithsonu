import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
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
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import PrintIcon from "@mui/icons-material/Print";
import SmsOutlinedIcon from "@mui/icons-material/SmsOutlined";
import SearchIcon from "@mui/icons-material/Search";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import {
  fetchExam,
  fetchExamOptions,
  fetchHallTicketStudents,
  generateHallTickets,
} from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";
import { ExamNotices, getCurrentAcademicSession, getSessionTermOptions } from "./examShared";

const RESOURCE = "hall-ticket";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

// Design tokens
const R = "3px"; // small, consistent corner radius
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

const fmtDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
};

const fmtTime = (t) => {
  if (!t) return "-";
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h)) return t;
  const ap = h >= 12 ? "pm" : "am";
  const hh = String(((h + 11) % 12) + 1).padStart(2, "0");
  return `${hh}:${String(m || 0).padStart(2, "0")} ${ap}`;
};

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

export default function HallTicket() {
  const dispatch = useDispatch();
  const schoolData = useSelector((s) => s.school?.data || s.school?.schoolData);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const options = useSelector((s) => s.exam?.options || {});
  const schedules = useSelector((s) => s.exam?.byResource?.schedule || []);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const emptyFilters = {
    username: "",
    classId: "",
    section: "",
    examType: "",
    balanceMin: "",
    balanceMax: "",
    feeType: "",
    term: "",
    search: "",
  };

  // Filter state
  const [filters, setFilters] = useState(emptyFilters);
  const [hasSearched, setHasSearched] = useState(false);

  // Print configuration toggles
  const [cfg, setCfg] = useState({
    showClassTeacherSign: true,
    showPrincipalSign: false,
    showInvigilatorSign: true,
    showStartTime: true,
    showDuration: true,
    showHallTicket: true,
    showHallTicketNoValue: true,
    showMotherName: true,
    showExamInchargeSign: true,
    showStudentImage: true,
    showRegistrationDesc: false,
    showUsername: false,
    showContactNo: false,
    noteInHindi: false,
    note: "",
    ticketsPerPage: 1,
  });

  // Dynamic exam subjects for selected Class + Exam Type
  const [selectedSubjects, setSelectedSubjects] = useState({});

  // Student rows & selection
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [rosterError, setRosterError] = useState("");
  const [smsNotice, setSmsNotice] = useState("");
  const [selectedIds, setSelectedIds] = useState({});

  useEffect(() => {
    dispatch(fetchExamOptions());
    dispatch(fetchExam("schedule"));
    if (!schoolData) dispatch(fetchSchoolData());
  }, [dispatch, schoolData]);

  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const examTypeOptions = useMemo(() => options?.examTypes || [], [options]);
  const feeTypeOptions = useMemo(() => options?.feeTypes || [], [options]);
  const defaultSession = getCurrentAcademicSession(options, allMasterSettings);
  const termOptions = useMemo(
    () => getSessionTermOptions(options?.terms, defaultSession),
    [options, defaultSession]
  );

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

  const selectedClassLabel = useMemo(
    () => classOptions.find((c) => c.value === filters.classId)?.label || "",
    [classOptions, filters.classId]
  );

  // Find matching ExamSchedule subjects for the selected Class + Section + Exam Type
  const matchedScheduleSubjects = useMemo(() => {
    if (!selectedClassLabel && !filters.examType) return [];
    const matched = (schedules || []).filter((sch) => {
      if (sch.status === "Inactive") return false;
      if (selectedClassLabel && sch.className !== selectedClassLabel) return false;
      if (filters.section && sch.section && sch.section !== filters.section) return false;
      if (filters.examType && sch.examType !== filters.examType && sch.examName !== filters.examType) return false;
      return true;
    });
    const bySubject = new Map();
    for (const sch of matched) {
      for (const sub of sch.subjects || []) {
        if (sub.subjectName && !bySubject.has(sub.subjectName)) {
          bySubject.set(sub.subjectName, { ...sub, scheduleSeating: sch.seating });
        }
      }
    }
    return Array.from(bySubject.values());
  }, [schedules, selectedClassLabel, filters.section, filters.examType]);

  // Auto-check all subjects whenever matchedScheduleSubjects changes
  useEffect(() => {
    const next = {};
    matchedScheduleSubjects.forEach((s) => {
      next[s.subjectName] = true;
    });
    setSelectedSubjects(next);
  }, [matchedScheduleSubjects]);

  const setFilter = (key) => (e) => setFilters((p) => ({ ...p, [key]: e.target.value }));

  const handleSearch = async () => {
    setRosterError("");
    setSmsNotice("");
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await dispatch(
        fetchHallTicketStudents({
          all: "true",
          classId: filters.classId || undefined,
          section: filters.section || undefined,
          username: filters.username.trim() || undefined,
          search: filters.search.trim() || undefined,
          balanceMin: filters.balanceMin !== "" ? filters.balanceMin : undefined,
          balanceMax: filters.balanceMax !== "" ? filters.balanceMax : undefined,
          feeType: filters.feeType || undefined,
          session: defaultSession || undefined,
        })
      ).unwrap();
      setStudents(res?.records || []);
      setSelectedIds({});
    } catch (err) {
      setRosterError(typeof err === "string" ? err : err?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setStudents([]);
    setSelectedIds({});
    setHasSearched(false);
    setRosterError("");
    setSmsNotice("");
  };

  const onEnterSearch = (e) => {
    if (e.key === "Enter" && !loading) handleSearch();
  };

  const selectedList = useMemo(
    () => students.filter((s) => selectedIds[s._id]),
    [students, selectedIds]
  );

  const allChecked = students.length > 0 && selectedList.length === students.length;

  const toggleAll = (checked) => {
    if (!checked) {
      setSelectedIds({});
      return;
    }
    const next = {};
    students.forEach((s) => { next[s._id] = true; });
    setSelectedIds(next);
  };

  const buildAdmitCardHtml = (mode) => {
    const activeSubjects = matchedScheduleSubjects.filter((s) => selectedSubjects[s.subjectName] !== false);
    const examTitle = filters.examType || filters.term || "EXAMINATION";
    const perPage = Math.max(1, Number(cfg.ticketsPerPage) || 1);

    const cardsHtml = selectedList.map((stu, idx) => {
      const htNo = cfg.showHallTicketNoValue
        ? (stu.hallTicketNumber || `${examTitle}-${stu.className || ""}-${stu.section || ""}-${stu.rollNumber || idx + 1}`)
        : "";
      const contactParts = [
        schoolInfo.email ? `Email: ${schoolInfo.email}` : "",
        schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : "",
      ].filter(Boolean);

      let scheduleTableHtml = "";
      if (mode === "seating") {
        // Group by date into 1st Seating & 2nd Seating (matching PDF 1)
        const byDate = new Map();
        activeSubjects.forEach((sub) => {
          const dKey = fmtDate(sub.date);
          if (!byDate.has(dKey)) byDate.set(dKey, { date: dKey, s1: null, s2: null });
          const entry = byDate.get(dKey);
          const seatStr = String(sub.seating || sub.scheduleSeating || "1st").toLowerCase();
          if (seatStr.includes("2")) entry.s2 = sub;
          else if (!entry.s1) entry.s1 = sub;
          else entry.s2 = sub;
        });
        const rows = Array.from(byDate.values())
          .map(
            (r) => `
          <tr>
            <td>${escHtml(r.date)}</td>
            <td>${escHtml(r.s1?.subjectName || "—")}</td>
            <td>${r.s1 && cfg.showStartTime ? escHtml(fmtTime(r.s1.startTime)) : "—"}</td>
            <td>${r.s1 ? escHtml(fmtTime(r.s1.endTime)) : "—"}</td>
            <td></td>
            <td>${escHtml(r.s2?.subjectName || "—")}</td>
            <td>${r.s2 && cfg.showStartTime ? escHtml(fmtTime(r.s2.startTime)) : "—"}</td>
            <td>${r.s2 ? escHtml(fmtTime(r.s2.endTime)) : "—"}</td>
            <td></td>
          </tr>`
          )
          .join("");

        scheduleTableHtml = `
        <table>
          <thead>
            <tr>
              <th>Exam Date</th>
              <th>1st Seating</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Inv Sign</th>
              <th>2nd Seating</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Inv Sign</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="9" style="text-align:center">No scheduled subjects</td></tr>`}</tbody>
        </table>`;
      } else {
        // Standard Admit Card layout (matching PDF 2)
        const rows = activeSubjects
          .map(
            (sub) => `
          <tr>
            <td>${escHtml(sub.subjectName)}</td>
            <td>${escHtml(fmtDate(sub.date))}</td>
            <td>${cfg.showStartTime ? escHtml(fmtTime(sub.startTime)) : "—"}</td>
            <td>${escHtml(fmtTime(sub.endTime))}</td>
            ${cfg.showDuration ? `<td>${escHtml(sub.duration ?? "-")}</td>` : ""}
            <td></td>
          </tr>`
          )
          .join("");

        scheduleTableHtml = `
        <table>
          <thead>
            <tr>
              <th>Subject</th>
              <th>Exam Date</th>
              <th>Start Time</th>
              <th>End Time</th>
              ${cfg.showDuration ? "<th>Duration(Mins)</th>" : ""}
              <th>Inv Sign</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="${cfg.showDuration ? 6 : 5}" style="text-align:center">No scheduled subjects</td></tr>`}</tbody>
        </table>`;
      }

      const signs = [
        cfg.showClassTeacherSign ? "Class Teacher's Signature" : null,
        cfg.showExamInchargeSign ? "Exam Incharge" : null,
        cfg.showPrincipalSign ? "Principal's Signature" : null,
        cfg.showInvigilatorSign ? "Authorized Signature" : null,
      ].filter(Boolean);

      return `
      <div class="card-box" style="${(idx + 1) % perPage === 0 && idx < selectedList.length - 1 ? "page-break-after:always;" : ""}">
        <div class="top-hdr">
          ${schoolInfo.logo ? `<img class="logo" src="${escHtml(schoolInfo.logo)}" alt="logo" />` : `<div class="logo-ph"></div>`}
          <div class="school-meta">
            <h1>${escHtml(schoolInfo.name)}</h1>
            ${schoolInfo.address ? `<p>${escHtml(schoolInfo.address)}</p>` : ""}
            ${contactParts.length ? `<p>${escHtml(contactParts.join(" | "))}</p>` : ""}
            <h2>${escHtml(examTitle)} - Admit Card</h2>
            ${defaultSession ? `<div class="session">Session: "${escHtml(defaultSession)}"</div>` : ""}
          </div>
          ${cfg.showStudentImage && stu.studentImage ? `<img class="stu-photo" src="${escHtml(stu.studentImage)}" alt="student" />` : `<div class="logo-ph"></div>`}
        </div>

        <div class="info-grid">
          <div class="col">
            ${cfg.showHallTicket ? `<div><b>Hall Ticket No.</b> : ${escHtml(htNo)}</div>` : ""}
            <div><b>Student's Name</b> : ${escHtml(stu.studentName)}</div>
            <div><b>Father's Name</b> : ${escHtml(stu.fatherName || "-")}</div>
            <div><b>Admission No.</b> : ${escHtml(stu.admissionNo || "-")}</div>
            ${cfg.showUsername ? `<div><b>Username</b> : ${escHtml(stu.username || "-")}</div>` : ""}
          </div>
          <div class="col">
            <div><b>Class</b> : ${escHtml(stu.className || "-")}</div>
            <div><b>Section</b> : ${escHtml(stu.section || "-")}</div>
            ${cfg.showMotherName ? `<div><b>Mother's Name</b> : ${escHtml(stu.motherName || "-")}</div>` : ""}
            <div><b>Roll No.</b> : ${escHtml(stu.rollNumber || "-")}</div>
            ${cfg.showContactNo ? `<div><b>Contact No.</b> : ${escHtml(stu.contactNo || "-")}</div>` : ""}
          </div>
        </div>

        ${scheduleTableHtml}

        ${cfg.note ? `<div class="note"><b>Note:</b> ${escHtml(cfg.note)}</div>` : ""}

        <div class="sign-row">
          ${signs.map((s) => `<span>${escHtml(s)}</span>`).join("")}
        </div>
      </div>`;
    });

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Admit Cards</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; }
    .card-box { border: 1px solid #334155; padding: 14px 16px; margin-bottom: 14px; }
    .top-hdr { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
    .logo { width: 70px; height: 70px; object-fit: contain; }
    .stu-photo { width: 68px; height: 78px; object-fit: cover; border: 1px solid #cbd5e1; }
    .logo-ph { width: 70px; }
    .school-meta { text-align: center; flex: 1; }
    .school-meta h1 { margin: 0; font-size: 16px; font-weight: 800; }
    .school-meta p { margin: 2px 0; font-size: 10.5px; color: #334155; }
    .school-meta h2 { margin: 6px 0 2px; font-size: 13px; font-weight: 700; }
    .school-meta .session { font-size: 11px; font-weight: 600; }
    .info-grid { display: flex; justify-content: space-between; gap: 16px; font-size: 11px; margin-bottom: 10px; line-height: 1.7; }
    .info-grid .col { flex: 1; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; margin-bottom: 12px; }
    th { background: #3b495e; color: #fff; padding: 6px 8px; text-align: left; border: 1px solid #334155; }
    td { padding: 6px 8px; border: 1px solid #64748b; }
    .note { font-size: 10.5px; margin-bottom: 14px; }
    .sign-row { display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; margin-top: 26px; padding-top: 4px; }
  </style>
</head>
<body>${cardsHtml.join("")}</body>
</html>`;
  };

  const handlePrint = async (mode) => {
    if (!selectedList.length) return;
    setPrinting(true);
    try {
      const ungenerated = selectedList.filter((s) => !s.hasTicket);
      if (ungenerated.length && (filters.examType || filters.term)) {
        await dispatch(
          generateHallTickets({
            examName: filters.examType || filters.term,
            classId: filters.classId || undefined,
            className: selectedClassLabel || undefined,
            section: filters.section || undefined,
            session: defaultSession || undefined,
            studentIds: ungenerated.map((s) => s._id),
            config: cfg,
          })
        ).unwrap().catch(() => {});
      }
      const win = window.open("", "_blank", "width=980,height=760");
      if (!win) return;
      win.document.write(buildAdmitCardHtml(mode));
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
    } finally {
      setPrinting(false);
    }
  };

  const handleSmsSchedule = () => {
    if (!selectedList.length) return;
    setSmsNotice(`Exam schedule SMS queued for ${selectedList.length} selected student(s).`);
  };

  const toggleCfg = (key) => (e) => setCfg((p) => ({ ...p, [key]: e.target.checked }));

  const toggleItems = [
    ["showClassTeacherSign", "ClassTeacher Signature"],
    ["showPrincipalSign", "Principal Signature"],
    ["showInvigilatorSign", "Invigilator Signature"],
    ["showExamInchargeSign", "Exam Incharge"],
    ["showStartTime", "Start Time"],
    ["showDuration", "Duration"],
    ["showHallTicket", "Hall Ticket"],
    ["showHallTicketNoValue", "Hall Ticket No Value"],
    ["showStudentImage", "Student Image"],
    ["showMotherName", "Mother Name"],
    ["showUsername", "Username"],
    ["showContactNo", "Contact No."],
    ["showRegistrationDesc", "Registration Description"],
  ];

  const headCellSx = {
    fontWeight: 700,
    fontSize: 11.5,
    color: "#fff",
    py: 0.9,
    whiteSpace: "nowrap",
    background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
    borderBottom: "none",
  };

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
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          mb: 1.5,
          px: 1.5,
          py: 1,
          color: "#fff",
          borderRadius: R,
          background: "linear-gradient(90deg,#6366f1,#8b5cf6 40%,#ec4899 75%,#f59e0b)",
          boxShadow: "0 4px 14px rgba(99,102,241,0.25)",
        }}
      >
        <Box>
          <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Hall Ticket</Typography>
          <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
            Find students, set print options, then print admit cards
          </Typography>
        </Box>
        <Button
          size="small"
          onClick={handleReset}
          startIcon={<RestartAltIcon sx={{ fontSize: 15 }} />}
          sx={{
            color: "#fff",
            textTransform: "none",
            fontSize: 12,
            fontWeight: 600,
            borderRadius: R,
            border: "1px solid rgba(255,255,255,0.55)",
            transition: EASE,
            "&:hover": { bgcolor: "rgba(255,255,255,0.18)" },
          }}
        >
          Reset
        </Button>
      </Box>

      {/* STEP 1 — Filters */}
      <Section step={1} color={C.indigo} title="Find students" hint="Choose filters and press Search (or Enter)">
        <Box
          onKeyDown={onEnterSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)", lg: "repeat(6, 1fr)" },
            gap: 1.25,
            mb: 1.25,
          }}
        >
          <Field label="Username" color={C.indigo}>
            <TextField fullWidth size="small" placeholder="Username" value={filters.username} onChange={setFilter("username")} sx={fieldSx} />
          </Field>
          <SelectField label="Class" color={C.teal} placeholder="Select Class" value={filters.classId} onChange={setFilter("classId")} options={classOptions} />
          <SelectField label="Section" color={C.amber} placeholder="Select Section" value={filters.section} onChange={setFilter("section")} options={sectionOptions} />
          <SelectField label="Exam Type" color={C.pink} placeholder="Select Exam Type" value={filters.examType} onChange={setFilter("examType")} options={examTypeOptions} />
          <Field label="Balance from" color={C.indigo}>
            <TextField fullWidth size="small" type="number" placeholder="Balance >=" value={filters.balanceMin} onChange={setFilter("balanceMin")} sx={fieldSx} />
          </Field>
          <Field label="Balance up to" color={C.teal}>
            <TextField fullWidth size="small" type="number" placeholder="Balance <=" value={filters.balanceMax} onChange={setFilter("balanceMax")} sx={fieldSx} />
          </Field>
        </Box>

        <Box
          onKeyDown={onEnterSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "1fr 1fr 1.4fr auto" },
            gap: 1.25,
            alignItems: "end",
          }}
        >
          <SelectField label="Fee Type" color={C.amber} placeholder="Fee Type" value={filters.feeType} onChange={setFilter("feeType")} options={feeTypeOptions} />
          <SelectField label="Term" color={C.pink} placeholder="Select Term" value={filters.term} onChange={setFilter("term")} options={termOptions} />
          <Field label="Search" color={C.indigo}>
            <TextField fullWidth size="small" placeholder="Name, admission no, roll no..." value={filters.search} onChange={setFilter("search")} sx={fieldSx} />
          </Field>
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

      {/* STEP 2 — Print options */}
      <Section
        step={2}
        color={C.teal}
        title="Print options"
        hint="Tick what should appear on the hall ticket"
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)", lg: "repeat(5, 1fr)" },
            gap: 0.75,
            mb: 1.5,
          }}
        >
          {toggleItems.map(([key, label], i) => {
            const color = ACCENTS[i % ACCENTS.length];
            const on = Boolean(cfg[key]);
            return (
              <FormControlLabel
                key={key}
                sx={{
                  m: 0,
                  pr: 1,
                  border: `1px solid ${on ? color : C.line}`,
                  bgcolor: on ? `${color}14` : "#fff",
                  borderRadius: R,
                  transition: EASE,
                  "&:hover": { borderColor: color },
                }}
                control={
                  <Checkbox
                    size="small"
                    checked={on}
                    onChange={toggleCfg(key)}
                    sx={{ p: 0.6, color: "#94a3b8", "&.Mui-checked": { color }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                  />
                }
                label={<Typography sx={{ fontSize: 11.5, fontWeight: on ? 600 : 500, color: C.text }}>{label}</Typography>}
              />
            );
          })}
        </Box>

        {/* Dynamic Exam Subjects */}
        {matchedScheduleSubjects.length > 0 ? (
          <Box
            sx={{
              p: 1.25,
              mb: 1.5,
              border: `1px solid ${C.amber}55`,
              borderLeft: `3px solid ${C.amber}`,
              borderRadius: R,
              bgcolor: "#fffbeb",
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.75 }}>
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#92400e" }}>
                Exam Subjects ({Object.values(selectedSubjects).filter(Boolean).length}/{matchedScheduleSubjects.length})
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  onClick={() => setSelectedSubjects(Object.fromEntries(matchedScheduleSubjects.map((s) => [s.subjectName, true])))}
                  sx={{ textTransform: "none", fontSize: 11, minWidth: 0, py: 0, color: "#b45309" }}
                >
                  All
                </Button>
                <Button
                  size="small"
                  onClick={() => setSelectedSubjects(Object.fromEntries(matchedScheduleSubjects.map((s) => [s.subjectName, false])))}
                  sx={{ textTransform: "none", fontSize: 11, minWidth: 0, py: 0, color: "#b45309" }}
                >
                  None
                </Button>
              </Stack>
            </Stack>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 0.5 }}>
              {matchedScheduleSubjects.map((sub, i) => {
                const color = ACCENTS[i % ACCENTS.length];
                const on = selectedSubjects[sub.subjectName] !== false;
                return (
                  <FormControlLabel
                    key={sub.subjectName}
                    sx={{
                      m: 0,
                      pr: 1,
                      bgcolor: on ? "#fff" : "transparent",
                      border: `1px solid ${on ? color : "#fde68a"}`,
                      borderRadius: R,
                      transition: EASE,
                    }}
                    control={
                      <Checkbox
                        size="small"
                        checked={on}
                        onChange={(e) => setSelectedSubjects((p) => ({ ...p, [sub.subjectName]: e.target.checked }))}
                        sx={{ p: 0.6, color: "#94a3b8", "&.Mui-checked": { color }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                      />
                    }
                    label={<Typography sx={{ fontSize: 11.5, fontWeight: 600, color: C.text }}>{sub.subjectName}</Typography>}
                  />
                );
              })}
            </Box>
          </Box>
        ) : null}

        {/* Note + Hall Ticket Per Page */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" }, gap: 1.5, alignItems: "start" }}>
          <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.4 }}>
              <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: C.pink }}>Note</Typography>
              <FormControlLabel
                sx={{ m: 0 }}
                control={<Checkbox size="small" checked={cfg.noteInHindi} onChange={toggleCfg("noteInHindi")} sx={{ p: 0.5, "& .MuiSvgIcon-root": { fontSize: 17 } }} />}
                label={<Typography sx={{ fontSize: 11 }}>Note in Hindi?</Typography>}
              />
            </Stack>
            <TextField
              fullWidth
              multiline
              minRows={2}
              size="small"
              placeholder="Write a note to print on every hall ticket"
              value={cfg.note}
              onChange={(e) => setCfg((p) => ({ ...p, note: e.target.value }))}
              sx={{ ...fieldSx, "& .MuiOutlinedInput-input": { py: 0, px: 0 }, "& .MuiOutlinedInput-root": { ...fieldSx["& .MuiOutlinedInput-root"], p: "7px 10px" } }}
            />
          </Box>

          <Box sx={{ maxWidth: 180 }}>
            <SelectField
              label="Hall Ticket Per Page"
              color={C.teal}
              placeholder="1"
              value={cfg.ticketsPerPage}
              onChange={(e) => setCfg((p) => ({ ...p, ticketsPerPage: Number(e.target.value) }))}
              options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))}
            />
          </Box>
        </Box>
      </Section>

      {/* STEP 3 — Students + actions */}
      <Section
        step={3}
        color={C.pink}
        title="Select students & print"
        hint={students.length ? `${selectedList.length} of ${students.length} selected` : "Search students above to see them here"}
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={printing ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <PrintIcon sx={{ fontSize: 15 }} />}
              disabled={!selectedList.length || printing}
              onClick={() => handlePrint("standard")}
              sx={actionBtnSx("#6366f1", "#8b5cf6")}
            >
              Print Hall Ticket
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<PrintIcon sx={{ fontSize: 15 }} />}
              disabled={!selectedList.length || printing}
              onClick={() => handlePrint("seating")}
              sx={actionBtnSx("#14b8a6", "#06b6d4")}
            >
              Print (Seating)
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<SmsOutlinedIcon sx={{ fontSize: 15 }} />}
              disabled={!selectedList.length}
              onClick={handleSmsSchedule}
              sx={actionBtnSx("#ec4899", "#f43f5e")}
            >
              SMS Schedule
            </Button>
          </Stack>
        }
      >
        {rosterError ? <Alert severity="error" sx={{ mb: 1.25, fontSize: 12, py: 0, borderRadius: R }}>{rosterError}</Alert> : null}
        {smsNotice ? (
          <Alert severity="success" sx={{ mb: 1.25, fontSize: 12, py: 0, borderRadius: R }} onClose={() => setSmsNotice("")}>
            {smsNotice}
          </Alert>
        ) : null}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={26} sx={{ color: C.indigo }} />
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto", maxHeight: 460 }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox" sx={headCellSx}>
                    <Checkbox
                      size="small"
                      checked={allChecked}
                      indeterminate={selectedList.length > 0 && !allChecked}
                      onChange={(e) => toggleAll(e.target.checked)}
                      sx={{ color: "#e0e7ff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                    />
                  </TableCell>
                  {["S.no", "Username", "Class", "Section", "Admission No", "Roll No", "Name", "Contact No", "Father Name", "Balance"].map((h) => (
                    <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {students.length > 0 ? (
                  students.map((stu, idx) => {
                    const dot = ACCENTS[idx % ACCENTS.length];
                    const checked = Boolean(selectedIds[stu._id]);
                    const owes = Number(stu.balance || 0) > 0;
                    return (
                      <TableRow
                        key={stu._id}
                        hover
                        selected={checked}
                        onClick={() => setSelectedIds((p) => ({ ...p, [stu._id]: !p[stu._id] }))}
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
                            onChange={(e) => setSelectedIds((p) => ({ ...p, [stu._id]: e.target.checked }))}
                            sx={{ color: "#94a3b8", "&.Mui-checked": { color: dot }, "& .MuiSvgIcon-root": { fontSize: 18 } }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 11.5, color: C.muted }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontSize: 11.5, color: "#4f46e5", fontWeight: 500 }}>{stu.username || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{stu.className || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{stu.section || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{stu.admissionNo || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{stu.rollNumber || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5, fontWeight: 600, color: "#2563eb" }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                            <Box sx={{ width: 7, height: 7, borderRadius: "1px", bgcolor: dot, flexShrink: 0 }} />
                            <span>{stu.studentName}</span>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{stu.contactNo || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 11.5 }}>{stu.fatherName || "-"}</TableCell>
                        <TableCell>
                          <Box
                            component="span"
                            sx={{
                              display: "inline-block",
                              px: 0.9,
                              py: 0.1,
                              fontSize: 11.5,
                              fontWeight: 700,
                              borderRadius: "2px",
                              color: owes ? "#be123c" : "#047857",
                              bgcolor: owes ? "#ffe4e6" : "#d1fae5",
                            }}
                          >
                            {stu.balance ?? 0}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 5, color: "#94a3b8", border: "none" }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                        <Typography sx={{ fontSize: 12 }}>
                          {hasSearched ? "No students found for these filters" : "Use the filters above and click Search"}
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