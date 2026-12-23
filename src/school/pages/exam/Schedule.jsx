import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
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
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  AutoAwesome as AutoAwesomeIcon,
  Ballot as BallotIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteOutlineIcon,
  EditOutlined as EditOutlinedIcon,
  EventNote as EventNoteIcon,
  InboxOutlined as InboxOutlinedIcon,
  Print as PrintIcon,
  RestartAlt as RestartAltIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";
import {
  autoScheduleExam,
  fetchExam,
  purgeExamMarks,
} from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";
import {
  DeleteConfirmDialog,
  ExamNotices,
  getCurrentAcademicSession,
  useExamResource,
} from "./examShared";
import testAssignmentApi from "./testAssignment/api";

/* ───────────── Constants ───────────── */

// Less-rounded, rectangular look everywhere
const RAD = "4px"; // cards, dialogs
const RAD_SM = "3px"; // buttons, inputs, chips
const SMOOTH = "all 0.18s ease";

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
  tag: "",
  tagTestId: "",
});

const blankMultiForm = () => ({
  examSystemId: "",
  classNames: [],
  sections: [],
  examTypes: [],
  subjects: [],
  date: "",
  gapBetweenExams: 1,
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
  startTime: "",
  endTime: "",
  duration: 180,
  examsGap: 1,
  maxMarks: 100,
  passingMarks: 33,
  seating: "",
  skipSundays: true,
  skipHolidays: true,
});

/* ───────────── Helpers ───────────── */

const calcDurationMins = (start, end) => {
  if (!start || !end) return "";
  const [sh, sm] = String(start).split(":").map(Number);
  const [eh, em] = String(end).split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return "";
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : "";
};

const addDaysToDateInput = (value, days) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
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

