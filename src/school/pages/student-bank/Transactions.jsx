import React, { useEffect, useState } from "react";
import {
  Alert, Box, Breadcrumbs, Button, Card, Chip, CircularProgress, InputAdornment,
  Link as MuiLink, MenuItem, Snackbar, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  AccountBalanceWalletOutlined, ArrowDownward, ArrowUpward, AssessmentOutlined,
  FileDownloadOutlined, GroupOutlined, InboxOutlined, Refresh, Search,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import * as XLSX from "xlsx";
import { clearStudentBankNotice, fetchTransactionReport } from "../../../state/studentBankSlice";

const PURPOSES = ["Top-up", "Fee payment", "Inventory purchase", "Manual debit", "Refund", "Adjustment"];
const PAYMENT_METHODS = ["Cash", "Online", "Cheque", "UPI"];
const COLUMNS = [
  "Txn No", "Username", "Name", "Type", "Purpose", "Amount", "Balance After",
  "Payment Method", "Reference / Linked", "Session", "By", "When",
];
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
      MuiTableCell: {
        styleOverrides: {
          root: { fontSize: 12, padding: "6px 10px", whiteSpace: "nowrap" },
          head: { color: "#fff", fontWeight: 600 },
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
    },
  });

const formatCurrency = (val) =>
  `₹ ${Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
};

const initialFilters = (session = "") => ({
  from: "", to: "", session, type: "", purpose: "", paymentMethod: "", search: "",
});

export default function Transactions() {
  const dispatch = useDispatch();
  const {
    transactionReport, transactionSummary, sessions, defaultSession, loadingReport, error, success,
  } = useSelector((state) => state.studentBank);

  const [filters, setFilters] = useState(() => initialFilters(""));

  useEffect(() => {
    dispatch(fetchTransactionReport({}));
  }, [dispatch]);

  useEffect(() => {
    if (defaultSession && !filters.session) {
      setFilters((prev) => ({ ...prev, session: defaultSession }));
    }
  }, [defaultSession, filters.session]);

  const handleApply = (e) => {
    if (e) e.preventDefault();
    dispatch(fetchTransactionReport(filters));
  };

  const handleReset = () => {
    const reset = initialFilters(defaultSession || "");
    setFilters(reset);
    dispatch(fetchTransactionReport(reset));
  };

  const handleExportExcel = () => {
    if (!transactionReport.length) return;
    const rows = transactionReport.map((tx) => ({
      "Txn No": tx.txnNo || "-",
      Username: tx.username || "-",
      Name: tx.name || "-",
      Type: tx.type || "-",
      Purpose: tx.purpose || "-",
      Amount: Number(tx.amount || 0),
      "Balance After": Number(tx.balanceAfter || 0),
      "Payment Method": tx.paymentMethod || "-",
      "Reference / Linked": tx.reference || "-",
      Session: tx.session || "-",
      By: tx.by || "-",
      When: formatDateTime(tx.when || tx.createdAt),
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), "Wallet Transactions");
    XLSX.writeFile(workbook, `wallet-transactions-${filters.session || "all"}.xlsx`);
  };

  const summary = transactionSummary || {};
  const cards = [
    { label: "Wallets", value: summary.totalWallets ?? 0, color: "#7c3aed", Icon: GroupOutlined },
    { label: "Balance held", value: formatCurrency(summary.balanceHeld), color: "#0284c7", Icon: AccountBalanceWalletOutlined },
    { label: "Credits", value: formatCurrency(summary.totalCredits), color: "#15803d", Icon: ArrowUpward },
    { label: "Debits", value: formatCurrency(summary.totalDebits), color: "#e11d48", Icon: ArrowDownward },
  ];

  // Filter field ke common props
  const field = (key, label, extra = {}) => ({
    label,
    value: filters[key],
    onChange: (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value })),
    ...extra,
  });

  const selectAll = {
    select: true,
    InputLabelProps: { shrink: true },
    SelectProps: { displayEmpty: true, notched: true },
  };

  const emptyRow = (content) => (
    <TableRow>
      <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 6 }}>{content}</TableCell>
    </TableRow>
  );

  return (
    <ThemeProvider theme={ui}>
      <Box sx={{ p: { xs: 1.5, md: 2.5 }, minHeight: "calc(100vh - 64px)", background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)" }}>
        <Breadcrumbs separator="/" sx={{ mb: 1.5, "&, & .MuiTypography-root": { fontSize: 12 } }}>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/dashboard">Home</MuiLink>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/fees/overview">Finance</MuiLink>
          <Typography>Student Bank</Typography>
          <Typography color="primary" fontWeight={600}>Transaction Report</Typography>
        </Breadcrumbs>

        {/* Header */}
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
          <Box sx={{ width: 34, height: 34, borderRadius: 1, backgroundImage: HEADER, color: "#fff", display: "grid", placeItems: "center" }}>
            <AssessmentOutlined sx={{ fontSize: 19 }} />
          </Box>
          <Box>
            <Typography fontSize={15} fontWeight={700} color="primary.dark">Wallet Transaction Report</Typography>
            <Typography fontSize={11.5} color="text.secondary">Overview of all wallet transactions</Typography>
          </Box>
        </Stack>

        {/* Summary */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 1.25, mb: 1.5 }}>
          {cards.map(({ label, value, color, Icon }) => (
            <Box key={label} sx={{ bgcolor: color, color: "#fff", borderRadius: 1, px: 1.75, py: 1.25 }}>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Icon sx={{ fontSize: 14 }} />
                <Typography fontSize={11.5}>{label}</Typography>
              </Stack>
              <Typography fontSize={17} fontWeight={700}>{value}</Typography>
            </Box>
          ))}
        </Box>

        <Card elevation={0} sx={{ p: { xs: 1.5, md: 2 }, borderTop: "3px solid #7c3aed", boxShadow: "0 4px 18px rgba(79,70,229,0.08)" }}>
          {/* Filters */}
          <Box component="form" onSubmit={handleApply} sx={{ mb: 1.5 }}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)", xl: "repeat(7, 1fr)" }, gap: 1.25, pt: 0.5 }}>
              <TextField type="date" InputLabelProps={{ shrink: true }} {...field("from", "From")} />
              <TextField type="date" InputLabelProps={{ shrink: true }} {...field("to", "To")} />
              <TextField {...selectAll} {...field("session", "Session")}>
                <MenuItem value="All">All Sessions</MenuItem>
                {sessions.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
              </TextField>
              <TextField {...selectAll} {...field("type", "Type")}>
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="Credit" sx={{ color: "#15803d" }}>Credit</MenuItem>
                <MenuItem value="Debit" sx={{ color: "#e11d48" }}>Debit</MenuItem>
              </TextField>
              <TextField {...selectAll} {...field("purpose", "Purpose")}>
                <MenuItem value="">All Purposes</MenuItem>
                {PURPOSES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </TextField>
              <TextField {...selectAll} {...field("paymentMethod", "Pay Method")}>
                <MenuItem value="">All Methods</MenuItem>
                {PAYMENT_METHODS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </TextField>
              <TextField
                {...field("search", "Search")}
                placeholder="Txn / username"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end"><Search sx={{ fontSize: 16, color: "#7c3aed" }} /></InputAdornment>
                  ),
                }}
              />
            </Box>

            <Stack direction="row" flexWrap="wrap" justifyContent="flex-end" gap={1} sx={{ mt: 1.25 }}>
              <Button
                variant="contained"
                color="success"
                startIcon={<FileDownloadOutlined />}
                onClick={handleExportExcel}
                disabled={!transactionReport.length || loadingReport}
                sx={{ mr: "auto" }}
              >
                Export to Excel
              </Button>
              <Button variant="outlined" startIcon={<Refresh />} onClick={handleReset} disabled={loadingReport}>Reset</Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<Search />}
                disabled={loadingReport}
                sx={{ backgroundImage: ACTION, "&:hover": { filter: "brightness(1.08)" }, "&.Mui-disabled": { opacity: 0.6, color: "#fff" } }}
              >
                Apply
              </Button>
            </Stack>
          </Box>

          <Typography fontSize={11.5} color="text.secondary" mb={0.75}>
            {transactionReport.length} transaction(s)
          </Typography>

          <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1, maxHeight: "62vh" }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  {COLUMNS.map((col) => (
                    <TableCell key={col} align={col === "Amount" || col === "Balance After" ? "right" : "left"} sx={{ bgcolor: "#4f46e5" }}>
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingReport
                  ? emptyRow(<CircularProgress size={26} />)
                  : transactionReport.length === 0
                  ? emptyRow(
                      <Stack alignItems="center" spacing={0.75} color="#818cf8">
                        <InboxOutlined sx={{ fontSize: 38 }} />
                        <Typography fontSize={12.5}>No transactions found. Change the filters or press Reset.</Typography>
                      </Stack>
                    )
                  : transactionReport.map((tx) => {
                      const isCredit = tx.type !== "Debit";
                      return (
                        <TableRow key={tx._id} hover>
                          <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{tx.txnNo}</TableCell>
                          <TableCell>{tx.username || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{tx.name || "-"}</TableCell>
                          <TableCell>
                            <Chip size="small" label={tx.type || "Credit"} sx={{ bgcolor: isCredit ? "#dcfce7" : "#ffe4e6", color: isCredit ? "#166534" : "#9f1239" }} />
                          </TableCell>
                          <TableCell>{tx.purpose || "-"}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: isCredit ? "#15803d" : "#e11d48" }}>
                            {isCredit ? "+" : "-"}{formatCurrency(tx.amount)}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(tx.balanceAfter)}</TableCell>
                          <TableCell>{tx.paymentMethod || "-"}</TableCell>
                          <TableCell>{tx.reference || "-"}</TableCell>
                          <TableCell>{tx.session || "-"}</TableCell>
                          <TableCell>{tx.by || "-"}</TableCell>
                          <TableCell>{formatDateTime(tx.when || tx.createdAt)}</TableCell>
                        </TableRow>
                      );
                    })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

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