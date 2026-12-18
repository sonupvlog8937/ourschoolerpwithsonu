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
  Fade,
  Grid,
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
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AddCircleOutline as AddTypeIcon,
  CategoryOutlined as CategoryIcon,
  CheckCircleOutline as ActivateIcon,
  DeleteOutline as DeleteIcon,
  DoNotDisturbOnOutlined as DeactivateIcon,
  EditOutlined as EditIcon,
  FilterListRounded as FilterIcon,
  InboxOutlined as InboxIcon,
  ListAltOutlined as ListIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearAcademicContentNotice,
  createAcademicContent,
  deleteAcademicContent,
  fetchAcademicContent,
  updateAcademicContent,
} from "../../../state/academicContentSlice";

const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";
const INDIGO = "#4f46e5";
const TEAL = "#0d9488";
const SKY = "#0284c7";
const PINK = "#db2777";
const AMBER = "#d97706";
const GREEN = "#059669";
const RED = "#dc2626";
const RESOURCE = "content-types";

// Rotating palette for row avatars
const ROW_COLORS = [
  { fg: INDIGO, bg: "#eef2ff" },
  { fg: TEAL, bg: "#ccfbf1" },
  { fg: PINK, bg: "#fce7f3" },
  { fg: SKY, bg: "#e0f2fe" },
  { fg: AMBER, bg: "#fef3c7" },
  { fg: ACCENT, bg: "#ffedd5" },
];

const RADIUS = "4px";
const EASE = "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)";

const cardSx = (color) => ({
  borderRadius: RADIUS,
  border: "1px solid #e5e7eb",
  borderTop: `3px solid ${color}`,
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
  backgroundColor: "#ffffff",
  transition: EASE,
  "&:hover": { boxShadow: "0 4px 14px rgba(15, 23, 42, 0.08)" },
});

const iconBtnSx = (color, bg) => ({
  color,
  backgroundColor: bg,
  borderRadius: RADIUS,
  p: 0.6,
  transition: EASE,
  "&:hover": { backgroundColor: color, color: "#fff", transform: "translateY(-1px)" },
});

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fafbff",
    transition: EASE,
    "&:hover fieldset": { borderColor: INDIGO },
    "&.Mui-focused": { backgroundColor: "#ffffff" },
    "&.Mui-focused fieldset": { borderColor: ACCENT, borderWidth: "1.5px" },
  },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

function SectionTitle({ icon, color, bg, children }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1}>
      <Box
        sx={{
          width: 26,
          height: 26,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: RADIUS,
          color,
          backgroundColor: bg,
        }}
      >
        {icon}
      </Box>
      <Typography sx={{ color: "#1e293b", fontWeight: 600, fontSize: "13px", letterSpacing: "0.01em" }}>
        {children}
      </Typography>
    </Stack>
  );
}

