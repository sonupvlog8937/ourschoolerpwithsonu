import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Link as MuiLink,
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
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import { clearInventoryNotice, fetchInventory } from "../../../state/inventorySlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const formatSlashDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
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
  "& .MuiButton-contained:not(.Mui-disabled):hover": { boxShadow: "0 3px 8px rgba(0,0,0,.18)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #eef2ff 0%, #ecfeff 100%)" },
  "& .MuiTableHead-root .MuiTableCell-root": {
    backgroundColor: "transparent",
    color: "#312e81",
    fontSize: 11.5,
    fontWeight: 600,
    borderBottom: "2px solid #c7d2fe",
    whiteSpace: "nowrap",
  },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 12, borderBottom: "1px solid #eef0f6" },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#f1f5ff" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #f05a28" };

export default function ReturnInvoice() {
  const dispatch = useDispatch();
  const { records, loading, error, success } = useSelector((state) => state.inventory);
  const authUser = useSelector((state) => state.auth?.user);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startDateFocused, setStartDateFocused] = useState(false);
  const [endDateFocused, setEndDateFocused] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [localError, setLocalError] = useState("");

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    setSelectedIds([]);
    dispatch(
      fetchInventory({
        resource: "return-invoice",
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      })
    );
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  const displayedRows = useMemo(() => {
    if (!hasSearched) return [];
    const normalized = (records || []).map((row) => {
      const d = row.data || row;
      return {
        _id: row._id,
        studentName: d.studentName || d.name || "",
        username: d.username || "",
        invoiceNo: d.invoiceNo || d.billNo || "",
        itemName: d.itemName || d.item || "",
        quantity: Number(d.quantity || 0),
        unitPrice: Number(d.unitPrice || 0),
        date: d.date || row.createdAt,
      };
    });

    if (!sortConfig.key) return normalized;

    const numericKeys = new Set(["invoiceNo", "quantity", "unitPrice"]);
    normalized.sort((a, b) => {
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
    return normalized;
  }, [hasSearched, records, sortConfig]);

  const allSelected =
    displayedRows.length > 0 && selectedIds.length === displayedRows.length;
  const someSelected =
    selectedIds.length > 0 && selectedIds.length < displayedRows.length;

  const handleToggleAll = (checked) => {
    if (checked) {
      setSelectedIds(displayedRows.map((r) => r._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedRows = useMemo(
    () => displayedRows.filter((r) => selectedIds.includes(r._id)),
    [displayedRows, selectedIds]
  );

  const handlePrint = () => {
    if (selectedRows.length === 0) return;
    const win = window.open("", "_blank", "width=1100,height=750");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print.");
      return;
    }

    const schoolName = authUser?.school_name || authUser?.name || "SCHOOL";
    const schoolAddress = authUser?.address || "";
    const schoolEmail = authUser?.email || "";
    const schoolPhone = authUser?.phone || authUser?.mobile || "";

    const rowsHtml = selectedRows
      .map(
        (row, idx) => `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${row.studentName || "-"}</td>
          <td>${row.username || "-"}</td>
          <td>${row.invoiceNo || "-"}</td>
          <td>${row.itemName || "-"}</td>
          <td style="text-align:right;">${row.quantity}</td>
          <td style="text-align:right;">${row.unitPrice}</td>
          <td>${formatSlashDate(row.date) || "-"}</td>
        </tr>
      `
      )
      .join("");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Return Invoice Report</title>
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            body { font-family: Arial, sans-serif; color: #111827; margin: 0; padding: 12px; }
            .school-header { text-align: center; margin-bottom: 10px; }
            .school-header h2 { margin: 0; font-size: 18px; }
            .school-header p { margin: 3px 0; font-size: 11.5px; color: #374151; }
            .report-title { text-align: center; font-size: 14px; font-weight: 700; margin: 10px 0 8px; }
            .date-row { display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 4px; }
            .print-date { font-size: 11.5px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
            th, td { border: 1px solid #d1d5db; padding: 6px 8px; }
            th { background: #10b981; color: #fff; font-weight: 700; text-align: left; }
            @media print {
              th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="school-header">
            <h2>${schoolName}</h2>
            ${schoolAddress ? `<p>${schoolAddress}</p>` : ""}
            ${schoolEmail ? `<p>Email: ${schoolEmail}</p>` : ""}
            ${schoolPhone ? `<p>Ph: ${schoolPhone}</p>` : ""}
          </div>
          <div class="report-title">Return Invoice Report</div>
          <div class="date-row">
            <span>From Date: ${startDate ? formatSlashDate(startDate) : "-"}</span>
            <span>To Date: ${endDate ? formatSlashDate(endDate) : "-"}</span>
          </div>
          <div class="print-date">Print Date: ${formatSlashDate(new Date())}</div>
          <table>
            <thead>
              <tr>
                <th style="text-align:center;">S. No.</th>
                <th>Name</th>
                <th>User Name</th>
                <th>Invoice No.</th>
                <th>Item</th>
                <th style="text-align:right;">Quantity</th>
                <th style="text-align:right;">Unit Price</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const handleExportExcel = () => {
    if (selectedRows.length === 0) return;
    const headers = [
      "S. No.",
      "Name",
      "User Name",
      "Invoice No.",
      "Item",
      "Quantity",
      "Unit Price",
      "Date",
    ];
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const csvRows = [
      headers.map(escapeCell).join(","),
      ...selectedRows.map((r, idx) =>
        [
          idx + 1,
          r.studentName || "",
          r.username || "",
          r.invoiceNo || "",
          r.itemName || "",
          r.quantity,
          r.unitPrice,
          formatSlashDate(r.date),
        ]
          .map(escapeCell)
          .join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `return-invoice-report-${new Date().toISOString().slice(0, 10)}.csv`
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

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#eef1f8", minHeight: "100%", ...PAGE_SX }}>
      <Breadcrumbs sx={{ mb: 2, fontSize: 12 }}>
        <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school">
          Home
        </MuiLink>
        <Typography color="text.primary" fontSize={12}>
          Return Invoice Report
        </Typography>
      </Breadcrumbs>

      <Card sx={{ borderTop: "3px solid #4f46e5", borderRadius: 0.5, boxShadow: "0 1px 3px rgba(15,23,42,.08)" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Typography sx={{ color: "#4f46e5", fontWeight: 600, fontSize: 14, mb: 2.5 }}>
            RETURN INVOICE REPORT
          </Typography>

          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "320px 280px" },
              gap: 2,
              mb: 1.5,
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #d9d9d9",
                borderRadius: 0.5,
                px: 1.25,
                bgcolor: "#fff",
                height: 36,
              }}
            >
              <TextField
                type={startDate || startDateFocused ? "date" : "text"}
                placeholder="Start date"
                variant="standard"
                value={startDate}
                onFocus={() => setStartDateFocused(true)}
                onBlur={() => setStartDateFocused(false)}
                onChange={(e) => setStartDate(e.target.value)}
                InputProps={{ disableUnderline: true }}
                inputProps={{ "aria-label": "Start date", style: { fontSize: 12 } }}
                sx={{ flex: 1 }}
              />
              <Typography sx={{ mx: 0.75, color: "#999", fontSize: 11.5 }}>~</Typography>
              <TextField
                type={endDate || endDateFocused ? "date" : "text"}
                placeholder="End date"
                variant="standard"
                value={endDate}
                onFocus={() => setEndDateFocused(true)}
                onBlur={() => setEndDateFocused(false)}
                onChange={(e) => setEndDate(e.target.value)}
                InputProps={{ disableUnderline: true }}
                inputProps={{ "aria-label": "End date", style: { fontSize: 12 } }}
                sx={{ flex: 1 }}
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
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

          <Stack direction="row" spacing={1.5} mb={2}>
            <Button
              variant="outlined"
              disabled={selectedRows.length === 0}
              onClick={handlePrint}
              sx={{
                textTransform: "none",
                fontSize: 12,
                px: 2,
                height: 34,
                borderColor: "#d9d9d9",
                color: selectedRows.length > 0 ? PRIMARY_ORANGE : "#9e9e9e",
              }}
            >
              Print
            </Button>
            <Button
              variant="outlined"
              disabled={selectedRows.length === 0}
              onClick={handleExportExcel}
              sx={{
                textTransform: "none",
                fontSize: 12,
                px: 2,
                height: 34,
                borderColor: "#d9d9d9",
                color: selectedRows.length > 0 ? "#16a34a" : "#9e9e9e",
              }}
            >
              Export to Excel
            </Button>
          </Stack>

          <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      disabled={displayedRows.length === 0}
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={(e) => handleToggleAll(e.target.checked)}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, whiteSpace: "nowrap" }}>
                    S. No.
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Name", "studentName")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("User Name", "username")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Invoice No.", "invoiceNo")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Item", "itemName")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Quantity</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Unit Price</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Date", "date")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                    </TableCell>
                  </TableRow>
                ) : displayedRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                      <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                      <Typography fontSize={12}>No Data</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  displayedRows.map((row, idx) => {
                    const checked = selectedIds.includes(row._id);
                    return (
                      <TableRow
                        key={row._id}
                        hover
                        selected={checked}
                        sx={{ "& td": { fontSize: 12, py: 0.9, whiteSpace: "nowrap" } }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={checked}
                            onChange={() => handleToggleRow(row._id)}
                          />
                        </TableCell>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{row.studentName || "-"}</TableCell>
                        <TableCell>{row.username || "-"}</TableCell>
                        <TableCell>{row.invoiceNo || "-"}</TableCell>
                        <TableCell>{row.itemName || "-"}</TableCell>
                        <TableCell>{row.quantity}</TableCell>
                        <TableCell>{row.unitPrice}</TableCell>
                        <TableCell>{formatSlashDate(row.date) || "-"}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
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