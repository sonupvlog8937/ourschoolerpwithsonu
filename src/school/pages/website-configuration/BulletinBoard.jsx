import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  MenuItem,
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
import {
  Add as AddIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  FileUploadOutlined as UploadIcon,
  InboxOutlined as InboxIcon,
  PictureAsPdfOutlined as PdfIcon,
  Search as SearchIcon,
  WarningAmberRounded as WarningIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearWebsiteConfigurationNotice,
  createWebsiteConfiguration,
  deleteWebsiteConfiguration,
  fetchWebsiteConfiguration,
  updateWebsiteConfiguration,
} from "../../../state/websiteConfigurationSlice";

const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";
const RESOURCE = "bulletin-board";
const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5MB

/* ---------- Design tokens ---------- */
const C = {
  accent: ACCENT,
  accentBg: "#fff0ea",
  blue: "#2f6fed",
  blueBg: "#e9f0ff",
  teal: "#0f9d8a",
  tealBg: "#e3f6f3",
  violet: "#7c4dff",
  violetBg: "#f0eaff",
  amber: "#d98f00",
  amberBg: "#fff4d9",
  rose: "#e5365b",
  roseBg: "#ffe8ed",
  green: "#1fa35c",
  greenBg: "#e6f7ee",
  ink: "#1e293b",
  sub: "#475569",
  muted: "#94a3b8",
  line: "#e7eaf2",
  page: "#f3f5fb",
  head: "#f7f8fd",
};
const R = "4px"; // main corner radius (kept small)
const R_SM = "3px";
const EASE = "all 0.18s ease";

const CATEGORIES = [
  "Newsletters",
  "Circulars",
  "Time Table",
  "Syllabus",
  "Annual Pedagogical Plan",
  "Transfer Certificates",
];

const CATEGORY_STYLE = {
  Newsletters: { fg: C.blue, bg: C.blueBg },
  Circulars: { fg: C.accent, bg: C.accentBg },
  "Time Table": { fg: C.teal, bg: C.tealBg },
  Syllabus: { fg: C.violet, bg: C.violetBg },
  "Annual Pedagogical Plan": { fg: C.amber, bg: C.amberBg },
  "Transfer Certificates": { fg: C.rose, bg: C.roseBg },
};
const FALLBACK_STYLE = { fg: C.sub, bg: "#eef1f6" };
const styleFor = (cat) => CATEGORY_STYLE[cat] || FALLBACK_STYLE;

const initialForm = {
  title: "",
  category: "Newsletters",
  fileName: "",
  fileUrl: "",
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: R_SM,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: "#dde2ec", transition: EASE },
    "&:hover fieldset": { borderColor: "#b6bfd0" },
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: ACCENT,
      borderWidth: "1px",
      boxShadow: `0 0 0 3px ${C.accentBg}`,
    },
  },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: R,
      mt: 0.5,
      border: `1px solid ${C.line}`,
      boxShadow: "0 6px 18px rgba(30,41,59,0.10)",
      "& .MuiMenuItem-root": { fontSize: "12.5px", minHeight: 32 },
    },
  },
};

const primaryBtn = {
  backgroundColor: ACCENT,
  color: "#fff",
  "&:hover": { backgroundColor: ACCENT_HOVER },
  textTransform: "none",
  fontWeight: 600,
  fontSize: "12.5px",
  borderRadius: R_SM,
  px: 1.75,
  py: 0.7,
  boxShadow: "none",
  transition: EASE,
};

const ghostBtn = {
  textTransform: "none",
  fontWeight: 500,
  fontSize: "12.5px",
  borderRadius: R_SM,
  borderColor: "#d5dbe6",
  color: C.sub,
  px: 1.75,
  py: 0.7,
  transition: EASE,
  "&:hover": { borderColor: "#b6bfd0", backgroundColor: C.head },
};

const actionBtn = (color, bg) => ({
  color,
  backgroundColor: "transparent",
  borderRadius: R_SM,
  p: 0.7,
  transition: EASE,
  "&:hover": { backgroundColor: bg },
});

