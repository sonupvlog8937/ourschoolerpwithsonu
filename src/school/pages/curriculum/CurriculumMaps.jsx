import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  OutlinedInput,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  Clear as ClearIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  FilterAltOff as FilterOffIcon,
  InboxOutlined as InboxIcon,
  MapOutlined as MapIcon,
  Search as SearchIcon,
  WarningAmberOutlined as WarningIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCurriculumPlanningNotice,
  createCurriculumPlanning,
  deleteCurriculumPlanning,
  fetchCurriculumMapOptions,
  fetchCurriculumPlanning,
  updateCurriculumPlanning,
} from "../../../state/curriculumPlanningSlice";

/* ---------- Theme ---------- */
const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";
const INDIGO = "#4f46e5";
const R = "3px";
const RESOURCE = "curriculum-maps";
const MAP_STATUSES = ["Draft", "Published", "Archived"];
const PALETTE = ["#4f46e5", "#0d9488", "#db2777", "#d97706", "#0284c7", "#16a34a", "#7c3aed", "#ef5a29"];
const colorFor = (str) =>
  PALETTE[[...String(str || "")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % PALETTE.length];

const statusColors = {
  Draft: "#d97706",
  Published: "#16a34a",
  Archived: "#64748b",
};

const initialForm = {
  title: "",
  frameworkId: "",
  status: "Draft",
  classIds: [],
  sectionIds: [],
  subjectId: "",
  description: "",
  goals: "",
  scopeAndSequence: "",
};

const softChip = (color) => ({
  height: 22,
  fontSize: 11.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  backgroundColor: `${color}14`,
  border: `1px solid ${color}33`,
  "& .MuiChip-label": { px: 1 },
});

const selectFieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12.5,
    backgroundColor: "#fff",
    transition: "box-shadow .15s ease",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT, borderWidth: 1 },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${ACCENT}22` },
  },
  "& .MuiFormHelperText-root": { fontSize: 11, mx: 0 },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: R,
      mt: 0.5,
      maxHeight: 280,
      border: "1px solid #e2e8f0",
      boxShadow: "0 8px 24px rgba(15,23,42,.12)",
      "& .MuiMenuItem-root": {
        fontSize: 12.5,
        minHeight: 32,
        "&.Mui-selected": { backgroundColor: `${ACCENT}14` },
        "&:hover": { backgroundColor: `${ACCENT}0d` },
      },
    },
  },
};

const primaryBtnSx = {
  backgroundColor: ACCENT,
  textTransform: "none",
  fontWeight: 600,
  fontSize: 12,
  borderRadius: R,
  px: 1.75,
  py: 0.6,
  boxShadow: "none",
  transition: "all .15s ease",
  "&:hover": { backgroundColor: ACCENT_HOVER, boxShadow: `0 3px 8px ${ACCENT}55` },
};

const outlineBtnSx = {
  textTransform: "none",
  fontSize: 12,
  fontWeight: 500,
  borderColor: "#cbd5e1",
  color: "#475569",
  borderRadius: R,
  px: 1.75,
  "&:hover": { borderColor: "#94a3b8", backgroundColor: "#f8fafc" },
};

const dialogPaperSx = {
  borderRadius: R,
  boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
  overflow: "hidden",
};

const gradientBar = "linear-gradient(90deg, #ef5a29, #db2777, #4f46e5, #0d9488)";

const placeholder = (text) => <Typography sx={{ color: "#94a3b8", fontSize: 12.5 }}>{text}</Typography>;

const FieldLabel = ({ required, children }) => (
  <Typography
    component="label"
    sx={{ display: "block", fontSize: 11.5, fontWeight: 600, color: "#475569", mb: 0.5 }}
  >
    {required && (
      <Box component="span" sx={{ color: "#ef4444", mr: 0.4 }}>
        *
      </Box>
    )}
    {children}
  </Typography>
);

const SectionTitle = ({ color, children }) => (
  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.25 }}>
    <Box sx={{ width: 3, height: 14, backgroundColor: color, borderRadius: "1px" }} />
    <Typography sx={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase", color }}>
      {children}
    </Typography>
  </Stack>
);

const FilterPill = ({ label, count, color, active, onClick }) => (
  <Box
    component="button"
    type="button"
    onClick={onClick}
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: 0.75,
      px: 1.25,
      py: 0.5,
      fontSize: 12,
      fontWeight: 600,
      fontFamily: "inherit",
      cursor: "pointer",
      borderRadius: R,
      border: `1px solid ${active ? color : "#e2e8f0"}`,
      backgroundColor: active ? color : "#fff",
      color: active ? "#fff" : "#475569",
      transition: "all .15s ease",
      "&:hover": { borderColor: color, backgroundColor: active ? color : `${color}12` },
    }}
  >
    {label}
    <Box
      component="span"
      sx={{
        fontSize: 11,
        px: 0.6,
        borderRadius: "2px",
        backgroundColor: active ? "rgba(255,255,255,.25)" : `${color}1f`,
        color: active ? "#fff" : color,
      }}
    >
      {count}
    </Box>
  </Box>
);

const PersonCell = ({ name }) => {
  if (!name) return "-";
  const color = colorFor(name);
  return (
    <Stack direction="row" spacing={0.9} alignItems="center">
      <Box
        sx={{
          width: 22,
          height: 22,
          borderRadius: R,
          display: "grid",
          placeItems: "center",
          fontSize: 10.5,
          fontWeight: 700,
          color: "#fff",
          backgroundColor: color,
          flexShrink: 0,
        }}
      >
        {String(name).trim().charAt(0).toUpperCase()}
      </Box>
      <span>{name}</span>
    </Stack>
  );
};

export default function CurriculumMaps() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { classes: [], sections: [], subjects: [] },
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.curriculumPlanning || {});

  const mapRecords = recordsByResource[RESOURCE] || [];
  const frameworkRecords = recordsByResource.frameworks || [];
  const classes = options.classes || [];
  const sections = options.sections || [];
  const subjects = options.subjects || [];

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortOrder, setSortOrder] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchCurriculumPlanning(RESOURCE));
    dispatch(fetchCurriculumMapOptions());
  }, [dispatch]);

  const statusCounts = useMemo(() => {
    const result = { all: mapRecords.length };
    MAP_STATUSES.forEach((status) => {
      result[status] = mapRecords.filter((r) => (r.data?.status || r.status || "Draft") === status).length;
    });
    return result;
  }, [mapRecords]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = mapRecords.filter((record) => {
      const data = record.data || {};
      if (classFilter) {
        const ids = Array.isArray(data.classIds) ? data.classIds : (data.classId ? [data.classId] : []);
        if (!ids.includes(classFilter)) return false;
      }
      if (subjectFilter && data.subjectId !== subjectFilter) return false;
      if (statusFilter && (data.status || record.status) !== statusFilter) return false;
      if (q) {
        const hay = `${data.title || ""} ${data.className || ""} ${data.subjectName || ""} ${data.frameworkName || ""} ${data.createdByName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!sortOrder) return filtered;
    return [...filtered].sort((a, b) => {
      const titleA = (a.data?.title || "").toLowerCase();
      const titleB = (b.data?.title || "").toLowerCase();
      if (titleA < titleB) return sortOrder === "asc" ? -1 : 1;
      if (titleA > titleB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [mapRecords, search, classFilter, subjectFilter, statusFilter, sortOrder]);

  const hasFilters = Boolean(search.trim() || classFilter || subjectFilter || statusFilter);
  const clearFilters = () => {
    setSearch("");
    setClassFilter("");
    setSubjectFilter("");
    setStatusFilter("");
  };

  const toggleSort = () => {
    setSortOrder((prev) => (prev === null ? "asc" : prev === "asc" ? "desc" : null));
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
      title: data.title || "",
      frameworkId: data.frameworkId || "",
      status: data.status || record.status || "Draft",
      classIds: Array.isArray(data.classIds) ? data.classIds : (data.classId ? [data.classId] : []),
      sectionIds: Array.isArray(data.sectionIds) ? data.sectionIds : [],
      subjectId: data.subjectId || "",
      description: data.description || "",
      goals: data.goals || "",
      scopeAndSequence: data.scopeAndSequence || "",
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
    if (!form.title.trim()) nextErrors.title = "Title is required";
    if (!form.classIds.length) nextErrors.classIds = "At least one class is required";
    if (!form.subjectId) nextErrors.subjectId = "Subject is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedClasses = classes.filter((c) => form.classIds.includes(c._id));
    const selectedSubject = subjects.find((s) => s._id === form.subjectId);
    const selectedFramework = frameworkRecords.find((f) => f._id === form.frameworkId);
    const selectedSectionNames = sections
      .filter((sec) => form.sectionIds.includes(sec._id))
      .map((sec) => sec.name);

    const payload = {
      title: form.title.trim(),
      frameworkId: form.frameworkId,
      frameworkName: selectedFramework?.data?.name || "",
      status: form.status || "Draft",
      classIds: form.classIds,
      classNames: selectedClasses.map((c) => c.class_text),
      classId: form.classIds[0] || "",
      className: selectedClasses[0]?.class_text || "",
      sectionIds: form.sectionIds,
      sectionNames: selectedSectionNames,
      subjectId: form.subjectId,
      subjectName: selectedSubject?.subject_name || "",
      description: form.description.trim(),
      goals: form.goals.trim(),
      scopeAndSequence: form.scopeAndSequence.trim(),
    };

    let result;
    if (editingRecord?._id) {
      result = await dispatch(
        updateCurriculumPlanning({ resource: RESOURCE, id: editingRecord._id, data: payload })
      );
    } else {
      result = await dispatch(
        createCurriculumPlanning({ resource: RESOURCE, data: payload })
      );
    }

    if (!result.error) {
      closeModal();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteCurriculumPlanning({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f1f5f9", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: R,
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          backgroundColor: "#ffffff",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: { xs: 1.75, md: 2.5 } } }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: R,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  background: `linear-gradient(135deg, ${INDIGO}, #0284c7)`,
                }}
              >
                <MapIcon sx={{ fontSize: 18 }} />
              </Box>
              <Box>
                <Typography sx={{ color: "#1e293b", fontWeight: 700, fontSize: 14.5, lineHeight: 1.2 }}>
                  Curriculum Maps
                </Typography>
                <Typography sx={{ color: "#64748b", fontSize: 11.5 }}>
                  Plan yearly goals, scope and sequence for every class and subject
                </Typography>
              </Box>
            </Stack>

            <Button variant="contained" startIcon={<AddIcon sx={{ fontSize: 16 }} />} onClick={openAddModal} sx={primaryBtnSx}>
              Create Curriculum Map
            </Button>
          </Stack>

          {/* Status pills */}
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
            <FilterPill label="All" count={statusCounts.all} color={INDIGO} active={statusFilter === ""} onClick={() => setStatusFilter("")} />
            {MAP_STATUSES.map((status) => (
              <FilterPill
                key={status}
                label={status}
                count={statusCounts[status]}
                color={statusColors[status]}
                active={statusFilter === status}
                onClick={() => setStatusFilter(status)}
              />
            ))}
          </Stack>

          {/* Filters Row */}
          <Grid container spacing={1.5} alignItems="center" sx={{ mb: 1.75 }}>
            <Grid item xs={12} md={3.5}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search title, class, subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={selectFieldSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearch("")} edge="end">
                        <ClearIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" sx={selectFieldSx}>
                <Select
                  displayEmpty
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  MenuProps={menuProps}
                  renderValue={(val) => {
                    if (!val) return placeholder("Filter by Class");
                    return classes.find((c) => c._id === val)?.class_text || val;
                  }}
                >
                  <MenuItem value="">All Classes</MenuItem>
                  {classes.map((cls) => (
                    <MenuItem key={cls._id} value={cls._id}>
                      {cls.class_text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small" sx={selectFieldSx}>
                <Select
                  displayEmpty
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  MenuProps={menuProps}
                  renderValue={(val) => {
                    if (!val) return placeholder("Filter by Subject");
                    return subjects.find((s) => s._id === val)?.subject_name || val;
                  }}
                >
                  <MenuItem value="">All Subjects</MenuItem>
                  {subjects.map((sub) => (
                    <MenuItem key={sub._id} value={sub._id}>
                      {sub.subject_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md="auto">
              {hasFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  startIcon={<FilterOffIcon sx={{ fontSize: 15 }} />}
                  sx={{ textTransform: "none", fontSize: 12, color: "#64748b", borderRadius: R }}
                >
                  Clear filters
                </Button>
              )}
            </Grid>
          </Grid>

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e2e8f0",
              borderRadius: R,
              overflowX: "auto",
              maxHeight: "calc(100vh - 360px)",
              minHeight: 200,
            }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      fontWeight: 700,
                      fontSize: 11.5,
                      letterSpacing: 0.3,
                      textTransform: "uppercase",
                      color: "#4338ca",
                      backgroundColor: "#eef2ff",
                      py: 1,
                      borderBottom: `2px solid ${INDIGO}`,
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell sx={{ width: 64 }}>S.No</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortOrder !== null}
                      direction={sortOrder || "asc"}
                      onClick={toggleSort}
                      sx={{ "&.Mui-active": { color: "#4338ca" }, "& .MuiTableSortLabel-icon": { fontSize: 16 } }}
                    >
                      Title
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Framework</TableCell>
                  <TableCell sx={{ width: 80 }}>Units</TableCell>
                  <TableCell sx={{ width: 110 }}>Status</TableCell>
                  <TableCell>Created By</TableCell>
                  <TableCell sx={{ width: 100 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 7 }}>
                      <CircularProgress size={26} sx={{ color: ACCENT }} />
                    </TableCell>
                  </TableRow>
                ) : filteredAndSorted.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 7, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={1}>
                        <Box
                          sx={{
                            width: 52,
                            height: 52,
                            borderRadius: R,
                            display: "grid",
                            placeItems: "center",
                            backgroundColor: `${INDIGO}14`,
                          }}
                        >
                          <InboxIcon sx={{ fontSize: 30, color: INDIGO }} />
                        </Box>
                        <Typography sx={{ color: "#64748b", fontSize: 12.5 }}>
                          {hasFilters ? "No matching curriculum maps" : "No Data"}
                        </Typography>
                        {hasFilters ? (
                          <Button size="small" onClick={clearFilters} sx={{ textTransform: "none", fontSize: 12 }}>
                            Clear filters
                          </Button>
                        ) : (
                          <Button size="small" variant="outlined" onClick={openAddModal} sx={{ ...outlineBtnSx, color: ACCENT, borderColor: ACCENT }}>
                            Create your first map
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAndSorted.map((record, index) => {
                    const data = record.data || {};
                    const status = data.status || record.status || "Draft";
                    const statusColor = statusColors[status] || statusColors.Draft;
                    const unitsCount =
                      typeof data.unitsCount === "number"
                        ? data.unitsCount
                        : Array.isArray(data.units)
                          ? data.units.length
                          : 0;

                    return (
                      <TableRow
                        key={record._id || index}
                        hover
                        sx={{
                          transition: "background-color .15s ease",
                          "&:nth-of-type(even)": { backgroundColor: "#fafbff" },
                          "&:hover": { backgroundColor: "#fff7ed !important" },
                          "& td": {
                            fontSize: 12.5,
                            color: "#1e293b",
                            py: 1,
                            borderBottom: "1px solid #f1f5f9",
                          },
                        }}
                      >
                        <TableCell sx={{ color: "#94a3b8 !important" }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{data.title || "-"}</TableCell>
                        <TableCell>
                          {data.className ? (
                            <Chip
                              label={(Array.isArray(data.classNames) ? data.classNames : (data.className ? [data.className] : [])).join(", ") || "-"}
                              size="small"
                              sx={softChip(colorFor(data.className))}
                            />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          {data.subjectName ? (
                            <Chip label={data.subjectName} size="small" sx={softChip(colorFor(data.subjectName))} />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{data.frameworkName || "-"}</TableCell>
                        <TableCell>
                          <Box
                            component="span"
                            sx={{
                              display: "inline-block",
                              minWidth: 24,
                              textAlign: "center",
                              px: 0.75,
                              fontSize: 11.5,
                              fontWeight: 700,
                              borderRadius: R,
                              color: "#0d9488",
                              backgroundColor: "#0d948814",
                            }}
                          >
                            {unitsCount}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={status} size="small" sx={softChip(statusColor)} />
                        </TableCell>
                        <TableCell>
                          <PersonCell name={data.createdByName} />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.25}>
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(record)}
                                sx={{ color: INDIGO, borderRadius: R, "&:hover": { backgroundColor: `${INDIGO}14` } }}
                              >
                                <EditIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => setDeleteTarget(record)}
                                sx={{ color: "#dc2626", borderRadius: R, "&:hover": { backgroundColor: "#dc262614" } }}
                              >
                                <DeleteIcon sx={{ fontSize: 17 }} />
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

          {!loading && mapRecords.length > 0 && (
            <Typography sx={{ mt: 1, fontSize: 11.5, color: "#94a3b8" }}>
              Showing {filteredAndSorted.length} of {mapRecords.length} curriculum maps
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Curriculum Map Modal */}
      <Dialog
        open={modalOpen}
        onClose={closeModal}
        fullWidth
        maxWidth="sm"
        scroll="paper"
        PaperProps={{ sx: dialogPaperSx }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden" }}>
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              px: 2.5,
              fontSize: 14.5,
              fontWeight: 700,
              color: "#1e293b",
              backgroundColor: "#f8fafc",
              borderBottom: "1px solid #e2e8f0",
            }}
          >
            {editingRecord ? "Edit Curriculum Map" : "Create Curriculum Map"}
            <IconButton size="small" onClick={closeModal} sx={{ color: "#64748b", borderRadius: R }}>
              <CloseIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: "18px !important", pb: 2 }}>
            <Stack spacing={2.25}>
              {/* Basic info */}
              <Box>
                <SectionTitle color={INDIGO}>Basic Details</SectionTitle>
                <Stack spacing={1.75}>
                  <Box>
                    <FieldLabel required>Title</FieldLabel>
                    <TextField
                      fullWidth
                      autoFocus
                      size="small"
                      placeholder="Curriculum Map Title"
                      value={form.title}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, title: e.target.value }));
                        if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
                      }}
                      error={Boolean(errors.title)}
                      helperText={errors.title}
                      sx={selectFieldSx}
                    />
                  </Box>

                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <FieldLabel>Framework</FieldLabel>
                      <FormControl fullWidth size="small" sx={selectFieldSx}>
                        <Select
                          displayEmpty
                          value={form.frameworkId}
                          onChange={(e) => setForm((prev) => ({ ...prev, frameworkId: e.target.value }))}
                          MenuProps={menuProps}
                          renderValue={(val) => {
                            if (!val) return placeholder("Select Framework");
                            return frameworkRecords.find((f) => f._id === val)?.data?.name || val;
                          }}
                        >
                          <MenuItem value="">None</MenuItem>
                          {frameworkRecords.map((fw) => (
                            <MenuItem key={fw._id} value={fw._id}>
                              {fw.data?.name || "Unnamed Framework"}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <FieldLabel>Status</FieldLabel>
                      <FormControl fullWidth size="small" sx={selectFieldSx}>
                        <Select
                          value={form.status}
                          onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                          MenuProps={menuProps}
                          renderValue={(val) => (
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Box sx={{ width: 8, height: 8, borderRadius: "2px", backgroundColor: statusColors[val] }} />
                              <span>{val}</span>
                            </Stack>
                          )}
                        >
                          {MAP_STATUSES.map((status) => (
                            <MenuItem key={status} value={status}>
                              <Box sx={{ width: 8, height: 8, borderRadius: "2px", backgroundColor: statusColors[status], mr: 1 }} />
                              {status}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </Stack>
              </Box>

              {/* Class / section / subject */}
              <Box>
                <SectionTitle color="#0d9488">Class &amp; Subject</SectionTitle>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <FieldLabel required>Class</FieldLabel>
                    <FormControl fullWidth size="small" error={Boolean(errors.classIds)} sx={selectFieldSx}>
                      <Select
                        multiple
                        displayEmpty
                        value={form.classIds}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            classIds: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value,
                          }));
                          if (errors.classIds) setErrors((prev) => ({ ...prev, classIds: "" }));
                        }}
                        input={<OutlinedInput />}
                        MenuProps={menuProps}
                        renderValue={(selected) => {
                          if (!selected.length) return placeholder("Select Classes");
                          return (
                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                              {classes.filter((c) => selected.includes(c._id)).map((c) => (
                                <Chip key={c._id} label={c.class_text} size="small" sx={{ ...softChip(colorFor(c.class_text)), height: 20 }} />
                              ))}
                            </Stack>
                          );
                        }}
                      >
                        {classes.map((cls) => (
                          <MenuItem key={cls._id} value={cls._id}>
                            {cls.class_text}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.classIds && <FormHelperText>{errors.classIds}</FormHelperText>}
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FieldLabel>Section</FieldLabel>
                    <FormControl fullWidth size="small" sx={selectFieldSx}>
                      <Select
                        multiple
                        displayEmpty
                        value={form.sectionIds}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            sectionIds: typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value,
                          }))
                        }
                        input={<OutlinedInput />}
                        MenuProps={menuProps}
                        renderValue={(selected) => {
                          if (!selected.length) return placeholder("Select Sections");
                          return (
                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                              {sections
                                .filter((sec) => selected.includes(sec._id))
                                .map((sec) => (
                                  <Chip key={sec._id} label={sec.name} size="small" sx={{ ...softChip(colorFor(sec.name)), height: 20 }} />
                                ))}
                            </Stack>
                          );
                        }}
                      >
                        {sections.map((sec) => (
                          <MenuItem key={sec._id} value={sec._id}>
                            {sec.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FieldLabel required>Subject</FieldLabel>
                    <FormControl fullWidth size="small" error={Boolean(errors.subjectId)} sx={selectFieldSx}>
                      <Select
                        displayEmpty
                        value={form.subjectId}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, subjectId: e.target.value }));
                          if (errors.subjectId) setErrors((prev) => ({ ...prev, subjectId: "" }));
                        }}
                        MenuProps={menuProps}
                        renderValue={(val) => {
                          if (!val) return placeholder("Select Subject");
                          return subjects.find((s) => s._id === val)?.subject_name || val;
                        }}
                      >
                        {subjects.map((sub) => (
                          <MenuItem key={sub._id} value={sub._id}>
                            {sub.subject_name}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.subjectId && <FormHelperText>{errors.subjectId}</FormHelperText>}
                    </FormControl>
                  </Grid>
                </Grid>
              </Box>

              {/* Plan content */}
              <Box>
                <SectionTitle color="#db2777">Plan Content</SectionTitle>
                <Stack spacing={1.75}>
                  <Box>
                    <FieldLabel>Description</FieldLabel>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      placeholder="Brief description of the curriculum map"
                      value={form.description}
                      onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                      sx={selectFieldSx}
                    />
                  </Box>

                  <Box>
                    <FieldLabel>Goals</FieldLabel>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      placeholder="Yearly learning goals and outcomes"
                      value={form.goals}
                      onChange={(e) => setForm((prev) => ({ ...prev, goals: e.target.value }))}
                      sx={selectFieldSx}
                    />
                  </Box>

                  <Box>
                    <FieldLabel>Scope and Sequence</FieldLabel>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      placeholder="Overview of scope and sequence for the year"
                      value={form.scopeAndSequence}
                      onChange={(e) => setForm((prev) => ({ ...prev, scopeAndSequence: e.target.value }))}
                      sx={selectFieldSx}
                    />
                  </Box>
                </Stack>
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, borderTop: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}>
            <Button variant="outlined" onClick={closeModal} disabled={saving} sx={{ ...outlineBtnSx, backgroundColor: "#fff" }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtnSx}>
              {saving
                ? editingRecord
                  ? "Updating..."
                  : "Creating..."
                : editingRecord
                  ? "Update"
                  : "Create"}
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
        PaperProps={{ sx: dialogPaperSx }}
      >
        <DialogTitle sx={{ fontSize: 14.5, fontWeight: 700, display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: R,
              display: "grid",
              placeItems: "center",
              backgroundColor: "#dc262614",
              color: "#dc2626",
            }}
          >
            <WarningIcon sx={{ fontSize: 18 }} />
          </Box>
          Delete Curriculum Map
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.data?.title || "this curriculum map"}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button variant="outlined" onClick={() => setDeleteTarget(null)} sx={outlineBtnSx}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            sx={{ textTransform: "none", boxShadow: "none", fontSize: 12, fontWeight: 600, borderRadius: R }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearCurriculumPlanningNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearCurriculumPlanningNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearCurriculumPlanningNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearCurriculumPlanningNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}