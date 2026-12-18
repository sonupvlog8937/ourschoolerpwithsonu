import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import {
  clearWebsiteConfigurationNotice,
  createWebsiteConfiguration,
  deleteWebsiteConfiguration,
  fetchWebsiteConfiguration,
  updateWebsiteConfiguration,
} from "../../../state/websiteConfigurationSlice";

const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";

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
const R = "4px";
const R_SM = "3px";
const EASE = "all 0.18s ease";

const SECTIONS = [
  "General Information",
  "Staff Information",
  "Infrastructure Details",
  "Documents and Certificates",
  "Academic Information",
  "Board Examination Results",
];

const SECTION_STYLE = {
  "General Information": { fg: C.blue, bg: C.blueBg },
  "Staff Information": { fg: C.teal, bg: C.tealBg },
  "Infrastructure Details": { fg: C.amber, bg: C.amberBg },
  "Documents and Certificates": { fg: C.violet, bg: C.violetBg },
  "Academic Information": { fg: C.green, bg: C.greenBg },
  "Board Examination Results": { fg: C.rose, bg: C.roseBg },
};
const sectionStyle = (s) => SECTION_STYLE[s] || { fg: C.accent, bg: C.accentBg };

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_EXTENSIONS = /\.(pdf|doc|docx|png|jpe?g|webp|gif)$/i;

/* Compact square-ish switch (small radius instead of a pill) */
const makeSwitch = (onColor) =>
  styled(Switch)(() => ({
    width: 36,
    height: 20,
    padding: 0,
    "& .MuiSwitch-switchBase": {
      padding: 2,
      transitionDuration: "200ms",
      color: "#fff",
      "&.Mui-checked": {
        transform: "translateX(16px)",
        color: "#fff",
        "& + .MuiSwitch-track": {
          backgroundColor: onColor,
          opacity: 1,
          border: 0,
        },
      },
      "&.Mui-focusVisible + .MuiSwitch-track": {
        outline: `2px solid ${onColor}`,
        outlineOffset: 2,
      },
    },
    "& .MuiSwitch-thumb": {
      boxSizing: "border-box",
      width: 16,
      height: 16,
      borderRadius: 2,
      boxShadow: "none",
    },
    "& .MuiSwitch-track": {
      borderRadius: 4,
      backgroundColor: "#cbd5e1",
      opacity: 1,
      transition: "background-color 0.2s ease",
    },
  }));

const AdminSwitch = makeSwitch(C.accent);
const VisibleSwitch = makeSwitch(C.green);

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

const headCellSx = {
  fontWeight: 700,
  fontSize: "12px",
  color: C.sub,
  py: 1.25,
  borderBottom: `1px solid ${C.line}`,
  whiteSpace: "nowrap",
};

const initialForm = (section = "General Information") => ({
  section,
  label: "",
  value: "",
  year: "",
  displayOrder: 1,
  documentName: "",
  documentUrl: "",
  visible: true,
});

