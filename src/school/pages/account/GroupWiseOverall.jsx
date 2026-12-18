import React, { useEffect, useState } from "react";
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
import { InboxOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearAccountNotice,
  fetchGroupWiseOverall,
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

export default function GroupWiseOverall() {
  const dispatch = useDispatch();
  const { overallSummaryOptions, records, summary, loading, error, success } = useSelector(
    (state) => state.account
  );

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
      fetchGroupWiseOverall({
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

  const rowsList = hasSearched && Array.isArray(records) ? records : [];
  const totals = hasSearched ? summary || {} : {};

  const handlePrint = () => {
    if (!rowsList.length) return;

    const bodyRows = rowsList
      .map(
        (r) => `<tr>
          <td>${escapeHtml(r.monthYear)}</td>
          <td class="num">${Number(r.income || 0)}</td>
          <td class="num">${Number(r.expense || 0)}</td>
          <td class="num">${Number(r.feeIncome || 0)}</td>
          <td class="num">${Number(r.inventoryIncome || 0)}</td>
          <td class="num">${Number(r.inventoryExpense || 0)}</td>
          <td class="num bold">${Number(r.balance || 0)}</td>
        </tr>`
      )
      .join("");

    const totalRow = `<tr class="total">
      <td>Total</td>
      <td class="num">${Number(totals.income || 0)}</td>
      <td class="num">${Number(totals.expense || 0)}</td>
      <td class="num">${Number(totals.feeIncome || 0)}</td>
      <td class="num">${Number(totals.inventoryIncome || 0)}</td>
      <td class="num">${Number(totals.inventoryExpense || 0)}</td>
      <td class="num">${Number(totals.balance || 0)}</td>
    </tr>`;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Overall Income Expense Group Wise</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 0; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #f05a28; padding-bottom: 6px; margin-bottom: 12px; }
    .title { font-size: 16px; font-weight: 700; color: #f05a28; margin: 0; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #c7d2fe; padding: 7px 10px; text-align: left; }
    th { background: #f3f4f6; font-weight: 700; }
    .num { text-align: right; }
    .bold { font-weight: 700; }
    .total td { background: #fff7ed; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">OVERALL INCOME EXPENSE GROUP WISE</h1>
    <div style="font-size:11px;color:#4b5563">Printed: ${escapeHtml(new Date().toLocaleString("en-IN"))}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Month Year</th>
        <th class="num">Income</th>
        <th class="num">Expense</th>
        <th class="num">Fee Income</th>
        <th class="num">Inventory Income</th>
        <th class="num">Inventory Expense</th>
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

  const categories = overallSummaryOptions?.categories || [];
  const classes = overallSummaryOptions?.classes || [];
  const sections = overallSummaryOptions?.sections || [];
  const sessions = overallSummaryOptions?.sessions || [];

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
            Group Wise Overall
          </Typography>
        </Breadcrumbs>

        <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", mb: 3, letterSpacing: 0.2 }}>
              OVERALL INCOME EXPENSE GROUP WISE
            </Typography>

            {/* Filter Form */}
            <Box component="form" onSubmit={handleSearch} sx={{ mb: 2.5 }}>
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
                  disabled={!rowsList.length}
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

            {/* Table */}
            <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                    {[
                      "Month Year",
                      "Income",
                      "Expense",
                      "Fee Income",
                      "Inventory Income",
                      "Inventory Expense",
                      "Balance",
                    ].map((col, idx, arr) => (
                      <TableCell
                        key={col}
                        sx={{
                          fontWeight: 600,
                          fontSize: 12.5,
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
                      <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : rowsList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    <>
                      {rowsList.map((row) => (
                        <TableRow key={row._id} hover>
                          <TableCell sx={{ fontSize: 12, color: "#111827", fontWeight: 500 }}>
                            {row.monthYear}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{Number(row.income || 0)}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{Number(row.expense || 0)}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{Number(row.feeIncome || 0)}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{Number(row.inventoryIncome || 0)}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{Number(row.inventoryExpense || 0)}</TableCell>
                          <TableCell sx={{ fontSize: 12, fontWeight: 600 }}>{Number(row.balance || 0)}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                        <TableCell />
                        <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>{Number(totals.income || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>{Number(totals.expense || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>{Number(totals.feeIncome || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>{Number(totals.inventoryIncome || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>{Number(totals.inventoryExpense || 0)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>{Number(totals.balance || 0)}</TableCell>
                      </TableRow>
                    </>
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