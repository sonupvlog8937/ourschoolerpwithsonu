import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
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
import DownloadIcon from "@mui/icons-material/Download";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SearchIcon from "@mui/icons-material/Search";
import UploadIcon from "@mui/icons-material/Upload";
import {
  downloadExamTemplate,
  fetchExam,
  fetchExamOptions,
  fetchExamStudents,
  importExamRemarks,
} from "../../../state/examSlice";
import { ExamNotices, getCurrentAcademicSession, getSessionTermOptions } from "./examShared";

const RESOURCE = "subject-remarks-all";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

// Design tokens
const R = "3px";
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

const outlineBtnSx = (color, bg) => ({
  textTransform: "none",
  fontSize: 12,
  fontWeight: 600,
  borderRadius: R,
  px: 1.5,
  color,
  borderColor: `${color}66`,
  bgcolor: bg,
  transition: EASE,
  "&:hover": { borderColor: color, bgcolor: bg, transform: "translateY(-1px)" },
});

export default function SubjectRemarksAll() {
  const dispatch = useDispatch();
  const options = useSelector((s) => s.exam?.options || {});
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const schedules = useSelector((s) => s.exam?.byResource?.schedule || []);
  const examSystems = useSelector((s) => s.exam?.byResource?.system || []);
  const allRemarkDocs = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const singleRemarkDocs = useSelector((s) => s.exam?.byResource?.["subject-remarks"] || []);
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [filters, setFilters] = useState({ classId: "", section: "", term: "", examType: "" });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [grid, setGrid] = useState({});
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    dispatch(fetchExamOptions());
    dispatch(fetchExam("schedule"));
    dispatch(fetchExam("system"));
    dispatch(fetchExam(RESOURCE));
    dispatch(fetchExam("subject-remarks"));
  }, [dispatch]);

  const currentSession = getCurrentAcademicSession(options, allMasterSettings);
  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const termOptions = useMemo(
    () => getSessionTermOptions(options?.terms || [], currentSession),
    [options, currentSession]
  );
  const examTypeOptions = useMemo(() => options?.examTypes || [], [options]);
  const allSubjects = useMemo(() => options?.subjects || [], [options]);

  const classLabel = useMemo(
    () => classOptions.find((c) => c.value === filters.classId)?.label || "",
    [classOptions, filters.classId]
  );

  const subjectsList = useMemo(() => {
    if (!classLabel) return [];
    const matchedSch = (schedules || []).filter((sch) => {
      if (sch.status === "Inactive") return false;
      if (sch.className !== classLabel) return false;
      if (filters.section && sch.section && sch.section !== filters.section) return false;
      if (filters.examType && sch.examType !== filters.examType && sch.examName !== filters.examType) return false;
      return true;
    });
    const set = new Set();
    matchedSch.forEach((sch) => (sch.subjects || []).forEach((s) => s.subjectName && set.add(s.subjectName)));
    if (set.size > 0) return Array.from(set);

    const sys = (examSystems || []).find(
      (s) => s.className === classLabel || (s.classAssignments || []).some((a) => a.className === classLabel)
    );
    if (sys) {
      const subs = sys.subjects?.length
        ? sys.subjects
        : (sys.subjectAssignments || []).filter((a) => a.enabled !== false);
      subs.forEach((s) => s.subjectName && set.add(s.subjectName));
    }
    if (set.size > 0) return Array.from(set);

    const cls = classOptions.find((c) => c.value === filters.classId);
    if (cls?.subjectIds?.length) {
      allSubjects.filter((s) => cls.subjectIds.includes(s.id)).forEach((s) => set.add(s.label));
    }
    return Array.from(set);
  }, [schedules, examSystems, classOptions, allSubjects, classLabel, filters.classId, filters.section, filters.examType]);

  const setFilter = (key) => (e) => setFilters((p) => ({ ...p, [key]: e.target.value }));

  const handleSearch = async () => {
    setErrMsg("");
    setMsg("");
    if (!filters.classId || !filters.term) {
      setErrMsg("Please select Class and Term.");
      return;
    }
    setStudentsLoading(true);
    setHasSearched(true);
    try {
      const [list, freshAll, freshSingle] = await Promise.all([
        dispatch(fetchExamStudents({ classId: filters.classId, section: filters.section || undefined })).unwrap(),
        dispatch(fetchExam(RESOURCE)).unwrap().catch(() => null),
        dispatch(fetchExam("subject-remarks")).unwrap().catch(() => null),
      ]);
      const studentArr = Array.isArray(list) ? list : [];
      setStudents(studentArr);

      const docsAll = freshAll?.records || allRemarkDocs || [];
      const docsSingle = freshSingle?.records || singleRemarkDocs || [];
      const combined = [...docsAll, ...docsSingle];

      const init = {};
      studentArr.forEach((stu) => {
        const rowMap = {};
        subjectsList.forEach((subj) => {
          const found = combined.find(
            (r) =>
              r.subject === subj &&
              (r.admissionNo === stu.admissionNo || String(r.studentId) === String(stu.value)) &&
              (!filters.term || r.term === filters.term || !r.term) &&
              (!filters.examType || r.examType === filters.examType || !r.examType)
          );
          rowMap[subj] = found?.remark || "";
        });
        init[stu.value] = rowMap;
      });
      setGrid(init);
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Unable to load students.");
    } finally {
      setStudentsLoading(false);
    }
  };

  const onEnterSearch = (e) => {
    if (e.key === "Enter" && !studentsLoading) handleSearch();
  };

  const setRemark = (sid, subj, val) => {
    setGrid((p) => ({
      ...p,
      [sid]: { ...(p[sid] || {}), [subj]: val },
    }));
  };

  const effectiveExamName = filters.examType
    ? `${classLabel} - ${filters.examType}`
    : `${classLabel} - ${filters.term}`;

  // How many remarks are filled (for the little progress chip)
  const filledCount = useMemo(() => {
    let n = 0;
    students.forEach((stu) => {
      subjectsList.forEach((subj) => {
        if (String(grid[stu.value]?.[subj] || "").trim() !== "") n += 1;
      });
    });
    return n;
  }, [students, subjectsList, grid]);

  const totalCells = students.length * subjectsList.length;

  const handleSaveRemarks = async () => {
    setErrMsg("");
    setMsg("");
    const rows = [];
    students.forEach((stu) => {
      Object.entries(grid[stu.value] || {}).forEach(([subj, remark]) => {
        if (String(remark || "").trim() === "") return;
        rows.push({
          studentId: stu.value,
          studentName: stu.studentName || stu.label,
          admissionNo: stu.admissionNo,
          rollNumber: stu.rollNumber,
          subject: subj,
          remark: String(remark).trim(),
          examType: filters.examType || "",
          term: filters.term,
        });
      });
    });
    if (!rows.length) {
      setErrMsg("Enter at least one remark before saving.");
      return;
    }
    try {
      const res = await dispatch(
        importExamRemarks({
          className: classLabel,
          section: filters.section || "",
          term: filters.term,
          examType: filters.examType || "",
          examName: effectiveExamName,
          session: currentSession,
          rows,
        })
      ).unwrap();
      setMsg(res?.message || "Remarks saved successfully.");
      dispatch(fetchExam(RESOURCE));
      dispatch(fetchExam("subject-remarks"));
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Failed to save remarks.");
    }
  };

  const handleDownloadTemplate = () => {
    downloadExamTemplate({
      kind: "remarks",
      className: classLabel,
      section: filters.section,
      examName: effectiveExamName,
      examType: filters.examType,
      term: filters.term,
    });
  };

  const handleUploadExcel = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrMsg("");
    setMsg("");
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
      const mapped = [];
      rows.forEach((r) => {
        const name = String(r.Name || r.name || r.studentName || "").trim();
        const adm = String(r["Admission NO"] || r["Admission No"] || r.admissionNo || "");
        const roll = String(r["Roll No"] || r["Roll NO"] || r.rollNumber || "");
        if (!adm && !name) return;
        Object.keys(r).forEach((k) => {
          if (["S.No", "SNO", "Admission NO", "Admission No", "Roll No", "Roll NO", "Name", "name", "studentName", "admissionNo", "rollNumber", "Exam Type", "examType"].includes(k)) return;
          const val = String(r[k] || "").trim();
          if (!val) return;
          mapped.push({
            studentName: name,
            admissionNo: adm,
            rollNumber: roll,
            subject: k,
            remark: val,
            examType: filters.examType || "",
            term: filters.term,
          });
        });
      });
      if (!mapped.length) {
        setErrMsg("No remarks found in file.");
        return;
      }
      const res = await dispatch(
        importExamRemarks({
          className: classLabel,
          section: filters.section || "",
          term: filters.term,
          examType: filters.examType || "",
          examName: effectiveExamName,
          session: currentSession,
          rows: mapped,
        })
      ).unwrap();
      setMsg(res?.message || `Imported ${mapped.length} remarks.`);
      handleSearch();
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Unable to upload remarks file.");
    }
  };

  const headCellSx = {
    fontWeight: 700,
    fontSize: 11.5,
    color: "#fff",
    py: 0.9,
    whiteSpace: "nowrap",
    background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
    borderBottom: "none",
  };

  const hasStudents = students.length > 0;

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
          mb: 1.5,
          px: 1.5,
          py: 1,
          color: "#fff",
          borderRadius: R,
          background: "linear-gradient(90deg,#6366f1,#8b5cf6 40%,#ec4899 75%,#f59e0b)",
          boxShadow: "0 4px 14px rgba(99,102,241,0.25)",
        }}
      >
        <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Subject Remarks</Typography>
        <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
          Term / exam-wise remarks for every student and subject
        </Typography>
      </Box>

      {/* STEP 1 */}
      <Section step={1} color={C.indigo} title="Select class & term" hint="Class and Term are required (press Enter to search)">
        <Box
          onKeyDown={onEnterSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 1fr auto" },
            gap: 1.25,
            alignItems: "end",
          }}
        >
          <SelectField label="Class *" color={C.teal} placeholder="Select Class" value={filters.classId} onChange={setFilter("classId")} options={classOptions} />
          <SelectField label="Section" color={C.amber} placeholder="All Sections" value={filters.section} onChange={setFilter("section")} options={sectionOptions} />
          <SelectField label="Term *" color={C.pink} placeholder="Select Term" value={filters.term} onChange={setFilter("term")} options={termOptions} />
          <SelectField label="Exam (PT / SEM)" color={C.indigo} placeholder="Whole term" value={filters.examType} onChange={setFilter("examType")} options={examTypeOptions} />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={studentsLoading}
            startIcon={studentsLoading ? <CircularProgress size={13} sx={{ color: "#fff" }} /> : <SearchIcon sx={{ fontSize: 16 }} />}
            sx={{ ...actionBtnSx(C.orange, C.amber), height: 34, minWidth: 110 }}
          >
            {studentsLoading ? "Searching..." : "Search"}
          </Button>
        </Box>
      </Section>

      {/* STEP 2 */}
      <Section
        step={2}
        color={C.teal}
        title="Write remarks"
        hint={
          hasStudents
            ? `${students.length} students · ${subjectsList.length} subjects · ${filledCount}/${totalCells} remarks filled`
            : "Search a class above to load students"
        }
        action={
          hasStudents ? (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                startIcon={<DownloadIcon sx={{ fontSize: 15 }} />}
                onClick={handleDownloadTemplate}
                sx={outlineBtnSx("#334155", "#fff")}
              >
                Template
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<UploadIcon sx={{ fontSize: 15 }} />}
                onClick={() => fileRef.current?.click()}
                sx={outlineBtnSx("#0d9488", "#f0fdfa")}
              >
                Upload
              </Button>
              <input ref={fileRef} type="file" hidden accept=".xlsx,.xls,.csv" onChange={handleUploadExcel} />
              <Button
                size="small"
                variant="contained"
                disabled={saving}
                onClick={handleSaveRemarks}
                startIcon={saving ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <SaveOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={actionBtnSx("#f97316", "#ea580c")}
              >
                {saving ? "Saving..." : "Save Remarks"}
              </Button>
            </Stack>
          ) : null
        }
      >
        {errMsg ? <Alert severity="error" sx={{ mb: 1.25, fontSize: 12, py: 0, borderRadius: R }}>{errMsg}</Alert> : null}
        {msg ? (
          <Alert severity="success" sx={{ mb: 1.25, fontSize: 12, py: 0, borderRadius: R }} onClose={() => setMsg("")}>
            {msg}
          </Alert>
        ) : null}

        {studentsLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={26} sx={{ color: C.indigo }} />
          </Box>
        ) : !hasSearched || !hasStudents ? (
          <Stack alignItems="center" spacing={0.75} sx={{ py: 5, color: "#94a3b8" }}>
            <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
            <Typography sx={{ fontSize: 12 }}>
              {!hasSearched
                ? "Select class and term, then click Search to load students"
                : "No students found for the selected criteria"}
            </Typography>
          </Stack>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto", maxHeight: 520 }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 860 }}>
              <TableHead>
                <TableRow>
                  {["Roll No", "Username", "Name", "Sec"].map((h) => (
                    <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                  ))}
                  {subjectsList.map((subj, idx) => (
                    <TableCell
                      key={subj}
                      sx={{ ...headCellSx, background: ACCENTS[idx % ACCENTS.length], minWidth: 170 }}
                    >
                      {subj}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((stu, idx) => {
                  const dot = ACCENTS[idx % ACCENTS.length];
                  return (
                    <TableRow
                      key={stu.value}
                      hover
                      sx={{
                        transition: EASE,
                        "& td": { borderBottom: "1px solid #f1f5f9" },
                        "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                        "&:hover": { bgcolor: "#eef2ff !important" },
                      }}
                    >
                      <TableCell sx={{ fontSize: 11.5, color: C.muted }}>{stu.rollNumber || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{stu.username || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                          <Box sx={{ width: 7, height: 7, borderRadius: "1px", bgcolor: dot, flexShrink: 0 }} />
                          <span>{stu.studentName || stu.label}</span>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{stu.section || "-"}</TableCell>
                      {subjectsList.map((subj, si) => {
                        const color = ACCENTS[si % ACCENTS.length];
                        const filled = String(grid[stu.value]?.[subj] || "").trim() !== "";
                        return (
                          <TableCell key={subj} sx={{ bgcolor: `${color}0a` }}>
                            <TextField
                              fullWidth
                              size="small"
                              placeholder="Enter remark"
                              value={grid[stu.value]?.[subj] || ""}
                              onChange={(e) => setRemark(stu.value, subj, e.target.value)}
                              inputProps={{ style: { padding: "5px 8px", fontSize: 12 } }}
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  borderRadius: R,
                                  bgcolor: "#fff",
                                  transition: EASE,
                                  "& fieldset": { borderColor: filled ? `${color}88` : C.line },
                                  "&:hover fieldset": { borderColor: color },
                                  "&.Mui-focused fieldset": { borderColor: color, borderWidth: "1px" },
                                },
                              }}
                            />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Section>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}