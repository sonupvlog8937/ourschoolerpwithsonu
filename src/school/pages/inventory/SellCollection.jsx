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
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  clearInventoryNotice,
  clearSellCollectionReport,
  fetchSellCollectionReport,
  fetchSellOptions,
} from "../../../state/inventorySlice";
import { fetchSchoolData } from "../../../state/schoolSlice";

const PRIMARY_ORANGE = "#0284c7";
const PRIMARY_ORANGE_HOVER = "#0369a1";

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
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #0369a1 0%, #4338ca 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #0284c7 0%, #6366f1 100%) !important" },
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
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f0f9ff" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#f0f9ff", filter: "brightness(0.98)" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #0284c7" };

export default function SellCollection() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    sellOptions,
    sellCollectionRecords,
    sellCollectionSummary,
    sellCollectionLoading,
    error,
    success,
  } = useSelector((state) => state.inventory);
  const authUser = useSelector((state) => state.auth?.user);
  const schoolData = useSelector((state) => state.school?.data);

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
    if (!schoolData) {
      dispatch(fetchSchoolData());
    }
  }, [dispatch, schoolData]);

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

    const rowsHtml = selectedRows
      .map(
        (row, idx) => `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${escapeHtml(row.studentName || "-")}</td>
          <td>${escapeHtml(row.className || "-")}</td>
          <td>${escapeHtml(row.section || "-")}</td>
          <td>${escapeHtml(row.rollNumber || "-")}</td>
          <td>${escapeHtml(row.admissionNo || "-")}</td>
          <td>${escapeHtml(row.fatherName || "-")}</td>
          <td>${escapeHtml(row.contact || "-")}</td>
          <td>${escapeHtml(row.billNo || "-")}</td>
          <td>${escapeHtml(row.collectedBy || "Admin")}</td>
          <td>${escapeHtml(formatSlashDate(row.date) || "-")}</td>
          <td>${escapeHtml(row.paymentMethod || "-")}</td>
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
            .date-row { display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 4px; }
            .print-date { font-size: 11.5px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border: 1px solid #d1d5db; padding: 6px 7px; }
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
    setTimeout(() => win.print(), 450);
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
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, background: "linear-gradient(135deg, #ecfeff 0%, #eff6ff 55%, #eef2ff 100%)", minHeight: "100%", ...PAGE_SX }}>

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
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <TextField
                size="small"
                type="date"
                label="Start Date"
                value={filters.startDate}
                onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))}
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
                value={filters.endDate}
                onChange={(e) => setFilters((p) => ({ ...p, endDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  "aria-label": "End Date",
                  min: filters.startDate || undefined,
                  onClick: (e) => {
                    try { e.currentTarget.showPicker?.(); } catch {}
                  },
                  style: { fontSize: 12, cursor: "pointer" },
                }}
                sx={{ flex: 1, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12, cursor: "pointer" } }}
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
                        <TableCell>
                          {row.studentName ? (
                            <MuiLink
                              component="button"
                              type="button"
                              underline="hover"
                              onClick={() => {
                                if (row.studentId) {
                                  navigate(`/school/students/admission/view/${row.studentId}`);
                                } else {
                                  navigate("/school/students/admission");
                                }
                              }}
                              sx={{
                                color: "#2563eb",
                                fontWeight: 600,
                                fontSize: 12,
                                cursor: "pointer",
                                textAlign: "left",
                              }}
                            >
                              {row.studentName}
                            </MuiLink>
                          ) : (
                            "-"
                          )}
                        </TableCell>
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