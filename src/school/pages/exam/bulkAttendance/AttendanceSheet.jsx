import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, Grid, InputAdornment, LinearProgress, ListItemIcon, ListItemText, Menu, MenuItem,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  AutoFixHigh, Calculate, CheckCircle, CleaningServices, CloudUpload, DoneAll, Download, EventAvailable,
  FactCheck, FileDownload, Groups, History, Lock, LockOpen, MoreVert, Print, RestartAlt, Save, Search,
  TrendingUp, WarningAmber, ErrorOutline, EditNote, Tune,
} from "@mui/icons-material";
import api from "./api";
import {
  C, R, FONT, TONE, btnSx, cardSx, escapeHtml, evaluateRow, fieldSx, fmtDate, fmtDateTime,
  headCellSx, isBlank, round1, termsForSession, toneFor,
} from "./shared";
import { getCurrentAcademicSession } from "../examShared";

const THRESHOLD_KEY = "exam.bulkAttendance.threshold";
const VIEWS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "shortage", label: "Shortage" },
  { value: "edited", label: "Edited" },
  { value: "invalid", label: "Errors" },
];

const snapshot = (r) => `${r.workingDays ?? ""}|${r.presentDays ?? ""}|${r.remark ?? ""}`;
const sanitizeDays = (raw) => {
  if (raw === "") return "";
  const cleaned = String(raw).replace(/[^\d.]/g, "");
  const [int, dec] = cleaned.split(".");
  return dec !== undefined ? `${int}.${dec.slice(0, 1)}` : int;
};

/* ───────────────────────── Stat tile ───────────────────────── */
function Stat({ icon: Icon, label, value, sub, color }) {
  return (
    <Box sx={{ ...cardSx, p: 1.2, display: "flex", alignItems: "center", gap: 1.2, borderBottom: `3px solid ${color}` }}>
      <Box sx={{ width: 34, height: 34, borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: color, flexShrink: 0 }}>
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 17, fontWeight: 800, color, lineHeight: 1.15 }}>{value}</Typography>
        <Typography sx={{ fontSize: 10.5, color: C.muted, fontWeight: 600 }} noWrap>{label}{sub ? ` · ${sub}` : ""}</Typography>
      </Box>
    </Box>
  );
}
Stat.propTypes = { icon: PropTypes.elementType, label: PropTypes.string, value: PropTypes.node, sub: PropTypes.string, color: PropTypes.string };

/* ───────────────────────── Grid row (memoised for smooth typing) ───────────────────────── */
const cellInputSx = (error) => ({
  width: 78,
  "& .MuiInputBase-root": { fontSize: FONT, borderRadius: R, background: error ? "#fef2f2" : "#fff", height: 30 },
  "& .MuiInputBase-input": { textAlign: "center", py: 0.5, px: 0.8, fontWeight: 600 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: error ? "#f87171" : "#dbe2ea" },
});

const SheetRow = memo(function SheetRow({
  row, index, total, threshold, locked, selected, dirty, serverError, onChange, onToggle, onKeyNav, accent,
}) {
  const ev = evaluateRow(row, total);
  const error = serverError || ev.error;
  const tone = toneFor(ev.pct, threshold);
  const daily = row.daily;
  const td = { fontSize: FONT, py: 0.6, px: 1, borderColor: C.line, color: C.text };
  return (
    <TableRow hover selected={selected} sx={{ "&.Mui-selected": { background: `${accent}10` }, ...(error ? { background: "#fff7f7" } : {}) }}>
      <TableCell padding="checkbox" sx={{ ...td, px: 0.5 }}>
        <Checkbox size="small" checked={selected} onChange={() => onToggle(row.studentId)} sx={{ p: 0.4 }} />
      </TableCell>
      <TableCell sx={{ ...td, color: accent, fontWeight: 700 }}>{index + 1}</TableCell>
      <TableCell sx={td}>{row.rollNumber || "-"}</TableCell>
      <TableCell sx={td}>{row.admissionNo || "-"}</TableCell>
      <TableCell sx={{ ...td, minWidth: 170 }}>
        <Stack direction="row" alignItems="center" spacing={0.6}>
          <Typography sx={{ fontSize: FONT, fontWeight: 600, color: C.ink }}>{row.studentName}</Typography>
          {row.inactive ? <Chip label="Inactive" size="small" sx={{ height: 16, fontSize: 9.5 }} /> : null}
          {dirty ? <Tooltip title="Unsaved change"><Box sx={{ width: 7, height: 7, borderRadius: "50%", background: "#f59e0b" }} /></Tooltip> : null}
          {!dirty && row.saved ? <Tooltip title="Saved"><CheckCircle sx={{ fontSize: 13, color: "#16a34a" }} /></Tooltip> : null}
        </Stack>
      </TableCell>
      <TableCell sx={{ ...td, textAlign: "center" }}>
        <TextField
          size="small" value={row.workingDays ?? ""} placeholder={isBlank(total) ? "-" : String(total)} disabled={locked}
          onChange={(e) => onChange(row.studentId, "workingDays", sanitizeDays(e.target.value))}
          onKeyDown={(e) => onKeyNav(e, index, "workingDays")}
          inputProps={{ inputMode: "decimal", "data-row": index, "data-col": "workingDays", "aria-label": `Working days for ${row.studentName}` }}
          sx={cellInputSx(false)}
        />
      </TableCell>
      <TableCell sx={{ ...td, textAlign: "center" }}>
        <TextField
          size="small" value={row.presentDays ?? ""} disabled={locked} error={Boolean(error)}
          onChange={(e) => onChange(row.studentId, "presentDays", sanitizeDays(e.target.value))}
          onKeyDown={(e) => onKeyNav(e, index, "presentDays")}
          inputProps={{ inputMode: "decimal", "data-row": index, "data-col": "presentDays", "aria-label": `Present days for ${row.studentName}` }}
          sx={cellInputSx(Boolean(error))}
        />
      </TableCell>
      <TableCell sx={{ ...td, textAlign: "center", fontWeight: 600, color: ev.absent ? "#b91c1c" : C.muted }}>{ev.absent ?? "-"}</TableCell>
      <TableCell sx={{ ...td, minWidth: 130 }}>
        {error ? (
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: "#b91c1c" }}>
            <ErrorOutline sx={{ fontSize: 14 }} />
            <Typography sx={{ fontSize: 10.5, fontWeight: 600 }}>{error}</Typography>
          </Stack>
        ) : ev.pct === null ? (
          <Typography sx={{ fontSize: 10.5, color: C.faint }}>Pending</Typography>
        ) : (
          <Box>
            <Stack direction="row" justifyContent="space-between">
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: tone.fg }}>{ev.pct}%</Typography>
              {ev.pct < threshold ? <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: TONE.bad.fg }}>SHORTAGE</Typography> : null}
            </Stack>
            <LinearProgress variant="determinate" value={Math.min(100, ev.pct)}
              sx={{ height: 5, borderRadius: 3, background: tone.bg, "& .MuiLinearProgress-bar": { background: tone.bar } }} />
          </Box>
        )}
      </TableCell>
      <TableCell sx={{ ...td, textAlign: "center", whiteSpace: "nowrap" }}>
        {daily ? (
          <Tooltip title={locked ? "" : "Use daily attendance for this student"}>
            <span>
              <Button size="small" disabled={locked} onClick={() => onChange(row.studentId, "__daily", daily)}
                sx={{ ...btnSx, px: 0.8, minWidth: 0, fontSize: 10.5, color: C.muted, border: `1px dashed ${C.lineStrong}` }}>
                {daily.present}/{daily.total}
              </Button>
            </span>
          </Tooltip>
        ) : <Typography sx={{ fontSize: 10.5, color: C.faint }}>—</Typography>}
      </TableCell>
      <TableCell sx={{ ...td, minWidth: 160 }}>
        <TextField
          size="small" fullWidth value={row.remark ?? ""} disabled={locked} placeholder="Optional"
          onChange={(e) => onChange(row.studentId, "remark", e.target.value.slice(0, 200))}
          onKeyDown={(e) => onKeyNav(e, index, "remark")}
          inputProps={{ "data-row": index, "data-col": "remark" }}
          sx={{ "& .MuiInputBase-root": { fontSize: 11.5, borderRadius: R, height: 30 } }}
        />
      </TableCell>
    </TableRow>
  );
});
SheetRow.propTypes = {
  row: PropTypes.object.isRequired, index: PropTypes.number.isRequired, total: PropTypes.any, threshold: PropTypes.number,
  locked: PropTypes.bool, selected: PropTypes.bool, dirty: PropTypes.bool, serverError: PropTypes.string,
  onChange: PropTypes.func.isRequired, onToggle: PropTypes.func.isRequired, onKeyNav: PropTypes.func.isRequired, accent: PropTypes.string,
};

