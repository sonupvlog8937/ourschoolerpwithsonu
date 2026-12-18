import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Grid, MenuItem, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { keyframes } from "@mui/system";
import { CloudUpload, Download, Save, People, MenuBook, EditNote, Search, KeyboardArrowDown } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  ExamNotices, ExamPageShell, useExamResource,
} from "./examShared";
import {
  downloadExamTemplate, fetchExam, fetchExamStudents, importExamRemarks,
} from "../../../state/examSlice";

const RESOURCE = "subject-remarks-all";
const PAGE_SIZE = 50;

/* ---------- design tokens ---------- */
const C = {
  brand: "#e11d48", brandDark: "#be123c", orange: "#f97316", blue: "#2563eb", violet: "#7c3aed",
  green: "#16a34a", amber: "#d97706", teal: "#0d9488", ink: "#0f172a", muted: "#64748b", line: "#e2e8f0",
};
const R = "3px";
const EASE = "cubic-bezier(.22,1,.36,1)";
const REDGRAD = `linear-gradient(90deg, ${C.brand}, ${C.orange})`;
const RAINBOW = `linear-gradient(90deg, ${C.brand}, ${C.violet}, ${C.blue}, ${C.teal}, ${C.violet}, ${C.brand})`;

/* ---------- animations ---------- */
const fadeUp = keyframes`from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}`;
const rowIn = keyframes`from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}`;
const flow = keyframes`from{background-position:0% 50%}to{background-position:200% 50%}`;
const pop = keyframes`0%{transform:scale(.8)}60%{transform:scale(1.15)}100%{transform:scale(1)}`;
const shine = keyframes`0%{transform:translateX(-120%) skewX(-20deg)}100%{transform:translateX(280%) skewX(-20deg)}`;
const alertIn = keyframes`from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}`;

const anim = (i = 0) => ({ animation: `${fadeUp} .55s ${EASE} ${i * 70}ms backwards` });

const cardSx = (color, i) => ({
  mb: 1.5, borderRadius: R, border: `1px solid ${C.line}`, borderTop: `3px solid ${color}`, overflow: "visible",
  background: `linear-gradient(180deg, ${color}0a 0, #fff 60px)`, boxShadow: "0 6px 20px -14px rgba(15,23,42,.35)",
  transition: "box-shadow .3s ease, transform .3s ease", ...anim(i),
  "&:hover": { boxShadow: `0 14px 28px -18px ${color}` },
});

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 11.5, borderRadius: R, background: "#fff7f8", transition: "box-shadow .25s ease, background .25s ease" },
  "& .MuiInputBase-root:hover": { background: "#fff1f3" },
  "& .MuiInputBase-root.Mui-focused": { background: "#fff", boxShadow: `0 0 0 3px ${C.brand}22` },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#f3d5da", transition: "border-color .25s ease" },
  "& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.brand },
  "& .MuiInputBase-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.brand, borderWidth: 1 },
  "& .MuiInputBase-input::placeholder": { fontSize: 11, opacity: 0.6 },
};

const btnBase = {
  textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: R, position: "relative", overflow: "hidden",
  transition: "transform .2s ease, box-shadow .2s ease, background .2s ease, border-color .2s ease",
  "&:not(.Mui-disabled):hover": { transform: "translateY(-1px)", boxShadow: "0 8px 16px -8px rgba(15,23,42,.5)" },
  "&:not(.Mui-disabled):active": { transform: "scale(.98)" },
  "& .MuiButton-startIcon": { transition: "transform .25s ease" },
  "&:not(.Mui-disabled):hover .MuiButton-startIcon": { transform: "scale(1.15) rotate(-6deg)" },
};
const solidBtn = (grad = REDGRAD) => ({
  ...btnBase, color: "#fff", background: grad,
  "&:hover": { filter: "brightness(1.07)" },
  "&:not(.Mui-disabled)::after": { content: '""', position: "absolute", top: 0, left: 0, width: "35%", height: "100%", background: "linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent)", transform: "translateX(-120%) skewX(-20deg)" },
  "&:not(.Mui-disabled):hover::after": { animation: `${shine} .8s ease` },
  "&.Mui-disabled": { color: "#fff", opacity: 0.6, background: grad },
});
const ghostBtn = (color) => ({
  ...btnBase, color, borderColor: `${color}66`, background: `${color}0d`,
  "&:hover": { borderColor: color, background: `${color}1a` },
});

