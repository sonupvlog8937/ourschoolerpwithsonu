import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Autocomplete, Box, Breadcrumbs, Button, Card, Chip, CircularProgress, Dialog,
  DialogActions, DialogContent, DialogTitle, IconButton, InputAdornment, Link as MuiLink,
  MenuItem, Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  Add, ArrowDownward, ArrowUpward, Close, DeleteOutline, InboxOutlined, ReceiptLong,
  Refresh, Search, ToggleOffOutlined, ToggleOnOutlined, UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearStudentBankNotice, clearStudentOptions, clearWalletTransactions, creditStudentWallet,
  deleteStudentBank, fetchStudentBank, fetchWalletTransactions, searchWalletStudents,
  updateWalletStatus,
} from "../../../state/studentBankSlice";

const PURPOSES = ["Top-up", "Refund", "Adjustment"];
const PAYMENT_METHODS = ["Cash", "Online", "Cheque", "UPI"];
const QUICK_AMOUNTS = [100, 500, 1000, 2000];
const HEADER = "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)";
const ACTION = "linear-gradient(90deg, #f05a28, #db2777)";

const ui = (outer) =>
  createTheme(outer, {
    shape: { borderRadius: 3 },
    palette: { primary: { main: "#4f46e5", light: "#818cf8", dark: "#3730a3" } },
    typography: { body1: { fontSize: "0.8125rem" }, body2: { fontSize: "0.75rem" } },
    components: {
      MuiTextField: { defaultProps: { size: "small" } },
      MuiOutlinedInput: { styleOverrides: { root: { fontSize: 12.5, backgroundColor: "#fff" } } },
      MuiInputLabel: { styleOverrides: { root: { fontSize: 12.5 } } },
      MuiMenuItem: { styleOverrides: { root: { fontSize: 12.5 } } },
      MuiButton: { styleOverrides: { root: { textTransform: "none", fontSize: 12, fontWeight: 600 } } },
      MuiToggleButton: { styleOverrides: { root: { textTransform: "none", fontSize: 12, padding: "5px 12px" } } },
      MuiTableCell: {
        styleOverrides: {
          root: { fontSize: 12, padding: "6px 10px" },
          head: { color: "#fff", fontWeight: 600, whiteSpace: "nowrap" },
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
      MuiChip: { styleOverrides: { root: { borderRadius: 3, fontSize: 11, height: 20 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 6 } } },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            display: "flex", alignItems: "center", justifyContent: "space-between",
            backgroundImage: HEADER, color: "#fff", fontSize: 14, padding: "10px 16px",
          },
        },
      },
    },
  });

const actionSx = {
  backgroundImage: ACTION,
  boxShadow: "none",
  "&:hover": { filter: "brightness(1.08)", backgroundImage: ACTION },
};

const iconSx = (color) => ({
  color,
  bgcolor: `${color}18`,
  borderRadius: 1,
  transition: "transform .15s",
  "&:hover": { bgcolor: `${color}30`, transform: "translateY(-2px)" },
});

const formatCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
};

const initialFormState = {
  student: null,
  amount: "",
  purpose: "Top-up",
  paymentMethod: "",
  referenceNo: "",
  description: "",
};

