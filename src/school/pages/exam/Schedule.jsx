import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Autocomplete, Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, Grid, IconButton, MenuItem, Paper, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Tooltip, Typography, useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Print, AutoAwesome, Ballot, Add, Delete, ContentCopy, Close, EventNote, InfoOutlined, FilterAltOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable, ExamToolbar,
  FSelect, FText, DeleteConfirmDialog, cellText, useExamResource,
} from "./examShared";
import { autoScheduleExam, createExam, fetchExam } from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";

const RESOURCE = "schedule";
const STATUSES = ["Active", "Inactive", "Scheduled"];
const SEATING_OPTIONS = ["1st", "2nd", "3rd", "4th"];

/* ---------- design tokens ---------- */
const C = {
  primary: "#0f766e",
  primaryHover: "#115e59",
  primarySoft: "#f0fdfa",
  primaryLine: "#99f6e4",
  ink: "#0f172a",
  text: "#334155",
  muted: "#64748b",
  faint: "#94a3b8",
  line: "#e2e8f0",
  lineStrong: "#cbd5e1",
  surface: "#f8fafc",
  danger: "#dc2626",
};
// subtle radii — premium, not bubbly
const R = { xs: "2px", sm: "2px", md: "3px", lg: "4px" };

const STATUS_STYLE = {
  Active: { bg: "#ecfdf5", fg: "#047857", bd: "#a7f3d0" },
  Scheduled: { bg: "#f0fdfa", fg: "#0f766e", bd: "#99f6e4" },
  Inactive: { bg: "#f1f5f9", fg: "#475569", bd: "#e2e8f0" },
};

const SUBJECT_COLS = [
  { key: "subjectName", label: "Subject", kind: "subject", required: true, min: 170 },
  { key: "date", label: "Exam Date", kind: "date", required: true, min: 140 },
  { key: "startTime", label: "Start", kind: "time", required: true, min: 110 },
  { key: "endTime", label: "End", kind: "time", required: true, min: 110 },
  { key: "duration", label: "Duration (min)", kind: "number", required: true, min: 105 },
  { key: "maxMarks", label: "Full Marks", kind: "number", required: true, min: 95 },
  { key: "passingMarks", label: "Pass Marks", kind: "number", min: 95 },
];

const blankSubject = () => ({ subjectName: "", date: "", maxMarks: 100, passingMarks: "", duration: 60, startTime: "", endTime: "" });

const blankMultiForm = () => ({
  examSystemId: "", classNames: [], sections: [], session: "", examType: "", subjectName: "", date: "",
  startTime: "", endTime: "", maxMarks: 100, passingMarks: 33, seating: "1st", duration: 60, additionalInfo: "",
});