const parseTestTags = (value) => {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const formatTestTag = (value) => {
  const tags = Object.values(parseTestTags(value))
    .map((tag) => typeof tag === "string" ? tag : tag?.testCode || tag?.title)
    .filter(Boolean);
  return tags.length ? tags.join(", ") : value || "Tag Test";
};

const asArray = (v) => (typeof v === "string" ? v.split(",") : v);

const inputSx = (focusColor = "#6366f1") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: RAD_SM,
    fontSize: "11.5px",
    bgcolor: "#fff",
    minHeight: 33,
    transition: SMOOTH,
    "& input": { py: "5px", fontSize: "11.5px" },
    "& textarea": { fontSize: "11.5px" },
    "& .MuiSelect-select": { py: "6px", px: "10px", fontSize: "11.5px" },
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: focusColor },
    "&.Mui-focused fieldset": { borderColor: focusColor, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${focusColor}1f` },
  },
});

const scrollbarSx = {
  "&::-webkit-scrollbar": { height: 8, width: 8 },
  "&::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "&::-webkit-scrollbar-thumb": {
    background: "linear-gradient(180deg, #14b8a6, #6366f1)",
    borderRadius: "2px",
  },
};

const menuPaperProps = {
  PaperProps: { sx: { borderRadius: RAD_SM, border: "1px solid #e2e8f0", boxShadow: "0 8px 22px rgba(15,23,42,0.12)" } },
};

/* ───────────── Small components ───────────── */

function Lbl({ required, children, color = "#475569" }) {
  return (
    <Typography sx={{ fontSize: "10.2px", fontWeight: 800, color, mb: 0.45, textTransform: "uppercase", letterSpacing: "0.03em" }}>
      {required ? <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box> : null}
      {children}
    </Typography>
  );
}

Lbl.propTypes = {
  required: PropTypes.bool,
  children: PropTypes.node,
  color: PropTypes.string,
};

function Field({ label, required, color, focus, children, sx }) {
  return (
    <Box sx={sx}>
      <Lbl required={required} color={color}>{label}</Lbl>
      <Box sx={inputSx(focus || "#6366f1")}>{children}</Box>
    </Box>
  );
}

Field.propTypes = {
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  color: PropTypes.string,
  focus: PropTypes.string,
  children: PropTypes.node,
  sx: PropTypes.object,
};

function TF({ focus = "#6366f1", children, ...props }) {
  return (
    <TextField fullWidth size="small" {...props} sx={{ ...inputSx(focus), ...(props.sx || {}) }}>
      {children}
    </TextField>
  );
}

TF.propTypes = {
  focus: PropTypes.string,
  children: PropTypes.node,
  sx: PropTypes.object,
};

function SelectTF({ placeholder, focus, children, SelectProps, ...props }) {
  return (
    <TF
      select
      focus={focus}
      SelectProps={{ displayEmpty: true, MenuProps: menuPaperProps, ...SelectProps }}
      {...props}
    >
      {placeholder !== undefined && (
        <MenuItem value="" sx={{ fontSize: "11.5px", color: "#94a3b8" }}>{placeholder}</MenuItem>
      )}
      {children}
    </TF>
  );
}

SelectTF.propTypes = {
  placeholder: PropTypes.string,
  focus: PropTypes.string,
  children: PropTypes.node,
  SelectProps: PropTypes.object,
};

const chipsRender = (bg, color, placeholder) => (selected) =>
  selected.length ? (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.4 }}>
      {selected.slice(0, 3).map((v) => (
        <Chip key={v} size="small" label={v} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: bg, color, borderRadius: "2px" }} />
      ))}
      {selected.length > 3 && (
        <Chip size="small" label={`+${selected.length - 3}`} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155", borderRadius: "2px" }} />
      )}
    </Box>
  ) : (
    <span style={{ color: "#94a3b8" }}>{placeholder}</span>
  );

function PageHeader({ gradient, shadow, icon, title, subtitle, actions, back }) {
  return (
    <Card
      elevation={0}
      sx={{
        mb: 1.3,
        borderRadius: RAD,
        overflow: "hidden",
        background: gradient,
        color: "#fff",
        boxShadow: shadow,
      }}
    >
      <Box sx={{ px: 1.8, py: 1.1 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
          spacing={1.1}
        >
          <Stack direction="row" spacing={1.1} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: RAD_SM,
                bgcolor: "rgba(255,255,255,0.20)",
                border: "1px solid rgba(255,255,255,0.32)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {icon}
            </Box>
            <Box>
              <Typography sx={{ fontSize: "13.5px", fontWeight: 800, letterSpacing: "0.04em" }}>{title}</Typography>
              <Typography sx={{ fontSize: "10px", color: "rgba(255,255,255,0.9)", mt: 0.1 }}>{subtitle}</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
            {actions}
            {back && (
              <Button
                size="small"
                variant="contained"
                startIcon={<ArrowBackIcon sx={{ fontSize: 14 }} />}
                onClick={back}
                sx={{
                  height: 29,
                  px: 1.3,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: RAD_SM,
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.32)", boxShadow: "none" },
                }}
              >
                Back to List
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>
    </Card>
  );
}

PageHeader.propTypes = {
  gradient: PropTypes.string.isRequired,
  shadow: PropTypes.string,
  icon: PropTypes.node,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  actions: PropTypes.node,
  back: PropTypes.func,
};

const formCardSx = {
  borderRadius: RAD,
  border: "1px solid #e2e8f0",
  overflow: "hidden",
  bgcolor: "#fff",
  boxShadow: "0 4px 16px rgba(15,23,42,0.05)",
};

const heroBtnSx = (bg, color = "#fff") => ({
  height: 29,
  px: 1.3,
  fontSize: "10.5px",
  fontWeight: 700,
  textTransform: "none",
  borderRadius: RAD_SM,
  bgcolor: bg,
  color,
  border: "1px solid rgba(255,255,255,0.35)",
  boxShadow: "none",
  "&:hover": { bgcolor: bg, filter: "brightness(0.93)", boxShadow: "none", transform: "translateY(-1px)" },
});

const submitBtnSx = (gradient, shadow) => ({
  height: 32,
  px: 3,
  fontSize: "11.5px",
  fontWeight: 800,
  textTransform: "none",
  borderRadius: RAD_SM,
  background: gradient,
  boxShadow: shadow,
  "&:hover": { filter: "brightness(0.93)", transform: "translateY(-1px)" },
});

const cancelBtnSx = {
  height: 32,
  px: 2,
  fontSize: "11.5px",
  fontWeight: 700,
  textTransform: "none",
  borderRadius: RAD_SM,
  color: "#64748b",
  borderColor: "#cbd5e1",
};

const thSx = { fontWeight: 800, fontSize: "10.2px", color: "#1e293b", whiteSpace: "nowrap", py: 0.8 };

/* ───────────── Main page ───────────── */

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
  const [hasSearched, setHasSearched] = useState(false);
  const [filterNotice, setFilterNotice] = useState("");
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
  const [tagAssignments, setTagAssignments] = useState([]);
  const [tagSelections, setTagSelections] = useState({});
  const [tagLoading, setTagLoading] = useState(false);
  const [tagError, setTagError] = useState("");

  const tagScheduleId = tagDialog?.schedule?._id;
  const tagClassName = tagDialog?.schedule?.className;
  const tagSubjectName = tagDialog?.subjectName;

  useEffect(() => {
    if (!schoolData) dispatch(fetchSchoolData());
  }, [dispatch, schoolData]);

  useEffect(() => {
    if (!tagScheduleId) return undefined;
    let active = true;
    setTagAssignments([]);
    setTagLoading(true);
    setTagError("");
    testAssignmentApi.list({
      className: tagClassName,
      subject: tagSubjectName,
    }).then((result) => {
      if (active) setTagAssignments(Array.isArray(result.data) ? result.data : []);
    }).catch((err) => {
      if (active) setTagError(err.message || "Unable to load assigned tests.");
    }).finally(() => {
      if (active) setTagLoading(false);
    });
    return () => { active = false; };
  }, [tagScheduleId, tagClassName, tagSubjectName]);

  const classOptions = useMemo(() => optionList("classes") || [], [optionList]);
  const sectionOptions = useMemo(() => optionList("sections") || [], [optionList]);
  const examTypeOptions = useMemo(() => optionList("examTypes") || [], [optionList]);
  const subjectOptions = useMemo(() => optionList("subjects") || [], [optionList]);
  const examSystemOptions = useMemo(() => optionList("examSystems") || [], [optionList]);
  const seatingOptions = useMemo(() => {
    const defaultSittings = ["1st", "2nd", "3rd", "4th"].map((value) => ({ value, label: value }));
    const configuredSittings = optionList("seatings") || [];
    return [...new Map([...defaultSittings, ...configuredSittings].map((option) => [String(option.value), option])).values()];
  }, [optionList]);
  const defaultSession = () => getCurrentAcademicSession(
    { sessions: optionList("sessions") || [] },
    allMasterSettings
  );

  const tagSections = useMemo(() => {
    if (!tagDialog) return [];
    const { schedule, subjectName } = tagDialog;
    const sameExamSchedules = (records || []).filter((item) =>
      item.className === schedule.className &&
      item.examName === schedule.examName &&
      (!schedule.session || item.session === schedule.session) &&
      (item.subjects || []).some((subject) => subject.subjectName === subjectName)
    );
    const sections = new Set();
    sameExamSchedules.forEach((item) => {
      String(item.section || "").split(",").map((section) => section.trim()).filter(Boolean).forEach((section) => sections.add(section));
    });
    tagAssignments.map((assignment) => assignment.section).filter(Boolean).forEach((section) => sections.add(section));
    if (!sections.size && schedule.section) {
      String(schedule.section).split(",").map((section) => section.trim()).filter(Boolean).forEach((section) => sections.add(section));
    }
    return sections.size ? [...sections].sort() : ["All sections"];
  }, [tagDialog, records, tagAssignments]);

  const tagOptions = useMemo(() => tagSections.flatMap((section) =>
    tagAssignments
      .filter((assignment) => !assignment.section || assignment.section === section)
      .map((assignment) => ({
        ...assignment,
        section,
        value: `${String(assignment._id || assignment.testCode)}::${section}`,
      }))
  ), [tagAssignments, tagSections]);
  const selectedTagKeys = useMemo(() => tagSections.map((section) => {
    const saved = tagSelections[section];
    if (!saved) return null;
    const identifier = typeof saved === "string" ? saved : saved.assignmentId || saved.testCode;
    return tagOptions.find((option) =>
      option.section === section &&
      (String(option._id || "") === String(identifier) || option.testCode === identifier)
    )?.value || null;
  }).filter(Boolean), [tagSections, tagSelections, tagOptions]);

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
    if (!hasSearched) return [];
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
          tagTestId: sub.tagTestId || "",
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
  }, [records, showInactive, appliedFilters, classOptions, colSearch, hasSearched]);

  const multiCount =
    multiForm.classNames.length * multiForm.sections.length * multiForm.examTypes.length;

  /* ───────────── Handlers ───────────── */

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const missingFilters = [
      !filterDraft.classId && "Class",
      !filterDraft.section && "Section",
      !filterDraft.examType && "Exam Type",
    ].filter(Boolean);
    if (missingFilters.length) {
      setHasSearched(false);
      setFilterNotice(`Please select ${missingFilters.join(", ")} before searching.`);
      return;
    }
    setFilterNotice("");
    setAppliedFilters({ ...filterDraft });
    setHasSearched(true);
  };

  const handleResetFilters = () => {
    setFilterDraft({ classId: "", section: "", examType: "" });
    setAppliedFilters({ classId: "", section: "", examType: "" });
    setHasSearched(false);
    setColSearch({ className: "", subject: "" });
    setColSearchOpen({ className: false, subject: false });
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
            tagTestId: s.tagTestId || "",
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
        tagTestId: s.tagTestId || "",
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
    if (!Number.isInteger(Number(multiForm.gapBetweenExams)) || Number(multiForm.gapBetweenExams) < 1) {
      setMultiError("Gap Between Exams must be at least 1 day.");
      return;
    }
    if (!multiForm.date || !multiForm.startTime || !multiForm.endTime || multiForm.maxMarks === "" || !multiForm.seating || !multiForm.duration) {
      setMultiError("Please fill all required date, time, marks, seating, and duration fields.");
      return;
    }

    setMultiSaving(true);
    try {
      const gapDays = Number(multiForm.gapBetweenExams);
      for (const cls of multiForm.classNames) {
        for (const sec of multiForm.sections) {
          for (const [examTypeIndex, et] of multiForm.examTypes.entries()) {
            const scheduledSubjects = multiForm.subjects.map((subj, subjectIndex) => {
              const examOrder = examTypeIndex * multiForm.subjects.length + subjectIndex;
              const examDate = addDaysToDateInput(multiForm.date, examOrder * gapDays);
              return {
                subjectName: subj,
                date: examDate,
                startTime: multiForm.startTime,
                endTime: multiForm.endTime,
                maxMarks: Number(multiForm.maxMarks),
                passingMarks: multiForm.passingMarks !== "" ? Number(multiForm.passingMarks) : 0,
                seating: multiForm.seating,
                duration: Number(multiForm.duration),
                additionalInfo: multiForm.additionalInfo || "",
              };
            });
            await save({
              examSystemId: multiForm.examSystemId,
              examName: `${cls} - ${et}`,
              examType: et,
              className: cls,
              section: sec,
              session: selectedMultiSystem?.session || defaultSession(),
              startDate: scheduledSubjects[0].date,
              endDate: scheduledSubjects[scheduledSubjects.length - 1].date,
              seating: multiForm.seating,
              additionalInfo: multiForm.additionalInfo || "",
              status: "Active",
              subjects: scheduledSubjects,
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
    if (!autoForm.startTime) { setAutoError("Select Start Time."); return; }
    if (!autoForm.endTime) { setAutoError("Select End Time."); return; }
    if (!calcDurationMins(autoForm.startTime, autoForm.endTime)) {
      setAutoError("End Time must be after Start Time.");
      return;
    }
    if (!autoForm.seating) { setAutoError("Select Seating."); return; }

    setAutoSaving(true);
    try {
      const selectedSystem = examSystemOptions.find((system) => system.value === autoForm.examSystemId);
      await dispatch(
        autoScheduleExam({
          ...autoForm,
          examName: `${selectedSystem?.name || "Exam"} - ${autoForm.examType}`,
          time: { startTime: autoForm.startTime, endTime: autoForm.endTime },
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
    const missingSections = tagSections.filter((section) => !tagSelections[section]);
    if (missingSections.length) {
      setTagError(`Select one test for each section: ${missingSections.join(", ")}.`);
      return;
    }

    const testTags = {};
    for (const section of tagSections) {
      const saved = tagSelections[section];
      const identifier = typeof saved === "string" ? saved : saved.assignmentId || saved.testCode;
      const assignment = tagAssignments.find((item) =>
        String(item._id || "") === String(identifier) || item.testCode === identifier
      );
      if (!assignment) {
        setTagError(`The selected test for section ${section} is no longer available. Please select it again.`);
        return;
      }
      testTags[section] = {
        assignmentId: assignment._id ? String(assignment._id) : "",
        testCode: assignment.testCode || "",
        title: assignment.title || "",
        totalMarks: Number(assignment.totalMarks) || 0,
      };
    }

    const { schedule, subjectIndex } = tagDialog;
    const subs = [...(schedule.subjects || [])];
    if (!subs[subjectIndex]) {
      setTagError("Unable to find the selected subject in this exam schedule.");
      return;
    }
    const tagLabel = tagSections.map((section) => `${section}: ${testTags[section].testCode || testTags[section].title}`).join(", ");
    subs[subjectIndex] = { ...subs[subjectIndex], tag: tagLabel, tagTestId: JSON.stringify(testTags) };
    await save({ ...schedule, subjects: subs }, schedule._id);
    setTagDialog(null);
  };

  const closeTagDialog = () => {
    setTagDialog(null);
    setTagSelections({});
    setTagError("");
  };

  const handlePrintFiltered = () => {
    if (!flattenedRows.length) return;
    const win = window.open("", "_blank", "width=1024,height=760");
    if (!win) return;
    const firstRow = flattenedRows[0];
    const titleLine = `${firstRow.className} - ${firstRow.examType} - Exam Schedule`;
    const currentSession = defaultSession() || firstRow.schedule?.session || "";
    const sessionLine = currentSession ? `Session: ${currentSession}` : "";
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

  /* ───────────── Render ───────────── */

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        pb: 3,
        pt: { xs: 1.25, md: 1.5 },
        px: { xs: 1.25, sm: 1.5, md: 2 }, // left-right gap
        background:
          "radial-gradient(circle at 6% 4%, rgba(99,102,241,0.10), transparent 34%), radial-gradient(circle at 94% 6%, rgba(20,184,166,0.10), transparent 34%), radial-gradient(circle at 50% 96%, rgba(245,158,11,0.08), transparent 40%), #f5f7fc",
        "& .MuiButton-root, & .MuiChip-root, & .MuiTableRow-root": { transition: SMOOTH },
      }}
    >
      {mode === "add" ? (
        /* ═══ ADD / EDIT EXAM SCHEDULE ═══ */
        <>
          <PageHeader
            gradient="linear-gradient(120deg, #4f46e5 0%, #8b5cf6 45%, #ec4899 100%)"
            shadow="0 6px 20px rgba(99,102,241,0.22)"
            icon={<EventNoteIcon sx={{ fontSize: 18, color: "#fff" }} />}
            title={editingSchedule ? "EDIT EXAM SCHEDULE" : "ADD EXAM SCHEDULE"}
            subtitle="Class, section aur exam type chunkar subject-wise date, time, marks aur seating set karein."
            back={() => setMode("list")}
          />

          <Card elevation={0} sx={formCardSx}>
            <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b)" }} />
            <Box component="form" onSubmit={handleAddSubmit} sx={{ p: { xs: 1.5, sm: 2 } }}>
              {addError ? <Alert severity="error" sx={{ mb: 1.5, py: 0.2, fontSize: "11px", borderRadius: RAD_SM }}>{addError}</Alert> : null}

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 1.5, mb: 2 }}>
                <Field label="Select For Class" required color="#ea580c" focus="#f97316">
                  <SelectTF focus="#f97316" placeholder="Select Class" value={addForm.classId} onChange={(e) => setAddForm((p) => ({ ...p, classId: e.target.value }))}>
                    {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: "11.5px" }}>{c.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Field label="Select For Section" required color="#7c3aed" focus="#8b5cf6">
                  <SelectTF focus="#8b5cf6" placeholder="Select Section" value={addForm.section} onChange={(e) => setAddForm((p) => ({ ...p, section: e.target.value }))}>
                    {sectionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Field label="Select Exam Type" required color="#0284c7" focus="#0284c7">
                  <SelectTF focus="#0284c7" placeholder="Select Exam Type" value={addForm.examType} onChange={(e) => setAddForm((p) => ({ ...p, examType: e.target.value }))}>
                    {examTypeOptions.map((t) => <MenuItem key={t.value} value={t.value} sx={{ fontSize: "11.5px" }}>{t.label}</MenuItem>)}
                  </SelectTF>
                </Field>
              </Box>

              <Stack direction="row" spacing={0.8} alignItems="center" sx={{ mb: 1.2 }}>
                <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#4f46e5", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  Subject-wise Schedule
                </Typography>
                <Chip size="small" label={`${addForm.subjects.length} subject(s)`} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: "2px" }} />
              </Stack>

              <Stack spacing={1.3}>
                {addForm.subjects.map((row, idx) => {
                  const accent = ACCENTS[idx % ACCENTS.length];
                  return (
                    <Paper key={idx} elevation={0} sx={{ p: 1.5, border: "1px solid #e2e8f0", borderLeft: `4px solid ${accent}`, borderRadius: RAD, bgcolor: "#fcfdff", transition: SMOOTH, "&:hover": { boxShadow: "0 4px 14px rgba(15,23,42,0.06)" } }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.1 }}>
                        <Chip size="small" label={`Subject #${idx + 1}`} sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: `${accent}1a`, color: accent, borderRadius: "2px" }} />
                        {addForm.subjects.length > 1 ? (
                          <Tooltip title="Is subject ko hatayein" arrow>
                            <IconButton size="small" onClick={() => setAddForm((p) => ({ ...p, subjects: p.subjects.filter((_, i) => i !== idx) }))} sx={{ width: 24, height: 24, borderRadius: RAD_SM, color: "#e11d48", bgcolor: "#fff1f2", border: "1px solid #fecdd3" }}>
                              <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Tooltip>
                        ) : null}
                      </Stack>

                      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(7, minmax(0, 1fr))" }, gap: 1.2, mb: 1.2 }}>
                        <Field label="Subject" required sx={{ gridColumn: { md: "span 2" } }} focus={accent}>
                          <SelectTF focus={accent} placeholder="Select Subject" value={row.subjectName} onChange={(e) => updateSubjectRow(idx, "subjectName", e.target.value)}>
                            {selectedAddClassSubjects.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.label}</MenuItem>)}
                          </SelectTF>
                        </Field>
                        <Field label="Exam Date" required focus={accent}>
                          <TF focus={accent} type="date" value={row.date} onChange={(e) => updateSubjectRow(idx, "date", e.target.value)} />
                        </Field>
                        <Field label="Start Time" required focus={accent}>
                          <TF focus={accent} type="time" value={row.startTime} onChange={(e) => updateSubjectRow(idx, "startTime", e.target.value)} />
                        </Field>
                        <Field label="End Time" required focus={accent}>
                          <TF focus={accent} type="time" value={row.endTime} onChange={(e) => updateSubjectRow(idx, "endTime", e.target.value)} />
                        </Field>
                        <Field label="Max Marks" required focus="#059669">
                          <TF focus="#059669" type="number" placeholder="Max" value={row.maxMarks} onChange={(e) => updateSubjectRow(idx, "maxMarks", e.target.value)} />
                        </Field>
                        <Field label="Pass Marks" focus="#e11d48">
                          <TF focus="#e11d48" type="number" placeholder="Pass" value={row.passingMarks} onChange={(e) => updateSubjectRow(idx, "passingMarks", e.target.value)} />
                        </Field>
                      </Box>

                      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 2fr" }, gap: 1.2 }}>
                        <Field label="Converted Max Marks" focus="#0d9488">
                          <TF focus="#0d9488" type="number" placeholder="e.g. 20" value={row.convertedMaxMarks} onChange={(e) => updateSubjectRow(idx, "convertedMaxMarks", e.target.value)} />
                        </Field>
                        <Field label="Seating" required focus="#7c3aed">
                          <SelectTF focus="#7c3aed" placeholder="Select" value={row.seating} onChange={(e) => updateSubjectRow(idx, "seating", e.target.value)}>
                            {seatingOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.label}</MenuItem>)}
                          </SelectTF>
                        </Field>
                        <Field label="Duration (min)" required focus="#0284c7">
                          <TF focus="#0284c7" type="number" value={row.duration} onChange={(e) => updateSubjectRow(idx, "duration", e.target.value)} />
                        </Field>
                        <Field label="Additional Info" focus="#db2777">
                          <TF focus="#db2777" placeholder="Optional" value={row.additionalInfo} onChange={(e) => updateSubjectRow(idx, "additionalInfo", e.target.value)} />
                        </Field>
                      </Box>
                    </Paper>
                  );
                })}

                <Button
                  type="button"
                  variant="outlined"
                  startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                  onClick={() => setAddForm((p) => ({ ...p, subjects: [...p.subjects, blankSubjectRow()] }))}
                  sx={{ borderStyle: "dashed", textTransform: "none", fontSize: "11.5px", fontWeight: 700, color: "#4f46e5", borderColor: "#a5b4fc", bgcolor: "#f8f9ff", py: 0.8, borderRadius: RAD_SM, "&:hover": { bgcolor: "#eef2ff", borderStyle: "dashed" } }}
                >
                  Add Another Subject
                </Button>
              </Stack>

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 1.6, mt: 2, display: "flex", justifyContent: "flex-end", gap: 1 }}>
                <Button type="button" variant="outlined" onClick={() => setMode("list")} sx={cancelBtnSx}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={saving} sx={submitBtnSx("linear-gradient(135deg,#6366f1,#8b5cf6)", "0 4px 12px rgba(99,102,241,0.3)")}>
                  {saving ? "Saving..." : editingSchedule ? "Update" : "Submit"}
                </Button>
              </Box>
            </Box>
          </Card>
        </>
      ) : mode === "multi" ? (
        /* ═══ MULTIPLE EXAM SCHEDULE ═══ */
        <>
          <PageHeader
            gradient="linear-gradient(120deg, #0d9488 0%, #0284c7 40%, #6366f1 75%, #ec4899 100%)"
            shadow="0 6px 20px rgba(13,148,136,0.22)"
            icon={<BallotIcon sx={{ fontSize: 18, color: "#fff" }} />}
            title="MULTIPLE EXAM SCHEDULE"
            subtitle="Ek saath kai class, section, exam type aur subjects ka schedule gap ke saath banayein."
            back={() => setMode("list")}
          />

          <Card elevation={0} sx={formCardSx}>
            <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#6366f1,#ec4899)" }} />
            <Box component="form" onSubmit={handleMultiSubmit} sx={{ p: { xs: 1.5, sm: 2 } }}>
              {multiError ? <Alert severity="error" sx={{ mb: 1.5, py: 0.2, fontSize: "11px", borderRadius: RAD_SM }}>{multiError}</Alert> : null}

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr" }, gap: 1.5, mb: 1.5 }}>
                <Field label="Select Exam System" required color="#0d9488" focus="#0d9488">
                  <SelectTF focus="#0d9488" placeholder="Select Exam System" value={multiForm.examSystemId} onChange={(e) => setMultiForm((p) => ({ ...p, examSystemId: e.target.value, classNames: [], subjects: [] }))}>
                    {examSystemOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.name || s.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Field label="Select For Class" required color="#ea580c" focus="#f97316">
                  <SelectTF focus="#f97316" SelectProps={{ multiple: true, renderValue: chipsRender("#ffedd5", "#c2410c", "Select Class(es)") }} value={multiForm.classNames} onChange={(e) => setMultiForm((p) => ({ ...p, classNames: asArray(e.target.value) }))}>
                    {multiClassOptions.map((c) => (
                      <MenuItem key={c.value} value={c.value} sx={{ fontSize: "11.5px" }}>
                        <Checkbox size="small" checked={multiForm.classNames.includes(c.value)} sx={{ p: 0.3, mr: 0.6, color: "#c2410c", "&.Mui-checked": { color: "#c2410c" } }} />
                        {c.label}
                      </MenuItem>
                    ))}
                  </SelectTF>
                </Field>
                <Field label="Select For Section" required color="#7c3aed" focus="#8b5cf6">
                  <SelectTF focus="#8b5cf6" SelectProps={{ multiple: true, renderValue: chipsRender("#f3e8ff", "#7e22ce", "Select Section(s)") }} value={multiForm.sections} onChange={(e) => setMultiForm((p) => ({ ...p, sections: asArray(e.target.value) }))}>
                    {sectionOptions.map((s) => (
                      <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>
                        <Checkbox size="small" checked={multiForm.sections.includes(s.value)} sx={{ p: 0.3, mr: 0.6, color: "#7e22ce", "&.Mui-checked": { color: "#7e22ce" } }} />
                        {s.label}
                      </MenuItem>
                    ))}
                  </SelectTF>
                </Field>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5, mb: 1.5 }}>
                <Field label="Select Exam Types" required color="#0284c7" focus="#0284c7">
                  <SelectTF focus="#0284c7" SelectProps={{ multiple: true, renderValue: chipsRender("#e0f2fe", "#0369a1", "Select Exam Type(s)") }} value={multiForm.examTypes} onChange={(e) => setMultiForm((p) => ({ ...p, examTypes: asArray(e.target.value) }))}>
                    {examTypeOptions.length ? examTypeOptions.map((t) => (
                      <MenuItem key={t.value} value={t.value} sx={{ fontSize: "11.5px" }}>
                        <Checkbox size="small" checked={multiForm.examTypes.includes(t.value)} sx={{ p: 0.3, mr: 0.6, color: "#0369a1", "&.Mui-checked": { color: "#0369a1" } }} />
                        {t.label}
                      </MenuItem>
                    )) : (
                      <MenuItem disabled value=""><Stack alignItems="center" sx={{ width: "100%", py: 1.5, color: "#94a3b8" }}><InboxOutlinedIcon /><Typography sx={{ fontSize: "11px" }}>No Data</Typography></Stack></MenuItem>
                    )}
                  </SelectTF>
                </Field>
                <Field label="Select Subjects" required color="#059669" focus="#059669">
                  <SelectTF focus="#059669" SelectProps={{ multiple: true, renderValue: chipsRender("#dcfce7", "#15803d", "Select Subject(s)") }} value={multiForm.subjects} onChange={(e) => setMultiForm((p) => ({ ...p, subjects: asArray(e.target.value) }))}>
                    {multiSubjectOptions.map((s) => (
                      <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>
                        <Checkbox size="small" checked={multiForm.subjects.includes(s.value)} sx={{ p: 0.3, mr: 0.6, color: "#15803d", "&.Mui-checked": { color: "#15803d" } }} />
                        {s.label}
                      </MenuItem>
                    ))}
                  </SelectTF>
                </Field>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr 1fr" }, gap: 1.5, mb: 1.5 }}>
                <Field label="Exam Date" required focus="#6366f1">
                  <TF type="date" value={multiForm.date} onChange={(e) => setMultiForm((p) => ({ ...p, date: e.target.value }))} />
                </Field>
                <Field label="Gap Between Exams (days)" focus="#f59e0b">
                  <TF focus="#f59e0b" type="number" inputProps={{ min: 1, step: 1 }} value={multiForm.gapBetweenExams} onChange={(e) => setMultiForm((p) => ({ ...p, gapBetweenExams: e.target.value }))} />
                </Field>
                <Field label="Start Time" required focus="#0284c7">
                  <TF focus="#0284c7" type="time" value={multiForm.startTime} onChange={(e) => {
                    const st = e.target.value;
                    const dur = calcDurationMins(st, multiForm.endTime);
                    setMultiForm((p) => ({ ...p, startTime: st, ...(dur !== "" ? { duration: dur } : {}) }));
                  }} />
                </Field>
                <Field label="End Time" required focus="#0284c7">
                  <TF focus="#0284c7" type="time" value={multiForm.endTime} onChange={(e) => {
                    const et = e.target.value;
                    const dur = calcDurationMins(multiForm.startTime, et);
                    setMultiForm((p) => ({ ...p, endTime: et, ...(dur !== "" ? { duration: dur } : {}) }));
                  }} />
                </Field>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 2fr" }, gap: 1.5, mb: 1.5 }}>
                <Field label="Max. Marks" required focus="#059669">
                  <TF focus="#059669" type="number" placeholder="Max. Marks" value={multiForm.maxMarks} onChange={(e) => setMultiForm((p) => ({ ...p, maxMarks: e.target.value }))} />
                </Field>
                <Field label="Passing Marks" focus="#e11d48">
                  <TF focus="#e11d48" type="number" placeholder="Passing Marks" value={multiForm.passingMarks} onChange={(e) => setMultiForm((p) => ({ ...p, passingMarks: e.target.value }))} />
                </Field>
                <Field label="Select Exam Seating" required focus="#7c3aed">
                  <SelectTF focus="#7c3aed" placeholder="Select Exam Seating" value={multiForm.seating} onChange={(e) => setMultiForm((p) => ({ ...p, seating: e.target.value }))}>
                    {seatingOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.label}</MenuItem>)}
                  </SelectTF>
                </Field>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5, mb: 1.5 }}>
                <Field label="Duration (min)" required focus="#0284c7">
                  <TF focus="#0284c7" type="number" value={multiForm.duration} onChange={(e) => setMultiForm((p) => ({ ...p, duration: e.target.value }))} />
                </Field>
                <Field label="Additional Information" focus="#db2777">
                  <TF focus="#db2777" multiline minRows={2} value={multiForm.additionalInfo} onChange={(e) => setMultiForm((p) => ({ ...p, additionalInfo: e.target.value }))} />
                </Field>
              </Box>

              {multiCount > 0 && multiForm.subjects.length > 0 && (
                <Alert severity="info" sx={{ mb: 1.2, py: 0.2, fontSize: "10.8px", borderRadius: RAD_SM }}>
                  Submit karne par <b>{multiCount}</b> exam schedule banenge ({multiForm.classNames.length} class × {multiForm.sections.length} section × {multiForm.examTypes.length} exam type), har ek me <b>{multiForm.subjects.length}</b> subject.
                </Alert>
              )}

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 1.6, display: "flex", justifyContent: "flex-end", gap: 1 }}>
                <Button type="button" variant="outlined" onClick={() => setMode("list")} sx={cancelBtnSx}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={multiSaving} sx={submitBtnSx("linear-gradient(135deg,#14b8a6,#6366f1)", "0 4px 12px rgba(20,184,166,0.3)")}>
                  {multiSaving ? "Submitting..." : "Submit"}
                </Button>
              </Box>
            </Box>
          </Card>
        </>
      ) : mode === "auto" ? (
        /* ═══ AUTO EXAM SCHEDULE ═══ */
        <>
          <PageHeader
            gradient="linear-gradient(120deg, #f59e0b 0%, #ec4899 50%, #6366f1 100%)"
            shadow="0 6px 20px rgba(236,72,153,0.22)"
            icon={<AutoAwesomeIcon sx={{ fontSize: 18, color: "#fff" }} />}
            title="AUTO EXAM SCHEDULE"
            subtitle="Start date, gap aur holidays ke hisaab se schedule automatically generate karein."
            back={() => setMode("list")}
          />

          <Card elevation={0} sx={formCardSx}>
            <Box sx={{ height: 3, background: "linear-gradient(90deg,#f59e0b,#ec4899,#6366f1)" }} />
            <Box component="form" onSubmit={handleAutoSubmit} sx={{ p: { xs: 1.5, sm: 2 } }}>
              {autoError ? <Alert severity="error" sx={{ mb: 1.5, py: 0.2, fontSize: "11px", borderRadius: RAD_SM }}>{autoError}</Alert> : null}

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 1.5, mb: 1.5 }}>
                <Field label="Exam System" required color="#0d9488" focus="#0d9488">
                  <SelectTF focus="#0d9488" placeholder="Select Exam System" value={autoForm.examSystemId} onChange={(e) => setAutoForm((p) => ({ ...p, examSystemId: e.target.value }))}>
                    {examSystemOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.name || s.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Field label="Exam Type" required color="#0284c7" focus="#0284c7">
                  <SelectTF focus="#0284c7" placeholder="Select Exam Type" value={autoForm.examType} onChange={(e) => setAutoForm((p) => ({ ...p, examType: e.target.value }))}>
                    {examTypeOptions.map((t) => <MenuItem key={t.value} value={t.value} sx={{ fontSize: "11.5px" }}>{t.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Field label="Class" required color="#ea580c" focus="#f97316">
                  <SelectTF focus="#f97316" SelectProps={{ multiple: true, renderValue: chipsRender("#ffedd5", "#c2410c", "Select Class(es)") }} value={autoForm.classNames} onChange={(e) => setAutoForm((p) => ({ ...p, classNames: asArray(e.target.value) }))}>
                    {classOptions.map((c) => (
                      <MenuItem key={c.label} value={c.label} sx={{ fontSize: "11.5px" }}>
                        <Checkbox size="small" checked={autoForm.classNames.includes(c.label)} sx={{ p: 0.3, mr: 0.6, color: "#c2410c", "&.Mui-checked": { color: "#c2410c" } }} />
                        {c.label}
                      </MenuItem>
                    ))}
                  </SelectTF>
                </Field>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(5, 1fr)" }, gap: 1.5, mb: 1.5 }}>
                <Field label="Start Date" required focus="#6366f1">
                  <TF type="date" value={autoForm.startDate} onChange={(e) => setAutoForm((p) => ({ ...p, startDate: e.target.value }))} />
                </Field>
                <Field label="Start Time" required focus="#0284c7">
                  <TF focus="#0284c7" type="time" value={autoForm.startTime} onChange={(e) => setAutoForm((p) => ({ ...p, startTime: e.target.value }))} />
                </Field>
                <Field label="End Time" required focus="#0d9488">
                  <TF focus="#0d9488" type="time" value={autoForm.endTime} onChange={(e) => setAutoForm((p) => ({ ...p, endTime: e.target.value }))} />
                </Field>
                <Field label="Duration (min)" focus="#0284c7">
                  <TF focus="#0284c7" type="number" value={autoForm.duration} onChange={(e) => setAutoForm((p) => ({ ...p, duration: Number(e.target.value) }))} />
                </Field>
                <Field label="Gap Between Exams (days)" focus="#f59e0b">
                  <TF focus="#f59e0b" type="number" value={autoForm.examsGap} onChange={(e) => setAutoForm((p) => ({ ...p, examsGap: Number(e.target.value) }))} />
                </Field>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 2fr" }, gap: 1.5, alignItems: "end", mb: 2 }}>
                <Field label="Max Marks" focus="#059669">
                  <TF focus="#059669" type="number" value={autoForm.maxMarks} onChange={(e) => setAutoForm((p) => ({ ...p, maxMarks: Number(e.target.value) }))} />
                </Field>
                <Field label="Passing Marks" focus="#e11d48">
                  <TF focus="#e11d48" type="number" value={autoForm.passingMarks} onChange={(e) => setAutoForm((p) => ({ ...p, passingMarks: Number(e.target.value) }))} />
                </Field>
                <Field label="Seating" required focus="#7c3aed">
                  <SelectTF focus="#7c3aed" placeholder="Select Seating" value={autoForm.seating} onChange={(e) => setAutoForm((p) => ({ ...p, seating: e.target.value }))}>
                    {seatingOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {[
                    { key: "skipSundays", label: "Skip Sundays", color: "#e11d48", bg: "#fff1f2" },
                    { key: "skipHolidays", label: "Skip Holidays", color: "#d97706", bg: "#fffbeb" },
                  ].map((opt) => (
                    <Box key={opt.key} sx={{ px: 0.8, borderRadius: RAD_SM, border: `1px solid ${autoForm[opt.key] ? opt.color : "#e2e8f0"}`, bgcolor: autoForm[opt.key] ? opt.bg : "#fff", transition: SMOOTH }}>
                      <FormControlLabel
                        control={<Checkbox size="small" checked={autoForm[opt.key]} onChange={(e) => setAutoForm((p) => ({ ...p, [opt.key]: e.target.checked }))} sx={{ p: 0.4, color: opt.color, "&.Mui-checked": { color: opt.color } }} />}
                        label={<Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#334155" }}>{opt.label}</Typography>}
                        sx={{ m: 0 }}
                      />
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box sx={{ borderTop: "1px solid #eef0f4", pt: 1.6, display: "flex", gap: 1 }}>
                <Button type="submit" variant="contained" disabled={autoSaving} startIcon={autoSaving ? <CircularProgress size={13} color="inherit" /> : <AutoAwesomeIcon sx={{ fontSize: 15 }} />} sx={submitBtnSx("linear-gradient(135deg,#f59e0b,#ec4899)", "0 4px 12px rgba(236,72,153,0.3)")}>
                  {autoSaving ? "Generating..." : "Generate Schedule"}
                </Button>
                <Button type="button" variant="outlined" onClick={() => setMode("list")} sx={cancelBtnSx}>Cancel</Button>
              </Box>
            </Box>
          </Card>
        </>
      ) : (
        /* ═══ EXAMS LIST ═══ */
        <>
          <PageHeader
            gradient="linear-gradient(120deg, #0d9488 0%, #6366f1 45%, #ec4899 80%, #f59e0b 100%)"
            shadow="0 6px 20px rgba(99,102,241,0.22)"
            icon={<EventNoteIcon sx={{ fontSize: 18, color: "#fff" }} />}
            title="EXAMS LIST"
            subtitle="Class, section aur exam type chunkar subject-wise exam schedule dekhein, edit karein, tag karein ya print karein."
            actions={
              <>
                <Button size="small" variant="contained" startIcon={showInactive ? <VisibilityOffIcon sx={{ fontSize: 14 }} /> : <VisibilityIcon sx={{ fontSize: 14 }} />} onClick={() => setShowInactive((v) => !v)}
                  sx={heroBtnSx(showInactive ? "#10b981" : "#f59e0b")}>
                  {showInactive ? "Show Active" : "Show Inactive"}
                </Button>
                <Button size="small" variant="contained" startIcon={<AddIcon sx={{ fontSize: 15 }} />} onClick={openAdd}
                  sx={heroBtnSx("#fff", "#4f46e5")}>
                  Add Exam Schedule
                </Button>
                <Button size="small" variant="contained" startIcon={<BallotIcon sx={{ fontSize: 14 }} />} onClick={() => { setMultiError(""); setMode("multi"); }}
                  sx={heroBtnSx("rgba(255,255,255,0.20)")}>
                  Multiple Exam Schedule
                </Button>
                <Button size="small" variant="contained" startIcon={<AutoAwesomeIcon sx={{ fontSize: 14 }} />} onClick={() => { setAutoError(""); setMode("auto"); }}
                  sx={heroBtnSx("rgba(255,255,255,0.20)")}>
                  Auto Exam Schedule
                </Button>
              </>
            }
          />

          {/* Filter Card */}
          <Card elevation={0} sx={{ ...formCardSx, mb: 1.3 }}>
            <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#6366f1,#ec4899,#f59e0b)" }} />
            <Box component="form" onSubmit={handleSearch} sx={{ p: 1.5 }}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr auto" }, gap: 1.2, alignItems: "end" }}>
                <Field label="Select Class" color="#ea580c" focus="#f97316">
                  <SelectTF focus="#f97316" placeholder="Select Class" value={filterDraft.classId} onChange={(e) => setFilterDraft((p) => ({ ...p, classId: e.target.value }))}>
                    {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: "11.5px" }}>{c.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Field label="Select Section" color="#7c3aed" focus="#8b5cf6">
                  <SelectTF focus="#8b5cf6" placeholder="Select Section" value={filterDraft.section} onChange={(e) => setFilterDraft((p) => ({ ...p, section: e.target.value }))}>
                    {sectionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.5px" }}>{s.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Field label="Select Exam Type" color="#0284c7" focus="#0284c7">
                  <SelectTF focus="#0284c7" placeholder="Select Exam Type" value={filterDraft.examType} onChange={(e) => setFilterDraft((p) => ({ ...p, examType: e.target.value }))}>
                    {examTypeOptions.map((t) => <MenuItem key={t.value} value={t.value} sx={{ fontSize: "11.5px" }}>{t.label}</MenuItem>)}
                  </SelectTF>
                </Field>
                <Stack direction="row" spacing={0.8}>
                  <Button type="submit" variant="contained" startIcon={<SearchIcon sx={{ fontSize: 15 }} />} sx={{ ...submitBtnSx("linear-gradient(135deg,#f97316,#ea580c 55%,#dc2626)", "0 4px 12px rgba(249,115,22,0.32)"), px: 2.5, height: 33 }}>
                    Search
                  </Button>
                  <Tooltip title="Filters reset karein" arrow>
                    <IconButton size="small" onClick={handleResetFilters} sx={{ width: 33, height: 33, borderRadius: RAD_SM, border: "1px solid #cbd5e1", color: "#64748b" }}>
                      <RestartAltIcon sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
            </Box>
          </Card>

          {/* Table Card */}
          <Card elevation={0} sx={formCardSx}>
            <Box
              sx={{
                px: 1.5,
                py: 0.9,
                display: "flex",
                flexWrap: "wrap",
                gap: 0.9,
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid #e2e8f0",
                bgcolor: "#fafbff",
              }}
            >
              <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                <Tooltip title={!flattenedRows.length ? "Pehle Search karke data load karein" : ""} arrow>
                  <span>
                    <Button size="small" variant="contained" startIcon={<PrintIcon sx={{ fontSize: 14 }} />} disabled={!flattenedRows.length} onClick={handlePrintFiltered}
                      sx={{ height: 29, px: 1.3, fontSize: "10.5px", fontWeight: 700, textTransform: "none", borderRadius: RAD_SM, background: flattenedRows.length ? "linear-gradient(135deg,#0ea5e9,#2563eb)" : undefined, boxShadow: flattenedRows.length ? "0 3px 10px rgba(37,99,235,0.3)" : "none" }}>
                      Print
                    </Button>
                  </span>
                </Tooltip>
                {hasSearched && (
                  <>
                    <Chip size="small" label={`${flattenedRows.length} subject row(s)`} sx={{ height: 21, fontSize: "10px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: RAD_SM }} />
                    <Chip size="small" label={showInactive ? "Inactive" : "Active"} sx={{ height: 21, fontSize: "10px", fontWeight: 800, bgcolor: showInactive ? "#fef3c7" : "#dcfce7", color: showInactive ? "#b45309" : "#15803d", borderRadius: RAD_SM }} />
                  </>
                )}
              </Stack>

              {(colSearchOpen.className || colSearchOpen.subject) ? (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  {colSearchOpen.className ? (
                    <TextField size="small" placeholder="Filter by class..." value={colSearch.className} onChange={(e) => setColSearch((p) => ({ ...p, className: e.target.value }))}
                      sx={inputSx("#6366f1")}
                      InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 14, color: "#6366f1" }} /></InputAdornment> }} />
                  ) : null}
                  {colSearchOpen.subject ? (
                    <TextField size="small" placeholder="Filter by subject..." value={colSearch.subject} onChange={(e) => setColSearch((p) => ({ ...p, subject: e.target.value }))}
                      sx={inputSx("#14b8a6")}
                      InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 14, color: "#14b8a6" }} /></InputAdornment> }} />
                  ) : null}
                </Stack>
              ) : (
                <Typography sx={{ fontSize: "10px", color: "#94a3b8" }}>Header ke search icon se class/subject filter karein</Typography>
              )}
            </Box>

            {loading ? (
              <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 6 }}>
                <CircularProgress size={24} sx={{ color: "#6366f1" }} />
                <Typography sx={{ fontSize: "10.6px", color: "#64748b", mt: 0.8 }}>Exam schedules load ho rahe hain...</Typography>
              </Box>
            ) : (
              <TableContainer sx={{ overflowX: "auto", ...scrollbarSx }}>
                <Table size="small" sx={{ minWidth: 1080 }}>
                  <TableHead>
                    <TableRow sx={{ "& th": { background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)", borderBottom: "2px solid #c7d2fe" } }}>
                      <TableCell sx={thSx}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <span>For Class</span>
                          <IconButton size="small" onClick={() => setColSearchOpen((p) => ({ ...p, className: !p.className }))} sx={{ p: 0.25, color: colSearchOpen.className ? "#6366f1" : "#94a3b8" }}><SearchIcon sx={{ fontSize: 13 }} /></IconButton>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ ...thSx, color: "#4338ca" }}>Exam Type</TableCell>
                      <TableCell sx={{ ...thSx, color: "#0f766e" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <span>Subject</span>
                          <IconButton size="small" onClick={() => setColSearchOpen((p) => ({ ...p, subject: !p.subject }))} sx={{ p: 0.25, color: colSearchOpen.subject ? "#14b8a6" : "#94a3b8" }}><SearchIcon sx={{ fontSize: 13 }} /></IconButton>
                        </Box>
                      </TableCell>
                      <TableCell sx={thSx}>Exam Date</TableCell>
                      <TableCell sx={thSx}>Seating</TableCell>
                      <TableCell sx={thSx}>Start Time</TableCell>
                      <TableCell sx={thSx}>Duration Min.</TableCell>
                      <TableCell sx={{ ...thSx, color: "#047857" }}>Max. Marks</TableCell>
                      <TableCell sx={{ ...thSx, color: "#be123c" }}>Passing Marks</TableCell>
                      <TableCell sx={thSx}>Test</TableCell>
                      <TableCell sx={thSx}>Status</TableCell>
                      <TableCell sx={thSx}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {flattenedRows.length > 0 ? (
                      flattenedRows.map((row, idx) => {
                        const dot = ACCENTS[idx % ACCENTS.length];
                        const isActive = row.status === "Active";
                        return (
                          <TableRow
                            key={row.key}
                            hover
                            sx={{
                              bgcolor: idx % 2 === 1 ? "#fafbff" : "#fff",
                              "&:hover": { bgcolor: "#f1f5ff" },
                              "& td": { fontSize: "11px", py: 0.6, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                              "& td:first-of-type": { borderLeft: `3px solid ${dot}` },
                            }}
                          >
                            <TableCell sx={{ fontWeight: 700, color: "#1e293b" }}>
                              <Chip size="small" label={row.className} sx={{ height: 19, fontSize: "10px", fontWeight: 800, bgcolor: `${dot}1a`, color: dot, borderRadius: "2px" }} />
                            </TableCell>
                            <TableCell>
                              <Chip size="small" label={row.examType} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: "2px" }} />
                            </TableCell>
                            <TableCell sx={{ fontWeight: 700, color: "#0f766e" }}>{row.subjectName}</TableCell>
                            <TableCell sx={{ color: "#475569" }}>{fmtDateDisplay(row.date)}</TableCell>
                            <TableCell>
                              <Chip size="small" label={row.seating} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce", borderRadius: "2px" }} />
                            </TableCell>
                            <TableCell sx={{ color: "#475569" }}>{fmtTimeDisplay(row.startTime)}</TableCell>
                            <TableCell sx={{ color: "#0369a1", fontWeight: 600 }}>{row.duration}</TableCell>
                            <TableCell sx={{ fontWeight: 800, color: "#047857" }}>{row.maxMarks}</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: "#be123c" }}>{row.passingMarks}</TableCell>
                            <TableCell>
                              <Button size="small" variant="outlined" onClick={() => {
                                setTagSelections(parseTestTags(row.tagTestId || row.tag));
                                setTagError("");
                                setTagDialog({
                                  schedule: row.schedule,
                                  subjectIndex: row.subjectIndex,
                                  subjectName: row.subjectName,
                                  subject: row.sub,
                                });
                              }}
                                sx={{ textTransform: "none", fontSize: "10.4px", fontWeight: 700, py: 0.1, px: 1, minWidth: 0, borderRadius: RAD_SM, color: row.tag ? "#0d9488" : "#475569", borderColor: row.tag ? "#5eead4" : "#cbd5e1", bgcolor: row.tag ? "#f0fdfa" : "#fff" }}>
                                {formatTestTag(row.tag)}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <Switch size="small" checked={isActive} onChange={() => handleToggleStatus(row.schedule)}
                                sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" }, "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#10b981", opacity: 1 } }} />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.5} flexWrap="nowrap">
                                <Button size="small" variant="outlined" startIcon={<EditOutlinedIcon sx={{ fontSize: "12px !important" }} />} onClick={() => openEditRow(row)}
                                  sx={{ textTransform: "none", fontSize: "10.4px", fontWeight: 700, py: 0.1, px: 0.9, minWidth: 0, borderRadius: RAD_SM, color: "#4f46e5", borderColor: "#a5b4fc", bgcolor: "#eef2ff", "& .MuiButton-startIcon": { mr: 0.3 } }}>
                                  Edit
                                </Button>
                                <Button size="small" variant="outlined" startIcon={<CloseIcon sx={{ fontSize: "12px !important" }} />} onClick={() => setConfirmDelete({ schedule: row.schedule, subjectIndex: row.subjectIndex, name: `${row.subjectName} (${row.className})` })}
                                  sx={{ textTransform: "none", fontSize: "10.4px", fontWeight: 700, py: 0.1, px: 0.9, minWidth: 0, borderRadius: RAD_SM, color: "#e11d48", borderColor: "#fda4af", bgcolor: "#fff1f2", "& .MuiButton-startIcon": { mr: 0.3 } }}>
                                  Remove
                                </Button>
                                <Button size="small" variant="outlined" onClick={() => setPurgeTarget(row)}
                                  sx={{ textTransform: "none", fontSize: "10.4px", fontWeight: 700, py: 0.1, px: 0.9, minWidth: 0, borderRadius: RAD_SM, color: "#d97706", borderColor: "#fcd34d", bgcolor: "#fffbeb", whiteSpace: "nowrap" }}>
                                  Purge Marks
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                          <Box
                            sx={{
                              width: 46,
                              height: 46,
                              mx: "auto",
                              mb: 1,
                              borderRadius: RAD,
                              background: "linear-gradient(135deg, #eef2ff, #f0fdfa)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <InboxOutlinedIcon sx={{ fontSize: 25, color: "#6366f1" }} />
                          </Box>
                          <Typography sx={{ fontSize: "11.3px", color: "#475569", fontWeight: 700 }}>
                            {hasSearched ? "No Data" : "Class, Section aur Exam Type chunein"}
                          </Typography>
                          <Typography sx={{ fontSize: "10.2px", color: "#94a3b8", mt: 0.2 }}>
                            {hasSearched ? "Filters badal kar ya Inactive/Active toggle karke dekhein." : "Phir upar Search button dabayein."}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Card>
        </>
      )}

      {/* ═══ Tag Test Dialog ═══ */}
      <Dialog open={Boolean(tagDialog)} onClose={closeTagDialog} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: RAD, overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #14b8a6, #6366f1, #ec4899)" }} />
        <DialogTitle sx={{ py: 1, px: 2, fontSize: "12.3px", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <span>Tag a test — {tagDialog?.subjectName}</span>
          <IconButton size="small" aria-label="Close" onClick={closeTagDialog}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ fontSize: "11px", color: "#475569", lineHeight: 1.65, mb: 1.5, mt: 1 }}>
            This exam covers {tagSections.length} section(s), and each section normally sits its own paper — tag every test that feeds this exam. Each student is scored from the test they actually sat, scaled onto this exam&apos;s maximum ({tagDialog?.subject?.maxMarks || 0} marks).
          </Typography>
          {tagError ? <Alert severity="error" sx={{ mb: 1.5, py: 0.2, fontSize: "11px", borderRadius: RAD_SM }}>{tagError}</Alert> : null}
          {tagLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}><CircularProgress size={22} /></Box>
          ) : (
            <TF
              select
              focus="#0d9488"
              disabled={!tagOptions.length}
              value={selectedTagKeys}
              onChange={(event) => {
                const nextValues = asArray(event.target.value);
                const optionByValue = new Map(tagOptions.map((option) => [option.value, option]));
                const addedValue = nextValues.find((value) => !selectedTagKeys.includes(value));
                const addedOption = optionByValue.get(addedValue);
                const uniqueValues = addedOption
                  ? nextValues.filter((value) => optionByValue.get(value)?.section !== addedOption.section || value === addedValue)
                  : nextValues;
                const nextSelections = {};
                uniqueValues.forEach((value) => {
                  const option = optionByValue.get(value);
                  if (option) {
                    nextSelections[option.section] = {
                      assignmentId: option._id ? String(option._id) : "",
                      testCode: option.testCode || "",
                    };
                  }
                });
                setTagSelections(nextSelections);
                setTagError("");
              }}
              SelectProps={{
                multiple: true,
                displayEmpty: true,
                MenuProps: menuPaperProps,
                renderValue: (selected) => selected.length
                  ? selected.map((value) => {
                      const option = tagOptions.find((item) => item.value === value);
                      return option ? `${option.section}: ${option.testCode || option.title}` : value;
                    }).join(", ")
                  : <span style={{ color: "#94a3b8" }}>Select one test per section</span>,
              }}
            >
              {tagOptions.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={{ fontSize: "11.5px" }}>
                  Section {option.section} — {option.testCode || "No code"} · {option.title}
                </MenuItem>
              ))}
            </TF>
          )}
          {!tagLoading && !tagOptions.length ? (
            <Alert severity="info" sx={{ mt: 1.5, py: 0.2, fontSize: "11px", borderRadius: RAD_SM }}>
              No test assignments match this class and subject.
            </Alert>
          ) : null}
          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
            {tagSections.map((section) => {
              const selected = tagSelections[section];
              const testCode = typeof selected === "string" ? selected : selected?.testCode;
              return (
                <Chip
                  key={section}
                  size="small"
                  label={`${section}: ${testCode || "Select a test"}`}
                  sx={{
                    height: 21,
                    fontSize: "10px",
                    fontWeight: 700,
                    borderRadius: RAD_SM,
                    bgcolor: testCode ? "#dcfce7" : "#f1f5f9",
                    color: testCode ? "#15803d" : "#64748b",
                    border: `1px solid ${testCode ? "#86efac" : "#e2e8f0"}`,
                  }}
                />
              );
            })}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ borderTop: "1px solid #e2e8f0", px: 2, py: 1, bgcolor: "#fafbff" }}>
          <Button size="small" onClick={closeTagDialog} sx={{ textTransform: "none", fontSize: "10.8px", borderRadius: RAD_SM }}>Cancel</Button>
          <Button size="small" variant="contained" onClick={handleSaveTag} disabled={tagLoading} sx={{ textTransform: "none", fontSize: "10.8px", fontWeight: 800, borderRadius: RAD_SM, background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 3px 10px rgba(249,115,22,0.3)" }}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* ═══ Purge Marks Confirmation ═══ */}
      <Dialog open={Boolean(purgeTarget)} onClose={() => setPurgeTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: RAD, overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #e11d48, #f97316, #f59e0b)" }} />
        <DialogTitle sx={{ py: 1, px: 2, fontSize: "12.3px", fontWeight: 800, bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>Purge Marks</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Alert severity="warning" sx={{ mt: 1, fontSize: "11.2px", borderRadius: RAD_SM }}>
            Delete all entered marks for <b>{purgeTarget?.subjectName}</b> ({purgeTarget?.className} - {purgeTarget?.examType})? This cannot be undone.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setPurgeTarget(null)} sx={{ textTransform: "none", fontSize: "10.8px", borderRadius: RAD_SM }}>Cancel</Button>
          <Button size="small" variant="contained" onClick={handlePurgeMarks} sx={{ textTransform: "none", fontSize: "10.8px", fontWeight: 800, borderRadius: RAD_SM, background: "linear-gradient(135deg,#e11d48,#f97316)", boxShadow: "0 3px 10px rgba(225,29,72,0.3)" }}>Purge Marks</Button>
        </DialogActions>
      </Dialog>

      <DeleteConfirmDialog
        record={confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDeleteRow}
      />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
      <Snackbar
        open={Boolean(filterNotice)}
        autoHideDuration={4000}
        onClose={() => setFilterNotice("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity="error" variant="filled" onClose={() => setFilterNotice("")} sx={{ fontSize: "11.2px", borderRadius: RAD_SM }}>
          {filterNotice}
        </Alert>
      </Snackbar>
    </Box>
  );
}