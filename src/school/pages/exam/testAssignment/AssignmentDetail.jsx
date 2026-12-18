import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Grid, IconButton, InputAdornment, LinearProgress, ListItemIcon, ListItemText,
  Menu, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  ArrowBack, CheckCircle, CloudUpload, ContentCopy, Delete, Edit, EmojiEvents, FileDownload,
  Groups, HourglassEmpty, Link as LinkIcon, MoreVert, OpenInNew, PersonAdd, Print, Publish,
  Refresh, RestartAlt, Search, TrendingUp, WhatsApp, Autorenew,
} from "@mui/icons-material";
import api from "./api";
import {
  C, R, FONT, SOURCE_META, btnSx, buildTestLink, cardSx, copyText, escapeHtml, fieldSx,
  fmtDateTime, fmtSeconds, headCellSx, termsForSession, toneOf, whatsappUrl,
} from "./shared";

function Stat({ icon: Icon, label, value, sub, color }) {
  return (
    <Box sx={{ ...cardSx, p: 1.15, display: "flex", alignItems: "center", gap: 1.1, borderBottom: `3px solid ${color}` }}>
      <Box sx={{ width: 32, height: 32, borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: color, flexShrink: 0 }}>
        <Icon sx={{ fontSize: 17 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 800, color, lineHeight: 1.15 }}>{value}</Typography>
        <Typography sx={{ fontSize: 10.5, color: C.muted, fontWeight: 600 }} noWrap>{label}{sub ? ` · ${sub}` : ""}</Typography>
      </Box>
    </Box>
  );
}
Stat.propTypes = { icon: PropTypes.elementType, label: PropTypes.string, value: PropTypes.node, sub: PropTypes.string, color: PropTypes.string };

const STATUS_FILTERS = ["All", "Assigned", "In Progress", "Completed", "Absent"];

