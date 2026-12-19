import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BallotIcon from "@mui/icons-material/Ballot";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import PrintIcon from "@mui/icons-material/Print";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import {
  autoScheduleExam,
  fetchExam,
  purgeExamMarks,
} from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";
import {
  DeleteConfirmDialog,
  ExamNotices,
  useExamResource,
} from "./examShared";

const RESOURCE = "schedule";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

const blankSubjectRow = () => ({
  subjectName: "",
  date: "",
  startTime: "",
  endTime: "",
  maxMarks: "",
  passingMarks: "",
  convertedMaxMarks: "",
  seating: "",
  duration: "",
  additionalInfo: "",
});

const blankMultiForm = () => ({
  examSystemId: "",
  classNames: [],
  sections: [],
  examTypes: [],
  subjects: [],
  date: "",
  startTime: "",
  endTime: "",
  maxMarks: "",
  passingMarks: "",
  seating: "",
  duration: "",
  additionalInfo: "",
});

const blankAutoForm = () => ({
  examSystemId: "",
  examType: "",
  classNames: [],
  startDate: "",
  startTime: "09:00",
  duration: 180,
  examsGap: 1,
  maxMarks: 100,
  passingMarks: 33,
  seating: "",
  skipSundays: true,
  skipHolidays: true,
});

const calcDurationMins = (start, end) => {
  if (!start || !end) return "";
  const [sh, sm] = String(start).split(":").map(Number);
  const [eh, em] = String(end).split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return "";
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : "";
};

const toIsoDateInput = (value) => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const fmtDateDisplay = (value) => {
  if (!value) return "-";
  const iso = toIsoDateInput(value);
  if (!iso) return "-";
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
};

const fmtTimeDisplay = (t) => {
  if (!t) return "-";
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h)) return t;
  const ap = h >= 12 ? "pm" : "am";
  const hh = String(((h + 11) % 12) + 1).padStart(2, "0");
  return `${hh}:${String(m || 0).padStart(2, "0")} ${ap}`;
};

