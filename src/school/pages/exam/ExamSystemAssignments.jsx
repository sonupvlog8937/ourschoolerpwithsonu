import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { keyframes } from "@mui/system";
import {
  Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, IconButton, MenuItem, Stack, Switch, Tab, Tabs, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, DeleteOutline, Save } from "@mui/icons-material";

const SUBJECT_TYPES = ["Core", "Optional", "Additional"];

/* ---------- Theme: every tab has its own colour (exposed as CSS variables) ---------- */
const TABS = [
  { key: "classes", name: "Class", accent: "#ea580c", dark: "#9a3412", soft: "#fff1e6" },
  { key: "subjects", name: "Subject", accent: "#2563eb", dark: "#1e40af", soft: "#e8f0ff" },
  { key: "terms", name: "Term", accent: "#7c3aed", dark: "#5b21b6", soft: "#f1eaff" },
  { key: "examTypes", name: "Exam Type", accent: "#059669", dark: "#065f46", soft: "#e3f8ef" },
  { key: "areas", name: "Grading Area", accent: "#db2777", dark: "#9d174d", soft: "#fde8f2" },
];
const RADIUS = "3px"; // small, near-square corners everywhere

/* ---------- Animations ---------- */
const popIn = keyframes`
  from { opacity: 0; transform: translateY(14px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;
const fadeSlide = keyframes`
  from { opacity: 0; transform: translateX(14px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const flow = keyframes`
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
`;
const alertIn = keyframes`
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

const fieldSx = {
  "& .MuiInputBase-root": {
    fontSize: 11.5, borderRadius: RADIUS, background: "#fff",
    transition: `box-shadow .25s ${EASE}, background .25s ${EASE}`,
  },
  "& .MuiInputBase-root:hover": { background: "var(--accent-soft)" },
  "& .MuiInputBase-root.Mui-focused": { background: "#fff", boxShadow: "0 0 0 3px var(--accent-soft)" },
  "& .MuiInputLabel-root": { fontSize: 11.5, transition: "color .25s" },
  "& .MuiInputLabel-root.Mui-focused": { color: "var(--accent)" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ea", transition: "border-color .25s" },
  "& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--accent)" },
  "& .MuiInputBase-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--accent)", borderWidth: 1 },
  "& .MuiInputBase-input": { fontSize: 11.5 },
};
const switchSx = {
  "& .MuiSwitch-switchBase.Mui-checked": { color: "var(--accent)" },
  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "var(--accent)", opacity: 0.55 },
  "& .MuiSwitch-thumb, & .MuiSwitch-track": { transition: `all .25s ${EASE}` },
  "& .MuiSwitch-track": { borderRadius: "3px" },
  "& .MuiSwitch-thumb": { borderRadius: "3px" },
};
const addBtnSx = (min) => ({
  minWidth: min, textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: RADIUS,
  background: "linear-gradient(135deg, var(--accent), var(--accent-dark))",
  boxShadow: "0 2px 6px rgba(0,0,0,.15)",
  transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}, filter .2s`,
  "&:hover": { transform: "translateY(-1px)", boxShadow: "0 6px 14px rgba(0,0,0,.22)", filter: "brightness(1.08)" },
  "&:active": { transform: "translateY(0) scale(0.98)" },
  "& .MuiButton-startIcon svg": { transition: "transform .3s" },
  "&:hover .MuiButton-startIcon svg": { transform: "rotate(90deg)" },
});
const rowSx = (index) => ({
  animation: `${rowIn} .35s ${EASE} both`,
  animationDelay: `${Math.min(index, 12) * 35}ms`,
  transition: `background .2s ${EASE}`,
  "&:hover": { background: "var(--accent-soft)" },
  "& td": { borderBottom: "1px solid #eef2f7", py: 0.8 },
});
const iconBtnSx = {
  color: "#e11d48", borderRadius: RADIUS, transition: `all .2s ${EASE}`,
  "&:hover": { background: "#ffe4e6", transform: "scale(1.12) rotate(-6deg)" },
};

const toOptions = (items = []) => items.map((item) => typeof item === "string" ? { value: item, label: item } : item);
const normalizeSubjects = (subjects = []) => {
  const unique = new Map();
  subjects.forEach((subject) => {
    const shared = { ...subject };
    delete shared.classId;
    delete shared.className;
    delete shared.examType;
    const subjectName = shared.subjectName || shared.subject || "";
    const key = String(shared.subjectId || subjectName).toLowerCase();
    if (key && !unique.has(key)) unique.set(key, { ...shared, subjectName, type: shared.type || "Core" });
  });
  return [...unique.values()];
};

