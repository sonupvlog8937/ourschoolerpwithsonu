import React, { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Breadcrumbs,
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
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link as MuiLink,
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
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  AccessTime,
  Add,
  ArrowBack,
  CancelOutlined,
  CheckCircleOutline,
  ContentCopy,
  DeleteOutline,
  DescriptionOutlined,
  EmailOutlined,
  ErrorOutline,
  FilterAltOutlined,
  InboxOutlined,
  MonetizationOnOutlined,
  PersonOutline,
  PhoneOutlined,
  Search,
  SendOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearAccountNotice,
  clearPaymentStudentOptions,
  createPaymentRequest,
  deleteAccount,
  fetchPaymentRequests,
  searchPaymentStudents,
  updatePaymentRequestStatus,
} from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const STATUS_OPTIONS = ["Pending", "Paid", "Failed", "Cancelled"];

const STATUS_CHIP_STYLES = {
  Paid: { bg: "#ecfdf5", color: "#16a34a", border: "#a7f3d0" },
  Pending: { bg: "#fffbeb", color: "#d97706", border: "#fde68a" },
  Failed: { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" },
  Cancelled: { bg: "#f3f4f6", color: "#6b7280", border: "#e0e7ff" },
};

const formatCurrency = (val) => {
  const num = Number(val || 0);
  return `₹ ${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const initialForm = {
  purpose: "",
  amount: "",
  remarks: "",
  student: null,
  payerName: "",
  payerEmail: "",
  payerPhone: "",
  sendEmail: false,
};

const HEADER = "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)";

// Colorful compact look: small font, low radius
const accountUi = (outer) =>
  createTheme(outer, {
    shape: { borderRadius: 3 },
    palette: { primary: { main: "#4f46e5", light: "#818cf8", dark: "#3730a3" } },
    typography: { body1: { fontSize: "0.8125rem" }, body2: { fontSize: "0.75rem" } },
    components: {
      MuiCard: { styleOverrides: { root: { "&&": { borderTop: "3px solid #7c3aed", boxShadow: "0 4px 18px rgba(79,70,229,0.08)" } } } },
      MuiButton: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, borderRadius: 3, textTransform: "none", transition: "all .18s" } },
          containedPrimary: {
            "&&": { backgroundImage: "linear-gradient(90deg, #f05a28, #db2777)" },
            "&&:hover": { filter: "brightness(1.08)" },
            "&&.Mui-disabled": { opacity: 0.6, color: "#fff" },
          },
        },
      },
      MuiOutlinedInput: { styleOverrides: { root: { "&&": { fontSize: 12.5, borderRadius: 3 } } } },
      MuiMenuItem: { styleOverrides: { root: { fontSize: 12.5 } } },
      MuiTableHead: { styleOverrides: { root: { "&& tr": { backgroundImage: HEADER, backgroundColor: "#4f46e5" } } } },
      MuiTableCell: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, paddingTop: 6, paddingBottom: 6 } },
          head: { "&&": { color: "#fff", backgroundColor: "transparent" }, "&& *": { color: "#fff" } },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "tbody &:nth-of-type(even)": { backgroundColor: "#f5f3ff" },
            "tbody &.MuiTableRow-hover:hover": { backgroundColor: "#fdf2f8" },
          },
        },
      },
      MuiChip: { styleOverrides: { root: { "&&": { borderRadius: 3, fontSize: 11 } } } },
      MuiDialog: { styleOverrides: { paper: { "&&": { borderRadius: 6 } } } },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            "&&": { backgroundImage: HEADER, color: "#fff", fontSize: 14, padding: "10px 16px" },
            "&& .MuiTypography-root, && .MuiIconButton-root": { color: "#fff" },
          },
        },
      },
    },
  });

export default function PaymentRequests() {
  const dispatch = useDispatch();
  const {
    records,
    summary,
    loading,
    saving,
    error,
    success,
    paymentStudentOptions,
    searchingPaymentStudents,
  } = useSelector((state) => state.account);

  const [viewMode, setViewMode] = useState("list"); // "list" | "create"
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState(initialForm);
  const [studentQuery, setStudentQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copiedNotice, setCopiedNotice] = useState("");

  useEffect(() => {
    dispatch(fetchPaymentRequests({}));
  }, [dispatch]);

  useEffect(() => {
    if (viewMode !== "create") return;
    const trimmed = studentQuery.trim();
    if (trimmed.length < 2) {
      dispatch(clearPaymentStudentOptions());
      return;
    }
    const timer = setTimeout(() => {
      dispatch(searchPaymentStudents(trimmed));
    }, 250);
    return () => clearTimeout(timer);
  }, [dispatch, viewMode, studentQuery]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    dispatch(fetchPaymentRequests({ search: searchText.trim(), status: statusFilter }));
  };

  const handleOpenCreate = () => {
    setForm(initialForm);
    setStudentQuery("");
    setViewMode("create");
  };

  const handleBackToList = () => {
    if (saving) return;
    setViewMode("list");
  };

  const handleStudentSelect = (_, student) => {
    if (!student) {
      setForm((prev) => ({ ...prev, student: null }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      student,
      payerName: student.name || prev.payerName,
      payerEmail: student.email || prev.payerEmail,
      payerPhone: student.phone || prev.payerPhone,
    }));
  };

  const canSubmit = Boolean(form.purpose.trim()) && Number(form.amount) > 0 && !saving;

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    const result = await dispatch(
      createPaymentRequest({
        purpose: form.purpose.trim(),
        amount: Number(form.amount),
        remarks: form.remarks.trim(),
        studentId: form.student?._id || null,
        studentName: form.student?.name || "",
        studentUsername: form.student?.username || "",
        payerName: form.payerName.trim(),
        payerEmail: form.payerEmail.trim(),
        payerPhone: form.payerPhone.trim(),
        sendEmail: Boolean(form.sendEmail && form.payerEmail.trim()),
      })
    );

    if (createPaymentRequest.fulfilled.match(result)) {
      setForm(initialForm);
      setViewMode("list");
      dispatch(fetchPaymentRequests({ search: searchText.trim(), status: statusFilter }));
    }
  };

  const handleStatusChange = async (id, status) => {
    await dispatch(updatePaymentRequestStatus({ id, status }));
    dispatch(fetchPaymentRequests({ search: searchText.trim(), status: statusFilter }));
  };

  const handleCopyLink = (record) => {
    const link = `${window.location.origin}${record.data?.paymentLink || `/pay/${record.data?.requestCode || record._id}`}`;
    navigator.clipboard?.writeText(link);
    setCopiedNotice("Payment link copied to clipboard");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteAccount({ resource: "payment-requests", id: deleteTarget._id }));
    setDeleteTarget(null);
    dispatch(fetchPaymentRequests({ search: searchText.trim(), status: statusFilter }));
  };

  const kpi = summary || {};

  return (
    <ThemeProvider theme={accountUi}>
      <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)", minHeight: "calc(100vh - 64px)" }}>
        {/* Breadcrumb */}
        <Breadcrumbs separator="/" aria-label="breadcrumb" sx={{ mb: 2, fontSize: 12, color: "text.secondary" }}>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/dashboard">
            Home
          </MuiLink>
          <Typography color="text.secondary" fontSize={12}>
            Accounts
          </Typography>
          <Typography color="text.primary" fontWeight={600} fontSize={12}>
            Payment Requests
          </Typography>
        </Breadcrumbs>

        {viewMode === "create" ? (
          /* NEW PAYMENT REQUEST FORM VIEW */
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              {/* Header */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                gap={1.5}
                sx={{ mb: 3 }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <MonetizationOnOutlined sx={{ color: PRIMARY_ORANGE, fontSize: 22 }} />
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ sm: 1.5 }} alignItems={{ sm: "baseline" }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 16, color: PRIMARY_ORANGE }}>
                      New Payment Request
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#9ca3af" }}>
                      Create a payment link and send it to the payer
                    </Typography>
                  </Stack>
                </Stack>

                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
                  onClick={handleBackToList}
                  sx={{
                    textTransform: "none",
                    color: "#3730a3",
                    borderColor: "#c7d2fe",
                    fontWeight: 500,
                  }}
                >
                  Back to List
                </Button>
              </Stack>

              <form onSubmit={handleCreateSubmit}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: { xs: 3, md: 4 },
                    position: "relative",
                  }}
                >
                  {/* Left Column: Payment Details */}
                  <Stack spacing={2.25} sx={{ pr: { md: 2 }, borderRight: { md: "1px solid #e0e7ff" } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <DescriptionOutlined sx={{ fontSize: 16, color: PRIMARY_ORANGE }} />
                      <Typography sx={{ fontWeight: 600, fontSize: 13, color: PRIMARY_ORANGE }}>
                        Payment Details
                      </Typography>
                    </Stack>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        * Purpose
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="e.g. Annual Day contribution"
                        value={form.purpose}
                        onChange={(e) => setForm((prev) => ({ ...prev, purpose: e.target.value }))}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        * Amount (₹)
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        placeholder="Enter amount"
                        inputProps={{ min: 1, step: "any" }}
                        value={form.amount}
                        onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <MonetizationOnOutlined sx={{ fontSize: 16, color: "#9ca3af" }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Remarks (internal)
                      </Typography>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder="Internal notes; not shown to the payer."
                        value={form.remarks}
                        onChange={(e) => setForm((prev) => ({ ...prev, remarks: e.target.value }))}
                      />
                    </Box>
                  </Stack>

                  {/* Right Column: Payer Information */}
                  <Stack spacing={2.25}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PersonOutline sx={{ fontSize: 17, color: PRIMARY_ORANGE }} />
                      <Typography sx={{ fontWeight: 600, fontSize: 13, color: PRIMARY_ORANGE }}>
                        Payer Information
                      </Typography>
                    </Stack>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Link to Student (optional)
                      </Typography>
                      <Autocomplete
                        options={studentQuery.trim().length >= 2 ? paymentStudentOptions : []}
                        loading={studentQuery.trim().length >= 2 && searchingPaymentStudents}
                        noOptionsText={
                          studentQuery.trim().length < 2
                            ? "Type at least 2 characters"
                            : searchingPaymentStudents
                            ? "Searching..."
                            : "No students found"
                        }
                        value={form.student}
                        onChange={handleStudentSelect}
                        onInputChange={(_, value, reason) => {
                          if (reason === "input" || reason === "clear") {
                            setStudentQuery(value);
                          }
                        }}
                        isOptionEqualToValue={(option, value) => option._id === value._id}
                        getOptionLabel={(option) =>
                          option
                            ? `${option.username || ""} — ${option.name || ""}${
                                option.className ? ` (${option.className})` : ""
                              }`
                            : ""
                        }
                        filterOptions={(x) => x}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            placeholder="Search student by name / username"
                            helperText="Auto-fills payer details from student record"
                            FormHelperTextProps={{ sx: { mx: 0, color: "#9ca3af", fontSize: 12 } }}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {searchingPaymentStudents ? <CircularProgress color="inherit" size={16} /> : null}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Payer Name
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Full name"
                        value={form.payerName}
                        onChange={(e) => setForm((prev) => ({ ...prev, payerName: e.target.value }))}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonOutline sx={{ fontSize: 16, color: "#9ca3af" }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Payer Email
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        type="email"
                        placeholder="payer@example.com"
                        value={form.payerEmail}
                        onChange={(e) => setForm((prev) => ({ ...prev, payerEmail: e.target.value }))}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailOutlined sx={{ fontSize: 16, color: "#9ca3af" }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>

                    <Box>
                      <Typography fontSize={12} fontWeight={500} color={PRIMARY_ORANGE} mb={0.75}>
                        Payer Phone
                      </Typography>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="10-digit mobile"
                        value={form.payerPhone}
                        onChange={(e) => setForm((prev) => ({ ...prev, payerPhone: e.target.value }))}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PhoneOutlined sx={{ fontSize: 16, color: "#9ca3af" }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>

                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={form.sendEmail}
                          disabled={!form.payerEmail.trim()}
                          onChange={(e) => setForm((prev) => ({ ...prev, sendEmail: e.target.checked }))}
                          sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                        />
                      }
                      label={
                        <Typography fontSize={12} color={form.payerEmail.trim() ? "#3730a3" : "#9ca3af"}>
                          Email the payment link to the payer (requires payer email)
                        </Typography>
                      }
                    />
                  </Stack>
                </Box>

                <Divider sx={{ my: 3 }} />

                <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                  <Button
                    variant="outlined"
                    onClick={handleBackToList}
                    disabled={saving}
                    sx={{ textTransform: "none", color: "#3730a3", borderColor: "#c7d2fe", px: 2.5 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={!canSubmit}
                    startIcon={<SendOutlined sx={{ fontSize: 15 }} />}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      px: 2.5,
                      backgroundColor: PRIMARY_ORANGE,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                    }}
                  >
                    {saving ? "Creating..." : "Create & Send Link"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        ) : (
          /* PAYMENT REQUESTS LIST VIEW */
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              {/* Header */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                gap={1.5}
                sx={{ mb: 2.5 }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <MonetizationOnOutlined sx={{ color: PRIMARY_ORANGE, fontSize: 22 }} />
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ sm: 1.5 }} alignItems={{ sm: "baseline" }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 16, color: PRIMARY_ORANGE }}>
                      Payment Requests
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#9ca3af" }}>
                      Manage and track payment collection links
                    </Typography>
                  </Stack>
                </Stack>

                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleOpenCreate}
                  sx={{
                    height: 36,
                    px: 2.2,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12.5,
                    borderRadius: 1,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  New Request
                </Button>
              </Stack>

              {/* 4 KPI Summary Cards */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                  gap: 2,
                  mb: 2.5,
                }}
              >
                {/* Collected */}
                <Box sx={{ border: "1px solid #e0e7ff", borderRadius: 1, p: 2, display: "flex", alignItems: "center", gap: 1.75, backgroundColor: "#ecfdf5", borderLeft: "4px solid", borderLeftColor: "#16a34a" }}>
                  <Box sx={{ width: 42, height: 42, borderRadius: 1, backgroundColor: "#ecfdf5", color: "#16a34a", display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <CheckCircleOutline />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: 0.4 }}>
                      COLLECTED
                    </Typography>
                    <Typography sx={{ fontSize: 17, fontWeight: 700, color: "#16a34a", lineHeight: 1.3 }}>
                      {formatCurrency(kpi.collectedAmount)}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                      {kpi.paidCount ?? 0} paid
                    </Typography>
                  </Box>
                </Box>

                {/* Pending */}
                <Box sx={{ border: "1px solid #e0e7ff", borderRadius: 1, p: 2, display: "flex", alignItems: "center", gap: 1.75, backgroundColor: "#fffbeb", borderLeft: "4px solid", borderLeftColor: "#f59e0b" }}>
                  <Box sx={{ width: 42, height: 42, borderRadius: 1, backgroundColor: "#fffbeb", color: "#f59e0b", display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <AccessTime />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: 0.4 }}>
                      PENDING
                    </Typography>
                    <Typography sx={{ fontSize: 17, fontWeight: 700, color: "#f59e0b", lineHeight: 1.3 }}>
                      {formatCurrency(kpi.pendingAmount)}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                      {kpi.pendingCount ?? 0} awaiting
                    </Typography>
                  </Box>
                </Box>

                {/* Failed */}
                <Box sx={{ border: "1px solid #e0e7ff", borderRadius: 1, p: 2, display: "flex", alignItems: "center", gap: 1.75, backgroundColor: "#fef2f2", borderLeft: "4px solid", borderLeftColor: "#ef4444" }}>
                  <Box sx={{ width: 42, height: 42, borderRadius: 1, backgroundColor: "#fef2f2", color: "#ef4444", display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <ErrorOutline />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: 0.4 }}>
                      FAILED
                    </Typography>
                    <Typography sx={{ fontSize: 17, fontWeight: 700, color: "#ef4444", lineHeight: 1.3 }}>
                      {kpi.failedCount ?? 0}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                      need attention
                    </Typography>
                  </Box>
                </Box>

                {/* Total Requests */}
                <Box sx={{ border: "1px solid #e0e7ff", borderRadius: 1, p: 2, display: "flex", alignItems: "center", gap: 1.75, backgroundColor: "#fff7ed", borderLeft: "4px solid", borderLeftColor: PRIMARY_ORANGE }}>
                  <Box sx={{ width: 42, height: 42, borderRadius: 1, backgroundColor: "#fff7ed", color: PRIMARY_ORANGE, display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <MonetizationOnOutlined />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: 0.4 }}>
                      TOTAL REQUESTS
                    </Typography>
                    <Typography sx={{ fontSize: 17, fontWeight: 700, color: PRIMARY_ORANGE, lineHeight: 1.3 }}>
                      {kpi.totalRequests ?? 0}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                      {formatCurrency(kpi.totalAmount)} total
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Filter Toolbar */}
              <Box component="form" onSubmit={handleSearchSubmit} sx={{ mb: 2 }}>
                <Stack direction="row" flexWrap="wrap" gap={1.25} alignItems="center">
                  <TextField
                    size="small"
                    placeholder="Search purpose / payer / remarks"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    sx={{ width: { xs: "100%", sm: 270 }, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12 } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search sx={{ fontSize: 16, color: "#9ca3af" }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <Select
                      displayEmpty
                      value={statusFilter}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStatusFilter(val);
                        dispatch(fetchPaymentRequests({ search: searchText.trim(), status: val }));
                      }}
                      IconComponent={FilterAltOutlined}
                      sx={{
                        height: 36,
                        fontSize: 12,
                        "& .MuiSelect-icon": { fontSize: 16, color: "#9ca3af", right: 10, transform: "none" },
                      }}
                      renderValue={(selected) =>
                        selected ? (
                          selected
                        ) : (
                          <Typography color="#6b7280" fontSize={12}>
                            All statuses
                          </Typography>
                        )
                      }
                    >
                      <MenuItem value="" sx={{ fontSize: 12 }}>
                        All statuses
                      </MenuItem>
                      {STATUS_OPTIONS.map((st) => (
                        <MenuItem key={st} value={st} sx={{ fontSize: 12 }}>
                          {st}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    type="submit"
                    variant="outlined"
                    startIcon={<Search sx={{ fontSize: 15 }} />}
                    disabled={loading}
                    sx={{
                      height: 36,
                      px: 2,
                      textTransform: "none",
                      color: "#3730a3",
                      borderColor: "#c7d2fe",
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                  >
                    Search
                  </Button>
                </Stack>
              </Box>

              {/* Table */}
              <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                      {["Created", "Purpose", "Payer", "Amount", "Status", "Gateway", "Actions"].map((col) => (
                        <TableCell
                          key={col}
                          align={col === "Amount" ? "right" : "left"}
                          sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5 }}
                        >
                          {col}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                          <CircularProgress size={28} sx={{ color: PRIMARY_ORANGE }} />
                        </TableCell>
                      </TableRow>
                    ) : records.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                          <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                            <InboxOutlined sx={{ fontSize: 44, color: "#c7d2fe" }} />
                            <Typography fontSize={12.5} color="#9ca3af">
                              No Data
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      records.map((rec) => {
                        const d = rec.data || {};
                        const st = rec.status || "Pending";
                        const chipStyle = STATUS_CHIP_STYLES[st] || STATUS_CHIP_STYLES.Pending;
                        return (
                          <TableRow key={rec._id} hover>
                            <TableCell sx={{ fontSize: 12.5, color: "#4b5563", whiteSpace: "nowrap" }}>
                              {formatDateTime(rec.createdAt)}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                              <Box>
                                <Typography fontSize={12} fontWeight={500}>
                                  {d.purpose || "-"}
                                </Typography>
                                {d.remarks ? (
                                  <Typography fontSize={11.5} color="text.secondary">
                                    {d.remarks}
                                  </Typography>
                                ) : null}
                              </Box>
                            </TableCell>
                            <TableCell sx={{ fontSize: 12 }}>
                              <Box>
                                <Typography fontSize={12} fontWeight={500}>
                                  {d.payerName || "-"}
                                </Typography>
                                {d.payerEmail || d.payerPhone ? (
                                  <Typography fontSize={11.5} color="text.secondary">
                                    {[d.payerEmail, d.payerPhone].filter(Boolean).join(" • ")}
                                  </Typography>
                                ) : null}
                              </Box>
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>
                              {formatCurrency(d.amount)}
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={st}
                                sx={{
                                  height: 22,
                                  fontSize: 11.5,
                                  fontWeight: 500,
                                  backgroundColor: chipStyle.bg,
                                  color: chipStyle.color,
                                  border: `1px solid ${chipStyle.border}`,
                                }}
                              />
                            </TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: "#4b5563" }}>
                              {d.gateway || "Payment Link"}
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.25} alignItems="center">
                                <Tooltip title="Copy Payment Link">
                                  <IconButton size="small" onClick={() => handleCopyLink(rec)}>
                                    <ContentCopy sx={{ fontSize: 15 }} />
                                  </IconButton>
                                </Tooltip>
                                {st !== "Paid" ? (
                                  <Tooltip title="Mark as Paid">
                                    <IconButton
                                      size="small"
                                      sx={{ color: "#16a34a" }}
                                      onClick={() => handleStatusChange(rec._id, "Paid")}
                                    >
                                      <CheckCircleOutline sx={{ fontSize: 16 }} />
                                    </IconButton>
                                  </Tooltip>
                                ) : null}
                                {st === "Pending" ? (
                                  <Tooltip title="Cancel Request">
                                    <IconButton
                                      size="small"
                                      sx={{ color: "#6b7280" }}
                                      onClick={() => handleStatusChange(rec._id, "Cancelled")}
                                    >
                                      <CancelOutlined sx={{ fontSize: 16 }} />
                                    </IconButton>
                                  </Tooltip>
                                ) : null}
                                <Tooltip title="Delete Request">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => setDeleteTarget(rec)}
                                  >
                                    <DeleteOutline sx={{ fontSize: 16 }} />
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
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle fontSize={15} fontWeight={600}>
            Delete Payment Request?
          </DialogTitle>
          <DialogContent>
            <Typography fontSize={12.5} color="text.secondary">
              Are you sure you want to delete the request for{" "}
              <strong>{deleteTarget?.data?.purpose || "this payment"}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, pb: 2 }}>
            <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirm} sx={{ textTransform: "none" }}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notifications */}
        <Snackbar
          open={Boolean(error || success || copiedNotice)}
          autoHideDuration={4000}
          onClose={() => {
            dispatch(clearAccountNotice());
            setCopiedNotice("");
          }}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={error ? "error" : "success"}
            onClose={() => {
              dispatch(clearAccountNotice());
              setCopiedNotice("");
            }}
            variant="filled"
          >
            {error || success || copiedNotice}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}