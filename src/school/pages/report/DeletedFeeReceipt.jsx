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
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { baseUrl } from "../../../environment";
import {
  clearDeletedFeeReceiptReportError,
  fetchDeletedFeeReceiptOptions,
  searchDeletedFeeReceiptReport,
} from "../../../state/deletedFeeReceiptReportSlice";

/* ---- UI theme helpers (colorful, compact, low-radius) ---- */
const HEAD_SX = {
  "& .MuiTableCell-root": {
    backgroundColor: "#4f46e5 !important",
    color: "#ffffff !important",
    borderBottomColor: "#1e3a8a",
  },
  "& .MuiTableCell-root .MuiTypography-root": { color: "#ffffff !important" },
  "& .MuiTableSortLabel-root, & .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active": {
    color: "#ffffff !important",
  },
  "& .MuiTableSortLabel-icon": { color: "#fdba74 !important" },
  "& .MuiCheckbox-root": { color: "#bfdbfe !important" },
  "& .MuiCheckbox-root.Mui-checked, & .MuiCheckbox-root.MuiCheckbox-indeterminate": {
    color: "#fdba74 !important",
  },
};
const BODY_SX = {
  "& .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f8fafc" },
  "& .MuiTableRow-root:hover": { backgroundColor: "#eef4ff" },
  "& .MuiTableRow-root.Mui-selected": { backgroundColor: "#fff1e6" },
};


const PRIMARY_ORANGE = "#f26522";
const PRIMARY_ORANGE_HOVER = "#d95318";

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    height: 38,
    fontSize: 12,
    bgcolor: "#fff",
    borderRadius: "2px",
    "& fieldset": { borderColor: "#d9d9d9" },
    "&:hover fieldset": { borderColor: PRIMARY_ORANGE },
    "&.Mui-focused fieldset": { borderColor: PRIMARY_ORANGE, borderWidth: "1.5px" },
  },
};

const UI_ACCENT = "#f26522";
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
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+1)": { backgroundColor: "#4f46e5 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+2)": { backgroundColor: "#7c3aed !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+3)": { backgroundColor: "#db2777 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+4)": { backgroundColor: "#ea580c !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+5)": { backgroundColor: "#0d9488 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+6)": { backgroundColor: "#2563eb !important" },
  "& .MuiTableHead-root .MuiTableCell-root": { color: "#ffffff !important", fontWeight: 600, letterSpacing: ".2px", borderBottomColor: "transparent !important", position: "sticky", top: 0, zIndex: 2 },
  "& .MuiTableHead-root .MuiTableCell-root .MuiTypography-root, & .MuiTableHead-root .MuiTableSortLabel-root, & .MuiTableHead-root .MuiTableSortLabel-root:hover, & .MuiTableHead-root .MuiTableSortLabel-root.Mui-active": { color: "#ffffff !important" },
  "& .MuiTableHead-root .MuiTableSortLabel-icon": { color: "#fde68a !important" },
  "& .MuiTableHead-root .MuiCheckbox-root": { color: "#e0e7ff !important" },
  "& .MuiTableHead-root .MuiCheckbox-root.Mui-checked, & .MuiTableHead-root .MuiCheckbox-root.MuiCheckbox-indeterminate": { color: "#fde68a !important" },
  "& .MuiTableContainer-root": { maxHeight: "72vh", scrollbarWidth: "thin", scrollbarColor: `${UI_ACCENT} #f1f5f9` },
  "& .MuiTableContainer-root::-webkit-scrollbar": { height: 8, width: 8 },
  "& .MuiTableContainer-root::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "& .MuiTableContainer-root::-webkit-scrollbar-thumb": { background: `linear-gradient(180deg, ${UI_ACCENT}, #db2777)`, borderRadius: "2px" },
};

