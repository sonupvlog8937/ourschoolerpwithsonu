import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SearchIcon from "@mui/icons-material/Search";
import {
  fetchExam,
  fetchExamOptions,
  fetchExamStudents,
  saveCoScholasticMarksBulk,
} from "../../../state/examSlice";
import { ExamNotices, getCurrentAcademicSession, getSessionTermOptions } from "./examShared";

const RESOURCE = "co-scholastic-marks";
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

// Compact version for inputs inside table cells
const cellFieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: C.line },
    "&:hover fieldset": { borderColor: color },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: "1px" },
  },
  "& .MuiOutlinedInput-input": { py: "5px", px: "8px" },
});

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

const chipSx = (color) => ({
  display: "inline-block",
  px: 0.9,
  py: 0.15,
  fontSize: 10.5,
  fontWeight: 700,
  borderRadius: "2px",
  color,
  bgcolor: `${color}18`,
  border: `1px solid ${color}44`,
});

export default function CoScholasticMarks() {
  const dispatch = useDispatch();
  const options = useSelector((s) => s.exam?.options || {});
  const coMarksDocs = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const coGrades = useSelector((s) => s.exam?.byResource?.["co-scholastic-grade"] || []);
  const coAreas = useSelector((s) => s.exam?.byResource?.["co-scholastic-area"] || []);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [filters, setFilters] = useState({
    classId: "",
    section: "",
    examSystemId: "",
    term: "",
    area: "",
  });
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [grid, setGrid] = useState({}); // grid[studentId] = { grade, obtainedMarks, remark }
  const [studentFilter, setStudentFilter] = useState("");
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    dispatch(fetchExamOptions());
    dispatch(fetchExam(RESOURCE));
    dispatch(fetchExam("co-scholastic-grade"));
    dispatch(fetchExam("co-scholastic-area"));
  }, [dispatch]);

  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const examSystemOptions = useMemo(() => options?.examSystems || [], [options]);
  const areaOptions = useMemo(() => options?.areas || [], [options]);
  const defaultSession = getCurrentAcademicSession(options, allMasterSettings);
  const termOptions = useMemo(
    () => getSessionTermOptions(options?.terms, defaultSession),
    [options, defaultSession]
  );

  const examSystemSelectOptions = useMemo(
    () => examSystemOptions.map((s) => ({ value: s.value, label: s.name || s.label })),
    [examSystemOptions]
  );

  const classLabel = useMemo(
    () => classOptions.find((c) => c.value === filters.classId)?.label || "",
    [classOptions, filters.classId]
  );

  // Resolve grade options dynamically from CoScholasticArea -> CoScholasticGrade
  const areaGradeOptions = useMemo(() => {
    const areaDoc = (coAreas || []).find((a) => a.name === filters.area);
    const gradeSys =
      (coGrades || []).find((g) => areaDoc?.gradingSystemId && String(g._id) === String(areaDoc.gradingSystemId)) ||
      (coGrades || []).find((g) => areaDoc?.gradingSystem && g.name === areaDoc.gradingSystem) ||
      coGrades?.[0];
    if (gradeSys?.grades?.length) {
      return gradeSys.grades.map((b) => ({
        value: b.grade,
        label: `${b.grade}${b.description ? ` - ${b.description}` : ""}`,
        gradePoint: b.gradePoint ?? 0,
      }));
    }
    return (coGrades || []).map((g) => ({
      value: g.name,
      label: g.name,
      gradePoint: g.gradePoint ?? 0,
    }));
  }, [coAreas, coGrades, filters.area]);

  const setFilter = (key) => (e) => setFilters((p) => ({ ...p, [key]: e.target.value }));

  const handleSearch = async () => {
    setErrMsg("");
    setMsg("");
    if (!filters.classId || !filters.section || !filters.term || !filters.area) {
      setErrMsg("Please select Class, Section, Term, and Co Scholastic Area.");
      return;
    }
    setStudentsLoading(true);
    setHasSearched(true);
    setStudentFilter("");
    try {
      const [list, freshDocs] = await Promise.all([
        dispatch(fetchExamStudents({ classId: filters.classId, section: filters.section })).unwrap(),
        dispatch(fetchExam(RESOURCE)).unwrap().catch(() => null),
      ]);
      const studentArr = Array.isArray(list) ? list : [];
      setStudents(studentArr);

      const docs = freshDocs?.records || coMarksDocs || [];
      const init = {};
      studentArr.forEach((stu) => {
        const existing = docs.find(
          (d) =>
            d.area === filters.area &&
            (!filters.term || d.term === filters.term || !d.term) &&
            (d.admissionNo === stu.admissionNo || String(d.studentId) === String(stu.value))
        );
        init[stu.value] = {
          grade: existing?.grade || "",
          obtainedMarks: existing?.obtainedMarks ?? "",
          remark: existing?.remark || "",
        };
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

  const handleSave = async () => {
    setErrMsg("");
    setMsg("");
    const rows = students
      .filter((stu) => {
        const g = grid[stu.value];
        return g && (g.grade || g.obtainedMarks !== "" || g.remark);
      })
      .map((stu) => {
        const g = grid[stu.value];
        return {
          studentId: stu.value,
          studentName: stu.studentName || stu.label,
          admissionNo: stu.admissionNo,
          rollNumber: stu.rollNumber,
          grade: g.grade || "",
          obtainedMarks: g.obtainedMarks !== "" ? Number(g.obtainedMarks) : 0,
          remark: g.remark || "",
        };
      });

    if (!rows.length) {
      setErrMsg("Enter grade or marks for at least one student.");
      return;
    }

    try {
      const res = await dispatch(
        saveCoScholasticMarksBulk({
          className: classLabel,
          section: filters.section,
          examSystemId: filters.examSystemId || undefined,
          term: filters.term,
          area: filters.area,
          session: defaultSession,
          rows,
        })
      ).unwrap();
      setMsg(res?.message || "Co-scholastic marks saved successfully.");
      dispatch(fetchExam(RESOURCE));
    } catch (err) {
      setErrMsg(typeof err === "string" ? err : "Failed to save co-scholastic marks.");
    }
  };

  const hasStudents = students.length > 0;

  const filledCount = useMemo(
    () =>
      students.filter((s) => {
        const g = grid[s.value];
        return g && (g.grade || g.obtainedMarks !== "" || g.remark);
      }).length,
    [students, grid]
  );

  const visibleStudents = useMemo(() => {
    const q = studentFilter.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.studentName, s.label, s.rollNumber, s.username, s.admissionNo]
        .filter((v) => v !== undefined && v !== null)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [students, studentFilter]);

  const headCellSx = {
    fontWeight: 700,
    fontSize: 11.5,
    color: "#fff",
    py: 0.9,
    whiteSpace: "nowrap",
    background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
    borderBottom: "none",
  };

  const updateRow = (sid, row, patch) => setGrid((p) => ({ ...p, [sid]: { ...row, ...patch } }));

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
        <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Co-Scholastic Exam Marks</Typography>
        <Typography sx={{ fontSize: 11, opacity: 0.9 }}>
          Pick class, term and area, then give grades and remarks to every student
        </Typography>
      </Box>

      {/* STEP 1 */}
      <Section step={1} color={C.indigo} title="Select class & area" hint="Class, Section, Term and Area are required (press Enter to search)">
        <Box
          onKeyDown={onEnterSearch}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)", lg: "repeat(5, 1fr) auto" },
            gap: 1.25,
            alignItems: "end",
          }}
        >
          <SelectField label="Class *" color={C.teal} placeholder="Select Class" value={filters.classId} onChange={setFilter("classId")} options={classOptions} />
          <SelectField label="Section *" color={C.amber} placeholder="Select Section" value={filters.section} onChange={setFilter("section")} options={sectionOptions} />
          <SelectField label="Exam System" color={C.indigo} placeholder="Select Exam System" value={filters.examSystemId} onChange={setFilter("examSystemId")} options={examSystemSelectOptions} />
          <SelectField label="Term *" color={C.pink} placeholder="Select Term" value={filters.term} onChange={setFilter("term")} options={termOptions} />
          <SelectField label="Co Scholastic Area *" color={C.teal} placeholder="Select Area" value={filters.area} onChange={setFilter("area")} options={areaOptions} />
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
        title={filters.area && hasStudents ? `Grades — ${filters.area}` : "Enter grades & remarks"}
        hint={
          hasStudents
            ? `${students.length} student(s) · ${filledCount} filled · picking a grade fills the points automatically`
            : "Search a class above to load students"
        }
        action={
          hasStudents ? (
            <Button
              size="small"
              variant="contained"
              disabled={saving}
              onClick={handleSave}
              startIcon={saving ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <SaveOutlinedIcon sx={{ fontSize: 15 }} />}
              sx={actionBtnSx("#6366f1", "#8b5cf6")}
            >
              {saving ? "Saving..." : "Save Marks"}
            </Button>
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
        ) : (
          <>
            {hasStudents ? (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }} sx={{ mb: 1.25 }}>
                <Box sx={{ width: { xs: "100%", sm: 280 } }}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Find student by name, roll no..."
                    value={studentFilter}
                    onChange={(e) => setStudentFilter(e.target.value)}
                    sx={fieldSx}
                  />
                </Box>
                <Box component="span" sx={chipSx(C.teal)}>{filledCount}/{students.length} filled</Box>
                {filters.term ? <Box component="span" sx={chipSx(C.pink)}>{filters.term}</Box> : null}
                {filters.area ? <Box component="span" sx={chipSx(C.amber)}>{filters.area}</Box> : null}
              </Stack>
            ) : null}

            <TableContainer
              component={Paper}
              elevation={0}
              sx={{ border: `1px solid ${C.line}`, borderRadius: R, overflow: "auto", maxHeight: 520 }}
            >
              <Table size="small" stickyHeader sx={{ minWidth: 860 }}>
                <TableHead>
                  <TableRow>
                    {["S.No.", "Username", "Name", "Adm No.", "Roll No."].map((h) => (
                      <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                    ))}
                    {hasStudents ? (
                      <>
                        <TableCell sx={{ ...headCellSx, background: C.indigo, minWidth: 150 }}>Grade</TableCell>
                        <TableCell sx={{ ...headCellSx, background: C.teal, width: 110 }}>Points / Marks</TableCell>
                        <TableCell sx={{ ...headCellSx, background: C.pink, minWidth: 170 }}>Remark</TableCell>
                      </>
                    ) : null}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {hasStudents && visibleStudents.length > 0 ? (
                    visibleStudents.map((stu, idx) => {
                      const row = grid[stu.value] || { grade: "", obtainedMarks: "", remark: "" };
                      const dot = ACCENTS[idx % ACCENTS.length];
                      const sno = students.indexOf(stu) + 1; // stable S.No. while filtering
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
                          <TableCell sx={{ fontSize: 11.5, color: C.muted }}>{sno}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{stu.username || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                              <Box sx={{ width: 7, height: 7, borderRadius: "1px", bgcolor: dot, flexShrink: 0 }} />
                              <span>{stu.studentName || stu.label}</span>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>{stu.admissionNo || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5 }}>{stu.rollNumber || "-"}</TableCell>

                          <TableCell sx={{ minWidth: 150, bgcolor: `${C.indigo}0a` }}>
                            {areaGradeOptions.length > 0 ? (
                              <TextField
                                select
                                fullWidth
                                size="small"
                                value={row.grade}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const matched = areaGradeOptions.find((g) => g.value === val);
                                  updateRow(stu.value, row, {
                                    grade: val,
                                    ...(matched ? { obtainedMarks: matched.gradePoint } : {}),
                                  });
                                }}
                                sx={cellFieldSx(C.indigo)}
                                SelectProps={{
                                  displayEmpty: true,
                                  MenuProps: { PaperProps: { sx: { borderRadius: R, maxHeight: 260 } } },
                                }}
                              >
                                <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>Select Grade</MenuItem>
                                {areaGradeOptions.map((g) => (
                                  <MenuItem key={g.value} value={g.value} sx={{ fontSize: 12, minHeight: 30 }}>{g.label}</MenuItem>
                                ))}
                              </TextField>
                            ) : (
                              <TextField
                                fullWidth
                                size="small"
                                placeholder="Grade"
                                value={row.grade}
                                onChange={(e) => updateRow(stu.value, row, { grade: e.target.value })}
                                sx={cellFieldSx(C.indigo)}
                              />
                            )}
                          </TableCell>

                          <TableCell sx={{ width: 110, bgcolor: `${C.teal}0a` }}>
                            <TextField
                              fullWidth
                              size="small"
                              type="number"
                              placeholder="0"
                              value={row.obtainedMarks}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => updateRow(stu.value, row, { obtainedMarks: e.target.value })}
                              sx={cellFieldSx(C.teal)}
                            />
                          </TableCell>

                          <TableCell sx={{ minWidth: 170, bgcolor: `${C.pink}0a` }}>
                            <TextField
                              fullWidth
                              size="small"
                              placeholder="Remark"
                              value={row.remark}
                              onChange={(e) => updateRow(stu.value, row, { remark: e.target.value })}
                              sx={cellFieldSx(C.pink)}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5, color: "#94a3b8", border: "none" }}>
                        <Stack alignItems="center" spacing={0.75}>
                          <InboxOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                          <Typography sx={{ fontSize: 12 }}>
                            {!hasSearched
                              ? "Select class, section, term and area, then click Search"
                              : hasStudents
                                ? "No students match your search"
                                : "No students found for these filters"}
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {hasStudents ? (
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1.5 }}>
                <Button
                  variant="contained"
                  disabled={saving}
                  onClick={handleSave}
                  startIcon={saving ? <CircularProgress size={12} sx={{ color: "#fff" }} /> : <SaveOutlinedIcon sx={{ fontSize: 15 }} />}
                  sx={{ ...actionBtnSx("#6366f1", "#8b5cf6"), px: 3 }}
                >
                  {saving ? "Saving..." : "Save Marks"}
                </Button>
              </Box>
            ) : null}
          </>
        )}
      </Section>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}