export default function PublicDisclosure() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { recordsByResource, loading, saving, error, success } = useSelector(
    (state) => state.websiteConfiguration
  );

  const records = recordsByResource["public-disclosure"] || [];

  const [activeSection, setActiveSection] = useState(SECTIONS[0]);
  const [adminView, setAdminView] = useState(false);
  const [orderDirection, setOrderDirection] = useState("asc");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm(SECTIONS[0]));
  const [localError, setLocalError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    dispatch(fetchWebsiteConfiguration("public-disclosure"));
  }, [dispatch]);

  const sectionCounts = useMemo(() => {
    const counts = {};
    records.forEach((item) => {
      const data = item.data || {};
      if (!adminView && data.visible === false) return;
      const key = data.section || "General Information";
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [records, adminView]);

  const filteredRecords = useMemo(() => {
    const list = records.filter((item) => {
      const data = item.data || {};
      if ((data.section || "General Information") !== activeSection) return false;
      if (!adminView && data.visible === false) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      const orderA = Number(a.data?.displayOrder ?? 1);
      const orderB = Number(b.data?.displayOrder ?? 1);
      if (orderA !== orderB) {
        return orderDirection === "asc" ? orderA - orderB : orderB - orderA;
      }
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });
  }, [records, activeSection, adminView, orderDirection]);

  const handleToggleSortOrder = () => {
    setOrderDirection((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const openAddModal = () => {
    setEditingRecord(null);
    setForm(initialForm(activeSection));
    setLocalError("");
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const data = record.data || {};
    setEditingRecord(record);
    setForm({
      section: data.section || activeSection,
      label: data.label || "",
      value: data.value || "",
      year: data.year || "",
      displayOrder: data.displayOrder ?? 1,
      documentName: data.documentName || "",
      documentUrl: data.documentUrl || "",
      visible: data.visible !== false,
    });
    setLocalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRecord(null);
    setLocalError("");
    setDragActive(false);
  };

  const processFile = (file) => {
    if (!file) return;

    const validType = ALLOWED_MIME_TYPES.has(file.type) || ALLOWED_EXTENSIONS.test(file.name);
    if (!validType) {
      setLocalError("Only PDF, DOC, DOCX, or image files are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setLocalError("Document size must be 10MB or less.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setLocalError("");
      setForm((prev) => ({
        ...prev,
        documentName: file.name,
        documentUrl: String(reader.result || ""),
      }));
    };
    reader.onerror = () => {
      setLocalError("Unable to read the selected file.");
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    processFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    const trimmedLabel = form.label.trim();
    if (!trimmedLabel) {
      setLocalError("Label is required.");
      return;
    }

    const parsedOrder = Number(form.displayOrder);
    if (!Number.isFinite(parsedOrder) || parsedOrder < 0) {
      setLocalError("Display Order must be a valid non-negative number.");
      return;
    }

    const payload = {
      section: form.section,
      label: trimmedLabel,
      value: form.value.trim(),
      year: String(form.year || "").trim(),
      displayOrder: Math.floor(parsedOrder),
      documentName: form.documentName,
      documentUrl: form.documentUrl,
      visible: Boolean(form.visible),
    };

    const action = editingRecord
      ? await dispatch(
          updateWebsiteConfiguration({
            resource: "public-disclosure",
            id: editingRecord._id,
            data: payload,
          })
        )
      : await dispatch(
          createWebsiteConfiguration({
            resource: "public-disclosure",
            data: payload,
          })
        );

    if (!action.error) {
      setActiveSection(form.section);
      closeModal();
    }
  };

  const handleToggleVisible = async (record) => {
    const data = record.data || {};
    await dispatch(
      updateWebsiteConfiguration({
        resource: "public-disclosure",
        id: record._id,
        data: {
          ...data,
          visible: data.visible === false,
        },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await dispatch(
      deleteWebsiteConfiguration({
        resource: "public-disclosure",
        id: deleteTarget._id,
      })
    );
    setDeleteTarget(null);
  };

  const handleOpenDocument = (docUrl, docName) => {
    if (!docUrl) return;
    const link = document.createElement("a");
    link.href = docUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (docName && !docUrl.startsWith("data:application/pdf") && !docUrl.startsWith("data:image/")) {
      link.download = docName;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const active = sectionStyle(activeSection);

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: C.page, minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          borderRadius: R,
          border: `1px solid ${C.line}`,
          boxShadow: "0 1px 3px rgba(30, 41, 59, 0.05)",
          bgcolor: "#ffffff",
          overflow: "hidden",
        }}
      >
        {/* Multi-colour top strip */}
        <Box
          sx={{
            height: 3,
            background: `linear-gradient(90deg, ${C.blue}, ${C.teal}, ${C.amber}, ${C.violet}, ${C.green}, ${C.rose})`,
          }}
        />

        <Box sx={{ p: { xs: 1.75, sm: 2.5 } }}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
              mb: 1.5,
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, color: C.ink, fontSize: { xs: 16, sm: 18 } }}>
                Public Mandatory Disclosure
              </Typography>
              <Typography sx={{ fontSize: "12px", color: C.muted, mt: 0.25 }}>
                Information and documents the school must show publicly
              </Typography>
            </Box>

            <Tooltip
              title={
                adminView
                  ? "Hidden items are shown below. Switch off to see what visitors see."
                  : "Switch on to see items hidden from visitors"
              }
              arrow
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                  pl: 1.25,
                  pr: 0.75,
                  py: 0.4,
                  border: `1px solid ${adminView ? C.accent : C.line}`,
                  backgroundColor: adminView ? C.accentBg : "#fff",
                  borderRadius: R_SM,
                  transition: EASE,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: adminView ? C.accent : C.sub,
                    transition: EASE,
                  }}
                >
                  Admin View
                </Typography>
                <AdminSwitch
                  checked={adminView}
                  onChange={() => setAdminView((prev) => !prev)}
                  inputProps={{ "aria-label": "Admin view" }}
                />
              </Box>
            </Tooltip>
          </Box>

          {/* Section Tabs */}
          <Tabs
            value={activeSection}
            onChange={(_, nextValue) => setActiveSection(nextValue)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              borderBottom: `1px solid ${C.line}`,
              minHeight: 40,
              "& .MuiTabs-indicator": {
                backgroundColor: active.fg,
                height: 2,
              },
              "& .MuiTab-root": {
                textTransform: "none",
                fontSize: "12.5px",
                fontWeight: 500,
                color: C.sub,
                minHeight: 40,
                px: 1.75,
                transition: EASE,
                "&:hover": { backgroundColor: C.head },
                "&.Mui-selected": { fontWeight: 700 },
              },
            }}
          >
            {SECTIONS.map((section) => {
              const s = sectionStyle(section);
              const isActive = section === activeSection;
              return (
                <Tab
                  key={section}
                  value={section}
                  sx={{ "&.Mui-selected": { color: s.fg } }}
                  label={
                    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.9 }}>
                      {section}
                      <Box
                        component="span"
                        sx={{
                          minWidth: 18,
                          px: 0.5,
                          textAlign: "center",
                          fontSize: "11px",
                          fontWeight: 700,
                          lineHeight: "17px",
                          borderRadius: "2px",
                          color: isActive ? "#fff" : s.fg,
                          backgroundColor: isActive ? s.fg : s.bg,
                          transition: EASE,
                        }}
                      >
                        {sectionCounts[section] || 0}
                      </Box>
                    </Box>
                  }
                />
              );
            })}
          </Tabs>

          {/* Action Row */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", my: 1.75 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: "17px !important" }} />}
              onClick={openAddModal}
              sx={primaryBtn}
            >
              Add New
            </Button>
          </Box>

          {/* Table */}
          <TableContainer
            sx={{
              border: `1px solid ${C.line}`,
              borderRadius: R,
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: C.head }}>
                  <TableCell sx={{ ...headCellSx, width: 90 }}>
                    <TableSortLabel
                      active
                      direction={orderDirection}
                      onClick={handleToggleSortOrder}
                    >
                      Order
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={headCellSx}>Label</TableCell>
                  <TableCell sx={headCellSx}>Value</TableCell>
                  <TableCell sx={headCellSx}>Document</TableCell>
                  <TableCell sx={headCellSx}>Year</TableCell>
                  <TableCell sx={headCellSx}>Visible</TableCell>
                  <TableCell sx={{ ...headCellSx, width: 100 }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={1}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            display: "grid",
                            placeItems: "center",
                            backgroundColor: active.bg,
                            borderRadius: R,
                          }}
                        >
                          <InboxOutlinedIcon sx={{ fontSize: 26, color: active.fg }} />
                        </Box>
                        <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.sub }}>
                          {loading ? "Loading..." : `Nothing added under ${activeSection} yet`}
                        </Typography>
                        {!loading && (
                          <Button
                            size="small"
                            variant="contained"
                            onClick={openAddModal}
                            startIcon={<AddIcon sx={{ fontSize: "16px !important" }} />}
                            sx={primaryBtn}
                          >
                            Add first item
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record) => {
                    const data = record.data || {};
                    const hidden = data.visible === false;
                    return (
                      <TableRow
                        key={record._id}
                        hover
                        sx={{
                          transition: "background-color 0.15s ease, opacity 0.2s ease",
                          "&:hover": { backgroundColor: `${active.bg} !important` },
                          "&:last-of-type td": { borderBottom: "none" },
                          "& td": {
                            fontSize: "12.5px",
                            py: 1,
                            borderBottom: `1px solid ${C.line}`,
                          },
                          "& td:not(:last-of-type):not(:nth-of-type(6))": {
                            opacity: hidden ? 0.55 : 1,
                          },
                        }}
                      >
                        <TableCell sx={{ borderLeft: `3px solid ${active.fg}` }}>
                          <Box
                            component="span"
                            sx={{
                              display: "inline-block",
                              minWidth: 24,
                              px: 0.75,
                              textAlign: "center",
                              fontSize: "11.5px",
                              fontWeight: 700,
                              lineHeight: "20px",
                              color: active.fg,
                              backgroundColor: active.bg,
                              borderRadius: "2px",
                            }}
                          >
                            {data.displayOrder ?? 1}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: C.ink, fontWeight: 600 }}>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <span>{data.label || "-"}</span>
                            {hidden && (
                              <Tooltip title="Hidden from visitors" arrow>
                                <VisibilityOffOutlinedIcon sx={{ fontSize: 15, color: C.muted }} />
                              </Tooltip>
                            )}
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ color: C.sub, maxWidth: 280 }}>{data.value || "-"}</TableCell>
                        <TableCell>
                          {data.documentUrl ? (
                            <Button
                              size="small"
                              startIcon={<DescriptionOutlinedIcon sx={{ fontSize: "16px !important" }} />}
                              endIcon={<OpenInNewIcon sx={{ fontSize: "13px !important" }} />}
                              onClick={() => handleOpenDocument(data.documentUrl, data.documentName)}
                              sx={{
                                textTransform: "none",
                                color: C.violet,
                                backgroundColor: C.violetBg,
                                fontWeight: 600,
                                fontSize: "12px",
                                px: 1,
                                py: 0.25,
                                minWidth: 0,
                                maxWidth: 220,
                                borderRadius: R_SM,
                                transition: EASE,
                                "&:hover": { backgroundColor: "#e3d8ff" },
                                "& .MuiButton-startIcon": { mr: 0.5 },
                                "& .MuiButton-endIcon": { ml: 0.5 },
                              }}
                            >
                              <Box
                                component="span"
                                sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                              >
                                {data.documentName || "View Document"}
                              </Box>
                            </Button>
                          ) : (
                            <Typography sx={{ fontSize: "12.5px", color: C.muted }}>-</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {data.year ? (
                            <Box
                              component="span"
                              sx={{
                                px: 0.9,
                                py: 0.15,
                                fontSize: "11.5px",
                                fontWeight: 700,
                                color: C.blue,
                                backgroundColor: C.blueBg,
                                borderRadius: "2px",
                              }}
                            >
                              {data.year}
                            </Box>
                          ) : (
                            <Typography sx={{ fontSize: "12.5px", color: C.muted }}>-</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <VisibleSwitch
                            checked={!hidden}
                            onChange={() => handleToggleVisible(record)}
                            inputProps={{ "aria-label": "Visible to visitors" }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.25} justifyContent="flex-end">
                            <Tooltip title="Edit" arrow>
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(record)}
                                sx={actionBtn(C.blue, C.blueBg)}
                              >
                                <EditOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                size="small"
                                onClick={() => setDeleteTarget(record)}
                                sx={actionBtn(C.rose, C.roseBg)}
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 18 }} />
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
        </Box>
      </Paper>

      {/* Add / Edit Disclosure Modal */}
      <Dialog
        open={modalOpen}
        onClose={closeModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden" } }}
      >
        <Box
          sx={{
            height: 3,
            background: `linear-gradient(90deg, ${C.blue}, ${C.teal}, ${C.amber}, ${C.violet}, ${C.rose})`,
          }}
        />
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 1.5,
            px: 2.5,
            fontSize: "14.5px",
            fontWeight: 700,
            color: C.ink,
          }}
        >
          {editingRecord ? "Edit Disclosure" : "Add Disclosure"}
          <IconButton
            size="small"
            onClick={closeModal}
            aria-label="Close"
            sx={{ color: C.sub, borderRadius: R_SM }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ pt: 1, px: 2.5, display: "flex", flexDirection: "column", gap: 1.75 }}>
            {localError && (
              <Alert severity="error" sx={{ borderRadius: R_SM, fontSize: "12.5px", py: 0.25 }}>
                {localError}
              </Alert>
            )}

            {/* Section */}
            <Box>
              <Typography sx={labelSx}>
                <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>*</Box>
                Section
              </Typography>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  value={form.section}
                  MenuProps={menuProps}
                  onChange={(e) => setForm((prev) => ({ ...prev, section: e.target.value }))}
                >
                  {SECTIONS.map((section) => (
                    <MenuItem key={section} value={section}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          mr: 1.25,
                          borderRadius: "2px",
                          backgroundColor: sectionStyle(section).fg,
                        }}
                      />
                      {section}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Label */}
            <Box>
              <Typography sx={labelSx}>
                <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>*</Box>
                Label
              </Typography>
              <TextField
                fullWidth
                size="small"
                autoFocus
                placeholder="Enter label"
                value={form.label}
                onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
                sx={fieldSx}
              />
            </Box>

            {/* Value/Description */}
            <Box>
              <Typography sx={labelSx}>Value/Description</Typography>
              <TextField
                fullWidth
                multiline
                minRows={3}
                placeholder="Enter value or description (optional if document is provided)"
                value={form.value}
                onChange={(e) => setForm((prev) => ({ ...prev, value: e.target.value }))}
                sx={fieldSx}
              />
            </Box>

            {/* Year + Display Order side by side */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.75}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={labelSx}>Year</Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Enter year"
                  value={form.year}
                  onChange={(e) => setForm((prev) => ({ ...prev, year: e.target.value }))}
                  sx={fieldSx}
                />
                <FormHelperText sx={{ mx: 0, fontSize: "11px", color: C.muted }}>
                  Optional, for year-specific information
                </FormHelperText>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography sx={labelSx}>
                  <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>*</Box>
                  Display Order
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  inputProps={{ min: 0 }}
                  value={form.displayOrder}
                  onChange={(e) => setForm((prev) => ({ ...prev, displayOrder: e.target.value }))}
                  sx={fieldSx}
                />
                <FormHelperText sx={{ mx: 0, fontSize: "11px", color: C.muted }}>
                  Smaller numbers appear first
                </FormHelperText>
              </Box>
            </Stack>

            {/* Document */}
            <Box>
              <Typography sx={labelSx}>Document</Typography>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,image/*"
                hidden
                onChange={handleFileChange}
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
                  border: `1.5px dashed ${dragActive ? C.accent : "#c5cddc"}`,
                  backgroundColor: dragActive
                    ? C.accentBg
                    : form.documentName
                    ? C.violetBg
                    : "#fafbff",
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
                    backgroundColor: form.documentName ? C.violet : C.accent,
                    color: "#fff",
                  }}
                >
                  {form.documentName ? (
                    <DescriptionOutlinedIcon sx={{ fontSize: 20 }} />
                  ) : (
                    <CloudUploadOutlinedIcon sx={{ fontSize: 20 }} />
                  )}
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography noWrap sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                    {form.documentName || "Click to upload, or drag a file here"}
                  </Typography>
                  <Typography sx={{ fontSize: "11px", color: C.muted }}>
                    {form.documentName
                      ? "Click to replace the file"
                      : "PDF, DOC or image files, max 10MB"}
                  </Typography>
                </Box>
                {form.documentName && (
                  <Tooltip title="Remove file" arrow>
                    <IconButton
                      size="small"
                      aria-label="Remove file"
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm((prev) => ({ ...prev, documentName: "", documentUrl: "" }));
                      }}
                      sx={actionBtn(C.rose, C.roseBg)}
                    >
                      <CloseIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>

            {/* Visible */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 1.5,
                py: 1,
                border: `1px solid ${C.line}`,
                backgroundColor: form.visible ? C.greenBg : C.head,
                borderRadius: R,
                transition: EASE,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                  Visible
                </Typography>
                <Typography sx={{ fontSize: "11px", color: C.muted }}>
                  {form.visible ? "Shown to website visitors" : "Hidden from website visitors"}
                </Typography>
              </Box>
              <VisibleSwitch
                checked={form.visible}
                onChange={(e) => setForm((prev) => ({ ...prev, visible: e.target.checked }))}
                inputProps={{ "aria-label": "Visible" }}
              />
            </Box>
          </DialogContent>

          <DialogActions
            sx={{ px: 2.5, py: 1.5, mt: 1, gap: 1, borderTop: `1px solid ${C.line}`, backgroundColor: C.head }}
          >
            <Button variant="outlined" onClick={closeModal} sx={ghostBtn}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtn}>
              {saving ? "Saving..." : editingRecord ? "Update" : "Create"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation */}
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
              <WarningAmberRoundedIcon sx={{ fontSize: 20, color: C.rose }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: C.ink }}>
                Delete Disclosure
              </Typography>
              <Typography sx={{ fontSize: "12.5px", color: C.sub, mt: 0.5 }}>
                Are you sure you want to delete{" "}
                <strong>{deleteTarget?.data?.label || "this disclosure"}</strong>? This cannot be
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
            disabled={saving}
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

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearWebsiteConfigurationNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearWebsiteConfigurationNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: "12.5px" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}