import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, Divider, FormControlLabel, Grid,
  InputAdornment, MenuItem, Stack, Switch, Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Typography,
} from "@mui/material";
import {
  AutoAwesome, CheckCircle, Groups, Language, LibraryBooks, Quiz, Search, Send,
} from "@mui/icons-material";
import api from "./api";
import {
  C, R, FONT, SOURCE_META, btnSx, cardSx, fieldSx, headCellSx, termsForSession, toDateTimeLocal,
} from "./shared";
import { getCurrentAcademicSession } from "../examShared";

const DEFAULT_FORM = (session = "") => ({
  sourceType: "QuestionBank",
  title: "",
  testCode: "",
  onlineExamId: "",
  questionBankKey: "",
  questionBankExam: "",
  questionIds: [],
  externalLink: "",
  session,
  classId: "",
  className: "",
  section: "",
  subject: "",
  term: "",
  examType: "",
  startAt: "",
  dueAt: "",
  durationMinutes: 30,
  questionsCount: 0,
  totalMarks: 0,
  passingMarks: 0,
  shuffleQuestions: true,
  showResultImmediately: true,
  allowMultipleAttempts: false,
  maxAttempts: 1,
  instructions: "",
  status: "Active",
});

export default function AssignTestWizard({ theme, optionList, editing, onCancelEdit, onCreated, onUpdated, notify }) {
  const sessions = optionList("sessions");
  const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);
  const currentSession = getCurrentAcademicSession({ sessions }, allMasterSettings);
  const classes = optionList("classes");
  const sections = optionList("sections");
  const subjects = optionList("subjects");
  const examTypes = optionList("examTypes");
  const allTerms = optionList("terms");

  const [sources, setSources] = useState({ onlineExams: [], questionBanks: [], generatedCode: "" });
  const [sourcesLoading, setSourcesLoading] = useState(false);
  const [lookupCode, setLookupCode] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupInfo, setLookupInfo] = useState(null);

  const [form, setForm] = useState(() => DEFAULT_FORM(currentSession));
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const isEdit = Boolean(editing?._id);
  const terms = useMemo(() => termsForSession(allTerms, form.session), [allTerms, form.session]);

  useEffect(() => {
    let active = true;
    setSourcesLoading(true);
    api.sources()
      .then((res) => {
        if (!active) return;
        const data = res.data || { onlineExams: [], questionBanks: [], generatedCode: "" };
        setSources(data);
        if (!isEdit) {
          setForm((p) => ({
            ...p,
            testCode: p.testCode || data.generatedCode || "",
            sourceType: data.questionBanks?.length ? "QuestionBank" : (data.onlineExams?.length ? "OnlineExam" : "External"),
          }));
        }
      })
      .catch(() => {})
      .finally(() => { if (active) setSourcesLoading(false); });
    return () => { active = false; };
  }, [isEdit]);

  useEffect(() => {
    if (!form.session && currentSession && !isEdit) {
      setForm((p) => ({ ...p, session: currentSession }));
    }
  }, [currentSession, form.session, isEdit]);

  useEffect(() => {
    if (!editing) return;
    const matchedClass = classes.find((c) => c.value === String(editing.classId || "") || c.label === editing.className);
    setForm({
      sourceType: editing.sourceType || "External",
      title: editing.title || "",
      testCode: editing.testCode || "",
      onlineExamId: editing.onlineExamId ? String(editing.onlineExamId) : "",
      questionBankKey: "",
      questionBankExam: editing.questionBankExam || "",
      questionIds: editing.questionIds || [],
      externalLink: editing.externalLink || "",
      session: editing.session || currentSession,
      classId: matchedClass?.value || "",
      className: editing.className || matchedClass?.label || "",
      section: editing.section || "",
      subject: editing.subject || "",
      term: editing.term || "",
      examType: editing.examType || "",
      startAt: toDateTimeLocal(editing.startAt),
      dueAt: toDateTimeLocal(editing.dueAt),
      durationMinutes: editing.durationMinutes || 30,
      questionsCount: editing.questionsCount || 0,
      totalMarks: editing.totalMarks || 0,
      passingMarks: editing.passingMarks || 0,
      shuffleQuestions: Boolean(editing.shuffleQuestions),
      showResultImmediately: editing.showResultImmediately !== false,
      allowMultipleAttempts: Boolean(editing.allowMultipleAttempts),
      maxAttempts: editing.maxAttempts || 1,
      instructions: editing.instructions || "",
      status: editing.status || "Active",
    });
    setFormError("");
    setLookupInfo(null);
  }, [editing, classes, sessions]);

  // Dynamically load students when Class or Section changes (creation mode)
  useEffect(() => {
    if (isEdit || !form.classId) {
      setStudents([]);
      setSelectedIds(new Set());
      return;
    }
    let active = true;
    setStudentsLoading(true);
    api.classStudents({ classId: form.classId, ...(form.section ? { section: form.section } : {}) })
      .then((res) => {
        if (!active) return;
        const list = res.data || [];
        setStudents(list);
        setSelectedIds(new Set(list.map((s) => s.value)));
      })
      .catch((e) => { if (active) notify(e.message, "error"); })
      .finally(() => { if (active) setStudentsLoading(false); });
    return () => { active = false; };
  }, [form.classId, form.section, isEdit, notify]);

  const set = (key) => (val) => setForm((p) => ({ ...p, [key]: val }));

  const handleClassChange = (classId) => {
    const cls = classes.find((c) => c.value === classId);
    setForm((p) => ({ ...p, classId, className: cls?.label || "" }));
  };

  const handleSelectQuestionBank = (key) => {
    const qb = (sources.questionBanks || []).find((q) => q.key === key);
    if (!qb) { set("questionBankKey")(""); return; }
    const cls = classes.find((c) => c.label === qb.className);
    setForm((p) => ({
      ...p,
      sourceType: "QuestionBank",
      questionBankKey: key,
      questionBankExam: qb.examName,
      questionIds: qb.questionIds || [],
      title: qb.examName,
      subject: qb.subject || p.subject,
      classId: cls?.value || p.classId,
      className: qb.className || p.className,
      session: qb.session || p.session,
      questionsCount: qb.questionsCount,
      totalMarks: qb.totalMarks,
      passingMarks: Math.round(qb.totalMarks * 0.33),
    }));
  };

  const handleSelectOnlineExam = (id) => {
    const oe = (sources.onlineExams || []).find((o) => o._id === id);
    if (!oe) { set("onlineExamId")(""); return; }
    const cls = classes.find((c) => c.label === oe.className);
    setForm((p) => ({
      ...p,
      sourceType: "OnlineExam",
      onlineExamId: oe._id,
      title: oe.title,
      externalLink: oe.link || "",
      classId: cls?.value || p.classId,
      className: oe.className || p.className,
      section: oe.section || p.section,
      examType: oe.examType || p.examType,
      session: oe.session || p.session,
      durationMinutes: oe.duration || p.durationMinutes || 30,
      totalMarks: oe.totalMarks || p.totalMarks,
      passingMarks: oe.totalMarks ? Math.round(oe.totalMarks * 0.33) : p.passingMarks,
    }));
  };

  const handleLookupCode = async () => {
    const code = lookupCode.trim();
    if (!code) return;
    setLookingUp(true);
    setLookupInfo(null);
    setFormError("");
    try {
      const res = await api.sources(code);
      const m = res.data?.matched;
      if (m) {
        const cls = classes.find((c) => c.label === m.className);
        setForm((p) => ({
          ...p,
          sourceType: m.sourceType || p.sourceType,
          title: m.alreadyExists ? `${m.title} (Copy)` : (m.title || p.title),
          testCode: m.alreadyExists ? (res.data?.generatedCode || `${m.testCode}-2`) : (m.testCode || code.toUpperCase()),
          onlineExamId: m.onlineExamId || "",
          questionBankExam: m.questionBankExam || "",
          questionIds: m.questionIds || [],
          externalLink: m.externalLink || "",
          classId: cls?.value || p.classId,
          className: m.className || p.className,
          section: m.section || p.section,
          subject: m.subject || p.subject,
          term: m.term || p.term,
          examType: m.examType || p.examType,
          session: m.session || p.session,
          durationMinutes: m.durationMinutes || p.durationMinutes,
          questionsCount: m.questionsCount ?? p.questionsCount,
          totalMarks: m.totalMarks ?? p.totalMarks,
          passingMarks: m.passingMarks ?? p.passingMarks,
          instructions: m.instructions || p.instructions,
        }));
        setLookupInfo(
          m.alreadyExists
            ? `Found existing assignment "${m.title}" — loaded as a new copy with a fresh test code.`
            : `Loaded test details from ${m.matchSource}: "${m.title}".`,
        );
      } else {
        setForm((p) => ({ ...p, testCode: code.toUpperCase(), sourceType: "External" }));
        setLookupInfo(`Code "${code.toUpperCase()}" is new — ready to configure as an external/custom test.`);
      }
    } catch (e) {
      setFormError(e.message);
    } finally {
      setLookingUp(false);
    }
  };

  const handleGenerateCode = () => {
    const prefix = (form.subject || form.title || "TST").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4) || "TST";
    const yr = String(new Date().getFullYear()).slice(-2);
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    set("testCode")(`TA-${prefix}-${yr}-${rand}`);
  };

  const visibleStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.studentName, s.admissionNo, s.rollNumber, s.section].some((v) => String(v || "").toLowerCase().includes(q)),
    );
  }, [students, studentSearch]);

  const allVisibleSelected = visibleStudents.length > 0 && visibleStudents.every((s) => selectedIds.has(s.value));
  const toggleAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) visibleStudents.forEach((s) => next.delete(s.value));
      else visibleStudents.forEach((s) => next.add(s.value));
      return next;
    });
  };
  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async () => {
    setFormError("");
    if (!form.title.trim()) { setFormError("Test Title is required"); return; }
    if (!form.testCode.trim()) { setFormError("Test Code is required"); return; }
    if (form.sourceType === "QuestionBank" && !isEdit && !form.questionIds.length && !form.questionBankExam) {
      setFormError("Select a Question Bank set (or switch source type to External / Online Exam)");
      return;
    }
    if (form.startAt && form.dueAt && new Date(form.dueAt) < new Date(form.startAt)) {
      setFormError("Due date/time must be after start date/time");
      return;
    }
    if (Number(form.totalMarks) > 0 && Number(form.passingMarks) > Number(form.totalMarks)) {
      setFormError("Passing marks cannot exceed total marks");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        testCode: form.testCode.trim().toUpperCase(),
        durationMinutes: Number(form.durationMinutes) || 30,
        questionsCount: Number(form.questionsCount) || 0,
        totalMarks: Number(form.totalMarks) || 0,
        passingMarks: Number(form.passingMarks) || 0,
        maxAttempts: Number(form.maxAttempts) || 1,
        startAt: form.startAt || null,
        dueAt: form.dueAt || null,
        ...(!isEdit ? { studentIds: Array.from(selectedIds) } : {}),
      };
      if (isEdit) {
        const res = await api.update(editing._id, payload);
        notify(res.message || "Assignment updated", "success");
        onUpdated(res.data);
      } else {
        const res = await api.create(payload);
        notify(res.message || "Test assigned successfully", "success");
        setForm(DEFAULT_FORM(currentSession));
        setLookupCode("");
        setLookupInfo(null);
        setStudents([]);
        setSelectedIds(new Set());
        onCreated(res.data);
      }
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const sx = fieldSx(theme.c1);
  const td = { fontSize: FONT, py: 0.65, px: 1, borderColor: C.line, color: C.text };

  return (
    <Box>
      {formError ? <Alert severity="error" sx={{ mb: 1.5, fontSize: FONT, borderRadius: R }}>{formError}</Alert> : null}

      {/* Step 1: Source & Test Code Lookup (creation mode) */}
      {!isEdit ? (
        <Box sx={{ ...cardSx, p: 1.8, mb: 1.8 }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} spacing={1} sx={{ mb: 1.5 }}>
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.ink }}>1. Choose Test Source or Lookup by Code</Typography>
              <Typography sx={{ fontSize: 11, color: C.muted }}>
                Pull questions directly from your Question Bank for auto-graded tests, pick an Online Exam, or enter any external test code/link.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ minWidth: { md: 360 } }}>
              <TextField size="small" fullWidth placeholder="Enter test code or exam title to fetch…" value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleLookupCode(); }} sx={sx} />
              <Button size="small" variant="contained" disableElevation onClick={handleLookupCode} disabled={!lookupCode.trim() || lookingUp}
                startIcon={lookingUp ? <CircularProgress size={13} color="inherit" /> : <Search />}
                sx={{ ...btnSx, background: theme.grad }}>
                Fetch
              </Button>
            </Stack>
          </Stack>

          {lookupInfo ? <Alert severity="info" sx={{ mb: 1.5, fontSize: 11.5, borderRadius: R }}>{lookupInfo}</Alert> : null}

          {/* Source Type Cards */}
          <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
            {[
              { id: "QuestionBank", icon: LibraryBooks, title: "Question Bank (Auto-Graded)", desc: `${sources.questionBanks?.length || 0} question set(s) ready with instant MCQ grading` },
              { id: "OnlineExam", icon: Quiz, title: "Online Exam", desc: `${sources.onlineExams?.length || 0} configured online exam(s) available` },
              { id: "External", icon: Language, title: "External / Custom Test", desc: "Google Forms, external portal link, or offline/custom code" },
            ].map((item) => {
              const Icon = item.icon;
              const active = form.sourceType === item.id;
              const meta = SOURCE_META[item.id];
              return (
                <Grid item xs={12} md={4} key={item.id}>
                  <Box
                    onClick={() => set("sourceType")(item.id)}
                    sx={{
                      p: 1.3, borderRadius: R, cursor: "pointer", transition: "all .15s",
                      border: `1.5px solid ${active ? meta.fg : C.line}`,
                      background: active ? meta.bg : "#fff",
                      "&:hover": { borderColor: meta.fg },
                    }}
                  >
                    <Stack direction="row" spacing={1.1} alignItems="center">
                      <Box sx={{ width: 32, height: 32, borderRadius: R, display: "grid", placeItems: "center", background: active ? meta.fg : C.bg, color: active ? "#fff" : meta.fg }}>
                        <Icon sx={{ fontSize: 17 }} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: active ? meta.fg : C.ink }}>{item.title}</Typography>
                        <Typography sx={{ fontSize: 10.5, color: C.muted }} noWrap>{item.desc}</Typography>
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
              );
            })}
          </Grid>

          {form.sourceType === "QuestionBank" ? (
            <TextField select fullWidth size="small" label="Select Question Bank Set" value={form.questionBankKey}
              onChange={(e) => handleSelectQuestionBank(e.target.value)} disabled={sourcesLoading} sx={sx}
              helperText={!sources.questionBanks?.length ? "No questions found in Exam → Questions yet. Add questions there or choose External Test." : ""}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>Choose a question set…</em></MenuItem>
              {(sources.questionBanks || []).map((q) => (
                <MenuItem key={q.key} value={q.key} sx={{ fontSize: FONT }}>
                  {q.examName}{q.className ? ` · ${q.className}` : ""}{q.subject ? ` · ${q.subject}` : ""} — {q.questionsCount} Qs / {q.totalMarks} marks
                </MenuItem>
              ))}
            </TextField>
          ) : null}

          {form.sourceType === "OnlineExam" ? (
            <TextField select fullWidth size="small" label="Select Online Exam" value={form.onlineExamId}
              onChange={(e) => handleSelectOnlineExam(e.target.value)} disabled={sourcesLoading} sx={sx}
              helperText={!sources.onlineExams?.length ? "No online exams configured in Exam → Online Exam yet." : ""}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>Choose an online exam…</em></MenuItem>
              {(sources.onlineExams || []).map((o) => (
                <MenuItem key={o._id} value={o._id} sx={{ fontSize: FONT }}>
                  {o.title}{o.className ? ` · ${o.className}` : ""}{o.duration ? ` · ${o.duration} min` : ""}{o.totalMarks ? ` · ${o.totalMarks} marks` : ""}
                </MenuItem>
              ))}
            </TextField>
          ) : null}
        </Box>
      ) : null}

      {/* Step 2: Test Details, Schedule & Rules */}
      <Box sx={{ ...cardSx, p: 1.8, mb: 1.8 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.ink, mb: 1.4 }}>
          {isEdit ? "Edit Test Assignment Configuration" : "2. Configure Test Details, Schedule & Rules"}
        </Typography>

        <Grid container spacing={1.4}>
          <Grid item xs={12} md={5}>
            <TextField fullWidth size="small" required label="Test Title" placeholder="e.g. Unit Test 1 – Quadratic Equations"
              value={form.title} onChange={(e) => set("title")(e.target.value)} sx={sx} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField fullWidth size="small" required label="Test Code" placeholder="e.g. TA-MATH-26-X7K3"
              value={form.testCode} onChange={(e) => set("testCode")(e.target.value.toUpperCase())} sx={sx}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Button size="small" onClick={handleGenerateCode} startIcon={<AutoAwesome sx={{ fontSize: 13 }} />}
                      sx={{ ...btnSx, px: 0.8, py: 0.2, fontSize: 10.5, color: theme.c1 }}>
                      Auto
                    </Button>
                  </InputAdornment>
                ),
              }} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField select fullWidth size="small" label="Status" value={form.status} onChange={(e) => set("status")(e.target.value)} sx={sx}>
              {["Active", "Scheduled", "Draft", "Completed", "Closed"].map((s) => (
                <MenuItem key={s} value={s} sx={{ fontSize: FONT }}>{s}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={6} md={3}>
            <TextField select fullWidth size="small" label="Session" value={form.session} onChange={(e) => set("session")(e.target.value)} sx={sx}>
              {sessions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField select fullWidth size="small" label="Class" value={form.classId} onChange={(e) => handleClassChange(e.target.value)} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>Select class…</em></MenuItem>
              {classes.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: FONT }}>{c.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField select fullWidth size="small" label="Section" value={form.section} onChange={(e) => set("section")(e.target.value)} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>All sections</em></MenuItem>
              {sections.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={4}>
            <TextField select fullWidth size="small" label="Subject" value={form.subject} onChange={(e) => set("subject")(e.target.value)} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>Select subject…</em></MenuItem>
              {subjects.map((s) => <MenuItem key={s.id || s.value} value={s.label} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
            </TextField>
          </Grid>

          <Grid item xs={6} md={3}>
            <TextField select fullWidth size="small" label="Term (optional)" value={form.term} onChange={(e) => set("term")(e.target.value)} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>None</em></MenuItem>
              {terms.map((t) => <MenuItem key={t.id || t.value} value={t.value} sx={{ fontSize: FONT }}>{t.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField select fullWidth size="small" label="Exam Type (optional)" value={form.examType} onChange={(e) => set("examType")(e.target.value)} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>None</em></MenuItem>
              {examTypes.map((t) => <MenuItem key={t.id || t.value} value={t.value} sx={{ fontSize: FONT }}>{t.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField fullWidth size="small" type="datetime-local" label="Start Date & Time" value={form.startAt}
              onChange={(e) => set("startAt")(e.target.value)} InputLabelProps={{ shrink: true }} sx={sx} />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField fullWidth size="small" type="datetime-local" label="Due / Expiry Date & Time" value={form.dueAt}
              onChange={(e) => set("dueAt")(e.target.value)} InputLabelProps={{ shrink: true }} sx={sx} />
          </Grid>

          <Grid item xs={6} sm={3}>
            <TextField fullWidth size="small" type="number" label="Duration (min)" value={form.durationMinutes}
              onChange={(e) => set("durationMinutes")(e.target.value)} inputProps={{ min: 1, max: 600 }} sx={sx} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField fullWidth size="small" type="number" label="Questions Count" value={form.questionsCount}
              onChange={(e) => set("questionsCount")(e.target.value)} inputProps={{ min: 0 }} sx={sx} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField fullWidth size="small" type="number" label="Total Marks" value={form.totalMarks}
              onChange={(e) => set("totalMarks")(e.target.value)} inputProps={{ min: 0 }} sx={sx} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField fullWidth size="small" type="number" label="Passing Marks" value={form.passingMarks}
              onChange={(e) => set("passingMarks")(e.target.value)} inputProps={{ min: 0 }} sx={sx} />
          </Grid>

          {form.sourceType !== "QuestionBank" ? (
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="External Test URL (Google Forms / Portal / Meeting Link)" placeholder="https://..."
                value={form.externalLink} onChange={(e) => set("externalLink")(e.target.value)} sx={sx} />
            </Grid>
          ) : null}

          <Grid item xs={12}>
            <TextField fullWidth size="small" multiline minRows={2} label="Instructions for Students"
              placeholder="e.g. All questions are compulsory. Do not refresh or close the browser tab during the test."
              value={form.instructions} onChange={(e) => set("instructions")(e.target.value)} sx={sx} />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 0.4 }} />
            <Stack direction="row" spacing={2.5} flexWrap="wrap" alignItems="center" sx={{ pt: 0.6 }}>
              <FormControlLabel control={<Switch size="small" checked={form.shuffleQuestions} onChange={(e) => set("shuffleQuestions")(e.target.checked)} />}
                label={<Typography sx={{ fontSize: FONT }}>Shuffle Questions</Typography>} />
              <FormControlLabel control={<Switch size="small" checked={form.showResultImmediately} onChange={(e) => set("showResultImmediately")(e.target.checked)} />}
                label={<Typography sx={{ fontSize: FONT }}>Show Result Immediately</Typography>} />
              <FormControlLabel control={<Switch size="small" checked={form.allowMultipleAttempts} onChange={(e) => set("allowMultipleAttempts")(e.target.checked)} />}
                label={<Typography sx={{ fontSize: FONT }}>Allow Multiple Attempts</Typography>} />
              {form.allowMultipleAttempts ? (
                <TextField size="small" type="number" label="Max Attempts" value={form.maxAttempts}
                  onChange={(e) => set("maxAttempts")(e.target.value)} inputProps={{ min: 1, max: 20 }} sx={{ ...sx, width: 120 }} />
              ) : null}
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* Step 3: Dynamic Student Selection (creation mode) */}
      {!isEdit ? (
        <Box sx={{ ...cardSx, p: 1.8, mb: 1.8 }}>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={1} sx={{ mb: 1.2 }}>
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.ink }}>
                3. Select Students & Generate Unique Links
              </Typography>
              <Typography sx={{ fontSize: 11, color: C.muted }}>
                Each selected student receives a personalized unique URL to attempt the test and track completion individually.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip icon={<CheckCircle sx={{ fontSize: 14 }} />} label={`${selectedIds.size} of ${students.length} selected`}
                size="small" sx={{ fontWeight: 700, fontSize: 11, background: theme.tint, color: theme.c1 }} />
              {students.length ? (
                <TextField size="small" placeholder="Filter students…" value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)}
                  sx={{ ...sx, width: 200 }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 15, color: theme.c1 }} /></InputAdornment> }} />
              ) : null}
            </Stack>
          </Stack>

          {!form.classId ? (
            <Box sx={{ py: 4, textAlign: "center", bgcolor: C.bg, borderRadius: R, border: `1px dashed ${C.lineStrong}` }}>
              <Groups sx={{ fontSize: 34, color: C.faint }} />
              <Typography sx={{ fontSize: FONT, color: C.muted, mt: 0.5 }}>
                Select a <b>Class</b> above to load students dynamically (you can also assign students later from the live tracker).
              </Typography>
            </Box>
          ) : studentsLoading ? (
            <Box sx={{ py: 4, display: "grid", placeItems: "center" }}>
              <CircularProgress size={28} sx={{ color: theme.c1 }} />
            </Box>
          ) : !students.length ? (
            <Alert severity="info" sx={{ fontSize: FONT, borderRadius: R }}>No active students found in this class/section.</Alert>
          ) : (
            <Box sx={{ maxHeight: 300, overflow: "auto", border: `1px solid ${C.line}`, borderRadius: R }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" sx={{ ...headCellSx(theme), px: 0.5 }}>
                      <Checkbox size="small" checked={allVisibleSelected}
                        indeterminate={!allVisibleSelected && visibleStudents.some((s) => selectedIds.has(s.value))}
                        onChange={toggleAllVisible}
                        sx={{ p: 0.4, color: "#fff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" } }} />
                    </TableCell>
                    <TableCell sx={headCellSx(theme)}>Roll</TableCell>
                    <TableCell sx={headCellSx(theme)}>Adm No</TableCell>
                    <TableCell sx={headCellSx(theme)}>Student Name</TableCell>
                    <TableCell sx={headCellSx(theme)}>Section</TableCell>
                    <TableCell sx={headCellSx(theme)}>Mobile</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleStudents.map((s) => {
                    const checked = selectedIds.has(s.value);
                    return (
                      <TableRow key={s.value} hover selected={checked} onClick={() => toggleOne(s.value)} sx={{ cursor: "pointer" }}>
                        <TableCell padding="checkbox" sx={{ ...td, px: 0.5 }}>
                          <Checkbox size="small" checked={checked} sx={{ p: 0.4 }} />
                        </TableCell>
                        <TableCell sx={{ ...td, fontWeight: 700 }}>{s.rollNumber || "-"}</TableCell>
                        <TableCell sx={td}>{s.admissionNo || "-"}</TableCell>
                        <TableCell sx={{ ...td, fontWeight: 600, color: C.ink }}>{s.studentName}</TableCell>
                        <TableCell sx={td}>{s.section || "-"}</TableCell>
                        <TableCell sx={td}>{s.mobile || "-"}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          )}
        </Box>
      ) : null}

      {/* Footer Submit */}
      <Stack direction="row" justifyContent="flex-end" spacing={1.2}>
        {isEdit ? (
          <Button size="small" onClick={onCancelEdit} disabled={saving} sx={{ ...btnSx, color: C.muted }}>Cancel Edit</Button>
        ) : null}
        <Button variant="contained" disableElevation onClick={handleSubmit} disabled={saving}
          startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <Send />}
          sx={{ ...btnSx, px: 3, height: 38, background: theme.grad }}>
          {saving ? "Saving…" : isEdit ? "Save Changes" : `Assign Test & Generate ${selectedIds.size} Unique Link(s)`}
        </Button>
      </Stack>
    </Box>
  );
}

AssignTestWizard.propTypes = {
  theme: PropTypes.object.isRequired,
  optionList: PropTypes.func.isRequired,
  editing: PropTypes.object,
  onCancelEdit: PropTypes.func,
  onCreated: PropTypes.func.isRequired,
  onUpdated: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,
};
