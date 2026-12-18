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
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearInventoryNotice,
  clearSellCollectionReport,
  fetchSellCollectionReport,
  fetchSellOptions,
} from "../../../state/inventorySlice";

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

const emptyFilters = () => ({
  startDate: "",
  endDate: "",
  username: "",
  className: "",
  section: "",
  rollNo: "",
  admissionNo: "",
  studentName: "",
});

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

export default function SellCollection() {
  const dispatch = useDispatch();
  const {
    sellOptions,
    sellCollectionRecords,
    sellCollectionSummary,
    sellCollectionLoading,
    error,
    success,
  } = useSelector((state) => state.inventory);
  const authUser = useSelector((state) => state.auth?.user);

  const [filters, setFilters] = useState(emptyFilters);
  const [startDateFocused, setStartDateFocused] = useState(false);
  const [endDateFocused, setEndDateFocused] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [localError, setLocalError] = useState("");

  const classesList = useMemo(() => sellOptions?.classes || [], [sellOptions]);
  const sectionsList = useMemo(() => sellOptions?.sections || [], [sellOptions]);

  useEffect(() => {
    dispatch(fetchSellOptions());
    dispatch(clearSellCollectionReport());
  }, [dispatch]);

  const handleSearch = async () => {
    setHasSearched(true);
    setSelectedIds([]);
    await dispatch(fetchSellCollectionReport(filters));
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
    const list = [...(sellCollectionRecords || [])];
    if (!sortConfig.key) return list;

    const numericKeys = new Set(["billNo", "totalAmount", "paidAmount", "balance", "rollNumber"]);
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
  }, [hasSearched, sellCollectionRecords, sortConfig]);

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
    const win = window.open("", "_blank", "width=1150,height=750");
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
          <td>${row.className || "-"}</td>
          <td>${row.section || "-"}</td>
          <td>${row.rollNumber || "-"}</td>
          <td>${row.admissionNo || "-"}</td>
          <td>${row.fatherName || "-"}</td>
          <td>${row.contact || "-"}</td>
          <td>${row.billNo || "-"}</td>
          <td>${row.collectedBy || "Admin"}</td>
          <td>${formatSlashDate(row.date) || "-"}</td>
          <td>${row.paymentMethod || "-"}</td>
          <td style="text-align:right;">${Number(row.totalAmount || 0)}</td>
          <td style="text-align:right;">${Number(row.paidAmount || 0)}</td>
          <td style="text-align:right;">${Number(row.balance || 0)}</td>
        </tr>
      `
      )
      .join("");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Sell Collection Report</title>
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            body { font-family: Arial, sans-serif; color: #111827; margin: 0; padding: 12px; }
            .school-header { text-align: center; margin-bottom: 10px; }
            .school-header h2 { margin: 0; font-size: 18px; letter-spacing: 0.4px; }
            .school-header p { margin: 3px 0; font-size: 11.5px; color: #374151; }
            .report-title { text-align: center; font-size: 14px; font-weight: 700; margin: 10px 0 8px; }
            .date-row { display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 4px; }
            .print-date { font-size: 11.5px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border: 1px solid #d1d5db; padding: 6px 7px; }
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
          <div class="report-title">Sell Collection Report</div>
          <div class="date-row">
            <span>From Date: ${filters.startDate ? formatSlashDate(filters.startDate) : "-"}</span>
            <span>To Date: ${filters.endDate ? formatSlashDate(filters.endDate) : "-"}</span>
          </div>
          <div class="print-date">Print Date: ${formatSlashDate(new Date())}</div>
          <table>
            <thead>
              <tr>
                <th style="text-align:center;">S.No</th>
                <th>Name</th>
                <th>Class</th>
                <th>Section</th>
                <th>Roll No</th>
                <th>Admission No</th>
                <th>Father Name</th>
                <th>Contact</th>
                <th>Invoice No</th>
                <th>Collected By</th>
                <th>Payment Date</th>
                <th>Payment Method</th>
                <th style="text-align:right;">Total</th>
                <th style="text-align:right;">Paid</th>
                <th style="text-align:right;">Balance</th>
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
      "Session",
      "Name",
      "Class",
      "Section",
      "Roll No.",
      "Adm No.",
      "Father Name",
      "Contact",
      "Invoice No",
      "Collected By",
      "Payment Method",
      "Date",
      "Total",
      "Paid",
      "Balance",
    ];
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const csvRows = [
      headers.map(escapeCell).join(","),
      ...selectedRows.map((r, idx) =>
        [
          idx + 1,
          r.session || "",
          r.studentName || "",
          r.className || "",
          r.section || "",
          r.rollNumber || "",
          r.admissionNo || "",
          r.fatherName || "",
          r.contact || "",
          r.billNo || "",
          r.collectedBy || "Admin",
          r.paymentMethod || "",
          formatSlashDate(r.date),
          r.totalAmount ?? 0,
          r.paidAmount ?? 0,
          r.balance ?? 0,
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
      `sell-collection-report-${new Date().toISOString().slice(0, 10)}.csv`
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
          Sell Collection Report
        </Typography>
      </Breadcrumbs>

      <Card sx={{ borderTop: "3px solid #4f46e5", borderRadius: 0.5, boxShadow: "0 1px 3px rgba(15,23,42,.08)" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1}
            mb={2.5}
          >
            <Typography sx={{ color: "#4f46e5", fontWeight: 600, fontSize: 14 }}>
              SELL COLLECTION REPORT
            </Typography>

            {hasSearched && (
              <Stack
                direction="row"
                flexWrap="wrap"
                spacing={2.5}
                sx={{ fontSize: 13.5, fontWeight: 500, color: "#222" }}
              >
                <Typography fontSize={13.5}>
                  Cash Paid: ₹{sellCollectionSummary?.cashPaid ?? 0}
                </Typography>
                <Typography fontSize={13.5}>
                  UPI Paid: ₹{sellCollectionSummary?.upiPaid ?? 0}
                </Typography>
                <Typography fontSize={13.5}>
                  Cheque Paid: ₹{sellCollectionSummary?.chequePaid ?? 0}
                </Typography>
                <Typography fontSize={13.5} fontWeight={600}>
                  Grand Total: ₹{sellCollectionSummary?.grandTotal ?? 0}
                </Typography>
              </Stack>
            )}
          </Stack>

          {/* Filter Grid matching screenshot */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
              gap: 1.5,
              mb: 1.5,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #d9d9d9",
                borderRadius: 0.5,
                px: 1,
                bgcolor: "#fff",
                height: 36,
              }}
            >
              <TextField
                type={filters.startDate || startDateFocused ? "date" : "text"}
                placeholder="Start date"
                variant="standard"
                value={filters.startDate}
                onFocus={() => setStartDateFocused(true)}
                onBlur={() => setStartDateFocused(false)}
                onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))}
                InputProps={{ disableUnderline: true }}
                inputProps={{ "aria-label": "Start date", style: { fontSize: 12 } }}
                sx={{ flex: 1 }}
              />
              <Typography sx={{ mx: 0.75, color: "#999", fontSize: 11.5 }}>~</Typography>
              <TextField
                type={filters.endDate || endDateFocused ? "date" : "text"}
                placeholder="End date"
                variant="standard"
                value={filters.endDate}
                onFocus={() => setEndDateFocused(true)}
                onBlur={() => setEndDateFocused(false)}
                onChange={(e) => setFilters((p) => ({ ...p, endDate: e.target.value }))}
                InputProps={{ disableUnderline: true }}
                inputProps={{ "aria-label": "End date", style: { fontSize: 12 } }}
                sx={{ flex: 1 }}
              />
            </Box>

            <TextField
              size="small"
              placeholder="Username"
              value={filters.username}
              onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))}
              sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 12 } }}
            />

            <FormControl size="small">
              <Select
                displayEmpty
                value={filters.className}
                onChange={(e) => setFilters((p) => ({ ...p, className: e.target.value }))}
                sx={{ height: 36, fontSize: 12, color: filters.className ? "inherit" : "#9e9e9e" }}
              >
                <MenuItem value="">Class</MenuItem>
                {classesList.map((cls) => (
                  <MenuItem key={cls} value={cls}>
                    {cls}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small">
              <Select
                displayEmpty
                value={filters.section}
                onChange={(e) => setFilters((p) => ({ ...p, section: e.target.value }))}
                sx={{ height: 36, fontSize: 12, color: filters.section ? "inherit" : "#9e9e9e" }}
              >
                <MenuItem value="">Section</MenuItem>
                {sectionsList.map((sec) => (
                  <MenuItem key={sec} value={sec}>
                    {sec}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              placeholder="Roll No."
              value={filters.rollNo}
              onChange={(e) => setFilters((p) => ({ ...p, rollNo: e.target.value }))}
              sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 12 } }}
            />

            <TextField
              size="small"
              placeholder="Admission No."
              value={filters.admissionNo}
              onChange={(e) => setFilters((p) => ({ ...p, admissionNo: e.target.value }))}
              sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 12 } }}
            />

            <TextField
              size="small"
              placeholder="Search Student Name"
              value={filters.studentName}
              onChange={(e) => setFilters((p) => ({ ...p, studentName: e.target.value }))}
              sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 12 } }}
            />

            <Button
              variant="contained"
              onClick={handleSearch}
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

          {/* Print & Export to Excel */}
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
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, whiteSpace: "nowrap" }}>
                    Session
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Name", "studentName")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Class", "className")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Section", "section")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Roll No.", "rollNumber")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, whiteSpace: "nowrap" }}>
                    Adm No.
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, whiteSpace: "nowrap" }}>
                    Father Name
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, whiteSpace: "nowrap" }}>
                    Contact
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Invoice No", "billNo")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Payment Method", "paymentMethod")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, whiteSpace: "nowrap" }}>
                    Date
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Total", "totalAmount")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Paid", "paidAmount")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>
                    {renderSortHeader("Balance", "balance")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sellCollectionLoading ? (
                  <TableRow>
                    <TableCell colSpan={16} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                    </TableCell>
                  </TableRow>
                ) : displayedRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={16} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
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
                        <TableCell>{row.session || "-"}</TableCell>
                        <TableCell>{row.studentName || "-"}</TableCell>
                        <TableCell>{row.className || "-"}</TableCell>
                        <TableCell>{row.section || "-"}</TableCell>
                        <TableCell>{row.rollNumber || "-"}</TableCell>
                        <TableCell>{row.admissionNo || "-"}</TableCell>
                        <TableCell>{row.fatherName || "-"}</TableCell>
                        <TableCell>{row.contact || "-"}</TableCell>
                        <TableCell>{row.billNo || "-"}</TableCell>
                        <TableCell>{row.paymentMethod || "-"}</TableCell>
                        <TableCell>{formatSlashDate(row.date) || "-"}</TableCell>
                        <TableCell>{row.totalAmount ?? 0}</TableCell>
                        <TableCell>{row.paidAmount ?? 0}</TableCell>
                        <TableCell>{row.balance ?? 0}</TableCell>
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