/* ---------- helpers ---------- */
const addMinutes = (time, mins) => {
  if (!time || !mins) return "";
  const [h, m] = String(time).split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return "";
  const total = (h * 60 + m + Number(mins)) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

// yyyy-mm-dd ko local date banata hai, taaki timezone ki wajah se date ek din aage/peeche na ho
const parseDate = (d) => {
  if (!d) return null;
  if (typeof d === "string") {
    const m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? null : dt;
};

const fmtDate = (d) => {
  const dt = parseDate(d);
  if (!dt) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const fmtTime = (t) => {
  if (!t) return "-";
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return t;
  const suffix = h >= 12 ? "PM" : "AM";
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, "0")} ${suffix}`;
};

const dateRange = (record) => {
  const dates = (record.subjects || []).map((s) => parseDate(s.date)).filter(Boolean).sort((a, b) => a - b);
  if (!dates.length) return "-";
  const first = fmtDate(dates[0]);
  const last = fmtDate(dates[dates.length - 1]);
  return first === last ? first : `${first} – ${last}`;
};

const isEmptyVal = (v) => v === "" || v === null || v === undefined || v === 0;
const passExceedsMax = (s) => Number(s.passingMarks) > 0 && Number(s.maxMarks) > 0 && Number(s.passingMarks) > Number(s.maxMarks);

/* ---------- shared styles ---------- */
const fieldSx = {
  "& .MuiOutlinedInput-root": {
    fontSize: 12, bgcolor: "#fff", borderRadius: R.md,
    "& fieldset": { borderColor: C.lineStrong },
    "&:hover fieldset": { borderColor: C.faint },
    "&.Mui-focused fieldset": { borderColor: C.primary, borderWidth: "1px" },
  },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiInputLabel-root.Mui-focused": { color: C.primary },
};

const compactInputSx = {
  "& .MuiOutlinedInput-root": {
    fontSize: 12, bgcolor: "#fff", borderRadius: R.sm,
    "& fieldset": { borderColor: C.line },
    "&:hover fieldset": { borderColor: C.faint },
    "&.Mui-focused fieldset": { borderColor: C.primary, borderWidth: "1px" },
  },
  "& .MuiOutlinedInput-input": { py: 0.85, px: 1 },
  "& .MuiSelect-select": { py: 0.85, px: 1, fontSize: 12 },
};

const btnBase = { textTransform: "none", fontSize: 12, fontWeight: 600, borderRadius: R.md, px: 2, py: 0.7, letterSpacing: 0.1 };
const primaryBtn = { ...btnBase, bgcolor: C.primary, color: "#fff", "&:hover": { bgcolor: C.primaryHover }, "&.Mui-disabled": { bgcolor: "#cbd5e1", color: "#fff" } };
const outlineBtn = { ...btnBase, color: C.primary, borderColor: C.lineStrong, bgcolor: "#fff", "&:hover": { borderColor: C.primary, bgcolor: C.primarySoft } };
const textBtn = { ...btnBase, color: C.muted, "&:hover": { bgcolor: C.surface } };

const dialogPaperSx = (isMobile) => ({ sx: { borderRadius: isMobile ? 0 : R.lg, boxShadow: "0 20px 40px -12px rgba(15,23,42,.25)" } });

/* ---------- small building blocks ---------- */
function DialogHeader({ icon, title, subtitle, onClose }) {
  return (
    <DialogTitle component="div" className="no-print" sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1.5, px: 2.5, borderBottom: `1px solid ${C.line}`, bgcolor: "#fff" }}>
      <Box sx={{ width: 34, height: 34, borderRadius: R.md, display: "grid", placeItems: "center", color: C.primary, bgcolor: C.primarySoft, border: `1px solid ${C.primaryLine}`, flexShrink: 0 }}>{icon}</Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="div" sx={{ fontSize: 14, fontWeight: 700, color: C.ink, lineHeight: 1.3 }} noWrap>{title}</Typography>
        {subtitle ? <Typography component="div" sx={{ fontSize: 11.5, color: C.muted }} noWrap>{subtitle}</Typography> : null}
      </Box>
      {onClose ? <IconButton size="small" onClick={onClose} aria-label="Close dialog" sx={{ borderRadius: R.sm, color: C.muted }}><Close fontSize="small" /></IconButton> : null}
    </DialogTitle>
  );
}
DialogHeader.propTypes = { icon: PropTypes.node, title: PropTypes.node, subtitle: PropTypes.node, onClose: PropTypes.func };

function SectionTitle({ children, hint }) {
  return (
    <Box sx={{ pb: 0.75, borderBottom: `1px solid ${C.line}` }}>
      <Stack direction="row" alignItems="baseline" spacing={1} flexWrap="wrap" useFlexGap>
        <Typography sx={{ fontSize: 12, fontWeight: 700, color: C.ink }}>{children}</Typography>
        {hint ? <Typography sx={{ fontSize: 11.5, color: C.muted }}>{hint}</Typography> : null}
      </Stack>
    </Box>
  );
}
SectionTitle.propTypes = { children: PropTypes.node, hint: PropTypes.node };

function StatusChip({ value }) {
  const st = STATUS_STYLE[value] || STATUS_STYLE.Inactive;
  return (
    <Chip size="small" label={value || "-"}
      sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: st.bg, color: st.fg, border: `1px solid ${st.bd}`, borderRadius: R.sm, "& .MuiChip-label": { px: 1 } }} />
  );
}
StatusChip.propTypes = { value: PropTypes.string };

function MiniStat({ label, value }) {
  return (
    <Box sx={{ px: 1.25, py: 0.5, borderRadius: R.sm, bgcolor: "#fff", border: `1px solid ${C.line}` }}>
      <Typography component="span" sx={{ fontSize: 11, color: C.muted, mr: 0.75 }}>{label}</Typography>
      <Typography component="span" sx={{ fontSize: 12, fontWeight: 700, color: C.ink }}>{value}</Typography>
    </Box>
  );
}
MiniStat.propTypes = { label: PropTypes.string, value: PropTypes.node };

/* Subject-wise schedule grid — grs /exam/examform "Subject-wise Schedule" table */
function SubjectScheduleGrid({ rows, onChange, subjects, showErrors }) {
  const update = (i, key, val) => onChange(rows.map((r, idx) => {
    if (idx !== i) return r;
    const next = { ...r, [key]: val };
    if (key === "startTime" || key === "duration") next.endTime = addMinutes(next.startTime, next.duration);
    return next;
  }));
  const duplicate = (i) => { const copy = { ...rows[i] }; const next = [...rows]; next.splice(i + 1, 0, copy); onChange(next); };

  const totalMax = rows.reduce((sum, r) => sum + (Number(r.maxMarks) || 0), 0);
  const totalPass = rows.reduce((sum, r) => sum + (Number(r.passingMarks) || 0), 0);
  const filledCount = rows.filter((r) => r.subjectName).length;

  const subjectOptionsFor = (current) => {
    const list = [...(subjects || [])];
    if (current && !list.some((s) => s.value === current)) list.unshift({ value: current, label: current });
    return list;
  };

  return (
    <Box sx={{ border: `1px solid ${C.line}`, borderRadius: R.md, overflow: "hidden", bgcolor: "#fff" }}>
      <Box sx={{ overflowX: "auto", maxHeight: 360 }}>
        <Table size="small" stickyHeader sx={{ minWidth: 1080 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ bgcolor: C.surface, width: 36, fontSize: 11, fontWeight: 700, color: C.muted, px: 1, borderBottom: `1px solid ${C.line}` }}>#</TableCell>
              {SUBJECT_COLS.map((c) => (
                <TableCell key={c.key} sx={{ bgcolor: C.surface, fontSize: 11, fontWeight: 700, color: C.text, whiteSpace: "nowrap", px: 0.75, borderBottom: `1px solid ${C.line}` }}>
                  {c.label}{c.required ? <Box component="span" sx={{ color: C.danger, ml: 0.25 }}>*</Box> : null}
                </TableCell>
              ))}
              <TableCell sx={{ bgcolor: C.surface, width: 76, borderBottom: `1px solid ${C.line}` }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow key={i} hover sx={{ "&:last-of-type td": { borderBottom: 0 } }}>
                <TableCell sx={{ px: 1, fontSize: 11.5, fontWeight: 600, color: C.faint }}>{i + 1}</TableCell>
                {SUBJECT_COLS.map((col) => {
                  const hasError = Boolean(showErrors && ((col.required && isEmptyVal(row[col.key])) || (col.key === "passingMarks" && passExceedsMax(row))));
                  const isSelect = col.kind === "subject";
                  const inputType = col.kind === "number" ? "number" : col.kind === "date" ? "date" : col.kind === "time" ? "time" : "text";
                  return (
                    <TableCell key={col.key} sx={{ p: 0.5, minWidth: col.min }}>
                      {isSelect ? (
                        <TextField select fullWidth size="small" error={hasError} value={row[col.key] ?? ""}
                          onChange={(e) => update(i, col.key, e.target.value)} sx={compactInputSx}
                          SelectProps={{ displayEmpty: true, renderValue: (v) => (v ? v : <Typography component="span" sx={{ fontSize: 12, color: C.faint }}>Select subject</Typography>) }}>
                          {subjectOptionsFor(row[col.key]).map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>{s.label}</MenuItem>)}
                        </TextField>
                      ) : (
                        <TextField fullWidth size="small" error={hasError} type={inputType} value={row[col.key] ?? ""}
                          InputLabelProps={{ shrink: true }} inputProps={col.kind === "number" ? { min: 0 } : undefined}
                          onChange={(e) => update(i, col.key, col.kind === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
                          sx={compactInputSx} />
                      )}
                    </TableCell>
                  );
                })}
                <TableCell sx={{ p: 0.5, whiteSpace: "nowrap" }}>
                  <Tooltip title="Duplicate row" arrow>
                    <IconButton size="small" onClick={() => duplicate(i)} aria-label={`Duplicate row ${i + 1}`} sx={{ color: C.muted, borderRadius: R.sm }}><ContentCopy sx={{ fontSize: 14 }} /></IconButton>
                  </Tooltip>
                  <Tooltip title="Remove row" arrow>
                    <IconButton size="small" onClick={() => onChange(rows.filter((_, idx) => idx !== i))} aria-label={`Remove row ${i + 1}`} sx={{ color: C.danger, borderRadius: R.sm }}><Delete sx={{ fontSize: 15 }} /></IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {!rows.length ? (
              <TableRow>
                <TableCell colSpan={SUBJECT_COLS.length + 2} align="center" sx={{ py: 4, borderBottom: 0 }}>
                  <EventNote sx={{ fontSize: 25, color: C.lineStrong }} />
                  <Typography sx={{ fontSize: 12, color: C.muted, mt: 0.5 }}>No subjects added yet. Use "Add Subject" to start building the schedule.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" sx={{ px: 1.5, py: 1, gap: 1, borderTop: `1px solid ${C.line}`, bgcolor: C.surface }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <MiniStat label="Subjects" value={filledCount} />
          <MiniStat label="Total Full Marks" value={totalMax} />
          <MiniStat label="Total Pass Marks" value={totalPass} />
        </Stack>
        <Button size="small" startIcon={<Add />} onClick={() => onChange([...rows, blankSubject()])} sx={{ ...outlineBtn, py: 0.4 }}>
          Add Subject
        </Button>
      </Stack>
    </Box>
  );
}
SubjectScheduleGrid.propTypes = { rows: PropTypes.array, onChange: PropTypes.func.isRequired, subjects: PropTypes.array, showErrors: PropTypes.bool };

// shared select for non-grid dialogs
function Sel({ label, value, onChange, options, required, xs = 6 }) {
  return (
    <Grid item xs={12} sm={xs}>
      <TextField select fullWidth size="small" label={label} required={required} value={value || ""} onChange={(e) => onChange(e.target.value)} sx={fieldSx}>
        <MenuItem value="" sx={{ fontSize: 12, color: C.muted }}>Select</MenuItem>
        {(options || []).map((o) => <MenuItem key={o.value ?? o.label} value={o.value ?? o.label} sx={{ fontSize: 12 }}>{o.label}</MenuItem>)}
      </TextField>
    </Grid>
  );
}
Sel.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, options: PropTypes.array, required: PropTypes.bool, xs: PropTypes.number };

function TimeField({ label, value, onChange, required }) {
  return (
    <TextField fullWidth size="small" label={label} type="time" required={required} InputLabelProps={{ shrink: true }} value={value || ""} onChange={(e) => onChange(e.target.value)} sx={fieldSx} />
  );
}
TimeField.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool };

function NumField({ label, value, onChange, required }) {
  return (
    <TextField fullWidth size="small" label={label} type="number" required={required} value={value ?? ""} inputProps={{ min: 0 }}
      onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} sx={fieldSx} />
  );
}
NumField.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool };

function DateField({ label, value, onChange, required }) {
  return (
    <TextField fullWidth size="small" label={label} type="date" required={required} InputLabelProps={{ shrink: true }} value={value || ""} onChange={(e) => onChange(e.target.value)} sx={fieldSx} />
  );
}
DateField.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool };

function MultiPick({ label, options, value, onChange, chipBg, chipFg }) {
  return (
    <Autocomplete multiple size="small" options={options} disableCloseOnSelect
      getOptionLabel={(o) => o.label}
      isOptionEqualToValue={(o, v) => o.value === v.value}
      value={options.filter((o) => (value || []).includes(o.value))}
      onChange={(_, vals) => onChange(vals.map((v) => v.value))}
      renderTags={(vals, getTagProps) => vals.map((o, i) => (
        <Chip {...getTagProps({ index: i })} key={o.value} size="small" label={o.label}
          sx={{ bgcolor: chipBg, color: chipFg, fontWeight: 600, fontSize: 11, borderRadius: R.xs, height: 22 }} />
      ))}
      renderInput={(params) => <TextField {...params} label={label} required size="small" sx={fieldSx} />} />
  );
}
MultiPick.propTypes = { label: PropTypes.string, options: PropTypes.array, value: PropTypes.array, onChange: PropTypes.func.isRequired, chipBg: PropTypes.string, chipFg: PropTypes.string };

const escHtml = (val) => String(val ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

const thSx = { fontSize: 11, fontWeight: 700, color: C.text, bgcolor: "#f1f5f9", border: `1px solid ${C.lineStrong}`, py: 0.9, px: 1, whiteSpace: "nowrap" };
const tdSx = { fontSize: 12, color: C.ink, border: `1px solid ${C.lineStrong}`, py: 0.8, px: 1 };

export default function Schedule() {
  const { records, loading, saving, error, success, optionList, save, remove, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const schoolData = useSelector((state) => state.school?.data);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: "Scheduled", subjects: [] });
  const [formError, setFormError] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoForm, setAutoForm] = useState({ examsGap: 1, skipHolidays: true, skipSundays: true, duration: 180, maxMarks: 100, passingMarks: 33, classNames: [] });
  const [autoError, setAutoError] = useState("");
  const [autoSaving, setAutoSaving] = useState(false);
  const [multiOpen, setMultiOpen] = useState(false);
  const [multiForm, setMultiForm] = useState(blankMultiForm);
  const [multiError, setMultiError] = useState("");
  const [multiSaving, setMultiSaving] = useState(false);
  const [printRecord, setPrintRecord] = useState(null);

  useEffect(() => {
    if (!schoolData) reduxDispatch(fetchSchoolData());
  }, [reduxDispatch, schoolData]);

  const schoolInfo = useMemo(() => {
    let storedUser = {};
    try {
      storedUser = JSON.parse(localStorage.getItem("user") || "{}") || {};
    } catch (parseError) {
      console.error("Unable to read saved school details:", parseError);
    }

    const data = schoolData || storedUser.school || storedUser;
    return {
      name: data.school_name || data.schoolName || data.name || storedUser.school_name || storedUser.schoolName || "",
      address: [
        data.address || data.schoolAddress || storedUser.address || storedUser.schoolAddress,
        data.city || storedUser.city,
        data.state || storedUser.state,
        data.pincode || storedUser.pincode,
      ].filter(Boolean).join(", "),
      email: data.email || data.schoolEmail || storedUser.email || storedUser.schoolEmail || "",
      phone: data.phone || data.officeNo || data.helpNo || data.schoolPhone || storedUser.phone || storedUser.schoolPhone || "",
    };
  }, [schoolData]);

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setAuto = (key) => (value) => setAutoForm((prev) => ({ ...prev, [key]: value }));
  const setMulti = (key) => (value) => setMultiForm((prev) => ({ ...prev, [key]: value }));

  const classOptions = useMemo(() => {
    const map = new Map();
    optionList("classes").forEach((c) => map.set(c.value, c.label));
    records.forEach((r) => { if (r.className) map.set(r.className, r.className); });
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [optionList, records]);

  const visible = useMemo(() => {
    const selected = classOptions.find((c) => c.value === classFilter);
    const classMatch = selected ? [selected.value, selected.label] : [classFilter];
    return records.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (classFilter && !classMatch.includes(r.className) && r.className !== classFilter && r.classId !== classFilter) return false;
      if (!search.trim()) return true;
      return ["examName", "examType", "className", "section", "session", "subjects", "status"].map((k) => cellText(r, k)).join(" ").toLowerCase().includes(search.trim().toLowerCase());
    });
  }, [records, search, statusFilter, classFilter, classOptions]);

  const openCreate = () => { setEditing(null); setForm({ status: "Scheduled", session: optionList("sessions")[0]?.value || "", subjects: [blankSubject()] }); setFormError(""); setShowErrors(false); setOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    setForm({
      examName: record.examName, examType: record.examType, classId: record.classId, className: record.className,
      section: record.section, session: record.session, seating: record.seating, tag: record.tag,
      additionalInfo: record.additionalInfo, status: record.status || "Scheduled",
      subjects: (record.subjects || []).length ? record.subjects : [blankSubject()],
    });
    setFormError(""); setShowErrors(false); setOpen(true);
  };

  const submit = () => {
    setFormError("");
    if (!form.examName || !(form.classId || form.className) || !form.session || !form.examType) { setFormError("Exam Name, Class, Session and Exam Type are required"); return; }
    const filled = (form.subjects || []).filter((s) => s.subjectName);
    if (!filled.length) { setShowErrors(true); setFormError("Add at least one subject in the schedule"); return; }
    const missing = filled.find((s) => !s.date || !s.startTime || !s.endTime || !s.maxMarks || !s.duration);
    if (missing) { setShowErrors(true); setFormError(`Please fill all required fields for ${missing.subjectName || "subject"} (Date, Start/End Time, Full Marks, Duration)`); return; }
    const badPass = filled.find(passExceedsMax);
    if (badPass) { setShowErrors(true); setFormError(`Pass Marks cannot be greater than Full Marks for ${badPass.subjectName}`); return; }
    const className = optionList("classes").find((c) => c.value === form.classId)?.label || form.className || "";
    save({ ...form, className, subjects: filled }, editing?._id);
    setOpen(false); setForm({ status: "Scheduled", subjects: [] }); setEditing(null); setShowErrors(false);
  };

  // Auto exam schedule — grs /exam/autoexamform
  const autoSystem = optionList("examSystems").find((s) => s.value === autoForm.examSystemId);
  const autoClassOptions = useMemo(() => {
    const names = [...new Set((autoSystem?.classes || []).map((c) => c.className).filter(Boolean))];
    return names.length ? names.map((n) => ({ value: n, label: n })) : classOptions;
  }, [autoSystem, classOptions]);
  const runAutoSchedule = async () => {
    setAutoError("");
    const system = autoSystem;
    const selectedClasses = (autoForm.classNames || []).length
      ? autoForm.classNames
      : autoClassOptions.map((c) => c.value);
    if (!autoForm.examSystemId) { setAutoError("Select Exam System"); return; }
    if (!selectedClasses.length) { setAutoError("Select at least one Class"); return; }
    if (!autoForm.startDate) { setAutoError("Start Date is required"); return; }
    if (!autoForm.examType) { setAutoError("Select Exam Type"); return; }
    if (!autoForm.session) { setAutoError("Select Session"); return; }
    if (!autoForm.startTime || !autoForm.endTime) { setAutoError("Start Time and End Time are required"); return; }
    if (!autoForm.duration || !autoForm.maxMarks || !autoForm.passingMarks) { setAutoError("Duration, Max Marks and Passing Marks are required"); return; }
    if (passExceedsMax({ maxMarks: autoForm.maxMarks, passingMarks: autoForm.passingMarks })) { setAutoError("Passing Marks cannot be greater than Max Marks"); return; }
    if (!autoForm.seating) { setAutoError("Select Seating"); return; }
    if (autoForm.examsGap === "" || autoForm.examsGap === null || autoForm.examsGap === undefined) { setAutoError("Gap Between Exams is required"); return; }
    setAutoSaving(true);
    try {
      const examTypeLabel = optionList("examTypes").find((t) => t.value === autoForm.examType)?.label || autoForm.examType || "";
      const payload = {
        ...autoForm,
        classNames: selectedClasses,
        className: selectedClasses[0],
        section: autoForm.section || "",
        session: autoForm.session || system?.session || "",
        examName: autoForm.examName || examTypeLabel || "Exam",
        time: { startTime: autoForm.startTime, endTime: autoForm.endTime, duration: autoForm.duration },
        maxMarks: autoForm.maxMarks, passingMarks: autoForm.passingMarks,
      };
      await reduxDispatch(autoScheduleExam(payload)).unwrap();
      reduxDispatch(fetchExam(RESOURCE));
      setAutoOpen(false);
    } catch (e) {
      setAutoError(typeof e === "string" ? e : e?.message || "Unable to auto schedule");
    } finally { setAutoSaving(false); }
  };

  // Multiple exam schedule — exam system ki classes/sections se schedules banata hai
  const multiSystem = optionList("examSystems").find((s) => s.value === multiForm.examSystemId);
  const multiClassOptions = useMemo(() => {
    const names = [...new Set((multiSystem?.classes || []).map((c) => c.className).filter(Boolean))];
    return names.map((n) => ({ value: n, label: n }));
  }, [multiSystem]);
  const multiSectionOptions = useMemo(() => {
    const secs = [...new Set((multiSystem?.classes || []).map((c) => c.section).filter(Boolean))];
    return secs.map((s) => ({ value: s, label: s }));
  }, [multiSystem]);
  const multiSubjectOptions = useMemo(() => {
    const names = [...new Set((multiSystem?.subjects || []).map((s) => s.subjectName).filter(Boolean))];
    return names.map((n) => ({ value: n, label: n }));
  }, [multiSystem]);
  const multiComboCount = (multiForm.classNames || []).length * Math.max(1, (multiForm.sections || []).length);

  const runMultipleSchedule = async () => {
    setMultiError("");
    const system = multiSystem;
    if (!system) { setMultiError("Select Exam System"); return; }
    if (!(multiForm.classNames || []).length) { setMultiError("Select at least one Class"); return; }
    if (!(multiForm.sections || []).length) { setMultiError("Select at least one Section"); return; }
    if (!multiForm.session) { setMultiError("Select Session"); return; }
    if (!multiForm.examType) { setMultiError("Select Exam Type"); return; }
    if (!multiForm.subjectName) { setMultiError("Select Subject"); return; }
    if (!multiForm.date) { setMultiError("Exam Date is required"); return; }
    if (!multiForm.startTime || !multiForm.endTime || !multiForm.maxMarks || !multiForm.duration || !multiForm.passingMarks) { setMultiError("Start/End Time, Full Marks, Pass Marks and Duration are required"); return; }
    if (passExceedsMax({ maxMarks: multiForm.maxMarks, passingMarks: multiForm.passingMarks })) { setMultiError("Pass Marks cannot be greater than Full Marks"); return; }
    setMultiSaving(true);
    try {
      const sections = (multiForm.sections || []).length ? multiForm.sections : [""];
      const combos = [];
      (multiForm.classNames || []).forEach((className) => sections.forEach((section) => combos.push({ className, section })));
      for (const { className, section } of combos) {
        await reduxDispatch(createExam({
          resource: RESOURCE,
          data: {
            examSystemId: multiForm.examSystemId,
            examName: `${multiForm.examType} - ${multiForm.subjectName} - ${className}${section ? `-${section}` : ""}`,
            examType: multiForm.examType,
            className,
            section,
            session: multiForm.session || system.session || "",
            startDate: multiForm.date, endDate: multiForm.date,
            seating: multiForm.seating || "",
            additionalInfo: multiForm.additionalInfo || "",
            status: "Scheduled",
            subjects: [{
              subjectName: multiForm.subjectName,
              date: multiForm.date,
              startTime: multiForm.startTime || "",
              endTime: multiForm.endTime || "",
              duration: multiForm.duration || 0,
              maxMarks: multiForm.maxMarks || 0,
              passingMarks: multiForm.passingMarks || 0,
              seating: multiForm.seating || "",
              additionalInfo: multiForm.additionalInfo || "",
            }],
          },
        })).unwrap();
      }
      reduxDispatch(fetchExam(RESOURCE));
      setMultiOpen(false);
      setMultiForm(blankMultiForm());
    } catch (e) {
      setMultiError(typeof e === "string" ? e : e?.message || "Unable to create schedules");
    } finally { setMultiSaving(false); }
  };

  const columns = [
    {
      key: "examName", label: "Exam",
      render: () => (r) => (
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: C.ink, lineHeight: 1.35 }}>{r.examName || "-"}</Typography>
          <Typography sx={{ fontSize: 11, color: C.muted }}>{dateRange(r)}</Typography>
        </Box>
      ),
    },
    {
      key: "examType", label: "Type",
      render: () => (r) => (r.examType ? <Chip size="small" label={r.examType} variant="outlined" sx={{ height: 22, fontSize: 11, fontWeight: 600, borderColor: C.primaryLine, color: C.primary, borderRadius: R.sm }} /> : "-"),
    },
    { key: "className", label: "Class" },
    { key: "section", label: "Section" },
    { key: "session", label: "Session" },
    {
      key: "subjects", label: "Subjects",
      render: () => (r) => {
        const names = (r.subjects || []).map((s) => s.subjectName).filter(Boolean);
        if (!names.length) return "-";
        const shown = names.slice(0, 3);
        const rest = names.length - shown.length;
        return (
          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ maxWidth: 280 }}>
            {shown.map((n, i) => <Chip key={`${n}-${i}`} size="small" label={n} sx={{ height: 20, fontSize: 10.5, fontWeight: 500, bgcolor: "#f1f5f9", color: C.text, borderRadius: R.xs }} />)}
            {rest > 0 ? (
              <Tooltip title={names.slice(3).join(", ")} arrow>
                <Chip size="small" label={`+${rest}`} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: C.primarySoft, color: C.primary, border: `1px solid ${C.primaryLine}`, borderRadius: R.xs }} />
              </Tooltip>
            ) : null}
          </Stack>
        );
      },
    },
    { key: "status", label: "Status", render: () => (r) => <StatusChip value={r.status} /> },
    {
      key: "print", label: "Schedule",
      render: () => (r) => (
        <Tooltip title="View / Print Schedule" arrow>
          <IconButton size="small" onClick={() => setPrintRecord(r)} aria-label="View or print schedule"
            sx={{ color: C.primary, bgcolor: C.primarySoft, border: `1px solid ${C.primaryLine}`, borderRadius: R.sm, "&:hover": { bgcolor: C.primary, color: "#fff" } }}>
            <Print sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  const printSubjects = printRecord?.subjects || [];
  const printTotalMax = printSubjects.reduce((a, s) => a + (Number(s.maxMarks) || 0), 0);

  // Isolated hidden iframe print: immune to global app print.css (body * { visibility: hidden !important }) and MUI Dialog portals
  const handlePrintSchedule = () => {
    if (!printRecord) return;
    const contactLine = [
      schoolInfo.email ? `Email: ${schoolInfo.email}` : "",
      schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : "",
    ].filter(Boolean).join(" &nbsp;|&nbsp; ");
    const classSection = `${printRecord.className || "-"}${printRecord.section ? ` - ${printRecord.section}` : ""}`;
    const rowsHtml = printSubjects.length
      ? `${printSubjects.map((s, i) => `
          <tr>
            <td class="c">${i + 1}</td>
            <td class="l b">${escHtml(s.subjectName || "-")}</td>
            <td class="c nw">${escHtml(fmtDate(s.date))}</td>
            <td class="c nw">${escHtml(fmtTime(s.startTime))} – ${escHtml(fmtTime(s.endTime))}</td>
            <td class="c nw">${s.duration ? `${escHtml(s.duration)} min` : "-"}</td>
            <td class="c">${escHtml(s.maxMarks ?? "-")}</td>
            <td class="c">${escHtml(s.passingMarks ?? s.passMarks ?? "-")}</td>
            <td class="c">${escHtml(s.seating || printRecord.seating || "-")}</td>
          </tr>`).join("")}
          <tr class="total-row">
            <td colspan="5" class="r b">Total</td>
            <td class="c b">${escHtml(printTotalMax)}</td>
            <td colspan="2"></td>
          </tr>`
      : `<tr><td colspan="8" class="c muted" style="padding:20px">No subjects in this schedule</td></tr>`;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(printRecord.examName || "Exam Schedule")}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; color: #0f172a; background: #fff; padding: 6px; }
    .letterhead { text-align: center; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 2px solid #0f172a; }
    .school-name { font-size: 19px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #0f172a; }
    .school-sub { font-size: 11px; color: #334155; margin-top: 3px; }
    .title-block { text-align: center; margin-bottom: 14px; }
    .exam-title { font-size: 15px; font-weight: 700; color: #0f172a; }
    .exam-sub { font-size: 11.5px; color: #64748b; margin-top: 2px; }
    .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid #cbd5e1; border-radius: 3px; margin-bottom: 14px; overflow: hidden; }
    .meta-cell { padding: 8px 10px; border-left: 1px solid #e2e8f0; }
    .meta-cell:first-child { border-left: none; }
    .meta-label { font-size: 10px; color: #64748b; }
    .meta-val { font-size: 11.5px; font-weight: 700; color: #0f172a; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #f1f5f9; color: #334155; font-weight: 700; padding: 7px 6px; border: 1px solid #cbd5e1; text-align: center; white-space: nowrap; }
    td { padding: 6px; border: 1px solid #cbd5e1; color: #0f172a; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    .total-row td { background: #f1f5f9 !important; font-weight: 700; }
    .c { text-align: center; }
    .l { text-align: left; }
    .r { text-align: right; }
    .b { font-weight: 700; }
    .nw { white-space: nowrap; }
    .muted { color: #64748b; }
    .note { font-size: 11px; color: #334155; margin-top: 12px; }
    .sigs { display: flex; justify-content: space-between; margin-top: 56px; padding: 0 12px; }
    .sig { text-align: center; min-width: 130px; border-top: 1px solid #64748b; padding-top: 5px; font-size: 11px; color: #475569; font-weight: 600; }
  </style>
</head>
<body>
  <div class="letterhead">
    ${schoolInfo.name ? `<div class="school-name">${escHtml(schoolInfo.name)}</div>` : ""}
    ${schoolInfo.address ? `<div class="school-sub">${escHtml(schoolInfo.address)}</div>` : ""}
    ${contactLine ? `<div class="school-sub">${contactLine}</div>` : ""}
  </div>
  <div class="title-block">
    <div class="exam-title">${escHtml(printRecord.examName || "Exam Schedule")}</div>
    <div class="exam-sub">Exam Time Table</div>
  </div>
  <div class="meta-grid">
    <div class="meta-cell"><div class="meta-label">Class</div><div class="meta-val">${escHtml(classSection)}</div></div>
    <div class="meta-cell"><div class="meta-label">Session</div><div class="meta-val">${escHtml(printRecord.session || "-")}</div></div>
    <div class="meta-cell"><div class="meta-label">Exam Type</div><div class="meta-val">${escHtml(printRecord.examType || "-")}</div></div>
    <div class="meta-cell"><div class="meta-label">Dates</div><div class="meta-val">${escHtml(dateRange(printRecord))}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th class="l">Subject</th><th>Date</th><th>Time</th><th>Duration</th><th>Max Marks</th><th>Pass Marks</th><th>Seating</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  ${printRecord.additionalInfo ? `<div class="note"><b>Note:</b> ${escHtml(printRecord.additionalInfo)}</div>` : ""}
  <div class="sigs">
    <div class="sig">Class Teacher</div>
    <div class="sig">Exam Incharge</div>
    <div class="sig">Principal</div>
  </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-10000px";
    iframe.style.top = "0";
    iframe.style.width = "800px";
    iframe.style.height = "1100px";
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
    setTimeout(() => {
      win.focus();
      win.print();
      setTimeout(cleanup, 60000);
    }, 150);
  };

  const renderPrintableSchedule = () => {
    if (!printRecord) return null;
    return (
      <Box sx={{ fontFamily: "'Segoe UI', Arial, Helvetica, sans-serif", bgcolor: "#fff", color: C.ink }}>
        {/* letterhead */}
        <Box sx={{ textAlign: "center", pb: 1.5, mb: 1.5, borderBottom: `2px solid ${C.ink}` }}>
          {schoolInfo.name ? <Typography sx={{ fontSize: 18, fontWeight: 800, color: C.ink, textTransform: "uppercase", letterSpacing: 0.4 }}>{schoolInfo.name}</Typography> : null}
          {schoolInfo.address ? <Typography sx={{ fontSize: 11.5, color: C.text, mt: 0.25 }}>{schoolInfo.address}</Typography> : null}
          {(schoolInfo.email || schoolInfo.phone) ? (
            <Typography sx={{ fontSize: 11.5, color: C.text, mt: 0.25 }}>
              {[schoolInfo.email ? `Email: ${schoolInfo.email}` : "", schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : ""].filter(Boolean).join("   |   ")}
            </Typography>
          ) : null}
        </Box>

        <Box sx={{ textAlign: "center", mb: 1.75 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: C.ink }}>{printRecord.examName}</Typography>
          <Typography sx={{ fontSize: 12, color: C.muted, mt: 0.25 }}>Exam Time Table</Typography>
        </Box>

        {/* meta block */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" }, border: `1px solid ${C.lineStrong}`, borderRadius: R.sm, mb: 1.75, overflow: "hidden" }}>
          {[
            ["Class", `${printRecord.className || "-"}${printRecord.section ? ` - ${printRecord.section}` : ""}`],
            ["Session", printRecord.session || "-"],
            ["Exam Type", printRecord.examType || "-"],
            ["Dates", dateRange(printRecord)],
          ].map(([k, v], idx) => (
            <Box key={k} sx={{ px: 1.5, py: 1, borderLeft: idx === 0 ? "none" : { xs: idx % 2 === 0 ? "none" : `1px solid ${C.line}`, sm: `1px solid ${C.line}` }, borderTop: { xs: idx > 1 ? `1px solid ${C.line}` : "none", sm: "none" } }}>
              <Typography sx={{ fontSize: 10.5, color: C.muted }}>{k}</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: C.ink }}>{v}</Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ borderCollapse: "collapse", width: "100%", minWidth: 700 }}>
            <TableHead>
              <TableRow>
                {["#", "Subject", "Date", "Time", "Duration", "Max Marks", "Pass Marks", "Seating"].map((h) => <TableCell key={h} sx={thSx}>{h}</TableCell>)}
              </TableRow>
            </TableHead>
            <TableBody>
              {printSubjects.map((s, i) => (
                <TableRow key={i}>
                  <TableCell sx={tdSx}>{i + 1}</TableCell>
                  <TableCell sx={{ ...tdSx, fontWeight: 600 }}>{s.subjectName || "-"}</TableCell>
                  <TableCell sx={{ ...tdSx, whiteSpace: "nowrap" }}>{fmtDate(s.date)}</TableCell>
                  <TableCell sx={{ ...tdSx, whiteSpace: "nowrap" }}>{fmtTime(s.startTime)} – {fmtTime(s.endTime)}</TableCell>
                  <TableCell sx={{ ...tdSx, whiteSpace: "nowrap" }}>{s.duration ? `${s.duration} min` : "-"}</TableCell>
                  <TableCell sx={tdSx}>{s.maxMarks ?? "-"}</TableCell>
                  <TableCell sx={tdSx}>{s.passingMarks ?? s.passMarks ?? "-"}</TableCell>
                  <TableCell sx={tdSx}>{s.seating || printRecord.seating || "-"}</TableCell>
                </TableRow>
              ))}
              {!printSubjects.length ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ ...tdSx, color: C.faint, py: 3 }}>No subjects in this schedule</TableCell></TableRow>
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="right" sx={{ ...tdSx, fontWeight: 700, bgcolor: "#f1f5f9" }}>Total</TableCell>
                  <TableCell sx={{ ...tdSx, fontWeight: 700, bgcolor: "#f1f5f9" }}>{printTotalMax}</TableCell>
                  <TableCell colSpan={2} sx={{ ...tdSx, bgcolor: "#f1f5f9" }} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>

        {printRecord.additionalInfo ? (
          <Typography sx={{ fontSize: 11.5, color: C.text, mt: 1.5 }}><b>Note:</b> {printRecord.additionalInfo}</Typography>
        ) : null}

        <Stack direction="row" justifyContent="space-between" sx={{ mt: 7, px: 1 }}>
          {["Class Teacher", "Exam Incharge", "Principal"].map((n) => (
            <Box key={n} sx={{ textAlign: "center", minWidth: 120 }}>
              <Box sx={{ borderTop: `1px solid ${C.faint}`, pt: 0.5 }}>
                <Typography sx={{ fontSize: 11.5, color: C.muted }}>{n}</Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    );
  };

  return (
    <>
      <ExamPageShell
        title="Exam Schedule"
        description="Schedule exams with subject-wise dates, timing, seating and passing marks."
        onRefresh={refresh}
        onAdd={openCreate}
      >
        {/* actions + class filter */}
        <Paper elevation={0} sx={{ mb: 1.5, p: 1.25, border: `1px solid ${C.line}`, borderRadius: R.md, bgcolor: "#fff" }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={1.25} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button size="small" variant="contained" disableElevation startIcon={<Add />} onClick={openCreate} sx={primaryBtn}>
                Add Exam Schedule
              </Button>
              <Button size="small" variant="outlined" startIcon={<Ballot />} onClick={() => { setMultiError(""); setMultiOpen(true); }} sx={outlineBtn}>
                Multiple Exam Schedule
              </Button>
              <Button size="small" variant="outlined" startIcon={<AutoAwesome />} onClick={() => { setAutoError(""); setAutoOpen(true); }} sx={outlineBtn}>
                Auto Exam Schedule
              </Button>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <FilterAltOutlined sx={{ fontSize: 17, color: C.muted }} />
              <TextField select size="small" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}
                SelectProps={{ displayEmpty: true }} inputProps={{ "aria-label": "Filter by class" }}
                sx={{ minWidth: { xs: 0, md: 200 }, flex: { xs: 1, md: "none" }, "& .MuiInputBase-root": { fontSize: 12, height: 36, borderRadius: R.md }, "& fieldset": { borderColor: C.lineStrong } }}>
                <MenuItem value="" sx={{ fontSize: 12 }}>All Classes</MenuItem>
                {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: 12 }}>{c.label}</MenuItem>)}
              </TextField>
              {classFilter ? <Button size="small" onClick={() => setClassFilter("")} sx={{ ...textBtn, px: 1 }}>Clear</Button> : null}
            </Stack>
          </Stack>
        </Paper>

        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />
        <ExamTable
          columns={columns}
          records={visible}
          loading={loading}
          onEdit={openEdit}
          onDelete={setConfirmDelete}
        />
      </ExamPageShell>

      {/* printable schedule dialog */}
      <Dialog open={Boolean(printRecord)} onClose={() => setPrintRecord(null)} maxWidth="md" fullWidth fullScreen={isMobile} PaperProps={dialogPaperSx(isMobile)}>
        <DialogHeader icon={<EventNote fontSize="small" />} title="Exam Schedule" subtitle={printRecord?.examName} onClose={() => setPrintRecord(null)} />
        <DialogContent sx={{ p: 2.5 }}>
          {renderPrintableSchedule()}
        </DialogContent>
        <DialogActions className="no-print" sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${C.line}`, bgcolor: C.surface }}>
          <Button size="small" onClick={() => setPrintRecord(null)} sx={textBtn}>Close</Button>
          <Button size="small" variant="contained" disableElevation startIcon={<Print />} onClick={handlePrintSchedule} sx={primaryBtn}>Print</Button>
        </DialogActions>
      </Dialog>

      {/* add/edit dialog — grs /exam/examform */}
      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Exam Schedule" : "Add Exam Schedule"} onSubmit={submit} saving={saving} error={formError} submitLabel="Save Schedule">
        <Grid container spacing={1.75} sx={{ width: "100%" }}>
          <Grid item xs={12}><SectionTitle hint="Select the class, session and exam type">Exam Details</SectionTitle></Grid>
          <Sel label="Session *" required value={form.session} onChange={set("session")} options={optionList("sessions")} />
          <Sel label="Select For Class *" required value={form.classId || form.className} onChange={(v) => setForm((p) => ({ ...p, classId: v, className: optionList("classes").find((c) => c.value === v)?.label || v }))} options={classOptions} />
          <Sel label="Select For Section" value={form.section} onChange={set("section")} options={optionList("sections")} />
          <Sel label="Select Exam Type *" required value={form.examType} onChange={set("examType")} options={optionList("examTypes")} />
          <Grid item xs={12}>
            <FText label="Exam Name" required value={form.examName ?? ""} onChange={set("examName")} />
          </Grid>

          <Grid item xs={12}>
            <SectionTitle hint="End time is filled automatically from start time and duration">Subject-wise Schedule</SectionTitle>
            <Box sx={{ mt: 1 }}>
              <SubjectScheduleGrid rows={form.subjects || []} onChange={set("subjects")} subjects={optionList("subjects")} showErrors={showErrors} />
            </Box>
          </Grid>

          <Grid item xs={12}><SectionTitle>Other Details</SectionTitle></Grid>
          <Sel label="Seating" xs={6} value={form.seating} onChange={set("seating")} options={SEATING_OPTIONS.map((s) => ({ value: s, label: s }))} />
          <Grid item xs={12} sm={6}>
            <FSelect label="Status" value={form.status} onChange={set("status")} options={STATUSES} />
          </Grid>
          <Grid item xs={12}>
            <FText label="Additional Info" multiline rows={2} value={form.additionalInfo ?? ""} onChange={set("additionalInfo")} />
          </Grid>
        </Grid>
      </ExamFormDialog>

      {/* multiple exam schedule — grs /exam/multipleexamform */}
      <Dialog open={multiOpen} onClose={() => setMultiOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile} PaperProps={dialogPaperSx(isMobile)}>
        <DialogHeader icon={<Ballot fontSize="small" />} title="Multiple Exam Schedule" subtitle="Create one subject's schedule for several classes and sections at once" onClose={() => setMultiOpen(false)} />
        <DialogContent sx={{ p: 2.5 }}>
          {multiError ? <Alert severity="error" sx={{ mb: 1.5, fontSize: 12, borderRadius: R.md }}>{multiError}</Alert> : null}
          <Grid container spacing={1.75} sx={{ mt: 0 }}>
            <Grid item xs={12}><SectionTitle>Exam System & Subject</SectionTitle></Grid>
            <Sel label="Select Exam System *" required xs={12} value={multiForm.examSystemId} onChange={(v) => setMultiForm((p) => ({ ...p, examSystemId: v, classNames: [], sections: [], subjectName: "" }))} options={optionList("examSystems")} />

            {multiSystem ? (
              <>
                <Grid item xs={12}>
                  <MultiPick label="Select For Class * (from Exam System)" options={multiClassOptions} value={multiForm.classNames} onChange={setMulti("classNames")} chipBg={C.primarySoft} chipFg={C.primary} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <MultiPick label="Select Section * (multiple)" options={multiSectionOptions} value={multiForm.sections} onChange={setMulti("sections")} chipBg="#eef2ff" chipFg="#3730a3" />
                </Grid>
                <Sel label="Session *" required xs={6} value={multiForm.session} onChange={setMulti("session")} options={optionList("sessions")} />
                <Sel label="Select Exam Type *" required xs={6} value={multiForm.examType} onChange={setMulti("examType")} options={optionList("examTypes")} />
                <Sel label="Select Subject *" required xs={6} value={multiForm.subjectName} onChange={setMulti("subjectName")} options={multiSubjectOptions} />
              </>
            ) : null}

            {multiSystem && multiComboCount ? (
              <Grid item xs={12}>
                <Alert icon={<InfoOutlined fontSize="small" />} severity="info" sx={{ fontSize: 12, borderRadius: R.md, bgcolor: C.primarySoft, color: C.primaryHover, border: `1px solid ${C.primaryLine}`, "& .MuiAlert-icon": { color: C.primary } }}>
                  {multiComboCount} schedule{multiComboCount > 1 ? "s" : ""} will be created: {multiForm.subjectName || "subject"} × {multiForm.classNames.length} class{multiForm.classNames.length > 1 ? "es" : ""}{(multiForm.sections || []).length ? ` × ${multiForm.sections.length} section${multiForm.sections.length > 1 ? "s" : ""}` : ""}.
                </Alert>
              </Grid>
            ) : null}

            <Grid item xs={12}><SectionTitle>Date, Time & Marks</SectionTitle></Grid>
            <Grid item xs={12} sm={4}><DateField label="Exam Date *" required value={multiForm.date} onChange={setMulti("date")} /></Grid>
            <Grid item xs={6} sm={4}><TimeField label="Start Time *" required value={multiForm.startTime} onChange={setMulti("startTime")} /></Grid>
            <Grid item xs={6} sm={4}><TimeField label="End Time *" required value={multiForm.endTime} onChange={setMulti("endTime")} /></Grid>
            <Grid item xs={6} sm={3}><NumField label="Duration (min) *" required value={multiForm.duration} onChange={setMulti("duration")} /></Grid>
            <Grid item xs={6} sm={3}><NumField label="Full Marks *" required value={multiForm.maxMarks} onChange={setMulti("maxMarks")} /></Grid>
            <Grid item xs={6} sm={3}><NumField label="Pass Marks *" required value={multiForm.passingMarks} onChange={setMulti("passingMarks")} /></Grid>
            <Grid item xs={6} sm={3}>
              <TextField select fullWidth size="small" label="Seating *" required value={multiForm.seating || ""} onChange={(e) => setMulti("seating")(e.target.value)} sx={fieldSx}>
                {SEATING_OPTIONS.map((s) => <MenuItem key={s} value={s} sx={{ fontSize: 12 }}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Additional Info (optional)" multiline minRows={2} value={multiForm.additionalInfo || ""} onChange={(e) => setMulti("additionalInfo")(e.target.value)} sx={fieldSx} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${C.line}`, bgcolor: C.surface }}>
          <Button size="small" onClick={() => setMultiOpen(false)} disabled={multiSaving} sx={textBtn}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation disabled={multiSaving} onClick={runMultipleSchedule} sx={primaryBtn}>
            {multiSaving ? "Creating…" : multiComboCount > 1 ? `Create ${multiComboCount} Schedules` : "Create Schedule"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* auto exam schedule — grs /exam/autoexamform */}
      <Dialog open={autoOpen} onClose={() => setAutoOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} PaperProps={dialogPaperSx(isMobile)}>
        <DialogHeader icon={<AutoAwesome fontSize="small" />} title="Auto Exam Schedule" subtitle="Arrange subjects date-wise automatically from a start date" onClose={() => setAutoOpen(false)} />
        <DialogContent sx={{ p: 2.5 }}>
          {autoError ? <Alert severity="error" sx={{ mb: 1.5, fontSize: 12, borderRadius: R.md }}>{autoError}</Alert> : null}
          <Grid container spacing={1.75} sx={{ mt: 0 }}>
            <Grid item xs={12}><SectionTitle>Basic Details</SectionTitle></Grid>
            <Sel label="Exam System *" required xs={12} value={autoForm.examSystemId} onChange={(v) => {
              const sys = optionList("examSystems").find((s) => s.value === v);
              setAutoForm((prev) => ({
                ...prev,
                examSystemId: v,
                classNames: [...new Set((sys?.classes || []).map((c) => c.className).filter(Boolean))],
                session: sys?.session || prev.session || "",
              }));
            }} options={optionList("examSystems")} />
            <Grid item xs={12} sm={6}><DateField label="Start Date *" required value={autoForm.startDate} onChange={setAuto("startDate")} /></Grid>
            <Sel label="Exam Type *" required value={autoForm.examType} onChange={setAuto("examType")} options={optionList("examTypes")} />
            <Grid item xs={12} sm={6}>
              <MultiPick label="Classes (auto from Exam System)" options={autoClassOptions} value={autoForm.classNames || []} onChange={setAuto("classNames")} chipBg="#ccfbf1" chipFg="#0f766e" />
            </Grid>
            <Sel label="Section (optional)" value={autoForm.section} onChange={setAuto("section")} options={optionList("sections")} />
            <Sel label="Session *" required value={autoForm.session} onChange={setAuto("session")} options={optionList("sessions")} xs={12} />

            <Grid item xs={12}><SectionTitle>Timing & Marks</SectionTitle></Grid>
            <Grid item xs={12} sm={6}><TimeField label="Start Time *" required value={autoForm.startTime} onChange={setAuto("startTime")} /></Grid>
            <Grid item xs={12} sm={6}><TimeField label="End Time *" required value={autoForm.endTime} onChange={setAuto("endTime")} /></Grid>
            <Grid item xs={6} sm={4}><NumField label="Duration (min) *" required value={autoForm.duration} onChange={setAuto("duration")} /></Grid>
            <Grid item xs={6} sm={4}><NumField label="Max. Marks *" required value={autoForm.maxMarks} onChange={setAuto("maxMarks")} /></Grid>
            <Grid item xs={6} sm={4}><NumField label="Passing Marks *" required value={autoForm.passingMarks} onChange={setAuto("passingMarks")} /></Grid>
            <Grid item xs={6} sm={4}>
              <TextField select fullWidth size="small" label="Seating *" required value={autoForm.seating || ""} onChange={(e) => setAuto("seating")(e.target.value)} sx={fieldSx}>
                {SEATING_OPTIONS.map((s) => <MenuItem key={s} value={s} sx={{ fontSize: 12 }}>{s}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid item xs={12}><SectionTitle>Scheduling Rules</SectionTitle></Grid>
            <Grid item xs={12} sm={5}><NumField label="Gap Between Exams (days) *" required value={autoForm.examsGap} onChange={setAuto("examsGap")} /></Grid>
            <Grid item xs={12} sm={7}>
              <Stack direction="row" spacing={1} sx={{ px: 1, border: `1px solid ${C.lineStrong}`, borderRadius: R.md, bgcolor: C.surface, minHeight: 40, alignItems: "center", flexWrap: "wrap" }}>
                <FormControlLabel sx={{ mr: 1 }} control={<Checkbox size="small" sx={{ color: C.faint, "&.Mui-checked": { color: C.primary } }} checked={Boolean(autoForm.skipSundays)} onChange={(e) => setAuto("skipSundays")(e.target.checked)} />} label={<Typography sx={{ fontSize: 12 }}>Skip Sundays</Typography>} />
                <FormControlLabel sx={{ mr: 0 }} control={<Checkbox size="small" sx={{ color: C.faint, "&.Mui-checked": { color: C.primary } }} checked={Boolean(autoForm.skipHolidays)} onChange={(e) => setAuto("skipHolidays")(e.target.checked)} />} label={<Typography sx={{ fontSize: 12 }}>Skip Holidays</Typography>} />
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${C.line}`, bgcolor: C.surface }}>
          <Button size="small" onClick={() => setAutoOpen(false)} disabled={autoSaving} sx={textBtn}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation disabled={autoSaving} onClick={runAutoSchedule} sx={primaryBtn}>
            {autoSaving ? "Generating…" : "Generate Schedule"}
          </Button>
        </DialogActions>
      </Dialog>

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}