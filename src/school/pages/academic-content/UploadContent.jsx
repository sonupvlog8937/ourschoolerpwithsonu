import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fade,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Popover,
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
  ArrowBack as ArrowBackIcon,
  AttachFile as AttachFileIcon,
  Check as CheckIcon,
  CheckCircleOutline as ActivateIcon,
  CloudUploadOutlined as UploadIcon,
  DeleteOutline as DeleteIcon,
  DescriptionOutlined as DocIcon,
  DoNotDisturbOnOutlined as DeactivateIcon,
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  InfoOutlined as InfoIcon,
  InsertLinkOutlined as LinkIcon,
  MenuBookOutlined as BookIcon,
  Search as SearchIcon,
  VisibilityOutlined as EyeIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearAcademicContentNotice,
  createAcademicContent,
  deleteAcademicContent,
  fetchAcademicContent,
  fetchUploadContentOptions,
  updateAcademicContent,
} from "../../../state/academicContentSlice";

const ACCENT = "#ef5a29";
const INDIGO = "#4f46e5";
const INDIGO_DARK = "#4338ca";
const TEAL = "#0d9488";
const SKY = "#0284c7";
const PINK = "#db2777";
const AMBER = "#d97706";
const GREEN = "#059669";
const RED = "#dc2626";
const RESOURCE = "upload-content";

const RADIUS = "4px";
const EASE = "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)";

// Rotating palette for type badges / row accents
const ROW_COLORS = [
  { fg: INDIGO, bg: "#eef2ff" },
  { fg: TEAL, bg: "#ccfbf1" },
  { fg: PINK, bg: "#fce7f3" },
  { fg: SKY, bg: "#e0f2fe" },
  { fg: AMBER, bg: "#fef3c7" },
  { fg: ACCENT, bg: "#ffedd5" },
];

const initialForm = {
  title: "",
  contentTypeId: "",
  availableFor: [],
  classIds: [],
  sectionIds: [],
  description: "",
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fafbff",
    transition: EASE,
    "&:hover fieldset, &:hover .MuiOutlinedInput-notchedOutline": { borderColor: INDIGO },
    "&.Mui-focused": { backgroundColor: "#ffffff" },
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: ACCENT,
      borderWidth: "1.5px",
    },
  },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

const cardSx = (color) => ({
  borderRadius: RADIUS,
  border: "1px solid #e5e7eb",
  borderTop: `3px solid ${color}`,
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
  backgroundColor: "#ffffff",
});

const iconBtnSx = (color, bg) => ({
  color,
  backgroundColor: bg,
  borderRadius: RADIUS,
  p: 0.6,
  transition: EASE,
  "&:hover": { backgroundColor: color, color: "#fff", transform: "translateY(-1px)" },
});

const labelSx = { fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.5 };

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: RADIUS,
      mt: 0.5,
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.12)",
      "& .MuiMenuItem-root": {
        fontSize: "12.5px",
        minHeight: 34,
        transition: EASE,
        "&:hover": { backgroundColor: "#eef2ff" },
        "&.Mui-selected": { backgroundColor: "#fff7ed" },
      },
    },
  },
};

const checkboxSx = { p: 0.5, mr: 0.5, color: "#94a3b8", "&.Mui-checked": { color: ACCENT } };

const tableHeadRowSx = {
  background: "linear-gradient(90deg, #eef2ff 0%, #f0fdfa 100%)",
  "& th": {
    fontWeight: 600,
    fontSize: "12px",
    color: "#334155",
    py: 1.1,
    borderBottom: "2px solid #c7d2fe",
    borderRight: "1px solid #ffffff",
    "&:last-of-type": { borderRight: "none" },
  },
};

const primaryBtnSx = {
  background: `linear-gradient(135deg, ${INDIGO}, #6366f1)`,
  "&:hover": {
    background: `linear-gradient(135deg, ${INDIGO_DARK}, ${INDIGO})`,
    transform: "translateY(-1px)",
    boxShadow: "0 4px 10px rgba(79, 70, 229, 0.25)",
  },
  textTransform: "none",
  fontSize: "12px",
  fontWeight: 500,
  borderRadius: RADIUS,
  px: 2,
  py: 0.6,
  boxShadow: "none",
  transition: EASE,
};

const ghostBtnSx = {
  textTransform: "none",
  fontSize: "12px",
  borderColor: "#cbd5e1",
  color: "#475569",
  borderRadius: RADIUS,
  px: 1.75,
  py: 0.6,
  transition: EASE,
  "&:hover": { borderColor: INDIGO, color: INDIGO, backgroundColor: "#eef2ff" },
};

