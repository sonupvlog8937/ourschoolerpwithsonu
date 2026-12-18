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
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Popover,
  Select,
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
  CheckCircle,
  Clear,
  Refresh,
  Search,
  Sell,
  WarningAmber,
} from "@mui/icons-material";
import {
  clearStudentFeeNotice,
  createStudentFee,
  deleteStudentFee,
  fetchRebateRulesMeta,
  toggleRebateRuleStatus,
  updateStudentFee,
} from "../../../state/studentFeeSlice";

const PALETTE = [
  "#16a34a", // Emerald
  "#4f46e5", // Indigo
  "#ea580c", // Orange
  "#7c3aed", // Violet
  "#0d9488", // Teal
  "#db2777", // Pink
  "#0284c7", // Sky
  "#d97706", // Amber
];

const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const RuleStatusSwitch = styled(Switch)(() => ({
  width: 36,
  height: 19,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 2,
    transitionDuration: "220ms",
    "&.Mui-checked": {
      transform: "translateX(17px)",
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
    width: 15,
    height: 15,
    boxShadow: "0 1px 3px rgba(15,23,42,0.25)",
  },
  "& .MuiSwitch-track": {
    borderRadius: 20,
    backgroundColor: "#cbd5e1",
    opacity: 1,
  },
}));

