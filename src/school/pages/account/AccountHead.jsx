import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Popover,
  Radio,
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
import { ArrowBack, InboxOutlined, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearAccountNotice,
  createAccountHead,
  fetchAccountHeads,
  setDefaultAccountHead,
  updateAccountHead,
  updateAccountHeadStatus,
} from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const ACCOUNT_TYPES = [
  { value: "pettycash", label: "Petty Cash" },
  { value: "bank", label: "Bank" },
];

const initialForm = {
  accountName: "",
  openingBalance: "",
  accountType: "",
  accountNumber: "",
  ifscCode: "",
  note: "",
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

export default function AccountHead() {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.account);

  const [viewMode, setViewMode] = useState("list"); // "list" | "form"
  const [viewStatus, setViewStatus] = useState("Active"); // "Active" | "Inactive"
  const [searchText, setSearchText] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    dispatch(fetchAccountHeads({ status: viewStatus, search: searchText.trim() }));
  }, [dispatch, viewStatus, searchText]);

  const openCreateForm = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setFormErrors({});
    setViewMode("form");
  };

  const openEditForm = (record) => {
    const d = record.data || {};
    setEditingRecord(record);
    setForm({
      accountName: d.accountName || d.name || "",
      openingBalance: d.openingBalance ?? 0,
      accountType: d.accountType || "pettycash",
      accountNumber: d.accountNumber || "",
      ifscCode: d.ifscCode || "",
      note: d.note || "",
    });
    setFormErrors({});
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
    if (!form.accountName.trim()) next.accountName = "Account Name is required";
    if (form.openingBalance === "" || !Number.isFinite(Number(form.openingBalance))) {
      next.openingBalance = "Opening Balance is required";
    }
    if (!form.accountType) next.accountType = "Account Type is required";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      accountName: form.accountName.trim(),
      name: form.accountName.trim(),
      openingBalance: Number(form.openingBalance || 0),
      accountType: form.accountType,
      accountNumber: form.accountNumber.trim(),
      ifscCode: form.ifscCode.trim(),
      note: form.note.trim(),
      isDefault: editingRecord ? Boolean(editingRecord.data?.isDefault) : false,
      status: editingRecord ? editingRecord.status || "Active" : "Active",
    };

    const result = editingRecord
      ? await dispatch(updateAccountHead({ id: editingRecord._id, data: payload }))
      : await dispatch(createAccountHead(payload));

    if (
      createAccountHead.fulfilled.match(result) ||
      updateAccountHead.fulfilled.match(result)
    ) {
      setViewMode("list");
      setEditingRecord(null);
      setForm(initialForm);
      dispatch(fetchAccountHeads({ status: viewStatus, search: searchText.trim() }));
    }
  };

  const handleToggleStatus = async (record) => {
    const nextStatus = (record.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updateAccountHeadStatus({ id: record._id, status: nextStatus }));
  };

  const handleSetDefault = async (record) => {
    await dispatch(setDefaultAccountHead(record._id));
  };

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
            Account Head
          </Typography>
        </Breadcrumbs>

        {viewMode === "form" ? (
          /* ACCOUNT ADD / EDIT FORM */
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", letterSpacing: 0.2 }}>
                  {editingRecord ? "EDIT ACCOUNT" : "ACCOUNT"}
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
                  {/* Account Name */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Account Name
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Account Name"
                      value={form.accountName}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, accountName: e.target.value }));
                        if (formErrors.accountName) setFormErrors((prev) => ({ ...prev, accountName: undefined }));
                      }}
                      error={Boolean(formErrors.accountName)}
                      helperText={formErrors.accountName}
                    />
                  </Box>

                  {/* Opening Balance */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Opening Balance
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      placeholder="Opening Balance"
                      inputProps={{ step: "any" }}
                      value={form.openingBalance}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, openingBalance: e.target.value }));
                        if (formErrors.openingBalance) setFormErrors((prev) => ({ ...prev, openingBalance: undefined }));
                      }}
                      error={Boolean(formErrors.openingBalance)}
                      helperText={formErrors.openingBalance}
                    />
                  </Box>

                  {/* Account Type */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Account Type
                    </Typography>
                    <FormControl fullWidth size="small" error={Boolean(formErrors.accountType)}>
                      <Select
                        displayEmpty
                        value={form.accountType}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, accountType: e.target.value }));
                          if (formErrors.accountType) setFormErrors((prev) => ({ ...prev, accountType: undefined }));
                        }}
                        renderValue={(selected) => {
                          if (!selected) {
                            return (
                              <Typography color="#9ca3af" fontSize={13}>
                                Account Type
                              </Typography>
                            );
                          }
                          return ACCOUNT_TYPES.find((t) => t.value === selected)?.label || selected;
                        }}
                      >
                        {ACCOUNT_TYPES.map((t) => (
                          <MenuItem key={t.value} value={t.value}>
                            {t.label}
                          </MenuItem>
                        ))}
                      </Select>
                      {formErrors.accountType ? <FormHelperText>{formErrors.accountType}</FormHelperText> : null}
                    </FormControl>
                  </Box>

                  {/* Account Number */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      Account Number
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Account Number"
                      value={form.accountNumber}
                      onChange={(e) => setForm((prev) => ({ ...prev, accountNumber: e.target.value }))}
                    />
                  </Box>

                  {/* IFSC Code */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      IFSC Code
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="IFSC Code"
                      value={form.ifscCode}
                      onChange={(e) => setForm((prev) => ({ ...prev, ifscCode: e.target.value }))}
                    />
                  </Box>

                  {/* Note */}
                  <Box>
                    <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                      Note
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      value={form.note}
                      onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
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
          /* ACCOUNT DETAILS LIST VIEW */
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
                <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", letterSpacing: 0.2 }}>
                  ACCOUNT DETAILS
                </Typography>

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
                    ADD ACCOUNT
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
                          <span>Account Name</span>
                          <IconButton
                            size="small"
                            onClick={(e) => setSearchAnchor(e.currentTarget)}
                            sx={{ p: 0.25, color: searchText ? PRIMARY_ORANGE : "#9ca3af" }}
                          >
                            <Search sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      {[
                        "Opening Balance",
                        "Transaction Balance",
                        "Total Balance",
                        "Account Type",
                        "Account Number",
                        "IFSC Code",
                        "Default",
                        "Status",
                        "Action",
                      ].map((col, idx, arr) => (
                        <TableCell
                          key={col}
                          sx={{
                            fontWeight: 600,
                            fontSize: 12,
                            color: "#3730a3",
                            py: 1.5,
                            whiteSpace: "nowrap",
                            borderRight: idx < arr.length - 1 ? "1px solid #e0e7ff" : "none",
                          }}
                        >
                          {col}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                          <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                        </TableCell>
                      </TableRow>
                    ) : records.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                          <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                            <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                            <Typography fontSize={12} color="#9ca3af">
                              No Data
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      records.map((rec, idx) => {
                        const d = rec.data || {};
                        const isActive = (rec.status || "Active") === "Active";
                        const isDefault = Boolean(d.isDefault);
                        return (
                          <TableRow key={rec._id} hover>
                            <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{idx + 1}</TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                              {d.accountName || d.name || "-"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#3730a3" }}>
                              {Number(d.openingBalance || 0)}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#3730a3" }}>
                              {Number(d.transactionBalance || 0)}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>
                              {Number(d.totalBalance ?? d.openingBalance ?? 0)}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>
                              {d.accountType || "-"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>
                              {d.accountNumber || "-"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>
                              {d.ifscCode || "-"}
                            </TableCell>
                            <TableCell>
                              <Radio
                                size="small"
                                checked={isDefault}
                                onChange={() => handleSetDefault(rec)}
                                sx={{
                                  p: 0.5,
                                  color: "#c7d2fe",
                                  "&.Mui-checked": { color: PRIMARY_ORANGE },
                                }}
                              />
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
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => openEditForm(rec)}
                                sx={{
                                  minWidth: 0,
                                  px: 1.5,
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

        {/* Account Name Column Search Popover */}
        <Popover
          open={Boolean(searchAnchor)}
          anchorEl={searchAnchor}
          onClose={() => setSearchAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Box sx={{ p: 1.5, width: 230 }}>
            <TextField
              size="small"
              fullWidth
              autoFocus
              placeholder="Search account name"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText ? (
              <Button
                size="small"
                onClick={() => {
                  setSearchText("");
                  setSearchAnchor(null);
                }}
                sx={{ mt: 1, textTransform: "none", fontSize: 12 }}
              >
                Reset
              </Button>
            ) : null}
          </Box>
        </Popover>

        {/* Notifications */}
        <Snackbar
          open={Boolean(error || success)}
          autoHideDuration={4000}
          onClose={() => dispatch(clearAccountNotice())}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={error ? "error" : "success"}
            onClose={() => dispatch(clearAccountNotice())}
            variant="filled"
          >
            {error || success}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}