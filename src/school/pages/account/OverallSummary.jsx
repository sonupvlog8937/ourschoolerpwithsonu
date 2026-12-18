import React, { useEffect, useMemo, useState } from "react";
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
  FormControlLabel,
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
import { ArrowDownward, ArrowUpward, InboxOutlined, UnfoldMore } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  clearAccountNotice,
  fetchOverallSummary,
  fetchOverallSummaryOptions,
} from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const escapeHtml = (val) =>
  String(val ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const renderModeCell = (row) => {
  const cash = Number(row.cashAmount || 0);
  const online = Number(row.onlineAmount || 0);
  if (cash > 0 && online > 0) {
    return (
      <span>
        <Box component="span" sx={{ color: "#16a34a", fontWeight: 500 }}>
          Cash {cash}
        </Box>{" "}
        +{" "}
        <Box component="span" sx={{ color: "#2563eb", fontWeight: 500 }}>
          Online {online}
        </Box>
      </span>
    );
  }
  if (cash > 0) {
    return (
      <Box component="span" sx={{ color: "#16a34a", fontWeight: 500 }}>
        {row.mode || "Cash"}
      </Box>
    );
  }
  return (
    <Box component="span" sx={{ color: "#2563eb", fontWeight: 500 }}>
      {row.mode || "Online"}
    </Box>
  );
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

export default function OverallSummary() {
  const dispatch = useDispatch();
  const {
    overallSummaryOptions,
    overallSummaryData,
    overallSummaryTotals,
    loading,
    error,
    success,
  } = useSelector((state) => state.account);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startFocused, setStartFocused] = useState(false);
  const [endFocused, setEndFocused] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [session, setSession] = useState("");
  const [includeFee, setIncludeFee] = useState(true);
  const [includeInventory, setIncludeInventory] = useState(true);
  const [includeAccount, setIncludeAccount] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);
  const [dateNotice, setDateNotice] = useState("");

  const [incomeSort, setIncomeSort] = useState(null);
  const [expenseSort, setExpenseSort] = useState(null);

  useEffect(() => {
    dispatch(fetchOverallSummaryOptions());
  }, [dispatch]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!startDate || !endDate) {
      setDateNotice("Please select both Start date and End date");
      return;
    }
    setHasSearched(true);
    dispatch(
      fetchOverallSummary({
        startDate,
        endDate,
        categoryId,
        className,
        section,
        session,
        includeFee,
        includeInventory,
        includeAccount,
      })
    );
  };

  const incomeRows = useMemo(() => {
    if (!hasSearched) return [];
    const list = [...(overallSummaryData?.incomeRows || [])];
    if (incomeSort) {
      list.sort((a, b) => (incomeSort === "asc" ? a.amount - b.amount : b.amount - a.amount));
    }
    return list;
  }, [hasSearched, overallSummaryData, incomeSort]);

  const expenseRows = useMemo(() => {
    if (!hasSearched) return [];
    const list = [...(overallSummaryData?.expenseRows || [])];
    if (expenseSort) {
      list.sort((a, b) => (expenseSort === "asc" ? a.amount - b.amount : b.amount - a.amount));
    }
    return list;
  }, [hasSearched, overallSummaryData, expenseSort]);

  const totals = hasSearched
    ? overallSummaryTotals || {}
    : { totalIncome: 0, incomeCash: 0, incomeOnline: 0, totalExpense: 0, expenseCash: 0, expenseOnline: 0, totalBalance: 0 };

  const exportRowsToExcel = (rows, filename, sheetName) => {
    if (!rows.length) return;
    const sheetRows = rows.map((r, idx) => ({
      "S.no": idx + 1,
      Date: r.date || "-",
      Category: r.category || "-",
      "Sub Category": r.subCategory || "",
      Description: r.description || "",
      Type: r.type || "-",
      Mode: r.mode || "-",
      Amount: Number(r.amount || 0),
    }));
    const worksheet = XLSX.utils.json_to_sheet(sheetRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, filename);
  };

  const handlePrint = () => {
    if (!incomeRows.length && !expenseRows.length) return;

    const buildRowsHtml = (rows) =>
      rows
        .map(
          (r, idx) => `<tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(r.date)}</td>
            <td>${escapeHtml(r.category)}</td>
            <td>${escapeHtml(r.subCategory)}</td>
            <td>${escapeHtml(r.description)}</td>
            <td>${escapeHtml(r.type)}</td>
            <td>${escapeHtml(r.mode)}</td>
            <td class="num">${Number(r.amount || 0)}</td>
          </tr>`
        )
        .join("");

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Overall Accounts Summary</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 0; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #f05a28; padding-bottom: 6px; margin-bottom: 10px; }
    .title { font-size: 16px; font-weight: 700; color: #f05a28; margin: 0; }
    .kpis { display: flex; gap: 32px; margin-bottom: 14px; font-size: 13px; }
    .kpi strong { font-size: 16px; display: block; }
    h3 { font-size: 13px; margin: 14px 0 6px; color: #1f2937; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 12px; }
    th, td { border: 1px solid #c7d2fe; padding: 5px 7px; text-align: left; }
    th { background: #f3f4f6; font-weight: 700; }
    .num { text-align: right; }
    .total td { background: #fff7ed; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">OVERALL ACCOUNTS SUMMARY</h1>
    <div style="font-size:11px;color:#4b5563">Printed: ${escapeHtml(new Date().toLocaleString("en-IN"))}</div>
  </div>
  <div class="kpis">
    <div class="kpi"><strong>₹ ${Number(totals.totalIncome || 0).toLocaleString("en-IN")}</strong>Total Income</div>
    <div class="kpi"><strong>₹ ${Number(totals.totalExpense || 0).toLocaleString("en-IN")}</strong>Total Expense</div>
    <div class="kpi"><strong>₹ ${Number(totals.totalBalance || 0).toLocaleString("en-IN")}</strong>Total Balance</div>
  </div>
  <h3>INCOME REPORT</h3>
  <table>
    <thead><tr><th>S.no</th><th>Date</th><th>Category</th><th>Sub Category</th><th>Description</th><th>Type</th><th>Mode</th><th class="num">Amount</th></tr></thead>
    <tbody>
      ${buildRowsHtml(incomeRows)}
      <tr class="total"><td colspan="7" class="num">Total Income</td><td class="num">${Number(totals.totalIncome || 0)}</td></tr>
    </tbody>
  </table>
  <h3>EXPENSE REPORT</h3>
  <table>
    <thead><tr><th>S.no</th><th>Date</th><th>Category</th><th>Sub Category</th><th>Description</th><th>Type</th><th>Mode</th><th class="num">Amount</th></tr></thead>
    <tbody>
      ${buildRowsHtml(expenseRows)}
      <tr class="total"><td colspan="7" class="num">Total Expense</td><td class="num">${Number(totals.totalExpense || 0)}</td></tr>
    </tbody>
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

  const categories = overallSummaryOptions?.categories || [];
  const classes = overallSummaryOptions?.classes || [];
  const sections = overallSummaryOptions?.sections || [];
  const sessions = overallSummaryOptions?.sessions || [];

  const renderSortIcon = (dir) =>
    dir === "asc" ? (
      <ArrowUpward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
    ) : dir === "desc" ? (
      <ArrowDownward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
    ) : (
      <UnfoldMore sx={{ fontSize: 14, color: "#9ca3af" }} />
    );

  const renderReportTable = ({ rows, sortDir, onToggleSort, cashTotal, onlineTotal, grandTotal }) => (
    <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ backgroundColor: "#eef2ff" }}>
            {["S.no", "Date", "Category", "Sub Category", "Description", "Type", "Mode"].map((col) => (
              <TableCell
                key={col}
                sx={{ fontWeight: 600, fontSize: 12.5, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff" }}
              >
                {col}
              </TableCell>
            ))}
            <TableCell
              onClick={onToggleSort}
              sx={{ fontWeight: 600, fontSize: 12.5, color: "#3730a3", py: 1.4, cursor: "pointer", userSelect: "none" }}
            >
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <span>Amount</span>
                {renderSortIcon(sortDir)}
              </Stack>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                  <InboxOutlined sx={{ fontSize: 40, color: "#c7d2fe" }} />
                  <Typography fontSize={12} color="#9ca3af">
                    No Data
                  </Typography>
                </Stack>
              </TableCell>
            </TableRow>
          ) : (
            <>
              {rows.map((row, idx) => (
                <TableRow key={row._id} hover>
                  <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{idx + 1}</TableCell>
                  <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>{row.date || "-"}</TableCell>
                  <TableCell sx={{ fontSize: 12 }}>{row.category || "-"}</TableCell>
                  <TableCell sx={{ fontSize: 12 }}>{row.subCategory || ""}</TableCell>
                  <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{row.description || ""}</TableCell>
                  <TableCell sx={{ fontSize: 12 }}>{row.type || "-"}</TableCell>
                  <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>{renderModeCell(row)}</TableCell>
                  <TableCell sx={{ fontSize: 12, fontWeight: 500 }}>{Number(row.amount || 0)}</TableCell>
                </TableRow>
              ))}
              <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                <TableCell colSpan={6} />
                <TableCell sx={{ fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>
                  {cashTotal > 0 && onlineTotal > 0 ? (
                    <span>
                      <Box component="span" sx={{ color: "#16a34a" }}>Cash {cashTotal}</Box> +{" "}
                      <Box component="span" sx={{ color: "#2563eb" }}>Online {onlineTotal}</Box>
                    </span>
                  ) : cashTotal > 0 ? (
                    <Box component="span" sx={{ color: "#16a34a" }}>Cash {cashTotal}</Box>
                  ) : (
                    <Box component="span" sx={{ color: "#2563eb" }}>Online</Box>
                  )}
                </TableCell>
                <TableCell sx={{ fontSize: 12.5, fontWeight: 700, color: "#111827" }}>
                  {Number(grandTotal || 0)}
                </TableCell>
              </TableRow>
            </>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );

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
            Overall Accounts Summary
          </Typography>
        </Breadcrumbs>

        <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", mb: 3, letterSpacing: 0.2 }}>
              OVERALL ACCOUNTS SUMMARY
            </Typography>

            {/* Top 3 KPI Summary */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                gap: 3,
                textAlign: "center",
                mb: 3.5,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: 22, fontWeight: 600, color: "#1f2937" }}>
                  {Number(totals.totalIncome || 0)}
                </Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: PRIMARY_ORANGE }}>
                  Total Income
                </Typography>
                {hasSearched ? (
                  <Typography sx={{ fontSize: 12, color: "#4b5563", mt: 0.25 }}>
                    Cash ₹{Number(totals.incomeCash || 0).toLocaleString("en-IN")} | Online ₹
                    {Number(totals.incomeOnline || 0).toLocaleString("en-IN")}
                  </Typography>
                ) : null}
              </Box>

              <Box>
                <Typography sx={{ fontSize: 22, fontWeight: 600, color: "#1f2937" }}>
                  {Number(totals.totalExpense || 0)}
                </Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: PRIMARY_ORANGE }}>
                  Total Expense
                </Typography>
                {hasSearched ? (
                  <Typography sx={{ fontSize: 12, color: "#4b5563", mt: 0.25 }}>
                    Cash ₹{Number(totals.expenseCash || 0).toLocaleString("en-IN")} | Online ₹
                    {Number(totals.expenseOnline || 0).toLocaleString("en-IN")}
                  </Typography>
                ) : null}
              </Box>

              <Box>
                <Typography sx={{ fontSize: 22, fontWeight: 600, color: "#1f2937" }}>
                  {Number(totals.totalBalance || 0)}
                </Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: PRIMARY_ORANGE }}>
                  Total Balance
                </Typography>
              </Box>
            </Box>

            {/* Filter Form */}
            <Box component="form" onSubmit={handleSearch} sx={{ mb: 3 }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
                  gap: 2,
                  mb: 2,
                }}
              >
                {/* Start date ~ End date */}
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <TextField
                    size="small"
                    fullWidth
                    type={startFocused || startDate ? "date" : "text"}
                    placeholder="Start date"
                    value={startDate}
                    onFocus={() => setStartFocused(true)}
                    onBlur={() => setStartFocused(false)}
                    onChange={(e) => setStartDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{ "& .MuiOutlinedInput-root": { height: 36, fontSize: 12 } }}
                  />
                  <Typography color="#9ca3af" fontSize={12}>
                    ~
                  </Typography>
                  <TextField
                    size="small"
                    fullWidth
                    type={endFocused || endDate ? "date" : "text"}
                    placeholder="End date"
                    value={endDate}
                    onFocus={() => setEndFocused(true)}
                    onBlur={() => setEndFocused(false)}
                    onChange={(e) => setEndDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{ "& .MuiOutlinedInput-root": { height: 36, fontSize: 12 } }}
                  />
                </Stack>

                {/* Select Category */}
                <FormControl size="small" fullWidth>
                  <Select
                    displayEmpty
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    sx={{ height: 36, fontSize: 12 }}
                    renderValue={(selected) =>
                      selected ? (
                        categories.find((c) => c._id === selected)?.name || selected
                      ) : (
                        <Typography color="#9ca3af" fontSize={12}>
                          Select Category
                        </Typography>
                      )
                    }
                  >
                    <MenuItem value="">All Categories</MenuItem>
                    {categories.map((c) => (
                      <MenuItem key={c._id} value={c._id}>
                        {c.name} ({c.kind})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Class */}
                <FormControl size="small" fullWidth>
                  <Select
                    displayEmpty
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    sx={{ height: 36, fontSize: 12 }}
                    renderValue={(selected) =>
                      selected ? (
                        selected
                      ) : (
                        <Typography color="#9ca3af" fontSize={12}>
                          Class
                        </Typography>
                      )
                    }
                  >
                    <MenuItem value="">All Classes</MenuItem>
                    {classes.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Section */}
                <FormControl size="small" fullWidth>
                  <Select
                    displayEmpty
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    sx={{ height: 36, fontSize: 12 }}
                    renderValue={(selected) =>
                      selected ? (
                        selected
                      ) : (
                        <Typography color="#9ca3af" fontSize={12}>
                          Section
                        </Typography>
                      )
                    }
                  >
                    <MenuItem value="">All Sections</MenuItem>
                    {sections.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Session */}
                <FormControl size="small" fullWidth>
                  <Select
                    displayEmpty
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                    sx={{ height: 36, fontSize: 12 }}
                    renderValue={(selected) =>
                      selected ? (
                        selected
                      ) : (
                        <Typography color="#9ca3af" fontSize={12}>
                          Session
                        </Typography>
                      )
                    }
                  >
                    <MenuItem value="">All Sessions</MenuItem>
                    {sessions.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Checkboxes */}
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={includeFee}
                        onChange={(e) => setIncludeFee(e.target.checked)}
                        sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                      />
                    }
                    label={<Typography fontSize={12}>Fee</Typography>}
                  />
                </Box>

                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={includeInventory}
                        onChange={(e) => setIncludeInventory(e.target.checked)}
                        sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                      />
                    }
                    label={<Typography fontSize={12}>Inventory</Typography>}
                  />
                </Box>

                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={includeAccount}
                        onChange={(e) => setIncludeAccount(e.target.checked)}
                        sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                      />
                    }
                    label={<Typography fontSize={12}>Account</Typography>}
                  />
                </Box>
              </Box>

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Button
                  variant="contained"
                  size="small"
                  onClick={handlePrint}
                  disabled={!incomeRows.length && !expenseRows.length}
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
                  Print
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={loading}
                  sx={{
                    width: { xs: "auto", md: 260 },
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
                  {loading ? "Searching..." : "Search"}
                </Button>
              </Stack>
            </Box>

            {/* INCOME REPORT */}
            <Box sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#111827", mb: 1.25 }}>
                INCOME REPORT
              </Typography>
              <Button
                variant="contained"
                size="small"
                disabled={!incomeRows.length}
                onClick={() => exportRowsToExcel(incomeRows, "overall-income-report.xlsx", "Income Report")}
                sx={{
                  mb: 1.5,
                  px: 2,
                  height: 32,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 12.5,
                  borderRadius: 1,
                  backgroundColor: PRIMARY_ORANGE,
                  boxShadow: "none",
                  "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                }}
              >
                Export to Excel
              </Button>

              {renderReportTable({
                rows: incomeRows,
                sortDir: incomeSort,
                onToggleSort: () => setIncomeSort((p) => (p === null ? "asc" : p === "asc" ? "desc" : null)),
                cashTotal: totals.incomeCash || 0,
                onlineTotal: totals.incomeOnline || 0,
                grandTotal: totals.totalIncome || 0,
              })}
            </Box>

            {/* EXPENSE REPORT */}
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#111827", mb: 1.25 }}>
                EXPENSE REPORT
              </Typography>
              <Button
                variant="contained"
                size="small"
                disabled={!expenseRows.length}
                onClick={() => exportRowsToExcel(expenseRows, "overall-expense-report.xlsx", "Expense Report")}
                sx={{
                  mb: 1.5,
                  px: 2,
                  height: 32,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 12.5,
                  borderRadius: 1,
                  backgroundColor: PRIMARY_ORANGE,
                  boxShadow: "none",
                  "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                }}
              >
                Export to Excel
              </Button>

              {renderReportTable({
                rows: expenseRows,
                sortDir: expenseSort,
                onToggleSort: () => setExpenseSort((p) => (p === null ? "asc" : p === "asc" ? "desc" : null)),
                cashTotal: totals.expenseCash || 0,
                onlineTotal: totals.expenseOnline || 0,
                grandTotal: totals.totalExpense || 0,
              })}
            </Box>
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