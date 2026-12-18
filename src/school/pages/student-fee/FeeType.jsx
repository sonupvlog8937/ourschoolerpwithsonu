import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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
  Grid,
  IconButton,
  InputAdornment,
  Popover,
  Skeleton,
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
import { styled } from "@mui/material/styles";
import {
  Category,
  Clear,
  DeleteOutline,
  LockOutlined,
  Refresh,
  Search,
  WarningAmber,
} from "@mui/icons-material";
import {
  clearStudentFeeNotice,
  createStudentFee,
  deleteStudentFee,
  fetchFeeTypesList,
  toggleFeeTypeStatus,
  updateStudentFee,
} from "../../../state/studentFeeSlice";

const PALETTE = [
  "#7c3aed", // Violet
  "#0d9488", // Teal
  "#ea580c", // Orange
  "#4f46e5", // Indigo
  "#db2777", // Pink
  "#0284c7", // Sky
  "#16a34a", // Emerald
  "#d97706", // Amber
];

const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const TypeStatusSwitch = styled(Switch)(() => ({
  width: 38,
  height: 20,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 2,
    transitionDuration: "220ms",
    "&.Mui-checked": {
      transform: "translateX(18px)",
      color: "#fff",
      "& + .MuiSwitch-track": {
        backgroundColor: "#ea580c",
        backgroundImage: "linear-gradient(90deg, #f97316, #ea580c)",
        opacity: 1,
        border: 0,
      },
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 16,
    height: 16,
    boxShadow: "0 1px 3px rgba(15,23,42,0.25)",
  },
  "& .MuiSwitch-track": {
    borderRadius: 20,
    backgroundColor: "#cbd5e1",
    opacity: 1,
  },
}));

