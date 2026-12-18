import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Popover,
  Select,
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
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  ArrowBack,
  ArrowDownward,
  ArrowUpward,
  Close,
  DescriptionOutlined,
  InboxOutlined,
  Search,
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  clearAccountNotice,
  createIncome,
  deleteAccount,
  fetchIncomeOptions,
  fetchIncomes,
  updateIncome,
  updateIncomeStatus,
} from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const todayIso = () => new Date().toISOString().slice(0, 10);

const formatDateDisplay = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB");
};

const initialForm = () => ({
  sourceName: "",
  accountTypeId: "",
  accountHeadId: "",
  paymentMethod: "",
  amount: "",
  date: todayIso(),
  description: "",
});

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

export default function Income() {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success, incomeOptions } = useSelector((state) => state.account);

  const [viewMode, setViewMode] = useState("list"); // "list" | "form"
  const [viewStatus, setViewStatus] = useState("Active"); // "Active" | "Inactive"
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startFocused, setStartFocused] = useState(false);
  const [endFocused, setEndFocused] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [nameSearch, setNameSearch] = useState("");
  const [headSearch, setHeadSearch] = useState("");
  const [nameAnchor, setNameAnchor] = useState(null);
  const [headAnchor, setHeadAnchor] = useState(null);
  const [amountSort, setAmountSort] = useState(null); // null | "asc" | "desc"

  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dateNotice, setDateNotice] = useState("");

  useEffect(() => {
    if (!hasSearched) return;
    dispatch(fetchIncomes({ status: viewStatus, startDate, endDate, name: nameSearch, accountHead: headSearch }));
  }, [dispatch, hasSearched, viewStatus, nameSearch, headSearch]);

  useEffect(() => {
    dispatch(fetchIncomeOptions());
  }, [dispatch]);

  const sortedRecords = useMemo(() => {
    if (!hasSearched) return [];
    const list = Array.isArray(records) ? [...records] : [];
    if (amountSort) {
      list.sort((a, b) => {
        const diff = Number(a.data?.amount || 0) - Number(b.data?.amount || 0);
        return amountSort === "asc" ? diff : -diff;
      });
    }
    return list;
  }, [hasSearched, records, amountSort]);

  const handleDateSearch = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setDateNotice("Please select both Start date and End date");
      return;
    }
    setHasSearched(true);
    dispatch(fetchIncomes({ status: viewStatus, startDate, endDate, name: nameSearch, accountHead: headSearch }));
  };

  const handleExportExcel = () => {
    if (!sortedRecords.length) return;
    const rows = sortedRecords.map((rec, idx) => {
      const d = rec.data || {};
      return {
        "S.no": idx + 1,
        Name: d.sourceName || d.name || "-",
        "Account Head": d.accountHeadName || "-",
        "Account Type": d.accountTypeName || "-",
        "Payment Method": d.paymentMethod || "-",
        Amount: Number(d.amount || 0),
        Date: formatDateDisplay(d.date || rec.createdAt),
        Status: rec.status || "Active",
        Description: d.description || "-",
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Incomes");
    XLSX.writeFile(workbook, `incomes-${viewStatus.toLowerCase()}.xlsx`);
  };

  const openCreateForm = () => {
    setEditingRecord(null);
    setForm(initialForm());
    setFormErrors({});
    dispatch(fetchIncomeOptions());
    setViewMode("form");
  };

  const openEditForm = (rec) => {
    const d = rec.data || {};
    setEditingRecord(rec);
    setForm({
      sourceName: d.sourceName || d.name || "",
      accountTypeId: d.accountTypeId || "",
      accountHeadId: d.accountHeadId || "",
      paymentMethod: d.paymentMethod || "",
      amount: d.amount ?? "",
      date: d.date ? String(d.date).slice(0, 10) : todayIso(),
      description: d.description || "",
    });
    setFormErrors({});
    dispatch(fetchIncomeOptions());
    setViewMode("form");
  };

  const handleBackToList = () => {
    if (saving) return;
    setViewMode("list");
    setEditingRecord(null);
    setFormErrors({});
  };

  const validate = () => {
    const next = {};
    if (!form.sourceName.trim()) next.sourceName = "Source Name is required";
    if (!form.accountHeadId) next.accountHeadId = "Account Head is required";
    if (!form.paymentMethod) next.paymentMethod = "Payment Method is required";
    if (!form.amount || Number(form.amount) <= 0) next.amount = "Amount must be greater than 0";
    if (!form.date) next.date = "Date is required";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedHead = (incomeOptions?.accountHeads || []).find((h) => h._id === form.accountHeadId);
    const selectedType = (incomeOptions?.accountTypes || []).find((t) => t._id === form.accountTypeId);

    const payload = {
      sourceName: form.sourceName.trim(),
      name: form.sourceName.trim(),
      accountHeadId: form.accountHeadId,
      accountHeadName: selectedHead?.accountName || editingRecord?.data?.accountHeadName || "",
      accountTypeId: form.accountTypeId || "",
      accountTypeName: selectedType?.name || editingRecord?.data?.accountTypeName || "",
      paymentMethod: form.paymentMethod,
      amount: Number(form.amount),
      date: form.date,
      description: form.description.trim(),
      status: editingRecord ? editingRecord.status || "Active" : "Active",
    };

    const res = editingRecord
      ? await dispatch(updateIncome({ id: editingRecord._id, data: payload }))
      : await dispatch(createIncome(payload));

    if (createIncome.fulfilled.match(res) || updateIncome.fulfilled.match(res)) {
      setViewMode("list");
      setEditingRecord(null);
      setForm(initialForm());
      dispatch(fetchIncomes({ status: viewStatus, startDate, endDate, name: nameSearch, accountHead: headSearch }));
    }
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updateIncomeStatus({ id: rec._id, status: nextStatus }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteAccount({ resource: "income", id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const accountHeads = incomeOptions?.accountHeads || [];
  const accountTypes = incomeOptions?.accountTypes || [];
  const paymentMethods = incomeOptions?.paymentMethods || ["Cash", "Online", "Cheque", "UPI"];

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
            Income
          </Typography>
        </Breadcrumbs>

        {viewMode === "form" ? (
          /* INCOMES ADD / EDIT FORM */
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", letterSpacing: 0.2 }}>
                  {editingRecord ? "EDIT INCOME" : "INCOMES"}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
                  onClick={handleBackToList}
                  sx={{ textTransform: "none", color: "#3730a3", borderColor: "#c7d2fe" }}
                >
                  Back to List
                </Button>
              </Stack>

              <form onSubmit={handleSubmit}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: 2.5,
                    mb: 3.5,
                  }}
                >
                  {/* Source Name */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Source Name
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Source Name"
                      value={form.sourceName}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, sourceName: e.target.value }));
                        if (formErrors.sourceName) setFormErrors((prev) => ({ ...prev, sourceName: undefined }));
                      }}
                      error={Boolean(formErrors.sourceName)}
                      helperText={formErrors.sourceName}
                    />
                  </Box>

                  {/* Account Type (Dynamic from Income Category) */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      Account Type
                    </Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        displayEmpty
                        value={form.accountTypeId}
                        onChange={(e) => setForm((prev) => ({ ...prev, accountTypeId: e.target.value }))}
                        renderValue={(selected) => {
                          if (!selected) {
                            return (
                              <Typography color="#9ca3af" fontSize={13}>
                                Please select Account Type!
                              </Typography>
                            );
                          }
                          return accountTypes.find((t) => t._id === selected)?.name || selected;
                        }}
                      >
                        {accountTypes.length === 0 ? (
                          <MenuItem disabled value="">
                            <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                              <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                              <Typography fontSize={12.5}>No Data</Typography>
                            </Stack>
                          </MenuItem>
                        ) : (
                          accountTypes.map((t) => (
                            <MenuItem key={t._id} value={t._id}>
                              {t.name}
                            </MenuItem>
                          ))
                        )}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Account Head (Dynamic from Account Head) */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Account Head
                    </Typography>
                    <FormControl fullWidth size="small" error={Boolean(formErrors.accountHeadId)}>
                      <Select
                        displayEmpty
                        value={form.accountHeadId}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, accountHeadId: e.target.value }));
                          if (formErrors.accountHeadId) setFormErrors((prev) => ({ ...prev, accountHeadId: undefined }));
                        }}
                        renderValue={(selected) => {
                          if (!selected) {
                            return (
                              <Typography color="#9ca3af" fontSize={13}>
                                Please select Bank Head
                              </Typography>
                            );
                          }
                          return accountHeads.find((h) => h._id === selected)?.accountName || selected;
                        }}
                      >
                        {accountHeads.length === 0 ? (
                          <MenuItem disabled value="">
                            <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                              <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                              <Typography fontSize={12.5}>No Data</Typography>
                            </Stack>
                          </MenuItem>
                        ) : (
                          accountHeads.map((h) => (
                            <MenuItem key={h._id} value={h._id}>
                              {h.accountName}
                            </MenuItem>
                          ))
                        )}
                      </Select>
                      {formErrors.accountHeadId ? <FormHelperText>{formErrors.accountHeadId}</FormHelperText> : null}
                    </FormControl>
                  </Box>

                  {/* Payment Method */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Payment Method
                    </Typography>
                    <FormControl fullWidth size="small" error={Boolean(formErrors.paymentMethod)}>
                      <Select
                        displayEmpty
                        value={form.paymentMethod}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, paymentMethod: e.target.value }));
                          if (formErrors.paymentMethod) setFormErrors((prev) => ({ ...prev, paymentMethod: undefined }));
                        }}
                        renderValue={(selected) =>
                          selected ? (
                            selected
                          ) : (
                            <Typography color="#9ca3af" fontSize={13}>
                              Please select Payment Method
                            </Typography>
                          )
                        }
                      >
                        {paymentMethods.map((m) => (
                          <MenuItem key={m} value={m}>
                            {m}
                          </MenuItem>
                        ))}
                      </Select>
                      {formErrors.paymentMethod ? <FormHelperText>{formErrors.paymentMethod}</FormHelperText> : null}
                    </FormControl>
                  </Box>

                  {/* Amount */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Amount
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      placeholder="Issued Amount"
                      inputProps={{ min: 0.01, step: "any" }}
                      value={form.amount}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, amount: e.target.value }));
                        if (formErrors.amount) setFormErrors((prev) => ({ ...prev, amount: undefined }));
                      }}
                      error={Boolean(formErrors.amount)}
                      helperText={formErrors.amount}
                    />
                  </Box>

                  {/* Date */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Date
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      value={form.date}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, date: e.target.value }));
                        if (formErrors.date) setFormErrors((prev) => ({ ...prev, date: undefined }));
                      }}
                      error={Boolean(formErrors.date)}
                      helperText={formErrors.date}
                    />
                  </Box>

                  {/* Description */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      Description
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    />
                  </Box>
                </Box>

                <Divider sx={{ mb: 2.5 }} />

                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  sx={{
                    px: 3,
                    height: 36,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12.5,
                    borderRadius: 1,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          /* INCOMES LIST VIEW */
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
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", letterSpacing: 0.2 }}>
                    INCOMES LIST
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<DescriptionOutlined sx={{ fontSize: 14 }} />}
                    onClick={handleExportExcel}
                    disabled={!sortedRecords.length}
                    sx={{
                      height: 28,
                      px: 1.25,
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#16a34a",
                      borderColor: "#86efac",
                      "&:hover": { borderColor: "#16a34a", backgroundColor: "#f0fdf4" },
                    }}
                  >
                    EXPORT
                  </Button>
                </Stack>

                <Stack direction="row" spacing={2} alignItems="center">
                  <Button
                    variant="contained"
                    size="small"
                    onClick={openCreateForm}
                    sx={{
                      px: 2.25,
                      height: 34,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: 12.5,
                      borderRadius: 1,
                      backgroundColor: PRIMARY_ORANGE,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                    }}
                  >
                    ADD INCOMES
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => setViewStatus((prev) => (prev === "Active" ? "Inactive" : "Active"))}
                    sx={{
                      px: 2.25,
                      height: 34,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: 12.5,
                      borderRadius: 1,
                      backgroundColor: PRIMARY_ORANGE,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                    }}
                  >
                    {viewStatus === "Active" ? "Inactive" : "Active"}
                  </Button>
                </Stack>
              </Stack>

              {/* Date Range Filter Bar */}
              <Box component="form" onSubmit={handleDateSearch} sx={{ mb: 2 }}>
                <Stack direction="row" flexWrap="wrap" gap={1.5} alignItems="center">
                  <TextField
                    size="small"
                    type={startFocused || startDate ? "date" : "text"}
                    placeholder="Start date"
                    value={startDate}
                    onFocus={() => setStartFocused(true)}
                    onBlur={() => setStartFocused(false)}
                    onChange={(e) => setStartDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{ width: 155, "& .MuiOutlinedInput-root": { height: 34, fontSize: 12 } }}
                  />
                  <Typography color="#9ca3af" fontSize={12}>
                    -
                  </Typography>
                  <TextField
                    size="small"
                    type={endFocused || endDate ? "date" : "text"}
                    placeholder="End date"
                    value={endDate}
                    onFocus={() => setEndFocused(true)}
                    onBlur={() => setEndFocused(false)}
                    onChange={(e) => setEndDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{ width: 155, "& .MuiOutlinedInput-root": { height: 34, fontSize: 12 } }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="small"
                    disabled={loading}
                    sx={{
                      px: 2.25,
                      height: 34,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: 12,
                      borderRadius: 1,
                      backgroundColor: PRIMARY_ORANGE,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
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
                    <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5, borderRight: "1px solid #e0e7ff" }}>
                        S.no
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5, borderRight: "1px solid #e0e7ff" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <span>Name</span>
                          <IconButton
                            size="small"
                            onClick={(e) => setNameAnchor(e.currentTarget)}
                            sx={{ p: 0.25, color: nameSearch ? PRIMARY_ORANGE : "#9ca3af" }}
                          >
                            <Search sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5, borderRight: "1px solid #e0e7ff" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <span>Account Head</span>
                          <IconButton
                            size="small"
                            onClick={(e) => setHeadAnchor(e.currentTarget)}
                            sx={{ p: 0.25, color: headSearch ? PRIMARY_ORANGE : "#9ca3af" }}
                          >
                            <Search sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5, borderRight: "1px solid #e0e7ff" }}>
                        Payment Method
                      </TableCell>
                      <TableCell
                        onClick={() => setAmountSort((prev) => (prev === null ? "asc" : prev === "asc" ? "desc" : null))}
                        sx={{
                          fontWeight: 600,
                          fontSize: 12,
                          color: "#3730a3",
                          py: 1.5,
                          borderRight: "1px solid #e0e7ff",
                          cursor: "pointer",
                          userSelect: "none",
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <span>Amount</span>
                          {amountSort === "asc" ? (
                            <ArrowUpward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
                          ) : amountSort === "desc" ? (
                            <ArrowDownward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
                          ) : (
                            <UnfoldMore sx={{ fontSize: 14, color: "#9ca3af" }} />
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5, borderRight: "1px solid #e0e7ff" }}>
                        Date
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5, borderRight: "1px solid #e0e7ff" }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.5 }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                          <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                        </TableCell>
                      </TableRow>
                    ) : sortedRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                          <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                            <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                            <Typography fontSize={12} color="#9ca3af">
                              No Data
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      sortedRecords.map((rec, idx) => {
                        const d = rec.data || {};
                        const isActive = (rec.status || "Active") === "Active";
                        return (
                          <TableRow key={rec._id} hover>
                            <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{idx + 1}</TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                              {d.sourceName || d.name || "-"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#3730a3" }}>
                              {d.accountHeadName || "-"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#3730a3" }}>
                              {d.paymentMethod || "-"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>
                              ₹ {Number(d.amount || 0).toLocaleString("en-IN")}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#4b5563", whiteSpace: "nowrap" }}>
                              {formatDateDisplay(d.date || rec.createdAt)}
                            </TableCell>
                            <TableCell>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(rec)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                    backgroundColor: PRIMARY_ORANGE,
                                    opacity: 1,
                                  },
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => openEditForm(rec)}
                                  sx={{
                                    minWidth: 0,
                                    px: 1.25,
                                    py: 0.25,
                                    fontSize: 12,
                                    textTransform: "none",
                                    color: "#2563eb",
                                    borderColor: "#93c5fd",
                                    "&:hover": { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Close sx={{ fontSize: "13px !important" }} />}
                                  onClick={() => setDeleteTarget(rec)}
                                  sx={{
                                    minWidth: 0,
                                    px: 1.25,
                                    py: 0.25,
                                    fontSize: 12,
                                    textTransform: "none",
                                    color: "#ef4444",
                                    borderColor: "#fca5a5",
                                    "&:hover": { borderColor: "#ef4444", backgroundColor: "#fef2f2" },
                                  }}
                                >
                                  Remove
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
        )}

        {/* Name Column Search Popover */}
        <Popover
          open={Boolean(nameAnchor)}
          anchorEl={nameAnchor}
          onClose={() => setNameAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Box sx={{ p: 1.5, width: 220 }}>
            <TextField
              size="small"
              fullWidth
              autoFocus
              placeholder="Search name"
              value={nameSearch}
              onChange={(e) => setNameSearch(e.target.value)}
            />
            {nameSearch ? (
              <Button
                size="small"
                onClick={() => {
                  setNameSearch("");
                  setNameAnchor(null);
                }}
                sx={{ mt: 1, textTransform: "none", fontSize: 12 }}
              >
                Reset
              </Button>
            ) : null}
          </Box>
        </Popover>

        {/* Account Head Column Search Popover */}
        <Popover
          open={Boolean(headAnchor)}
          anchorEl={headAnchor}
          onClose={() => setHeadAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Box sx={{ p: 1.5, width: 220 }}>
            <TextField
              size="small"
              fullWidth
              autoFocus
              placeholder="Search account head"
              value={headSearch}
              onChange={(e) => setHeadSearch(e.target.value)}
            />
            {headSearch ? (
              <Button
                size="small"
                onClick={() => {
                  setHeadSearch("");
                  setHeadAnchor(null);
                }}
                sx={{ mt: 1, textTransform: "none", fontSize: 12 }}
              >
                Reset
              </Button>
            ) : null}
          </Box>
        </Popover>

        {/* Delete Confirmation Dialog */}
        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle fontSize={15} fontWeight={600}>
            Remove Income?
          </DialogTitle>
          <DialogContent>
            <Typography fontSize={12.5} color="text.secondary">
              Are you sure you want to remove{" "}
              <strong>{deleteTarget?.data?.sourceName || deleteTarget?.data?.name || "this income"}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, pb: 2 }}>
            <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirm} sx={{ textTransform: "none" }}>
              Remove
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notifications */}
        <Snackbar
          open={Boolean(error || success || dateNotice)}
          autoHideDuration={4000}
          onClose={() => {
            dispatch(clearAccountNotice());
            setDateNotice("");
          }}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={error || dateNotice ? "error" : "success"}
            onClose={() => {
              dispatch(clearAccountNotice());
              setDateNotice("");
            }}
            variant="filled"
          >
            {error || dateNotice || success}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}