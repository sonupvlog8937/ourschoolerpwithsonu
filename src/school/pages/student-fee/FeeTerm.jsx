import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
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
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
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
  AutoAwesome,
  CalendarMonth,
  Clear,
  Close,
  DirectionsBus,
  EditOutlined,
  EventNote,
  Gavel,
  Refresh,
  Search,
  WarningAmber,
} from "@mui/icons-material";
import {
  assignTermLateFee,
  clearStudentFeeNotice,
  createStudentFee,
  deleteStudentFee,
  fetchFeeTermsBySession,
  fetchStudentFeeOptions,
  generateSessionFeeTerms,
  purgeTermTransportFee,
  removeTermLateFee,
  toggleFeeTermStatus,
  updateStudentFee,
} from "../../../state/studentFeeSlice";

const PALETTE = [
  "#4f46e5", // Indigo
  "#0d9488", // Teal
  "#ea580c", // Orange
  "#db2777", // Pink
  "#7c3aed", // Violet
  "#0284c7", // Sky
  "#16a34a", // Emerald
  "#d97706", // Amber
];

const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

// Compact pill switch matching reference image (vibrant orange-coral when Active)
const TermStatusSwitch = styled(Switch)(() => ({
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

const formatDmy = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = d.getUTCFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const toIsoInput = (value) => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
};

const formatLateFeeBadge = (lateFee) => {
  if (!lateFee?.enabled || !lateFee?.amount) return "";
  if (lateFee.type === "Percentage") return `${lateFee.amount}%`;
  if (lateFee.type === "PerDay") return `₹${lateFee.amount}/day`;
  return `₹${lateFee.amount} Fixed`;
};

const fieldSx = (accent = "#4f46e5") => ({
  "& .MuiInputBase-root": { fontSize: 12, borderRadius: RADIUS, bgcolor: "#fff" },
  "& .MuiInputBase-input": { py: "7px", px: 1.25, fontSize: 12 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const actionBtnSx = (color) => ({
  minWidth: 0,
  height: 24,
  px: 0.9,
  py: 0,
  textTransform: "none",
  fontSize: 10.5,
  fontWeight: 700,
  borderRadius: "4px",
  color,
  bgcolor: tint(color, 8),
  border: `1px solid ${tint(color, 26)}`,
  whiteSpace: "nowrap",
  lineHeight: 1,
  transition: "all .15s ease",
  "&:hover": { bgcolor: tint(color, 16), borderColor: color },
  "&.Mui-disabled": { opacity: 0.45 },
});

const EMPTY_FORM = {
  name: "",
  startDate: "",
  endDate: "",
  dueDate: "",
};

export default function FeeTerm() {
  const dispatch = useDispatch();
  const {
    options,
    optionsLoading,
    feeTerms,
    feeTermCounts,
    feeTermsLoading,
    feeTermActionLoading,
    saving,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const [session, setSession] = useState("");
  const [statusView, setStatusView] = useState("Active"); // "Active" | "Inactive"
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  // Action modals
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [lateFeeTarget, setLateFeeTarget] = useState(null);
  const [lateFeeForm, setLateFeeForm] = useState({
    type: "Fixed",
    amount: "",
    graceDays: 0,
    maxCap: "",
    classIds: [],
    applyToUnpaid: true,
    remarks: "",
  });
  const [lateFeeError, setLateFeeError] = useState("");
  const [removeLateFeeTarget, setRemoveLateFeeTarget] = useState(null);
  const [purgeTransportTarget, setPurgeTransportTarget] = useState(null);
  const [purgeClassIds, setPurgeClassIds] = useState([]);

  // Load dynamic DB options (sessions, classes)
  useEffect(() => {
    dispatch(fetchStudentFeeOptions());
  }, [dispatch]);

  // Auto-select DB's active/default session
  useEffect(() => {
    if (!session && options) {
      const preferred = options.defaultSession || options.sessions?.[0]?.value || "";
      if (preferred) setSession(preferred);
    }
  }, [options, session]);

  // Load Fee Terms from DB whenever session changes
  useEffect(() => {
    if (session) {
      dispatch(fetchFeeTermsBySession({ session }));
    }
  }, [dispatch, session]);

  const sessions = useMemo(() => options?.sessions || [], [options]);
  const classes = useMemo(() => options?.classes || [], [options]);
  const selectedSessionObj = useMemo(
    () => sessions.find((s) => s.value === session) || null,
    [sessions, session]
  );

  // Filter visible terms by Active / Inactive view + search query
  const visibleTerms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (feeTerms || []).filter((t) => {
      const isInactive = t.status === "Inactive";
      if (statusView === "Active" && isInactive) return false;
      if (statusView === "Inactive" && !isInactive) return false;
      if (!q) return true;
      return [t.name, formatDmy(t.startDate), formatDmy(t.endDate), formatDmy(t.dueDate)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [feeTerms, statusView, search]);

  const resetForm = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleEditClick = (term) => {
    setEditing(term);
    setForm({
      name: term.name || "",
      startDate: toIsoInput(term.startDate),
      endDate: toIsoInput(term.endDate),
      dueDate: toIsoInput(term.dueDate),
    });
    setFormError("");
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setFormError("");
    const cleanName = String(form.name || "").trim().toUpperCase();
    if (!session) {
      setFormError("Please select an academic session first.");
      return;
    }
    if (!cleanName || !form.startDate || !form.endDate || !form.dueDate) {
      setFormError("Term Name, Start Date, End Date, and Due Date are required.");
      return;
    }
    if (form.endDate < form.startDate) {
      setFormError("End Date cannot be earlier than Start Date.");
      return;
    }

    const payload = {
      name: cleanName,
      session,
      startDate: form.startDate,
      endDate: form.endDate,
      dueDate: form.dueDate,
      status: editing ? editing.status || "Active" : "Active",
    };

    const action = editing
      ? await dispatch(updateStudentFee({ resource: "term", id: editing._id, data: payload }))
      : await dispatch(createStudentFee({ resource: "term", data: payload }));

    if (
      (editing && updateStudentFee.fulfilled.match(action)) ||
      (!editing && createStudentFee.fulfilled.match(action))
    ) {
      resetForm();
      dispatch(fetchFeeTermsBySession({ session }));
    }
  };

  const handleToggleStatus = async (term) => {
    const nextStatus = term.status === "Inactive" ? "Active" : "Inactive";
    setTogglingId(term._id);
    try {
      await dispatch(toggleFeeTermStatus({ id: term._id, status: nextStatus }));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const action = await dispatch(deleteStudentFee({ resource: "term", id: deleteTarget._id }));
    if (deleteStudentFee.fulfilled.match(action)) {
      if (editing?._id === deleteTarget._id) resetForm();
      setDeleteTarget(null);
    }
  };

  const openAssignLateFee = (term) => {
    setLateFeeTarget(term);
    setLateFeeError("");
    setLateFeeForm({
      type: term.lateFee?.type || "Fixed",
      amount: term.lateFee?.enabled ? String(term.lateFee.amount || "") : "",
      graceDays: term.lateFee?.graceDays ?? 0,
      maxCap: term.lateFee?.maxCap ? String(term.lateFee.maxCap) : "",
      classIds: (term.lateFee?.classIds || []).map(String),
      applyToUnpaid: true,
      remarks: term.lateFee?.remarks || "",
    });
  };

  const handleConfirmAssignLateFee = async () => {
    setLateFeeError("");
    const numAmt = Number(lateFeeForm.amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0) {
      setLateFeeError("Please enter a valid late fee amount greater than 0.");
      return;
    }
    const action = await dispatch(
      assignTermLateFee({
        id: lateFeeTarget._id,
        payload: {
          type: lateFeeForm.type,
          amount: numAmt,
          graceDays: Number(lateFeeForm.graceDays) || 0,
          maxCap: lateFeeForm.maxCap === "" ? 0 : Number(lateFeeForm.maxCap) || 0,
          classIds: lateFeeForm.classIds,
          applyToUnpaid: lateFeeForm.applyToUnpaid,
          remarks: lateFeeForm.remarks,
        },
      })
    );
    if (assignTermLateFee.fulfilled.match(action)) {
      setLateFeeTarget(null);
    }
  };

  const handleConfirmRemoveLateFee = async () => {
    if (!removeLateFeeTarget) return;
    const action = await dispatch(removeTermLateFee(removeLateFeeTarget._id));
    if (removeTermLateFee.fulfilled.match(action)) {
      setRemoveLateFeeTarget(null);
    }
  };

  const openPurgeTransport = (term) => {
    setPurgeTransportTarget(term);
    setPurgeClassIds([]);
  };

  const handleConfirmPurgeTransport = async () => {
    if (!purgeTransportTarget) return;
    const action = await dispatch(
      purgeTermTransportFee({ id: purgeTransportTarget._id, classIds: purgeClassIds })
    );
    if (purgeTermTransportFee.fulfilled.match(action)) {
      setPurgeTransportTarget(null);
    }
  };

  const handleGenerateSessionMonths = () => {
    if (!session) return;
    dispatch(generateSessionFeeTerms({ session, dueDay: 10 }));
  };

  const handleRefresh = () => {
    dispatch(fetchStudentFeeOptions());
    if (session) dispatch(fetchFeeTermsBySession({ session }));
  };

  const toggleStatusView = () => {
    setStatusView((prev) => (prev === "Active" ? "Inactive" : "Active"));
  };

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2 },
        minHeight: "calc(100vh - 64px)",
        fontSize: 12,
        background:
          "radial-gradient(760px 340px at 0% 0%, #6366f118 0%, transparent 60%), radial-gradient(700px 340px at 100% 0%, #f9731618 0%, transparent 60%), radial-gradient(740px 360px at 50% 100%, #14b8a618 0%, transparent 60%), #f8fafc",
      }}
    >
      {/* Top Compact Colorful Session & Summary Bar */}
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
          boxShadow: "0 6px 20px rgba(79, 70, 229, 0.05)",
        }}
      >
        <Box
          sx={{
            height: 3.5,
            backgroundImage: "linear-gradient(90deg, #4f46e5, #0d9488, #f59e0b, #ea580c, #ec4899, #06b6d4)",
          }}
        />
        <Box sx={{ px: 2, py: 1.25 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
            spacing={1.25}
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
                  backgroundImage: "linear-gradient(135deg, #ea580c, #db2777)",
                  boxShadow: "0 5px 12px rgba(234, 88, 12, 0.25)",
                  flexShrink: 0,
                }}
              >
                <EventNote sx={{ fontSize: 17 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: 0.3,
                      background: "linear-gradient(90deg, #ea580c, #4f46e5)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    FEE TERM MANAGEMENT
                  </Typography>
                  <Chip
                    size="small"
                    label={`Active: ${feeTermCounts.active || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#dcfce7", color: "#15803d" }}
                  />
                  <Chip
                    size="small"
                    label={`Inactive: ${feeTermCounts.inactive || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fef3c7", color: "#b45309" }}
                  />
                  <Chip
                    size="small"
                    label={`Late Fee: ${feeTermCounts.lateFeeAssigned || 0}`}
                    sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#f3e8ff", color: "#7c3aed" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.15 }}>
                  Manage session fee terms, due dates, late fee rules &amp; transport fee purges.
                </Typography>
              </Box>
            </Stack>

            {/* Right controls: DB Session Picker + Auto-Generate + Refresh */}
            <Stack direction="row" spacing={0.85} alignItems="center" flexWrap="wrap" useFlexGap>
              <FormControl size="small" sx={{ minWidth: 175 }}>
                <Select
                  displayEmpty
                  value={session}
                  onChange={(e) => {
                    setSession(e.target.value);
                    resetForm();
                  }}
                  disabled={optionsLoading && !sessions.length}
                  sx={{
                    height: 31,
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderRadius: RADIUS,
                    bgcolor: "#fff",
                    "& .MuiSelect-select": { py: "4px", px: 1.1 },
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#c7d2fe" },
                  }}
                  renderValue={(val) =>
                    val ? (
                      <Stack direction="row" alignItems="center" spacing={0.6}>
                        <CalendarMonth sx={{ fontSize: 14, color: "#4f46e5" }} />
                        <span>{val}</span>
                        {selectedSessionObj?.isCurrentSession ? (
                          <Box
                            component="span"
                            sx={{
                              px: 0.55,
                              py: 0.1,
                              borderRadius: "3px",
                              fontSize: 9,
                              fontWeight: 800,
                              bgcolor: "#dcfce7",
                              color: "#15803d",
                            }}
                          >
                            DB
                          </Box>
                        ) : null}
                      </Stack>
                    ) : (
                      <Box component="span" sx={{ color: "#94a3b8" }}>Session</Box>
                    )
                  }
                >
                  {sessions.map((s) => (
                    <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>
                      <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center" spacing={1}>
                        <span>{s.label}</span>
                        {s.isCurrentSession ? (
                          <Chip size="small" label="Current" sx={{ height: 17, fontSize: 9.5, fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                        ) : null}
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                size="small"
                disabled={!session || feeTermActionLoading}
                onClick={handleGenerateSessionMonths}
                startIcon={
                  feeTermActionLoading ? (
                    <CircularProgress size={12} color="inherit" />
                  ) : (
                    <AutoAwesome sx={{ fontSize: 14 }} />
                  )
                }
                sx={{
                  height: 31,
                  px: 1.25,
                  textTransform: "none",
                  fontSize: 11,
                  fontWeight: 700,
                  borderRadius: RADIUS,
                  color: "#0f766e",
                  bgcolor: "#f0fdfa",
                  border: "1px solid #99f6e4",
                  whiteSpace: "nowrap",
                  "&:hover": { bgcolor: "#ccfbf1", borderColor: "#0d9488" },
                }}
              >
                Auto-Generate Months
              </Button>

              <Tooltip title="Refresh from server" arrow>
                <span>
                  <IconButton
                    size="small"
                    onClick={handleRefresh}
                    disabled={feeTermsLoading || optionsLoading}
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
          </Stack>
        </Box>
      </Card>

      {/* Main Split Two-Panel Layout (Matches Reference Image!) */}
      <Grid container spacing={1.5} sx={{ maxWidth: 1460, mx: "auto" }} alignItems="flex-start">
        {/* LEFT PANEL: FEE TERM FORM */}
        <Grid item xs={12} lg={3}>
          <Card
            elevation={0}
            sx={{
              borderRadius: RADIUS,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 24px rgba(79, 70, 229, 0.06)",
            }}
          >
            <Box
              sx={{
                height: 3,
                backgroundImage: editing
                  ? "linear-gradient(90deg, #4f46e5, #06b6d4)"
                  : "linear-gradient(90deg, #ea580c, #db2777)",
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
                  {editing ? "EDIT FEE TERM" : "FEE TERM"}
                </Typography>
                {editing ? (
                  <Chip
                    size="small"
                    label="Cancel Edit"
                    onClick={resetForm}
                    onDelete={resetForm}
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

              {formError ? (
                <Alert severity="error" sx={{ mb: 1.5, py: 0.2, fontSize: 11, borderRadius: RADIUS }}>
                  {formError}
                </Alert>
              ) : null}

              <Box component="form" onSubmit={handleSubmitForm} noValidate>
                <Stack spacing={1.5}>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Term Name
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Term Name (e.g. APRIL)"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      sx={fieldSx("#4f46e5")}
                    />
                  </Box>

                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Start Date
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                      sx={fieldSx("#0d9488")}
                    />
                  </Box>

                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      End Date
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={form.endDate}
                      onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                      sx={fieldSx("#7c3aed")}
                    />
                  </Box>

                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                      Due Date
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                      sx={fieldSx("#ea580c")}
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

        {/* RIGHT PANEL: FEE TERM LIST */}
        <Grid item xs={12} lg={9}>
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
                backgroundImage: "linear-gradient(90deg, #0d9488, #4f46e5, #ea580c)",
              }}
            />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              {/* List Header Row */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "stretch", sm: "center" }}
                justifyContent="space-between"
                spacing={1.25}
                sx={{ mb: 1.5 }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: 0.4,
                      color: statusView === "Active" ? "#ea580c" : "#64748b",
                      textTransform: "uppercase",
                    }}
                  >
                    {statusView === "Active" ? "FEE TERM LIST" : "INACTIVE FEE TERMS"}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${visibleTerms.length}`}
                    sx={{
                      height: 19,
                      fontSize: 10,
                      fontWeight: 800,
                      borderRadius: "4px",
                      bgcolor: statusView === "Active" ? "#fff7ed" : "#f1f5f9",
                      color: statusView === "Active" ? "#ea580c" : "#475569",
                    }}
                  />
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                  <TextField
                    size="small"
                    placeholder="Search term..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{
                      width: { xs: "100%", sm: 185 },
                      "& .MuiInputBase-root": { height: 30, fontSize: 11.5, borderRadius: RADIUS, bgcolor: "#f8fafc" },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search sx={{ fontSize: 14, color: "#64748b" }} />
                        </InputAdornment>
                      ),
                      endAdornment: search ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setSearch("")} sx={{ p: 0.2 }}>
                            <Clear sx={{ fontSize: 13 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                  />

                  {/* Top-right Inactive / Active View Toggle Button (Exact feature from image!) */}
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    onClick={toggleStatusView}
                    sx={{
                      height: 30,
                      px: 1.6,
                      textTransform: "none",
                      fontSize: 11.5,
                      fontWeight: 700,
                      borderRadius: RADIUS,
                      color: "#fff",
                      whiteSpace: "nowrap",
                      backgroundImage:
                        statusView === "Active"
                          ? "linear-gradient(135deg, #f97316, #ea580c)"
                          : "linear-gradient(135deg, #16a34a, #0d9488)",
                      "&:hover": { filter: "brightness(1.05)" },
                    }}
                  >
                    {statusView === "Active"
                      ? `Inactive${feeTermCounts.inactive ? ` (${feeTermCounts.inactive})` : ""}`
                      : `Active${feeTermCounts.active ? ` (${feeTermCounts.active})` : ""}`}
                  </Button>
                </Stack>
              </Stack>

              {/* Fee Term Table */}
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
                <Table size="small" sx={{ minWidth: 820 }}>
                  <TableHead>
                    <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #eef2ff, #f0fdfa 55%, #fff7ed)" }}>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 1, whiteSpace: "nowrap" }}>
                        Term Name
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#0f766e", py: 1, whiteSpace: "nowrap" }}>
                        Start Date
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#6d28d9", py: 1, whiteSpace: "nowrap" }}>
                        End Date
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#c2410c", py: 1, whiteSpace: "nowrap" }}>
                        Due Date
                      </TableCell>
                      <TableCell align="center" sx={{ fontSize: 11, fontWeight: 800, color: "#334155", py: 1, whiteSpace: "nowrap" }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#334155", py: 1, whiteSpace: "nowrap" }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {feeTermsLoading ? (
                      Array.from({ length: 6 }).map((_, r) => (
                        <TableRow key={`sk-${r}`}>
                          {Array.from({ length: 6 }).map((__, c) => (
                            <TableCell key={c} sx={{ py: 1 }}>
                              <Skeleton height={18} />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : visibleTerms.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 5, border: 0 }}>
                          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#475569" }}>
                            {statusView === "Active"
                              ? `No active fee terms found for session ${session || ""}`
                              : `No inactive fee terms found for session ${session || ""}`}
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: "#94a3b8", mt: 0.35, mb: 1.5 }}>
                            {statusView === "Active"
                              ? "Add a term from the left form or click Auto-Generate Months to create the full session calendar."
                              : "Toggle any active term off to move it here."}
                          </Typography>
                          {statusView === "Active" && session ? (
                            <Button
                              size="small"
                              variant="contained"
                              disableElevation
                              startIcon={<AutoAwesome sx={{ fontSize: 14 }} />}
                              onClick={handleGenerateSessionMonths}
                              disabled={feeTermActionLoading}
                              sx={{
                                height: 30,
                                textTransform: "none",
                                fontSize: 11.5,
                                fontWeight: 700,
                                borderRadius: RADIUS,
                                backgroundImage: "linear-gradient(135deg, #0d9488, #4f46e5)",
                              }}
                            >
                              Auto-Generate Session Months
                            </Button>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleTerms.map((term, idx) => {
                        const accent = PALETTE[idx % PALETTE.length];
                        const isEditingRow = editing?._id === term._id;
                        const lateBadge = formatLateFeeBadge(term.lateFee);
                        const isActive = term.status !== "Inactive";
                        return (
                          <TableRow
                            key={term._id}
                            hover
                            sx={{
                              bgcolor: isEditingRow ? "#eef2ff" : idx % 2 === 1 ? "#fafbfd" : "#fff",
                              "&:hover": { bgcolor: `${tint(accent, 6)} !important` },
                            }}
                          >
                            {/* Term Name + Dynamic Late Fee / Transport Purge Badges */}
                            <TableCell
                              sx={{
                                py: 0.9,
                                px: 1.5,
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: "#1e293b",
                                whiteSpace: "nowrap",
                                boxShadow: `inset 3px 0 0 ${accent}`,
                              }}
                            >
                              <Stack direction="row" alignItems="center" spacing={0.75}>
                                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: accent, flexShrink: 0 }} />
                                <span>{term.name}</span>
                                {lateBadge ? (
                                  <Tooltip title={`Late Fee Active: ${lateBadge}`} arrow>
                                    <Chip
                                      size="small"
                                      label={lateBadge}
                                      sx={{
                                        height: 17,
                                        fontSize: 9.5,
                                        fontWeight: 700,
                                        borderRadius: "3px",
                                        bgcolor: "#f3e8ff",
                                        color: "#7c3aed",
                                        border: "1px solid #d8b4fe",
                                      }}
                                    />
                                  </Tooltip>
                                ) : null}
                                {term.transportFeePurgedAt ? (
                                  <Tooltip
                                    title={`Transport fee purged (${term.transportFeePurgedCount || 0} item(s))`}
                                    arrow
                                  >
                                    <Chip
                                      size="small"
                                      label="Tr. Purged"
                                      sx={{
                                        height: 17,
                                        fontSize: 9,
                                        fontWeight: 700,
                                        borderRadius: "3px",
                                        bgcolor: "#fef3c7",
                                        color: "#b45309",
                                      }}
                                    />
                                  </Tooltip>
                                ) : null}
                              </Stack>
                            </TableCell>

                            {/* Start / End / Due Dates */}
                            <TableCell sx={{ py: 0.9, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                              {formatDmy(term.startDate)}
                            </TableCell>
                            <TableCell sx={{ py: 0.9, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                              {formatDmy(term.endDate)}
                            </TableCell>
                            <TableCell sx={{ py: 0.9, fontSize: 11.5, fontWeight: 600, color: "#c2410c", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                              {formatDmy(term.dueDate)}
                            </TableCell>

                            {/* Status Toggle Switch */}
                            <TableCell align="center" sx={{ py: 0.7 }}>
                              <Tooltip title={isActive ? "Active — click to deactivate" : "Inactive — click to activate"} arrow>
                                <span>
                                  <TermStatusSwitch
                                    checked={isActive}
                                    disabled={togglingId === term._id}
                                    onChange={() => handleToggleStatus(term)}
                                  />
                                </span>
                              </Tooltip>
                            </TableCell>

                            {/* 5 Action Buttons (Matches reference image exactly!) */}
                            <TableCell sx={{ py: 0.75, whiteSpace: "nowrap" }}>
                              <Stack direction="row" spacing={0.6} alignItems="center">
                                <Button
                                  size="small"
                                  onClick={() => handleEditClick(term)}
                                  sx={actionBtnSx("#2563eb")}
                                >
                                  Edit
                                </Button>

                                <Button
                                  size="small"
                                  onClick={() => setDeleteTarget(term)}
                                  sx={actionBtnSx("#dc2626")}
                                >
                                  × Remove
                                </Button>

                                <Button
                                  size="small"
                                  onClick={() => openAssignLateFee(term)}
                                  sx={actionBtnSx(term.lateFee?.enabled ? "#7c3aed" : "#0284c7")}
                                >
                                  {term.lateFee?.enabled ? "Edit Late Fee" : "Assign Late Fee"}
                                </Button>

                                <Button
                                  size="small"
                                  onClick={() => openPurgeTransport(term)}
                                  sx={actionBtnSx("#d97706")}
                                >
                                  × Purge Transport Fee
                                </Button>

                                <Button
                                  size="small"
                                  disabled={!term.lateFee?.enabled}
                                  onClick={() => setRemoveLateFeeTarget(term)}
                                  sx={actionBtnSx("#ea580c")}
                                >
                                  × Remove Late Fee
                                </Button>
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

      {/* ─── Assign Late Fee Modal ───────────────────────────────────────────── */}
      <Dialog
        open={Boolean(lateFeeTarget)}
        onClose={feeTermActionLoading ? undefined : () => setLateFeeTarget(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            color: "#fff",
            backgroundImage: "linear-gradient(120deg, #4f46e5, #0284c7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.85}>
            <Gavel sx={{ fontSize: 17 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
              Assign Late Fee — {lateFeeTarget?.name}
            </Typography>
          </Stack>
          <IconButton size="small" onClick={() => setLateFeeTarget(null)} disabled={feeTermActionLoading} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          {lateFeeError ? (
            <Alert severity="error" sx={{ mb: 1.25, py: 0.2, fontSize: 11, borderRadius: RADIUS }}>
              {lateFeeError}
            </Alert>
          ) : null}
          <Typography sx={{ fontSize: 11, color: "#64748b", mb: 1.5 }}>
            Due Date: <strong>{formatDmy(lateFeeTarget?.dueDate)}</strong> · Session <strong>{session}</strong>
          </Typography>
          <Stack spacing={1.35}>
            <TextField
              select
              size="small"
              label="Late Fee Type"
              value={lateFeeForm.type}
              onChange={(e) => setLateFeeForm((p) => ({ ...p, type: e.target.value }))}
              sx={fieldSx("#4f46e5")}
            >
              <MenuItem value="Fixed" sx={{ fontSize: 12 }}>Fixed Amount (₹)</MenuItem>
              <MenuItem value="PerDay" sx={{ fontSize: 12 }}>Per Day Overdue (₹ / day)</MenuItem>
              <MenuItem value="Percentage" sx={{ fontSize: 12 }}>Percentage of Due Amount (%)</MenuItem>
            </TextField>

            <Grid container spacing={1}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label={lateFeeForm.type === "Percentage" ? "Rate (%)" : "Amount (₹)"}
                  inputProps={{ min: 0 }}
                  value={lateFeeForm.amount}
                  onChange={(e) => setLateFeeForm((p) => ({ ...p, amount: e.target.value }))}
                  sx={fieldSx("#4f46e5")}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Grace Days"
                  inputProps={{ min: 0 }}
                  value={lateFeeForm.graceDays}
                  onChange={(e) => setLateFeeForm((p) => ({ ...p, graceDays: e.target.value }))}
                  sx={fieldSx("#0d9488")}
                />
              </Grid>
            </Grid>

            {lateFeeForm.type !== "Fixed" ? (
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Maximum Cap (₹, optional)"
                inputProps={{ min: 0 }}
                value={lateFeeForm.maxCap}
                onChange={(e) => setLateFeeForm((p) => ({ ...p, maxCap: e.target.value }))}
                sx={fieldSx("#7c3aed")}
              />
            ) : null}

            <Autocomplete
              multiple
              size="small"
              options={classes}
              getOptionLabel={(o) => o.label || ""}
              value={classes.filter((c) => lateFeeForm.classIds.includes(c.value))}
              onChange={(_, val) => setLateFeeForm((p) => ({ ...p, classIds: val.map((v) => v.value) }))}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Applicable Classes (leave empty for All)"
                  sx={{ "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11.5 } }}
                />
              )}
            />

            <TextField
              fullWidth
              size="small"
              label="Remarks (optional)"
              value={lateFeeForm.remarks}
              onChange={(e) => setLateFeeForm((p) => ({ ...p, remarks: e.target.value }))}
              sx={fieldSx("#64748b")}
            />

            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={lateFeeForm.applyToUnpaid}
                  onChange={(e) => setLateFeeForm((p) => ({ ...p, applyToUnpaid: e.target.checked }))}
                  sx={{ "&.Mui-checked": { color: "#4f46e5" } }}
                />
              }
              label={
                <Typography sx={{ fontSize: 11.5, color: "#334155" }}>
                  Apply immediately to existing pending/partial dues for this term
                </Typography>
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setLateFeeTarget(null)} disabled={feeTermActionLoading} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={feeTermActionLoading}
            onClick={handleConfirmAssignLateFee}
            startIcon={feeTermActionLoading ? <CircularProgress size={13} color="inherit" /> : <Gavel sx={{ fontSize: 14 }} />}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              backgroundImage: "linear-gradient(135deg, #4f46e5, #0284c7)",
            }}
          >
            {feeTermActionLoading ? "Assigning..." : "Assign Late Fee"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── Purge Transport Fee Confirm Modal ───────────────────────────────── */}
      <Dialog
        open={Boolean(purgeTransportTarget)}
        onClose={feeTermActionLoading ? undefined : () => setPurgeTransportTarget(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            color: "#fff",
            backgroundImage: "linear-gradient(120deg, #d97706, #ea580c)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.85}>
            <DirectionsBus sx={{ fontSize: 17 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
              Purge Transport Fee — {purgeTransportTarget?.name}
            </Typography>
          </Stack>
          <IconButton size="small" onClick={() => setPurgeTransportTarget(null)} disabled={feeTermActionLoading} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          <Typography sx={{ fontSize: 11.5, color: "#475569", mb: 1.5 }}>
            This will remove <strong>unpaid Transport Fee dues</strong> and zero out Transport schedule amounts for{" "}
            <strong>{purgeTransportTarget?.name}</strong> ({session}). Paid receipts will remain untouched.
          </Typography>
          <Autocomplete
            multiple
            size="small"
            options={classes}
            getOptionLabel={(o) => o.label || ""}
            value={classes.filter((c) => purgeClassIds.includes(c.value))}
            onChange={(_, val) => setPurgeClassIds(val.map((v) => v.value))}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Filter Classes (leave empty for All Classes)"
                sx={{ "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11.5 } }}
              />
            )}
          />
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setPurgeTransportTarget(null)} disabled={feeTermActionLoading} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={feeTermActionLoading}
            onClick={handleConfirmPurgeTransport}
            startIcon={feeTermActionLoading ? <CircularProgress size={13} color="inherit" /> : null}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              backgroundImage: "linear-gradient(135deg, #d97706, #ea580c)",
            }}
          >
            {feeTermActionLoading ? "Purging..." : "Purge Transport Fee"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── Remove Late Fee Confirm Modal ───────────────────────────────────── */}
      <Dialog
        open={Boolean(removeLateFeeTarget)}
        onClose={feeTermActionLoading ? undefined : () => setRemoveLateFeeTarget(null)}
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
              color: "#ea580c",
              bgcolor: "#fff7ed",
            }}
          >
            <WarningAmber sx={{ fontSize: 22 }} />
          </Box>
          <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#1e293b" }}>
            Remove Late Fee from {removeLateFeeTarget?.name}?
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.5 }}>
            Current rule: <strong>{formatLateFeeBadge(removeLateFeeTarget?.lateFee)}</strong>. This will remove the late fee rule and clear unpaid late fines for this term.
          </Typography>
        </Box>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0", justifyContent: "center" }}>
          <Button size="small" onClick={() => setRemoveLateFeeTarget(null)} disabled={feeTermActionLoading} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={feeTermActionLoading}
            onClick={handleConfirmRemoveLateFee}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              backgroundImage: "linear-gradient(135deg, #ea580c, #dc2626)",
            }}
          >
            {feeTermActionLoading ? "Removing..." : "Remove Late Fee"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── Delete Term Confirm Modal ───────────────────────────────────────── */}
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
            Remove fee term &ldquo;{deleteTarget?.name}&rdquo;?
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.5 }}>
            This action cannot be undone. You can also turn off the status switch instead if you want to keep it inactive.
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