const fieldSx = (accent = "#7c3aed") => ({
  "& .MuiInputBase-root": { fontSize: 12, borderRadius: RADIUS, bgcolor: "#fff" },
  "& .MuiInputBase-input": { py: "7px", px: 1.25, fontSize: 12 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const EMPTY_FORM = { name: "", description: "" };

export default function FeeType() {
  const dispatch = useDispatch();
  const {
    feeTypesList,
    feeTypeCounts,
    feeTypesLoading,
    saving,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const [statusView, setStatusView] = useState("Active"); // "Active" | "Inactive"
  const [search, setSearch] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchFeeTypesList());
  }, [dispatch]);

  const visibleTypes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (feeTypesList || []).filter((item) => {
      const isInactive = item.status === "Inactive" || item.isActive === false;
      if (statusView === "Active" && isInactive) return false;
      if (statusView === "Inactive" && !isInactive) return false;
      if (!q) return true;
      return [item.name, item.description, item.feeCode]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [feeTypesList, statusView, search]);

  const resetForm = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleEdit = (item) => {
    if (item.isSystem) return;
    setEditing(item);
    setForm({
      name: item.name || "",
      description: item.description || "",
    });
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const cleanName = String(form.name || "").trim();
    if (!cleanName) {
      setFormError("Fee Type Name is required.");
      return;
    }

    const payload = {
      name: cleanName,
      description: String(form.description || "").trim(),
      status: editing ? editing.status || "Active" : "Active",
    };

    const action = editing
      ? await dispatch(updateStudentFee({ resource: "type", id: editing._id, data: payload }))
      : await dispatch(createStudentFee({ resource: "type", data: payload }));

    if (
      (editing && updateStudentFee.fulfilled.match(action)) ||
      (!editing && createStudentFee.fulfilled.match(action))
    ) {
      resetForm();
      dispatch(fetchFeeTypesList());
    }
  };

  const handleToggleStatus = async (item) => {
    if (item.isSystem) return;
    const nextStatus = item.status === "Inactive" ? "Active" : "Inactive";
    setTogglingId(item._id);
    try {
      await dispatch(toggleFeeTypeStatus({ id: item._id, status: nextStatus }));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const action = await dispatch(deleteStudentFee({ resource: "type", id: deleteTarget._id }));
    if (deleteStudentFee.fulfilled.match(action)) {
      if (editing?._id === deleteTarget._id) resetForm();
      setDeleteTarget(null);
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2 },
        minHeight: "calc(100vh - 64px)",
        fontSize: 12,
        background:
          "radial-gradient(760px 340px at 0% 0%, #7c3aed18 0%, transparent 60%), radial-gradient(700px 340px at 100% 0%, #f9731618 0%, transparent 60%), radial-gradient(740px 360px at 50% 100%, #14b8a618 0%, transparent 60%), #f8fafc",
      }}
    >
      {/* Top Compact Colorful Summary Bar */}
      <Card
        elevation={0}
        sx={{
          maxWidth: 1460,
          mx: "auto",
          mb: 1.5,
          borderRadius: RADIUS,
          overflow: "hidden",
          bgcolor: "rgba(255,255,255,0.95)",
          border: "1px solid #e2e8f0",
          boxShadow: "0 6px 20px rgba(124, 58, 237, 0.05)",
        }}
      >
        <Box
          sx={{
            height: 3.5,
            backgroundImage: "linear-gradient(90deg, #7c3aed, #4f46e5, #0d9488, #f59e0b, #ea580c, #ec4899)",
          }}
        />
        <Box sx={{ px: 2, py: 1.2 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            spacing={1}
          >
            <Stack direction="row" alignItems="center" spacing={1.1}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: RADIUS,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  backgroundImage: "linear-gradient(135deg, #7c3aed, #ea580c)",
                  boxShadow: "0 5px 12px rgba(124, 58, 237, 0.25)",
                  flexShrink: 0,
                }}
              >
                <Category sx={{ fontSize: 17 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: 0.3,
                      background: "linear-gradient(90deg, #7c3aed, #ea580c)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    FEE TYPE MANAGEMENT
                  </Typography>
                  <Chip
                    size="small"
                    label={`Active: ${feeTypeCounts.active || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#dcfce7", color: "#15803d" }}
                  />
                  <Chip
                    size="small"
                    label={`Inactive: ${feeTypeCounts.inactive || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fef3c7", color: "#b45309" }}
                  />
                  <Chip
                    size="small"
                    label={`System: ${feeTypeCounts.system || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#eef2ff", color: "#4f46e5" }}
                  />
                  <Chip
                    size="small"
                    label={`Custom: ${feeTypeCounts.custom || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#f0fdfa", color: "#0f766e" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.15 }}>
                  Create and manage fee heads dynamically synced across Fee Schedule, Groups &amp; Collections.
                </Typography>
              </Box>
            </Stack>

            <Tooltip title="Refresh from server" arrow>
              <span>
                <IconButton
                  size="small"
                  onClick={() => dispatch(fetchFeeTypesList())}
                  disabled={feeTypesLoading}
                  sx={{
                    width: 31,
                    height: 31,
                    color: "#0891b2",
                    bgcolor: "#ecfeff",
                    border: "1px solid #a5f3fc",
                    borderRadius: RADIUS,
                    "&:hover": { bgcolor: "#cffafe" },
                  }}
                >
                  <Refresh sx={{ fontSize: 16 }} />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Box>
      </Card>

      {/* Split Two-Panel Layout (Matches Reference Image!) */}
      <Grid container spacing={1.5} sx={{ maxWidth: 1460, mx: "auto" }} alignItems="flex-start">
        {/* LEFT PANEL: ADD / EDIT FEE TYPE */}
        <Grid item xs={12} md={4} lg={3.2}>
          <Card
            elevation={0}
            sx={{
              borderRadius: RADIUS,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 24px rgba(124, 58, 237, 0.06)",
            }}
          >
            <Box
              sx={{
                height: 3,
                backgroundImage: editing
                  ? "linear-gradient(90deg, #4f46e5, #06b6d4)"
                  : "linear-gradient(90deg, #ea580c, #7c3aed)",
              }}
            />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.75 }}>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: 0.4,
                    color: editing ? "#4f46e5" : "#ea580c",
                    textTransform: "uppercase",
                  }}
                >
                  {editing ? "EDIT FEE TYPE" : "ADD FEE TYPE"}
                </Typography>
                {editing ? (
                  <Chip
                    size="small"
                    label="Cancel"
                    onClick={resetForm}
                    onDelete={resetForm}
                    sx={{ height: 20, fontSize: 10, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }}
                  />
                ) : null}
              </Stack>

              {formError ? (
                <Alert severity="error" sx={{ mb: 1.5, py: 0.2, fontSize: 11, borderRadius: RADIUS }}>
                  {formError}
                </Alert>
              ) : null}

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={1.6}>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Fee Type
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Fee Type Name"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      sx={fieldSx("#7c3aed")}
                    />
                  </Box>

                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                      Description
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      minRows={3}
                      placeholder="Optional description..."
                      value={form.description}
                      onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                      sx={fieldSx("#0d9488")}
                    />
                  </Box>

                  <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ pt: 0.5 }}>
                    {editing ? (
                      <Button
                        size="small"
                        onClick={resetForm}
                        disabled={saving}
                        sx={{
                          height: 32,
                          px: 1.5,
                          textTransform: "none",
                          fontSize: 11.5,
                          fontWeight: 600,
                          borderRadius: RADIUS,
                          color: "#475569",
                          bgcolor: "#f1f5f9",
                        }}
                      >
                        Cancel
                      </Button>
                    ) : null}
                    <Button
                      type="submit"
                      variant="contained"
                      disableElevation
                      disabled={saving}
                      startIcon={saving ? <CircularProgress size={13} color="inherit" /> : null}
                      sx={{
                        height: 33,
                        px: 2.5,
                        textTransform: "none",
                        fontSize: 12,
                        fontWeight: 700,
                        borderRadius: RADIUS,
                        color: "#fff",
                        backgroundImage: editing
                          ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
                          : "linear-gradient(135deg, #f97316, #ea580c)",
                        "&:hover": {
                          filter: "brightness(1.04)",
                          boxShadow: editing
                            ? "0 6px 14px rgba(79,70,229,0.3)"
                            : "0 6px 14px rgba(234,88,12,0.3)",
                        },
                      }}
                    >
                      {saving ? "Saving..." : editing ? "Update" : "Submit"}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* RIGHT PANEL: FEE TYPE LIST */}
        <Grid item xs={12} md={8} lg={8.8}>
          <Card
            elevation={0}
            sx={{
              borderRadius: RADIUS,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 24px rgba(13, 148, 136, 0.05)",
            }}
          >
            <Box
              sx={{
                height: 3,
                backgroundImage: "linear-gradient(90deg, #0d9488, #7c3aed, #ea580c)",
              }}
            />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              {/* Header Row */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "stretch", sm: "center" }}
                justifyContent="space-between"
                spacing={1}
                sx={{ mb: 1.5 }}
              >
                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: 0.4,
                      color: statusView === "Active" ? "#ea580c" : "#64748b",
                      textTransform: "uppercase",
                    }}
                  >
                    {statusView === "Active" ? "FEE TYPE LIST" : "INACTIVE FEE TYPES"}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${visibleTypes.length}`}
                    sx={{
                      height: 19,
                      fontSize: 10,
                      fontWeight: 800,
                      borderRadius: "4px",
                      bgcolor: statusView === "Active" ? "#fff7ed" : "#f1f5f9",
                      color: statusView === "Active" ? "#ea580c" : "#475569",
                    }}
                  />
                  {search ? (
                    <Chip
                      size="small"
                      label={`Filter: "${search}"`}
                      onDelete={() => setSearch("")}
                      sx={{
                        height: 20,
                        fontSize: 10,
                        fontWeight: 700,
                        bgcolor: "#eef2ff",
                        color: "#4f46e5",
                      }}
                    />
                  ) : null}
                </Stack>

                {/* Top-right Inactive / Active Toggle Button (Exact feature from image!) */}
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  onClick={() => setStatusView((prev) => (prev === "Active" ? "Inactive" : "Active"))}
                  sx={{
                    height: 30,
                    px: 1.75,
                    textTransform: "none",
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderRadius: RADIUS,
                    color: "#fff",
                    whiteSpace: "nowrap",
                    alignSelf: { xs: "flex-end", sm: "auto" },
                    backgroundImage:
                      statusView === "Active"
                        ? "linear-gradient(135deg, #f97316, #ea580c)"
                        : "linear-gradient(135deg, #16a34a, #0d9488)",
                    "&:hover": { filter: "brightness(1.05)" },
                  }}
                >
                  {statusView === "Active"
                    ? `Inactive${feeTypeCounts.inactive ? ` (${feeTypeCounts.inactive})` : ""}`
                    : `Active${feeTypeCounts.active ? ` (${feeTypeCounts.active})` : ""}`}
                </Button>
              </Stack>

              {/* Table (Exact 4 columns from screenshot: Fee Type + search icon, Description, Status, Action) */}
              <TableContainer
                sx={{
                  border: "1px solid #dbe2ec",
                  borderRadius: RADIUS,
                  overflowX: "auto",
                  bgcolor: "#fff",
                }}
              >
                <Table size="small" sx={{ minWidth: 580 }}>
                  <TableHead>
                    <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #f5f3ff, #f0fdfa 55%, #fff7ed)" }}>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#4c1d95", py: 1, width: "38%" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <span>Fee Type</span>
                          <Tooltip title="Search Fee Type" arrow>
                            <IconButton
                              size="small"
                              onClick={(e) => setSearchAnchor(e.currentTarget)}
                              sx={{
                                p: 0.3,
                                color: search ? "#4f46e5" : "#94a3b8",
                                bgcolor: search ? "#eef2ff" : "transparent",
                                "&:hover": { color: "#4f46e5", bgcolor: "#eef2ff" },
                              }}
                            >
                              <Search sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#0f766e", py: 1, width: "32%" }}>
                        Description
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#c2410c", py: 1, width: "15%" }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#334155", py: 1, width: "15%" }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {feeTypesLoading ? (
                      Array.from({ length: 5 }).map((_, r) => (
                        <TableRow key={`sk-${r}`}>
                          {Array.from({ length: 4 }).map((__, c) => (
                            <TableCell key={c} sx={{ py: 1.1 }}>
                              <Skeleton height={18} />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : visibleTypes.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 5, border: 0 }}>
                          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#475569" }}>
                            {statusView === "Active" ? "No matching active fee types found" : "No inactive fee types"}
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: "#94a3b8", mt: 0.35 }}>
                            {statusView === "Active"
                              ? "Add a new fee type from the left form or clear the search filter."
                              : "Deactivated custom fee types will appear here."}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleTypes.map((item, idx) => {
                        const accent = PALETTE[idx % PALETTE.length];
                        const isSystem = Boolean(item.isSystem);
                        const isActive = item.status !== "Inactive" && item.isActive !== false;
                        const isEditingRow = editing?._id === item._id;

                        return (
                          <TableRow
                            key={item._id}
                            hover
                            sx={{
                              bgcolor: isEditingRow ? "#eef2ff" : idx % 2 === 1 ? "#fafbfd" : "#fff",
                              "&:hover": { bgcolor: `${tint(accent, 6)} !important` },
                            }}
                          >
                            {/* Fee Type Name */}
                            <TableCell
                              sx={{
                                py: 1,
                                px: 1.5,
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: "#1e293b",
                                boxShadow: `inset 3px 0 0 ${accent}`,
                              }}
                            >
                              <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: accent, flexShrink: 0 }} />
                                <span>{item.name}</span>
                                {isSystem ? (
                                  <Tooltip title="Built-in system fee head (always active)" arrow>
                                    <Chip
                                      size="small"
                                      icon={<LockOutlined sx={{ fontSize: "11px !important" }} />}
                                      label="System"
                                      sx={{
                                        height: 17,
                                        fontSize: 9.5,
                                        fontWeight: 700,
                                        borderRadius: "3px",
                                        bgcolor: "#f1f5f9",
                                        color: "#64748b",
                                        "& .MuiChip-icon": { color: "#64748b", ml: 0.4 },
                                      }}
                                    />
                                  </Tooltip>
                                ) : null}
                                {item.scheduleCount > 0 ? (
                                  <Chip
                                    size="small"
                                    label={`${item.scheduleCount} schedule${item.scheduleCount === 1 ? "" : "s"}`}
                                    sx={{
                                      height: 17,
                                      fontSize: 9.5,
                                      fontWeight: 700,
                                      borderRadius: "3px",
                                      bgcolor: tint(accent, 11),
                                      color: accent,
                                    }}
                                  />
                                ) : null}
                              </Stack>
                            </TableCell>

                            {/* Description */}
                            <TableCell sx={{ py: 1, fontSize: 11.5, color: "#475569" }}>
                              {item.description || ""}
                            </TableCell>

                            {/* Status (Blank for System types like image, live toggle switch for custom types) */}
                            <TableCell sx={{ py: 0.8 }}>
                              {!isSystem ? (
                                <Tooltip title={isActive ? "Active — click to deactivate" : "Inactive — click to activate"} arrow>
                                  <span>
                                    <TypeStatusSwitch
                                      checked={isActive}
                                      disabled={togglingId === item._id}
                                      onChange={() => handleToggleStatus(item)}
                                    />
                                  </span>
                                </Tooltip>
                              ) : null}
                            </TableCell>

                            {/* Action (Blank for System types like image, Edit + compact delete for custom types) */}
                            <TableCell sx={{ py: 0.8, whiteSpace: "nowrap" }}>
                              {!isSystem ? (
                                <Stack direction="row" spacing={0.65} alignItems="center">
                                  <Button
                                    size="small"
                                    onClick={() => handleEdit(item)}
                                    sx={{
                                      minWidth: 0,
                                      height: 24,
                                      px: 1.15,
                                      textTransform: "none",
                                      fontSize: 10.5,
                                      fontWeight: 700,
                                      borderRadius: "4px",
                                      color: "#2563eb",
                                      bgcolor: "#eff6ff",
                                      border: "1px solid #bfdbfe",
                                      "&:hover": { bgcolor: "#dbeafe", borderColor: "#2563eb" },
                                    }}
                                  >
                                    Edit
                                  </Button>
                                  <Tooltip title="Delete fee type" arrow>
                                    <IconButton
                                      size="small"
                                      onClick={() => setDeleteTarget(item)}
                                      sx={{
                                        width: 24,
                                        height: 24,
                                        color: "#dc2626",
                                        bgcolor: "#fef2f2",
                                        border: "1px solid #fecaca",
                                        borderRadius: "4px",
                                        "&:hover": { bgcolor: "#fee2e2" },
                                      }}
                                    >
                                      <DeleteOutline sx={{ fontSize: 14 }} />
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              ) : null}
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

      {/* Column Header Search Popover (Matches Search Icon in Fee Type Column Header!) */}
      <Popover
        open={Boolean(searchAnchor)}
        anchorEl={searchAnchor}
        onClose={() => setSearchAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { p: 1.25, width: 240, borderRadius: RADIUS, boxShadow: "0 12px 28px rgba(15,23,42,.18)" } }}
      >
        <TextField
          fullWidth
          autoFocus
          size="small"
          placeholder="Search Fee Type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={fieldSx("#4f46e5")}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 15, color: "#4f46e5" }} />
              </InputAdornment>
            ),
            endAdornment: search ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearch("")} sx={{ p: 0.2 }}>
                  <Clear sx={{ fontSize: 14 }} />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </Popover>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box sx={{ p: 2, textAlign: "center" }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              mx: "auto",
              mb: 1,
              borderRadius: RADIUS,
              display: "grid",
              placeItems: "center",
              color: "#dc2626",
              bgcolor: "#fee2e2",
            }}
          >
            <WarningAmber sx={{ fontSize: 22 }} />
          </Box>
          <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#1e293b" }}>
            Delete fee type &ldquo;{deleteTarget?.name}&rdquo;?
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.5 }}>
            {deleteTarget?.scheduleCount > 0
              ? `This fee type is currently referenced in ${deleteTarget.scheduleCount} active fee schedule(s). Consider toggling it Inactive instead.`
              : "This action cannot be undone."}
          </Typography>
        </Box>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0", justifyContent: "center" }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            onClick={handleConfirmDelete}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              backgroundImage: "linear-gradient(135deg, #dc2626, #f97316)",
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Server Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={3800}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: 11.5, fontWeight: 600, borderRadius: RADIUS }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
