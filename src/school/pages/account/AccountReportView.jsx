import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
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
  IconButton,
  Link as MuiLink,
  MenuItem,
  Popover,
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
import {
  ArrowDownward,
  ArrowUpward,
  InboxOutlined,
  Search,
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import * as XLSX from "xlsx";
import { clearAccountNotice, fetchAccountReport } from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const PAYMENT_METHODS = ["Cash", "Online", "Cheque", "UPI"];

const formatDateDisplay = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB");
};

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

export default function AccountReportView({ resource, title, breadcrumbLabel, groupLabel }) {
  const dispatch = useDispatch();
  const { records, incomeReportCategories, loading, error, success } = useSelector((state) => state.account);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startFocused, setStartFocused] = useState(false);
  const [endFocused, setEndFocused] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [groupByCategory, setGroupByCategory] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [dateNotice, setDateNotice] = useState("");

  const [selectedIds, setSelectedIds] = useState([]);
  const [nameSearch, setNameSearch] = useState("");
  const [headSearch, setHeadSearch] = useState("");
  const [methodSearch, setMethodSearch] = useState("");
  const [nameAnchor, setNameAnchor] = useState(null);
  const [headAnchor, setHeadAnchor] = useState(null);
  const [methodAnchor, setMethodAnchor] = useState(null);
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchAccountReport({ resource, startDate, endDate, categoryId, paymentMethod, groupByCategory }));
    setSelectedIds([]);
  }, [dispatch, resource, groupByCategory]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!startDate || !endDate) {
      setDateNotice("Please select both Start date and End date");
      return;
    }
    setHasSearched(true);
    dispatch(fetchAccountReport({ resource, startDate, endDate, categoryId, paymentMethod, groupByCategory }));
    setSelectedIds([]);
  };

  const toggleSort = (field) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortField(null);
    }
  };

  const processedRecords = useMemo(() => {
    if (!hasSearched) return [];
    let list = Array.isArray(records) ? [...records] : [];

    if (!groupByCategory) {
      if (nameSearch.trim()) {
        const q = nameSearch.trim().toLowerCase();
        list = list.filter((r) => String(r.data?.sourceName || r.data?.name || "").toLowerCase().includes(q));
      }
      if (headSearch.trim()) {
        const q = headSearch.trim().toLowerCase();
        list = list.filter((r) => String(r.data?.accountHeadName || "").toLowerCase().includes(q));
      }
      if (methodSearch.trim()) {
        const q = methodSearch.trim().toLowerCase();
        list = list.filter((r) => String(r.data?.paymentMethod || "").toLowerCase().includes(q));
      }

      if (sortField) {
        list.sort((a, b) => {
          let valA = "";
          let valB = "";
          if (sortField === "name") {
            valA = String(a.data?.sourceName || a.data?.name || "").toLowerCase();
            valB = String(b.data?.sourceName || b.data?.name || "").toLowerCase();
          } else if (sortField === "accountHead") {
            valA = String(a.data?.accountHeadName || "").toLowerCase();
            valB = String(b.data?.accountHeadName || "").toLowerCase();
          } else if (sortField === "date") {
            valA = new Date(a.data?.date || a.createdAt || 0).getTime();
            valB = new Date(b.data?.date || b.createdAt || 0).getTime();
          }
          if (valA < valB) return sortDir === "asc" ? -1 : 1;
          if (valA > valB) return sortDir === "asc" ? 1 : -1;
          return 0;
        });
      }
    }

    return list;
  }, [hasSearched, records, groupByCategory, nameSearch, headSearch, methodSearch, sortField, sortDir]);

  const allSelected = processedRecords.length > 0 && selectedIds.length === processedRecords.length;

  const handleToggleAll = (checked) => {
    setSelectedIds(checked ? processedRecords.map((r) => r._id) : []);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleExportExcel = () => {
    const selectedRows = processedRecords.filter((r) => selectedIds.includes(r._id));
    if (!selectedRows.length) return;
    const rows = selectedRows.map((rec, idx) => {
      const d = rec.data || {};
      return {
        "S.no": idx + 1,
        Name: d.sourceName || d.name || "-",
        "Account Head": d.accountHeadName || "-",
        "Payment Method": d.paymentMethod || "-",
        Amount: Number(d.amount || 0),
        Date: formatDateDisplay(d.date || rec.createdAt),
        Description: d.description || "-",
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, title);
    XLSX.writeFile(workbook, `${resource}.xlsx`);
  };

  const handlePrint = () => {
    const selectedRows = processedRecords.filter((r) => selectedIds.includes(r._id));
    if (!selectedRows.length) return;

    const totalAmount = selectedRows.reduce(
      (sum, rec) => sum + Number(groupByCategory ? rec.totalAmount || 0 : rec.data?.amount || 0),
      0
    );

    const tableHeader = groupByCategory
      ? `<tr>
          <th>S.no</th>
          <th>Head</th>
          <th style="text-align:right">Entries</th>
          <th style="text-align:right">Total Amount</th>
        </tr>`
      : `<tr>
          <th>S.no</th>
          <th>Name</th>
          <th>Account Head</th>
          <th>Payment Method</th>
          <th style="text-align:right">Amount</th>
          <th>Date</th>
          <th>Description</th>
        </tr>`;

    const tableRows = selectedRows
      .map((rec, idx) => {
        if (groupByCategory) {
          return `<tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(rec.head || "-")}</td>
            <td style="text-align:right">${Number(rec.count || 0)}</td>
            <td style="text-align:right">₹ ${Number(rec.totalAmount || 0).toLocaleString("en-IN")}</td>
          </tr>`;
        }
        const d = rec.data || {};
        return `<tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(d.sourceName || d.name || "-")}</td>
          <td>${escapeHtml(d.accountHeadName || "-")}</td>
          <td>${escapeHtml(d.paymentMethod || "-")}</td>
          <td style="text-align:right">₹ ${Number(d.amount || 0).toLocaleString("en-IN")}</td>
          <td>${escapeHtml(formatDateDisplay(d.date || rec.createdAt))}</td>
          <td>${escapeHtml(d.description || "-")}</td>
        </tr>`;
      })
      .join("");

    const totalRow = groupByCategory
      ? `<tr class="total-row">
          <td colspan="3" style="text-align:right">Grand Total (${selectedRows.length} selected)</td>
          <td style="text-align:right">₹ ${totalAmount.toLocaleString("en-IN")}</td>
        </tr>`
      : `<tr class="total-row">
          <td colspan="4" style="text-align:right">Grand Total (${selectedRows.length} selected)</td>
          <td style="text-align:right">₹ ${totalAmount.toLocaleString("en-IN")}</td>
          <td colspan="2"></td>
        </tr>`;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 0; }
    .header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; border-bottom: 2px solid #f05a28; padding-bottom: 8px; }
    .title { font-size: 18px; font-weight: 700; color: #f05a28; margin: 0; }
    .meta { font-size: 12px; color: #4b5563; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #c7d2fe; padding: 7px 10px; text-align: left; }
    th { background: #f3f4f6; font-weight: 700; color: #1f2937; }
    .total-row td { background: #fff7ed; font-weight: 700; color: #111827; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">${escapeHtml(title)}</h1>
    <div class="meta">Selected Records: ${selectedRows.length} | Printed: ${escapeHtml(new Date().toLocaleString("en-IN"))}</div>
  </div>
  <table>
    <thead>${tableHeader}</thead>
    <tbody>${tableRows}${totalRow}</tbody>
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

  const renderSortIcon = (field) => {
    if (sortField !== field) return <UnfoldMore sx={{ fontSize: 14, color: "#9ca3af" }} />;
    return sortDir === "asc" ? (
      <ArrowUpward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
    ) : (
      <ArrowDownward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
    );
  };

  const categories = incomeReportCategories || [];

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
            {breadcrumbLabel}
          </Typography>
        </Breadcrumbs>

        {/* Main Card */}
        <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#4f46e5", mb: 2.5, letterSpacing: 0.2 }}>
              {title}
            </Typography>

            {/* Filter Row */}
            <Box component="form" onSubmit={handleSearch} sx={{ mb: 1.5 }}>
              <Stack direction="row" flexWrap="wrap" gap={1.75} alignItems="center">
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

                {/* Select Category (Dynamic from DB) */}
                <FormControl size="small" sx={{ minWidth: 230 }}>
                  <Select
                    displayEmpty
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    sx={{ height: 36, fontSize: 12 }}
                    renderValue={(selected) => {
                      if (!selected) {
                        return (
                          <Typography color="#9ca3af" fontSize={12}>
                            Select Category
                          </Typography>
                        );
                      }
                      return categories.find((c) => c._id === selected)?.name || selected;
                    }}
                  >
                    {categories.length === 0 ? (
                      <MenuItem disabled value="">
                        <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                          <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                          <Typography fontSize={12.5}>No Data</Typography>
                        </Stack>
                      </MenuItem>
                    ) : (
                      [
                        <MenuItem key="" value="">
                          All Categories
                        </MenuItem>,
                        ...categories.map((c) => (
                          <MenuItem key={c._id} value={c._id}>
                            {c.name}
                          </MenuItem>
                        )),
                      ]
                    )}
                  </Select>
                </FormControl>

                {/* Select Payment Method */}
                <FormControl size="small" sx={{ minWidth: 230 }}>
                  <Select
                    displayEmpty
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    sx={{ height: 36, fontSize: 12 }}
                    renderValue={(selected) =>
                      selected ? (
                        selected
                      ) : (
                        <Typography color="#9ca3af" fontSize={12}>
                          Select Payment Method
                        </Typography>
                      )
                    }
                  >
                    <MenuItem value="">All Payment Methods</MenuItem>
                    {PAYMENT_METHODS.map((m) => (
                      <MenuItem key={m} value={m}>
                        {m}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Search */}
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

            {/* Group By Checkbox & Print / Export Buttons */}
            <Box sx={{ mb: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={groupByCategory}
                    onChange={(e) => setGroupByCategory(e.target.checked)}
                    sx={{ color: "#c7d2fe", "&.Mui-checked": { color: PRIMARY_ORANGE } }}
                  />
                }
                label={<Typography fontSize={12}>{groupLabel}</Typography>}
              />
              <Stack direction="row" spacing={1.5} sx={{ mt: 0.5 }}>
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
                  Print Report
                </Button>
                {!groupByCategory ? (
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
                ) : null}
              </Stack>
            </Box>

            {/* Table */}
            <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  {groupByCategory ? (
                    <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                      <TableCell padding="checkbox" sx={{ borderRight: "1px solid #e0e7ff" }}>
                        <Checkbox
                          size="small"
                          checked={allSelected}
                          onChange={(e) => handleToggleAll(e.target.checked)}
                        />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff", width: 120 }}>
                        S.no
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4 }}>
                        Head
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                      <TableCell padding="checkbox" sx={{ borderRight: "1px solid #e0e7ff" }}>
                        <Checkbox
                          size="small"
                          checked={allSelected}
                          onChange={(e) => handleToggleAll(e.target.checked)}
                        />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff" }}>
                        S.no
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: "pointer" }} onClick={() => toggleSort("name")}>
                            <span>Name</span>
                            {renderSortIcon("name")}
                          </Stack>
                          <IconButton size="small" onClick={(e) => setNameAnchor(e.currentTarget)} sx={{ p: 0.25, color: nameSearch ? PRIMARY_ORANGE : "#9ca3af" }}>
                            <Search sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: "pointer" }} onClick={() => toggleSort("accountHead")}>
                            <span>Account Head</span>
                            {renderSortIcon("accountHead")}
                          </Stack>
                          <IconButton size="small" onClick={(e) => setHeadAnchor(e.currentTarget)} sx={{ p: 0.25, color: headSearch ? PRIMARY_ORANGE : "#9ca3af" }}>
                            <Search sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <span>Payment Method</span>
                          <IconButton size="small" onClick={(e) => setMethodAnchor(e.currentTarget)} sx={{ p: 0.25, color: methodSearch ? PRIMARY_ORANGE : "#9ca3af" }}>
                            <Search sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff" }}>
                        Amount
                      </TableCell>
                      <TableCell
                        onClick={() => toggleSort("date")}
                        sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff", cursor: "pointer" }}
                      >
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <span>Date</span>
                          {renderSortIcon("date")}
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4 }}>
                        Description
                      </TableCell>
                    </TableRow>
                  )}
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={groupByCategory ? 3 : 8} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : processedRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={groupByCategory ? 3 : 8} align="center" sx={{ py: 8 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : groupByCategory ? (
                    processedRecords.map((rec, idx) => (
                      <TableRow key={rec._id} hover>
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={selectedIds.includes(rec._id)}
                            onChange={() => handleToggleRow(rec._id)}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <span>{rec.head || "-"}</span>
                            <Typography fontSize={12.5} fontWeight={600} color="#059669">
                              ₹ {Number(rec.totalAmount || 0).toLocaleString("en-IN")} ({rec.count || 0})
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    processedRecords.map((rec, idx) => {
                      const d = rec.data || {};
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell padding="checkbox">
                            <Checkbox
                              size="small"
                              checked={selectedIds.includes(rec._id)}
                              onChange={() => handleToggleRow(rec._id)}
                            />
                          </TableCell>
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
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>
                            {d.description || "-"}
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

        {/* Column Search Popovers */}
        {[
          { anchor: nameAnchor, setAnchor: setNameAnchor, value: nameSearch, setValue: setNameSearch, placeholder: "Search name" },
          { anchor: headAnchor, setAnchor: setHeadAnchor, value: headSearch, setValue: setHeadSearch, placeholder: "Search account head" },
          { anchor: methodAnchor, setAnchor: setMethodAnchor, value: methodSearch, setValue: setMethodSearch, placeholder: "Search payment method" },
        ].map((pop, i) => (
          <Popover
            key={i}
            open={Boolean(pop.anchor)}
            anchorEl={pop.anchor}
            onClose={() => pop.setAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          >
            <Box sx={{ p: 1.5, width: 220 }}>
              <TextField
                size="small"
                fullWidth
                autoFocus
                placeholder={pop.placeholder}
                value={pop.value}
                onChange={(e) => pop.setValue(e.target.value)}
              />
              {pop.value ? (
                <Button
                  size="small"
                  onClick={() => {
                    pop.setValue("");
                    pop.setAnchor(null);
                  }}
                  sx={{ mt: 1, textTransform: "none", fontSize: 12 }}
                >
                  Reset
                </Button>
              ) : null}
            </Box>
          </Popover>
        ))}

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

AccountReportView.propTypes = {
  resource: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  breadcrumbLabel: PropTypes.string.isRequired,
  groupLabel: PropTypes.string.isRequired,
};