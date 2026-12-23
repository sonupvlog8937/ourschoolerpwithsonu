import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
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
import {
  ArrowDownward,
  ArrowUpward,
  InboxOutlined,
  Print as PrintIcon,
  Search as SearchIcon,
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearInventoryNotice,
  fetchItemReceiveSellReport,
} from "../../../state/inventorySlice";
import { fetchSchoolData } from "../../../state/schoolSlice";

const PRIMARY_ORANGE = "#6d28d9";
const PRIMARY_ORANGE_HOVER = "#5b21b6";

const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatSlashDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatPrettyDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

// ---- UI theme (compact fonts, small radius, multi-colour accents) ----
const PAGE_SX = {
  fontSize: 12,
  "& .MuiOutlinedInput-root": {
    fontSize: 12,
    borderRadius: "3px",
    backgroundColor: "#fff",
    transition: "box-shadow .18s ease, border-color .18s ease",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#818cf8" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(79,70,229,.14)" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#4f46e5", borderWidth: 1 },
  },
  "& .MuiInputBase-input": { fontSize: 12 },
  "& .MuiInputBase-input::placeholder": { fontSize: 12, opacity: 0.6 },
  "& .MuiSelect-select": { fontSize: 12 },
  "& .MuiFormHelperText-root": { fontSize: 11, marginLeft: "2px" },
  "& .MuiButton-root": { borderRadius: "3px", transition: "all .16s ease" },
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #6d28d9 0%, #2563eb 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #5b21b6 0%, #1d4ed8 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #6d28d9 0%, #0ea5e9 100%) !important" },
  "& .MuiTableHead-root .MuiTableCell-root": {
    backgroundColor: "transparent !important",
    color: "#ffffff !important",
    fontSize: 11.5,
    fontWeight: 700,
    borderBottom: "none",
    whiteSpace: "nowrap",
  },
  "& .MuiTableHead-root .MuiTableCell-root svg": { color: "#ffffff !important" },
  "& .MuiTableHead-root .MuiCheckbox-root": { color: "#ffffff !important" },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 12, borderBottom: "1px solid #eef0f6" },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f5f3ff" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#f5f3ff", filter: "brightness(0.98)" },
  "& .MuiDivider-root": { borderColor: "#e2e8f0" },
  "& .MuiChip-root": { borderRadius: "3px", fontSize: 11 },
  "& .MuiPaginationItem-root": { borderRadius: "3px", fontSize: 11.5, transition: "all .15s ease" },
  "& .MuiSwitch-root .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#10b981", opacity: 1 },
  "& .MuiAlert-root": { borderRadius: "3px", fontSize: 12 },
  "& .MuiBreadcrumbs-root": { fontSize: 12 },
  "& .MuiBreadcrumbs-li a": { color: "#0284c7" },
  "& .MuiBreadcrumbs-li:last-of-type .MuiTypography-root": { color: "#4f46e5", fontWeight: 600 },
  "& .MuiDialogTitle-root": { fontSize: 14, fontWeight: 600, color: "#1e1b4b" },
  "& .MuiDialogActions-root": { backgroundColor: "#f8fafc", borderTop: "1px solid #e2e8f0" },
};
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #6d28d9" };