export default function AssignmentDetail({ theme, assignmentId, optionList, onBack, onEdit, onChanged, notify }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [busyId, setBusyId] = useState("");

  // dialogs
  const [gradeTarget, setGradeTarget] = useState(null);
  const [gradeForm, setGradeForm] = useState({ status: "Completed", score: "", remark: "" });
  const [addDlgOpen, setAddDlgOpen] = useState(false);
  const [addClassId, setAddClassId] = useState("");
  const [addSection, setAddSection] = useState("");
  const [addCandidates, setAddCandidates] = useState([]);
  const [addLoading, setAddLoading] = useState(false);
  const [addSelected, setAddSelected] = useState(() => new Set());
  const [syncDlgOpen, setSyncDlgOpen] = useState(false);
  const [syncForm, setSyncForm] = useState({ examName: "", subject: "", term: "", examType: "" });
  const [syncing, setSyncing] = useState(false);
  const fileRef = useRef(null);

  const classes = optionList("classes");
  const sections = optionList("sections");
  const subjects = optionList("subjects");
  const examTypes = optionList("examTypes");
  const allTerms = optionList("terms");
  const terms = useMemo(() => termsForSession(allTerms, data?.session), [allTerms, data?.session]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.detail(assignmentId);
      setData(res.data);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [assignmentId, notify]);

  useEffect(() => { load(); }, [load]);

  const assignees = useMemo(() => data?.assignees || [], [data]);
  const stats = data?.stats || {};

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignees.filter((a) => {
      if (statusFilter !== "All" && a.status !== statusFilter) return false;
      if (!q) return true;
      return [a.studentName, a.admissionNo, a.rollNumber, a.section, a.remark]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [assignees, search, statusFilter]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await api.toggleStatus(assignmentId, newStatus);
      setData((p) => (p ? { ...p, status: res.data.status } : p));
      notify(res.message, "success");
      onChanged?.();
    } catch (e) {
      notify(e.message, "error");
    }
  };

  const handleCopyLink = async (a) => {
    try {
      await copyText(buildTestLink(a.accessToken));
      notify(`Copied unique link for ${a.studentName}`, "success");
    } catch {
      notify("Unable to copy link", "error");
    }
  };

  const handleCopyAllLinks = async () => {
    setMenuAnchor(null);
    if (!filtered.length) return;
    const lines = [
      `Test: ${data.title} (${data.testCode})`,
      data.dueAt ? `Deadline: ${fmtDateTime(data.dueAt)}` : "",
      "",
      ...filtered.map((a, i) => `${i + 1}. ${a.studentName}${a.rollNumber ? ` (Roll ${a.rollNumber})` : ""}: ${buildTestLink(a.accessToken)}`),
    ].filter((x, i) => i !== 1 || x);
    try {
      await copyText(lines.join("\n"));
      notify(`Copied ${filtered.length} unique test link(s) to clipboard`, "success");
    } catch {
      notify("Unable to copy links", "error");
    }
  };

  const openGrade = (a) => {
    setGradeTarget(a);
    setGradeForm({
      status: a.status || "Completed",
      score: a.score === null || a.score === undefined ? "" : String(a.score),
      remark: a.remark || "",
    });
  };

  const saveGrade = async () => {
    if (!gradeTarget) return;
    setBusyId(gradeTarget._id);
    try {
      const res = await api.updateStudent(assignmentId, gradeTarget._id, {
        status: gradeForm.status,
        score: gradeForm.score === "" ? null : Number(gradeForm.score),
        remark: gradeForm.remark,
      });
      notify(res.message, "success");
      setGradeTarget(null);
      await load();
      onChanged?.();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId("");
    }
  };

  const handleStudentAction = async (a, action) => {
    const label = action === "reset"
      ? `Reset attempt for ${a.studentName}? Their previous answers & score will be cleared.`
      : `Generate a brand-new test link for ${a.studentName}? Their previous link will stop working.`;
    if (!window.confirm(label)) return;
    setBusyId(a._id);
    try {
      const res = await api.updateStudent(assignmentId, a._id, { action, resetAttempts: action === "reset" });
      notify(res.message, "success");
      await load();
      onChanged?.();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId("");
    }
  };

  const handleRemoveStudent = async (a) => {
    if (!window.confirm(`Remove ${a.studentName} from this test assignment?`)) return;
    setBusyId(a._id);
    try {
      const res = await api.removeStudent(assignmentId, a._id);
      notify(res.message, "success");
      await load();
      onChanged?.();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId("");
    }
  };

  /* ── Add Students Dialog ── */
  const openAddStudents = () => {
    const cls = classes.find((c) => c.value === String(data?.classId || "") || c.label === data?.className);
    setAddClassId(cls?.value || "");
    setAddSection(data?.section || "");
    setAddCandidates([]);
    setAddSelected(new Set());
    setAddDlgOpen(true);
  };

  useEffect(() => {
    if (!addDlgOpen || !addClassId) return;
    let active = true;
    setAddLoading(true);
    api.classStudents({ classId: addClassId, ...(addSection ? { section: addSection } : {}) })
      .then((res) => {
        if (!active) return;
        const assignedIds = new Set(assignees.map((a) => String(a.studentId || "")));
        const list = (res.data || []).filter((s) => !assignedIds.has(String(s.value)));
        setAddCandidates(list);
        setAddSelected(new Set(list.map((s) => s.value)));
      })
      .catch((e) => { if (active) notify(e.message, "error"); })
      .finally(() => { if (active) setAddLoading(false); });
    return () => { active = false; };
  }, [addDlgOpen, addClassId, addSection, assignees, notify]);

  const confirmAddStudents = async () => {
    if (!addSelected.size) { notify("Select at least one student", "warning"); return; }
    setAddLoading(true);
    try {
      const res = await api.addStudents(assignmentId, { studentIds: Array.from(addSelected) });
      notify(res.message, "success");
      setAddDlgOpen(false);
      await load();
      onChanged?.();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setAddLoading(false);
    }
  };

  /* ── Export / Import / Print / Sync Marks ── */
  const exportExcel = () => {
    setMenuAnchor(null);
    const header = ["S.No", "Roll No", "Admission No", "Student Name", "Section", "Status", "Score", "Max Marks", "Percentage %", "Result", "Attempts", "Time Spent", "Unique Test Link", "Remark"];
    const aoa = [
      header,
      ...assignees.map((a, i) => [
        i + 1, a.rollNumber, a.admissionNo, a.studentName, a.section, a.status,
        a.score ?? "", a.maxScore || data.totalMarks || "", a.percentage ?? "",
        a.passed === true ? "Pass" : a.passed === false ? "Fail" : "-",
        a.attempts || 0, fmtSeconds(a.timeSpentSeconds), buildTestLink(a.accessToken), a.remark || "",
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [6, 9, 14, 24, 10, 12, 9, 10, 12, 9, 9, 11, 52, 24].map((wch) => ({ wch }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students & Links");
    XLSX.writeFile(wb, `${data.testCode}_students-results.xlsx`);
  };

  const handleImportScores = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
      const norm = (k) => String(k).toLowerCase().replace(/[^a-z]/g, "");
      const pick = (obj, keys) => {
        const k = Object.keys(obj).find((x) => keys.includes(norm(x)));
        return k === undefined ? undefined : obj[k];
      };
      const rows = json.map((line) => ({
        admissionNo: String(pick(line, ["admissionno", "admno", "admission"]) ?? "").trim(),
        score: pick(line, ["score", "marks", "obtainedmarks", "obtained"]),
        status: pick(line, ["status"]),
        remark: pick(line, ["remark", "remarks"]),
      })).filter((r) => r.admissionNo);

      if (!rows.length) { notify("No Admission No rows found in Excel file", "error"); return; }
      const res = await api.bulkUpdateStudents(assignmentId, rows);
      notify(res.message, "success");
      await load();
      onChanged?.();
    } catch (err) {
      notify(err.message || "Unable to import scores from file", "error");
    }
  };

  const printLinks = () => {
    setMenuAnchor(null);
    const w = window.open("", "_blank", "width=1000,height=720");
    if (!w) { notify("Allow pop-ups to print", "warning"); return; }
    const rowsHtml = assignees.map((a, i) => `<tr>
      <td>${i + 1}</td><td>${escapeHtml(a.rollNumber)}</td><td>${escapeHtml(a.admissionNo)}</td>
      <td style="text-align:left"><b>${escapeHtml(a.studentName)}</b></td>
      <td style="text-align:left;font-family:monospace;font-size:10.5px;word-break:break-all">${escapeHtml(buildTestLink(a.accessToken))}</td>
      <td>${escapeHtml(a.status)}</td><td>${a.score ?? "-"}</td>
    </tr>`).join("");
    w.document.write(`<!doctype html><html><head><title>${escapeHtml(data.title)} - Test Links</title><style>
      body{font-family:Arial,sans-serif;font-size:12px;color:#0f172a;margin:24px}h2{margin:0 0 4px}p{margin:0 0 12px;color:#475569}
      table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:6px;text-align:center}th{background:#f1f5f9;font-size:11px;text-transform:uppercase}
    </style></head><body>
      <h2>${escapeHtml(data.title)} (${escapeHtml(data.testCode)})</h2>
      <p>Class: <b>${escapeHtml(data.className)}${data.section ? ` - ${escapeHtml(data.section)}` : ""}</b> | Subject: <b>${escapeHtml(data.subject || "-")}</b> | Duration: <b>${data.durationMinutes || 30} min</b> | Total Marks: <b>${data.totalMarks || "-"}</b></p>
      <table><thead><tr><th>#</th><th>Roll</th><th>Adm No</th><th>Student</th><th>Unique Personalized Test Link</th><th>Status</th><th>Score</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      <script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };

  const openSyncMarks = () => {
    setMenuAnchor(null);
    setSyncForm({
      examName: data?.title || "",
      subject: data?.subject || "",
      term: data?.term || "",
      examType: data?.examType || "",
    });
    setSyncDlgOpen(true);
  };

  const handleSyncMarks = async () => {
    if (!syncForm.subject) { notify("Select a subject to sync marks", "warning"); return; }
    setSyncing(true);
    try {
      const res = await api.syncMarks(assignmentId, syncForm);
      notify(res.message, "success");
      setSyncDlgOpen(false);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setSyncing(false);
    }
  };

  if (loading && !data) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", py: 10 }}>
        <CircularProgress size={32} sx={{ color: theme.c1 }} />
      </Box>
    );
  }
  if (!data) return null;

  const sx = fieldSx(theme.c1);
  const td = { fontSize: FONT, py: 0.8, px: 1, borderColor: C.line, color: C.text };
  const sMeta = SOURCE_META[data.sourceType] || SOURCE_META.External;
  const completionPct = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const passRate = stats.completed ? Math.round((stats.passed / stats.completed) * 100) : 0;

  return (
    <Box>
      {/* Top Header Card */}
      <Box sx={{ ...cardSx, p: 1.6, mb: 1.5 }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} spacing={1.2}>
          <Stack direction="row" spacing={1.2} alignItems="flex-start">
            <Tooltip title="Back to all assignments">
              <IconButton size="small" onClick={onBack} sx={{ mt: 0.2, border: `1px solid ${C.lineStrong}`, borderRadius: R }}>
                <ArrowBack fontSize="small" />
              </IconButton>
            </Tooltip>
            <Box>
              <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography sx={{ fontSize: 15.5, fontWeight: 800, color: C.ink }}>{data.title}</Typography>
                <Chip size="small" label={data.testCode} onClick={() => copyText(data.testCode).then(() => notify("Test code copied", "success"))}
                  icon={<ContentCopy sx={{ fontSize: "12px !important" }} />}
                  sx={{ height: 22, fontSize: 11, fontWeight: 700, fontFamily: "monospace", cursor: "pointer", bgcolor: C.bg, border: `1px solid ${C.lineStrong}` }} />
                <Chip size="small" label={sMeta.label} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: sMeta.bg, color: sMeta.fg, border: `1px solid ${sMeta.bd}` }} />
              </Stack>
              <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 0.4 }}>
                {[
                  data.className && `Class ${data.className}${data.section ? `-${data.section}` : ""}`,
                  data.subject,
                  data.session,
                  `${data.durationMinutes || 30} min`,
                  data.totalMarks ? `${data.totalMarks} marks (Pass: ${data.passingMarks || 0})` : "",
                  data.dueAt ? `Due: ${fmtDateTime(data.dueAt)}` : "",
                ].filter(Boolean).join(" · ")}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
            <TextField select size="small" label="Status" value={data.status} onChange={(e) => handleStatusChange(e.target.value)}
              sx={{ ...sx, minWidth: 125 }}>
              {["Active", "Scheduled", "Draft", "Completed", "Closed"].map((s) => (
                <MenuItem key={s} value={s} sx={{ fontSize: FONT }}>{s}</MenuItem>
              ))}
            </TextField>
            <Button size="small" variant="outlined" startIcon={<Edit />} onClick={() => onEdit(data)}
              sx={{ ...btnSx, color: theme.c1, borderColor: `${theme.c1}66` }}>
              Edit
            </Button>
            <IconButton size="small" onClick={load} sx={{ border: `1px solid ${C.lineStrong}`, borderRadius: R }}>
              <Refresh fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      </Box>

      {/* Live Analytics Strip */}
      <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
        <Grid item xs={6} sm={4} md={2}><Stat icon={Groups} label="Assigned" value={stats.total || 0} color="#2563eb" /></Grid>
        <Grid item xs={6} sm={4} md={2}><Stat icon={CheckCircle} label="Completed" value={stats.completed || 0} sub={`${completionPct}%`} color="#16a34a" /></Grid>
        <Grid item xs={6} sm={4} md={2}><Stat icon={HourglassEmpty} label="In Progress" value={stats.inProgress || 0} sub={`${stats.pending || 0} pending`} color="#0284c7" /></Grid>
        <Grid item xs={6} sm={4} md={2}><Stat icon={TrendingUp} label="Avg Score" value={stats.avgScore || 0} sub={`${stats.avgPercentage || 0}%`} color="#7c3aed" /></Grid>
        <Grid item xs={6} sm={4} md={2}><Stat icon={EmojiEvents} label="Pass Rate" value={`${passRate}%`} sub={`${stats.passed || 0} passed`} color="#0d9488" /></Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Stat icon={EmojiEvents} label="High / Low" value={stats.highestScore !== null && stats.highestScore !== undefined ? `${stats.highestScore} / ${stats.lowestScore}` : "-"} color="#d97706" />
        </Grid>
      </Grid>

      {/* Action Toolbar */}
      <Stack direction={{ xs: "column", md: "row" }} spacing={1} sx={{ mb: 1.2 }} alignItems={{ md: "center" }}>
        <TextField size="small" placeholder="Search student name, roll, admission no…" value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ ...sx, minWidth: 240 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: theme.c1 }} /></InputAdornment> }} />
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {STATUS_FILTERS.map((sf) => {
            const count = sf === "All" ? assignees.length : assignees.filter((a) => a.status === sf).length;
            const active = statusFilter === sf;
            return (
              <Chip key={sf} clickable size="small" label={`${sf} (${count})`} onClick={() => setStatusFilter(sf)}
                sx={{ height: 26, fontSize: 11, fontWeight: 700, borderRadius: R, border: `1px solid ${active ? theme.c1 : C.line}`,
                  background: active ? theme.c1 : "#fff", color: active ? "#fff" : C.text }} />
            );
          })}
        </Stack>
        <Box sx={{ flexGrow: 1 }} />
        <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
          <Button size="small" variant="contained" disableElevation startIcon={<PersonAdd />} onClick={openAddStudents}
            sx={{ ...btnSx, background: theme.grad }}>
            Add Students
          </Button>
          <Button size="small" variant="outlined" startIcon={<ContentCopy />} onClick={handleCopyAllLinks} disabled={!filtered.length}
            sx={{ ...btnSx, color: theme.c1, borderColor: `${theme.c1}66` }}>
            Copy All Links
          </Button>
          <Button size="small" variant="outlined" endIcon={<MoreVert sx={{ fontSize: 15 }} />} onClick={(e) => setMenuAnchor(e.currentTarget)}
            sx={{ ...btnSx, color: C.text, borderColor: C.lineStrong }}>
            Tools
          </Button>
        </Stack>
      </Stack>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}
        PaperProps={{ sx: { borderRadius: R, minWidth: 240, "& .MuiMenuItem-root": { fontSize: FONT } } }}>
        <MenuItem onClick={exportExcel} disabled={!assignees.length}><ListItemIcon><FileDownload fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Export Links & Results (Excel)</ListItemText></MenuItem>
        <MenuItem onClick={() => { setMenuAnchor(null); fileRef.current?.click(); }} disabled={!assignees.length}><ListItemIcon><CloudUpload fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Import Scores from Excel</ListItemText></MenuItem>
        <MenuItem onClick={printLinks} disabled={!assignees.length}><ListItemIcon><Print fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Print Student Link Sheet</ListItemText></MenuItem>
        <Divider />
        <MenuItem onClick={openSyncMarks} disabled={!stats.completed}><ListItemIcon><Publish fontSize="small" sx={{ color: theme.c1 }} /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT, fontWeight: 700 }}>Sync Scores to Exam Marks</ListItemText></MenuItem>
      </Menu>
      <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={handleImportScores} />

      {/* Student Roster Table */}
      <Box sx={{ ...cardSx, overflow: "auto" }}>
        {loading ? <LinearProgress /> : null}
        <Table size="small" sx={{ minWidth: 1060 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={headCellSx(theme)}>#</TableCell>
              <TableCell sx={headCellSx(theme)}>Roll</TableCell>
              <TableCell sx={headCellSx(theme)}>Adm No</TableCell>
              <TableCell sx={headCellSx(theme)}>Student</TableCell>
              <TableCell sx={headCellSx(theme)}>Unique Test Link</TableCell>
              <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Status</TableCell>
              <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Attempts / Time</TableCell>
              <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Score & Result</TableCell>
              <TableCell sx={headCellSx(theme)}>Remark</TableCell>
              <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length ? filtered.map((a, idx) => {
              const link = buildTestLink(a.accessToken);
              const tone = toneOf(a.status);
              const wa = whatsappUrl(a.mobile, `Hello ${a.studentName}, your test "${data.title}" (${data.testCode}) is ready. Open your personal test link: ${link}`);
              const busy = busyId === a._id;

              return (
                <TableRow key={a._id} hover sx={{ "&:nth-of-type(even)": { background: `${theme.tint}55` } }}>
                  <TableCell sx={{ ...td, color: theme.c1, fontWeight: 700 }}>{idx + 1}</TableCell>
                  <TableCell sx={{ ...td, fontWeight: 700 }}>{a.rollNumber || "-"}</TableCell>
                  <TableCell sx={td}>{a.admissionNo || "-"}</TableCell>
                  <TableCell sx={{ ...td, minWidth: 155 }}>
                    <Typography sx={{ fontSize: FONT, fontWeight: 700, color: C.ink }}>{a.studentName}</Typography>
                    <Typography sx={{ fontSize: 10.5, color: C.muted }}>{[a.section && `Sec ${a.section}`, a.mobile].filter(Boolean).join(" · ")}</Typography>
                  </TableCell>
                  <TableCell sx={{ ...td, whiteSpace: "nowrap" }}>
                    <Stack direction="row" spacing={0.4} alignItems="center">
                      <Chip size="small" icon={<LinkIcon sx={{ fontSize: "13px !important" }} />} label={`…/${a.accessToken.slice(0, 8)}`}
                        onClick={() => handleCopyLink(a)}
                        sx={{ height: 22, fontSize: 10.5, fontFamily: "monospace", cursor: "pointer", bgcolor: C.bg, border: `1px solid ${C.lineStrong}` }} />
                      <Tooltip title="Copy unique link">
                        <IconButton size="small" onClick={() => handleCopyLink(a)} sx={{ color: theme.c1 }}>
                          <ContentCopy sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Open student test link">
                        <IconButton size="small" component="a" href={link} target="_blank" rel="noreferrer" sx={{ color: "#2563eb" }}>
                          <OpenInNew sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      {wa ? (
                        <Tooltip title="Share on WhatsApp">
                          <IconButton size="small" component="a" href={wa} target="_blank" rel="noreferrer" sx={{ color: "#16a34a" }}>
                            <WhatsApp sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Tooltip>
                      ) : null}
                      <Tooltip title="Regenerate link (revokes old link)">
                        <span>
                          <IconButton size="small" disabled={busy} onClick={() => handleStudentAction(a, "regenerateLink")} sx={{ color: C.muted }}>
                            <Autorenew sx={{ fontSize: 14 }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ ...td, textAlign: "center" }}>
                    <Chip size="small" label={a.status}
                      sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: R, background: tone.bg, color: tone.fg, border: `1px solid ${tone.bd}` }} />
                  </TableCell>
                  <TableCell sx={{ ...td, textAlign: "center", whiteSpace: "nowrap" }}>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 600 }}>{a.attempts || 0} / {data.maxAttempts || 1}</Typography>
                    <Typography sx={{ fontSize: 10, color: C.muted }}>{fmtSeconds(a.timeSpentSeconds)}</Typography>
                  </TableCell>
                  <TableCell sx={{ ...td, textAlign: "center", whiteSpace: "nowrap" }}>
                    {a.score !== null && a.score !== undefined ? (
                      <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                        <Typography sx={{ fontSize: 12, fontWeight: 800, color: C.ink }}>
                          {a.score}{a.maxScore ? `/${a.maxScore}` : ""}
                        </Typography>
                        {a.percentage !== null ? (
                          <Chip size="small" label={`${a.percentage}%`}
                            sx={{ height: 18, fontSize: 10, fontWeight: 800, background: a.passed === false ? "#fee2e2" : "#dcfce7", color: a.passed === false ? "#b91c1c" : "#15803d" }} />
                        ) : null}
                      </Stack>
                    ) : <Typography sx={{ fontSize: 11, color: C.faint }}>—</Typography>}
                  </TableCell>
                  <TableCell sx={{ ...td, maxWidth: 160 }}>
                    <Typography sx={{ fontSize: 11, color: C.muted }} noWrap>{a.remark || "-"}</Typography>
                  </TableCell>
                  <TableCell sx={{ ...td, textAlign: "center", whiteSpace: "nowrap" }}>
                    <Tooltip title="Grade / Update Status">
                      <IconButton size="small" onClick={() => openGrade(a)}
                        sx={{ mr: 0.4, color: "#2563eb", background: "#eff6ff", borderRadius: R }}>
                        <Edit sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Attempt (Allow Retake)">
                      <span>
                        <IconButton size="small" disabled={busy || a.status === "Assigned"} onClick={() => handleStudentAction(a, "reset")}
                          sx={{ mr: 0.4, color: "#d97706", background: "#fffbeb", borderRadius: R }}>
                          <RestartAlt sx={{ fontSize: 14 }} />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Remove Student">
                      <span>
                        <IconButton size="small" disabled={busy} onClick={() => handleRemoveStudent(a)}
                          sx={{ color: "#e11d48", background: "#fff1f2", borderRadius: R }}>
                          <Delete sx={{ fontSize: 14 }} />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            }) : (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6, color: C.muted, fontSize: FONT }}>
                  {assignees.length ? "No students match your current filter" : "No students assigned yet. Click \"Add Students\" to generate unique test links."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>

      {/* Grade / Update Student Dialog */}
      <Dialog open={Boolean(gradeTarget)} onClose={() => !busyId && setGradeTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800 }}>Update Result — {gradeTarget?.studentName}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <TextField select size="small" fullWidth label="Status" value={gradeForm.status}
              onChange={(e) => setGradeForm((p) => ({ ...p, status: e.target.value }))} sx={sx}>
              {["Assigned", "In Progress", "Completed", "Absent", "Expired"].map((s) => (
                <MenuItem key={s} value={s} sx={{ fontSize: FONT }}>{s}</MenuItem>
              ))}
            </TextField>
            <TextField size="small" fullWidth type="number" label={`Score${data.totalMarks ? ` (out of ${data.totalMarks})` : ""}`}
              value={gradeForm.score} onChange={(e) => setGradeForm((p) => ({ ...p, score: e.target.value }))}
              inputProps={{ min: 0, max: data.totalMarks || undefined, step: 0.5 }} sx={sx} />
            <TextField size="small" fullWidth multiline minRows={2} label="Teacher Remark" value={gradeForm.remark}
              onChange={(e) => setGradeForm((p) => ({ ...p, remark: e.target.value.slice(0, 300) }))} sx={sx} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setGradeTarget(null)} disabled={Boolean(busyId)} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={saveGrade} disabled={Boolean(busyId)} sx={{ ...btnSx, background: theme.grad }}>
            {busyId ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Students Dialog */}
      <Dialog open={addDlgOpen} onClose={() => !addLoading && setAddDlgOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800 }}>Add Students to Test Assignment</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
            <Grid item xs={7}>
              <TextField select size="small" fullWidth label="Class" value={addClassId} onChange={(e) => setAddClassId(e.target.value)} sx={sx}>
                {classes.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: FONT }}>{c.label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={5}>
              <TextField select size="small" fullWidth label="Section" value={addSection} onChange={(e) => setAddSection(e.target.value)} sx={sx}>
                <MenuItem value="" sx={{ fontSize: FONT }}><em>All</em></MenuItem>
                {sections.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
          {addLoading ? (
            <Box sx={{ py: 4, display: "grid", placeItems: "center" }}><CircularProgress size={26} /></Box>
          ) : !addCandidates.length ? (
            <Alert severity="info" sx={{ fontSize: FONT, borderRadius: R }}>All active students in this class/section are already assigned.</Alert>
          ) : (
            <Box sx={{ maxHeight: 280, overflow: "auto", border: `1px solid ${C.line}`, borderRadius: R }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox size="small" checked={addSelected.size === addCandidates.length}
                        onChange={() => setAddSelected(addSelected.size === addCandidates.length ? new Set() : new Set(addCandidates.map((c) => c.value)))} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>Roll</TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>Adm No</TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>Student</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {addCandidates.map((s) => (
                    <TableRow key={s.value} hover sx={{ cursor: "pointer" }}
                      onClick={() => setAddSelected((prev) => { const n = new Set(prev); if (n.has(s.value)) n.delete(s.value); else n.add(s.value); return n; })}>
                      <TableCell padding="checkbox"><Checkbox size="small" checked={addSelected.has(s.value)} /></TableCell>
                      <TableCell sx={{ fontSize: FONT }}>{s.rollNumber || "-"}</TableCell>
                      <TableCell sx={{ fontSize: FONT }}>{s.admissionNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: FONT, fontWeight: 600 }}>{s.studentName}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setAddDlgOpen(false)} disabled={addLoading} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={confirmAddStudents} disabled={addLoading || !addSelected.size}
            sx={{ ...btnSx, background: theme.grad }}>
            Add {addSelected.size} Student(s)
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sync to Exam Marks Dialog */}
      <Dialog open={syncDlgOpen} onClose={() => !syncing && setSyncDlgOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800 }}>Sync Scores to Exam Marks</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 11.5, color: C.muted, mb: 1.5 }}>
            Push all graded scores from this test into <b>Exam Marks</b> so they automatically appear in Marks Register and Report Cards.
          </Typography>
          <Stack spacing={1.4}>
            <TextField size="small" fullWidth required label="Exam Name" value={syncForm.examName}
              onChange={(e) => setSyncForm((p) => ({ ...p, examName: e.target.value }))} sx={sx} />
            <TextField select size="small" fullWidth required label="Subject" value={syncForm.subject}
              onChange={(e) => setSyncForm((p) => ({ ...p, subject: e.target.value }))} sx={sx}>
              {subjects.map((s) => <MenuItem key={s.id || s.value} value={s.label} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
            </TextField>
            <TextField select size="small" fullWidth label="Term" value={syncForm.term}
              onChange={(e) => setSyncForm((p) => ({ ...p, term: e.target.value }))} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>None</em></MenuItem>
              {terms.map((t) => <MenuItem key={t.id || t.value} value={t.value} sx={{ fontSize: FONT }}>{t.label}</MenuItem>)}
            </TextField>
            <TextField select size="small" fullWidth label="Exam Type" value={syncForm.examType}
              onChange={(e) => setSyncForm((p) => ({ ...p, examType: e.target.value }))} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>None</em></MenuItem>
              {examTypes.map((t) => <MenuItem key={t.id || t.value} value={t.value} sx={{ fontSize: FONT }}>{t.label}</MenuItem>)}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setSyncDlgOpen(false)} disabled={syncing} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={handleSyncMarks} disabled={syncing || !syncForm.subject}
            startIcon={syncing ? <CircularProgress size={13} color="inherit" /> : <Publish />} sx={{ ...btnSx, background: theme.grad }}>
            {syncing ? "Syncing…" : "Sync Marks"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

AssignmentDetail.propTypes = {
  theme: PropTypes.object.isRequired,
  assignmentId: PropTypes.string.isRequired,
  optionList: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onChanged: PropTypes.func,
  notify: PropTypes.func.isRequired,
};
