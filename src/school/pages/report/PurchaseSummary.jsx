import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControl,
  IconButton,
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
  CalendarTodayOutlined,
  Close,
  DownloadOutlined,
  InboxOutlined,
  PrintOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import { baseUrl } from "../../../environment";
import {
  clearPurchaseSummaryReportError,
  fetchPurchaseSummaryOptions,
  searchPurchaseSummaryReport,
} from "../../../state/purchaseSummaryReportSlice";
import { keyframes } from "@mui/material/styles";

/* ---------- UI theme (colourful, compact, low-rounded) ---------- */
const fadeUp = keyframes`from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}`;
const fadeIn = keyframes`from{opacity:0}to{opacity:1}`;
const RAINBOW = "linear-gradient(90deg,#f26522,#f59f00,#37b24d,#1c7ed6,#7048e8,#d6336c)";
const HEAD_BG = "linear-gradient(90deg,#ede9fe 0%,#e0f2fe 35%,#dcfce7 65%,#ffedd5 100%)";
const tableSx = {
  border: "1px solid #e0e7ff",
  borderTop: "3px solid #7048e8",
  borderRadius: "2px",
  overflowX: "auto",
  "& .MuiTableHead-root .MuiTableCell-root": {
    background: HEAD_BG,
    color: "#312e81",
    fontSize: 11,
    fontWeight: 700,
    py: 0.9,
    borderBottom: "2px solid #c7d2fe",
  },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 11, py: 0.7, borderBottom: "1px solid #eef2ff" },
  "& .MuiTableBody-root .MuiTableRow-root": {
    animation: `${fadeIn} .35s ease both`,
    transition: "background-color .2s ease, box-shadow .2s ease",
  },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": { backgroundColor: "#faf9ff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#fffaf5" },
  "& .MuiTableBody-root .MuiTableRow-root:hover": {
    backgroundColor: "#eef2ff !important",
    boxShadow: "inset 3px 0 0 #7048e8",
  },
  "& .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active": { color: "#7048e8" },
  "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": { color: "#7048e8 !important" },
};
const cardTopSx = {
  position: "relative",
  overflow: "hidden",
  animation: `${fadeUp} .45s ease both`,
  "&::before": { content: '""', position: "absolute", top: 0, left: 0, right: 0, height: 3, background: RAINBOW },
};
const softBtn = (c) => ({
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 600,
  borderRadius: "2px",
  color: c,
  borderColor: c,
  transition: "all .2s ease",
  "&:hover": { backgroundColor: c, color: "#fff", borderColor: c, transform: "translateY(-1px)", boxShadow: "0 3px 8px rgba(0,0,0,.15)" },
  "&.Mui-disabled": { opacity: 0.5 },
});


const PRIMARY_ORANGE = "#6d28d9";
const PRIMARY_ORANGE_HOVER = "#5b21b6";

const formatINR = (num) => Number(num || 0).toLocaleString("en-IN");

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    height: 38,
    fontSize: 11.5,
    bgcolor: "#fff",
    borderRadius: "2px",
    "& fieldset": { borderColor: "#d9d9d9" },
    "&:hover fieldset": { borderColor: PRIMARY_ORANGE },
    "&.Mui-focused fieldset": { borderColor: PRIMARY_ORANGE, borderWidth: "1.5px" },
    transition: "box-shadow .2s ease",
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(109,40,217,.12)" },
  },
};