export default function ContentTypes() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.academicContent || {});

  const records = recordsByResource[RESOURCE] || [];

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [editingRecord, setEditingRecord] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Active"); // "Active" | "Inactive"
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchAcademicContent(RESOURCE));
  }, [dispatch]);

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const status = record.status || record.data?.status || "Active";
        return status === statusFilter;
      }),
    [records, statusFilter]
  );

  const resetForm = () => {
    setName("");
    setNameError("");
    setEditingRecord(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Content type name is required");
      return;
    }

    let result;
    if (editingRecord?._id) {
      result = await dispatch(
        updateAcademicContent({
          resource: RESOURCE,
          id: editingRecord._id,
          data: {
            name: trimmed,
            status: editingRecord.status || editingRecord.data?.status || "Active",
          },
        })
      );
    } else {
      result = await dispatch(
        createAcademicContent({
          resource: RESOURCE,
          data: {
            name: trimmed,
            status: "Active",
          },
        })
      );
    }

    if (!result.error) {
      resetForm();
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setName(record.data?.name || "");
    setNameError("");
  };

  const handleToggleStatus = async (record) => {
    const currentStatus = record.status || record.data?.status || "Active";
    const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";

    await dispatch(
      updateAcademicContent({
        resource: RESOURCE,
        id: record._id,
        data: {
          name: record.data?.name || "",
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

  const isEditing = Boolean(editingRecord);
  const formColor = isEditing ? INDIGO : ACCENT;

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        background: "linear-gradient(135deg, #f5f7ff 0%, #fff7f2 55%, #f0fdfa 100%)",
        minHeight: "calc(100vh - 64px)",
        fontSize: "12.5px",
      }}
    >
      <Fade in timeout={450}>
        <Grid container spacing={2} alignItems="flex-start">
          {/* Left Card: CONTENT TYPE */}
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={cardSx(formColor)}>
              <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
                <Box sx={{ mb: 2 }}>
                  <SectionTitle
                    icon={<AddTypeIcon sx={{ fontSize: 17 }} />}
                    color={formColor}
                    bg={isEditing ? "#eef2ff" : "#ffedd5"}
                  >
                    {isEditing ? "Edit Content Type" : "Add Content Type"}
                  </SectionTitle>
                  <Typography sx={{ fontSize: "11.5px", color: "#64748b", mt: 0.5, ml: "34px" }}>
                    {isEditing
                      ? "Update the name and save your changes."
                      : "Create a new type to group your content."}
                  </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                  <Typography
                    component="label"
                    sx={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}
                  >
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>
                      *
                    </Box>
                    Content Type Name
                  </Typography>

                  <TextField
                    fullWidth
                    size="small"
                    placeholder="e.g. Assignment, Notes, Video"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError) setNameError("");
                    }}
                    error={Boolean(nameError)}
                    helperText={nameError}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CategoryIcon sx={{ fontSize: 16, color: formColor }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />

                  <Box
                    sx={{
                      height: "1px",
                      my: 2,
                      background: "linear-gradient(90deg, #ef5a29 0%, #4f46e5 50%, #0d9488 100%)",
                      opacity: 0.25,
                    }}
                  />

                  <Stack direction="row" justifyContent="flex-end" spacing={1}>
                    {isEditing && (
                      <Button
                        variant="outlined"
                        onClick={resetForm}
                        disabled={saving}
                        sx={{
                          textTransform: "none",
                          borderColor: "#cbd5e1",
                          color: "#475569",
                          borderRadius: RADIUS,
                          fontSize: "12px",
                          py: 0.6,
                          transition: EASE,
                          "&:hover": { borderColor: RED, color: RED, backgroundColor: "#fef2f2" },
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving}
                      sx={{
                        background: isEditing
                          ? `linear-gradient(135deg, ${INDIGO}, #6366f1)`
                          : `linear-gradient(135deg, ${ACCENT}, #f97316)`,
                        "&:hover": {
                          background: isEditing
                            ? "linear-gradient(135deg, #4338ca, #4f46e5)"
                            : `linear-gradient(135deg, ${ACCENT_HOVER}, #ea580c)`,
                          transform: "translateY(-1px)",
                          boxShadow: "0 4px 10px rgba(79, 70, 229, 0.2)",
                        },
                        textTransform: "none",
                        fontWeight: 500,
                        fontSize: "12px",
                        borderRadius: RADIUS,
                        px: 2.25,
                        py: 0.6,
                        boxShadow: "none",
                        transition: EASE,
                      }}
                    >
                      {saving ? "Saving..." : isEditing ? "Update" : "Submit"}
                    </Button>
                  </Stack>
                </form>
              </CardContent>
            </Card>
          </Grid>

          {/* Right Card: CONTENT TYPE LIST */}
          <Grid item xs={12} md={8}>
            <Card elevation={0} sx={cardSx(TEAL)}>
              <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
                {/* Header */}
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <SectionTitle icon={<ListIcon sx={{ fontSize: 17 }} />} color={TEAL} bg="#ccfbf1">
                      Content Type List
                    </SectionTitle>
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

                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<FilterIcon sx={{ fontSize: 16 }} />}
                    onClick={() =>
                      setStatusFilter((prev) => (prev === "Active" ? "Inactive" : "Active"))
                    }
                    sx={{
                      backgroundColor: statusFilter === "Active" ? AMBER : GREEN,
                      "&:hover": {
                        backgroundColor: statusFilter === "Active" ? "#b45309" : "#047857",
                        transform: "translateY(-1px)",
                      },
                      textTransform: "none",
                      fontWeight: 500,
                      fontSize: "12px",
                      borderRadius: RADIUS,
                      px: 1.75,
                      py: 0.5,
                      boxShadow: "none",
                      transition: EASE,
                    }}
                  >
                    Show {statusFilter === "Active" ? "Inactive" : "Active"}
                  </Button>
                </Stack>

                {/* Table */}
                <TableContainer
                  sx={{
                    border: "1px solid #e8ecf1",
                    borderRadius: RADIUS,
                    overflowX: "auto",
                  }}
                >
                  <Table size="small" sx={{ minWidth: 500 }}>
                    <TableHead>
                      <TableRow
                        sx={{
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
                        }}
                      >
                        <TableCell sx={{ width: "48%" }}>Content Type</TableCell>
                        <TableCell sx={{ width: "24%" }}>Status</TableCell>
                        <TableCell sx={{ width: "28%" }}>Action</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                            <CircularProgress size={26} sx={{ color: TEAL }} />
                          </TableCell>
                        </TableRow>
                      ) : filteredRecords.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} align="center" sx={{ py: 6, borderBottom: "none" }}>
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
                                No {statusFilter.toLowerCase()} content types found
                              </Typography>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredRecords.map((record, index) => {
                          const status = record.status || record.data?.status || "Active";
                          const isActive = status === "Active";
                          const recordName = record.data?.name || "-";
                          const palette = ROW_COLORS[index % ROW_COLORS.length];
                          const isBeingEdited = editingRecord?._id && editingRecord._id === record._id;

                          return (
                            <TableRow
                              key={record._id || index}
                              hover
                              sx={{
                                transition: EASE,
                                backgroundColor: isBeingEdited ? "#eef2ff" : "transparent",
                                "&:hover": { backgroundColor: "#f8faff !important" },
                                "& td": {
                                  fontSize: "12.5px",
                                  color: "#1e293b",
                                  py: 0.9,
                                  borderBottom: "1px solid #f1f5f9",
                                },
                                "& td:first-of-type": { borderLeft: `3px solid ${palette.fg}` },
                              }}
                            >
                              <TableCell>
                                <Stack direction="row" alignItems="center" spacing={1.25}>
                                  <Box
                                    sx={{
                                      width: 26,
                                      height: 26,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      borderRadius: RADIUS,
                                      fontSize: "12px",
                                      fontWeight: 700,
                                      color: palette.fg,
                                      backgroundColor: palette.bg,
                                      flexShrink: 0,
                                    }}
                                  >
                                    {String(recordName).charAt(0).toUpperCase()}
                                  </Box>
                                  <Typography sx={{ fontWeight: 500, fontSize: "12.5px" }}>
                                    {recordName}
                                  </Typography>
                                </Stack>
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
                                  <Tooltip title="Edit" arrow>
                                    <IconButton
                                      size="small"
                                      onClick={() => handleEdit(record)}
                                      sx={iconBtnSx(INDIGO, "#eef2ff")}
                                    >
                                      <EditIcon sx={{ fontSize: 17 }} />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title={isActive ? "Mark Inactive" : "Mark Active"} arrow>
                                    <IconButton
                                      size="small"
                                      onClick={() => handleToggleStatus(record)}
                                      sx={
                                        isActive
                                          ? iconBtnSx(AMBER, "#fef3c7")
                                          : iconBtnSx(GREEN, "#d1fae5")
                                      }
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
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Fade>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS, borderTop: `3px solid ${RED}` } }}
      >
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 600, color: "#1e293b", pb: 0.5 }}>
          Delete Content Type
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px", color: "#475569" }}>
            Are you sure you want to delete{" "}
            <strong style={{ color: RED }}>{deleteTarget?.data?.name || "this content type"}</strong>?
            This action cannot be undone.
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
            sx={{
              textTransform: "none",
              fontSize: "12px",
              boxShadow: "none",
              borderRadius: RADIUS,
              transition: EASE,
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