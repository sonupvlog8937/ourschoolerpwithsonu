import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  IconButton,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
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
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  MenuBook as CourseIcon,
  RestartAlt as ResetIcon,
  WarningAmberRounded as WarnIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  createOnlineClass,
  deleteOnlineClass,
  fetchCourseOptions,
  fetchOnlineClass,
  updateOnlineClass,
} from "../../../state/onlineClassSlice";

const BRAND = "#7c3aed";
const BRAND_DARK = "#6d28d9";
const INK = "#1e293b";
const MUTED = "#64748b";
const RADIUS = "3px";
const RESOURCE = "course";

const initialForm = {
  subjectId: "",
  courseName: "",
  classId: "",
  sectionIds: [],
  coordinatorId: "",
  isActive: true,
};

const TINTS = [
  { bg: "#eef2ff", fg: "#4338ca", bd: "#c7d2fe" },
  { bg: "#ecfdf5", fg: "#047857", bd: "#a7f3d0" },
  { bg: "#fffbeb", fg: "#b45309", bd: "#fde68a" },
  { bg: "#fff1f2", fg: "#be123c", bd: "#fecdd3" },
  { bg: "#f5f3ff", fg: "#6d28d9", bd: "#ddd6fe" },
  { bg: "#f0f9ff", fg: "#0369a1", bd: "#bae6fd" },
];

const tintFor = (text = "") => {
  let h = 0;
  for (const ch of String(text)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#ffffff",
    transition: "box-shadow .15s ease",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(239, 90, 41, 0.12)" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline, &.Mui-focused fieldset": { borderColor: BRAND },
  },
  "& .MuiFormHelperText-root": { fontSize: "11px", marginLeft: 0 },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: RADIUS,
      mt: 0.5,
      boxShadow: "0 6px 20px rgba(15, 23, 42, 0.12)",
      "& .MuiMenuItem-root": { fontSize: "12.5px", minHeight: 32 },
    },
  },
};

const placeholder = (text) => (
  <Typography sx={{ color: "#94a3b8", fontSize: "12.5px" }}>{text}</Typography>
);

function Tag({ text, tint }) {
  if (!text) return <span>-</span>;
  const t = tint || tintFor(text);
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        px: 0.9,
        py: 0.15,
        fontSize: "11.5px",
        fontWeight: 500,
        lineHeight: 1.6,
        borderRadius: RADIUS,
        backgroundColor: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </Box>
  );
}

function Initial({ name }) {
  const t = tintFor(name);
  return (
    <Box
      sx={{
        width: 22,
        height: 22,
        display: "grid",
        placeItems: "center",
        borderRadius: RADIUS,
        fontSize: "11px",
        fontWeight: 700,
        backgroundColor: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        flexShrink: 0,
      }}
    >
      {String(name || "?").trim().charAt(0).toUpperCase()}
    </Box>
  );
}