function SelectField({ label, value, onChange, options, sx }) {
  return (
    <TextField
      select size="small" fullWidth label={label} value={value} onChange={(event) => onChange(event.target.value)}
      SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: RADIUS, boxShadow: "0 8px 24px rgba(15,23,42,.15)" } } } }}
      sx={{ ...fieldSx, ...sx }}
    >
      {toOptions(options).map((option) => (
        <MenuItem
          key={option.value} value={option.value}
          sx={{ fontSize: 11.5, minHeight: 32, transition: "all .15s", "&:hover": { background: "var(--accent-soft)", paddingLeft: "20px" }, "&.Mui-selected": { background: "var(--accent-soft)", fontWeight: 700, color: "var(--accent-dark)" } }}
        >
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
SelectField.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func, options: PropTypes.array, sx: PropTypes.object };

function AssignmentTable({ headers, rows, renderRow, empty }) {
  return (
    <Box sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid var(--accent)", borderRadius: RADIUS, overflowX: "auto", mt: 1.5, background: "#fff", boxShadow: "0 2px 10px rgba(15,23,42,.05)" }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ background: "linear-gradient(90deg, var(--accent-soft), #ffffff)" }}>
            {headers.map((header) => (
              <TableCell key={header} sx={{ fontSize: 10, fontWeight: 800, letterSpacing: ".06em", color: "var(--accent-dark)", textTransform: "uppercase", whiteSpace: "nowrap", py: 1 }}>{header}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length
            ? rows.map(renderRow)
            : <TableRow><TableCell colSpan={headers.length} align="center" sx={{ py: 3.5, color: "#94a3b8", fontSize: 11, animation: `${rowIn} .4s ${EASE}` }}>{empty}</TableCell></TableRow>}
        </TableBody>
      </Table>
    </Box>
  );
}
AssignmentTable.propTypes = { headers: PropTypes.array, rows: PropTypes.array, renderRow: PropTypes.func, empty: PropTypes.string };

export default function ExamSystemAssignments({ open, record, options, saving, onClose, onSave, initialTab = 0 }) {
  const [tab, setTab] = useState(initialTab);
  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);
  const [rows, setRows] = useState({ classes: [], subjects: [], terms: [], examTypes: [], areas: [] });
  const [draft, setDraft] = useState({ className: "", section: "", subjectName: "", type: "Core", examType: "", maxMarks: 100, passMarks: 33, term: "", termName: "", examTypeName: "", appShow: false, weightage: 0, order: 1, area: "" });
  const [formError, setFormError] = useState("");
  const [removedCombos, setRemovedCombos] = useState(() => new Set());

  useEffect(() => {
    if (!record) return;
    setDraft({ className: "", section: "", subjectName: "", type: "Core", examType: "", maxMarks: 100, passMarks: 33, term: "", termName: "", examTypeName: "", appShow: false, weightage: 0, order: 1, area: "" });
    setRows({
      classes: record.classAssignments?.length ? record.classAssignments : (record.className ? [{ className: record.className, section: record.section || "" }] : []),
      subjects: normalizeSubjects(record.subjectAssignments?.length ? record.subjectAssignments : record.subjects || []),
      terms: record.termAssignments?.length ? record.termAssignments.map((item) => ({ term: item.term, appShow: Boolean(item.appShow), enabled: item.enabled !== false })) : (record.term ? [{ term: record.term, appShow: false, enabled: true }] : []),
      examTypes: record.examTypeAssignments?.length ? record.examTypeAssignments : (record.examType ? [{ term: record.term || "", examType: record.examType, weightage: 0, appShow: false, order: 1 }] : []),
      areas: record.coScholasticAssignments?.length ? record.coScholasticAssignments : [],
    });
    setTab(0);
    setFormError("");
    setRemovedCombos(new Set());
  }, [record, open]);

  const subjectOptions = useMemo(() => {
    const allOptions = toOptions(options.subjects || []).map((option) => ({ ...option, value: option.id || option.value }));
    const selectedClasses = rows.classes.filter((item) => item.enabled !== false).map((item) => {
      if (item.classId) return String(item.classId);
      return String(toOptions(options.classes || []).find((option) => option.label === item.className)?.value || "");
    }).filter(Boolean);
    // No class selected → show all subjects. With classes → subjects mapped to every
    // selected class; subjects with no class mapping are treated as global and always shown.
    const applicable = !selectedClasses.length
      ? allOptions
      : allOptions.filter((option) => {
          const classIds = option.classIds || [];
          return classIds.length === 0 || selectedClasses.every((classId) => classIds.includes(classId));
        });
    const existing = rows.subjects.map((subject) => {
      const option = allOptions.find((item) => item.id === subject.subjectId || item.label === subject.subjectName);
      return option || { value: subject.subjectId || subject.subjectName, id: subject.subjectId, label: subject.subjectName };
    });
    return [...new Map([...applicable, ...existing].map((option) => [String(option.id || option.value), option])).values()];
  }, [options.subjects, options.classes, rows.classes, rows.subjects]);
  const areaOptions = useMemo(() => toOptions(options.areas || []), [options.areas]);
  // Grading Area dropdown: areas from Exam → Co-Scholastic Area (+ any legacy custom names already saved)
  const areaFieldOptions = useMemo(() => {
    const known = new Set(areaOptions.map((option) => String(option.value)));
    const extras = rows.areas
      .map((item) => item.area)
      .filter((area) => area && !known.has(String(area)))
      .map((area) => ({ value: area, label: area }));
    return [...areaOptions, ...extras];
  }, [areaOptions, rows.areas]);
  // Exam Term dropdown: terms created in Exam → Exam Terms (+ any legacy custom names already saved)
  const termFieldOptions = useMemo(() => {
    const base = toOptions(options.terms || []).map((option) => ({ value: option.value, label: option.value }));
    const known = new Set(base.map((option) => String(option.value)));
    const extras = rows.terms
      .map((item) => item.term)
      .filter((term) => term && !known.has(String(term)))
      .map((term) => ({ value: term, label: term }));
    return [...base, ...extras];
  }, [options.terms, rows.terms]);
  const examTypeOptions = useMemo(() => {
    const base = toOptions(options.examTypes || []);
    const known = new Set(base.map((option) => String(option.value)));
    const extras = rows.examTypes
      .map((item) => item.examType)
      .filter((name) => name && !known.has(String(name)))
      .map((name) => ({ value: name, label: name }));
    return [...base, ...extras];
  }, [options.examTypes, rows.examTypes]);
  // Exam types defined in Exam → Exam Type (master list used for auto-fill)
  const examTypeMasterOptions = useMemo(
    () => toOptions(options.examTypes || []).filter((option) => option.value),
    [options.examTypes]
  );
  // Weightage comes from the exam type's Common Type (Exam → Exam Common Type)
  const examTypeWeightageMap = useMemo(() => {
    const commons = toOptions(options.commonTypes || []);
    const map = {};
    examTypeMasterOptions.forEach((option) => {
      const common = commons.find((item) => item.value === option.commonType || item.label === option.commonType);
      map[option.value] = Number(common?.weightage) || 0;
    });
    return map;
  }, [examTypeMasterOptions, options.commonTypes]);

  // Auto-fill: for every enabled exam term, add all exam types from the master list.
  // Existing rows keep their weightage/appShow/order edits; deleted combos stay deleted.
  useEffect(() => {
    setRows((current) => {
      const terms = current.terms.filter((item) => item.enabled !== false).map((item) => item.term).filter(Boolean);
      if (!terms.length || !examTypeMasterOptions.length) return current;
      const existing = new Set(current.examTypes.map((item) => `${item.term}|${item.examType}`));
      const additions = [];
      terms.forEach((term) => {
        const termOrderStart = current.examTypes.filter((item) => item.term === term).length;
        let order = termOrderStart;
        examTypeMasterOptions.forEach((option) => {
          const key = `${term}|${option.value}`;
          if (!existing.has(key) && !removedCombos.has(key)) {
            order += 1;
            additions.push({ term, examType: option.value, weightage: examTypeWeightageMap[option.value] || 0, appShow: false, order, enabled: true });
          }
        });
      });
      // Backfill: rows with empty/0 weightage get the weightage from their exam type's common type
      const synced = current.examTypes.map((item) => {
        const mapped = examTypeWeightageMap[item.examType] || 0;
        const hasWeight = Number(item.weightage) > 0;
        return !hasWeight && mapped > 0 ? { ...item, weightage: mapped } : item;
      });
      const weightageChanged = synced.some((item, index) => item !== current.examTypes[index]);
      const nextExamTypes = additions.length ? [...synced, ...additions] : synced;
      return additions.length || weightageChanged ? { ...current, examTypes: nextExamTypes } : current;
    });
  }, [rows.terms, examTypeMasterOptions, examTypeWeightageMap, removedCombos]);

  const overWeightedTerms = useMemo(() => {
    const totals = rows.examTypes.reduce((result, item) => ({ ...result, [item.term]: (result[item.term] || 0) + (Number(item.weightage) || 0) }), {});
    return Object.entries(totals).filter(([, total]) => total > 100).map(([term]) => term);
  }, [rows.examTypes]);
  const set = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }));
  const updateRow = (key, index, changes) => setRows((current) => ({
    ...current,
    [key]: current[key].map((item, rowIndex) => rowIndex === index ? { ...item, ...changes } : item),
  }));
  const removeRow = (key, index) => setRows((current) => ({ ...current, [key]: current[key].filter((_, rowIndex) => rowIndex !== index) }));
  const removeButton = (key, index, label) => (
    <Tooltip title={`Remove ${label}`} arrow><IconButton size="small" aria-label={`Remove ${label}`} onClick={() => removeRow(key, index)} sx={iconBtnSx}><DeleteOutline fontSize="small" /></IconButton></Tooltip>
  );
  const addRow = (key, item, duplicate) => {
    setFormError("");
    if (!item || duplicate) { setFormError(duplicate ? "This assignment already exists." : "Enter or choose a value before adding it."); return; }
    if (key === "subjects" && (item.maxMarks < 0 || item.passMarks < 0 || item.passMarks > item.maxMarks)) {
      setFormError("Pass marks must be between zero and the maximum marks.");
      return;
    }
    if (key === "examTypes" && (item.weightage < 0 || item.weightage > 100 || item.order < 1)) {
      setFormError("Weightage must be 0–100% and display order must be at least 1.");
      return;
    }
    setRows((current) => ({ ...current, [key]: [...current[key], item] }));
  };
  const save = () => {
    setFormError("");
    const hasDuplicates = (items, keyFor) => new Set(items.map((item) => keyFor(item).toLowerCase())).size !== items.length;
    if (hasDuplicates(rows.classes, (item) => `${item.classId || item.className}|${item.section || ""}`)) { setFormError("A class and section can only be assigned once."); setTab(0); return; }
    if (hasDuplicates(rows.subjects, (item) => item.subjectId || item.subjectName)) { setFormError("A subject can only be assigned once."); setTab(1); return; }
    if (hasDuplicates(rows.terms, (item) => item.term || "")) { setFormError("Term names must be unique within an Exam System."); setTab(2); return; }
    if (hasDuplicates(rows.examTypes, (item) => `${item.term}|${item.examType || ""}`)) { setFormError("Exam Type names must be unique within each term."); setTab(3); return; }
    if (hasDuplicates(rows.areas, (item) => `${item.area}|${item.category || ""}`)) { setFormError("Grading area and category combinations must be unique."); setTab(4); return; }
    if (rows.terms.some((item) => !item.term?.trim())) { setFormError("Every term needs a name."); setTab(2); return; }
    if (rows.examTypes.some((item) => !item.examType?.trim() || !item.term?.trim() || Number(item.weightage) < 0 || Number(item.weightage) > 100 || Number(item.order) < 1)) {
      setFormError("Every exam type needs a term and name, with weightage 0–100% and order at least 1."); setTab(3); return;
    }
    if (rows.subjects.some((item) => !item.subjectName?.trim() || Number(item.maxMarks) < 0 || Number(item.passMarks) < 0 || Number(item.passMarks) > Number(item.maxMarks))) {
      setFormError("Subjects need a name, and pass marks must be between zero and maximum marks."); setTab(1); return;
    }
    if (rows.areas.some((item) => !item.area?.trim())) { setFormError("Every grading area needs a name."); setTab(4); return; }
    const subjectAssignments = rows.subjects.map((subject) => ({
      subjectId: subject.subjectId || null,
      subjectName: subject.subjectName,
      type: subject.type || "Core",
      maxMarks: Number(subject.maxMarks) || 0,
      passMarks: Number(subject.passMarks) || 0,
      enabled: subject.enabled !== false,
    }));
    const subjects = subjectAssignments.filter((subject) => subject.enabled).map(({ subjectName, maxMarks, passMarks }) => ({ subjectName, maxMarks, passMarks }));
    onSave({
      ...record,
      classAssignments: rows.classes,
      subjectAssignments,
      termAssignments: rows.terms.map(({ term, appShow, enabled }) => ({ term, appShow: Boolean(appShow), enabled: enabled !== false })),
      examTypeAssignments: rows.examTypes.map(({ term, examType, weightage, appShow, order, enabled }) => ({
        term, examType, weightage: Number(weightage) || 0, appShow: Boolean(appShow), order: Number(order) || 1, enabled: enabled !== false,
      })),
      coScholasticAssignments: rows.areas,
      className: rows.classes[0]?.className || "",
      section: rows.classes[0]?.section || "",
      subjects,
    });
    onClose();
  };

  const draftField = (key, label, type = "text", sx = {}) => (
    <TextField size="small" label={label} type={type} value={draft[key]} onChange={(event) => set(key)(event.target.value)} sx={{ ...fieldSx, ...sx }} />
  );
  const showInApp = (label) => (
    <FormControlLabel
      control={<Checkbox checked={draft.appShow} onChange={(event) => set("appShow")(event.target.checked)} size="small" sx={{ color: "#94a3b8", "&.Mui-checked": { color: "var(--accent)" }, borderRadius: RADIUS }} />}
      label={<Typography sx={{ fontSize: 11 }}>{label}</Typography>}
    />
  );

  const theme = TABS[tab];
  const counts = [rows.classes.length, rows.subjects.length, rows.terms.length, rows.examTypes.length, rows.areas.length];

  return (
    <Dialog
      open={open} onClose={onClose} fullWidth maxWidth="lg"
      PaperProps={{ sx: { borderRadius: "3px", overflow: "hidden", animation: `${popIn} .4s ${EASE}`, boxShadow: "0 24px 60px rgba(15,23,42,.28)" } }}
    >
      {/* animated rainbow strip */}
      <Box sx={{ height: 4, background: "linear-gradient(90deg,#ea580c,#f59e0b,#16a34a,#0d9488,#2563eb,#7c3aed,#db2777,#ea580c)", backgroundSize: "200% 100%", animation: `${flow} 6s linear infinite` }} />
      <DialogTitle sx={{ py: 1.3, fontSize: 13, fontWeight: 800, color: "#1e293b", background: `linear-gradient(90deg, ${theme.soft}, #ffffff 70%)`, transition: "background .4s" }}>
        Configure {record?.name || record?.className || "Exam System"}
        <Typography sx={{ mt: 0.3, fontSize: 10.5, color: "#64748b" }}>Set up class, subject, term, exam-type and co-scholastic assignments.</Typography>
      </DialogTitle>

      <DialogContent
        dividers
        style={{ "--accent": theme.accent, "--accent-dark": theme.dark, "--accent-soft": theme.soft }}
        sx={{ p: { xs: 1.5, sm: 2.5 }, background: "#fbfcfe", transition: "background .4s" }}
      >
        {formError ? <Alert severity="warning" sx={{ mb: 1.5, fontSize: 11, borderRadius: RADIUS, animation: `${alertIn} .3s ${EASE}` }}>{formError}</Alert> : null}

        <Tabs
          value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" scrollButtons="auto"
          sx={{
            borderBottom: "1px solid #e2e8f0", mb: 2, minHeight: 40,
            "& .MuiTab-root": { minHeight: 40, fontSize: 11, fontWeight: 700, textTransform: "none", borderRadius: `${RADIUS} ${RADIUS} 0 0`, transition: `all .25s ${EASE}`, "&:hover": { background: "var(--accent-soft)" } },
            "& .Mui-selected": { color: "var(--accent) !important", background: "var(--accent-soft)" },
            "& .MuiTabs-indicator": { backgroundColor: "var(--accent)", height: 3, transition: `all .35s ${EASE}` },
          }}
        >
          {TABS.map((item, index) => (
            <Tab
              key={item.key} value={index}
              label={
                <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.8 }}>
                  {item.name}
                  <Box component="span" sx={{ minWidth: 18, px: 0.6, fontSize: 10, lineHeight: "17px", fontWeight: 800, color: "#fff", background: item.accent, borderRadius: "2px", textAlign: "center", transition: "transform .25s", transform: tab === index ? "scale(1.12)" : "scale(1)" }}>{counts[index]}</Box>
                </Box>
              }
            />
          ))}
        </Tabs>

        {/* key={tab} remounts the panel so every tab change plays the slide-in animation */}
        <Box key={tab} sx={{ animation: `${fadeSlide} .35s ${EASE}` }}>
          {tab === 0 ? <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="stretch">
              <SelectField label="Class" value={draft.className} onChange={set("className")} options={options.classes || []} />
              <SelectField label="Section" value={draft.section} onChange={set("section")} options={options.sections || []} />
              <Button variant="contained" disableElevation startIcon={<Add />} onClick={() => {
                const classOption = toOptions(options.classes || []).find((option) => option.value === draft.className);
                const sectionOption = toOptions(options.sections || []).find((option) => option.value === draft.section);
                addRow("classes", classOption ? { classId: classOption.value, className: classOption.label, sectionId: sectionOption?.id || null, section: draft.section, enabled: true } : null,
                  rows.classes.some((item) => (item.classId || item.className) === (classOption?.value || classOption?.label) && item.section === draft.section));
              }} sx={addBtnSx(112)}>Add Class</Button>
            </Stack>
            <AssignmentTable headers={["Class", "Section", "Enabled", "Action"]} rows={rows.classes} empty="No classes assigned yet." renderRow={(row, index) => <TableRow key={`${row.className}-${row.section}-${index}`} sx={rowSx(index)}>
              <TableCell><SelectField label="Class" value={toOptions(options.classes || []).find((option) => option.value === row.classId || option.label === row.className)?.value || row.className || ""} onChange={(value) => { const selected = toOptions(options.classes || []).find((option) => option.value === value); updateRow("classes", index, { classId: selected?.value || null, className: selected?.label || value }); }} options={options.classes || []} sx={{ minWidth: 130 }} /></TableCell>
              <TableCell><SelectField label="Section" value={row.section || ""} onChange={(value) => { const selected = toOptions(options.sections || []).find((option) => option.value === value); updateRow("classes", index, { section: value, sectionId: selected?.id || null }); }} options={[{ value: "", label: "All sections" }, ...(options.sections || [])]} sx={{ minWidth: 130 }} /></TableCell>
              <TableCell><Switch size="small" sx={switchSx} checked={row.enabled !== false} onChange={(event) => updateRow("classes", index, { enabled: event.target.checked })} inputProps={{ "aria-label": `Enable ${row.className}` }} /></TableCell>
              <TableCell>{removeButton("classes", index, "class")}</TableCell>
            </TableRow>} />
          </> : null}

          {tab === 1 ? <>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1} alignItems="stretch">
              <SelectField label="Subject" value={draft.subjectName} onChange={set("subjectName")} options={subjectOptions} />
              <SelectField label="Subject Type" value={draft.type} onChange={set("type")} options={SUBJECT_TYPES} />
              {draftField("maxMarks", "Max marks", "number", { maxWidth: 120 })}
              {draftField("passMarks", "Pass marks", "number", { maxWidth: 120 })}
              <Button variant="contained" disableElevation startIcon={<Add />} onClick={() => {
                const subjectOption = subjectOptions.find((option) => option.value === draft.subjectName);
                const subjectName = subjectOption?.label || draft.subjectName;
                addRow("subjects", subjectOption ? { subjectId: subjectOption.id || subjectOption.value, subjectName, type: draft.type, maxMarks: Number(draft.maxMarks) || 0, passMarks: Number(draft.passMarks) || 0, enabled: true } : null,
                  rows.subjects.some((item) => (item.subjectId || item.subjectName) === (subjectOption?.id || subjectOption?.value)));
              }} sx={addBtnSx(122)}>Add Subject</Button>
            </Stack>
            <AssignmentTable headers={["Subject", "Type", "Max", "Pass", "Enabled", "Action"]} rows={rows.subjects} empty="No subjects assigned yet." renderRow={(row, index) => <TableRow key={`${row.subjectName}-${index}`} sx={rowSx(index)}>
              <TableCell><SelectField label="Subject" value={subjectOptions.find((option) => option.id === row.subjectId || option.label === row.subjectName)?.value || row.subjectName || ""} onChange={(value) => { const selected = subjectOptions.find((option) => option.value === value); updateRow("subjects", index, { subjectName: selected?.label || value, subjectId: selected?.id || selected?.value || null }); }} options={subjectOptions} sx={{ minWidth: 150 }} /></TableCell>
              <TableCell><SelectField label="Type" value={row.type || "Core"} onChange={(value) => updateRow("subjects", index, { type: value })} options={SUBJECT_TYPES} sx={{ minWidth: 105 }} /></TableCell>
              <TableCell><TextField size="small" type="number" inputProps={{ min: 0 }} value={row.maxMarks ?? 100} onChange={(event) => setRows((current) => ({ ...current, subjects: current.subjects.map((item, rowIndex) => rowIndex === index ? { ...item, maxMarks: event.target.value } : item) }))} sx={{ ...fieldSx, width: 82 }} /></TableCell>
              <TableCell><TextField size="small" type="number" inputProps={{ min: 0, max: Number(row.maxMarks) || 0 }} value={row.passMarks ?? 33} onChange={(event) => setRows((current) => ({ ...current, subjects: current.subjects.map((item, rowIndex) => rowIndex === index ? { ...item, passMarks: event.target.value } : item) }))} sx={{ ...fieldSx, width: 82 }} /></TableCell>
              <TableCell><Switch size="small" sx={switchSx} checked={row.enabled !== false} onChange={(event) => updateRow("subjects", index, { enabled: event.target.checked })} inputProps={{ "aria-label": `Enable ${row.subjectName}` }} /></TableCell>
              <TableCell>{removeButton("subjects", index, "subject")}</TableCell>
            </TableRow>} />
            <Typography sx={{ mt: 1, fontSize: 10.5, color: "#64748b", borderLeft: "3px solid var(--accent)", pl: 1, py: 0.3 }}>Subjects are shared across the selected classes and limited to subjects assigned to every enabled class. Core subjects count toward the overall result; optional and additional subjects remain visible on report cards.</Typography>
          </> : null}

          {tab === 2 ? <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="stretch">
              <SelectField label="Exam Term" value={draft.term} onChange={set("term")} options={termFieldOptions} sx={{ minWidth: 220 }} />
              {showInApp("App Show")}
              <Button variant="contained" disableElevation startIcon={<Add />} onClick={() => {
                const selected = termFieldOptions.find((option) => option.value === draft.term);
                const term = selected?.value || draft.term;
                addRow("terms", term ? { term, appShow: Boolean(draft.appShow), enabled: true } : null,
                  rows.terms.some((item) => String(item.term) === String(term)));
              }} sx={addBtnSx(112)}>Add Term</Button>
            </Stack>
            <AssignmentTable headers={["Exam Term", "App Show", "Enabled", "Action"]} rows={rows.terms} empty="No exam terms configured yet." renderRow={(row, index) => <TableRow key={`${row.term}-${index}`} sx={rowSx(index)}>
              <TableCell><SelectField label="Exam Term" value={row.term || ""} onChange={(value) => updateRow("terms", index, { term: value })} options={termFieldOptions} sx={{ minWidth: 160 }} /></TableCell>
              <TableCell><Switch size="small" sx={switchSx} checked={Boolean(row.appShow)} onChange={(event) => updateRow("terms", index, { appShow: event.target.checked })} inputProps={{ "aria-label": `App show ${row.term}` }} /></TableCell>
              <TableCell><Switch size="small" sx={switchSx} checked={row.enabled !== false} onChange={(event) => updateRow("terms", index, { enabled: event.target.checked })} inputProps={{ "aria-label": `Enable ${row.term}` }} /></TableCell>
              <TableCell>{removeButton("terms", index, "term")}</TableCell>
            </TableRow>} />
          </> : null}

          {tab === 3 ? <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="stretch">
              <SelectField label="Exam Term" value={draft.term} onChange={set("term")} options={rows.terms.filter((item) => item.enabled !== false).map((item) => item.term)} />
              <SelectField label="Exam Type" value={draft.examTypeName} onChange={set("examTypeName")} options={examTypeOptions} />
              {draftField("weightage", "Weightage %", "number", { maxWidth: 140 })}
              {draftField("order", "Display order", "number", { maxWidth: 130 })}
              {showInApp("Show in app")}
              <Button variant="contained" disableElevation startIcon={<Add />} onClick={() => {
                const examType = draft.examTypeName;
                addRow("examTypes", draft.term && examType ? { term: draft.term, examType, weightage: Number(draft.weightage) || 0, appShow: Boolean(draft.appShow), order: Number(draft.order) || 1, enabled: true } : null,
                  rows.examTypes.some((item) => item.term === draft.term && item.examType.trim().toLowerCase() === examType.toLowerCase()));
              }} sx={addBtnSx(122)}>Add Type</Button>
            </Stack>
            {overWeightedTerms.length ? <Alert severity="warning" sx={{ mt: 1.5, fontSize: 11, borderRadius: RADIUS, animation: `${alertIn} .3s ${EASE}` }}>Combined weightage exceeds 100% for: {overWeightedTerms.join(", ")}.</Alert> : null}
            <AssignmentTable headers={["Exam Term", "Exam Type", "Weightage %", "Order", "App Show", "Action"]} rows={rows.examTypes} empty="No exam types configured yet." renderRow={(row, index) => <TableRow key={`${row.term}-${row.examType}-${index}`} sx={rowSx(index)}>
              <TableCell><SelectField label="Exam Term" value={row.term || ""} onChange={(value) => updateRow("examTypes", index, { term: value })} options={rows.terms.filter((item) => item.enabled !== false).map((item) => item.term)} sx={{ minWidth: 120 }} /></TableCell>
              <TableCell><SelectField label="Exam Type" value={row.examType || ""} onChange={(value) => updateRow("examTypes", index, { examType: value })} options={examTypeOptions} sx={{ minWidth: 140 }} /></TableCell>
              <TableCell><TextField size="small" type="number" inputProps={{ min: 0, max: 100 }} value={row.weightage ?? 0} onChange={(event) => updateRow("examTypes", index, { weightage: event.target.value })} sx={{ ...fieldSx, width: 90 }} /></TableCell>
              <TableCell><TextField size="small" type="number" inputProps={{ min: 1 }} value={row.order ?? index + 1} onChange={(event) => updateRow("examTypes", index, { order: event.target.value })} sx={{ ...fieldSx, width: 80 }} /></TableCell>
              <TableCell><Switch size="small" sx={switchSx} checked={Boolean(row.appShow)} onChange={(event) => updateRow("examTypes", index, { appShow: event.target.checked })} /></TableCell>
              <TableCell><Tooltip title="Remove exam type" arrow><IconButton size="small" aria-label="Remove exam type" onClick={() => {
                const target = rows.examTypes[index];
                if (target) setRemovedCombos((current) => new Set(current).add(`${target.term}|${target.examType}`));
                removeRow("examTypes", index);
              }} sx={iconBtnSx}><DeleteOutline fontSize="small" /></IconButton></Tooltip></TableCell>
            </TableRow>} />
          </> : null}

          {tab === 4 ? <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="stretch">
              <SelectField label="Grading Area" value={draft.area} onChange={set("area")} options={areaFieldOptions} sx={{ minWidth: 240 }} />
              <Button variant="contained" disableElevation startIcon={<Add />} onClick={() => {
                const areaOption = areaFieldOptions.find((option) => option.value === draft.area || option.label === draft.area);
                const area = areaOption?.label || draft.area;
                addRow("areas", area ? { areaId: areaOption?.id || null, area, enabled: true } : null,
                  rows.areas.some((item) => String(item.area).toLowerCase() === String(area).toLowerCase()));
              }} sx={addBtnSx(150)}>Add Area</Button>
            </Stack>
            <AssignmentTable headers={["Grading Area", "Enabled", "Action"]} rows={rows.areas} empty="No grading areas assigned yet." renderRow={(row, index) => <TableRow key={`${row.area}-${index}`} sx={rowSx(index)}>
              <TableCell><SelectField label="Grading Area" value={row.area || ""} onChange={(value) => { const selected = areaFieldOptions.find((option) => option.value === value || option.label === value); updateRow("areas", index, { area: value, areaId: selected?.id || null }); }} options={areaFieldOptions} sx={{ minWidth: 180 }} /></TableCell>
              <TableCell><Switch size="small" sx={switchSx} checked={row.enabled !== false} onChange={(event) => updateRow("areas", index, { enabled: event.target.checked })} inputProps={{ "aria-label": `Enable ${row.area}` }} /></TableCell>
              <TableCell>{removeButton("areas", index, "grading area")}</TableCell>
            </TableRow>} />
          </> : null}
        </Box>
      </DialogContent>

      <DialogActions
        style={{ "--accent": theme.accent, "--accent-dark": theme.dark, "--accent-soft": theme.soft }}
        sx={{ px: 2, py: 1.2, background: "#fff" }}
      >
        <Button onClick={onClose} sx={{ textTransform: "none", fontSize: 11.5, color: "#64748b", borderRadius: RADIUS, transition: "all .2s", "&:hover": { background: "#f1f5f9", color: "#0f172a" } }}>Cancel</Button>
        <Button variant="contained" disableElevation startIcon={<Save />} disabled={saving} onClick={save} sx={addBtnSx(0)}>Save assignments</Button>
      </DialogActions>
    </Dialog>
  );
}

ExamSystemAssignments.propTypes = {
  open: PropTypes.bool.isRequired,
  record: PropTypes.object,
  options: PropTypes.object,
  saving: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};