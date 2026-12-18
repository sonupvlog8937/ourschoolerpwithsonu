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
  IconButton,
  InputAdornment,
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
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  AccountTreeOutlined as FrameworkIcon,
  Clear as ClearIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  FilterAltOff as FilterOffIcon,
  InboxOutlined as InboxIcon,
  Search as SearchIcon,
  WarningAmberOutlined as WarningIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCurriculumPlanningNotice,
  createCurriculumPlanning,
  deleteCurriculumPlanning,
  fetchCurriculumPlanning,
  updateCurriculumPlanning,
} from "../../../state/curriculumPlanningSlice";

/* ---------- Theme ---------- */
const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";
const INDIGO = "#4f46e5";
const TEAL = "#0d9488";
const R = "3px"; // single, small corner radius used everywhere
const RESOURCE = "frameworks";
const PALETTE = ["#4f46e5", "#0d9488", "#db2777", "#d97706", "#0284c7", "#16a34a", "#7c3aed", "#ef5a29"];
const colorFor = (str) =>
  PALETTE[[...String(str || "")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % PALETTE.length];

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

const fieldSx = {
  "& .MuiOutlinedInput-root": {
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

const getIsCustom = (record) =>
  typeof record.data?.isCustom === "boolean"
    ? record.data.isCustom
    : (record.data?.type || "Custom").toLowerCase() === "custom";

const initialForm = {
  name: "",
  description: "",
  isCustom: true,
};

export default function Frameworks() {
  const dispatch = useDispatch();
  const {
    records = [],
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.curriculumPlanning || {});

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [nameError, setNameError] = useState("");
  const [sortOrder, setSortOrder] = useState(null); // null | "asc" | "desc"
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  useEffect(() => {
    dispatch(fetchCurriculumPlanning(RESOURCE));
  }, [dispatch]);

  const counts = useMemo(() => {
    const custom = records.filter((r) => getIsCustom(r)).length;
    return { all: records.length, custom, standard: records.length - custom };
  }, [records]);

  const sortedRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = records.filter((record) => {
      if (typeFilter === "Custom" && !getIsCustom(record)) return false;
      if (typeFilter === "Standard" && getIsCustom(record)) return false;
      if (q) {
        const hay = `${record.data?.name || ""} ${record.data?.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (!sortOrder) return filtered;
    return [...filtered].sort((a, b) => {
      const nameA = (a.data?.name || "").toLowerCase();
      const nameB = (b.data?.name || "").toLowerCase();
      if (nameA < nameB) return sortOrder === "asc" ? -1 : 1;
      if (nameA > nameB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [records, sortOrder, search, typeFilter]);

  const hasFilters = Boolean(search.trim() || typeFilter);
  const clearFilters = () => {
    setSearch("");
    setTypeFilter("");
  };

  const toggleSort = () => {
    setSortOrder((prev) => (prev === null ? "asc" : prev === "asc" ? "desc" : null));
  };

  const openAddModal = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setNameError("");
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const isCustom = getIsCustom(record);
    setEditingRecord(record);
    setForm({
      name: record.data?.name || "",
      description: record.data?.description || "",
      isCustom,
    });
    setNameError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingRecord(null);
    setForm(initialForm);
    setNameError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setNameError("Framework name is required");
      return;
    }

    const payload = {
      name: trimmedName,
      description: form.description.trim(),
      isCustom: form.isCustom,
      type: form.isCustom ? "Custom" : "Standard",
      status: editingRecord?.status || "Active",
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
                  background: `linear-gradient(135deg, ${ACCENT}, #db2777)`,
                }}
              >
                <FrameworkIcon sx={{ fontSize: 18 }} />
              </Box>
              <Box>
                <Typography sx={{ color: "#1e293b", fontWeight: 700, fontSize: 14.5, lineHeight: 1.2 }}>
                  Curriculum Frameworks
                </Typography>
                <Typography sx={{ color: "#64748b", fontSize: 11.5 }}>
                  Manage the standard and custom frameworks used by your curriculum maps
                </Typography>
              </Box>
            </Stack>

            <Button variant="contained" startIcon={<AddIcon sx={{ fontSize: 16 }} />} onClick={openAddModal} sx={primaryBtnSx}>
              Add Framework
            </Button>
          </Stack>

          {/* Search + quick filters */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
            sx={{ mb: 1.75 }}
          >
            <TextField
              size="small"
              placeholder="Search by name or description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ ...fieldSx, minWidth: { md: 300 } }}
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

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <FilterPill label="All" count={counts.all} color={INDIGO} active={typeFilter === ""} onClick={() => setTypeFilter("")} />
              <FilterPill label="Custom" count={counts.custom} color={ACCENT} active={typeFilter === "Custom"} onClick={() => setTypeFilter("Custom")} />
              <FilterPill label="Standard" count={counts.standard} color={TEAL} active={typeFilter === "Standard"} onClick={() => setTypeFilter("Standard")} />
              {hasFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  startIcon={<FilterOffIcon sx={{ fontSize: 15 }} />}
                  sx={{ textTransform: "none", fontSize: 12, color: "#64748b", borderRadius: R }}
                >
                  Clear
                </Button>
              )}
            </Stack>
          </Stack>

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e2e8f0",
              borderRadius: R,
              overflowX: "auto",
              maxHeight: "calc(100vh - 290px)",
            }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 650 }}>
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
                  <TableCell sx={{ width: 70 }}>S.No</TableCell>
                  <TableCell sx={{ width: "26%" }}>
                    <TableSortLabel
                      active={sortOrder !== null}
                      direction={sortOrder || "asc"}
                      onClick={toggleSort}
                      sx={{ "&.Mui-active": { color: "#4338ca" }, "& .MuiTableSortLabel-icon": { fontSize: 16 } }}
                    >
                      Name
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ width: "36%" }}>Description</TableCell>
                  <TableCell sx={{ width: "16%" }}>Type</TableCell>
                  <TableCell sx={{ width: "14%" }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 7 }}>
                      <CircularProgress size={26} sx={{ color: ACCENT }} />
                    </TableCell>
                  </TableRow>
                ) : sortedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 7, borderBottom: "none" }}>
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
                          {hasFilters ? "No matching frameworks" : "No Data"}
                        </Typography>
                        {hasFilters ? (
                          <Button size="small" onClick={clearFilters} sx={{ textTransform: "none", fontSize: 12 }}>
                            Clear filters
                          </Button>
                        ) : (
                          <Button size="small" variant="outlined" onClick={openAddModal} sx={{ ...outlineBtnSx, color: ACCENT, borderColor: ACCENT }}>
                            Add your first framework
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedRecords.map((record, index) => {
                    const name = record.data?.name || "-";
                    const description = record.data?.description || "-";
                    const isCustom = getIsCustom(record);
                    const typeLabel = record.data?.type || (isCustom ? "Custom" : "Standard");
                    const typeColor = isCustom ? ACCENT : TEAL;
                    const tileColor = colorFor(name);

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
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Box
                              sx={{
                                width: 24,
                                height: 24,
                                borderRadius: R,
                                display: "grid",
                                placeItems: "center",
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: tileColor,
                                backgroundColor: `${tileColor}1a`,
                                flexShrink: 0,
                              }}
                            >
                              {name.charAt(0).toUpperCase()}
                            </Box>
                            <Box sx={{ fontWeight: 600 }}>{name}</Box>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{description || "-"}</TableCell>
                        <TableCell>
                          <Chip label={typeLabel} size="small" sx={softChip(typeColor)} />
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

          {!loading && records.length > 0 && (
            <Typography sx={{ mt: 1, fontSize: 11.5, color: "#94a3b8" }}>
              Showing {sortedRecords.length} of {records.length} frameworks
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Framework Modal */}
      <Dialog
        open={modalOpen}
        onClose={closeModal}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: dialogPaperSx }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <form onSubmit={handleSubmit}>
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
            {editingRecord ? "Edit Framework" : "Add Framework"}
            <IconButton size="small" onClick={closeModal} sx={{ color: "#64748b", borderRadius: R }}>
              <CloseIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: "18px !important", pb: 1.5 }}>
            <Stack spacing={2}>
              <Box>
                <FieldLabel required>Name</FieldLabel>
                <TextField
                  fullWidth
                  autoFocus
                  size="small"
                  placeholder="e.g. CBSE, ICSE, IB, Cambridge, State Board"
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    if (nameError) setNameError("");
                  }}
                  error={Boolean(nameError)}
                  helperText={nameError}
                  sx={fieldSx}
                />
              </Box>

              <Box>
                <FieldLabel>Description</FieldLabel>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Brief description (optional)"
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  sx={fieldSx}
                />
              </Box>

              <Box>
                <FieldLabel>Framework Type</FieldLabel>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={form.isCustom ? "custom" : "standard"}
                  onChange={(e, val) => {
                    if (val !== null) setForm((prev) => ({ ...prev, isCustom: val === "custom" }));
                  }}
                  sx={{
                    "& .MuiToggleButton-root": {
                      textTransform: "none",
                      fontSize: 12,
                      fontWeight: 600,
                      px: 2,
                      py: 0.4,
                      borderRadius: R,
                      color: "#64748b",
                      borderColor: "#cbd5e1",
                    },
                    "& .MuiToggleButton-root.Mui-selected[value='custom']": {
                      color: "#fff",
                      backgroundColor: ACCENT,
                      borderColor: ACCENT,
                      "&:hover": { backgroundColor: ACCENT_HOVER },
                    },
                    "& .MuiToggleButton-root.Mui-selected[value='standard']": {
                      color: "#fff",
                      backgroundColor: TEAL,
                      borderColor: TEAL,
                      "&:hover": { backgroundColor: "#0f766e" },
                    },
                  }}
                >
                  <ToggleButton value="custom">Custom</ToggleButton>
                  <ToggleButton value="standard">Standard</ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, pb: 2, pt: 1, gap: 1 }}>
            <Button variant="outlined" onClick={closeModal} disabled={saving} sx={outlineBtnSx}>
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
          Delete Framework
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.data?.name || "this framework"}</strong>? This action cannot be undone.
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