export default function ItemReceiveSell() {
  const dispatch = useDispatch();
  const { itemReceiveSellReport, itemReceiveSellLoading, error, success } = useSelector(
    (state) => state.inventory
  );
  const authUser = useSelector((state) => state.auth?.user);
  const schoolData = useSelector((state) => state.school?.data);

  useEffect(() => {
    if (!schoolData) {
      dispatch(fetchSchoolData());
    }
  }, [dispatch, schoolData]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [transactionType, setTransactionType] = useState("Sell");
  const [startDateFocused, setStartDateFocused] = useState(false);
  const [endDateFocused, setEndDateFocused] = useState(false);

  const [activeTab, setActiveTab] = useState("detailed"); // "detailed" | "summary"
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [localError, setLocalError] = useState("");

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    setSelectedIds([]);
    dispatch(fetchItemReceiveSellReport({ startDate, endDate, transactionType }));
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  const detailedRows = useMemo(() => {
    if (!hasSearched) return [];
    const list = [...(itemReceiveSellReport?.detailed || [])];
    if (!sortConfig.key) return list;

    const numericKeys = new Set(["invoiceNo", "quantity", "unitPrice", "totalValue"]);
    list.sort((a, b) => {
      const av = a[sortConfig.key];
      const bv = b[sortConfig.key];
      if (numericKeys.has(sortConfig.key)) {
        const na = Number(av) || 0;
        const nb = Number(bv) || 0;
        return sortConfig.direction === "asc" ? na - nb : nb - na;
      }
      const sa = String(av ?? "").toLowerCase();
      const sb = String(bv ?? "").toLowerCase();
      if (sa < sb) return sortConfig.direction === "asc" ? -1 : 1;
      if (sa > sb) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [hasSearched, itemReceiveSellReport, sortConfig]);

  const summaryRows = useMemo(
    () => (hasSearched ? itemReceiveSellReport?.itemSummary || [] : []),
    [hasSearched, itemReceiveSellReport]
  );

  const grandTotal = itemReceiveSellReport?.grandTotal || {
    totalQuantity: 0,
    totalValue: 0,
    recordCount: 0,
  };

  const allSelected =
    detailedRows.length > 0 && selectedIds.length === detailedRows.length;
  const someSelected =
    selectedIds.length > 0 && selectedIds.length < detailedRows.length;

  const handleToggleAll = (checked) => {
    setSelectedIds(checked ? detailedRows.map((r) => r._id) : []);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedDetailedRows = useMemo(
    () => detailedRows.filter((r) => selectedIds.includes(r._id)),
    [detailedRows, selectedIds]
  );

  const canExportOrPrint =
    activeTab === "detailed"
      ? selectedDetailedRows.length > 0
      : hasSearched && summaryRows.length > 0;

  const valueColumnTitle =
    transactionType === "Purchase"
      ? "Total Purchase Value"
      : transactionType === "Return"
      ? "Total Return Value"
      : "Total Sell Value";

  const handlePrint = () => {
    if (!canExportOrPrint) return;
    const win = window.open("", "_blank", "width=1100,height=750");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print.");
      return;
    }

    const s = schoolData || authUser || {};
    const schoolName = s.school_name || s.name || "SCHOOL";
    const schoolAddress = String(s.address || "").trim();
    const schoolEmail = s.email || "";
    const schoolPhone = s.phone || s.officeNo || s.helpNo || s.mobile || "";
    const schoolLogo = s.school_image || authUser?.image_url || "";
    const contactLine = [
      schoolPhone ? `Ph: ${escapeHtml(schoolPhone)}` : "",
      schoolEmail ? `Email: ${escapeHtml(schoolEmail)}` : "",
    ]
      .filter(Boolean)
      .join(" &nbsp;|&nbsp; ");

    const tableHtml =
      activeTab === "detailed"
        ? `
        <table>
          <thead>
            <tr>
              <th style="text-align:center;">S. No.</th>
              <th>Invoice No.</th>
              <th>Item</th>
              <th style="text-align:right;">Quantity</th>
              <th style="text-align:right;">Unit Price</th>
              <th style="text-align:right;">${escapeHtml(valueColumnTitle)}</th>
              <th>Date</th>
              <th>Created By</th>
            </tr>
          </thead>
          <tbody>
            ${selectedDetailedRows
              .map(
                (r, idx) => `
              <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td>${escapeHtml(r.invoiceNo || "-")}</td>
                <td>${escapeHtml(r.itemName || "-")}</td>
                <td style="text-align:right;">${r.quantity}</td>
                <td style="text-align:right;">${Number(r.unitPrice || 0).toFixed(2)}</td>
                <td style="text-align:right;">₹ ${Number(r.totalValue || 0).toFixed(2)}</td>
                <td>${escapeHtml(formatSlashDate(r.date) || "-")}</td>
                <td>${escapeHtml(r.createdBy || "-")}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`
        : `
        <table>
          <thead>
            <tr>
              <th style="text-align:center;">S. No.</th>
              <th>Item</th>
              <th style="text-align:right;">Total Quantity</th>
              <th style="text-align:right;">Transactions</th>
              <th style="text-align:right;">Total Value</th>
            </tr>
          </thead>
          <tbody>
            ${summaryRows
              .map(
                (r, idx) => `
              <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td>${escapeHtml(r.itemName || "-")}</td>
                <td style="text-align:right;">${r.totalQuantity}</td>
                <td style="text-align:right;">${r.transactions}</td>
                <td style="text-align:right;">₹ ${Number(r.totalValue || 0).toFixed(2)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`;

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Item Receive Sell Report</title>
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: Arial, sans-serif; color: #111827; margin: 0; padding: 12px; }
            .school-header {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 14px;
              border-bottom: 2.5px solid #eab308;
              padding-bottom: 10px;
              margin-bottom: 10px;
            }
            .school-logo {
              width: 58px;
              height: 58px;
              object-fit: contain;
              border-radius: 6px;
              flex-shrink: 0;
            }
            .school-info { text-align: center; }
            .school-header h2 { margin: 0; font-size: 20px; color: #eab308; letter-spacing: 0.4px; text-transform: uppercase; }
            .school-header p { margin: 3px 0 0; font-size: 11.5px; color: #374151; }
            .school-header .contact { font-size: 11px; color: #4b5563; font-weight: 600; margin-top: 3px; }
            .report-title { text-align: center; font-size: 14px; font-weight: 700; margin: 8px 0 8px; color: #0f172a; }
            .date-row { display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
            th, td { border: 1px solid #d1d5db; padding: 6px 8px; }
            th { background: #eab308; color: #111827; font-weight: 700; text-align: left; }
            tr:nth-child(even) td { background: #fefce8; }
          </style>
        </head>
        <body>
          <div class="school-header">
            ${schoolLogo ? `<img class="school-logo" src="${escapeHtml(schoolLogo)}" alt="School Logo" />` : ""}
            <div class="school-info">
              <h2>${escapeHtml(schoolName)}</h2>
              ${schoolAddress ? `<p>${escapeHtml(schoolAddress)}</p>` : ""}
              ${contactLine ? `<p class="contact">${contactLine}</p>` : ""}
            </div>
          </div>
          <div class="report-title">Item Receive Sell Report (${escapeHtml(transactionType)} - ${
      activeTab === "detailed" ? "Detailed" : "Item-wise Summary"
    })</div>
          <div class="date-row">
            <span>From Date: ${startDate ? formatSlashDate(startDate) : "-"} | To Date: ${
      endDate ? formatSlashDate(endDate) : "-"
    }</span>
            <span>Print Date: ${formatSlashDate(new Date())}</span>
          </div>
          ${tableHtml}
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 450);
  };

  const handleExportExcel = () => {
    if (!canExportOrPrint) return;
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

    const headers =
      activeTab === "detailed"
        ? ["S. No.", "Invoice No.", "Item", "Quantity", "Unit Price", valueColumnTitle, "Date", "Created By"]
        : ["S. No.", "Item", "Total Quantity", "Transactions", "Total Value"];

    const dataRows =
      activeTab === "detailed"
        ? selectedDetailedRows.map((r, idx) => [
            idx + 1,
            r.invoiceNo || "",
            r.itemName || "",
            r.quantity,
            r.unitPrice,
            r.totalValue,
            formatSlashDate(r.date),
            r.createdBy || "",
          ])
        : summaryRows.map((r, idx) => [
            idx + 1,
            r.itemName || "",
            r.totalQuantity,
            r.transactions,
            r.totalValue,
          ]);

    const csvRows = [
      headers.map(escapeCell).join(","),
      ...dataRows.map((row) => row.map(escapeCell).join(",")),
    ];

    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `item-receive-sell-${transactionType.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderSortHeader = (label, key) => {
    const active = sortConfig.key === key;
    return (
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.3}
        onClick={() => handleSort(key)}
        sx={{ cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
      >
        <span>{label}</span>
        {active ? (
          sortConfig.direction === "asc" ? (
            <ArrowUpward sx={{ fontSize: 12, color: PRIMARY_ORANGE }} />
          ) : (
            <ArrowDownward sx={{ fontSize: 12, color: PRIMARY_ORANGE }} />
          )
        ) : (
          <UnfoldMore sx={{ fontSize: 12, color: "#bfbfbf" }} />
        )}
      </Stack>
    );
  };

  const dateRangeLabel =
    startDate || endDate
      ? `${startDate ? formatPrettyDate(startDate) : "..."} – ${
          endDate ? formatPrettyDate(endDate) : "..."
        }`
      : "All Dates";

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, background: "linear-gradient(135deg, #f5f3ff 0%, #eef2ff 55%, #ecfeff 100%)", minHeight: "100%", ...PAGE_SX }}>

      <Card sx={{ borderTop: "3px solid #4f46e5", borderRadius: 0.5, boxShadow: "0 1px 3px rgba(15,23,42,.08)" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Typography sx={{ color: "#4f46e5", fontWeight: 600, fontSize: 14, mb: 2 }}>
            ITEM RECEIVE SELL REPORT
          </Typography>

          {/* Filter Row */}
          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "360px 250px 120px" },
              gap: 1.5,
              mb: 2.5,
              alignItems: "end",
            }}
          >
            <Box>
              <Typography fontSize={11.5} fontWeight={500} color="text.secondary" mb={0.75}>
                Date Range
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <TextField
                  size="small"
                  type="date"
                  label="Start Date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    "aria-label": "Start Date",
                    onClick: (e) => {
                      try { e.currentTarget.showPicker?.(); } catch {}
                    },
                    style: { fontSize: 12, cursor: "pointer" },
                  }}
                  sx={{ flex: 1, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12, cursor: "pointer" } }}
                />
                <Typography sx={{ color: "#999", fontSize: 11.5 }}>~</Typography>
                <TextField
                  size="small"
                  type="date"
                  label="End Date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    "aria-label": "End Date",
                    min: startDate || undefined,
                    onClick: (e) => {
                      try { e.currentTarget.showPicker?.(); } catch {}
                    },
                    style: { fontSize: 12, cursor: "pointer" },
                  }}
                  sx={{ flex: 1, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12, cursor: "pointer" } }}
                />
              </Box>
            </Box>

            <Box>
              <Typography fontSize={11.5} fontWeight={500} color="text.secondary" mb={0.5}>
                Transaction Type
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={transactionType}
                  onChange={(e) => {
                    setTransactionType(e.target.value);
                    setSelectedIds([]);
                  }}
                  sx={{ height: 36, fontSize: 12 }}
                >
                  <MenuItem value="Sell">Sell</MenuItem>
                  <MenuItem value="Purchase">Purchase</MenuItem>
                  <MenuItem value="Return">Return</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Button
              type="submit"
              variant="contained"
              startIcon={<SearchIcon sx={{ fontSize: 14 }} />}
              sx={{
                bgcolor: PRIMARY_ORANGE,
                "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                height: 36,
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
                boxShadow: "none",
              }}
            >
              Search
            </Button>
          </Box>

          {/* Sub-tabs + Print / Export row */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            mb={2}
          >
            <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap">
              <Stack
                direction="row"
                sx={{ border: "1px solid #d9d9d9", borderRadius: 0.5, overflow: "hidden" }}
              >
                <Button
                  size="small"
                  onClick={() => setActiveTab("detailed")}
                  sx={{
                    borderRadius: 0,
                    textTransform: "none",
                    fontSize: 12,
                    px: 2,
                    height: 34,
                    bgcolor: activeTab === "detailed" ? PRIMARY_ORANGE : "#fff",
                    color: activeTab === "detailed" ? "#fff" : "#555",
                    "&:hover": {
                      bgcolor: activeTab === "detailed" ? PRIMARY_ORANGE_HOVER : "#f5f5f5",
                    },
                  }}
                >
                  Detailed
                </Button>
                <Button
                  size="small"
                  onClick={() => setActiveTab("summary")}
                  sx={{
                    borderRadius: 0,
                    textTransform: "none",
                    fontSize: 12,
                    px: 2,
                    height: 34,
                    bgcolor: activeTab === "summary" ? PRIMARY_ORANGE : "#fff",
                    color: activeTab === "summary" ? "#fff" : "#555",
                    "&:hover": {
                      bgcolor: activeTab === "summary" ? PRIMARY_ORANGE_HOVER : "#f5f5f5",
                    },
                  }}
                >
                  Item-wise Summary
                </Button>
              </Stack>

              {hasSearched && (
                <Typography fontSize={12} color="text.secondary">
                  <strong>{transactionType}</strong> &nbsp;·&nbsp; {dateRangeLabel} &nbsp;·&nbsp;{" "}
                  {grandTotal.recordCount ?? 0} records
                </Typography>
              )}
            </Stack>

            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<PrintIcon sx={{ fontSize: 13.5 }} />}
                disabled={!canExportOrPrint}
                onClick={handlePrint}
                sx={{
                  textTransform: "none",
                  fontSize: 12,
                  height: 34,
                  borderColor: "#d9d9d9",
                  color: canExportOrPrint ? PRIMARY_ORANGE : "#9e9e9e",
                }}
              >
                Print
              </Button>
              <Button
                variant="outlined"
                disabled={!canExportOrPrint}
                onClick={handleExportExcel}
                sx={{
                  textTransform: "none",
                  fontSize: 12,
                  height: 34,
                  borderColor: "#d9d9d9",
                  color: canExportOrPrint ? "#16a34a" : "#9e9e9e",
                }}
              >
                Export to Excel
              </Button>
            </Stack>
          </Stack>

          {/* Report Table */}
          {activeTab === "detailed" ? (
            <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        disabled={detailedRows.length === 0}
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={(e) => handleToggleAll(e.target.checked)}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>S. No.</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                      {renderSortHeader("Invoice No.", "invoiceNo")}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                      {renderSortHeader("Item", "itemName")}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Quantity</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Unit Price</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                      {valueColumnTitle}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                      {renderSortHeader("Date", "date")}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Created By</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemReceiveSellLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                        <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                      </TableCell>
                    </TableRow>
                  ) : !hasSearched ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                        <SearchIcon sx={{ fontSize: 36, color: "#cfd8dc", mb: 0.75 }} />
                        <Typography fontSize={12.5} fontWeight={500} color="#6b7280">
                          No report generated yet
                        </Typography>
                        <Typography fontSize={11.5} color="#9ca3af">
                          Choose a date range and transaction type, then click Search.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    <>
                      {detailedRows.map((row, idx) => {
                        const checked = selectedIds.includes(row._id);
                        return (
                          <TableRow
                            key={row._id}
                            hover
                            selected={checked}
                            sx={{ "& td": { fontSize: 12, py: 0.9 } }}
                          >
                            <TableCell padding="checkbox">
                              <Checkbox
                                size="small"
                                checked={checked}
                                onChange={() => handleToggleRow(row._id)}
                              />
                            </TableCell>
                            <TableCell>{idx + 1}</TableCell>
                            <TableCell>{row.invoiceNo || "-"}</TableCell>
                            <TableCell>{row.itemName || "-"}</TableCell>
                            <TableCell>{row.quantity}</TableCell>
                            <TableCell>{Number(row.unitPrice || 0).toFixed(2)}</TableCell>
                            <TableCell>₹ {Number(row.totalValue || 0).toFixed(2)}</TableCell>
                            <TableCell>{formatSlashDate(row.date) || "-"}</TableCell>
                            <TableCell>{row.createdBy || "-"}</TableCell>
                          </TableRow>
                        );
                      })}
                      <TableRow sx={{ bgcolor: "#fafafa" }}>
                        <TableCell padding="checkbox">
                          <Checkbox size="small" disabled />
                        </TableCell>
                        <TableCell />
                        <TableCell />
                        <TableCell sx={{ fontWeight: 700, fontSize: 12 }}>Grand Total</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#7c3aed" }}>
                          {grandTotal.totalQuantity ?? 0}
                        </TableCell>
                        <TableCell />
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#16a34a" }}>
                          ₹ {Number(grandTotal.totalValue || 0).toFixed(2)}
                        </TableCell>
                        <TableCell />
                        <TableCell />
                      </TableRow>
                    </>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>S. No.</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Item</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, textAlign: "right" }}>
                      Total Quantity
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, textAlign: "right" }}>
                      Transactions
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, textAlign: "right" }}>
                      Total Value
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemReceiveSellLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                        <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                      </TableCell>
                    </TableRow>
                  ) : !hasSearched ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                        <SearchIcon sx={{ fontSize: 36, color: "#cfd8dc", mb: 0.75 }} />
                        <Typography fontSize={12.5} fontWeight={500} color="#6b7280">
                          No report generated yet
                        </Typography>
                        <Typography fontSize={11.5} color="#9ca3af">
                          Choose a date range and transaction type, then click Search.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : summaryRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                        <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                        <Typography fontSize={12.5} fontWeight={500} color="#6b7280">
                          No records found
                        </Typography>
                        <Typography fontSize={11.5} color="#9ca3af">
                          Try a different date range or transaction type.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    <>
                      {summaryRows.map((row, idx) => (
                        <TableRow key={row.itemName || idx} hover sx={{ "& td": { fontSize: 12, py: 0.9 } }}>
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell>{row.itemName}</TableCell>
                          <TableCell align="right">{row.totalQuantity}</TableCell>
                          <TableCell align="right">{row.transactions}</TableCell>
                          <TableCell align="right">
                            ₹ {Number(row.totalValue || 0).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow sx={{ bgcolor: "#fafafa" }}>
                        <TableCell />
                        <TableCell sx={{ fontWeight: 700, fontSize: 12 }}>Grand Total</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: 12, color: "#7c3aed" }}>
                          {grandTotal.totalQuantity ?? 0}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: 12 }}>
                          {grandTotal.recordCount ?? 0}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: 12, color: "#16a34a" }}>
                          ₹ {Number(grandTotal.totalValue || 0).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    </>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error || localError || success)}
        autoHideDuration={4000}
        onClose={() => {
          setLocalError("");
          dispatch(clearInventoryNotice());
        }}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error || localError ? "error" : "success"}
          onClose={() => {
            setLocalError("");
            dispatch(clearInventoryNotice());
          }}
        >
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}