const UI_ACCENT = "#6d28d9";
const UPGRADE_SX = {
  animation: "rptFadeUp .35s ease backwards",
  "@keyframes rptFadeUp": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "translateY(0)" } },
  scrollBehavior: "smooth",
  "& .MuiButton-root": { borderRadius: "2px", fontSize: 11.5, fontWeight: 600, transition: "all .2s ease" },
  "& .MuiButton-root:active": { transform: "scale(.97)" },
  "& .MuiButton-contained": {
    backgroundImage: `linear-gradient(135deg, ${UI_ACCENT}, #db2777)`,
    boxShadow: "0 2px 6px rgba(0,0,0,.15)",
    "&:hover": { transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(0,0,0,.22)", filter: "brightness(1.06)" },
    "&.Mui-disabled": { backgroundImage: "none", boxShadow: "none", transform: "none", filter: "none" },
  },
  "& .MuiButton-outlined:hover": { transform: "translateY(-1px)", boxShadow: "0 3px 8px rgba(0,0,0,.1)" },
  "& .MuiPaper-root, & .MuiCard-root": { borderRadius: "2px", transition: "box-shadow .25s ease" },
  "& .MuiOutlinedInput-root": {
    borderRadius: "2px", fontSize: 11.5, transition: "box-shadow .2s ease, background-color .2s ease",
    "&:hover": { backgroundColor: "#faf5ff" },
    "&.Mui-focused": { backgroundColor: "#fff", boxShadow: `0 0 0 3px ${UI_ACCENT}26` },
  },
  "& .MuiInputBase-input, & .MuiMenuItem-root, & .MuiFormLabel-root": { fontSize: 11.5 },
  "& .MuiChip-root": { borderRadius: "2px", fontWeight: 600 },
  "& .MuiCheckbox-root": { transition: "transform .15s ease", "&:hover": { transform: "scale(1.12)" } },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease, box-shadow .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:hover > .MuiTableCell-root:first-of-type": { boxShadow: `inset 3px 0 0 ${UI_ACCENT}` },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even):not(.Mui-selected)": { backgroundColor: "#f8fafc" },
  "& .MuiTableBody-root .MuiTableRow-root:hover:not(.Mui-selected)": { backgroundColor: "#eef4ff" },
  "& .MuiTableHead-root .MuiTableCell-root": { position: "sticky", top: 0, zIndex: 2 },
  "& .MuiTableContainer-root": { maxHeight: "72vh", scrollbarWidth: "thin", scrollbarColor: `${UI_ACCENT} #f1f5f9` },
  "& .MuiTableContainer-root::-webkit-scrollbar": { height: 8, width: 8 },
  "& .MuiTableContainer-root::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "& .MuiTableContainer-root::-webkit-scrollbar-thumb": { background: `linear-gradient(180deg, ${UI_ACCENT}, #db2777)`, borderRadius: "2px" },
};

