import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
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
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import InboxIcon from "@mui/icons-material/Inbox";
import RateReviewIcon from "@mui/icons-material/RateReview";
import GroupsIcon from "@mui/icons-material/Groups";
import {
  clearStudentInfoNotice,
  deleteStudentRemark,
  fetchClassDropdown,
  fetchStudentRemarks,
  saveStudentRemark,
} from "../../../state/studentInfoSlice";
import { useStudentDropdownOptions } from "./studentInfoHooks";

/* ---------- design tokens ---------- */
const R = "4px";
const AVATAR_COLORS = ["#4f46e5", "#0d9488", "#db2777", "#ea580c", "#7c3aed", "#0284c7"];
const QUICK_REMARKS = [
  { text: "Excellent performance", color: "#15803d", bg: "#f0fdf4" },
  { text: "Needs improvement", color: "#c2410c", bg: "#fff7ed" },
  { text: "Good behaviour", color: "#0d9488", bg: "#f0fdfa" },
  { text: "Irregular attendance", color: "#dc2626", bg: "#fef2f2" },
  { text: "Homework not done", color: "#7c3aed", bg: "#f5f3ff" },
  { text: "Active in class", color: "#0284c7", bg: "#f0f9ff" },
];

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  return `${dt.getDate()}/${dt.getMonth() + 1}/${dt.getFullYear()}`;
};

const studentLabel = (s) => {
  const name = s.studentName || `${s.firstName || ""} ${s.lastName || ""}`.trim() || "Student";
  return s.admissionNo ? `${name} (${s.admissionNo})` : name;
};
const classIdOf = (classItem) => String(classItem.id || classItem._id || "");
const classNameOf = (classItem) => classItem.name || classItem.class_text || "";

const fieldSx = (color = "#4f46e5") => ({
  borderRadius: R,
  bgcolor: "#f8fafc",
  fontSize: "0.8rem",
  "& fieldset": { borderColor: "#e2e8f0" },
  "&:hover fieldset": { borderColor: color },
  "&.Mui-focused": { bgcolor: "#fff", boxShadow: `0 0 0 3px ${color}22` },
  "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
});
const textFieldSx = (color) => ({ "& .MuiOutlinedInput-root": fieldSx(color) });
const menuItemSx = { fontSize: "0.8rem" };
const placeholder = (t) => <span style={{ color: "#94a3b8" }}>{t}</span>;

const Label = ({ color, children, required }) => (
  <Typography sx={{ fontWeight: 700, color, fontSize: "0.74rem", mb: 0.5 }}>
    {children} {required && <span style={{ color: "#ef4444" }}>*</span>}
  </Typography>
);

const StatTile = ({ icon, label, value, color, bg }) => (
  <Box
    sx={{
      flex: "1 1 160px",
      display: "flex",
      alignItems: "center",
      gap: 1.25,
      p: 1.25,
      borderRadius: "6px",
      bgcolor: bg,
      border: `1px solid ${color}33`,
      borderLeft: `4px solid ${color}`,
    }}
  >
    <Box sx={{ color, display: "flex" }}>{React.cloneElement(icon, { sx: { fontSize: 22 } })}</Box>
    <Box>
      <Typography sx={{ fontSize: "1.15rem", fontWeight: 800, color, lineHeight: 1 }}>{value}</Typography>
      <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: "#475569", mt: 0.3 }}>{label}</Typography>
    </Box>
  </Box>
);