/* ───────────────────────── Main sheet ───────────────────────── */
export default function AttendanceSheet({ theme, optionList, notify, canLock, openRequest, onSaved, onDirtyChange }) {
  const [filters, setFilters] = useState({ session: "", classId: "", section: "", term: "" });
  const [sheet, setSheet] = useState(null); // { meta, template, record }
  const [rows, setRows] = useState([]);
  const [original, setOriginal] = useState({});
  const [totalWorkingDays, setTotalWorkingDays] = useState("");
  const [savedTotal, setSavedTotal] = useState("");
  const [totalSource, setTotalSource] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [search, setSearch] = useState("");
  const [view, setView] = useState("all");
  const [selected, setSelected] = useState(() => new Set());
  const [threshold, setThreshold] = useState(() => Number(localStorage.getItem(THRESHOLD_KEY)) || 75);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [setValueDlg, setSetValueDlg] = useState(null); // { field, value }
  const [importReport, setImportReport] = useState(null);
  const fileRef = useRef(null);
  const tableRef = useRef(null);

  const sessions = optionList("sessions");
  const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);
  const currentSession = getCurrentAcademicSession({ sessions }, allMasterSettings);
  const classes = optionList("classes");
  const sections = optionList("sections");
  const terms = useMemo(() => termsForSession(optionList("terms"), filters.session), [optionList, filters.session]);

  useEffect(() => { localStorage.setItem(THRESHOLD_KEY, String(threshold)); }, [threshold]);
  useEffect(() => {
    if (!filters.session && currentSession) setFilters((p) => ({ ...p, session: currentSession }));
  }, [currentSession, filters.session]);

  const locked = Boolean(sheet?.record?.locked);
  const totalNum = isBlank(totalWorkingDays) ? null : Number(totalWorkingDays);

  /* ── derived state ── */
  const dirtyIds = useMemo(() => {
    const set = new Set();
    rows.forEach((r) => { if (original[r.studentId] !== snapshot(r)) set.add(r.studentId); });
    return set;
  }, [rows, original]);
  const isDirty = dirtyIds.size > 0 || (sheet && String(totalWorkingDays) !== String(savedTotal));

  useEffect(() => { onDirtyChange?.(Boolean(isDirty)); }, [isDirty, onDirtyChange]);
  useEffect(() => {
    if (!isDirty) return undefined;
    const handler = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const evaluated = useMemo(() => rows.map((r) => ({ row: r, ev: evaluateRow(r, totalNum) })), [rows, totalNum]);

  const stats = useMemo(() => {
    const filled = evaluated.filter((x) => x.ev.filled);
    const invalid = evaluated.filter((x) => x.ev.error || serverErrors[x.row.studentId]).length;
    const avg = filled.length ? round1(filled.reduce((s, x) => s + x.ev.pct, 0) / filled.length) : 0;
    return {
      total: rows.length,
      filled: filled.length,
      pending: evaluated.filter((x) => x.ev.present === null).length,
      avg,
      shortage: filled.filter((x) => x.ev.pct < threshold).length,
      excellent: filled.filter((x) => x.ev.pct >= 90).length,
      perfect: filled.filter((x) => x.ev.pct === 100).length,
      invalid,
    };
  }, [evaluated, rows.length, threshold, serverErrors]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return evaluated
      .map((x, i) => ({ ...x, index: i }))
      .filter(({ row, ev }) => {
        if (q && ![row.studentName, row.admissionNo, row.rollNumber].some((v) => String(v || "").toLowerCase().includes(q))) return false;
        if (view === "pending") return ev.present === null;
        if (view === "shortage") return ev.filled && ev.pct < threshold;
        if (view === "edited") return dirtyIds.has(row.studentId);
        if (view === "invalid") return Boolean(ev.error || serverErrors[row.studentId]);
        return true;
      });
  }, [evaluated, search, view, threshold, dirtyIds, serverErrors]);

  /* ── loading ── */
  const classLabel = classes.find((c) => c.value === filters.classId)?.label || sheet?.meta?.className || "";

  const load = useCallback(async (f = filters, { silent = false } = {}) => {
    if (!f.classId || !f.term) { notify("Select class and term to load students", "warning"); return; }
    setLoading(true); setServerErrors({}); setSelected(new Set());
    try {
      const res = await api.sheet({ classId: f.classId, section: f.section, session: f.session, term: f.term });
      const data = res.data;
      setSheet({ meta: data.meta, template: data.template, record: data.record });
      setRows(data.rows);
      setOriginal(Object.fromEntries(data.rows.map((r) => [r.studentId, snapshot(r)])));
      let total = ""; let source = "";
      if (data.record && data.record.totalWorkingDays) { total = data.record.totalWorkingDays; source = "saved"; }
      else if (data.template) { total = data.template.workingDays; source = "template"; }
      setTotalWorkingDays(total === "" ? "" : String(total));
      setSavedTotal(data.record ? String(data.record.totalWorkingDays || "") : "__new__");
      setTotalSource(source);
      if (!data.rows.length) notify("No students found for this class / section", "info");
      else if (!silent) notify(`Loaded ${data.rows.length} student(s)${data.record ? " · existing sheet opened" : ""}`, "success");
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [filters, notify]);

  const confirmDiscard = () => !isDirty || window.confirm("You have unsaved changes. Discard them?");

  const setFilter = (key) => (e) => {
    if (sheet && !confirmDiscard()) return;
    const value = e.target.value;
    setFilters((p) => ({ ...p, [key]: value }));
    if (sheet) { setSheet(null); setRows([]); setOriginal({}); setTotalWorkingDays(""); setSavedTotal(""); }
  };

  // "Open" from the Saved Sheets tab
  useEffect(() => {
    if (!openRequest) return;
    const cls = classes.find((c) => c.value === String(openRequest.classId || "")) || classes.find((c) => c.label === openRequest.className);
    if (!cls) { notify(`Class "${openRequest.className}" no longer exists`, "error"); return; }
    const next = { session: openRequest.session || "", classId: cls.value, section: openRequest.section || "", term: openRequest.term || "" };
    setFilters(next);
    load(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openRequest]);

  /* ── editing ── */
  const onChange = useCallback((id, field, value) => {
    setRows((prev) => prev.map((r) => {
      if (r.studentId !== id) return r;
      if (field === "__daily") return { ...r, presentDays: String(value.present) };
      return { ...r, [field]: value };
    }));
    setServerErrors((p) => (p[id] ? { ...p, [id]: "" } : p));
  }, []);

  const onToggle = useCallback((id) => {
    setSelected((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  }, []);

  const onKeyNav = useCallback((e, index, col) => {
    if (!["Enter", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === "ArrowUp" ? -1 : 1;
    const inputs = tableRef.current?.querySelectorAll(`input[data-col="${col}"]`) || [];
    const list = Array.from(inputs);
    const pos = list.findIndex((el) => Number(el.dataset.row) === index);
    const target = list[pos + dir];
    if (target) { target.focus(); target.select?.(); }
  }, []);

  const targetIds = () => (selected.size ? selected : new Set(visible.map((v) => v.row.studentId)));
  const scopeLabel = () => (selected.size ? `${selected.size} selected` : `${visible.length} ${view === "all" && !search ? "" : "filtered "}student(s)`);

  const bulk = (fn, message) => {
    if (locked) return;
    const ids = targetIds();
    const label = scopeLabel();
    setRows((prev) => prev.map((r) => (ids.has(r.studentId) ? fn(r) : r)));
    setMenuAnchor(null);
    notify(`${message} · ${label}`, "success");
  };

  const markFull = () => {
    if (totalNum === null) { notify("Enter total working days first", "warning"); return; }
    bulk((r) => ({ ...r, presentDays: String(isBlank(r.workingDays) ? totalNum : r.workingDays) }), "Marked full attendance");
  };
  const fillDaily = () => {
    const withDaily = rows.filter((r) => r.daily).length;
    if (!withDaily) { notify("No daily attendance found for this term", "info"); setMenuAnchor(null); return; }
    bulk((r) => (r.daily ? { ...r, presentDays: String(r.daily.present) } : r), "Filled present days from daily attendance");
  };
  const fillDailyWithTotals = () => {
    if (!rows.some((r) => r.daily)) { notify("No daily attendance found for this term", "info"); setMenuAnchor(null); return; }
    bulk((r) => (r.daily ? { ...r, presentDays: String(r.daily.present), workingDays: String(r.daily.total) } : r), "Copied daily attendance (present + working days)");
  };
  const resetWorking = () => bulk((r) => (isBlank(r.workingDays) ? r : { ...r, workingDays: "" }), "Working days reset to sheet total");
  const clearPresent = () => {
    if (!window.confirm(`Clear present days and remarks for ${scopeLabel()}?`)) { setMenuAnchor(null); return; }
    bulk((r) => ({ ...r, presentDays: "", remark: "" }), "Cleared entries");
  };
  const discardChanges = () => {
    if (!window.confirm("Discard all unsaved changes and reload the sheet?")) return;
    load(filters, { silent: true });
  };
  const applySetValue = () => {
    const { field, value } = setValueDlg;
    const v = sanitizeDays(value);
    if (v === "" || Number(v) > 366) { notify("Enter a value between 0 and 366", "warning"); return; }
    bulk((r) => ({ ...r, [field]: v }), `Set ${field === "presentDays" ? "present" : "working"} days to ${v}`);
    setSetValueDlg(null);
  };

  const calculateFromTerm = async () => {
    setCalculating(true);
    try {
      const res = await api.calculate({ term: filters.term, session: sheet?.meta?.session || filters.session });
      const d = res.data;
      setTotalWorkingDays(String(d.workingDays));
      setTotalSource("calculated");
      notify(`${d.workingDays} working days (${d.totalDays} days − ${d.sundays} Sundays − ${d.holidays} holidays)`, "success");
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setCalculating(false);
    }
  };

  /* ── save ── */
  const save = async (lock = false) => {
    if (!sheet) return;
    if (totalNum !== null && (Number.isNaN(totalNum) || totalNum < 0 || totalNum > 366)) { notify("Total working days must be between 0 and 366", "error"); return; }
    const invalid = evaluated.filter((x) => x.ev.error);
    if (invalid.length) { setView("invalid"); notify(`Fix ${invalid.length} row(s) with errors before saving`, "error"); return; }
    if (!stats.filled) { notify("Enter present days for at least one student", "warning"); return; }
    if (lock && !window.confirm("Save and lock this sheet? Locked sheets cannot be edited until an administrator unlocks them.")) return;
    setSaving(true); setServerErrors({});
    try {
      const payload = {
        classId: sheet.meta.classId, className: sheet.meta.className, section: sheet.meta.section,
        session: sheet.meta.session, term: sheet.meta.term, totalWorkingDays: totalWorkingDays === "" ? null : totalWorkingDays,
        threshold, lock,
        rows: rows.map((r) => ({ studentId: r.studentId, studentName: r.studentName, workingDays: r.workingDays, presentDays: r.presentDays, remark: r.remark })),
      };
      const res = await api.save(payload);
      const filledIds = new Set(evaluated.filter((x) => x.ev.filled).map((x) => x.row.studentId));
      setRows((prev) => prev.map((r) => ({ ...r, saved: filledIds.has(r.studentId) })));
      setOriginal(Object.fromEntries(rows.map((r) => [r.studentId, snapshot(r)])));
      setSavedTotal(String(totalWorkingDays));
      setSheet((p) => ({ ...p, record: { ...(p.record || {}), ...res.data } }));
      setTotalSource("saved");
      notify(res.message || "Attendance saved", "success");
      onSaved?.();
    } catch (e) {
      if (e.errors?.length) {
        setServerErrors(Object.fromEntries(e.errors.map((x) => [x.studentId, x.message])));
        setView("invalid");
      }
      notify(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleLock = async () => {
    const id = sheet?.record?._id;
    if (!id) return;
    if (!locked && isDirty) { notify("Save your changes before locking", "warning"); return; }
    try {
      const res = await api.lock(id, !locked);
      setSheet((p) => ({ ...p, record: { ...p.record, ...res.data } }));
      notify(res.message, "success");
      onSaved?.();
    } catch (e) { notify(e.message, "error"); }
  };

  /* ── import / export / print ── */
  const fileBase = () => [classLabel, sheet?.meta?.section, sheet?.meta?.term, sheet?.meta?.session].filter(Boolean).join("_").replace(/[^\w-]+/g, "-");

  const exportExcel = (blank = false) => {
    setMenuAnchor(null);
    const header = ["S.No", "Admission No", "Roll No", "Student Name", "Working Days", "Present Days", "Absent Days", "Attendance %", "Remark"];
    const aoa = [header, ...evaluated.map(({ row, ev }, i) => [
      i + 1, row.admissionNo, row.rollNumber, row.studentName,
      blank ? (totalNum ?? "") : (ev.working ?? ""),
      blank ? "" : (row.presentDays ?? ""),
      blank ? "" : (ev.absent ?? ""),
      blank ? "" : (ev.pct ?? ""),
      blank ? "" : (row.remark || ""),
    ])];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [{ wch: 6 }, { wch: 14 }, { wch: 9 }, { wch: 28 }, { wch: 13 }, { wch: 13 }, { wch: 12 }, { wch: 13 }, { wch: 30 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance");
    XLSX.writeFile(wb, `${blank ? "attendance-template" : "attendance"}_${fileBase()}.xlsx`);
  };

  const onImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { notify("File must be 5 MB or smaller", "error"); return; }
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
      const norm = (k) => String(k).toLowerCase().replace(/[^a-z]/g, "");
      const pick = (obj, keys) => {
        const found = Object.keys(obj).find((k) => keys.includes(norm(k)));
        return found === undefined ? undefined : obj[found];
      };
      const byAdm = new Map(rows.filter((r) => r.admissionNo).map((r) => [String(r.admissionNo).trim().toLowerCase(), r.studentId]));
      const byRoll = new Map(rows.filter((r) => r.rollNumber).map((r) => [String(r.rollNumber).trim().toLowerCase(), r.studentId]));
      const byName = new Map(rows.map((r) => [r.studentName.trim().toLowerCase(), r.studentId]));
      const updates = new Map();
      const unmatched = [];
      let invalid = 0;
      json.forEach((line) => {
        const adm = String(pick(line, ["admissionno", "admno", "admission"]) ?? "").trim().toLowerCase();
        const roll = String(pick(line, ["rollno", "roll", "rollnumber"]) ?? "").trim().toLowerCase();
        const name = String(pick(line, ["studentname", "name"]) ?? "").trim().toLowerCase();
        if (!adm && !roll && !name) return;
        const id = (adm && byAdm.get(adm)) || (roll && byRoll.get(roll)) || (name && byName.get(name));
        if (!id) { unmatched.push(adm || roll || name); return; }
        const present = pick(line, ["presentdays", "present", "dayspresent"]);
        const working = pick(line, ["workingdays", "working", "totaldays"]);
        const remark = pick(line, ["remark", "remarks"]);
        const p = present === "" || present === undefined ? undefined : sanitizeDays(present);
        const w = working === "" || working === undefined ? undefined : sanitizeDays(working);
        if ((p !== undefined && p === "") || (w !== undefined && w === "")) { invalid += 1; return; }
        updates.set(id, { p, w, remark: remark === undefined ? undefined : String(remark).slice(0, 200) });
      });
      if (!updates.size) { notify(`No matching students found in the file${unmatched.length ? ` (${unmatched.length} unmatched)` : ""}`, "error"); return; }
      setRows((prev) => prev.map((r) => {
        const u = updates.get(r.studentId);
        if (!u) return r;
        return {
          ...r,
          ...(u.p !== undefined ? { presentDays: u.p } : {}),
          ...(u.w !== undefined ? { workingDays: String(u.w) === String(totalWorkingDays) ? "" : u.w } : {}),
          ...(u.remark !== undefined ? { remark: u.remark } : {}),
        };
      }));
      setImportReport({ matched: updates.size, unmatched, invalid, file: file.name });
    } catch {
      notify("Could not read the file. Upload a valid .xlsx / .csv file", "error");
    }
  };

  const printSheet = () => {
    setMenuAnchor(null);
    const w = window.open("", "_blank", "width=1000,height=700");
    if (!w) { notify("Allow pop-ups to print", "warning"); return; }
    const m = sheet.meta;
    const body = evaluated.map(({ row, ev }, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(row.rollNumber)}</td><td>${escapeHtml(row.admissionNo)}</td><td style="text-align:left">${escapeHtml(row.studentName)}</td><td>${ev.working ?? ""}</td><td>${row.presentDays ?? ""}</td><td>${ev.absent ?? ""}</td><td style="${ev.pct !== null && ev.pct < threshold ? "color:#b91c1c;font-weight:700" : ""}">${ev.pct ?? ""}${ev.pct !== null ? "%" : ""}</td><td style="text-align:left">${escapeHtml(row.remark)}</td></tr>`).join("");
    w.document.write(`<!doctype html><html><head><title>Attendance - ${escapeHtml(classLabel)}</title><style>
      body{font-family:Arial,sans-serif;font-size:12px;color:#0f172a;margin:24px}h2{margin:0 0 4px}p{margin:0 0 12px;color:#475569}
      table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:5px 6px;text-align:center}th{background:#f1f5f9;font-size:11px;text-transform:uppercase}
      .sum{display:flex;gap:24px;margin:10px 0 14px}.sum b{font-size:14px}.sign{display:flex;justify-content:space-between;margin-top:60px}
      </style></head><body>
      <h2>Exam Attendance Sheet</h2>
      <p>Class: <b>${escapeHtml(classLabel)}${m.section ? ` - ${escapeHtml(m.section)}` : ""}</b> &nbsp;|&nbsp; Term: <b>${escapeHtml(m.term)}</b> &nbsp;|&nbsp; Session: <b>${escapeHtml(m.session)}</b> &nbsp;|&nbsp; Total Working Days: <b>${totalWorkingDays || "-"}</b></p>
      <div class="sum"><span>Students: <b>${stats.total}</b></span><span>Filled: <b>${stats.filled}</b></span><span>Average: <b>${stats.avg}%</b></span><span>Below ${threshold}%: <b>${stats.shortage}</b></span></div>
      <table><thead><tr><th>#</th><th>Roll</th><th>Adm No</th><th>Student</th><th>Working</th><th>Present</th><th>Absent</th><th>%</th><th>Remark</th></tr></thead><tbody>${body}</tbody></table>
      <div class="sign"><span>Class Teacher</span><span>Exam Coordinator</span><span>Principal</span></div>
      <script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };

  /* ── render ── */
  const sx = fieldSx(theme.c1);
  const allVisibleSelected = visible.length > 0 && visible.every((v) => selected.has(v.row.studentId));
  const toggleAll = () => setSelected((prev) => {
    const n = new Set(prev);
    if (allVisibleSelected) visible.forEach((v) => n.delete(v.row.studentId));
    else visible.forEach((v) => n.add(v.row.studentId));
    return n;
  });

  const sourceChip = {
    saved: { label: "From saved sheet", color: TONE.good },
    template: { label: `Template${sheet?.template?.name ? `: ${sheet.template.name}` : ""}`, color: TONE.ok },
    calculated: { label: "Calculated from term dates", color: TONE.warn },
  }[totalSource];

  return (
    <Box>
      {/* Filters */}
      <Box sx={{ ...cardSx, p: 1.5, mb: 1.5 }}>
        <Grid container spacing={1.2} alignItems="center">
          <Grid item xs={6} md={2.4}>
            <TextField select fullWidth size="small" label="Session" value={filters.session} onChange={setFilter("session")} sx={sx}>
              {sessions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={2.4}>
            <TextField select fullWidth size="small" label="Class *" value={filters.classId} onChange={setFilter("classId")} sx={sx}>
              {classes.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: FONT }}>{c.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={2.2}>
            <TextField select fullWidth size="small" label="Section" value={filters.section} onChange={setFilter("section")} sx={sx}>
              <MenuItem value="" sx={{ fontSize: FONT }}><em>All sections</em></MenuItem>
              {sections.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: FONT }}>{s.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={2.6}>
            <TextField select fullWidth size="small" label="Term *" value={filters.term} onChange={setFilter("term")} sx={sx}
              helperText={!terms.length ? "Create terms under Exam → Terms" : ""}>
              {terms.map((t) => <MenuItem key={t.id || t.value} value={t.value} sx={{ fontSize: FONT }}>{t.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2.4}>
            <Button fullWidth variant="contained" disableElevation onClick={() => (confirmDiscard() ? load() : null)} disabled={loading || !filters.classId || !filters.term}
              startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <Groups />}
              sx={{ ...btnSx, height: 38, background: theme.grad }}>
              {sheet ? "Reload Students" : "Load Students"}
            </Button>
          </Grid>
        </Grid>
      </Box>

      {!sheet && !loading ? (
        <Box sx={{ ...cardSx, py: 7, textAlign: "center" }}>
          <FactCheck sx={{ fontSize: 44, color: theme.c2 }} />
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: C.ink, mt: 1 }}>Update exam attendance for a whole class</Typography>
          <Typography sx={{ fontSize: FONT, color: C.muted, mt: 0.5, maxWidth: 520, mx: "auto" }}>
            Select a class and term, then enter present days for each student. Working days are pre-filled from the
            Working Days Template and the saved values appear on report cards automatically.
          </Typography>
        </Box>
      ) : null}

      {loading && !sheet ? <LinearProgress sx={{ borderRadius: 2 }} /> : null}

      {sheet ? (
        <>
          {/* Sheet header */}
          <Box sx={{ ...cardSx, p: 1.5, mb: 1.5 }}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="space-between" alignItems={{ md: "center" }}>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography sx={{ fontSize: 14, fontWeight: 800, color: C.ink }}>
                    {sheet.meta.className}{sheet.meta.section ? ` – ${sheet.meta.section}` : " (all sections)"}
                  </Typography>
                  <Chip size="small" label={sheet.meta.term} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: theme.tint, color: theme.c1 }} />
                  <Chip size="small" label={sheet.meta.session} sx={{ height: 20, fontSize: 10.5 }} />
                  {sheet.record ? (
                    <Chip size="small" icon={locked ? <Lock sx={{ fontSize: 13 }} /> : <LockOpen sx={{ fontSize: 13 }} />}
                      label={locked ? "Locked" : "Open"}
                      sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: locked ? TONE.bad.bg : TONE.good.bg, color: locked ? TONE.bad.fg : TONE.good.fg }} />
                  ) : <Chip size="small" label="New sheet" sx={{ height: 20, fontSize: 10.5, background: TONE.warn.bg, color: TONE.warn.fg, fontWeight: 700 }} />}
                  {isDirty ? <Chip size="small" icon={<EditNote sx={{ fontSize: 14 }} />} label={`${dirtyIds.size} unsaved`} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: "#fff7ed", color: "#c2410c" }} /> : null}
                </Stack>
                <Typography sx={{ fontSize: 11, color: C.muted, mt: 0.5 }}>
                  Term dates: {sheet.meta.termStart ? `${fmtDate(sheet.meta.termStart)} – ${fmtDate(sheet.meta.termEnd)}` : "not set"}
                  {sheet.record?.updatedAt ? ` · Last saved ${fmtDateTime(sheet.record.updatedAt)}` : ""}
                  {sheet.record?.orphaned ? ` · ${sheet.record.orphaned} saved entr${sheet.record.orphaned === 1 ? "y" : "ies"} for students no longer in this class will be removed on save` : ""}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <TextField size="small" label="Total Working Days" value={totalWorkingDays} disabled={locked}
                  onChange={(e) => { setTotalWorkingDays(sanitizeDays(e.target.value)); setTotalSource(""); }}
                  inputProps={{ inputMode: "decimal" }}
                  sx={{ ...sx, width: 150, "& .MuiInputBase-input": { fontWeight: 800, fontSize: 13 } }}
                  InputProps={{ endAdornment: <InputAdornment position="end"><EventAvailable sx={{ fontSize: 16, color: theme.c1 }} /></InputAdornment> }} />
                <Tooltip title={sheet.meta.termStart ? "Count working days between term dates (skips Sundays & holidays)" : "Set start/end dates on the term to enable"}>
                  <span>
                    <Button size="small" variant="outlined" onClick={calculateFromTerm} disabled={locked || calculating || !sheet.meta.termStart}
                      startIcon={calculating ? <CircularProgress size={12} /> : <Calculate />} sx={{ ...btnSx, color: theme.c1, borderColor: `${theme.c1}66` }}>
                      Calculate
                    </Button>
                  </span>
                </Tooltip>
                <TextField size="small" label="Shortage below" value={threshold}
                  onChange={(e) => setThreshold(Math.min(100, Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0)))}
                  sx={{ ...sx, width: 115 }} InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }} />
              </Stack>
            </Stack>
            {sourceChip ? (
              <Typography sx={{ fontSize: 10.5, color: sourceChip.color.fg, mt: 0.8, fontWeight: 600 }}>
                Working days source: {sourceChip.label}
              </Typography>
            ) : (!totalWorkingDays ? (
              <Alert severity="info" sx={{ mt: 1, py: 0, fontSize: 11.5, borderRadius: R }}>
                No working-days template for this term. Enter total working days, use <b>Calculate</b>, or create a template in the Working Days Template tab.
              </Alert>
            ) : null)}
            {locked ? (
              <Alert severity="warning" icon={<Lock fontSize="small" />} sx={{ mt: 1, fontSize: 11.5, borderRadius: R }}
                action={canLock ? <Button size="small" onClick={toggleLock} sx={{ ...btnSx, fontSize: 11 }}>Unlock</Button> : null}>
                This sheet is locked{sheet.record?.lockedAt ? ` since ${fmtDateTime(sheet.record.lockedAt)}` : ""}. {canLock ? "Unlock it to make changes." : "Ask an administrator to unlock it."}
              </Alert>
            ) : null}
          </Box>

          {/* Stats */}
          <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
            <Grid item xs={6} sm={4} md={2}><Stat icon={Groups} label="Students" value={stats.total} color="#2563eb" /></Grid>
            <Grid item xs={6} sm={4} md={2}><Stat icon={DoneAll} label="Filled" value={`${stats.filled}/${stats.total}`} color="#0d9488" /></Grid>
            <Grid item xs={6} sm={4} md={2}><Stat icon={History} label="Pending" value={stats.pending} color="#64748b" /></Grid>
            <Grid item xs={6} sm={4} md={2}><Stat icon={TrendingUp} label="Avg Attendance" value={`${stats.avg}%`} color="#7c3aed" /></Grid>
            <Grid item xs={6} sm={4} md={2}><Stat icon={CheckCircle} label="≥ 90%" value={stats.excellent} sub={`${stats.perfect} at 100%`} color="#16a34a" /></Grid>
            <Grid item xs={6} sm={4} md={2}><Stat icon={WarningAmber} label={`Below ${threshold}%`} value={stats.shortage} color="#dc2626" /></Grid>
          </Grid>

          {/* Toolbar */}
          <Stack direction={{ xs: "column", md: "row" }} spacing={1} sx={{ mb: 1 }} alignItems={{ md: "center" }}>
            <TextField size="small" placeholder="Search name, admission or roll no…" value={search} onChange={(e) => setSearch(e.target.value)}
              sx={{ ...sx, minWidth: 260 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: theme.c1 }} /></InputAdornment> }} />
            <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
              {VIEWS.map((v) => {
                const count = { all: stats.total, pending: stats.pending, shortage: stats.shortage, edited: dirtyIds.size, invalid: stats.invalid }[v.value];
                const active = view === v.value;
                return (
                  <Chip key={v.value} clickable onClick={() => setView(v.value)} label={`${v.label} (${count})`} size="small"
                    sx={{ height: 26, fontSize: 11, fontWeight: 700, borderRadius: R, border: `1px solid ${active ? theme.c1 : C.line}`,
                      background: active ? theme.c1 : "#fff", color: active ? "#fff" : (v.value === "invalid" && count ? TONE.bad.fg : C.text) }} />
                );
              })}
            </Stack>
            <Box sx={{ flexGrow: 1 }} />
            <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
              <Button size="small" variant="outlined" startIcon={<DoneAll />} onClick={markFull} disabled={locked || !rows.length}
                sx={{ ...btnSx, color: "#16a34a", borderColor: "#86efac" }}>
                Full Attendance
              </Button>
              <Button size="small" variant="outlined" startIcon={<Tune />} onClick={(e) => setMenuAnchor(e.currentTarget)} disabled={!rows.length}
                endIcon={<MoreVert sx={{ fontSize: 14 }} />} sx={{ ...btnSx, color: theme.c1, borderColor: `${theme.c1}66` }}>
                Bulk Actions{selected.size ? ` (${selected.size})` : ""}
              </Button>
            </Stack>
          </Stack>

          <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}
            PaperProps={{ sx: { borderRadius: R, minWidth: 280, "& .MuiMenuItem-root": { fontSize: FONT } } }}>
            <Typography sx={{ px: 2, py: 0.6, fontSize: 10.5, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>
              Applies to {scopeLabel()}
            </Typography>
            <MenuItem disabled={locked} onClick={markFull}><ListItemIcon><DoneAll fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Mark full attendance</ListItemText></MenuItem>
            <MenuItem disabled={locked} onClick={() => { setMenuAnchor(null); setSetValueDlg({ field: "presentDays", value: "" }); }}><ListItemIcon><EditNote fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Set present days…</ListItemText></MenuItem>
            <MenuItem disabled={locked} onClick={() => { setMenuAnchor(null); setSetValueDlg({ field: "workingDays", value: totalWorkingDays }); }}><ListItemIcon><EventAvailable fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Set individual working days…</ListItemText></MenuItem>
            <MenuItem disabled={locked} onClick={resetWorking}><ListItemIcon><RestartAlt fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Reset working days to sheet total</ListItemText></MenuItem>
            <Divider />
            <MenuItem disabled={locked} onClick={fillDaily}><ListItemIcon><AutoFixHigh fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }} secondary="Present days only" secondaryTypographyProps={{ fontSize: 10.5 }}>Fill from daily attendance</ListItemText></MenuItem>
            <MenuItem disabled={locked} onClick={fillDailyWithTotals}><ListItemIcon><AutoFixHigh fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }} secondary="Present + working days" secondaryTypographyProps={{ fontSize: 10.5 }}>Copy daily attendance exactly</ListItemText></MenuItem>
            <MenuItem disabled={locked} onClick={clearPresent} sx={{ color: TONE.bad.fg }}><ListItemIcon><CleaningServices fontSize="small" sx={{ color: TONE.bad.fg }} /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Clear entries</ListItemText></MenuItem>
            <Divider />
            <MenuItem disabled={locked} onClick={() => { setMenuAnchor(null); fileRef.current?.click(); }}><ListItemIcon><CloudUpload fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Import from Excel</ListItemText></MenuItem>
            <MenuItem onClick={() => exportExcel(true)}><ListItemIcon><Download fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Download blank template</ListItemText></MenuItem>
            <MenuItem onClick={() => exportExcel(false)}><ListItemIcon><FileDownload fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Export to Excel</ListItemText></MenuItem>
            <MenuItem onClick={printSheet}><ListItemIcon><Print fontSize="small" /></ListItemIcon><ListItemText primaryTypographyProps={{ fontSize: FONT }}>Print sheet</ListItemText></MenuItem>
          </Menu>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={onImportFile} />

          {/* Grid */}
          <Box ref={tableRef} sx={{ ...cardSx, overflow: "auto", maxHeight: "62vh", position: "relative" }}>
            {loading ? <LinearProgress sx={{ position: "sticky", top: 0, zIndex: 3 }} /> : null}
            <Table size="small" stickyHeader sx={{ minWidth: 1050 }}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox" sx={{ ...headCellSx(theme), px: 0.5 }}>
                    <Checkbox size="small" checked={allVisibleSelected} indeterminate={!allVisibleSelected && visible.some((v) => selected.has(v.row.studentId))}
                      onChange={toggleAll} sx={{ p: 0.4, color: "#fff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" } }} />
                  </TableCell>
                  <TableCell sx={headCellSx(theme)}>#</TableCell>
                  <TableCell sx={headCellSx(theme)}>Roll</TableCell>
                  <TableCell sx={headCellSx(theme)}>Adm No</TableCell>
                  <TableCell sx={headCellSx(theme)}>Student</TableCell>
                  <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Working Days</TableCell>
                  <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Present</TableCell>
                  <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>Absent</TableCell>
                  <TableCell sx={headCellSx(theme)}>Attendance</TableCell>
                  <TableCell sx={{ ...headCellSx(theme), textAlign: "center" }}>
                    <Tooltip title="Daily attendance (present / marked days) within the term — click to use"><span>Daily</span></Tooltip>
                  </TableCell>
                  <TableCell sx={headCellSx(theme)}>Remark</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.length ? visible.map(({ row, index }) => (
                  <SheetRow key={row.studentId} row={row} index={index} total={totalNum} threshold={threshold} locked={locked}
                    selected={selected.has(row.studentId)} dirty={dirtyIds.has(row.studentId)} serverError={serverErrors[row.studentId] || ""}
                    onChange={onChange} onToggle={onToggle} onKeyNav={onKeyNav} accent={theme.c1} />
                )) : (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 6, color: C.faint, fontSize: FONT }}>
                      {rows.length ? "No students match the current filter" : "No students in this class / section"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>

          {/* Sticky action bar */}
          <Box sx={{
            position: "sticky", bottom: 0, zIndex: 5, mt: 1.2, p: 1.2, ...cardSx, display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap",
            boxShadow: isDirty ? `0 -6px 20px ${theme.c1}22` : cardSx.boxShadow, borderColor: isDirty ? `${theme.c1}55` : C.line,
          }}>
            <Typography sx={{ fontSize: 11.5, color: C.muted, flexGrow: 1 }}>
              {isDirty ? <b style={{ color: "#c2410c" }}>You have unsaved changes. </b> : null}
              Tip: press <b>Enter</b> / <b>↑ ↓</b> to move between rows. Leave working days blank to use the sheet total.
            </Typography>
            {isDirty ? (
              <Button size="small" onClick={discardChanges} startIcon={<RestartAlt />} sx={{ ...btnSx, color: C.muted }}>Discard</Button>
            ) : null}
            {sheet.record && canLock && !locked ? (
              <Button size="small" variant="outlined" onClick={toggleLock} startIcon={<Lock />} sx={{ ...btnSx, color: TONE.bad.fg, borderColor: TONE.bad.bd }}>Lock</Button>
            ) : null}
            {canLock && !locked ? (
              <Button size="small" variant="outlined" onClick={() => save(true)} disabled={saving || !rows.length} startIcon={<Lock />}
                sx={{ ...btnSx, color: theme.c1, borderColor: `${theme.c1}66` }}>
                Save & Lock
              </Button>
            ) : null}
            <Button size="small" variant="contained" disableElevation onClick={() => save(false)} disabled={saving || locked || !rows.length}
              startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <Save />}
              sx={{ ...btnSx, px: 2.5, background: theme.grad }}>
              {saving ? "Saving…" : "Save Attendance"}
            </Button>
          </Box>
        </>
      ) : null}

      {/* Set value dialog */}
      <Dialog open={Boolean(setValueDlg)} onClose={() => setSetValueDlg(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 13.5, fontWeight: 800 }}>
          Set {setValueDlg?.field === "presentDays" ? "present" : "working"} days
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: FONT, color: C.muted, mb: 1.5 }}>Applies to {scopeLabel()}.</Typography>
          <TextField autoFocus fullWidth size="small" label="Days" value={setValueDlg?.value ?? ""}
            onChange={(e) => setSetValueDlg((p) => ({ ...p, value: sanitizeDays(e.target.value) }))}
            onKeyDown={(e) => { if (e.key === "Enter") applySetValue(); }} sx={sx} />
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setSetValueDlg(null)} sx={{ ...btnSx, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={applySetValue} sx={{ ...btnSx, background: theme.grad }}>Apply</Button>
        </DialogActions>
      </Dialog>

      {/* Import report */}
      <Dialog open={Boolean(importReport)} onClose={() => setImportReport(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 13.5, fontWeight: 800 }}>Import complete</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: FONT, color: C.text }}>File: <b>{importReport?.file}</b></Typography>
          <Typography sx={{ fontSize: FONT, color: TONE.good.fg, mt: 1 }}>✔ {importReport?.matched} student(s) updated</Typography>
          {importReport?.invalid ? <Typography sx={{ fontSize: FONT, color: TONE.warn.fg }}>⚠ {importReport.invalid} row(s) skipped (invalid numbers)</Typography> : null}
          {importReport?.unmatched?.length ? (
            <>
              <Typography sx={{ fontSize: FONT, color: TONE.bad.fg }}>✖ {importReport.unmatched.length} row(s) did not match any student</Typography>
              <Typography sx={{ fontSize: 10.5, color: C.muted, mt: 0.5, wordBreak: "break-word" }}>
                {importReport.unmatched.slice(0, 15).join(", ")}{importReport.unmatched.length > 15 ? "…" : ""}
              </Typography>
            </>
          ) : null}
          <Alert severity="info" sx={{ mt: 1.5, fontSize: 11.5, borderRadius: R }}>Review the values, then click <b>Save Attendance</b>.</Alert>
        </DialogContent>
        <DialogActions>
          <Button size="small" variant="contained" disableElevation onClick={() => setImportReport(null)} sx={{ ...btnSx, background: theme.grad }}>OK</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

AttendanceSheet.propTypes = {
  theme: PropTypes.object.isRequired,
  optionList: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,
  canLock: PropTypes.bool,
  openRequest: PropTypes.object,
  onSaved: PropTypes.func,
  onDirtyChange: PropTypes.func,
};