export default function Wallets() {
  const dispatch = useDispatch();
  const {
    records, loading, saving, error, success, studentOptions, searchingStudents,
    walletTransactions, loadingTransactions,
  } = useSelector((state) => state.studentBank);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [balanceSort, setBalanceSort] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [studentQuery, setStudentQuery] = useState("");
  const [ledgerWallet, setLedgerWallet] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchStudentBank({ resource: "wallets" }));
  }, [dispatch]);

  useEffect(() => {
    if (!modalOpen) return;
    const trimmed = studentQuery.trim();
    if (trimmed.length < 2) {
      dispatch(clearStudentOptions());
      return;
    }
    const timer = setTimeout(() => dispatch(searchWalletStudents(trimmed)), 250);
    return () => clearTimeout(timer);
  }, [dispatch, modalOpen, studentQuery]);

  const allWallets = Array.isArray(records) ? records : [];

  const filteredWallets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    let list = Array.isArray(records) ? [...records] : [];

    if (q) {
      list = list.filter((item) =>
        [
          item.username || item.data?.username,
          item.name || item.data?.studentName,
          item.admissionNo || item.data?.admissionNo,
        ].some((v) => String(v || "").toLowerCase().includes(q))
      );
    }
    if (statusFilter !== "All") {
      list = list.filter((item) => (item.status || "Active") === statusFilter);
    }
    if (balanceSort) {
      list.sort((a, b) => {
        const diff = Number(a.balance || 0) - Number(b.balance || 0);
        return balanceSort === "asc" ? diff : -diff;
      });
    }
    return list;
  }, [records, searchTerm, statusFilter, balanceSort]);

  const stats = [
    { label: "Total wallets", value: allWallets.length, color: "#7c3aed" },
    { label: "Total balance", value: formatCurrency(allWallets.reduce((s, w) => s + Number(w.balance || 0), 0)), color: "#0284c7" },
    { label: "Active", value: allWallets.filter((w) => (w.status || "Active") === "Active").length, color: "#15803d" },
    { label: "Inactive", value: allWallets.filter((w) => w.status === "Inactive").length, color: "#e11d48" },
  ];

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleBalanceSort = () =>
    setBalanceSort((prev) => (prev === null ? "asc" : prev === "asc" ? "desc" : null));

  const openAddMoneyModal = (wallet = null) => {
    setFormErrors({});
    if (wallet && (wallet.studentId || wallet.student?._id)) {
      setForm({
        ...initialFormState,
        student: {
          _id: wallet.studentId || wallet.student?._id || wallet.student,
          username: wallet.username || wallet.data?.username || "",
          name: wallet.name || wallet.data?.studentName || "",
          className: wallet.className || wallet.data?.className || "",
          walletBalance: wallet.balance || 0,
        },
      });
    } else {
      setForm(initialFormState);
    }
    setStudentQuery("");
    setModalOpen(true);
  };

  const closeAddMoneyModal = () => {
    if (saving) return;
    setModalOpen(false);
    setFormErrors({});
  };

  const validateForm = () => {
    const next = {};
    const amt = Number(form.amount);
    if (!form.student?._id) next.student = "Please select a student";
    if (!form.amount || !Number.isFinite(amt) || amt <= 0) next.amount = "Enter a valid amount greater than 0";
    if (!form.purpose) next.purpose = "Purpose is required";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleCreditSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const result = await dispatch(
      creditStudentWallet({
        studentId: form.student._id,
        amount: Number(form.amount),
        purpose: form.purpose,
        paymentMethod: form.paymentMethod || "",
        referenceNo: form.referenceNo.trim(),
        description: form.description.trim(),
      })
    );
    if (creditStudentWallet.fulfilled.match(result)) {
      setModalOpen(false);
      setForm(initialFormState);
    }
  };

  const openLedgerModal = (wallet) => {
    setLedgerWallet(wallet);
    dispatch(fetchWalletTransactions(wallet._id));
  };

  const closeLedgerModal = () => {
    setLedgerWallet(null);
    dispatch(clearWalletTransactions());
  };

  const handleToggleStatus = (wallet) =>
    dispatch(updateWalletStatus({ id: wallet._id, status: wallet.status === "Active" ? "Inactive" : "Active" }));

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteStudentBank({ resource: "wallets", id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const emptyRow = (content) => (
    <TableRow>
      <TableCell colSpan={6} align="center" sx={{ py: 6 }}>{content}</TableCell>
    </TableRow>
  );

  return (
    <ThemeProvider theme={ui}>
      <Box sx={{ p: { xs: 1.5, md: 2.5 }, minHeight: "calc(100vh - 64px)", background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)" }}>
        <Breadcrumbs separator="/" sx={{ mb: 1.5, "&, & .MuiTypography-root": { fontSize: 12 } }}>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/dashboard">Home</MuiLink>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/fees/overview">Finance</MuiLink>
          <Typography>Student Bank</Typography>
          <Typography color="primary" fontWeight={600}>Wallets</Typography>
        </Breadcrumbs>

        {/* Summary */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 1.25, mb: 1.5 }}>
          {stats.map((s) => (
            <Box key={s.label} sx={{ bgcolor: s.color, color: "#fff", borderRadius: 1, px: 1.75, py: 1.25 }}>
              <Typography fontSize={11.5}>{s.label}</Typography>
              <Typography fontSize={17} fontWeight={700}>{s.value}</Typography>
            </Box>
          ))}
        </Box>

        <Card elevation={0} sx={{ p: { xs: 1.5, md: 2 }, borderTop: "3px solid #7c3aed", boxShadow: "0 4px 18px rgba(79,70,229,0.08)" }}>
          {/* Toolbar */}
          <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Typography fontSize={15} fontWeight={700} color="primary.dark" sx={{ mr: "auto" }}>Student Wallets</Typography>
            <TextField
              placeholder="Search username / name / adm no"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ width: { xs: "100%", sm: 250 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><Search sx={{ fontSize: 16, color: "#7c3aed" }} /></InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <IconButton size="small" onClick={() => setSearchTerm("")} aria-label="Clear search"><Close sx={{ fontSize: 14 }} /></IconButton>
                ) : null,
              }}
            />
            <ToggleButtonGroup size="small" exclusive color="primary" value={statusFilter} onChange={(_, v) => v && setStatusFilter(v)}>
              {["All", "Active", "Inactive"].map((v) => <ToggleButton key={v} value={v}>{v}</ToggleButton>)}
            </ToggleButtonGroup>
            <Button variant="outlined" startIcon={<Refresh />} disabled={loading} onClick={() => dispatch(fetchStudentBank({ resource: "wallets", search: searchTerm }))}>
              Refresh
            </Button>
            <Button variant="contained" startIcon={<Add />} onClick={() => openAddMoneyModal(null)} sx={actionSx}>
              Add Money
            </Button>
          </Stack>

          <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundImage: HEADER }}>
                  <TableCell>Username</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell align="right" onClick={toggleBalanceSort} sx={{ cursor: "pointer", userSelect: "none" }}>
                    <Stack direction="row" alignItems="center" justifyContent="flex-end" gap={0.5}>
                      Balance
                      {balanceSort === "asc" ? <ArrowUpward sx={{ fontSize: 13 }} /> : balanceSort === "desc" ? <ArrowDownward sx={{ fontSize: 13 }} /> : <UnfoldMore sx={{ fontSize: 14 }} />}
                    </Stack>
                  </TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Last Updated</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading
                  ? emptyRow(<CircularProgress size={26} />)
                  : filteredWallets.length === 0
                  ? emptyRow(
                      <Stack alignItems="center" spacing={0.75} color="#818cf8">
                        <InboxOutlined sx={{ fontSize: 38 }} />
                        <Typography fontSize={12.5}>No wallets found. Change the filter or add money to a student.</Typography>
                      </Stack>
                    )
                  : filteredWallets.map((wallet) => {
                      const isActive = wallet.status === "Active";
                      return (
                        <TableRow key={wallet._id} hover>
                          <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{wallet.username || wallet.data?.username || "-"}</TableCell>
                          <TableCell>
                            <Typography fontSize={12} fontWeight={600}>{wallet.name || wallet.data?.studentName || "-"}</Typography>
                            {wallet.className ? (
                              <Typography fontSize={11} color="text.secondary">
                                {wallet.className}{wallet.section ? ` - ${wallet.section}` : ""}
                              </Typography>
                            ) : null}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: Number(wallet.balance) > 0 ? "#15803d" : "#e11d48" }}>
                            {formatCurrency(wallet.balance)}
                          </TableCell>
                          <TableCell>
                            <Chip size="small" label={wallet.status || "Active"} sx={{ bgcolor: isActive ? "#dcfce7" : "#ffe4e6", color: isActive ? "#166534" : "#9f1239" }} />
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {formatDateTime(wallet.lastUpdated || wallet.updatedAt || wallet.createdAt)}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5}>
                              <Tooltip title="Add Money">
                                <IconButton size="small" sx={iconSx("#f05a28")} onClick={() => openAddMoneyModal(wallet)}><Add fontSize="small" /></IconButton>
                              </Tooltip>
                              <Tooltip title="View Ledger">
                                <IconButton size="small" sx={iconSx("#4f46e5")} onClick={() => openLedgerModal(wallet)}><ReceiptLong fontSize="small" /></IconButton>
                              </Tooltip>
                              <Tooltip title={isActive ? "Deactivate Wallet" : "Activate Wallet"}>
                                <IconButton size="small" sx={iconSx(isActive ? "#15803d" : "#64748b")} onClick={() => handleToggleStatus(wallet)}>
                                  {isActive ? <ToggleOnOutlined fontSize="small" /> : <ToggleOffOutlined fontSize="small" />}
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Wallet">
                                <IconButton size="small" sx={iconSx("#e11d48")} onClick={() => setDeleteTarget(wallet)}><DeleteOutline fontSize="small" /></IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        {/* Add Money Modal */}
        <Dialog open={modalOpen} onClose={closeAddMoneyModal} fullWidth maxWidth="sm">
          <DialogTitle>
            Add Money to Student Wallet
            <IconButton size="small" onClick={closeAddMoneyModal} disabled={saving} sx={{ color: "#fff" }}><Close fontSize="small" /></IconButton>
          </DialogTitle>
          <form onSubmit={handleCreditSubmit}>
            <DialogContent sx={{ pt: "16px !important" }}>
              <Stack spacing={1.75}>
                <Autocomplete
                  options={studentQuery.trim().length >= 2 ? studentOptions : []}
                  loading={studentQuery.trim().length >= 2 && searchingStudents}
                  noOptionsText={studentQuery.trim().length < 2 ? "Type at least 2 characters" : searchingStudents ? "Searching..." : "No students found"}
                  value={form.student}
                  onChange={(_, value) => setField("student", value)}
                  onInputChange={(_, value, reason) => {
                    if (reason === "input" || reason === "clear") setStudentQuery(value);
                  }}
                  isOptionEqualToValue={(option, value) => option._id === value._id}
                  getOptionLabel={(o) =>
                    o ? `${o.username || o.admissionNo || ""} — ${o.name || ""}${o.className ? ` (${o.className})` : ""}` : ""
                  }
                  filterOptions={(x) => x}
                  renderOption={(props, o) => (
                    <Box component="li" {...props} key={o._id}>
                      <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center">
                        <Box>
                          <Typography fontSize={12.5} fontWeight={600}>{o.name} ({o.username || o.admissionNo})</Typography>
                          {o.className ? (
                            <Typography fontSize={11} color="text.secondary">Class: {o.className} {o.section ? `- ${o.section}` : ""}</Typography>
                          ) : null}
                        </Box>
                        <Typography fontSize={12} fontWeight={700} color="#15803d">{formatCurrency(o.walletBalance)}</Typography>
                      </Stack>
                    </Box>
                  )}
                  renderInput={(params) => (
                    <TextField {...params} label="Student *" placeholder="Type username or name" error={Boolean(formErrors.student)} helperText={formErrors.student} />
                  )}
                />

                <Box>
                  <TextField
                    fullWidth
                    label="Amount (₹) *"
                    type="number"
                    inputProps={{ min: 0.01, step: "any" }}
                    value={form.amount}
                    onChange={(e) => setField("amount", e.target.value)}
                    error={Boolean(formErrors.amount)}
                    helperText={formErrors.amount}
                  />
                  <Stack direction="row" gap={0.75} mt={0.75}>
                    {QUICK_AMOUNTS.map((a) => (
                      <Chip key={a} label={`₹${a}`} onClick={() => setField("amount", String(a))} color="primary" variant={Number(form.amount) === a ? "filled" : "outlined"} />
                    ))}
                  </Stack>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.75 }}>
                  <TextField select label="Purpose *" value={form.purpose} onChange={(e) => setField("purpose", e.target.value)} error={Boolean(formErrors.purpose)} helperText={formErrors.purpose}>
                    {PURPOSES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                  </TextField>
                  <TextField select label="Payment Method" value={form.paymentMethod} onChange={(e) => setField("paymentMethod", e.target.value)} helperText="How the money arrived. Wallet is excluded.">
                    {PAYMENT_METHODS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                  </TextField>
                </Box>

                <TextField label="Reference No." placeholder="Receipt no, txn id (optional)" value={form.referenceNo} onChange={(e) => setField("referenceNo", e.target.value)} />
                <TextField label="Description" multiline rows={2} placeholder="Optional note for the ledger" value={form.description} onChange={(e) => setField("description", e.target.value)} />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button variant="outlined" onClick={closeAddMoneyModal} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={saving} sx={actionSx}>
                {saving ? "Crediting..." : "Credit"}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* Ledger Modal */}
        <Dialog open={Boolean(ledgerWallet)} onClose={closeLedgerModal} fullWidth maxWidth="md">
          <DialogTitle>
            <Box>
              <Typography fontWeight={700} fontSize={14}>Wallet Ledger — {ledgerWallet?.name || ledgerWallet?.username}</Typography>
              <Typography fontSize={11.5}>
                Username: {ledgerWallet?.username || "-"} | Current Balance: <strong>{formatCurrency(ledgerWallet?.balance)}</strong>
              </Typography>
            </Box>
            <IconButton size="small" onClick={closeLedgerModal} sx={{ color: "#fff" }}><Close fontSize="small" /></IconButton>
          </DialogTitle>
          <DialogContent sx={{ p: 0 }}>
            {loadingTransactions ? (
              <Box sx={{ display: "grid", placeItems: "center", py: 5 }}><CircularProgress size={24} /></Box>
            ) : walletTransactions.length === 0 ? (
              <Typography sx={{ py: 5, textAlign: "center" }} color="text.secondary">No transactions found for this wallet.</Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#4338ca" }}>
                      {["Date", "Type", "Purpose", "Method", "Reference No.", "Amount", "Balance After", "Description"].map((h) => (
                        <TableCell key={h}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {walletTransactions.map((tx) => {
                      const d = tx.data || {};
                      const isCredit = d.type !== "Debit";
                      return (
                        <TableRow key={tx._id} hover>
                          <TableCell>{formatDateTime(d.date || tx.createdAt)}</TableCell>
                          <TableCell><Chip size="small" label={d.type || "Credit"} color={isCredit ? "success" : "error"} variant="outlined" /></TableCell>
                          <TableCell>{d.purpose || "-"}</TableCell>
                          <TableCell>{d.paymentMethod || "-"}</TableCell>
                          <TableCell>{d.referenceNo || d.reference || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: isCredit ? "#15803d" : "#e11d48", whiteSpace: "nowrap" }}>
                            {isCredit ? "+" : "-"}{formatCurrency(d.amount)}
                          </TableCell>
                          <TableCell>{d.balanceAfter !== undefined ? formatCurrency(d.balanceAfter) : "-"}</TableCell>
                          <TableCell>{d.description || "-"}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
          <DialogActions><Button onClick={closeLedgerModal}>Close</Button></DialogActions>
        </Dialog>

        {/* Delete Confirmation */}
        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle>Delete Student Wallet?</DialogTitle>
          <DialogContent sx={{ pt: "16px !important" }}>
            <Typography fontSize={12.5}>
              Are you sure you want to remove the wallet for <strong>{deleteTarget?.name || deleteTarget?.username}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, pb: 2 }}>
            <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirm}>Delete</Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={Boolean(error || success)}
          autoHideDuration={4000}
          onClose={() => dispatch(clearStudentBankNotice())}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert severity={error ? "error" : "success"} variant="filled" onClose={() => dispatch(clearStudentBankNotice())}>
            {error || success}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}