export default function RemarksPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { classes = [], extra = {}, loading, saving, error, success } = useSelector(
    (state) => state.studentInfo || {}
  );
  const remarkData = extra?.studentRemarks || {};
  const records = Array.isArray(remarkData.records) ? remarkData.records : [];
  const sections = Array.isArray(remarkData.sections) ? remarkData.sections : [];

  // Filter states
  const [filterClassId, setFilterClassId] = useState("");
  const [filterSection, setFilterSection] = useState("");
  const [filterStudentId, setFilterStudentId] = useState("");
  const [filterStudentSearch, setFilterStudentSearch] = useState("");
  const [filterSelectedStudent, setFilterSelectedStudent] = useState(null);

  // Modal states
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formClassId, setFormClassId] = useState("");
  const [formSection, setFormSection] = useState("");
  const [formStudentId, setFormStudentId] = useState("");
  const [formStudentSearch, setFormStudentSearch] = useState("");
  const [formSelectedStudent, setFormSelectedStudent] = useState(null);
  const [formRemark, setFormRemark] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });
  const filterStudentResults = useStudentDropdownOptions(
    dispatch,
    filterStudentSearch,
    filterClassId,
    filterSection
  );
  const formStudentResults = useStudentDropdownOptions(
    dispatch,
    formStudentSearch,
    formClassId,
    formSection
  );

  useEffect(() => {
    dispatch(fetchClassDropdown());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchStudentRemarks({ classId: filterClassId, section: filterSection, studentId: filterStudentId }));
  }, [dispatch, filterClassId, filterSection, filterStudentId]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      setOpen(false);
      setEditId(null);
      setFormClassId("");
      setFormSection("");
      setFormStudentId("");
      setFormStudentSearch("");
      setFormSelectedStudent(null);
      setFormRemark("");
      setDeleteTarget(null);
      dispatch(clearStudentInfoNotice());
      dispatch(fetchStudentRemarks({ classId: filterClassId, section: filterSection, studentId: filterStudentId }));
    }
  }, [success, dispatch, filterClassId, filterSection, filterStudentId]);

  useEffect(() => {
    if (error) setToast({ open: true, severity: "error", text: error });
  }, [error]);

  useEffect(() => {
    const searchError = filterStudentResults.error || formStudentResults.error;
    if (searchError) setToast({ open: true, severity: "error", text: searchError });
  }, [filterStudentResults.error, formStudentResults.error]);

  const filteredFilterStudents = useMemo(
    () => filterSelectedStudent && !filterStudentResults.options.some((s) => s._id === filterSelectedStudent._id)
      ? [filterSelectedStudent, ...filterStudentResults.options]
      : filterStudentResults.options,
    [filterSelectedStudent, filterStudentResults.options]
  );
  const filteredFormStudents = useMemo(
    () => formSelectedStudent && !formStudentResults.options.some((s) => s._id === formSelectedStudent._id)
      ? [formSelectedStudent, ...formStudentResults.options]
      : formStudentResults.options,
    [formSelectedStudent, formStudentResults.options]
  );

  const uniqueStudents = useMemo(() => new Set(records.map((r) => r.studentId || r.studentName)).size, [records]);
  const hasFilter = filterClassId || filterSection || filterStudentId;

  const openAddModal = () => {
    setEditId(null);
    setFormClassId(filterClassId || "");
    setFormSection(filterSection || "");
    setFormStudentId(filterStudentId || "");
    setFormSelectedStudent(filterSelectedStudent);
    setFormStudentSearch(filterSelectedStudent ? studentLabel(filterSelectedStudent) : "");
    setFormRemark("");
    setOpen(true);
  };

  const openEditModal = (row) => {
    setEditId(row._id);
    setFormClassId(row.classId || "");
    setFormSection(row.section || "");
    setFormStudentId(row.studentId || "");
    const selected = row.studentId
      ? { _id: row.studentId, studentName: row.studentName || "Student", admissionNo: row.admissionNo || "" }
      : null;
    setFormSelectedStudent(selected);
    setFormStudentSearch(selected ? studentLabel(selected) : "");
    setFormRemark(row.remark || "");
    setOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formStudentId || !formRemark.trim()) {
      setToast({ open: true, severity: "warning", text: "Please select Class, Section, Student and enter a Remark" });
      return;
    }
    dispatch(
      saveStudentRemark({
        id: editId,
        classId: formClassId,
        section: formSection,
        studentId: formStudentId,
        remark: formRemark.trim(),
      })
    );
  };

  const handleClearFilters = () => {
    setFilterClassId("");
    setFilterSection("");
    setFilterStudentId("");
    setFilterStudentSearch("");
    setFilterSelectedStudent(null);
  };

  const dialogTitleSx = { display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 800, color: "#0f172a", fontSize: "0.95rem", py: 1.5 };

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #fdf2f8 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
          overflow: "hidden",
          background: "#fff",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg,#f97316,#db2777,#4f46e5,#0d9488)" }} />

        <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>
          {/* Header */}
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 2 }}>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "#1e293b", lineHeight: 1.2 }}>
                Student Remarks
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: "#64748b" }}>
                Add, edit and review remarks for each student.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: 17 }} />}
              onClick={openAddModal}
              sx={{
                borderRadius: R,
                px: 2,
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "none",
                background: "linear-gradient(135deg, #f97316, #db2777)",
                "&:hover": { boxShadow: "0 4px 12px rgba(219,39,119,.3)", filter: "brightness(.95)" },
              }}
            >
              Add Remark
            </Button>
          </Box>

          {/* Stat tiles */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, mb: 2 }}>
            <StatTile icon={<RateReviewIcon />} label="Remarks listed" value={records.length} color="#4f46e5" bg="#eef2ff" />
            <StatTile icon={<GroupsIcon />} label="Students covered" value={uniqueStudents} color="#0d9488" bg="#f0fdfa" />
          </Box>

          {/* Filters */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, minmax(160px, 1fr)) auto" },
              gap: 1.25,
              alignItems: "end",
              p: 1.25,
              mb: 2,
              borderRadius: R,
              bgcolor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderLeft: "4px solid #f97316",
            }}
          >
            <Box>
              <Label color="#4f46e5">Class</Label>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={filterClassId}
                  onChange={(e) => {
                    setFilterClassId(e.target.value);
                    setFilterStudentId("");
                    setFilterStudentSearch("");
                    setFilterSelectedStudent(null);
                  }}
                  sx={fieldSx("#4f46e5")}
                  renderValue={(sel) => (sel ? classNameOf(classes.find((c) => classIdOf(c) === sel) || {}) || "Select Class" : placeholder("All Classes"))}
                >
                  <MenuItem value="" sx={menuItemSx}>All Classes</MenuItem>
                  {classes.map((c) => (
                    <MenuItem key={classIdOf(c)} value={classIdOf(c)} sx={menuItemSx}>{classNameOf(c)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Label color="#0d9488">Section</Label>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={filterSection}
                  onChange={(e) => {
                    setFilterSection(e.target.value);
                    setFilterStudentId("");
                    setFilterStudentSearch("");
                    setFilterSelectedStudent(null);
                  }}
                  sx={fieldSx("#0d9488")}
                  renderValue={(sel) => sel || placeholder("All Sections")}
                >
                  <MenuItem value="" sx={menuItemSx}>All Sections</MenuItem>
                  {sections.map((sec) => (
                    <MenuItem key={sec} value={sec} sx={menuItemSx}>{sec}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Label color="#db2777">Student</Label>
              <Autocomplete
                fullWidth
                size="small"
                options={filteredFilterStudents}
                value={filterSelectedStudent}
                inputValue={filterStudentSearch}
                loading={filterStudentResults.loading}
                filterOptions={(options) => options}
                getOptionLabel={studentLabel}
                isOptionEqualToValue={(option, value) => option?._id === value?._id}
                onInputChange={(_, value, reason) => {
                  if (reason === "input" || reason === "clear") {
                    setFilterStudentSearch(value);
                    setFilterStudentId("");
                    setFilterSelectedStudent(null);
                  }
                }}
                onChange={(_, value) => {
                  setFilterSelectedStudent(value);
                  setFilterStudentId(value?._id || "");
                  setFilterStudentSearch(value ? studentLabel(value) : "");
                }}
                noOptionsText={filterStudentSearch ? "No matching students" : "No students found"}
                loadingText="Loading students..."
                renderInput={(params) => (
                  <TextField {...params} placeholder="All Students / Search" sx={textFieldSx("#db2777")} />
                )}
              />
            </Box>

            <Button
              variant="outlined"
              startIcon={<FilterAltOffIcon sx={{ fontSize: 16 }} />}
              onClick={handleClearFilters}
              disabled={!hasFilter}
              sx={{ height: 40, px: 1.75, borderRadius: R, textTransform: "none", fontSize: "0.78rem", fontWeight: 700, color: "#e11d48", borderColor: "#fda4af" }}
            >
              Clear
            </Button>
          </Box>

          {/* Table */}
          <TableContainer sx={{ borderRadius: R, border: "1px solid #e2e8f0", overflowX: "auto", maxHeight: "60vh" }}>
            {loading && <LinearProgress sx={{ height: 2 }} />}
            <Table size="small" stickyHeader sx={{ minWidth: 740 }}>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      py: 1,
                      borderBottom: "none",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell sx={{ width: 46 }}>#</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>Remark</TableCell>
                  <TableCell>Added By</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 38, color: "#cbd5e1", mb: 0.5 }} />
                      <Typography sx={{ fontSize: "0.8rem", fontWeight: 600, color: "#94a3b8" }}>
                        {loading ? "Loading remarks..." : "No remarks found"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((row, idx) => {
                    const bar = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                    return (
                      <TableRow
                        key={row._id || idx}
                        hover
                        sx={{
                          bgcolor: idx % 2 === 0 ? "#fff" : "#f8fafc",
                          "&:hover": { bgcolor: "#eef2ff" },
                          "& td": { fontSize: "0.78rem", py: 0.9 },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 700, color: "#64748b", borderLeft: `4px solid ${bar}` }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Avatar sx={{ width: 28, height: 28, fontSize: "0.72rem", fontWeight: 700, bgcolor: bar, borderRadius: "4px" }}>
                              {(row.studentName || "?").charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Button
                                size="small"
                                disabled={!row.studentId}
                                onClick={() => navigate(`/school/students/admission/view/${row.studentId}`)}
                                sx={{
                                  minWidth: 0,
                                  p: 0,
                                  justifyContent: "flex-start",
                                  textTransform: "none",
                                  fontSize: "0.8rem",
                                  fontWeight: 700,
                                  color: "#0f172a",
                                  lineHeight: 1.2,
                                  "&:hover": { color: "#4f46e5", bgcolor: "transparent", textDecoration: "underline" },
                                  "&.Mui-disabled": { color: "#0f172a" },
                                }}
                              >
                                {row.studentName}
                              </Button>
                              {(row.className || row.section) && (
                                <Typography sx={{ fontSize: "0.68rem", color: "#4f46e5", fontWeight: 600 }}>
                                  {[row.className, row.section].filter(Boolean).join(" - ")}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 340, color: "#334155", whiteSpace: "pre-wrap" }}>{row.remark}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.addedBy || "Admin"}
                            size="small"
                            sx={{ height: 20, borderRadius: "3px", fontSize: "0.7rem", bgcolor: "#eef2ff", color: "#4338ca", fontWeight: 700 }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: "#475569", fontWeight: 600, whiteSpace: "nowrap" }}>{fmtDate(row.date)}</TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                            <Tooltip title="Edit remark">
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(row)}
                                sx={{ borderRadius: R, color: "#4f46e5", bgcolor: "#eef2ff", "&:hover": { bgcolor: "#e0e7ff" } }}
                              >
                                <EditIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete remark">
                              <span>
                                <IconButton
                                  size="small"
                                  disabled={saving}
                                  onClick={() => setDeleteTarget(row)}
                                  sx={{ borderRadius: R, color: "#e11d48", bgcolor: "#fff1f2", "&:hover": { bgcolor: "#ffe4e6" } }}
                                >
                                  <DeleteOutlineIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Paper>

      {/* Add / Edit Remark Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "6px" } }}>
        <Box component="form" onSubmit={handleSave}>
          <Box sx={{ height: 4, background: "linear-gradient(90deg,#f97316,#db2777,#4f46e5)" }} />
          <DialogTitle sx={dialogTitleSx}>
            <span>{editId ? "Edit Student Remark" : "Add Student Remark"}</span>
            <IconButton size="small" onClick={() => setOpen(false)}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, mb: 1.5 }}>
              <Box>
                <Label color="#4f46e5" required>Class</Label>
                <FormControl fullWidth size="small">
                  <Select
                    displayEmpty
                    value={formClassId}
                    onChange={(e) => {
                      setFormClassId(e.target.value);
                      setFormStudentId("");
                      setFormStudentSearch("");
                      setFormSelectedStudent(null);
                    }}
                    sx={fieldSx("#4f46e5")}
                    renderValue={(sel) => (sel ? classNameOf(classes.find((c) => classIdOf(c) === sel) || {}) || "Select Class" : placeholder("Select Class"))}
                  >
                    <MenuItem value="" disabled sx={menuItemSx}>Select Class</MenuItem>
                    {classes.map((c) => (
                      <MenuItem key={classIdOf(c)} value={classIdOf(c)} sx={menuItemSx}>{classNameOf(c)}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Label color="#0d9488" required>Section</Label>
                <FormControl fullWidth size="small">
                  <Select
                    displayEmpty
                    value={formSection}
                    onChange={(e) => {
                      setFormSection(e.target.value);
                      setFormStudentId("");
                      setFormStudentSearch("");
                      setFormSelectedStudent(null);
                    }}
                    sx={fieldSx("#0d9488")}
                    renderValue={(sel) => sel || placeholder("Select Section")}
                  >
                    <MenuItem value="" disabled sx={menuItemSx}>Select Section</MenuItem>
                    {sections.map((sec) => (
                      <MenuItem key={sec} value={sec} sx={menuItemSx}>{sec}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            <Box sx={{ mb: 1.5 }}>
              <Label color="#db2777" required>Student</Label>
              <Autocomplete
                fullWidth
                size="small"
                options={filteredFormStudents}
                value={formSelectedStudent}
                inputValue={formStudentSearch}
                loading={formStudentResults.loading}
                filterOptions={(options) => options}
                getOptionLabel={studentLabel}
                isOptionEqualToValue={(option, value) => option?._id === value?._id}
                onInputChange={(_, value, reason) => {
                  if (reason === "input" || reason === "clear") {
                    setFormStudentSearch(value);
                    setFormStudentId("");
                    setFormSelectedStudent(null);
                  }
                }}
                onChange={(_, value) => {
                  setFormSelectedStudent(value);
                  setFormStudentId(value?._id || "");
                  setFormStudentSearch(value ? studentLabel(value) : "");
                }}
                noOptionsText={formStudentSearch ? "No matching students" : "No students found"}
                loadingText="Loading students..."
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select or search student" sx={textFieldSx("#db2777")} />
                )}
              />
            </Box>

            <Box>
              <Label color="#ea580c" required>Remark</Label>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6, mb: 1 }}>
                {QUICK_REMARKS.map((q) => (
                  <Chip
                    key={q.text}
                    size="small"
                    label={q.text}
                    onClick={() => setFormRemark((prev) => (prev.trim() ? `${prev.trim()}. ${q.text}` : q.text))}
                    sx={{
                      borderRadius: "3px",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      bgcolor: q.bg,
                      color: q.color,
                      border: `1px solid ${q.color}44`,
                      "&:hover": { bgcolor: q.color, color: "#fff" },
                    }}
                  />
                ))}
              </Box>
              <TextField
                multiline
                rows={3}
                fullWidth
                value={formRemark}
                onChange={(e) => setFormRemark(e.target.value)}
                placeholder="Write a remark..."
                inputProps={{ maxLength: 500 }}
                sx={textFieldSx("#ea580c")}
              />
              <Typography sx={{ textAlign: "right", fontSize: "0.68rem", color: "#64748b", mt: 0.4 }}>
                {formRemark.length}/500
              </Typography>
            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button onClick={() => setOpen(false)} variant="outlined" color="inherit" sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem" }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                borderRadius: R,
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "none",
                background: "linear-gradient(135deg, #f97316, #db2777)",
                "&:hover": { filter: "brightness(.95)", boxShadow: "none" },
              }}
            >
              {saving ? "Saving..." : editId ? "Update Remark" : "Add Remark"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "6px" } }}>
        <Box sx={{ height: 4, bgcolor: "#e11d48" }} />
        <DialogTitle sx={{ fontWeight: 800, fontSize: "0.95rem", color: "#be123c" }}>Delete remark?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "0.82rem", color: "#334155" }}>
            The remark for <b>{deleteTarget?.studentName}</b> will be removed. This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 1.5 }}>
          <Button onClick={() => setDeleteTarget(null)} variant="outlined" color="inherit" sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem" }}>
            Cancel
          </Button>
          <Button
            onClick={() => deleteTarget && dispatch(deleteStudentRemark(deleteTarget._id))}
            variant="contained"
            disabled={saving}
            sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem", fontWeight: 700, boxShadow: "none", bgcolor: "#e11d48", "&:hover": { bgcolor: "#be123c", boxShadow: "none" } }}
          >
            {saving ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((p) => ({ ...p, open: false }))} sx={{ borderRadius: R, fontSize: "0.8rem" }}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}