const escHtml = (v) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export default function Schedule() {
  const dispatch = useDispatch();
  const schoolData = useSelector((s) => s.school?.data || s.school?.schoolData);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const {
    records,
    loading,
    saving,
    error,
    success,
    optionList,
    save,
    remove,
  } = useExamResource(RESOURCE);

  const [mode, setMode] = useState("list"); // "list" | "add" | "multi" | "auto"
  const [showInactive, setShowInactive] = useState(false);

  // Filters
  const [filterDraft, setFilterDraft] = useState({ classId: "", section: "", examType: "" });
  const [appliedFilters, setAppliedFilters] = useState({ classId: "", section: "", examType: "" });
  const [colSearchOpen, setColSearchOpen] = useState({ className: false, subject: false });
  const [colSearch, setColSearch] = useState({ className: "", subject: "" });

  // Add / Edit Schedule state
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [addForm, setAddForm] = useState({ classId: "", className: "", section: "", examType: "", subjects: [blankSubjectRow()] });
  const [addError, setAddError] = useState("");

  // Multiple Exam Schedule state
  const [multiForm, setMultiForm] = useState(blankMultiForm);
  const [multiError, setMultiError] = useState("");
  const [multiSaving, setMultiSaving] = useState(false);

  // Auto Exam Schedule state
  const [autoForm, setAutoForm] = useState(blankAutoForm);
  const [autoError, setAutoError] = useState("");
  const [autoSaving, setAutoSaving] = useState(false);

  // Dialogs
  const [confirmDelete, setConfirmDelete] = useState(null); // { schedule, subjectIndex }
  const [purgeTarget, setPurgeTarget] = useState(null);
  const [tagDialog, setTagDialog] = useState(null); // { schedule, subjectIndex, tag }

  useEffect(() => {
    if (!schoolData) dispatch(fetchSchoolData());
  }, [dispatch, schoolData]);

  const classOptions = useMemo(() => optionList("classes") || [], [optionList]);
  const sectionOptions = useMemo(() => optionList("sections") || [], [optionList]);
  const examTypeOptions = useMemo(() => optionList("examTypes") || [], [optionList]);
  const subjectOptions = useMemo(() => optionList("subjects") || [], [optionList]);
  const examSystemOptions = useMemo(() => optionList("examSystems") || [], [optionList]);
  const seatingOptions = useMemo(() => optionList("seatings") || [], [optionList]);
  const defaultSession = () => optionList("sessions")?.[0]?.value || allMasterSettings?.defaultSession?.name || "";

  const schoolInfo = useMemo(() => {
    const s = schoolData || allMasterSettings?.schoolInfo || {};
    return {
      name: s.school_name || "",
      address: s.address || "",
      email: s.email || "",
      phone: s.phone || "",
    };
  }, [schoolData, allMasterSettings]);

  const selectedAddClassSubjects = useMemo(() => {
    const cls = classOptions.find((c) => c.value === addForm.classId || c.label === addForm.className);
    if (!cls || !cls.subjectIds?.length) return subjectOptions;
    const filtered = subjectOptions.filter((s) => cls.subjectIds.includes(s.id));
    return filtered.length ? filtered : subjectOptions;
  }, [classOptions, subjectOptions, addForm.classId, addForm.className]);

  const selectedMultiSystem = useMemo(
    () => examSystemOptions.find((s) => s.value === multiForm.examSystemId) || null,
    [examSystemOptions, multiForm.examSystemId]
  );

  const multiClassOptions = useMemo(() => {
    if (selectedMultiSystem?.classes?.length) {
      return selectedMultiSystem.classes.map((c) => ({ value: c.className, label: c.className }));
    }
    return classOptions.map((c) => ({ value: c.label, label: c.label }));
  }, [selectedMultiSystem, classOptions]);

  const multiSubjectOptions = useMemo(() => {
    if (selectedMultiSystem?.subjects?.length) {
      const names = Array.from(new Set(selectedMultiSystem.subjects.map((s) => s.subjectName).filter(Boolean)));
      return names.map((n) => ({ value: n, label: n }));
    }
    return subjectOptions;
  }, [selectedMultiSystem, subjectOptions]);

  // Flatten schedule records into subject-wise table rows
  const flattenedRows = useMemo(() => {
    const targetStatus = showInactive ? "Inactive" : "Active";
    const list = [];
    for (const sch of records || []) {
      const schStatus = sch.status === "Inactive" ? "Inactive" : "Active";
      if (schStatus !== targetStatus) continue;

      const selectedFilterClass = classOptions.find((c) => c.value === appliedFilters.classId)?.label || "";
      if (selectedFilterClass && sch.className !== selectedFilterClass) continue;
      if (appliedFilters.section && sch.section !== appliedFilters.section) continue;
      if (appliedFilters.examType && sch.examType !== appliedFilters.examType) continue;

      const subs = Array.isArray(sch.subjects) && sch.subjects.length ? sch.subjects : [{ subjectName: "-", date: sch.startDate, seating: sch.seating }];
      subs.forEach((sub, idx) => {
        const classText = sch.className || "-";
        const subjText = sub.subjectName || "-";
        if (colSearch.className.trim() && !classText.toLowerCase().includes(colSearch.className.trim().toLowerCase())) return;
        if (colSearch.subject.trim() && !subjText.toLowerCase().includes(colSearch.subject.trim().toLowerCase())) return;

        list.push({
          key: `${sch._id}-${idx}`,
          schedule: sch,
          subjectIndex: idx,
          sub,
          className: classText,
          section: sch.section || "",
          examType: sch.examType || sch.examName || "-",
          subjectName: subjText,
          date: sub.date || sch.startDate,
          seating: sub.seating || sch.seating || "-",
          startTime: sub.startTime || "-",
          duration: sub.duration ?? "-",
          maxMarks: sub.maxMarks ?? "-",
          passingMarks: sub.passingMarks ?? "-",
          tag: sub.tag || sch.tag || "",
          status: schStatus,
        });
      });
    }
    return list;
  }, [records, showInactive, appliedFilters, classOptions, colSearch]);

  const handleSearch = () => {
    setAppliedFilters({ ...filterDraft });
  };

  const openAdd = () => {
    setEditingSchedule(null);
    setAddForm({
      classId: "",
      className: "",
      section: "",
      examType: "",
      subjects: [blankSubjectRow()],
    });
    setAddError("");
    setMode("add");
  };

  const openEditRow = (row) => {
    const sch = row.schedule;
    const matchedClass = classOptions.find((c) => c.label === sch.className);
    setEditingSchedule(sch);
    setAddForm({
      classId: matchedClass?.value || "",
      className: sch.className || "",
      section: sch.section || "",
      examType: sch.examType || "",
      subjects: (sch.subjects || []).length
        ? sch.subjects.map((s) => ({
            subjectName: s.subjectName || "",
            date: toIsoDateInput(s.date),
            startTime: s.startTime || "",
            endTime: s.endTime || "",
            maxMarks: s.maxMarks ?? "",
            passingMarks: s.passingMarks ?? "",
            convertedMaxMarks: s.convertedMaxMarks ?? "",
            seating: s.seating || sch.seating || "",
            duration: s.duration ?? "",
            additionalInfo: s.additionalInfo || "",
            tag: s.tag || "",
          }))
        : [blankSubjectRow()],
    });
    setAddError("");
    setMode("add");
  };

  const updateSubjectRow = (index, key, value) => {
    setAddForm((prev) => {
      const next = [...prev.subjects];
      const updated = { ...next[index], [key]: value };
      if (key === "startTime" || key === "endTime") {
        const autoDur = calcDurationMins(updated.startTime, updated.endTime);
        if (autoDur !== "") updated.duration = autoDur;
      }
      next[index] = updated;
      return { ...prev, subjects: next };
    });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError("");
    const clsLabel = classOptions.find((c) => c.value === addForm.classId)?.label || addForm.className;
    if (!clsLabel) { setAddError("Please select Class."); return; }
    if (!addForm.section) { setAddError("Please select Section."); return; }
    if (!addForm.examType) { setAddError("Please select Exam Type."); return; }

    for (let i = 0; i < addForm.subjects.length; i += 1) {
      const s = addForm.subjects[i];
      if (!s.subjectName || !s.date || !s.startTime || !s.endTime || s.maxMarks === "" || !s.seating || !s.duration) {
        setAddError(`Please fill all required fields in Subject Row ${i + 1}.`);
        return;
      }
    }

    const dates = addForm.subjects.map((s) => new Date(s.date)).filter((d) => !Number.isNaN(d.getTime())).sort((a, b) => a - b);
    const payload = {
      examName: `${clsLabel} - ${addForm.examType}`,
      examType: addForm.examType,
      className: clsLabel,
      section: addForm.section,
      session: editingSchedule?.session || defaultSession(),
      startDate: dates[0] || undefined,
      endDate: dates[dates.length - 1] || undefined,
      seating: addForm.subjects[0]?.seating || "",
      status: editingSchedule?.status || "Active",
      subjects: addForm.subjects.map((s) => ({
        subjectName: s.subjectName,
        date: s.date,
        startTime: s.startTime,
        endTime: s.endTime,
        maxMarks: Number(s.maxMarks),
        passingMarks: s.passingMarks !== "" ? Number(s.passingMarks) : 0,
        convertedMaxMarks: s.convertedMaxMarks !== "" ? Number(s.convertedMaxMarks) : 0,
        seating: s.seating,
        duration: Number(s.duration),
        additionalInfo: s.additionalInfo || "",
        tag: s.tag || "",
      })),
    };

    await save(payload, editingSchedule?._id);
    setMode("list");
  };

  const handleMultiSubmit = async (e) => {
    e.preventDefault();
    setMultiError("");
    if (!multiForm.examSystemId) { setMultiError("Select Exam System."); return; }
    if (!multiForm.classNames.length) { setMultiError("Select at least one Class."); return; }
    if (!multiForm.sections.length) { setMultiError("Select at least one Section."); return; }
    if (!multiForm.examTypes.length) { setMultiError("Select at least one Exam Type."); return; }
    if (!multiForm.subjects.length) { setMultiError("Select at least one Subject."); return; }
    if (!multiForm.date || !multiForm.startTime || !multiForm.endTime || multiForm.maxMarks === "" || !multiForm.seating || !multiForm.duration) {
      setMultiError("Please fill all required date, time, marks, seating, and duration fields.");
      return;
    }

    setMultiSaving(true);
    try {
      for (const cls of multiForm.classNames) {
        for (const sec of multiForm.sections) {
          for (const et of multiForm.examTypes) {
            await save({
              examSystemId: multiForm.examSystemId,
              examName: `${cls} - ${et}`,
              examType: et,
              className: cls,
              section: sec,
              session: selectedMultiSystem?.session || defaultSession(),
              startDate: multiForm.date,
              endDate: multiForm.date,
              seating: multiForm.seating,
              additionalInfo: multiForm.additionalInfo || "",
              status: "Active",
              subjects: multiForm.subjects.map((subj) => ({
                subjectName: subj,
                date: multiForm.date,
                startTime: multiForm.startTime,
                endTime: multiForm.endTime,
                maxMarks: Number(multiForm.maxMarks),
                passingMarks: multiForm.passingMarks !== "" ? Number(multiForm.passingMarks) : 0,
                seating: multiForm.seating,
                duration: Number(multiForm.duration),
                additionalInfo: multiForm.additionalInfo || "",
              })),
            });
          }
        }
      }
      setMultiForm(blankMultiForm());
      setMode("list");
    } catch (err) {
      setMultiError(err?.message || "Failed to save multiple exam schedules.");
    } finally {
      setMultiSaving(false);
    }
  };

  const handleAutoSubmit = async (e) => {
    e.preventDefault();
    setAutoError("");
    if (!autoForm.examSystemId) { setAutoError("Select Exam System."); return; }
    if (!autoForm.examType) { setAutoError("Select Exam Type."); return; }
    if (!autoForm.classNames.length) { setAutoError("Select at least one Class."); return; }
    if (!autoForm.startDate) { setAutoError("Select Start Date."); return; }
    if (!autoForm.seating) { setAutoError("Select Seating."); return; }

    setAutoSaving(true);
    try {
      await dispatch(
        autoScheduleExam({
          ...autoForm,
          session: defaultSession(),
        })
      ).unwrap();
      await dispatch(fetchExam(RESOURCE));
      setAutoForm(blankAutoForm());
      setMode("list");
    } catch (err) {
      setAutoError(typeof err === "string" ? err : err?.message || "Unable to generate schedule.");
    } finally {
      setAutoSaving(false);
    }
  };

  const handleToggleStatus = async (schedule) => {
    const nextStatus = schedule.status === "Inactive" ? "Active" : "Inactive";
    await save({ ...schedule, status: nextStatus }, schedule._id);
  };

  const handleConfirmDeleteRow = async () => {
    if (!confirmDelete) return;
    const { schedule, subjectIndex } = confirmDelete;
    const subs = Array.isArray(schedule.subjects) ? schedule.subjects : [];
    if (subs.length <= 1) {
      await remove(schedule._id);
    } else {
      const nextSubs = subs.filter((_, idx) => idx !== subjectIndex);
      await save({ ...schedule, subjects: nextSubs }, schedule._id);
    }
    setConfirmDelete(null);
  };

  const handlePurgeMarks = async () => {
    if (!purgeTarget) return;
    await dispatch(
      purgeExamMarks({
        className: purgeTarget.className,
        section: purgeTarget.section,
        examType: purgeTarget.examType,
        subjectName: purgeTarget.subjectName,
      })
    );
    setPurgeTarget(null);
  };

  const handleSaveTag = async () => {
    if (!tagDialog) return;
    const { schedule, subjectIndex, tag } = tagDialog;
    const subs = [...(schedule.subjects || [])];
    if (subs[subjectIndex]) {
      subs[subjectIndex] = { ...subs[subjectIndex], tag: String(tag || "").trim() };
    }
    await save({ ...schedule, subjects: subs }, schedule._id);
    setTagDialog(null);
  };

  const handlePrintFiltered = () => {
    if (!flattenedRows.length) return;
    const win = window.open("", "_blank", "width=1024,height=760");
    if (!win) return;
    const firstRow = flattenedRows[0];
    const titleLine = `${firstRow.className} - ${firstRow.examType} - Exam Schedule`;
    const sessionLine = firstRow.schedule?.session ? `Session: ${firstRow.schedule.session}` : "";
    const contactParts = [
      schoolInfo.email ? `Email: ${schoolInfo.email}` : "",
      schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : "",
    ].filter(Boolean);

    const rowsHtml = flattenedRows
      .map(
        (r, i) => `
      <tr style="background:${i % 2 === 1 ? "#f8fafc" : "#ffffff"}">
        <td>${i + 1}</td>
        <td>${escHtml(r.subjectName)}</td>
        <td>${escHtml(fmtDateDisplay(r.date))}</td>
        <td>${escHtml(fmtTimeDisplay(r.startTime))}</td>
        <td>${escHtml(r.seating)}</td>
        <td>${escHtml(r.duration)}</td>
        <td>${escHtml(r.maxMarks)}</td>
        <td>${escHtml(r.passingMarks)}</td>
        <td>${escHtml(r.sub?.additionalInfo || "")}</td>
      </tr>`
      )
      .join("");

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escHtml(titleLine)}</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; }
    .hdr { text-align: center; margin-bottom: 14px; }
    .hdr h1 { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: 0.4px; }
    .hdr p { margin: 3px 0; font-size: 12px; color: #334155; }
    .subhdr { text-align: center; margin: 10px 0 14px; }
    .subhdr h2 { margin: 0; font-size: 14px; font-weight: 700; }
    .subhdr span { font-size: 12px; color: #475569; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #1d82c4; color: #fff; text-align: left; padding: 8px 10px; font-weight: 700; }
    td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="hdr">
    <h1>${escHtml(schoolInfo.name || "SCHOOL")}</h1>
    ${schoolInfo.address ? `<p>${escHtml(schoolInfo.address)}</p>` : ""}
    ${contactParts.length ? `<p>${escHtml(contactParts.join(" | "))}</p>` : ""}
  </div>
  <div class="subhdr">
    <h2>${escHtml(titleLine)}</h2>
    ${sessionLine ? `<span>${escHtml(sessionLine)}</span>` : ""}
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No.</th>
        <th>Subject</th>
        <th>Exam Date</th>
        <th>Start Time</th>
        <th>Seating</th>
        <th>Duration (mins)</th>
        <th>Max Marks</th>
        <th>Pass Marks</th>
        <th>Additional Information</th>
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

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        background: "linear-gradient(160deg,#f5f7ff 0%,#f8fafc 48%,#fff7ed 100%)",
        p: { xs: 1.5, sm: 2, md: 2.5 },
      }}
    >
      {mode === "add" ? (
        /* ADD / EDIT EXAM SCHEDULE */
        <Card elevation={0} sx={{ borderRadius: "6px", border: "1px solid #e6e8f5", boxShadow: "0 4px 20px rgba(99,102,241,0.08)", overflow: "hidden" }}>
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 2.5 }}>
              <Typography sx={{ background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 800, fontSize: 14, textTransform: "uppercase" }}>
                {editingSchedule ? "Edit Exam Schedule" : "Add Exam Schedule"}
              </Typography>
              <Button size="small" variant="outlined" startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />} onClick={() => setMode("list")} sx={{ textTransform: "none", fontSize: 12, borderRadius: "4px", color: "#4f46e5", borderColor: "#c7d2fe", bgcolor: "#eef2ff" }}>
                Back to List
              </Button>
            </Stack>

            {addError ? <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>{addError}</Alert> : null}

            <Box component="form" onSubmit={handleAddSubmit}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 2, mb: 3 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select For Class
                  </Typography>
                  <TextField select fullWidth size="small" value={addForm.classId} onChange={(e) => setAddForm((p) => ({ ...p, classId: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Class</MenuItem>
                    {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: 12.5 }}>{c.label}</MenuItem>)}
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select For Section
                  </Typography>
                  <TextField select fullWidth size="small" value={addForm.section} onChange={(e) => setAddForm((p) => ({ ...p, section: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Section</MenuItem>
                    {sectionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12.5 }}>{s.label}</MenuItem>)}
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Exam Type
                  </Typography>
                  <TextField select fullWidth size="small" value={addForm.examType} onChange={(e) => setAddForm((p) => ({ ...p, examType: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Exam Type</MenuItem>
                    {examTypeOptions.map((t) => <MenuItem key={t.value} value={t.value} sx={{ fontSize: 12.5 }}>{t.label}</MenuItem>)}
                  </TextField>
                </Box>
              </Box>

              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#4f46e5", mb: 1.5 }}>
                Subject-wise Schedule
              </Typography>

              <Stack spacing={2}>
                {addForm.subjects.map((row, idx) => (
                  <Paper key={idx} elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0", borderRadius: "6px", bgcolor: "#fcfdff" }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: ACCENTS[idx % ACCENTS.length] }}>
                        Subject #{idx + 1}
                      </Typography>
                      {addForm.subjects.length > 1 ? (
                        <IconButton size="small" color="error" onClick={() => setAddForm((p) => ({ ...p, subjects: p.subjects.filter((_, i) => i !== idx) }))}>
                          <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      ) : null}
                    </Stack>

                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(7, minmax(0, 1fr))" }, gap: 1.5, mb: 1.5 }}>
                      <Box sx={{ gridColumn: { md: "span 2" } }}>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                          <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Subject
                        </Typography>
                        <TextField select fullWidth size="small" value={row.subjectName} onChange={(e) => updateSubjectRow(idx, "subjectName", e.target.value)} SelectProps={{ displayEmpty: true }}>
                          <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select Subject</MenuItem>
                          {selectedAddClassSubjects.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.label}</MenuItem>)}
                        </TextField>
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                          <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Exam Date
                        </Typography>
                        <TextField fullWidth size="small" type="date" value={row.date} onChange={(e) => updateSubjectRow(idx, "date", e.target.value)} />
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                          <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Start Time
                        </Typography>
                        <TextField fullWidth size="small" type="time" value={row.startTime} onChange={(e) => updateSubjectRow(idx, "startTime", e.target.value)} />
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                          <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>End Time
                        </Typography>
                        <TextField fullWidth size="small" type="time" value={row.endTime} onChange={(e) => updateSubjectRow(idx, "endTime", e.target.value)} />
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                          <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Max Marks
                        </Typography>
                        <TextField fullWidth size="small" type="number" placeholder="Max" value={row.maxMarks} onChange={(e) => updateSubjectRow(idx, "maxMarks", e.target.value)} />
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>Pass Marks</Typography>
                        <TextField fullWidth size="small" type="number" placeholder="Pass" value={row.passingMarks} onChange={(e) => updateSubjectRow(idx, "passingMarks", e.target.value)} />
                      </Box>
                    </Box>

                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 2fr" }, gap: 1.5 }}>
                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>Converted Max Marks</Typography>
                        <TextField fullWidth size="small" type="number" placeholder="e.g. 20" value={row.convertedMaxMarks} onChange={(e) => updateSubjectRow(idx, "convertedMaxMarks", e.target.value)} />
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                          <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Seating
                        </Typography>
                        <TextField select fullWidth size="small" value={row.seating} onChange={(e) => updateSubjectRow(idx, "seating", e.target.value)} SelectProps={{ displayEmpty: true }}>
                          <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select</MenuItem>
                          {seatingOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.label}</MenuItem>)}
                        </TextField>
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                          <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Duration (min)
                        </Typography>
                        <TextField fullWidth size="small" type="number" value={row.duration} onChange={(e) => updateSubjectRow(idx, "duration", e.target.value)} />
                      </Box>

                      <Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>Additional Info</Typography>
                        <TextField fullWidth size="small" placeholder="Optional" value={row.additionalInfo} onChange={(e) => updateSubjectRow(idx, "additionalInfo", e.target.value)} />
                      </Box>
                    </Box>
                  </Paper>
                ))}

                <Button
                  type="button"
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => setAddForm((p) => ({ ...p, subjects: [...p.subjects, blankSubjectRow()] }))}
                  sx={{ borderStyle: "dashed", textTransform: "none", fontSize: 12.5, color: "#4f46e5", borderColor: "#a5b4fc", py: 1 }}
                >
                  Add Another Subject
                </Button>
              </Stack>

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 2.25, mt: 3, display: "flex", justifyContent: "flex-end", gap: 1.25 }}>
                <Button type="button" variant="outlined" onClick={() => setMode("list")} sx={{ textTransform: "none", fontSize: 12.5, color: "#64748b", borderColor: "#cbd5e1" }}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={saving} sx={{ background: "linear-gradient(90deg,#6366f1,#8b5cf6)", textTransform: "none", fontSize: 12.5, fontWeight: 600, px: 3 }}>
                  {saving ? "Saving..." : editingSchedule ? "Update" : "Submit"}
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ) : mode === "multi" ? (
        /* MULTIPLE EXAM SCHEDULE */
        <Card elevation={0} sx={{ borderRadius: "6px", border: "1px solid #e6e8f5", boxShadow: "0 4px 20px rgba(99,102,241,0.08)", overflow: "hidden" }}>
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#6366f1,#ec4899)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 2.5 }}>
              <Typography sx={{ background: "linear-gradient(90deg,#0d9488,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 800, fontSize: 14, textTransform: "uppercase" }}>
                Multiple Exam Schedule
              </Typography>
              <Button size="small" variant="outlined" startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />} onClick={() => setMode("list")} sx={{ textTransform: "none", fontSize: 12, borderRadius: "4px", color: "#4f46e5", borderColor: "#c7d2fe", bgcolor: "#eef2ff" }}>
                Back to List
              </Button>
            </Stack>

            {multiError ? <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>{multiError}</Alert> : null}

            <Box component="form" onSubmit={handleMultiSubmit}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr" }, gap: 2, mb: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Exam System</Typography>
                  <TextField select fullWidth size="small" value={multiForm.examSystemId} onChange={(e) => setMultiForm((p) => ({ ...p, examSystemId: e.target.value, classNames: [], subjects: [] }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select Exam System</MenuItem>
                    {examSystemOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.name || s.label}</MenuItem>)}
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select For Class</Typography>
                  <TextField select fullWidth size="small" SelectProps={{ multiple: true, displayEmpty: true }} value={multiForm.classNames} onChange={(e) => setMultiForm((p) => ({ ...p, classNames: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value }))}>
                    {multiClassOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: 12 }}>{c.label}</MenuItem>)}
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select For Section</Typography>
                  <TextField select fullWidth size="small" SelectProps={{ multiple: true, displayEmpty: true }} value={multiForm.sections} onChange={(e) => setMultiForm((p) => ({ ...p, sections: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value }))}>
                    {sectionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.label}</MenuItem>)}
                  </TextField>
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Exam Types</Typography>
                  <TextField select fullWidth size="small" SelectProps={{ multiple: true, displayEmpty: true }} value={multiForm.examTypes} onChange={(e) => setMultiForm((p) => ({ ...p, examTypes: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value }))}>
                    {examTypeOptions.length ? examTypeOptions.map((t) => <MenuItem key={t.value} value={t.value} sx={{ fontSize: 12 }}>{t.label}</MenuItem>) : (
                      <MenuItem disabled value=""><Stack alignItems="center" sx={{ width: "100%", py: 1.5, color: "#94a3b8" }}><InboxOutlinedIcon /><Typography sx={{ fontSize: 12 }}>No Data</Typography></Stack></MenuItem>
                    )}
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Subjects</Typography>
                  <TextField select fullWidth size="small" SelectProps={{ multiple: true, displayEmpty: true }} value={multiForm.subjects} onChange={(e) => setMultiForm((p) => ({ ...p, subjects: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value }))}>
                    {multiSubjectOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.label}</MenuItem>)}
                  </TextField>
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr" }, gap: 2, mb: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Exam Date</Typography>
                  <TextField fullWidth size="small" type="date" value={multiForm.date} onChange={(e) => setMultiForm((p) => ({ ...p, date: e.target.value }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Start Time</Typography>
                  <TextField fullWidth size="small" type="time" value={multiForm.startTime} onChange={(e) => {
                    const st = e.target.value;
                    const dur = calcDurationMins(st, multiForm.endTime);
                    setMultiForm((p) => ({ ...p, startTime: st, ...(dur !== "" ? { duration: dur } : {}) }));
                  }} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>End Time</Typography>
                  <TextField fullWidth size="small" type="time" value={multiForm.endTime} onChange={(e) => {
                    const et = e.target.value;
                    const dur = calcDurationMins(multiForm.startTime, et);
                    setMultiForm((p) => ({ ...p, endTime: et, ...(dur !== "" ? { duration: dur } : {}) }));
                  }} />
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 2fr" }, gap: 2, mb: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Max. Marks</Typography>
                  <TextField fullWidth size="small" type="number" placeholder="Max. Marks" value={multiForm.maxMarks} onChange={(e) => setMultiForm((p) => ({ ...p, maxMarks: e.target.value }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>Passing Marks</Typography>
                  <TextField fullWidth size="small" type="number" placeholder="Passing Marks" value={multiForm.passingMarks} onChange={(e) => setMultiForm((p) => ({ ...p, passingMarks: e.target.value }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Select Exam Seating</Typography>
                  <TextField select fullWidth size="small" value={multiForm.seating} onChange={(e) => setMultiForm((p) => ({ ...p, seating: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select Exam Seating</MenuItem>
                    {seatingOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.label}</MenuItem>)}
                  </TextField>
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 3 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Duration (min)</Typography>
                  <TextField fullWidth size="small" type="number" value={multiForm.duration} onChange={(e) => setMultiForm((p) => ({ ...p, duration: e.target.value }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>Additional Form</Typography>
                  <TextField fullWidth multiline minRows={2} value={multiForm.additionalInfo} onChange={(e) => setMultiForm((p) => ({ ...p, additionalInfo: e.target.value }))} />
                </Box>
              </Box>

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 2.25, display: "flex", justifyContent: "flex-end", gap: 1.25 }}>
                <Button type="button" variant="outlined" onClick={() => setMode("list")} sx={{ textTransform: "none", fontSize: 12.5, color: "#64748b", borderColor: "#cbd5e1" }}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={multiSaving} sx={{ background: "linear-gradient(90deg,#14b8a6,#6366f1)", textTransform: "none", fontSize: 12.5, fontWeight: 600, px: 3 }}>
                  {multiSaving ? "Submitting..." : "Submit"}
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ) : mode === "auto" ? (
        /* AUTO EXAM SCHEDULE */
        <Card elevation={0} sx={{ borderRadius: "6px", border: "1px solid #e6e8f5", boxShadow: "0 4px 20px rgba(99,102,241,0.08)", overflow: "hidden" }}>
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#f59e0b,#ec4899,#6366f1)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 2.5 }}>
              <Typography sx={{ background: "linear-gradient(90deg,#f59e0b,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 800, fontSize: 14, textTransform: "uppercase" }}>
                Auto Exam Schedule
              </Typography>
              <Button size="small" variant="outlined" startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />} onClick={() => setMode("list")} sx={{ textTransform: "none", fontSize: 12, borderRadius: "4px", color: "#4f46e5", borderColor: "#c7d2fe", bgcolor: "#eef2ff" }}>
                Back to List
              </Button>
            </Stack>

            {autoError ? <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>{autoError}</Alert> : null}

            <Box component="form" onSubmit={handleAutoSubmit}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2, mb: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Exam System</Typography>
                  <TextField select fullWidth size="small" value={autoForm.examSystemId} onChange={(e) => setAutoForm((p) => ({ ...p, examSystemId: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select Exam System</MenuItem>
                    {examSystemOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.name || s.label}</MenuItem>)}
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Exam Type</Typography>
                  <TextField select fullWidth size="small" value={autoForm.examType} onChange={(e) => setAutoForm((p) => ({ ...p, examType: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select Exam Type</MenuItem>
                    {examTypeOptions.map((t) => <MenuItem key={t.value} value={t.value} sx={{ fontSize: 12 }}>{t.label}</MenuItem>)}
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Class</Typography>
                  <TextField select fullWidth size="small" SelectProps={{ multiple: true, displayEmpty: true }} value={autoForm.classNames} onChange={(e) => setAutoForm((p) => ({ ...p, classNames: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value }))}>
                    {classOptions.map((c) => <MenuItem key={c.label} value={c.label} sx={{ fontSize: 12 }}>{c.label}</MenuItem>)}
                  </TextField>
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Start Date</Typography>
                  <TextField fullWidth size="small" type="date" value={autoForm.startDate} onChange={(e) => setAutoForm((p) => ({ ...p, startDate: e.target.value }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>Start Time</Typography>
                  <TextField fullWidth size="small" type="time" value={autoForm.startTime} onChange={(e) => setAutoForm((p) => ({ ...p, startTime: e.target.value }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>Duration (min)</Typography>
                  <TextField fullWidth size="small" type="number" value={autoForm.duration} onChange={(e) => setAutoForm((p) => ({ ...p, duration: Number(e.target.value) }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>Gap Between Exams (days)</Typography>
                  <TextField fullWidth size="small" type="number" value={autoForm.examsGap} onChange={(e) => setAutoForm((p) => ({ ...p, examsGap: Number(e.target.value) }))} />
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 2fr" }, gap: 2, alignItems: "center", mb: 3 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>Max Marks</Typography>
                  <TextField fullWidth size="small" type="number" value={autoForm.maxMarks} onChange={(e) => setAutoForm((p) => ({ ...p, maxMarks: Number(e.target.value) }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>Passing Marks</Typography>
                  <TextField fullWidth size="small" type="number" value={autoForm.passingMarks} onChange={(e) => setAutoForm((p) => ({ ...p, passingMarks: Number(e.target.value) }))} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}><Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>Seating</Typography>
                  <TextField select fullWidth size="small" value={autoForm.seating} onChange={(e) => setAutoForm((p) => ({ ...p, seating: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select Seating</MenuItem>
                    {seatingOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.label}</MenuItem>)}
                  </TextField>
                </Box>
                <Stack direction="row" spacing={2} sx={{ pt: 2 }}>
                  <FormControlLabel control={<Checkbox checked={autoForm.skipSundays} onChange={(e) => setAutoForm((p) => ({ ...p, skipSundays: e.target.checked }))} />} label={<Typography sx={{ fontSize: 12.5 }}>Skip Sundays</Typography>} />
                  <FormControlLabel control={<Checkbox checked={autoForm.skipHolidays} onChange={(e) => setAutoForm((p) => ({ ...p, skipHolidays: e.target.checked }))} />} label={<Typography sx={{ fontSize: 12.5 }}>Skip Holidays</Typography>} />
                </Stack>
              </Box>

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 2.25, display: "flex", gap: 1.25 }}>
                <Button type="submit" variant="contained" disabled={autoSaving} sx={{ background: "linear-gradient(90deg,#f59e0b,#ec4899)", textTransform: "none", fontSize: 12.5, fontWeight: 600, px: 3 }}>
                  {autoSaving ? "Generating..." : "Generate Schedule"}
                </Button>
                <Button type="button" variant="outlined" onClick={() => setMode("list")} sx={{ textTransform: "none", fontSize: 12.5, color: "#64748b", borderColor: "#cbd5e1" }}>Cancel</Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ) : (
        /* EXAMS LIST */
        <Card elevation={0} sx={{ borderRadius: "6px", border: "1px solid #e2f5f2", boxShadow: "0 4px 20px rgba(20,184,166,0.08)", overflow: "hidden" }}>
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#6366f1,#ec4899,#f59e0b)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            {/* Top Header & Action Buttons */}
            <Stack direction={{ xs: "column", lg: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", lg: "center" }} spacing={1.5} sx={{ mb: 2.5 }}>
              <Typography sx={{ background: "linear-gradient(90deg,#0d9488,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 800, fontSize: 14, letterSpacing: 0.4, textTransform: "uppercase" }}>
                Exams List
              </Typography>

              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Button size="small" variant="contained" startIcon={showInactive ? <VisibilityOffIcon sx={{ fontSize: 15 }} /> : <VisibilityIcon sx={{ fontSize: 15 }} />} onClick={() => setShowInactive((v) => !v)}
                  sx={{ background: showInactive ? "linear-gradient(90deg,#10b981,#14b8a6)" : "linear-gradient(90deg,#f59e0b,#f97316)", textTransform: "uppercase", fontSize: 11.5, fontWeight: 700, borderRadius: "4px" }}>
                  {showInactive ? "Active" : "Inactive"}
                </Button>
                <Button size="small" variant="contained" startIcon={<AddIcon sx={{ fontSize: 16 }} />} onClick={openAdd}
                  sx={{ background: "linear-gradient(90deg,#6366f1,#8b5cf6)", textTransform: "uppercase", fontSize: 11.5, fontWeight: 700, borderRadius: "4px" }}>
                  Add Exam Schedule
                </Button>
                <Button size="small" variant="contained" startIcon={<BallotIcon sx={{ fontSize: 15 }} />} onClick={() => { setMultiError(""); setMode("multi"); }}
                  sx={{ background: "linear-gradient(90deg,#14b8a6,#06b6d4)", textTransform: "uppercase", fontSize: 11.5, fontWeight: 700, borderRadius: "4px" }}>
                  Multiple Exam Schedule
                </Button>
                <Button size="small" variant="contained" startIcon={<AutoAwesomeIcon sx={{ fontSize: 15 }} />} onClick={() => { setAutoError(""); setMode("auto"); }}
                  sx={{ background: "linear-gradient(90deg,#ec4899,#f43f5e)", textTransform: "uppercase", fontSize: 11.5, fontWeight: 700, borderRadius: "4px" }}>
                  Auto Exam Schedule
                </Button>
              </Box>
            </Stack>

            {/* Filter Row */}
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr auto" }, gap: 1.5, alignItems: "end", mb: 1.5 }}>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569", mb: 0.5 }}>Select Class</Typography>
                <TextField select fullWidth size="small" value={filterDraft.classId} onChange={(e) => setFilterDraft((p) => ({ ...p, classId: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                  <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Class</MenuItem>
                  {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: 12.5 }}>{c.label}</MenuItem>)}
                </TextField>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569", mb: 0.5 }}>Select Section</Typography>
                <TextField select fullWidth size="small" value={filterDraft.section} onChange={(e) => setFilterDraft((p) => ({ ...p, section: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                  <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Section</MenuItem>
                  {sectionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12.5 }}>{s.label}</MenuItem>)}
                </TextField>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569", mb: 0.5 }}>Select Exam Type</Typography>
                <TextField select fullWidth size="small" value={filterDraft.examType} onChange={(e) => setFilterDraft((p) => ({ ...p, examType: e.target.value }))} SelectProps={{ displayEmpty: true }}>
                  <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>Select Exam Type</MenuItem>
                  {examTypeOptions.map((t) => <MenuItem key={t.value} value={t.value} sx={{ fontSize: 12.5 }}>{t.label}</MenuItem>)}
                </TextField>
              </Box>
              <Button variant="contained" onClick={handleSearch} sx={{ background: "linear-gradient(90deg,#f97316,#f59e0b)", textTransform: "none", fontSize: 12.5, fontWeight: 600, height: 38, px: 3, borderRadius: "4px" }}>
                Search
              </Button>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Button size="small" variant="contained" startIcon={<PrintIcon sx={{ fontSize: 15 }} />} disabled={!flattenedRows.length} onClick={handlePrintFiltered}
                sx={{ background: "linear-gradient(90deg,#0ea5e9,#2563eb)", textTransform: "none", fontSize: 12, fontWeight: 600, px: 2, borderRadius: "4px" }}>
                Print
              </Button>
            </Box>

            {(colSearchOpen.className || colSearchOpen.subject) ? (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 1.5 }}>
                {colSearchOpen.className ? (
                  <TextField size="small" placeholder="Filter by class..." value={colSearch.className} onChange={(e) => setColSearch((p) => ({ ...p, className: e.target.value }))}
                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: "#6366f1" }} /></InputAdornment> }} />
                ) : null}
                {colSearchOpen.subject ? (
                  <TextField size="small" placeholder="Filter by subject..." value={colSearch.subject} onChange={(e) => setColSearch((p) => ({ ...p, subject: e.target.value }))}
                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: "#14b8a6" }} /></InputAdornment> }} />
                ) : null}
              </Stack>
            ) : null}

            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                <CircularProgress size={26} sx={{ color: "#6366f1" }} />
              </Box>
            ) : (
              <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #e6e8f0", borderRadius: "4px", overflowX: "auto" }}>
                <Table size="small" sx={{ minWidth: 1080 }}>
                  <TableHead>
                    <TableRow sx={{ background: "linear-gradient(90deg,#f4f5ff,#f0fdfa)" }}>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <span>For Class</span>
                          <IconButton size="small" onClick={() => setColSearchOpen((p) => ({ ...p, className: !p.className }))} sx={{ p: 0.25 }}><SearchIcon sx={{ fontSize: 14 }} /></IconButton>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Exam Type</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <span>Subject</span>
                          <IconButton size="small" onClick={() => setColSearchOpen((p) => ({ ...p, subject: !p.subject }))} sx={{ p: 0.25 }}><SearchIcon sx={{ fontSize: 14 }} /></IconButton>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Exam Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Seating</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Start Time</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Duration Min.</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Max. Marks</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Passing Marks</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Test</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {flattenedRows.length > 0 ? (
                      flattenedRows.map((row, idx) => {
                        const dot = ACCENTS[idx % ACCENTS.length];
                        const isActive = row.status === "Active";
                        return (
                          <TableRow key={row.key} hover sx={{ "&:hover": { bgcolor: "#f8fafc" } }}>
                            <TableCell sx={{ fontSize: 12, fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap" }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: dot, flexShrink: 0 }} />
                                <span>{row.className}</span>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{row.examType}</TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 600, color: "#0f766e", whiteSpace: "nowrap" }}>{row.subjectName}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>{fmtDateDisplay(row.date)}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>{row.seating}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>{fmtTimeDisplay(row.startTime)}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#475569" }}>{row.duration}</TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 600, color: "#1e293b" }}>{row.maxMarks}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#475569" }}>{row.passingMarks}</TableCell>
                            <TableCell>
                              <Button size="small" variant="outlined" onClick={() => setTagDialog({ schedule: row.schedule, subjectIndex: row.subjectIndex, tag: row.tag })}
                                sx={{ textTransform: "none", fontSize: 11, py: 0.15, px: 1, minWidth: 0, borderRadius: "3px", color: row.tag ? "#0d9488" : "#475569", borderColor: row.tag ? "#5eead4" : "#cbd5e1", bgcolor: row.tag ? "#f0fdfa" : "#fff" }}>
                                {row.tag || "Tag Test"}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <Switch size="small" checked={isActive} onChange={() => handleToggleStatus(row.schedule)}
                                sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" }, "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#10b981", opacity: 1 } }} />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.5} flexWrap="nowrap">
                                <Button size="small" variant="outlined" startIcon={<EditOutlinedIcon sx={{ fontSize: 13 }} />} onClick={() => openEditRow(row)}
                                  sx={{ textTransform: "none", fontSize: 11, py: 0.15, px: 1, minWidth: 0, borderRadius: "3px", color: "#4f46e5", borderColor: "#a5b4fc", bgcolor: "#eef2ff" }}>
                                  Edit
                                </Button>
                                <Button size="small" variant="outlined" startIcon={<CloseIcon sx={{ fontSize: 13 }} />} onClick={() => setConfirmDelete({ schedule: row.schedule, subjectIndex: row.subjectIndex, name: `${row.subjectName} (${row.className})` })}
                                  sx={{ textTransform: "none", fontSize: 11, py: 0.15, px: 1, minWidth: 0, borderRadius: "3px", color: "#e11d48", borderColor: "#fda4af", bgcolor: "#fff1f2" }}>
                                  Remove
                                </Button>
                                <Button size="small" variant="outlined" onClick={() => setPurgeTarget(row)}
                                  sx={{ textTransform: "none", fontSize: 11, py: 0.15, px: 1, minWidth: 0, borderRadius: "3px", color: "#2563eb", borderColor: "#93c5fd", bgcolor: "#eff6ff", whiteSpace: "nowrap" }}>
                                  Purge Marks
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={12} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                          <Stack alignItems="center" spacing={0.75}>
                            <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                            <Typography sx={{ fontSize: 12.5 }}>No Data</Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tag Test Dialog */}
      <Dialog open={Boolean(tagDialog)} onClose={() => setTagDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700 }}>Tag Test</DialogTitle>
        <DialogContent>
          <TextField fullWidth size="small" label="Test Code / Name" value={tagDialog?.tag || ""} onChange={(e) => setTagDialog((p) => ({ ...p, tag: e.target.value }))} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setTagDialog(null)}>Cancel</Button>
          <Button size="small" variant="contained" onClick={handleSaveTag}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Purge Marks Confirmation */}
      <Dialog open={Boolean(purgeTarget)} onClose={() => setPurgeTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700 }}>Purge Marks</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ fontSize: 12.5 }}>
            Delete all entered marks for <b>{purgeTarget?.subjectName}</b> ({purgeTarget?.className} - {purgeTarget?.examType})? This cannot be undone.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setPurgeTarget(null)}>Cancel</Button>
          <Button size="small" variant="contained" color="error" onClick={handlePurgeMarks}>Purge Marks</Button>
        </DialogActions>
      </Dialog>

      <DeleteConfirmDialog
        record={confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDeleteRow}
      />
      <ExamNotices error={error} success={success} dispatch={useDispatch()} />
    </Box>
  );
}