function StatTile({ label, value, color, bg }) {
  return (
    <Box
      sx={{
        flex: "1 1 120px",
        minWidth: 110,
        px: 1.5,
        py: 1,
        borderRadius: RADIUS,
        backgroundColor: bg,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <Typography sx={{ fontSize: "11px", color: MUTED }}>{label}</Typography>
      <Typography sx={{ fontSize: "18px", fontWeight: 700, color, lineHeight: 1.25 }}>{value}</Typography>
    </Box>
  );
}

function FieldLabel({ required, children }) {
  return (
    <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#334155", mb: 0.5 }}>
      {required && (
        <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>
          *
        </Box>
      )}
      {children}
    </Typography>
  );
}

export default function Course() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { subjects: [], classes: [], sections: [], coordinators: [] },
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.onlineClass || {});

  const courses = recordsByResource[RESOURCE] || [];
  const subjects = options.subjects || [];
  const classes = options.classes || [];
  const sections = options.sections || [];
  const coordinators = options.coordinators || [];

  const emptyFilters = {
    courseName: "",
    coordinatorId: "",
    classId: "",
    subjectId: "",
  };
  const [filters, setFilters] = useState(emptyFilters);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  }, [dispatch]);

  const stats = useMemo(() => {
    const active = courses.filter(
      (r) => (r.status || r.data?.status || "Active") === "Active"
    ).length;
    return { total: courses.length, active, inactive: courses.length - active };
  }, [courses]);

  const hasFilters = Object.values(filters).some((v) => String(v).trim());

  const handleSearch = (e) => {
    if (e?.preventDefault) e.preventDefault();
    const params = {};
    if (filters.courseName.trim()) params.courseName = filters.courseName.trim();
    if (filters.coordinatorId) params.coordinatorId = filters.coordinatorId;
    if (filters.classId) params.classId = filters.classId;
    if (filters.subjectId) params.subjectId = filters.subjectId;
    dispatch(fetchOnlineClass({ resource: RESOURCE, params }));
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    dispatch(fetchOnlineClass(RESOURCE));
  };

  const openAddModal = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const data = record.data || {};
    setEditingRecord(record);
    setForm({
      subjectId: data.subjectId || "",
      courseName: data.courseName || "",
      classId: data.classId || "",
      sectionIds: Array.isArray(data.sectionIds) ? data.sectionIds : [],
      coordinatorId: data.coordinatorId || "",
      isActive:
        typeof data.isActive === "boolean"
          ? data.isActive
          : (record.status || "Active") === "Active",
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingRecord(null);
    setForm(initialForm);
    setErrors({});
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.subjectId) nextErrors.subjectId = "Subject is required";
    if (!form.courseName.trim()) nextErrors.courseName = "Course Name is required";
    if (!form.classId) nextErrors.classId = "For Class is required";
    if (!form.sectionIds.length) nextErrors.sectionIds = "Please select For Section!";
    if (!form.coordinatorId) nextErrors.coordinatorId = "Course Coordinator is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedSubject = subjects.find((s) => s._id === form.subjectId);
    const selectedClass = classes.find((c) => c._id === form.classId);
    const selectedSectionNames = sections
      .filter((s) => form.sectionIds.includes(s._id))
      .map((s) => s.name);
    const selectedCoordinator = coordinators.find((c) => c._id === form.coordinatorId);

    const payload = {
      subjectId: form.subjectId,
      subjectName: selectedSubject?.subject_name || "",
      courseName: form.courseName.trim(),
      classId: form.classId,
      className: selectedClass?.class_text || "",
      sectionIds: form.sectionIds,
      sectionNames: selectedSectionNames,
      coordinatorId: form.coordinatorId,
      coordinatorName: selectedCoordinator?.label || selectedCoordinator?.name || "",
      isActive: form.isActive,
      status: form.isActive ? "Active" : "Inactive",
    };

    let result;
    if (editingRecord?._id) {
      result = await dispatch(
        updateOnlineClass({ resource: RESOURCE, id: editingRecord._id, data: payload })
      );
    } else {
      result = await dispatch(
        createOnlineClass({ resource: RESOURCE, data: payload })
      );
    }

    if (!result.error) {
      closeModal();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteOnlineClass({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const clearError = (key) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const primaryBtnSx = {
    backgroundImage: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
    "&:hover": { backgroundImage: "linear-gradient(135deg, #6d28d9 0%, #be185d 100%)", transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(124,58,237,0.3)" },
    textTransform: "none",
    fontWeight: 600,
    fontSize: "12.5px",
    borderRadius: RADIUS,
    boxShadow: "none",
    transition: "background-color .15s ease",
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND}, #f59e0b, #0d9488, #4f46e5)` }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Header */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  display: "grid",
                  placeItems: "center",
                  color: "#ffffff",
                  borderRadius: RADIUS,
                  background: "linear-gradient(135deg, #7c3aed, #7c3aedcc)",
                }}
              >
                <CourseIcon sx={{ fontSize: 19 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 700, color: INK, lineHeight: 1.25 }}>
                  Courses
                </Typography>
                <Typography sx={{ fontSize: "11.5px", color: MUTED }}>
                  Create and manage courses for each class and section
                </Typography>
              </Box>
            </Stack>

            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: 17 }} />}
              onClick={openAddModal}
              sx={{ ...primaryBtnSx, px: 2, py: 0.7 }}
            >
              Add course
            </Button>
          </Stack>

          {/* Summary */}
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.25} sx={{ mb: 2 }}>
            <StatTile label="Total courses" value={stats.total} color="#7c3aed" bg="#f5f3ff" />
            <StatTile label="Active" value={stats.active} color="#16a34a" bg="#f0fdf4" />
            <StatTile label="Inactive" value={stats.inactive} color="#e11d48" bg="#fff1f2" />
          </Stack>

          {/* Filters */}
          <Box
            sx={{
              p: 1.5,
              borderRadius: RADIUS,
              backgroundColor: "#f8fafc",
              border: "1px solid #eef2f7",
            }}
          >
            <Grid container spacing={1.25} alignItems="center" component="form" onSubmit={handleSearch}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Course name"
                  value={filters.courseName}
                  onChange={(e) => setFilters((prev) => ({ ...prev, courseName: e.target.value }))}
                  sx={fieldSx}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={2.6}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.coordinatorId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, coordinatorId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Coordinator");
                      return coordinators.find((c) => c._id === val)?.label || val;
                    }}
                  >
                    <MenuItem value="">All coordinators</MenuItem>
                    {coordinators.map((coord) => (
                      <MenuItem key={coord._id} value={coord._id}>
                        {coord.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={1.9}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.classId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, classId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Class");
                      return classes.find((c) => c._id === val)?.class_text || val;
                    }}
                  >
                    <MenuItem value="">All classes</MenuItem>
                    {classes.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id}>
                        {cls.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={1.9}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.subjectId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, subjectId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Subject");
                      return subjects.find((s) => s._id === val)?.subject_name || val;
                    }}
                  >
                    <MenuItem value="">All subjects</MenuItem>
                    {subjects.map((sub) => (
                      <MenuItem key={sub._id} value={sub._id}>
                        {sub.subject_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={2.6}>
                <Stack direction="row" spacing={1}>
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{ ...primaryBtnSx, height: 36 }}
                  >
                    Search
                  </Button>
                  <Button
                    onClick={handleReset}
                    disabled={loading || !hasFilters}
                    variant="outlined"
                    aria-label="Reset filters"
                    sx={{
                      height: 36,
                      minWidth: 40,
                      px: 0,
                      borderRadius: RADIUS,
                      borderColor: "#cbd5e1",
                      color: MUTED,
                      "&:hover": { borderColor: "#7c3aed", color: "#7c3aed", backgroundColor: "#f5f3ff" },
                    }}
                  >
                    <ResetIcon sx={{ fontSize: 18 }} />
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Box>

          {/* Courses Table */}
          {(courses.length > 0 || loading) && (
            <TableContainer
              sx={{
                mt: 2,
                border: "1px solid #e2e8f0",
                borderRadius: RADIUS,
                overflowX: "auto",
              }}
            >
              <Table size="small" sx={{ minWidth: 820 }}>
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor: "#f5f3ff",
                      "& th": {
                        fontWeight: 600,
                        fontSize: "12px",
                        color: "#5b21b6",
                        py: 1.25,
                        borderBottom: "1px solid #ddd6fe",
                        whiteSpace: "nowrap",
                      },
                    }}
                  >
                    <TableCell sx={{ width: 56 }}>S.no</TableCell>
                    <TableCell>Course name</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Section</TableCell>
                    <TableCell>Coordinator</TableCell>
                    <TableCell sx={{ width: 100 }}>Status</TableCell>
                    <TableCell sx={{ width: 90 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                        <CircularProgress size={26} sx={{ color: BRAND }} />
                      </TableCell>
                    </TableRow>
                  ) : (
                    courses.map((record, index) => {
                      const data = record.data || {};
                      const status = record.status || data.status || "Active";
                      const isActive = status === "Active";
                      const sectionNames =
                        Array.isArray(data.sectionNames) && data.sectionNames.length
                          ? data.sectionNames
                          : [];

                      return (
                        <TableRow
                          key={record._id || index}
                          hover
                          sx={{
                            transition: "background-color .12s ease",
                            "&:hover": { backgroundColor: "#fcfbff" },
                            "& td": {
                              fontSize: "12.5px",
                              color: INK,
                              py: 1.1,
                              borderBottom: "1px solid #f1f5f9",
                            },
                          }}
                        >
                          <TableCell sx={{ color: MUTED }}>{index + 1}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{data.courseName || "-"}</TableCell>
                          <TableCell>
                            <Tag text={data.subjectName} tint={TINTS[1]} />
                          </TableCell>
                          <TableCell>
                            <Tag text={data.className} tint={TINTS[0]} />
                          </TableCell>
                          <TableCell>
                            {sectionNames.length ? (
                              <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.5}>
                                {sectionNames.map((name) => (
                                  <Tag key={name} text={name} tint={TINTS[2]} />
                                ))}
                              </Stack>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          <TableCell>
                            {data.coordinatorName ? (
                              <Stack direction="row" alignItems="center" spacing={0.9}>
                                <Initial name={data.coordinatorName} />
                                <span>{data.coordinatorName}</span>
                              </Stack>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          <TableCell>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={0.7}
                              sx={{
                                display: "inline-flex",
                                px: 0.9,
                                py: 0.15,
                                borderRadius: RADIUS,
                                backgroundColor: isActive ? "#f0fdf4" : "#fff1f2",
                                border: `1px solid ${isActive ? "#bbf7d0" : "#fecdd3"}`,
                              }}
                            >
                              <Box
                                sx={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: "50%",
                                  backgroundColor: isActive ? "#16a34a" : "#e11d48",
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: "11.5px",
                                  fontWeight: 600,
                                  lineHeight: 1.6,
                                  color: isActive ? "#15803d" : "#be123c",
                                }}
                              >
                                {status}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5}>
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  onClick={() => openEditModal(record)}
                                  aria-label="Edit course"
                                  sx={{
                                    borderRadius: RADIUS,
                                    color: "#4f46e5",
                                    backgroundColor: "#eef2ff",
                                    "&:hover": { backgroundColor: "#e0e7ff" },
                                  }}
                                >
                                  <EditIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  onClick={() => setDeleteTarget(record)}
                                  aria-label="Delete course"
                                  sx={{
                                    borderRadius: RADIUS,
                                    color: "#e11d48",
                                    backgroundColor: "#fff1f2",
                                    "&:hover": { backgroundColor: "#ffe4e6" },
                                  }}
                                >
                                  <DeleteIcon sx={{ fontSize: 16 }} />
                                </IconButton>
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
          )}

          {/* Empty state */}
          {!loading && courses.length === 0 && (
            <Box sx={{ mt: 2, py: 6, textAlign: "center", border: "1px dashed #cbd5e1", borderRadius: RADIUS }}>
              <Stack alignItems="center" spacing={0.75}>
                <InboxIcon sx={{ fontSize: 40, color: "#ddd6fe" }} />
                <Typography sx={{ fontSize: "13px", fontWeight: 600, color: INK }}>
                  {hasFilters ? "No courses match these filters" : "No courses yet"}
                </Typography>
                <Typography sx={{ fontSize: "12px", color: MUTED }}>
                  {hasFilters
                    ? "Change or reset the filters to see more courses."
                    : "Add your first course to get started."}
                </Typography>
                {!hasFilters && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                    onClick={openAddModal}
                    sx={{ ...primaryBtnSx, mt: 0.5 }}
                  >
                    Add course
                  </Button>
                )}
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Course Form Modal */}
      <Dialog
        open={modalOpen}
        onClose={closeModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "4px",
            overflow: "hidden",
            boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
          },
        }}
      >
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND}, #f59e0b, #0d9488, #4f46e5)` }} />
        <form onSubmit={handleSubmit}>
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              px: 2.5,
              fontSize: "14.5px",
              fontWeight: 700,
              color: INK,
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            {editingRecord ? "Edit course" : "Add course"}
            <IconButton size="small" onClick={closeModal} aria-label="Close" sx={{ color: MUTED, borderRadius: RADIUS }}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: 2.5, pb: 1 }}>
            <Grid container spacing={1.75} sx={{ pt: 0.5 }}>
              {/* Subject */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Subject</FieldLabel>
                <FormControl fullWidth size="small" error={Boolean(errors.subjectId)} sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.subjectId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, subjectId: e.target.value }));
                      clearError("subjectId");
                    }}
                    renderValue={(val) => {
                      if (!val) return placeholder("Select subject");
                      return subjects.find((s) => s._id === val)?.subject_name || val;
                    }}
                  >
                    {subjects.length === 0 ? (
                      <MenuItem disabled sx={{ justifyContent: "center", py: 2 }}>
                        <Stack alignItems="center" spacing={0.5}>
                          <InboxIcon sx={{ fontSize: 26, color: "#d1d5db" }} />
                          <Typography sx={{ fontSize: "12px", color: "#9ca3af" }}>No data</Typography>
                        </Stack>
                      </MenuItem>
                    ) : (
                      subjects.map((sub) => (
                        <MenuItem key={sub._id} value={sub._id}>
                          {sub.subject_name}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {errors.subjectId && <FormHelperText sx={{ ml: 0, fontSize: "11px" }}>{errors.subjectId}</FormHelperText>}
                </FormControl>
              </Grid>

              {/* Course Name */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Course name</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Algebra basics"
                  value={form.courseName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, courseName: e.target.value }));
                    clearError("courseName");
                  }}
                  error={Boolean(errors.courseName)}
                  helperText={errors.courseName}
                  sx={fieldSx}
                />
              </Grid>

              {/* For Class */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>For class</FieldLabel>
                <FormControl fullWidth size="small" error={Boolean(errors.classId)} sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.classId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, classId: e.target.value }));
                      clearError("classId");
                    }}
                    renderValue={(val) => {
                      if (!val) return placeholder("Select class");
                      return classes.find((c) => c._id === val)?.class_text || val;
                    }}
                  >
                    {classes.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id}>
                        {cls.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.classId && <FormHelperText sx={{ ml: 0, fontSize: "11px" }}>{errors.classId}</FormHelperText>}
                </FormControl>
              </Grid>

              {/* For Section */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>For section</FieldLabel>
                <FormControl fullWidth size="small" error={Boolean(errors.sectionIds)} sx={fieldSx}>
                  <Select
                    multiple
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.sectionIds}
                    onChange={(e) => {
                      const val = typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value;
                      setForm((prev) => ({ ...prev, sectionIds: val }));
                      clearError("sectionIds");
                    }}
                    input={<OutlinedInput />}
                    renderValue={(selected) => {
                      if (!selected.length) return placeholder("Select section");
                      return sections
                        .filter((s) => selected.includes(s._id))
                        .map((s) => s.name)
                        .join(", ");
                    }}
                  >
                    {sections.map((sec) => (
                      <MenuItem key={sec._id} value={sec._id}>
                        <Checkbox
                          checked={form.sectionIds.includes(sec._id)}
                          size="small"
                          sx={{ "&.Mui-checked": { color: BRAND } }}
                        />
                        <ListItemText primary={sec.name} primaryTypographyProps={{ fontSize: "12.5px" }} />
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.sectionIds && <FormHelperText sx={{ ml: 0, fontSize: "11px" }}>{errors.sectionIds}</FormHelperText>}
                </FormControl>
              </Grid>

              {/* Course Coordinator */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Course coordinator</FieldLabel>
                <FormControl fullWidth size="small" error={Boolean(errors.coordinatorId)} sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.coordinatorId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, coordinatorId: e.target.value }));
                      clearError("coordinatorId");
                    }}
                    renderValue={(val) => {
                      if (!val) return placeholder("Select coordinator");
                      return coordinators.find((c) => c._id === val)?.label || val;
                    }}
                  >
                    {coordinators.map((coord) => (
                      <MenuItem key={coord._id} value={coord._id}>
                        {coord.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.coordinatorId && (
                    <FormHelperText sx={{ ml: 0, fontSize: "11px" }}>{errors.coordinatorId}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              {/* Status */}
              <Grid item xs={12} sm={6}>
                <FieldLabel>Status</FieldLabel>
                <FormControlLabel
                  sx={{ ml: 0, height: 36 }}
                  control={
                    <Switch
                      size="small"
                      checked={form.isActive}
                      onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": { color: "#16a34a" },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#16a34a" },
                      }}
                    />
                  }
                  label={
                    <Typography
                      sx={{ fontSize: "12.5px", fontWeight: 500, color: form.isActive ? "#15803d" : MUTED }}
                    >
                      {form.isActive ? "Active" : "Inactive"}
                    </Typography>
                  }
                />
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.75 }}>
            <Button
              onClick={closeModal}
              disabled={saving}
              sx={{ textTransform: "none", fontSize: "12.5px", color: MUTED, borderRadius: RADIUS }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{ ...primaryBtnSx, px: 2.5 }}
            >
              {saving ? "Saving..." : editingRecord ? "Update course" : "Save course"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "4px", overflow: "hidden" } }}
      >
        <Box sx={{ height: 3, backgroundColor: "#e11d48" }} />
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: "14.5px", fontWeight: 700, py: 1.75 }}>
          <WarnIcon sx={{ fontSize: 20, color: "#e11d48" }} />
          Delete course
        </DialogTitle>
        <DialogContent sx={{ pb: 1 }}>
          <Typography sx={{ fontSize: "12.5px", color: "#475569" }}>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.data?.courseName || "this course"}</strong>? This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{ textTransform: "none", fontSize: "12.5px", color: MUTED, borderRadius: RADIUS }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDelete}
            sx={{
              textTransform: "none",
              fontSize: "12.5px",
              fontWeight: 600,
              boxShadow: "none",
              borderRadius: RADIUS,
              backgroundColor: "#e11d48",
              "&:hover": { backgroundColor: "#be123c" },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearOnlineClassNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearOnlineClassNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearOnlineClassNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearOnlineClassNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}