/* colour-coded dropdown: tinted box, thick coloured left edge, coloured chevron that flips when open */
function FilterSelect({ label, required, value, onChange, options = [], color = C.blue }) {
  const [open, setOpen] = useState(false);
  return (
    <TextField
      select fullWidth size="small" required={required} label={label} value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      SelectProps={{
        open, onOpen: () => setOpen(true), onClose: () => setOpen(false),
        IconComponent: (props) => (
          <KeyboardArrowDown {...props} sx={{ color: `${color} !important`, fontSize: "18px !important", right: "6px !important", transition: "transform .25s ease", transform: open ? "rotate(180deg) !important" : "none" }} />
        ),
        MenuProps: {
          PaperProps: { sx: { borderRadius: R, mt: 0.5, maxHeight: 300, border: `1px solid ${color}33`, borderTop: `3px solid ${color}`, "& .MuiMenuItem-root": { fontSize: 11, minHeight: 30, "&:hover": { background: `${color}14` }, "&.Mui-selected": { background: `${color}1f`, color, fontWeight: 700 } } } },
        },
      }}
      sx={{
        ...fieldSx,
        "& .MuiInputBase-root": { ...fieldSx["& .MuiInputBase-root"], background: `${color}0f`, borderLeft: `3px solid ${color}`, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
        "& .MuiInputBase-root:hover": { background: `${color}1a` },
        "& .MuiInputBase-root.Mui-focused": { background: "#fff", boxShadow: `0 0 0 3px ${color}26` },
        "& .MuiOutlinedInput-notchedOutline": { borderColor: `${color}44`, borderLeft: "none", transition: "border-color .25s ease" },
        "& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: color },
        "& .MuiInputBase-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: color, borderWidth: 1 },
        "& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled": { color },
        "& .MuiSelect-select": { fontSize: 11, py: "6px", pr: "28px !important", minWidth: 110 },
        "& .MuiInputLabel-root": { fontSize: 11 },
      }}
    >
      {!required ? <MenuItem value="" sx={{ color: C.muted }}>All</MenuItem> : null}
      {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
    </TextField>
  );
}

function Stat({ color, icon, value, label, delay }) {
  return (
    <Box sx={{
      ...anim(delay), display: "flex", alignItems: "center", gap: 1.25, px: 1.5, py: 1, borderRadius: R,
      border: `1px solid ${color}33`, background: `linear-gradient(90deg, ${color}1c, ${color}08 60%, #fff)`,
      transition: "transform .3s ease, box-shadow .3s ease", "&:hover": { transform: "translateY(-2px)", boxShadow: `0 10px 22px -14px ${color}` },
    }}>
      <Box sx={{ width: 32, height: 32, borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: `linear-gradient(135deg, ${color}, ${color}bb)`, boxShadow: `0 6px 12px -6px ${color}`, flexShrink: 0 }}>{icon}</Box>
      <Box>
        <Typography key={String(value)} sx={{ fontSize: 16, fontWeight: 800, color, lineHeight: 1.1, animation: `${pop} .35s ease` }}>{value}</Typography>
        <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: C.muted }}>{label}</Typography>
      </Box>
    </Box>
  );
}

const alertSx = { mt: 1, fontSize: 11, borderRadius: R, animation: `${alertIn} .3s ${EASE}` };
const headCell = { fontWeight: 700, fontSize: 10.5, color: "#fff", letterSpacing: ".04em", textTransform: "uppercase", borderBottom: "none" };