const labelSx = { fontSize: "12px", fontWeight: 600, color: C.sub, mb: 0.6 };

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

/* Small clickable filter pill with count */
function FilterPill({ label, count, fg, bg, active, onClick }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 1.1,
        py: 0.5,
        fontFamily: "inherit",
        fontSize: "12px",
        fontWeight: active ? 600 : 500,
        color: active ? "#fff" : fg,
        backgroundColor: active ? fg : bg,
        border: `1px solid ${active ? fg : `${fg}33`}`,
        borderRadius: R_SM,
        cursor: "pointer",
        transition: EASE,
        "&:hover": { backgroundColor: active ? fg : `${fg}1f`, transform: "translateY(-1px)" },
        "&:focus-visible": { outline: `2px solid ${fg}`, outlineOffset: 2 },
      }}
    >
      {label}
      <Box
        component="span"
        sx={{
          minWidth: 18,
          px: 0.5,
          textAlign: "center",
          fontSize: "11px",
          fontWeight: 700,
          lineHeight: "16px",
          borderRadius: "2px",
          color: active ? fg : "#fff",
          backgroundColor: active ? "#fff" : fg,
        }}
      >
        {count}
      </Box>
    </Box>
  );
}

export default function BulletinBoard() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.websiteConfiguration || {});

  const records = recordsByResource[RESOURCE] || [];

  const [searchTitle, setSearchTitle] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    dispatch(fetchWebsiteConfiguration(RESOURCE));
  }, [dispatch]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    records.forEach((r) => {
      const c = r.data?.category;
      if (c) counts[c] = (counts[c] || 0) + 1;
    });
    return counts;
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const d = record.data || {};
      if (categoryFilter !== "All Categories" && d.category !== categoryFilter) return false;
      if (searchTitle.trim()) {
        if (!String(d.title || "").toLowerCase().includes(searchTitle.trim().toLowerCase())) {
          return false;
        }
      }
      return true;
    });
  }, [records, categoryFilter, searchTitle]);

  const openAddModal = () => {
    setEditingRecord(null);
    setForm({
      ...initialForm,
      category: CATEGORIES.includes(categoryFilter) ? categoryFilter : initialForm.category,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const d = record.data || {};
    setEditingRecord(record);
    setForm({
      title: d.title || "",
      category: d.category || "Newsletters",
      fileName: d.fileName || "",
      fileUrl: d.fileUrl || "",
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
    setDragActive(false);
  };

  const processFile = (file) => {
    if (!file) return;

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrors((prev) => ({ ...prev, file: "Upload PDF documents only" }));
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setErrors((prev) => ({ ...prev, file: "Max file size: 5MB" }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileUrl: String(reader.result || ""),
      }));
      setErrors((prev) => ({ ...prev, file: "" }));
    };
    reader.readAsDataURL(file);
  };

  const handlePdfSelect = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = "";
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = "Title is required";
    if (!form.category) nextErrors.category = "Category is required";
    if (!editingRecord && !form.fileUrl && !form.fileName) {
      nextErrors.file = "Please select a PDF file";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      category: form.category,
      documentType: "PDF",
      fileName: form.fileName,
      fileUrl: form.fileUrl,
    };

    let result;
    if (editingRecord?._id) {
      result = await dispatch(
        updateWebsiteConfiguration({ resource: RESOURCE, id: editingRecord._id, data: payload })
      );
    } else {
      result = await dispatch(
        createWebsiteConfiguration({ resource: RESOURCE, data: payload })
      );
    }

    if (!result.error) {
      closeModal();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteWebsiteConfiguration({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const hasFilters = categoryFilter !== "All Categories" || searchTitle.trim();

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: C.page, minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: R,
          border: `1px solid ${C.line}`,
          boxShadow: "0 1px 3px rgba(30, 41, 59, 0.05)",
          backgroundColor: "#ffffff",
          overflow: "hidden",
        }}
      >
        {/* Multi-colour top strip */}
        <Box
          sx={{
            height: 3,
            background: `linear-gradient(90deg, ${C.accent}, ${C.amber}, ${C.green}, ${C.teal}, ${C.blue}, ${C.violet})`,
          }}
        />

        <Box sx={{ p: { xs: 1.75, md: 2.5 } }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography sx={{ fontSize: "16px", fontWeight: 700, color: C.ink }}>
                  Bulletin Board
                </Typography>
                <Box
                  sx={{
                    px: 0.9,
                    py: 0.1,
                    fontSize: "11px",
                    fontWeight: 700,
                    color: C.accent,
                    backgroundColor: C.accentBg,
                    borderRadius: "2px",
                  }}
                >
                  {records.length} items
                </Box>
              </Stack>
              <Typography sx={{ fontSize: "12px", color: C.muted, mt: 0.25 }}>
                Upload and manage PDF notices shown on the website
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: "17px !important" }} />}
              onClick={openAddModal}
              sx={primaryBtn}
            >
              Add Bulletin Item
            </Button>
          </Stack>

          {/* Filters */}
          <Stack
            direction={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", lg: "center" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.75}>
              <FilterPill
                label="All"
                count={records.length}
                fg={C.ink}
                bg="#eef1f6"
                active={categoryFilter === "All Categories"}
                onClick={() => setCategoryFilter("All Categories")}
              />
              {CATEGORIES.map((cat) => {
                const s = styleFor(cat);
                return (
                  <FilterPill
                    key={cat}
                    label={cat}
                    count={categoryCounts[cat] || 0}
                    fg={s.fg}
                    bg={s.bg}
                    active={categoryFilter === cat}
                    onClick={() => setCategoryFilter(cat)}
                  />
                );
              })}
            </Stack>

            <TextField
              size="small"
              placeholder="Search by title"
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
              sx={{ width: { xs: "100%", lg: 240 }, flexShrink: 0, ...fieldSx }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 16, color: C.muted }} />
                  </InputAdornment>
                ),
                endAdornment: searchTitle ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearchTitle("")}
                      sx={{ p: 0.25 }}
                    >
                      <CloseIcon sx={{ fontSize: 15, color: C.muted }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
          </Stack>

          {/* Table */}
          <TableContainer
            sx={{
              border: `1px solid ${C.line}`,
              borderRadius: R,
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: C.head,
                    "& th": {
                      fontWeight: 700,
                      fontSize: "12px",
                      color: C.sub,
                      py: 1.25,
                      borderBottom: `1px solid ${C.line}`,
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell sx={{ width: "32%" }}>Title</TableCell>
                  <TableCell sx={{ width: "22%" }}>Category</TableCell>
                  <TableCell sx={{ width: "13%" }}>Type</TableCell>
                  <TableCell sx={{ width: "19%" }}>Date Created</TableCell>
                  <TableCell sx={{ width: "14%" }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 8, borderBottom: "none" }}>
                      <CircularProgress size={26} sx={{ color: ACCENT }} />
                    </TableCell>
                  </TableRow>
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 7, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={1}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            display: "grid",
                            placeItems: "center",
                            backgroundColor: C.accentBg,
                            borderRadius: R,
                          }}
                        >
                          <InboxIcon sx={{ fontSize: 26, color: C.accent }} />
                        </Box>
                        <Typography sx={{ color: C.sub, fontSize: "12.5px", fontWeight: 600 }}>
                          {hasFilters ? "No items match your filters" : "No bulletin items yet"}
                        </Typography>
                        {hasFilters ? (
                          <Button
                            size="small"
                            onClick={() => {
                              setSearchTitle("");
                              setCategoryFilter("All Categories");
                            }}
                            sx={{ textTransform: "none", fontSize: "12px", color: C.accent }}
                          >
                            Clear filters
                          </Button>
                        ) : (
                          <Button
                            size="small"
                            variant="contained"
                            onClick={openAddModal}
                            startIcon={<AddIcon sx={{ fontSize: "16px !important" }} />}
                            sx={primaryBtn}
                          >
                            Add your first item
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record, index) => {
                    const d = record.data || {};
                    const s = styleFor(d.category);
                    return (
                      <TableRow
                        key={record._id || index}
                        hover
                        sx={{
                          transition: "background-color 0.15s ease",
                          "&:hover": { backgroundColor: `${s.bg} !important` },
                          "&:last-of-type td": { borderBottom: "none" },
                          "& td": {
                            fontSize: "12.5px",
                            color: C.ink,
                            py: 1,
                            borderBottom: `1px solid ${C.line}`,
                          },
                        }}
                      >
                        <TableCell sx={{ borderLeft: `3px solid ${s.fg}` }}>
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                flexShrink: 0,
                                display: "grid",
                                placeItems: "center",
                                backgroundColor: s.bg,
                                borderRadius: R_SM,
                              }}
                            >
                              <PdfIcon sx={{ fontSize: 17, color: s.fg }} />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                noWrap
                                sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}
                              >
                                {d.title || "-"}
                              </Typography>
                              {d.fileName && (
                                <Typography
                                  noWrap
                                  sx={{ fontSize: "11px", color: C.muted, maxWidth: 260 }}
                                >
                                  {d.fileName}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          {d.category ? (
                            <Chip
                              label={d.category}
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: s.fg,
                                backgroundColor: s.bg,
                                border: `1px solid ${s.fg}33`,
                                borderRadius: R_SM,
                                "& .MuiChip-label": { px: 1 },
                              }}
                            />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={d.documentType || "PDF"}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "11px",
                              fontWeight: 700,
                              color: C.rose,
                              backgroundColor: C.roseBg,
                              border: `1px solid ${C.rose}33`,
                              borderRadius: R_SM,
                              "& .MuiChip-label": { px: 1 },
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: C.sub }}>{formatDate(record.createdAt)}</TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.25} justifyContent="flex-end">
                            {d.fileUrl && (
                              <Tooltip title="View / Download PDF" arrow>
                                <IconButton
                                  size="small"
                                  component="a"
                                  href={d.fileUrl}
                                  download={d.fileName || "bulletin.pdf"}
                                  sx={actionBtn(C.rose, C.roseBg)}
                                >
                                  <PdfIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Edit" arrow>
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(record)}
                                sx={actionBtn(C.blue, C.blueBg)}
                              >
                                <EditIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                size="small"
                                onClick={() => setDeleteTarget(record)}
                                sx={actionBtn(C.rose, C.roseBg)}
                              >
                                <DeleteIcon sx={{ fontSize: 18 }} />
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
            <Typography sx={{ fontSize: "11.5px", color: C.muted, mt: 1 }}>
              Showing {filteredRecords.length} of {records.length} items
            </Typography>
          )}
        </Box>
      </Card>

      {/* Add / Edit Bulletin Item Modal */}
      <Dialog
        open={modalOpen}
        onClose={closeModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden" } }}
      >
        <form onSubmit={handleSubmit}>
          <Box
            sx={{
              height: 3,
              background: `linear-gradient(90deg, ${C.accent}, ${C.amber}, ${C.teal}, ${C.blue}, ${C.violet})`,
            }}
          />
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "14.5px",
              fontWeight: 700,
              color: C.ink,
              py: 1.5,
              px: 2.5,
            }}
          >
            {editingRecord ? "Edit Bulletin Item" : "Add Bulletin Item"}
            <IconButton
              size="small"
              onClick={closeModal}
              aria-label="Close"
              sx={{ borderRadius: R_SM, transition: EASE }}
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: 1, pb: 2 }}>
            <Stack spacing={2}>
              {/* Title */}
              <Box>
                <Typography sx={labelSx}>
                  <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>*</Box>
                  Title
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  autoFocus
                  placeholder="Enter title"
                  value={form.title}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, title: e.target.value }));
                    if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
                  }}
                  error={Boolean(errors.title)}
                  helperText={errors.title}
                  sx={fieldSx}
                />
              </Box>

              {/* Category */}
              <Box>
                <Typography sx={labelSx}>
                  <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>*</Box>
                  Category
                </Typography>
                <FormControl fullWidth size="small" error={Boolean(errors.category)} sx={fieldSx}>
                  <Select
                    value={form.category}
                    MenuProps={menuProps}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, category: e.target.value }));
                      if (errors.category) setErrors((prev) => ({ ...prev, category: "" }));
                    }}
                  >
                    {CATEGORIES.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            mr: 1.25,
                            borderRadius: "2px",
                            backgroundColor: styleFor(cat).fg,
                          }}
                        />
                        {cat}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.category && <FormHelperText>{errors.category}</FormHelperText>}
                </FormControl>
              </Box>

              {/* PDF Upload */}
              <Box>
                <Typography sx={labelSx}>
                  <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>*</Box>
                  PDF Upload
                </Typography>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  hidden
                  onChange={handlePdfSelect}
                />
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    processFile(e.dataTransfer.files?.[0]);
                  }}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: 1.5,
                    cursor: "pointer",
                    border: `1.5px dashed ${
                      errors.file ? C.rose : dragActive ? C.accent : "#c5cddc"
                    }`,
                    backgroundColor: dragActive ? C.accentBg : form.fileName ? C.greenBg : "#fafbff",
                    borderRadius: R,
                    transition: EASE,
                    "&:hover": { borderColor: C.accent, backgroundColor: C.accentBg },
                    "&:focus-visible": { outline: `2px solid ${C.accent}`, outlineOffset: 2 },
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: R_SM,
                      backgroundColor: form.fileName ? C.green : C.accent,
                      color: "#fff",
                    }}
                  >
                    {form.fileName ? (
                      <PdfIcon sx={{ fontSize: 20 }} />
                    ) : (
                      <UploadIcon sx={{ fontSize: 20 }} />
                    )}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography noWrap sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                      {form.fileName || "Click to choose a PDF, or drag it here"}
                    </Typography>
                    <Typography sx={{ fontSize: "11px", color: C.muted }}>
                      {form.fileName
                        ? "Click to replace the file"
                        : "PDF documents only, max file size 5MB"}
                    </Typography>
                  </Box>
                </Box>
                {errors.file && (
                  <Typography sx={{ fontSize: "11.5px", color: C.rose, mt: 0.6 }}>
                    {errors.file}
                  </Typography>
                )}
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{ px: 2.5, py: 1.5, gap: 1, borderTop: `1px solid ${C.line}`, backgroundColor: C.head }}
          >
            <Button variant="outlined" onClick={closeModal} disabled={saving} sx={ghostBtn}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtn}>
              {saving ? "Saving..." : editingRecord ? "Update" : "Create"}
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
        PaperProps={{ sx: { borderRadius: R } }}
      >
        <DialogContent sx={{ pt: 2.5, pb: 1.5 }}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box
              sx={{
                width: 36,
                height: 36,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                backgroundColor: C.roseBg,
                borderRadius: R_SM,
              }}
            >
              <WarningIcon sx={{ fontSize: 20, color: C.rose }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: C.ink }}>
                Delete Bulletin Item
              </Typography>
              <Typography sx={{ fontSize: "12.5px", color: C.sub, mt: 0.5 }}>
                Are you sure you want to delete{" "}
                <strong>{deleteTarget?.data?.title || "this bulletin item"}</strong>? This cannot be
                undone.
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2, gap: 1 }}>
          <Button variant="outlined" onClick={() => setDeleteTarget(null)} sx={ghostBtn}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDelete}
            sx={{
              ...primaryBtn,
              backgroundColor: C.rose,
              "&:hover": { backgroundColor: "#c92a4b" },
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
        onClose={() => dispatch(clearWebsiteConfigurationNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearWebsiteConfigurationNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearWebsiteConfigurationNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearWebsiteConfigurationNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: "12.5px" }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}