export default function DeletedFeeReceipt() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { options, records, hasSearched, loading, error } = useSelector(
    (state) => state.deletedFeeReceiptReport
  );

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    dispatch(fetchDeletedFeeReceiptOptions());
  }, [dispatch]);

  const handleSearch = () => {
    setSelectedIds([]);
    dispatch(searchDeletedFeeReceiptReport({ startDate, endDate, createdBy }));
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
      "Reciept No": r.receiptNo,
      Date: r.date,
      "Student Name": r.studentName,
      Class: r.className,
      Section: r.section,
      "Roll No": r.rollNo,
      "Admission No": r.admissionNo,
      "Contact No.": r.contactNo,
      "Payment Mode": r.paymentMode,
      "Deleted By": r.deletedBy,
      "Fee Details": r.feeDetails,
      Reason: r.reason,
      Amount: r.amount,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Deleted Fee Receipt");
    XLSX.writeFile(
      wb,
      `Deleted_Fee_Receipt_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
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
        <td>${r.receiptNo || ""}</td>
        <td>${r.date ? r.date.split("-").reverse().join("-") : ""}</td>
        <td>${r.studentName || ""}</td>
        <td>${r.className || ""}</td>
        <td>${r.section || ""}</td>
        <td>${r.rollNo || ""}</td>
        <td>${r.admissionNo || ""}</td>
        <td>${r.contactNo || ""}</td>
        <td>${r.paymentMode || ""}</td>
        <td>${r.deletedBy || ""}</td>
        <td>${r.feeDetails || ""}</td>
        <td>${r.reason || ""}</td>
        <td>${r.amount}</td>
      </tr>`
      )
      .join("");

    const printWin = window.open("", "_blank", "width=1250,height=800");
    if (!printWin) return;

    printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Receipt Wise Fee Deleted Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 22px; color: #111; }
    .header { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 10px; }
    .logo { position: absolute; left: 0; top: 0; width: 60px; height: 60px; object-fit: contain; }
    .school-info { text-align: center; }
    .school-info h2 { margin: 0; font-size: 17px; }
    .school-info p { margin: 2px 0; font-size: 11px; color: #333; }
    .title { text-align: center; font-weight: 700; font-size: 14px; margin: 10px 0 8px; }
    .meta { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; }
    th { background: #1e3a8a; color: #fff; font-weight: 600; }
    tbody tr:nth-child(even) td { background: #f3f7fc; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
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
  <div class="title">Receipt Wise Fee Deleted Report</div>
  <div class="meta">
    <div>From Date: ${startDate || ""}<br/>Print Date: ${printDate}</div>
    <div>To Date: ${endDate || ""}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Recipet No</th>
        <th>Date</th>
        <th>Student Name</th>
        <th>Class</th>
        <th>Section</th>
        <th>Roll No</th>
        <th>Admission No</th>
        <th>Contact no.</th>
        <th>Payment Mode</th>
        <th>Deleted By</th>
        <th>Fee Details</th>
        <th>Reason</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>${htmlRows}</tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
  };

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
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "3px",
            background: "linear-gradient(90deg, #2563eb, #7c3aed, #e11d48, #f26522)",
          },
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Title */}
          <Typography
            fontSize={14}
            fontWeight={600}
            sx={{ background: "linear-gradient(90deg,#6d28d9,#db2777,#f26522)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block", mb: 2.25, letterSpacing: "0.02em" }}
          >
            DELETED FEE RECEIPT REPORT
          </Typography>

          {/* Filter Bar */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", sm: "center" }}
            mb={1.75}
            flexWrap="wrap"
            useFlexGap
          >
            {/* Date Range */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                height: 38,
                px: 1.25,
                minWidth: 240,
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
                  fontSize: 12,
                  color: startDate ? "#1e293b" : "#94a3b8",
                  background: "transparent",
                }}
              />
              <Typography sx={{ mx: 0.75, color: "#94a3b8", fontSize: 12 }}>~</Typography>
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
                  fontSize: 12,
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

            {/* Created By */}
            <FormControl size="small" sx={{ minWidth: 210, ...fieldSx }}>
              <Select
                displayEmpty
                value={createdBy}
                onChange={(e) => setCreatedBy(e.target.value)}
                renderValue={(selected) =>
                  selected ? selected : <span style={{ color: "#94a3b8" }}>Created By</span>
                }
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  All Users
                </MenuItem>
                {(options.createdByList || []).map((u) => (
                  <MenuItem key={u} value={u} sx={{ fontSize: 12 }}>
                    {u}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Search Button */}
            <Button
              variant="contained"
              disableElevation
              onClick={handleSearch}
              disabled={loading}
              sx={{
                height: 38,
                minWidth: 160,
                bgcolor: PRIMARY_ORANGE,
                "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
                borderRadius: "2px",
              }}
            >
              {loading ? <CircularProgress size={16} color="inherit" /> : "Search"}
            </Button>
          </Stack>

          {/* Print & Export to Excel */}
          <Stack direction="row" spacing={1.25} mb={1.75}>
            <Button
              variant="outlined"
              size="small"
              disabled={!hasSearched || records.length === 0}
              startIcon={<PrintOutlined sx={{ fontSize: 15 }} />}
              onClick={handlePrint}
              sx={{
                textTransform: "none",
                fontSize: 12,
                borderColor: "#d9d9d9",
                color: "#475569",
                borderRadius: "2px",
                "&:hover": { borderColor: PRIMARY_ORANGE, color: PRIMARY_ORANGE },
              }}
            >
              Print
            </Button>
            <Button
              variant="outlined"
              size="small"
              disabled={!hasSearched || records.length === 0}
              startIcon={<DownloadOutlined sx={{ fontSize: 15 }} />}
              onClick={handleExportExcel}
              sx={{
                textTransform: "none",
                fontSize: 12,
                borderColor: "#d9d9d9",
                color: "#475569",
                borderRadius: "2px",
                "&:hover": { borderColor: PRIMARY_ORANGE, color: PRIMARY_ORANGE },
              }}
            >
              Export to Excel
            </Button>
          </Stack>

          {/* Table (NO pagination) */}
          <TableContainer
            sx={{
              border: "1px solid #e5e7eb",
              borderRadius: "2px",
            }}
          >
            <Table size="small" sx={{ minWidth: 1250 }}>
              <TableHead sx={HEAD_SX}>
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
                    "Reciept No",
                    "Date",
                    "Student Name",
                    "Class",
                    "Section",
                    "Roll No",
                    "Admission No",
                    "Contact No.",
                    "Payment Mode",
                    "Deleted By",
                    "Fee Details",
                    "Reason",
                    "Amount",
                  ].map((head) => (
                    <TableCell
                      key={head}
                      sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}
                    >
                      {head}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody sx={BODY_SX}>
                {!hasSearched || (!loading && records.length === 0) ? (
                  <TableRow>
                    <TableCell colSpan={15} align="center" sx={{ py: 5, borderBottom: 0 }}>
                      <Stack alignItems="center" spacing={0.5} sx={{ color: "#cbd5e1" }}>
                        <InboxOutlined sx={{ fontSize: 36 }} />
                        <Typography fontSize={12} color="#94a3b8">
                          No Data
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : loading ? (
                  <TableRow>
                    <TableCell colSpan={15} align="center" sx={{ py: 5 }}>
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
                      <TableCell sx={{ fontSize: 11.5 }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.receiptNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.date || "-"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11.5,
                          color: "#1677ff",
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {row.studentId ? (
                          <Box
                            component="span"
                            onClick={() => navigate(`/school/students/admission/view/${row.studentId}`)}
                            sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                          >
                            {row.studentName}
                          </Box>
                        ) : (
                          row.studentName
                        )}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.className || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.section || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.admissionNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.contactNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.paymentMode || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.deletedBy || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5, minWidth: 260 }}>
                        {row.feeDetails || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.reason || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>
                        {row.amount}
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
        onClose={() => dispatch(clearDeletedFeeReceiptReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearDeletedFeeReceiptReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}