export default function PurchaseSummary() {
  const dispatch = useDispatch();
  const { options, summary, records, hasSearched, loading, error } = useSelector(
    (state) => state.purchaseSummaryReport
  );

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [supplier, setSupplier] = useState("");
  const [balanceMin, setBalanceMin] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    dispatch(fetchPurchaseSummaryOptions());
  }, [dispatch]);

  const handleSearch = () => {
    setSelectedIds([]);
    dispatch(searchPurchaseSummaryReport({ startDate, endDate, supplier, balanceMin }));
  };

  const allSelected = records.length > 0 && selectedIds.length === records.length;

  const handleSelectAll = (checked) => {
    setSelectedIds(checked ? records.map((r) => r._id) : []);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getRowsForExportOrPrint = () => {
    if (selectedIds.length > 0) {
      const set = new Set(selectedIds);
      return records.filter((r) => set.has(r._id));
    }
    return records;
  };

  const handleExportExcel = () => {
    const rows = getRowsForExportOrPrint();
    if (!rows.length) return;

    const exportData = rows.map((r, idx) => ({
      "S.No.": idx + 1,
      Invoice: r.invoice,
      Date: r.date,
      Name: r.name,
      Company: r.company,
      Contact: r.contact,
      Total: r.total,
      "Total Paid": r.totalPaid,
      Balance: r.balance,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Purchase Summary");
    XLSX.writeFile(
      wb,
      `Purchase_Summary_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const handlePrint = () => {
    const rows = getRowsForExportOrPrint();
    if (!rows.length) return;

    const school = options.schoolInfo || {};
    const serverRoot = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = school.school_image
      ? school.school_image.startsWith("http")
        ? school.school_image
        : `${serverRoot}/images/${school.school_image}`
      : "";
    const printDate = new Date().toLocaleDateString("en-GB");

    const htmlRows = rows
      .map(
        (r) => `
      <tr>
        <td>${r.invoice}</td>
        <td>${r.date}</td>
        <td>${r.name}</td>
        <td>${r.company}</td>
        <td>${r.contact}</td>
        <td>${r.total}</td>
        <td>${r.totalPaid}</td>
        <td>${r.balance}</td>
      </tr>`
      )
      .join("");

    const printWin = window.open("", "_blank", "width=1050,height=750");
    if (!printWin) return;

    printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Purchase Summary Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 22px; color: #111; }
    .header { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 10px; }
    .logo { position: absolute; left: 0; top: 0; width: 60px; height: 60px; object-fit: contain; }
    .school-info { text-align: center; }
    .school-info h2 { margin: 0; font-size: 17px; }
    .school-info p { margin: 2px 0; font-size: 11px; color: #333; }
    .title { text-align: center; font-weight: 700; font-size: 14px; margin: 10px 0 8px; }
    .meta { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; }
    th { background: #2e7eb5; color: #fff; font-weight: 600; }
  </style>
</head>
<body>
  <div class="header">
    ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="Logo" />` : ""}
    <div class="school-info">
      <h2>${(school.school_name || "SCHOOL NAME").toUpperCase()}</h2>
      ${school.address ? `<p>${school.address}</p>` : ""}
      ${school.email ? `<p>Email: ${school.email}</p>` : ""}
      ${school.phone ? `<p>Ph: ${school.phone}</p>` : ""}
    </div>
  </div>
  <div class="title">Purchase Summary Report</div>
  <div class="meta">
    <div>From Date: ${startDate || ""}<br/>Print Date: ${printDate}</div>
    <div>To Date: ${endDate || ""}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Invoice</th>
        <th>Date</th>
        <th>Name</th>
        <th>Company</th>
        <th>Contact</th>
        <th>Total</th>
        <th>Total Paid</th>
        <th>Balance</th>
      </tr>
    </thead>
    <tbody>${htmlRows}</tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
  };

  const kpi = hasSearched
    ? summary
    : { totalPurchase: 0, paymentPaid: 0, totalBalance: 0 };

  return (
    <Box
      sx={{ ...UPGRADE_SX,
        p: { xs: 2, md: 3 },
        background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)",
        minHeight: "calc(100vh - 64px)",
      }}
    >
      <Card
        elevation={0}
        sx={{
          ...cardTopSx,
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Title */}
          <Typography
            fontSize={13}
            fontWeight={600}
            color={PRIMARY_ORANGE}
            sx={{ mb: 2.5, letterSpacing: "0.02em" }}
          >
            PURCHASE SUMMARY REPORT
          </Typography>

          {/* 3 Summary Stats */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 2,
              mb: 3,
              textAlign: "center",
            }}
          >
            <Box>
              <Typography fontSize={14} fontWeight={500} color="#1e293b">
                {formatINR(kpi.totalPurchase)}
              </Typography>
              <Typography fontSize={13} fontWeight={500} color={PRIMARY_ORANGE} mt={0.5}>
                Total Purchase
              </Typography>
            </Box>
            <Box>
              <Typography fontSize={14} fontWeight={500} color="#1e293b">
                {formatINR(kpi.paymentPaid)}
              </Typography>
              <Typography fontSize={13} fontWeight={500} color={PRIMARY_ORANGE} mt={0.5}>
                Payment Paid
              </Typography>
            </Box>
            <Box>
              <Typography fontSize={14} fontWeight={500} color="#1e293b">
                {formatINR(kpi.totalBalance)}
              </Typography>
              <Typography fontSize={13} fontWeight={500} color={PRIMARY_ORANGE} mt={0.5}>
                Total Balance
              </Typography>
            </Box>
          </Box>

          {/* Filter Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "1fr 1fr 1fr 1fr",
              },
              gap: 1.5,
              mb: 1.75,
            }}
          >
            {/* Date Range */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                height: 38,
                px: 1.25,
                border: "1px solid #d9d9d9",
                borderRadius: "2px",
                bgcolor: "#fff",
                "&:hover": { borderColor: PRIMARY_ORANGE },
              }}
            >
              <input
                type={startDate ? "date" : "text"}
                placeholder="Start date"
                value={startDate}
                onFocus={(e) => {
                  e.target.type = "date";
                }}
                onBlur={(e) => {
                  if (!e.target.value) e.target.type = "text";
                }}
                onChange={(e) => setStartDate(e.target.value)}
                style={{
                  border: "none",
                  outline: "none",
                  width: "100%",
                  fontSize: 11.5,
                  color: startDate ? "#1e293b" : "#94a3b8",
                  background: "transparent",
                }}
              />
              <Typography sx={{ mx: 0.75, color: "#94a3b8", fontSize: 11.5 }}>~</Typography>
              <input
                type={endDate ? "date" : "text"}
                placeholder="End date"
                value={endDate}
                onFocus={(e) => {
                  e.target.type = "date";
                }}
                onBlur={(e) => {
                  if (!e.target.value) e.target.type = "text";
                }}
                onChange={(e) => setEndDate(e.target.value)}
                style={{
                  border: "none",
                  outline: "none",
                  width: "100%",
                  fontSize: 11.5,
                  color: endDate ? "#1e293b" : "#94a3b8",
                  background: "transparent",
                }}
              />
              {startDate || endDate ? (
                <IconButton
                  size="small"
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                  }}
                  sx={{ p: 0.25, ml: 0.5 }}
                >
                  <Close sx={{ fontSize: 13, color: "#94a3b8" }} />
                </IconButton>
              ) : (
                <CalendarTodayOutlined sx={{ fontSize: 14, color: "#94a3b8", ml: 0.5 }} />
              )}
            </Box>

            {/* Supplier */}
            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                displayEmpty
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                renderValue={(selected) =>
                  selected ? selected : <span style={{ color: "#94a3b8" }}>Supplier</span>
                }
              >
                {(options.suppliers || []).length === 0 ? (
                  <MenuItem disabled sx={{ justifyContent: "center", py: 3 }}>
                    <Stack alignItems="center" spacing={0.5} sx={{ color: "#cbd5e1" }}>
                      <InboxOutlined sx={{ fontSize: 30 }} />
                      <Typography fontSize={11.5} color="#94a3b8">
                        No Data
                      </Typography>
                    </Stack>
                  </MenuItem>
                ) : (
                  [
                    <MenuItem key="__all" value="" sx={{ fontSize: 11.5 }}>
                      All Suppliers
                    </MenuItem>,
                    ...(options.suppliers || []).map((sup) => (
                      <MenuItem key={sup._id} value={sup.name} sx={{ fontSize: 11.5 }}>
                        {sup.name}
                        {sup.company ? ` (${sup.company})` : ""}
                      </MenuItem>
                    )),
                  ]
                )}
              </Select>
            </FormControl>

            {/* Balance >= */}
            <TextField
              size="small"
              type="number"
              placeholder="Balance >="
              value={balanceMin}
              onChange={(e) => setBalanceMin(e.target.value)}
              sx={fieldSx}
            />

            {/* Search */}
            <Button
              variant="contained"
              disableElevation
              onClick={handleSearch}
              disabled={loading}
              sx={{
                height: 38,
                background: "linear-gradient(135deg,#6d28d9,#db2777)",
                transition: "all .2s ease",
                "&:hover": { filter: "brightness(1.1)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(109,40,217,.35)" },
                textTransform: "none",
                fontWeight: 600,
                fontSize: 11.5,
                borderRadius: "2px",
              }}
            >
              {loading ? <CircularProgress size={16} color="inherit" /> : "Search"}
            </Button>
          </Box>

          {/* Print & Export to Excel */}
          <Stack direction="row" spacing={1.25} mb={1.75}>
            <Button
              variant="outlined"
              size="small"
              disabled={!hasSearched || records.length === 0}
              startIcon={<PrintOutlined sx={{ fontSize: 15 }} />}
              onClick={handlePrint}
              sx={softBtn("#1c7ed6")}
            >
              Print
            </Button>
            <Button
              variant="outlined"
              size="small"
              disabled={!hasSearched || records.length === 0}
              startIcon={<DownloadOutlined sx={{ fontSize: 15 }} />}
              onClick={handleExportExcel}
              sx={softBtn("#2b8a3e")}
            >
              Export to Excel
            </Button>
          </Stack>

          {/* Table (NO pagination) */}
          <TableContainer sx={tableSx}>
            <Table size="small" sx={{ minWidth: 850 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={allSelected}
                      indeterminate={
                        selectedIds.length > 0 && selectedIds.length < records.length
                      }
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </TableCell>
                  {[
                    "S.no",
                    "Invoice",
                    "Date",
                    "Name",
                    "Company",
                    "Contact",
                    "Total",
                    "Total Paid",
                    "Balance",
                  ].map((head) => (
                    <TableCell
                      key={head}
                      sx={{ fontWeight: 600, fontSize: 11, color: "#334155", whiteSpace: "nowrap" }}
                    >
                      {head}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {!hasSearched || (!loading && records.length === 0) ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 5, borderBottom: 0 }}>
                      <Stack alignItems="center" spacing={0.5} sx={{ color: "#cbd5e1" }}>
                        <InboxOutlined sx={{ fontSize: 36 }} />
                        <Typography fontSize={11.5} color="#94a3b8">
                          No Data
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : loading ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((row, idx) => (
                    <TableRow key={row._id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={selectedIds.includes(row._id)}
                          onChange={() => handleToggleRow(row._id)}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{row.invoice}</TableCell>
                      <TableCell sx={{ fontSize: 11, whiteSpace: "nowrap" }}>
                        {row.date}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{row.name || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{row.company || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{row.contact || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{row.total}</TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{row.totalPaid}</TableCell>
                      <TableCell sx={{ fontSize: 11, fontWeight: 600 }}>
                        {row.balance}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearPurchaseSummaryReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearPurchaseSummaryReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}