const backBtnSx = {
  mb: 1.5,
  textTransform: "none",
  fontSize: "12px",
  backgroundColor: "#ffffff",
  borderColor: "#c7d2fe",
  color: INDIGO,
  borderRadius: RADIUS,
  transition: EASE,
  "&:hover": { backgroundColor: "#eef2ff", borderColor: INDIGO, transform: "translateX(-2px)" },
};

function Heading({ icon, color, bg, title, subtitle }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.25}>
      <Box
        sx={{
          width: 32,
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: RADIUS,
          color,
          backgroundColor: bg,
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "#1e293b", lineHeight: 1.25 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ fontSize: "11.5px", color: "#64748b", mt: 0.15 }}>{subtitle}</Typography>
        )}
      </Box>
    </Stack>
  );
}

function FieldLabel({ required, children }) {
  return (
    <Typography sx={labelSx}>
      {required && (
        <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>
          *
        </Box>
      )}
      {children}
    </Typography>
  );
}

function Placeholder({ children }) {
  return <Typography sx={{ color: "#9ca3af", fontSize: "12.5px" }}>{children}</Typography>;
}

export default function UploadContent() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { classes: [], sections: [], roles: [] },
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.academicContent || {});

  const records = recordsByResource[RESOURCE] || [];
  const contentTypes = recordsByResource["content-types"] || [];
  const classes = options.classes || [];
  const sections = options.sections || [];
  const roles = options.roles || [];

  const [view, setView] = useState("list"); // "list" | "form" | "files"
  const [showInactive, setShowInactive] = useState(false);
  const [typeSearch, setTypeSearch] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);

  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const [activeContentRecord, setActiveContentRecord] = useState(null);
  const [filesList, setFilesList] = useState([]);
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchAcademicContent(RESOURCE));
    dispatch(fetchUploadContentOptions());
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    const targetStatus = showInactive ? "Inactive" : "Active";
    return records.filter((record) => {
      const status = record.status || record.data?.status || "Active";
      if (status !== targetStatus) return false;
      if (typeSearch.trim()) {
        const typeName = String(record.data?.contentTypeName || "").toLowerCase();
        if (!typeName.includes(typeSearch.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [records, showInactive, typeSearch]);

  const openAddForm = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setErrors({});
    setView("form");
  };

  const openEditForm = (record) => {
    const data = record.data || {};
    setEditingRecord(record);
    setForm({
      title: data.title || "",
      contentTypeId: data.contentTypeId || "",
      availableFor: Array.isArray(data.availableFor) ? data.availableFor : [],
      classIds: Array.isArray(data.classIds) ? data.classIds : [],
      sectionIds: Array.isArray(data.sectionIds) ? data.sectionIds : [],
      description: data.description || "",
    });
    setErrors({});
    setView("form");
  };

  const openFilesStep = (record) => {
    setActiveContentRecord(record);
    setFilesList(Array.isArray(record.data?.files) ? record.data.files : []);
    setLinkTitle("");
    setLinkUrl("");
    setView("files");
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = "Content Title is required";
    if (!form.availableFor.length) nextErrors.availableFor = "Select at least one role";
    if (!form.classIds.length) nextErrors.classIds = "Select at least one class";
    if (!form.sectionIds.length) nextErrors.sectionIds = "Select at least one section";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveAndContinue = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const selectedType = contentTypes.find((ct) => ct._id === form.contentTypeId);
    const classNames = classes.filter((c) => form.classIds.includes(c._id)).map((c) => c.class_text);
    const sectionNames = sections.filter((s) => form.sectionIds.includes(s._id)).map((s) => s.name);

    const payload = {
      title: form.title.trim(),
      contentTypeId: form.contentTypeId,
      contentTypeName: selectedType?.data?.name || "",
      availableFor: form.availableFor,
      classIds: form.classIds,
      classNames,
      sectionIds: form.sectionIds,
      sectionNames,
      description: form.description.trim(),
      status: editingRecord?.status || "Active",
    };

    let result;
    if (editingRecord?._id) {
      result = await dispatch(
        updateAcademicContent({ resource: RESOURCE, id: editingRecord._id, data: payload })
      );
    } else {
      result = await dispatch(
        createAcademicContent({ resource: RESOURCE, data: payload })
      );
    }

    if (!result.error && result.payload?.record) {
      openFilesStep(result.payload.record);
    }
  };

  const handleToggleAllClasses = () => {
    const allSelected = classes.length > 0 && form.classIds.length === classes.length;
    setForm((prev) => ({
      ...prev,
      classIds: allSelected ? [] : classes.map((c) => c._id),
    }));
    if (errors.classIds) setErrors((prev) => ({ ...prev, classIds: "" }));
  };

  const handleToggleAllSections = () => {
    const allSelected = sections.length > 0 && form.sectionIds.length === sections.length;
    setForm((prev) => ({
      ...prev,
      sectionIds: allSelected ? [] : sections.map((s) => s._id),
    }));
    if (errors.sectionIds) setErrors((prev) => ({ ...prev, sectionIds: "" }));
  };

  const handleLocalFilePick = (event) => {
    const picked = Array.from(event.target.files || []);
    if (!picked.length) return;
    const added = picked.map((file) => ({
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      type: file.type || "File",
      url: "",
      uploadedAt: new Date().toISOString(),
    }));
    setFilesList((prev) => [...prev, ...added]);
    event.target.value = "";
  };

  const handleAddFileLink = () => {
    if (!linkTitle.trim() && !linkUrl.trim()) return;
    setFilesList((prev) => [
      ...prev,
      {
        name: linkTitle.trim() || linkUrl.trim(),
        url: linkUrl.trim(),
        size: "Link",
        type: "Link",
        uploadedAt: new Date().toISOString(),
      },
    ]);
    setLinkTitle("");
    setLinkUrl("");
  };

  const handleSaveFiles = async () => {
    if (!activeContentRecord?._id) return;
    const result = await dispatch(
      updateAcademicContent({
        resource: RESOURCE,
        id: activeContentRecord._id,
        data: {
          ...(activeContentRecord.data || {}),
          files: filesList,
        },
      })
    );
    if (!result.error) {
      setView("list");
      setActiveContentRecord(null);
    }
  };

  const handleToggleStatus = async (record) => {
    const currentStatus = record.status || record.data?.status || "Active";
    const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
    await dispatch(
      updateAcademicContent({
        resource: RESOURCE,
        id: record._id,
        data: {
          ...(record.data || {}),
          status: nextStatus,
        },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteAcademicContent({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  // Stable color per content type name so the same type always has the same color
  const typeColor = (typeName) => {
    const text = String(typeName || "");
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 997;
    return ROW_COLORS[hash % ROW_COLORS.length];
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        background: "linear-gradient(135deg, #f5f7ff 0%, #fff7f2 55%, #f0fdfa 100%)",
        minHeight: "calc(100vh - 64px)",
        fontSize: "12.5px",
      }}
    >
      {view === "list" && (
        <Fade in timeout={400}>
          <Card elevation={0} sx={cardSx(INDIGO)}>
            <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: { xs: 1.75, md: 2.5 } } }}>
              {/* Header */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1.5}
                sx={{ mb: 2 }}
              >
                <Stack direction="row" alignItems="center" spacing={1.25}>
                  <Heading
                    icon={<BookIcon sx={{ fontSize: 19 }} />}
                    color={INDIGO}
                    bg="#eef2ff"
                    title="Academic Content"
                    subtitle="Manage and upload academic content for students and staff"
                  />
                  <Chip
                    label={filteredRecords.length}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: "11px",
                      fontWeight: 600,
                      borderRadius: RADIUS,
                      backgroundColor: "#e0f2fe",
                      color: SKY,
                    }}
                  />
                </Stack>

                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<EyeIcon sx={{ fontSize: 16 }} />}
                    onClick={() => setShowInactive((prev) => !prev)}
                    sx={{
                      textTransform: "none",
                      fontSize: "12px",
                      fontWeight: 500,
                      borderRadius: RADIUS,
                      borderColor: showInactive ? GREEN : "#fcd34d",
                      color: showInactive ? GREEN : AMBER,
                      backgroundColor: showInactive ? "#ecfdf5" : "#fffbeb",
                      px: 1.5,
                      transition: EASE,
                      "&:hover": {
                        borderColor: showInactive ? GREEN : AMBER,
                        backgroundColor: showInactive ? "#d1fae5" : "#fef3c7",
                        transform: "translateY(-1px)",
                      },
                    }}
                  >
                    {showInactive ? "Show Active" : "Show Inactive"}
                  </Button>

                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                    onClick={openAddForm}
                    sx={{
                      ...primaryBtnSx,
                      background: `linear-gradient(135deg, ${ACCENT}, #f97316)`,
                      "&:hover": {
                        background: "linear-gradient(135deg, #d9481a, #ea580c)",
                        transform: "translateY(-1px)",
                        boxShadow: "0 4px 10px rgba(239, 90, 41, 0.25)",
                      },
                    }}
                  >
                    Add Content
                  </Button>
                </Stack>
              </Stack>

              {/* Table */}
              <TableContainer
                sx={{
                  border: "1px solid #e8ecf1",
                  borderRadius: RADIUS,
                  overflowX: "auto",
                }}
              >
                <Table size="small" sx={{ minWidth: 680 }}>
                  <TableHead>
                    <TableRow sx={tableHeadRowSx}>
                      <TableCell sx={{ width: 56 }}>#</TableCell>
                      <TableCell sx={{ width: "36%" }}>Content Title</TableCell>
                      <TableCell sx={{ width: "30%" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <span>Content Type</span>
                          <IconButton
                            size="small"
                            onClick={(e) => setSearchAnchor(e.currentTarget)}
                            sx={{
                              color: typeSearch ? "#fff" : "#6366f1",
                              backgroundColor: typeSearch ? ACCENT : "transparent",
                              borderRadius: RADIUS,
                              p: 0.35,
                              transition: EASE,
                              "&:hover": {
                                backgroundColor: typeSearch ? "#d9481a" : "#e0e7ff",
                              },
                            }}
                          >
                            <SearchIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ width: 110 }}>Status</TableCell>
                      <TableCell sx={{ width: 150 }}>Action</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 7 }}>
                          <CircularProgress size={26} sx={{ color: INDIGO }} />
                        </TableCell>
                      </TableRow>
                    ) : filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 7, borderBottom: "none" }}>
                          <Stack alignItems="center" spacing={0.75}>
                            <Box
                              sx={{
                                width: 52,
                                height: 52,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: RADIUS,
                                backgroundColor: "#eef2ff",
                              }}
                            >
                              <InboxIcon sx={{ fontSize: 30, color: "#818cf8" }} />
                            </Box>
                            <Typography sx={{ color: "#64748b", fontSize: "12px" }}>
                              No content found
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((record, index) => {
                        const data = record.data || {};
                        const status = record.status || data.status || "Active";
                        const isActive = status === "Active";
                        const filesCount = Array.isArray(data.files) ? data.files.length : 0;
                        const rowColor = ROW_COLORS[index % ROW_COLORS.length];
                        const tColor = typeColor(data.contentTypeName);

                        return (
                          <TableRow
                            key={record._id || index}
                            hover
                            sx={{
                              transition: EASE,
                              "&:hover": { backgroundColor: "#f8faff !important" },
                              "& td": {
                                fontSize: "12.5px",
                                color: "#1e293b",
                                py: 0.9,
                                borderBottom: "1px solid #f1f5f9",
                              },
                              "& td:first-of-type": { borderLeft: `3px solid ${rowColor.fg}` },
                            }}
                          >
                            <TableCell sx={{ color: rowColor.fg, fontWeight: 600 }}>{index + 1}</TableCell>
                            <TableCell sx={{ fontWeight: 500 }}>
                              {data.title || "-"}
                              {filesCount > 0 && (
                                <Chip
                                  icon={<AttachFileIcon sx={{ fontSize: "11px !important" }} />}
                                  label={filesCount}
                                  size="small"
                                  sx={{
                                    ml: 1,
                                    height: 18,
                                    fontSize: "10.5px",
                                    fontWeight: 600,
                                    borderRadius: RADIUS,
                                    backgroundColor: "#fce7f3",
                                    color: PINK,
                                    "& .MuiChip-icon": { color: PINK, ml: "5px" },
                                    "& .MuiChip-label": { px: 0.75 },
                                  }}
                                />
                              )}
                            </TableCell>
                            <TableCell>
                              {data.contentTypeName ? (
                                <Chip
                                  label={data.contentTypeName}
                                  size="small"
                                  sx={{
                                    height: 22,
                                    fontSize: "11px",
                                    fontWeight: 500,
                                    borderRadius: RADIUS,
                                    color: tColor.fg,
                                    backgroundColor: tColor.bg,
                                  }}
                                />
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={status}
                                size="small"
                                icon={
                                  <Box
                                    component="span"
                                    sx={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: "50%",
                                      backgroundColor: isActive ? GREEN : RED,
                                      ml: "8px !important",
                                    }}
                                  />
                                }
                                sx={{
                                  fontSize: "11px",
                                  fontWeight: 500,
                                  height: 22,
                                  borderRadius: RADIUS,
                                  backgroundColor: isActive ? "#ecfdf5" : "#fef2f2",
                                  color: isActive ? GREEN : RED,
                                  border: isActive ? "1px solid #a7f3d0" : "1px solid #fecaca",
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.6}>
                                <Tooltip title="Upload / Manage Files" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => openFilesStep(record)}
                                    sx={iconBtnSx(TEAL, "#ccfbf1")}
                                  >
                                    <UploadIcon sx={{ fontSize: 17 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Edit" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => openEditForm(record)}
                                    sx={iconBtnSx(INDIGO, "#eef2ff")}
                                  >
                                    <EditIcon sx={{ fontSize: 17 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title={isActive ? "Mark Inactive" : "Mark Active"} arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleToggleStatus(record)}
                                    sx={isActive ? iconBtnSx(AMBER, "#fef3c7") : iconBtnSx(GREEN, "#d1fae5")}
                                  >
                                    {isActive ? (
                                      <DeactivateIcon sx={{ fontSize: 17 }} />
                                    ) : (
                                      <ActivateIcon sx={{ fontSize: 17 }} />
                                    )}
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => setDeleteTarget(record)}
                                    sx={iconBtnSx(RED, "#fee2e2")}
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

              {/* Content Type Search Popover */}
              <Popover
                open={Boolean(searchAnchor)}
                anchorEl={searchAnchor}
                onClose={() => setSearchAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                PaperProps={{
                  sx: {
                    borderRadius: RADIUS,
                    borderTop: `3px solid ${ACCENT}`,
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.14)",
                  },
                }}
              >
                <Box sx={{ p: 1.25, width: 230 }}>
                  <TextField
                    size="small"
                    fullWidth
                    autoFocus
                    placeholder="Search Content Type..."
                    value={typeSearch}
                    onChange={(e) => setTypeSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: INDIGO }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />
                </Box>
              </Popover>
            </CardContent>
          </Card>
        </Fade>
      )}

      {view === "form" && (
        <Fade in timeout={400}>
          <Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
              onClick={() => setView("list")}
              sx={backBtnSx}
            >
              Back to List
            </Button>

            <Card elevation={0} sx={cardSx(ACCENT)}>
              <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: { xs: 1.75, md: 2.5 } } }}>
                <Heading
                  icon={<DocIcon sx={{ fontSize: 19 }} />}
                  color={ACCENT}
                  bg="#ffedd5"
                  title={editingRecord ? "Edit Content" : "Add New Content"}
                  subtitle="Fill in the details below to continue"
                />

                <Box
                  sx={{
                    height: "1px",
                    my: 2,
                    background: "linear-gradient(90deg, #ef5a29 0%, #4f46e5 50%, #0d9488 100%)",
                    opacity: 0.25,
                  }}
                />

                {/* Info Banner */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.75,
                    py: 1,
                    mb: 2.25,
                    borderRadius: RADIUS,
                    background: "linear-gradient(90deg, #e0f2fe 0%, #eef2ff 100%)",
                    borderLeft: `3px solid ${SKY}`,
                  }}
                >
                  <InfoIcon sx={{ fontSize: 17, color: SKY }} />
                  <Typography sx={{ fontSize: "12px", color: "#1e293b" }}>
                    After saving, you&apos;ll be redirected to upload files for this content.
                  </Typography>
                </Box>

                <form onSubmit={handleSaveAndContinue}>
                  <Grid container spacing={2}>
                    {/* Content Title */}
                    <Grid item xs={12} md={6}>
                      <FieldLabel required>Content Title</FieldLabel>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Enter content title"
                        value={form.title}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, title: e.target.value }));
                          if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
                        }}
                        error={Boolean(errors.title)}
                        helperText={errors.title}
                        sx={fieldSx}
                      />
                    </Grid>

                    {/* Content Type */}
                    <Grid item xs={12} md={6}>
                      <FieldLabel>Content Type</FieldLabel>
                      <FormControl fullWidth size="small" sx={fieldSx}>
                        <Select
                          displayEmpty
                          value={form.contentTypeId}
                          onChange={(e) => setForm((prev) => ({ ...prev, contentTypeId: e.target.value }))}
                          MenuProps={menuProps}
                          renderValue={(val) => {
                            if (!val) return <Placeholder>Select content type</Placeholder>;
                            return contentTypes.find((ct) => ct._id === val)?.data?.name || val;
                          }}
                        >
                          {contentTypes.length === 0 ? (
                            <MenuItem disabled sx={{ justifyContent: "center", py: 2.5, opacity: "1 !important" }}>
                              <Stack alignItems="center" spacing={0.5} sx={{ color: "#9ca3af" }}>
                                <InboxIcon sx={{ fontSize: 28, color: "#a5b4fc" }} />
                                <Typography sx={{ fontSize: "12px", color: "#9ca3af" }}>No Data</Typography>
                              </Stack>
                            </MenuItem>
                          ) : (
                            contentTypes.map((ct) => (
                              <MenuItem key={ct._id} value={ct._id}>
                                {ct.data?.name || "Unnamed Type"}
                              </MenuItem>
                            ))
                          )}
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Available For */}
                    <Grid item xs={12} md={6}>
                      <FieldLabel required>Available For</FieldLabel>
                      <FormControl fullWidth size="small" error={Boolean(errors.availableFor)} sx={fieldSx}>
                        <Select
                          multiple
                          displayEmpty
                          value={form.availableFor}
                          onChange={(e) => {
                            const val = typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value;
                            setForm((prev) => ({ ...prev, availableFor: val }));
                            if (errors.availableFor) setErrors((prev) => ({ ...prev, availableFor: "" }));
                          }}
                          input={<OutlinedInput />}
                          MenuProps={menuProps}
                          renderValue={(selected) => {
                            if (!selected.length) return <Placeholder>Select roles</Placeholder>;
                            return (
                              <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                                {selected.map((role) => (
                                  <Chip
                                    key={role}
                                    label={role}
                                    size="small"
                                    sx={{
                                      height: 20,
                                      fontSize: "11px",
                                      borderRadius: RADIUS,
                                      backgroundColor: "#eef2ff",
                                      color: INDIGO,
                                    }}
                                  />
                                ))}
                              </Stack>
                            );
                          }}
                        >
                          {roles.map((role) => (
                            <MenuItem key={role} value={role}>
                              <Checkbox checked={form.availableFor.includes(role)} size="small" sx={checkboxSx} />
                              <ListItemText primary={role} primaryTypographyProps={{ fontSize: "12.5px" }} />
                            </MenuItem>
                          ))}
                        </Select>
                        {errors.availableFor && <FormHelperText sx={{ fontSize: "11px", mx: 0 }}>{errors.availableFor}</FormHelperText>}
                      </FormControl>
                    </Grid>

                    {/* For Class */}
                    <Grid item xs={12} md={6}>
                      <FieldLabel required>For Class</FieldLabel>
                      <FormControl fullWidth size="small" error={Boolean(errors.classIds)} sx={fieldSx}>
                        <Select
                          multiple
                          displayEmpty
                          value={form.classIds}
                          onChange={(e) => {
                            const raw = typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value;
                            if (raw.includes("__ALL__")) {
                              handleToggleAllClasses();
                              return;
                            }
                            setForm((prev) => ({ ...prev, classIds: raw }));
                            if (errors.classIds) setErrors((prev) => ({ ...prev, classIds: "" }));
                          }}
                          input={<OutlinedInput />}
                          MenuProps={menuProps}
                          renderValue={(selected) => {
                            if (!selected.length) return <Placeholder>Select classes</Placeholder>;
                            return (
                              <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                                {classes
                                  .filter((c) => selected.includes(c._id))
                                  .map((c) => (
                                    <Chip
                                      key={c._id}
                                      label={c.class_text}
                                      size="small"
                                      sx={{
                                        height: 20,
                                        fontSize: "11px",
                                        borderRadius: RADIUS,
                                        backgroundColor: "#ccfbf1",
                                        color: TEAL,
                                      }}
                                    />
                                  ))}
                              </Stack>
                            );
                          }}
                        >
                          {classes.length > 0 && (
                            <MenuItem value="__ALL__" sx={{ borderBottom: "1px solid #f1f5f9" }}>
                              <Checkbox
                                size="small"
                                sx={checkboxSx}
                                checked={classes.length > 0 && form.classIds.length === classes.length}
                                indeterminate={form.classIds.length > 0 && form.classIds.length < classes.length}
                              />
                              <ListItemText primary="Select All" primaryTypographyProps={{ fontSize: "12.5px", fontWeight: 600 }} />
                            </MenuItem>
                          )}
                          {classes.map((cls) => (
                            <MenuItem key={cls._id} value={cls._id}>
                              <Checkbox checked={form.classIds.includes(cls._id)} size="small" sx={checkboxSx} />
                              <ListItemText primary={cls.class_text} primaryTypographyProps={{ fontSize: "12.5px" }} />
                            </MenuItem>
                          ))}
                        </Select>
                        {errors.classIds && <FormHelperText sx={{ fontSize: "11px", mx: 0 }}>{errors.classIds}</FormHelperText>}
                      </FormControl>
                    </Grid>

                    {/* For Section */}
                    <Grid item xs={12} md={6}>
                      <FieldLabel required>For Section</FieldLabel>
                      <FormControl fullWidth size="small" error={Boolean(errors.sectionIds)} sx={fieldSx}>
                        <Select
                          multiple
                          displayEmpty
                          value={form.sectionIds}
                          onChange={(e) => {
                            const raw = typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value;
                            if (raw.includes("__ALL__")) {
                              handleToggleAllSections();
                              return;
                            }
                            setForm((prev) => ({ ...prev, sectionIds: raw }));
                            if (errors.sectionIds) setErrors((prev) => ({ ...prev, sectionIds: "" }));
                          }}
                          input={<OutlinedInput />}
                          MenuProps={menuProps}
                          renderValue={(selected) => {
                            if (!selected.length) return <Placeholder>Select sections</Placeholder>;
                            return (
                              <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                                {sections
                                  .filter((s) => selected.includes(s._id))
                                  .map((s) => (
                                    <Chip
                                      key={s._id}
                                      label={s.name}
                                      size="small"
                                      sx={{
                                        height: 20,
                                        fontSize: "11px",
                                        borderRadius: RADIUS,
                                        backgroundColor: "#fce7f3",
                                        color: PINK,
                                      }}
                                    />
                                  ))}
                              </Stack>
                            );
                          }}
                        >
                          {sections.length > 0 && (
                            <MenuItem value="__ALL__" sx={{ borderBottom: "1px solid #f1f5f9" }}>
                              <Checkbox
                                size="small"
                                sx={checkboxSx}
                                checked={sections.length > 0 && form.sectionIds.length === sections.length}
                                indeterminate={form.sectionIds.length > 0 && form.sectionIds.length < sections.length}
                              />
                              <ListItemText primary="Select All" primaryTypographyProps={{ fontSize: "12.5px", fontWeight: 600 }} />
                            </MenuItem>
                          )}
                          {sections.map((sec) => (
                            <MenuItem key={sec._id} value={sec._id}>
                              <Checkbox checked={form.sectionIds.includes(sec._id)} size="small" sx={checkboxSx} />
                              <ListItemText primary={sec.name} primaryTypographyProps={{ fontSize: "12.5px" }} />
                            </MenuItem>
                          ))}
                        </Select>
                        {errors.sectionIds && <FormHelperText sx={{ fontSize: "11px", mx: 0 }}>{errors.sectionIds}</FormHelperText>}
                      </FormControl>
                    </Grid>

                    {/* Description */}
                    <Grid item xs={12} md={6}>
                      <FieldLabel>Description</FieldLabel>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder="Enter description"
                        value={form.description}
                        onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                        sx={fieldSx}
                      />
                    </Grid>
                  </Grid>

                  <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2.5 }}>
                    <Button
                      variant="outlined"
                      onClick={() => setView("list")}
                      disabled={saving}
                      sx={ghostBtnSx}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<CheckIcon sx={{ fontSize: 16 }} />}
                      disabled={saving}
                      sx={primaryBtnSx}
                    >
                      {saving ? "Saving..." : "Save & Continue to Upload Files"}
                    </Button>
                  </Stack>
                </form>
              </CardContent>
            </Card>
          </Box>
        </Fade>
      )}

      {view === "files" && activeContentRecord && (
        <Fade in timeout={400}>
          <Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
              onClick={() => setView("list")}
              sx={backBtnSx}
            >
              Back to List
            </Button>

            <Card elevation={0} sx={cardSx(TEAL)}>
              <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: { xs: 1.75, md: 2.5 } } }}>
                <Heading
                  icon={<AttachFileIcon sx={{ fontSize: 19 }} />}
                  color={TEAL}
                  bg="#ccfbf1"
                  title={`Upload Files — ${activeContentRecord.data?.title || ""}`}
                  subtitle="Attach documents, study materials, or external resource links for this content."
                />

                <Box
                  sx={{
                    height: "1px",
                    my: 2,
                    background: "linear-gradient(90deg, #0d9488 0%, #4f46e5 50%, #ef5a29 100%)",
                    opacity: 0.25,
                  }}
                />

                <Grid container spacing={1.5} sx={{ mb: 2.25 }}>
                  <Grid item xs={12} md={4}>
                    <Button
                      component="label"
                      variant="outlined"
                      fullWidth
                      startIcon={<UploadIcon sx={{ fontSize: 18 }} />}
                      sx={{
                        height: 38,
                        textTransform: "none",
                        fontSize: "12px",
                        borderStyle: "dashed",
                        borderWidth: "1.5px",
                        borderColor: TEAL,
                        color: TEAL,
                        backgroundColor: "#f0fdfa",
                        borderRadius: RADIUS,
                        transition: EASE,
                        "&:hover": {
                          borderStyle: "dashed",
                          borderWidth: "1.5px",
                          borderColor: TEAL,
                          backgroundColor: "#ccfbf1",
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      Select Files
                      <input type="file" hidden multiple onChange={handleLocalFilePick} />
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Link title (optional)"
                      value={linkTitle}
                      onChange={(e) => setLinkTitle(e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="https://resource-url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkIcon sx={{ fontSize: 16, color: SKY }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={handleAddFileLink}
                      startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                      sx={{
                        height: 38,
                        textTransform: "none",
                        fontSize: "12px",
                        borderRadius: RADIUS,
                        borderColor: SKY,
                        color: SKY,
                        transition: EASE,
                        "&:hover": { backgroundColor: "#e0f2fe", borderColor: SKY, transform: "translateY(-1px)" },
                      }}
                    >
                      Add Link
                    </Button>
                  </Grid>
                </Grid>

                <TableContainer sx={{ border: "1px solid #e8ecf1", borderRadius: RADIUS, mb: 2.25 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={tableHeadRowSx}>
                        <TableCell sx={{ width: 56 }}>#</TableCell>
                        <TableCell>File / Resource Name</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Size</TableCell>
                        <TableCell sx={{ width: 80 }}>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filesList.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} align="center" sx={{ py: 5, borderBottom: "none" }}>
                            <Stack alignItems="center" spacing={0.75}>
                              <Box
                                sx={{
                                  width: 46,
                                  height: 46,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  borderRadius: RADIUS,
                                  backgroundColor: "#f0fdfa",
                                }}
                              >
                                <AttachFileIcon sx={{ fontSize: 24, color: "#5eead4" }} />
                              </Box>
                              <Typography sx={{ color: "#64748b", fontSize: "12px" }}>
                                No files attached yet.
                              </Typography>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filesList.map((file, idx) => {
                          const palette = ROW_COLORS[idx % ROW_COLORS.length];
                          const isLink = file.type === "Link";
                          return (
                            <TableRow
                              key={idx}
                              hover
                              sx={{
                                transition: EASE,
                                "&:hover": { backgroundColor: "#f8faff !important" },
                                "& td": { fontSize: "12.5px", py: 0.8, borderBottom: "1px solid #f1f5f9" },
                                "& td:first-of-type": { borderLeft: `3px solid ${palette.fg}` },
                              }}
                            >
                              <TableCell sx={{ color: palette.fg, fontWeight: 600 }}>{idx + 1}</TableCell>
                              <TableCell sx={{ fontWeight: 500 }}>{file.name}</TableCell>
                              <TableCell>
                                <Chip
                                  label={file.type || "File"}
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontSize: "10.5px",
                                    fontWeight: 500,
                                    maxWidth: 160,
                                    borderRadius: RADIUS,
                                    backgroundColor: isLink ? "#e0f2fe" : "#fef3c7",
                                    color: isLink ? SKY : AMBER,
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ color: "#475569" }}>{file.size || "-"}</TableCell>
                              <TableCell>
                                <Tooltip title="Remove" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => setFilesList((prev) => prev.filter((_, i) => i !== idx))}
                                    sx={iconBtnSx(RED, "#fee2e2")}
                                  >
                                    <DeleteIcon sx={{ fontSize: 17 }} />
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Stack direction="row" justifyContent="flex-end" spacing={1}>
                  <Button variant="outlined" onClick={() => setView("list")} sx={ghostBtnSx}>
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleSaveFiles}
                    disabled={saving}
                    sx={{
                      ...primaryBtnSx,
                      background: `linear-gradient(135deg, ${TEAL}, #14b8a6)`,
                      "&:hover": {
                        background: "linear-gradient(135deg, #0f766e, #0d9488)",
                        transform: "translateY(-1px)",
                        boxShadow: "0 4px 10px rgba(13, 148, 136, 0.25)",
                      },
                    }}
                  >
                    {saving ? "Saving..." : "Save Files & Finish"}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Fade>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS, borderTop: `3px solid ${RED}` } }}
      >
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 600, color: "#1e293b", pb: 0.5 }}>
          Delete Content
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px", color: "#475569" }}>
            Are you sure you want to delete{" "}
            <strong style={{ color: RED }}>{deleteTarget?.data?.title || "this content"}</strong>? This
            action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{ textTransform: "none", fontSize: "12px", color: "#475569", borderRadius: RADIUS }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            sx={{ textTransform: "none", fontSize: "12px", boxShadow: "none", borderRadius: RADIUS }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearAcademicContentNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearAcademicContentNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearAcademicContentNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearAcademicContentNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12px" }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}