export default function SubjectRemarksAll() {
  const { records: remarkRecords, error, success, optionList, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const examSystems = useSelector((s) => s.exam.byResource?.system || []);
  const schedules = useSelector((s) => s.exam.byResource?.schedule || []);
  const singleRemarkRecords = useSelector((s) => s.exam.byResource?.["subject-remarks"] || []);

  const [filters, setFilters] = useState({ className: "", section: "", examType: "", examName: "", term: "", session: "" });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [grid, setGrid] = useState({});
  const [selectedSubject, setSelectedSubject] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitMsg, setSubmitMsg] = useState("");
  const fileRef = useRef(null);

  const setF = (key) => (value) => setFilters((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    reduxDispatch(fetchExam("schedule"));
    reduxDispatch(fetchExam("system"));
    reduxDispatch(fetchExam("subject-remarks"));
  }, [reduxDispatch]);

  useEffect(() => {
    setStudents([]); setGrid({}); setVisibleCount(PAGE_SIZE); setSearch("");
  }, [filters.className, filters.section, filters.examType, filters.term]);

  const classLabel = useMemo(() => optionList("classes").find((c) => c.value === filters.className)?.label || filters.className, [optionList, filters.className]);
  const examTypeLabel = useMemo(() => optionList("examTypes").find((t) => t.value === filters.examType)?.label || filters.examType, [optionList, filters.examType]);
  const termLabel = useMemo(() => optionList("terms").find((t) => t.value === filters.term)?.label || filters.term, [optionList, filters.term]);

  const examSystem = useMemo(() => {
    return examSystems.find((s) => s.className === classLabel) || null;
  }, [examSystems, classLabel]);

  // us class ke subjects — matching exam schedules se, fallback exam system
  const subjects = useMemo(() => {
    const names = new Set();
    (schedules || [])
      .filter((s) =>
        s.className === classLabel &&
        (!filters.section || !s.section || s.section === filters.section) &&
        (!filters.examType || s.examType === examTypeLabel || s.examType === filters.examType || !s.examType)
      )
      .forEach((sch) => (sch.subjects || []).forEach((sub) => { if (sub.subjectName) names.add(sub.subjectName); }));
    if (names.size) return [...names];
    return (examSystem?.subjects || []).map((s) => s.subjectName).filter(Boolean);
  }, [schedules, classLabel, filters.section, filters.examType, examTypeLabel, examSystem]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => [s.rollNumber, s.username, s.studentName, s.label, s.admissionNo, s.section]
      .some((v) => String(v || "").toLowerCase().includes(q)));
  }, [students, search]);

  // number of remarks currently filled in the grid (for the stat card)
  const filledCount = useMemo(
    () => Object.values(grid).reduce((total, cells) => total + Object.values(cells || {}).filter((v) => String(v || "").trim()).length, 0),
    [grid]
  );

  const loadStudents = async () => {
    if (!filters.className || !filters.section) { setSubmitError("Class and Section are required"); return; }
    setStudentsLoading(true); setSubmitError(""); setGrid({});
    try {
      const classId = optionList("classes").find((c) => c.value === filters.className || c.label === filters.className)?.value || filters.className;
      const [list, freshAll, freshSingle] = await Promise.all([
        reduxDispatch(fetchExamStudents({ classId, section: filters.section })).unwrap(),
        reduxDispatch(fetchExam(RESOURCE)).unwrap().catch(() => null),
        reduxDispatch(fetchExam("subject-remarks")).unwrap().catch(() => null),
      ]);
      const allDocs = freshAll?.records || remarkRecords || [];
      const singleDocs = freshSingle?.records || singleRemarkRecords || [];
      const norm = (v) => String(v || "").trim().toLowerCase();
      const matchesScope = (doc) =>
        (!filters.term || !doc.term || doc.term === filters.term || doc.term === termLabel) &&
        (!filters.examType || !doc.examType || doc.examType === filters.examType || doc.examType === examTypeLabel);

      setStudents(list);
      setVisibleCount(PAGE_SIZE); setSearch("");
      const init = {};
      list.forEach((s) => {
        const sid = String(s.value || "");
        const adm = norm(s.admissionNo);
        const sName = norm(s.studentName || s.label);
        const matchesStudent = (r) =>
          (sid && r.studentId && String(r.studentId) === sid) ||
          (adm && norm(r.admissionNo) === adm) ||
          (sName && norm(r.studentName) === sName);
        const cells = {};
        subjects.forEach((sub) => {
          const targetSub = norm(sub);
          let best = null;
          const consider = (text, ts) => {
            const clean = String(text || "").trim();
            if (!clean) return;
            const time = ts ? new Date(ts).getTime() || 0 : 0;
            if (!best || time >= best.time) best = { text: clean, time };
          };
          allDocs.forEach((doc) => {
            const classOk = !doc.className || doc.className === filters.className || doc.className === classLabel;
            const secOk = !doc.section || doc.section === filters.section;
            if (!classOk || !secOk || !matchesScope(doc)) return;
            (doc.remarks || []).forEach((r) => {
              if (norm(r.subject) === targetSub && matchesStudent(r)) consider(r.remark, doc.updatedAt || doc.createdAt);
            });
          });
          singleDocs.forEach((r) => {
            if (norm(r.subject) === targetSub && matchesStudent(r) && matchesScope(r)) {
              consider(r.remark, r.updatedAt || r.createdAt);
            }
          });
          cells[sub] = best?.text || "";
        });
        init[s.value] = cells;
      });
      setGrid(init);
    } catch (e) { setSubmitError(typeof e === "string" ? e : "Unable to load students"); }
    finally { setStudentsLoading(false); }
  };

  const setRemark = (sid, subject, val) => setGrid((p) => ({ ...p, [sid]: { ...(p[sid] || {}), [subject]: val } }));

  const downloadTemplate = () => {
    const clsLabel = optionList("classes").find((c) => c.value === filters.className)?.label || filters.className || "";
    downloadExamTemplate({ kind: "remarks", className: clsLabel, section: filters.section, examName: filters.examName, examType: filters.examType, term: filters.term });
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setSubmitError(""); setSubmitMsg("");
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
      const mapped = rows
        .filter((r) => r["Admission NO"] || r.Name)
        .flatMap((r) => {
          const name = String(r.Name || "").trim();
          const adm = String(r["Admission NO"] || "");
          const roll = String(r["Roll No"] || "");
          return Object.keys(r)
            .filter((k) => !["S.No", "Admission NO", "Roll No", "Name", "REMARKS", "Remark", "remark"].includes(k) && String(r[k]).trim() !== "")
            .map((k) => ({ studentName: name, admissionNo: adm, rollNumber: roll, subject: k, remark: String(r[k]) }));
        });
      if (!mapped.length) { setSubmitError("No remarks found in file"); return; }
      const res = await reduxDispatch(importExamRemarks({ ...filters, rows: mapped })).unwrap();
      setSubmitMsg(res?.message || `Imported ${mapped.length} remarks`);
      reduxDispatch(fetchExam(RESOURCE));
      reduxDispatch(fetchExam("subject-remarks"));
    } catch (err) { setSubmitError(typeof err === "string" ? err : "Unable to import file"); }
  };

  const submitGrid = async () => {
    setSubmitError(""); setSubmitMsg("");
    const rows = [];
    students.forEach((s) => {
      Object.entries(grid[s.value] || {}).forEach(([subject, remark]) => {
        if (!remark || !String(remark).trim()) return;
        rows.push({
          studentId: s.value,
          studentName: s.studentName || s.label,
          admissionNo: s.admissionNo,
          rollNumber: s.rollNumber,
          subject,
          remark: String(remark).trim(),
        });
      });
    });
    if (!rows.length) { setSubmitError("Enter at least one remark"); return; }
    try {
      const res = await reduxDispatch(importExamRemarks({ ...filters, rows })).unwrap();
      setSubmitMsg(res?.message || "Remarks saved");
      reduxDispatch(fetchExam(RESOURCE));
      reduxDispatch(fetchExam("subject-remarks"));
    } catch (e) { setSubmitError(typeof e === "string" ? e : "Unable to save remarks"); }
  };

  return (
    <>
      <ExamPageShell title="Subject Remarks (All)" description="Term/exam-wise remarks for every subject — grid entry or Excel upload." onRefresh={refresh}>
        {/* animated colour strip */}
        <Box sx={{ height: 3, borderRadius: "2px", mb: 1.5, background: RAINBOW, backgroundSize: "200% 100%", animation: `${flow} 6s linear infinite` }} />

        {/* FILTERS */}
        <Card elevation={0} sx={cardSx(C.brand, 0)}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Box sx={{
              display: "grid", gap: 1.25, alignItems: "center", p: 1, borderRadius: R,
              gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, minmax(170px, 1fr)) 140px" },
              border: "1px solid transparent",
              background: `linear-gradient(#fff, #fff) padding-box, linear-gradient(90deg, ${C.brand}, ${C.orange}, ${C.violet}, ${C.blue}) border-box`,
              boxShadow: "0 8px 20px -16px rgba(225,29,72,.5)",
            }}>
              <FilterSelect color={C.blue} label="Class *" required value={filters.className} onChange={setF("className")} options={optionList("classes")} />
              <FilterSelect color={C.violet} label="Section *" required value={filters.section} onChange={setF("section")} options={optionList("sections")} />
              <FilterSelect color={C.amber} label="Term" value={filters.term} onChange={setF("term")} options={optionList("terms")} />
              <FilterSelect color={C.orange} label="Exam Type" value={filters.examType} onChange={setF("examType")} options={optionList("examTypes")} />
              <Button fullWidth size="small" variant="contained" disableElevation onClick={loadStudents} disabled={studentsLoading}
                startIcon={<People sx={{ fontSize: 14 }} />} sx={{ ...solidBtn(`linear-gradient(135deg, ${C.teal}, #0f766e)`), height: 32, fontSize: 11, gridColumn: { xs: "1 / -1", md: "auto" } }}>{studentsLoading ? "Loading…" : "Load Students"}</Button>
            </Box>
            {examSystem ? (
              <Typography sx={{ fontSize: 10.5, color: C.muted, mt: 1, borderLeft: `3px solid ${C.orange}`, pl: 1, animation: `${alertIn} .3s ${EASE}` }}>
                Exam System: {examSystem.className} — {subjects.length} subject(s)
              </Typography>
            ) : null}
            {submitError ? <Alert severity="error" sx={alertSx}>{submitError}</Alert> : null}
            {submitMsg ? <Alert severity="success" sx={alertSx}>{submitMsg}</Alert> : null}
          </CardContent>
        </Card>

        {students.length ? (
          <>
            {/* STATS */}
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.5, mb: 1.5 }}>
              <Stat color={C.blue} icon={<People sx={{ fontSize: 17 }} />} value={students.length} label="Students" delay={1} />
              <Stat color={C.green} icon={<MenuBook sx={{ fontSize: 17 }} />} value={subjects.length} label="Subjects" delay={2} />
              <Stat color={C.amber} icon={<EditNote sx={{ fontSize: 17 }} />} value={filledCount} label="Remarks filled" delay={3} />
            </Box>

            {/* GRID */}
            <Card elevation={0} sx={{ ...cardSx(C.violet, 4), overflow: "auto" }}>
              <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }} flexWrap="wrap" useFlexGap>
                  <Button size="small" variant="outlined" startIcon={<Download sx={{ fontSize: 14 }} />} onClick={downloadTemplate} sx={ghostBtn(C.blue)}>Download Template</Button>
                  <Button size="small" variant="outlined" startIcon={<CloudUpload sx={{ fontSize: 14 }} />} onClick={() => fileRef.current?.click()} sx={ghostBtn(C.teal)}>Upload from Excel</Button>
                  <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={onFile} />
                  <Button size="small" variant="contained" disableElevation startIcon={<Save sx={{ fontSize: 14 }} />} onClick={submitGrid} sx={solidBtn()}>Submit Remarks</Button>
                </Stack>
                <Grid container spacing={1} sx={{ mb: 1 }} alignItems="center">
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth size="small" placeholder="Search roll no / username / name…" value={search}
                      onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }}
                      InputProps={{ startAdornment: <Search sx={{ fontSize: 15, color: C.brand, mr: 0.75 }} /> }}
                      sx={fieldSx}
                    />
                  </Grid>
                </Grid>
                <Box sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto" }}>
                  <Table size="small" sx={{ "& .MuiTableCell-root": { fontSize: 11, py: 0.6, borderBottomColor: "#eef2f7" } }}>
                    <TableHead>
                      <TableRow sx={{ background: `linear-gradient(90deg, ${C.brand}, #ef4444 45%, ${C.orange})` }}>
                        <TableCell sx={headCell}>Roll No</TableCell>
                        <TableCell sx={headCell}>Username</TableCell>
                        <TableCell sx={headCell}>Name</TableCell>
                        <TableCell sx={headCell}>Adm No</TableCell>
                        <TableCell sx={headCell}>Section</TableCell>
                        {subjects.map((s) => <TableCell key={s} sx={{ ...headCell, whiteSpace: "nowrap", minWidth: 140 }}>{s}</TableCell>)}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredStudents.slice(0, visibleCount).map((s, i) => (
                        <TableRow
                          key={s.value} hover
                          sx={{
                            animation: `${rowIn} .35s ${EASE} ${Math.min(i, 12) * 30}ms backwards`,
                            transition: "background-color .2s ease, box-shadow .2s ease",
                            "&:nth-of-type(even)": { backgroundColor: "#fffafb" },
                            "&:hover": { backgroundColor: "#fff1f3 !important", boxShadow: `inset 3px 0 0 ${C.brand}` },
                          }}
                        >
                          <TableCell sx={{ color: C.brand, fontWeight: 700 }}>{s.rollNumber}</TableCell>
                          <TableCell>{s.username || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: C.ink }}>{s.studentName || s.label}</TableCell>
                          <TableCell>{s.admissionNo}</TableCell>
                          <TableCell>{s.section || filters.section || "-"}</TableCell>
                          {subjects.map((sub) => (
                            <TableCell key={sub}>
                              <TextField size="small" placeholder="Enter remarks" value={grid[s.value]?.[sub] ?? ""}
                                onChange={(e) => setRemark(s.value, sub, e.target.value)}
                                sx={{
                                  ...fieldSx, minWidth: 130,
                                  "& .MuiInputBase-root": { ...fieldSx["& .MuiInputBase-root"], background: grid[s.value]?.[sub] ? "#ecfdf5" : "#fff7f8" },
                                }} />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
                {filteredStudents.length > visibleCount ? (
                  <Stack direction="row" justifyContent="center" sx={{ mt: 1.25 }}>
                    <Button size="small" variant="outlined" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)} sx={ghostBtn(C.violet)}>
                      Load More ({filteredStudents.length - visibleCount} remaining)
                    </Button>
                  </Stack>
                ) : null}
              </CardContent>
            </Card>
          </>
        ) : null}

      </ExamPageShell>
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}