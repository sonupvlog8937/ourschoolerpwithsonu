import React, { useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControl,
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
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { InboxOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import * as XLSX from "xlsx";
import { clearAccountNotice, fetchDailyMonthlyReport } from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const escapeHtml = (val) =>
  String(val ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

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

export default function DailyMonthlyReport() {
  const dispatch = useDispatch();
  const { records, loading, error, success } = useSelector((state) => state.account);

  const [mode, setMode] = useState("daily"); // "daily" | "monthly"
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startFocused, setStartFocused] = useState(false);
  const [endFocused, setEndFocused] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [dateNotice, setDateNotice] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!startDate || !endDate) {
      setDateNotice("Please select both Start date and End date");
      return;
    }
    setHasSearched(true);
    dispatch(fetchDailyMonthlyReport({ mode, startDate, endDate }));
    setSelectedIds([]);
  };

  const rowsList = hasSearched && Array.isArray(records) ? records : [];
  const allSelected = rowsList.length > 0 && selectedIds.length === rowsList.length;

  const handleToggleAll = (checked) => {
    setSelectedIds(checked ? rowsList.map((r) => r._id) : []);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleExportExcel = () => {
    const selectedRows = rowsList.filter((r) => selectedIds.includes(r._id));
    if (!selectedRows.length) return;
    const rows = selectedRows.map((r, idx) => ({
      "S.no": idx + 1,
      Date: r.dateLabel || r._id,
      "Fee Income": Number(r.feeIncome || 0),
      "Registration Fee": Number(r.registrationFee || 0),
      "Inventory Income": Number(r.inventoryIncome || 0),
      "Other Income": Number(r.otherIncome || 0),
      "Total Income": Number(r.totalIncome || 0),
      Expense: Number(r.expense || 0),
      "Inventory Expense": Number(r.inventoryExpense || 0),
      "Total Expense": Number(r.totalExpense || 0),
      Balance: Number(r.balance || 0),
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Accounts Report");
    XLSX.writeFile(workbook, `${mode}-accounts-report.xlsx`);
  };

  const handlePrint = () => {
    const selectedRows = rowsList.filter((r) => selectedIds.includes(r._id));
    if (!selectedRows.length) return;

    const totals = selectedRows.reduce(
      (acc, r) => ({
        feeIncome: acc.feeIncome + Number(r.feeIncome || 0),
        registrationFee: acc.registrationFee + Number(r.registrationFee || 0),
        inventoryIncome: acc.inventoryIncome + Number(r.inventoryIncome || 0),
        otherIncome: acc.otherIncome + Number(r.otherIncome || 0),
        totalIncome: acc.totalIncome + Number(r.totalIncome || 0),
        expense: acc.expense + Number(r.expense || 0),
        inventoryExpense: acc.inventoryExpense + Number(r.inventoryExpense || 0),
        totalExpense: acc.totalExpense + Number(r.totalExpense || 0),
        balance: acc.balance + Number(r.balance || 0),
      }),
      {
        feeIncome: 0,
        registrationFee: 0,
        inventoryIncome: 0,
        otherIncome: 0,
        totalIncome: 0,
        expense: 0,
        inventoryExpense: 0,
        totalExpense: 0,
        balance: 0,
      }
    );

    const bodyRows = selectedRows
      .map(
        (r, idx) => `<tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(r.dateLabel || r._id)}</td>
          <td class="num">${Number(r.feeIncome || 0)}</td>
          <td class="num">${Number(r.registrationFee || 0)}</td>
          <td class="num">${Number(r.inventoryIncome || 0)}</td>
          <td class="num">${Number(r.otherIncome || 0)}</td>
          <td class="num bold">${Number(r.totalIncome || 0)}</td>
          <td class="num">${Number(r.expense || 0)}</td>
          <td class="num">${Number(r.inventoryExpense || 0)}</td>
          <td class="num bold">${Number(r.totalExpense || 0)}</td>
          <td class="num bold">${Number(r.balance || 0)}</td>
        </tr>`
      )
      .join("");

    const totalRow = `<tr class="total-row">
      <td colspan="2" class="num">Total (${selectedRows.length} selected)</td>
      <td class="num">${totals.feeIncome}</td>
      <td class="num">${totals.registrationFee}</td>
      <td class="num">${totals.inventoryIncome}</td>
      <td class="num">${totals.otherIncome}</td>
      <td class="num">${totals.totalIncome}</td>
      <td class="num">${totals.expense}</td>
      <td class="num">${totals.inventoryExpense}</td>
      <td class="num">${totals.totalExpense}</td>
      <td class="num">${totals.balance}</td>
    </tr>`;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Daily/Monthly Accounts Report</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 0; }
    .header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px; border-bottom: 2px solid #f05a28; padding-bottom: 6px; }
    .title { font-size: 16px; font-weight: 700; color: #f05a28; margin: 0; }
    .meta { font-size: 11px; color: #4b5563; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #c7d2fe; padding: 6px 7px; text-align: left; }
    th { background: #f3f4f6; font-weight: 700; color: #1f2937; }
    .num { text-align: right; }
    .bold { font-weight: 700; }
    .total-row td { background: #fff7ed; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">DAILY/MONTHLY ACCOUNTS REPORT (${mode === "monthly" ? "MONTHLY" : "DAILY"})</h1>
    <div class="meta">Selected: ${selectedRows.length} | Printed: ${escapeHtml(new Date().toLocaleString("en-IN"))}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.no</th>
        <th>Date</th>
        <th class="num">Fee Income</th>
        <th class="num">Registration Fee</th>
        <th class="num">Inventory Income</th>
        <th class="num">Other Income</th>
        <th class="num">Total Income</th>
        <th class="num">Expense</th>
        <th class="num">Inventory Expense</th>
        <th class="num">Total Expense</th>
        <th class="num">Balance</th>
      </tr>
    </thead>
    <tbody>${bodyRows}${totalRow}</tbody>
  </table>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1000);
    }, 250);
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
            Daily/Monthly Accounts Report
          </Typography>
        </Breadcrumbs>

        {/* Main Card */}
        <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", mb: 2.5, letterSpacing: 0.2 }}>
              DAILY/MONTHLY ACCOUNTS REPORT
            </Typography>

            {/* Filter Row */}
            <Box component="form" onSubmit={handleSearch} sx={{ mb: 1.5 }}>
              <Stack direction="row" flexWrap="wrap" gap={2} alignItems="center">
                <FormControl size="small" sx={{ minWidth: 190 }}>
                  <Select
                    value={mode}
                    onChange={(e) => {
                      setMode(e.target.value);
                      setHasSearched(false);
                      setSelectedIds([]);
                    }}
                    sx={{ height: 36, fontSize: 12 }}
                  >
                    <MenuItem value="daily">Daily Accounts</MenuItem>
                    <MenuItem value="monthly">Monthly Accounts</MenuItem>
                  </Select>
                </FormControl>

                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <TextField
                    size="small"
                    type={startFocused || startDate ? "date" : "text"}
                    placeholder="Start date"
                    value={startDate}
                    onFocus={() => setStartFocused(true)}
                    onBlur={() => setStartFocused(false)}
                    onChange={(e) => setStartDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{ width: 150, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12 } }}
                  />
                  <Typography color="#9ca3af" fontSize={12}>
                    ~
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
                    sx={{ width: 150, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12 } }}
                  />
                </Stack>

                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={loading}
                  sx={{
                    px: 2.5,
                    height: 36,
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

            {/* Action Buttons */}
            <Stack direction="row" spacing={1.5} sx={{ mb: 2 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={handlePrint}
                disabled={selectedIds.length === 0}
                sx={{
                  height: 32,
                  px: 2,
                  textTransform: "none",
                  fontSize: 12.5,
                  color: "#3730a3",
                  borderColor: "#c7d2fe",
                  backgroundColor: "#f9fafb",
                }}
              >
                Print
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={handleExportExcel}
                disabled={selectedIds.length === 0}
                sx={{
                  height: 32,
                  px: 2,
                  textTransform: "none",
                  fontSize: 12.5,
                  color: "#3730a3",
                  borderColor: "#c7d2fe",
                  backgroundColor: "#f9fafb",
                }}
              >
                Export to Excel
              </Button>
            </Stack>

            {/* Table */}
            <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                    <TableCell padding="checkbox" sx={{ borderRight: "1px solid #e0e7ff" }}>
                      <Checkbox
                        size="small"
                        checked={allSelected}
                        onChange={(e) => handleToggleAll(e.target.checked)}
                      />
                    </TableCell>
                    {[
                      "S.no",
                      "Date",
                      "Fee Income",
                      "Registration Fee",
                      "Inventory Income",
                      "Other Income",
                      "Total Income",
                      "Expense",
                      "Inventory Expense",
                      "Total Expense",
                      "Balance",
                    ].map((col, idx, arr) => (
                      <TableCell
                        key={col}
                        sx={{
                          fontWeight: 600,
                          fontSize: 12.5,
                          color: "#3730a3",
                          py: 1.4,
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
                      <TableCell colSpan={12} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : rowsList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={12} align="center" sx={{ py: 8 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    rowsList.map((row, idx) => (
                      <TableRow key={row._id} hover>
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={selectedIds.includes(row._id)}
                            onChange={() => handleToggleRow(row._id)}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#111827", whiteSpace: "nowrap" }}>
                          {row.dateLabel || row._id}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{Number(row.feeIncome || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{Number(row.registrationFee || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{Number(row.inventoryIncome || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{Number(row.otherIncome || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 600 }}>{Number(row.totalIncome || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{Number(row.expense || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{Number(row.inventoryExpense || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 600 }}>{Number(row.totalExpense || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 600 }}>{Number(row.balance || 0)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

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