const fieldSx = (accent = "#16a34a") => ({
  "& .MuiInputBase-root": { fontSize: 12, borderRadius: RADIUS, bgcolor: "#fff" },
  "& .MuiInputBase-input": { py: "7px", px: 1.25, fontSize: 12 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const selectSx = (accent = "#16a34a") => ({
  height: 34,
  fontSize: 12,
  borderRadius: RADIUS,
  bgcolor: "#fff",
  color: "#1e293b",
  "& .MuiSelect-select": { py: "6px", px: 1.25, display: "flex", alignItems: "center", justifyContent: "space-between" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "&.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const menuProps = {
  PaperProps: {
    sx: {
      mt: 0.5,
      borderRadius: RADIUS,
      border: "1px solid #e2e8f0",
      boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
      maxHeight: 280,
    },
  },
};

const formatRebateDisplay = (rule) => {
  const num = Number(rule?.value) || 0;
  if (rule?.rebateType === "Fixed Amount") {
    return `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `${num.toFixed(2)}%`;
};

const EMPTY_FORM = {
  name: "",
  criteriaType: "",
  criteriaValue: "",
  feeHead: "",
  rebateType: "",
  value: "",
  status: "Active",
};

export default function RebateRules() {
  const dispatch = useDispatch();
  const {
    rebateRulesList,
    rebateRuleCounts,
    rebateMeta,
    rebateRulesLoading,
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
    dispatch(fetchRebateRulesMeta());
  }, [dispatch]);

  const criteriaTypes = useMemo(
    () => rebateMeta?.criteriaTypes || ["Student Type", "Gender"],
    [rebateMeta]
  );

  const criteriaValueOptions = useMemo(() => {
    if (!form.criteriaType) return [];
    const serverList = rebateMeta?.criteriaOptions?.[form.criteriaType] || [];
    if (serverList.length) return serverList;
    return form.criteriaType === "Gender" ? ["Male", "Female"] : ["General", "Staff's Kid", "RTE"];
  }, [rebateMeta, form.criteriaType]);

  const feeHeads = useMemo(() => rebateMeta?.feeHeads || [], [rebateMeta]);

  const visibleRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rebateRulesList || []).filter((r) => {
      const isInactive = r.status === "Inactive";
      if (statusView === "Active" && isInactive) return false;
      if (statusView === "Inactive" && !isInactive) return false;
      if (!q) return true;
      return [r.name, r.criteriaType, r.criteriaValue, r.feeHead || r.feeType || "All Fee Heads", r.rebateType]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [rebateRulesList, statusView, search]);

  const resetForm = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleCriteriaTypeChange = (nextType) => {
    setForm((prev) => ({
      ...prev,
      criteriaType: nextType,
      criteriaValue: prev.criteriaType === nextType ? prev.criteriaValue : "",
    }));
  };

  const handleEdit = (rule) => {
    setEditing(rule);
    setForm({
      name: rule.name || "",
      criteriaType: rule.criteriaType || "Student Type",
      criteriaValue: rule.criteriaValue || "",
      feeHead: rule.feeHead || rule.feeType || "",
      rebateType: rule.rebateType || "Percentage",
      value: rule.value !== undefined && rule.value !== null ? String(rule.value) : "",
      status: rule.status || "Active",
    });
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const cleanName = String(form.name || "").trim();
    if (!cleanName) {
      setFormError("Rule Name is required.");
      return;
    }
    if (!form.criteriaType) {
      setFormError("Please select a Criteria Type.");
      return;
    }
    if (!form.criteriaValue) {
      setFormError("Please select a Criteria Value.");
      return;
    }
    if (!form.rebateType) {
      setFormError("Please select a Rebate Mode.");
      return;
    }
    const numVal = Number(form.value);
    if (form.value === "" || !Number.isFinite(numVal) || numVal <= 0) {
      setFormError("Rebate Value must be greater than 0.");
      return;
    }
    if (form.rebateType === "Percentage" && numVal > 100) {
      setFormError("Percentage rebate cannot exceed 100%.");
      return;
    }

    const payload = {
      name: cleanName,
      criteriaType: form.criteriaType,
      criteriaValue: form.criteriaValue,
      feeHead: form.feeHead || "",
      feeType: form.feeHead || "",
      applicableTo: form.feeHead ? "Fee Type" : "All",
      rebateType: form.rebateType,
      value: Number(numVal.toFixed(2)),
      status: form.status || "Active",
    };

    const action = editing
      ? await dispatch(updateStudentFee({ resource: "rebate-rules", id: editing._id, data: payload }))
      : await dispatch(createStudentFee({ resource: "rebate-rules", data: payload }));

    if (
      (editing && updateStudentFee.fulfilled.match(action)) ||
      (!editing && createStudentFee.fulfilled.match(action))
    ) {
      resetForm();
      dispatch(fetchRebateRulesMeta());
    }
  };

  const handleToggleStatus = async (rule) => {
    const nextStatus = rule.status === "Inactive" ? "Active" : "Inactive";
    setTogglingId(rule._id);
    try {
      await dispatch(toggleRebateRuleStatus({ id: rule._id, status: nextStatus }));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const action = await dispatch(deleteStudentFee({ resource: "rebate-rules", id: deleteTarget._id }));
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
          "radial-gradient(760px 340px at 0% 0%, #16a34a16 0%, transparent 60%), radial-gradient(700px 340px at 100% 0%, #f9731618 0%, transparent 60%), radial-gradient(740px 360px at 50% 100%, #6366f118 0%, transparent 60%), #f8fafc",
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
          boxShadow: "0 6px 20px rgba(22, 163, 74, 0.05)",
        }}
      >
        <Box
          sx={{
            height: 3.5,
            backgroundImage: "linear-gradient(90deg, #16a34a, #0d9488, #4f46e5, #f59e0b, #ea580c, #db2777)",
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
                  backgroundImage: "linear-gradient(135deg, #16a34a, #4f46e5)",
                  boxShadow: "0 5px 12px rgba(22, 163, 74, 0.25)",
                  flexShrink: 0,
                }}
              >
                <Sell sx={{ fontSize: 17 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: 0.3,
                      background: "linear-gradient(90deg, #16a34a, #ea580c)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    FEE REBATE RULES
                  </Typography>
                  <Chip
                    size="small"
                    label={`Active: ${rebateRuleCounts.active || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#dcfce7", color: "#15803d" }}
                  />
                  <Chip
                    size="small"
                    label={`Inactive: ${rebateRuleCounts.inactive || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fef3c7", color: "#b45309" }}
                  />
                  <Chip
                    size="small"
                    label={`Percentage: ${rebateRuleCounts.percentage || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#eef2ff", color: "#4f46e5" }}
                  />
                  <Chip
                    size="small"
                    label={`Fixed ₹: ${rebateRuleCounts.fixed || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fdf2f8", color: "#db2777" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.15 }}>
                  Configure automatic fee concessions by Student Type or Gender across specific or all fee heads.
                </Typography>
              </Box>
            </Stack>

            <Tooltip title="Refresh from server" arrow>
              <span>
                <IconButton
                  size="small"
                  onClick={() => dispatch(fetchRebateRulesMeta())}
                  disabled={rebateRulesLoading}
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

      {/* Split Two-Panel Layout (Matches all 6 reference images!) */}
      <Grid container spacing={1.5} sx={{ maxWidth: 1460, mx: "auto" }} alignItems="flex-start">
        {/* LEFT PANEL: ADD / EDIT FEE REBATE RULE */}
        <Grid item xs={12} md={4} lg={3.4}>
          <Card
            elevation={0}
            sx={{
              borderRadius: RADIUS,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 24px rgba(22, 163, 74, 0.06)",
            }}
          >
            <Box
              sx={{
                height: 3,
                backgroundImage: editing
                  ? "linear-gradient(90deg, #4f46e5, #06b6d4)"
                  : "linear-gradient(90deg, #ea580c, #16a34a)",
              }}
            />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: 0.4,
                    color: editing ? "#4f46e5" : "#ea580c",
                    textTransform: "uppercase",
                  }}
                >
                  {editing ? "EDIT FEE REBATE RULE" : "ADD FEE REBATE RULE"}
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
                <Alert severity="error" sx={{ mb: 1.4, py: 0.2, fontSize: 11, borderRadius: RADIUS }}>
                  {formError}
                </Alert>
              ) : null}

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={1.35}>
                  {/* * Rule Name */}
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.4 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Rule Name
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Rule Name (e.g. RTE Student)"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      sx={fieldSx("#4f46e5")}
                    />
                  </Box>

                  {/* * Criteria Type */}
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.4 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Criteria Type
                    </Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        displayEmpty
                        value={form.criteriaType}
                        onChange={(e) => handleCriteriaTypeChange(e.target.value)}
                        MenuProps={menuProps}
                        sx={selectSx("#0d9488")}
                        renderValue={(val) =>
                          val ? (
                            <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%" pr={1}>
                              <span>{val}</span>
                              <CheckCircle sx={{ fontSize: 15, color: "#16a34a" }} />
                            </Stack>
                          ) : (
                            <Box component="span" sx={{ color: "#94a3b8" }}>Select Criteria Type</Box>
                          )
                        }
                      >
                        {criteriaTypes.map((ct) => (
                          <MenuItem key={ct} value={ct} sx={{ fontSize: 12 }}>
                            {ct}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* * Criteria Value (Dynamic dependent dropdown) */}
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.4 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Criteria Value
                    </Typography>
                    <FormControl fullWidth size="small" disabled={!form.criteriaType}>
                      <Select
                        displayEmpty
                        value={form.criteriaValue}
                        onChange={(e) => setForm((p) => ({ ...p, criteriaValue: e.target.value }))}
                        MenuProps={menuProps}
                        sx={selectSx("#7c3aed")}
                        renderValue={(val) =>
                          val ? (
                            <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%" pr={1}>
                              <span>{val}</span>
                              <CheckCircle sx={{ fontSize: 15, color: "#16a34a" }} />
                            </Stack>
                          ) : (
                            <Box component="span" sx={{ color: "#94a3b8" }}>
                              {form.criteriaType ? "Select Criteria Value" : "Select Criteria Type first"}
                            </Box>
                          )
                        }
                      >
                        {criteriaValueOptions.map((cv) => (
                          <MenuItem key={cv} value={cv} sx={{ fontSize: 12 }}>
                            {cv}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Fee Head (Dynamic from FeeType collection) */}
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.4 }}>
                      Fee Head
                    </Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        displayEmpty
                        value={form.feeHead}
                        onChange={(e) => setForm((p) => ({ ...p, feeHead: e.target.value }))}
                        MenuProps={menuProps}
                        sx={selectSx("#0284c7")}
                        renderValue={(val) =>
                          val ? val : <Box component="span" sx={{ color: "#64748b" }}>All Fee Heads</Box>
                        }
                      >
                        <MenuItem value="" sx={{ fontSize: 12, fontWeight: 600, color: "#4f46e5" }}>
                          All Fee Heads
                        </MenuItem>
                        {feeHeads.map((fh) => (
                          <MenuItem key={fh.id || fh.value} value={fh.value} sx={{ fontSize: 12 }}>
                            {fh.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* * Rebate Mode */}
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.4 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Rebate Mode
                    </Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        displayEmpty
                        value={form.rebateType}
                        onChange={(e) => setForm((p) => ({ ...p, rebateType: e.target.value }))}
                        MenuProps={menuProps}
                        sx={selectSx("#db2777")}
                        renderValue={(val) =>
                          val === "Percentage" ? (
                            "Percentage %"
                          ) : val === "Fixed Amount" ? (
                            "Fixed Amount ₹"
                          ) : (
                            <Box component="span" sx={{ color: "#94a3b8" }}>Select Rebate Mode</Box>
                          )
                        }
                      >
                        <MenuItem value="Percentage" sx={{ fontSize: 12 }}>Percentage %</MenuItem>
                        <MenuItem value="Fixed Amount" sx={{ fontSize: 12 }}>Fixed Amount ₹</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  {/* * Rebate Value */}
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.4 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Rebate Value
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      placeholder="e.g. 100 for 100% or 500 for ₹500"
                      inputProps={{ min: 0, max: form.rebateType === "Percentage" ? 100 : undefined, step: "any" }}
                      value={form.value}
                      onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                      sx={fieldSx("#ea580c")}
                      InputProps={{
                        startAdornment:
                          form.rebateType === "Fixed Amount" ? (
                            <InputAdornment position="start">
                              <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#ea580c" }}>₹</Typography>
                            </InputAdornment>
                          ) : null,
                        endAdornment:
                          form.rebateType === "Percentage" ? (
                            <InputAdornment position="end">
                              <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#4f46e5" }}>%</Typography>
                            </InputAdornment>
                          ) : null,
                      }}
                    />
                  </Box>

                  {/* Status */}
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.4 }}>
                      Status
                    </Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        value={form.status}
                        onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                        MenuProps={menuProps}
                        sx={selectSx("#16a34a")}
                      >
                        <MenuItem value="Active" sx={{ fontSize: 12, fontWeight: 600, color: "#15803d" }}>Active</MenuItem>
                        <MenuItem value="Inactive" sx={{ fontSize: 12, fontWeight: 600, color: "#b45309" }}>Inactive</MenuItem>
                      </Select>
                    </FormControl>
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

        {/* RIGHT PANEL: FEE REBATE RULES TABLE */}
        <Grid item xs={12} md={8} lg={8.6}>
          <Card
            elevation={0}
            sx={{
              borderRadius: RADIUS,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 24px rgba(79, 70, 229, 0.05)",
            }}
          >
            <Box
              sx={{
                height: 3,
                backgroundImage: "linear-gradient(90deg, #16a34a, #4f46e5, #ea580c)",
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
                    {statusView === "Active" ? "FEE REBATE RULES" : "INACTIVE REBATE RULES"}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${visibleRules.length}`}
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
                      sx={{ height: 20, fontSize: 10, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }}
                    />
                  ) : null}
                </Stack>

                {/* Top-right Inactive / Active Toggle Button */}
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
                    ? `Inactive${rebateRuleCounts.inactive ? ` (${rebateRuleCounts.inactive})` : ""}`
                    : `Active${rebateRuleCounts.active ? ` (${rebateRuleCounts.active})` : ""}`}
                </Button>
              </Stack>

              {/* 8-Column Table (Exact columns from screenshots) */}
              <TableContainer
                sx={{
                  border: "1px solid #dbe2ec",
                  borderRadius: RADIUS,
                  overflowX: "auto",
                  bgcolor: "#fff",
                  "&::-webkit-scrollbar": { height: 6 },
                  "&::-webkit-scrollbar-thumb": { bgcolor: "#cbd5e1", borderRadius: 3 },
                }}
              >
                <Table size="small" sx={{ minWidth: 760 }}>
                  <TableHead>
                    <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #ecfdf5, #eef2ff 55%, #fff7ed)" }}>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#14532d", py: 1, whiteSpace: "nowrap" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.75}>
                          <span>Name</span>
                          <Tooltip title="Search Rebate Rule" arrow>
                            <IconButton
                              size="small"
                              onClick={(e) => setSearchAnchor(e.currentTarget)}
                              sx={{
                                p: 0.25,
                                color: search ? "#4f46e5" : "#94a3b8",
                                bgcolor: search ? "#eef2ff" : "transparent",
                                "&:hover": { color: "#4f46e5", bgcolor: "#eef2ff" },
                              }}
                            >
                              <Search sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#0f766e", py: 1, whiteSpace: "nowrap" }}>
                        Criteria Type
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#6d28d9", py: 1, whiteSpace: "nowrap" }}>
                        Criteria Value
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#0369a1", py: 1, whiteSpace: "nowrap" }}>
                        Fee Head
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#be185d", py: 1, whiteSpace: "nowrap" }}>
                        Mode
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#c2410c", py: 1, whiteSpace: "nowrap" }}>
                        Rebate
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#15803d", py: 1, whiteSpace: "nowrap" }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#334155", py: 1, whiteSpace: "nowrap" }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rebateRulesLoading ? (
                      Array.from({ length: 4 }).map((_, r) => (
                        <TableRow key={`sk-${r}`}>
                          {Array.from({ length: 8 }).map((__, c) => (
                            <TableCell key={c} sx={{ py: 1 }}>
                              <Skeleton height={18} />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : visibleRules.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 5, border: 0 }}>
                          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#475569" }}>
                            {statusView === "Active" ? "No active fee rebate rules found" : "No inactive fee rebate rules"}
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: "#94a3b8", mt: 0.35 }}>
                            {statusView === "Active"
                              ? "Create a new rebate rule from the left panel (e.g. RTE Student, Staff Kid, Girl Child)."
                              : "Deactivated rebate rules will appear here."}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleRules.map((rule, idx) => {
                        const accent = PALETTE[idx % PALETTE.length];
                        const isActive = rule.status !== "Inactive";
                        const isEditingRow = editing?._id === rule._id;
                        return (
                          <TableRow
                            key={rule._id}
                            hover
                            sx={{
                              bgcolor: isEditingRow ? "#eef2ff" : idx % 2 === 1 ? "#fafbfd" : "#fff",
                              "&:hover": { bgcolor: `${tint(accent, 6)} !important` },
                            }}
                          >
                            {/* Name */}
                            <TableCell
                              sx={{
                                py: 0.95,
                                px: 1.5,
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: "#1e293b",
                                whiteSpace: "nowrap",
                                boxShadow: `inset 3px 0 0 ${accent}`,
                              }}
                            >
                              <Stack direction="row" alignItems="center" spacing={0.7}>
                                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: accent, flexShrink: 0 }} />
                                <span>{rule.name}</span>
                                {rule.eligibleStudents > 0 ? (
                                  <Tooltip title={`${rule.eligibleStudents} active student(s) match this criteria`} arrow>
                                    <Chip
                                      size="small"
                                      label={`${rule.eligibleStudents} std`}
                                      sx={{
                                        height: 16,
                                        fontSize: 9,
                                        fontWeight: 700,
                                        borderRadius: "3px",
                                        bgcolor: tint(accent, 11),
                                        color: accent,
                                      }}
                                    />
                                  </Tooltip>
                                ) : null}
                              </Stack>
                            </TableCell>

                            {/* Criteria Type */}
                            <TableCell sx={{ py: 0.95, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                              {rule.criteriaType || "Student Type"}
                            </TableCell>

                            {/* Criteria Value */}
                            <TableCell sx={{ py: 0.95, whiteSpace: "nowrap" }}>
                              <Chip
                                size="small"
                                label={rule.criteriaValue || "-"}
                                sx={{
                                  height: 20,
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  borderRadius: "4px",
                                  bgcolor: rule.criteriaType === "Gender" ? "#fdf2f8" : "#f5f3ff",
                                  color: rule.criteriaType === "Gender" ? "#db2777" : "#7c3aed",
                                  border: `1px solid ${rule.criteriaType === "Gender" ? "#fbcfe8" : "#ddd6fe"}`,
                                }}
                              />
                            </TableCell>

                            {/* Fee Head */}
                            <TableCell sx={{ py: 0.95, fontSize: 11.5, fontWeight: 600, color: "#0369a1", whiteSpace: "nowrap" }}>
                              {rule.feeHead || rule.feeType || "All Fee Heads"}
                            </TableCell>

                            {/* Mode */}
                            <TableCell sx={{ py: 0.95, fontSize: 11.5, color: "#475569", whiteSpace: "nowrap" }}>
                              {rule.rebateType || "Percentage"}
                            </TableCell>

                            {/* Rebate */}
                            <TableCell
                              sx={{
                                py: 0.95,
                                fontSize: 11.5,
                                fontWeight: 800,
                                color: rule.rebateType === "Percentage" ? "#4f46e5" : "#ea580c",
                                whiteSpace: "nowrap",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              {formatRebateDisplay(rule)}
                            </TableCell>

                            {/* Status Badge */}
                            <TableCell sx={{ py: 0.95, whiteSpace: "nowrap" }}>
                              <Box
                                component="span"
                                sx={{
                                  display: "inline-block",
                                  px: 0.9,
                                  py: 0.2,
                                  borderRadius: "4px",
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  color: isActive ? "#15803d" : "#b45309",
                                  bgcolor: isActive ? "#f0fdf4" : "#fffbeb",
                                  border: `1px solid ${isActive ? "#bbf7d0" : "#fde68a"}`,
                                }}
                              >
                                {isActive ? "Active" : "Inactive"}
                              </Box>
                            </TableCell>

                            {/* Action: Edit + × Remove + Live Toggle Switch */}
                            <TableCell sx={{ py: 0.75, whiteSpace: "nowrap" }}>
                              <Stack direction="row" spacing={0.65} alignItems="center">
                                <Button
                                  size="small"
                                  onClick={() => handleEdit(rule)}
                                  sx={{
                                    minWidth: 0,
                                    height: 24,
                                    px: 1.05,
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

                                <Button
                                  size="small"
                                  onClick={() => setDeleteTarget(rule)}
                                  sx={{
                                    minWidth: 0,
                                    height: 24,
                                    px: 0.95,
                                    textTransform: "none",
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    borderRadius: "4px",
                                    color: "#dc2626",
                                    bgcolor: "#fef2f2",
                                    border: "1px solid #fecaca",
                                    "&:hover": { bgcolor: "#fee2e2", borderColor: "#dc2626" },
                                  }}
                                >
                                  × Remove
                                </Button>

                                <Tooltip title={isActive ? "Active — click to deactivate" : "Inactive — click to activate"} arrow>
                                  <span>
                                    <RuleStatusSwitch
                                      checked={isActive}
                                      disabled={togglingId === rule._id}
                                      onChange={() => handleToggleStatus(rule)}
                                    />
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
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Column Header Search Popover */}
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
          placeholder="Search rule, criteria, fee head..."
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
            Remove rebate rule &ldquo;{deleteTarget?.name}&rdquo;?
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.5 }}>
            This action cannot be undone. You can also toggle the status switch off to deactivate it instead.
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
            Remove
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
