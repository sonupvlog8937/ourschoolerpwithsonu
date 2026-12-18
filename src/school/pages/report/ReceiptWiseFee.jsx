import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  IconButton,
  ListItemText,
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
  TableSortLabel,
  Typography,
} from "@mui/material";
import {
  CalendarTodayOutlined,
  Check,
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
  clearReceiptWiseFeeReportError,
  fetchReceiptWiseFeeOptions,
  searchReceiptWiseFeeReport,
} from "../../../state/receiptWiseFeeReportSlice";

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

const formatINR = (num) => Number(num || 0).toLocaleString("en-IN");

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

export default function ReceiptWiseFee() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { options, summary, records, hasSearched, loading, error } = useSelector(
    (state) => state.receiptWiseFeeReport
  );

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [sessions, setSessions] = useState([]);
  const [studentStatus, setStudentStatus] = useState([]);
  const [statusesInitialized, setStatusesInitialized] = useState(false);

  const [cols, setCols] = useState({
    feeDetails: false,
    fatherName: false,
    createdBy: false,
    totalFee: true,
    balance: true,
    discount: true,
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchReceiptWiseFeeOptions());
  }, [dispatch]);

  useEffect(() => {
    if (!statusesInitialized && options.studentStatuses?.length) {
      setStudentStatus(options.studentStatuses);
      setStatusesInitialized(true);
    }
  }, [options.studentStatuses, statusesInitialized]);

  const handleSearch = () => {
    setSelectedIds([]);
    dispatch(
      searchReceiptWiseFeeReport({
        startDate,
        endDate,
        classId,
        section,
        createdBy,
        paymentMethod,
        sessions,
        studentStatus,
      })
    );
  };

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("asc");
    }
  };

  const sortedRecords = useMemo(() => {
    if (!sortBy) return records;
    const list = [...records];
    const mult = sortDir === "asc" ? 1 : -1;
    list.sort((a, b) =>
      String(a[sortBy] || "").localeCompare(String(b[sortBy] || ""), undefined, {
        numeric: true,
      }) * mult
    );
    return list;
  }, [records, sortBy, sortDir]);

  const toggleCol = (key) => {
    setCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allSelected =
    sortedRecords.length > 0 && selectedIds.length === sortedRecords.length;

  const handleSelectAll = (checked) => {
    setSelectedIds(checked ? sortedRecords.map((r) => r._id) : []);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getRowsForExportOrPrint = () => {
    if (selectedIds.length > 0) {
      const set = new Set(selectedIds);
      return sortedRecords.filter((r) => set.has(r._id));
    }
    return sortedRecords;
  };

  const handleExportExcel = () => {
    const rows = getRowsForExportOrPrint();
    if (!rows.length) return;

    const exportData = rows.map((r, idx) => {
      const obj = {
        "S.No.": idx + 1,
        Username: r.username,
        "Admission No": r.admissionNo,
        "Roll No": r.rollNo,
        Name: r.name,
        Class: r.className,
        Section: r.section,
        Session: r.session,
        Status: r.status,
        "Receipt No": r.receiptNo,
        "Payment Date": r.paymentDate,
        "Contact No.": r.contactNo,
        "Payment Mode": r.paymentMode,
      };
      if (cols.totalFee) obj.Total = r.total;
      obj.Paid = r.paid;
      if (cols.discount) obj.Discount = r.discount;
      if (cols.balance) obj.Balance = r.balance;
      if (cols.fatherName) obj["Father Name"] = r.fatherName;
      if (cols.createdBy) obj["Created By"] = r.createdBy;
      if (cols.feeDetails) obj["Fee Details"] = r.feeDetails;
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Receipt Wise Fee");
    XLSX.writeFile(
      wb,
      `Receipt_Wise_Fee_Collection_${new Date().toISOString().slice(0, 10)}.xlsx`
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

    const sessionTitle = sessions.length
      ? sessions.join(", ")
      : rows[0]?.session || "";

    const printDate = new Date().toLocaleDateString("en-GB");

    const htmlRows = rows
      .map(
        (r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${r.username || ""}</td>
        <td>${r.admissionNo || ""}</td>
        <td>${r.rollNo || ""}</td>
        <td>${r.name || ""}</td>
        <td>${r.className || ""}</td>
        <td>${r.section || ""}</td>
        <td>${r.session || ""}</td>
        <td>${r.status || ""}</td>
        <td>${r.receiptNo || ""}</td>
        <td>${r.paymentDate || ""}</td>
        <td>${r.contactNo || ""}</td>
        <td>${r.paymentMode || ""}</td>
        ${cols.totalFee ? `<td>${r.total}</td>` : ""}
        <td>${r.paid}</td>
        ${cols.discount ? `<td>${r.discount}</td>` : ""}
        ${cols.balance ? `<td>${r.balance}</td>` : ""}
        ${cols.fatherName ? `<td>${r.fatherName || ""}</td>` : ""}
        ${cols.createdBy ? `<td>${r.createdBy || ""}</td>` : ""}
        ${cols.feeDetails ? `<td>${r.feeDetails || ""}</td>` : ""}
      </tr>`
      )
      .join("");

    const printWin = window.open("", "_blank", "width=1100,height=750");
    if (!printWin) return;

    printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Receipt Wise Fee Collection Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; color: #111; }
    .header { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 10px; }
    .logo { position: absolute; left: 0; top: 0; width: 64px; height: 64px; object-fit: contain; }
    .school-info { text-align: center; }
    .school-info h2 { margin: 0; font-size: 18px; letter-spacing: 0.5px; }
    .school-info p { margin: 2px 0; font-size: 12px; color: #333; }
    .title { text-align: center; font-weight: 700; font-size: 15px; margin: 12px 0 8px; }
    .meta { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #999; padding: 5px 6px; text-align: left; }
    th { background: #1e3a8a; color: #fff; font-weight: 700; }
    tbody tr:nth-child(even) td { background: #f3f7fc; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @media print { body { margin: 10px; } }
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
  <div class="title">Receipt Wise Fee Collection Report${sessionTitle ? ` (${sessionTitle})` : ""}</div>
  <div class="meta">
    <div>From Date: ${startDate || ""}<br/>Print Date: ${printDate}</div>
    <div>To Date: ${endDate || ""}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No.</th>
        <th>Username</th>
        <th>Admission No</th>
        <th>Roll No</th>
        <th>Name</th>
        <th>Class</th>
        <th>Section</th>
        <th>Session</th>
        <th>Status</th>
        <th>Receipt No</th>
        <th>Payment Date</th>
        <th>Contact no.</th>
        <th>Payment Mode</th>
        ${cols.totalFee ? "<th>Total</th>" : ""}
        <th>Paid</th>
        ${cols.discount ? "<th>Discount</th>" : ""}
        ${cols.balance ? "<th>Balance</th>" : ""}
        ${cols.fatherName ? "<th>Father Name</th>" : ""}
        ${cols.createdBy ? "<th>Created By</th>" : ""}
        ${cols.feeDetails ? "<th>Fee Details</th>" : ""}
      </tr>
    </thead>
    <tbody>${htmlRows}</tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
  };

  const statusBadgeColor = (st) => {
    const lower = String(st || "").toLowerCase();
    if (lower === "dropout") return "#cf1322";
    if (lower === "graduated") return "#1677ff";
    return "#389e0d";
  };

  const kpi = hasSearched
    ? summary
    : { totalFee: 0, totalPaid: 0, totalDiscount: 0, totalBalance: 0, cashPaid: 0, onlinePaid: 0 };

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
            RECEIPT WISE FEE COLLECTED REPORT
          </Typography>

          {/* 5 KPI Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(5, 1fr)",
              },
              gap: 2,
              mb: 3,
            }}
          >
            {/* Total Fee */}
            <Box
              sx={{
                borderRadius: "2px",
                py: 2.5,
                px: 2,
                textAlign: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #ff7a45 0%, #f96332 100%)",
              }}
            >
              <Typography fontSize={22} fontWeight={700}>
                {formatINR(kpi.totalFee)}
              </Typography>
              <Typography fontSize={12} sx={{ opacity: 0.92, mt: 0.5 }}>
                Total Fee
              </Typography>
            </Box>

            {/* Total Paid */}
            <Box
              sx={{
                borderRadius: "2px",
                py: 2.5,
                px: 2,
                textAlign: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #37a14c 0%, #2b8a3e 100%)",
              }}
            >
              <Typography fontSize={22} fontWeight={700}>
                {formatINR(kpi.totalPaid)}
              </Typography>
              <Typography fontSize={12} sx={{ opacity: 0.92, mt: 0.5 }}>
                Total Paid
              </Typography>
            </Box>

            {/* Total Discount */}
            <Box
              sx={{
                borderRadius: "2px",
                py: 2.5,
                px: 2,
                textAlign: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #ffa900 0%, #f08c00 100%)",
              }}
            >
              <Typography fontSize={22} fontWeight={700}>
                {formatINR(kpi.totalDiscount)}
              </Typography>
              <Typography fontSize={12} sx={{ opacity: 0.92, mt: 0.5 }}>
                Total Discount
              </Typography>
            </Box>

            {/* Total Balance */}
            <Box
              sx={{
                borderRadius: "2px",
                py: 2.5,
                px: 2,
                textAlign: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #e03131 0%, #c92a2a 100%)",
              }}
            >
              <Typography fontSize={22} fontWeight={700}>
                {formatINR(kpi.totalBalance)}
              </Typography>
              <Typography fontSize={12} sx={{ opacity: 0.92, mt: 0.5 }}>
                Total Balance
              </Typography>
            </Box>

            {/* Cash Paid | Online Paid */}
            <Box
              sx={{
                borderRadius: "2px",
                py: 2,
                px: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-around",
                border: "1px solid #d8f5a2",
                background: "linear-gradient(135deg, #ebfbee 0%, #e7f5ff 100%)",
              }}
            >
              <Box textAlign="center" sx={{ flex: 1 }}>
                <Typography fontSize={17} fontWeight={700} color="#2b8a3e">
                  {formatINR(kpi.cashPaid)}
                </Typography>
                <Typography fontSize={11.5} color="#2b8a3e" mt={0.25}>
                  Cash Paid
                </Typography>
              </Box>
              <Box sx={{ width: "1px", height: 36, bgcolor: "#cbd5e1" }} />
              <Box textAlign="center" sx={{ flex: 1 }}>
                <Typography fontSize={17} fontWeight={700} color="#1971c2">
                  {formatINR(kpi.onlinePaid)}
                </Typography>
                <Typography fontSize={11.5} color="#1971c2" mt={0.25}>
                  Online Paid
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Filter Row 1 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "1.3fr 1fr 1fr 0.9fr",
              },
              gap: 1.5,
              mb: 1.5,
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

            {/* Class */}
            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                displayEmpty
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                renderValue={(selected) => {
                  if (!selected) return <span style={{ color: "#94a3b8" }}>Class</span>;
                  const found = (options.classes || []).find((c) => c._id === selected);
                  return found ? found.label : selected;
                }}
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  All Classes
                </MenuItem>
                {(options.classes || []).map((cls) => (
                  <MenuItem key={cls._id} value={cls._id} sx={{ fontSize: 12 }}>
                    {cls.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Section */}
            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                displayEmpty
                value={section}
                onChange={(e) => setSection(e.target.value)}
                renderValue={(selected) =>
                  selected ? selected : <span style={{ color: "#94a3b8" }}>Section</span>
                }
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  All Sections
                </MenuItem>
                {(options.sections || []).map((sec) => (
                  <MenuItem key={sec} value={sec} sx={{ fontSize: 12 }}>
                    {sec}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Created By */}
            <FormControl fullWidth size="small" sx={fieldSx}>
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
                {(options.createdByList || []).map((user) => (
                  <MenuItem key={user} value={user} sx={{ fontSize: 12 }}>
                    {user}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Filter Row 2 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "0.9fr 1.2fr 1.8fr 0.7fr",
              },
              gap: 1.5,
              mb: 1.75,
            }}
          >
            {/* Payment Method */}
            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                displayEmpty
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                renderValue={(selected) =>
                  selected ? selected : <span style={{ color: "#94a3b8" }}>Payment Method</span>
                }
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  All Methods
                </MenuItem>
                {(options.paymentMethods || []).map((mode) => (
                  <MenuItem key={mode} value={mode} sx={{ fontSize: 12 }}>
                    {mode}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Session Multi-select */}
            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                multiple
                displayEmpty
                value={sessions}
                onChange={(e) =>
                  setSessions(
                    typeof e.target.value === "string"
                      ? e.target.value.split(",")
                      : e.target.value
                  )
                }
                renderValue={(selected) => {
                  if (!selected.length) return <span style={{ color: "#94a3b8" }}>Session</span>;
                  return (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                      {selected.map((s) => (
                        <Chip
                          key={s}
                          label={s}
                          size="small"
                          onMouseDown={(e) => e.stopPropagation()}
                          onDelete={() =>
                            setSessions((prev) => prev.filter((item) => item !== s))
                          }
                          deleteIcon={<Close sx={{ fontSize: "11.5px !important" }} />}
                          sx={{ height: 22, fontSize: 11.5, borderRadius: "2px" }}
                        />
                      ))}
                    </Box>
                  );
                }}
              >
                {(options.sessions || []).map((s) => {
                  const isSel = sessions.includes(s);
                  return (
                    <MenuItem
                      key={s}
                      value={s}
                      sx={{
                        fontSize: 12,
                        bgcolor: isSel ? "#fff7ed" : "transparent",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <ListItemText primary={s} primaryTypographyProps={{ fontSize: 12 }} />
                      {isSel && <Check sx={{ fontSize: 15, color: PRIMARY_ORANGE }} />}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>

            {/* Student Status Multi-select */}
            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                multiple
                displayEmpty
                value={studentStatus}
                onChange={(e) =>
                  setStudentStatus(
                    typeof e.target.value === "string"
                      ? e.target.value.split(",")
                      : e.target.value
                  )
                }
                renderValue={(selected) => {
                  if (!selected.length) {
                    return <span style={{ color: "#94a3b8" }}>Student Status</span>;
                  }
                  const visible = selected.slice(0, 2);
                  const extra = selected.length - visible.length;
                  return (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, alignItems: "center" }}>
                      {visible.map((val) => (
                        <Chip
                          key={val}
                          label={val}
                          size="small"
                          onMouseDown={(e) => e.stopPropagation()}
                          onDelete={() =>
                            setStudentStatus((prev) => prev.filter((item) => item !== val))
                          }
                          deleteIcon={<Close sx={{ fontSize: "11.5px !important" }} />}
                          sx={{
                            height: 22,
                            fontSize: 11,
                            borderRadius: "2px",
                            bgcolor: "#f1f5f9",
                          }}
                        />
                      ))}
                      {extra > 0 && (
                        <Chip
                          label={`+${extra} more`}
                          size="small"
                          sx={{ height: 22, fontSize: 11, borderRadius: "2px", bgcolor: "#f1f5f9" }}
                        />
                      )}
                    </Box>
                  );
                }}
              >
                {(options.studentStatuses || []).map((st) => {
                  const isSel = studentStatus.includes(st);
                  return (
                    <MenuItem
                      key={st}
                      value={st}
                      sx={{
                        fontSize: 12,
                        bgcolor: isSel ? "#fff7ed" : "transparent",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <ListItemText primary={st} primaryTypographyProps={{ fontSize: 12 }} />
                      {isSel && <Check sx={{ fontSize: 15, color: PRIMARY_ORANGE }} />}
                    </MenuItem>
                  );
                })}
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
          </Box>

          {/* Column Visibility Checkboxes */}
          <Box
            sx={{
              bgcolor: "#f8fafc",
              borderRadius: "2px",
              px: 2,
              py: 0.75,
              mb: 1.75,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            {[
              { key: "feeDetails", label: "Fee Details" },
              { key: "fatherName", label: "Father Name" },
              { key: "createdBy", label: "Created By" },
              { key: "totalFee", label: "Total Fee" },
              { key: "balance", label: "Balance" },
              { key: "discount", label: "Discount" },
            ].map((item) => (
              <FormControlLabel
                key={item.key}
                control={
                  <Checkbox
                    size="small"
                    checked={cols[item.key]}
                    onChange={() => toggleCol(item.key)}
                    sx={{
                      color: "#cbd5e1",
                      "&.Mui-checked": { color: PRIMARY_ORANGE },
                    }}
                  />
                }
                label={
                  <Typography fontSize={12} color="#475569">
                    {item.label}
                  </Typography>
                }
              />
            ))}
          </Box>

          {/* Print & Export to Excel */}
          <Stack direction="row" spacing={1.25} mb={1.75}>
            <Button
              variant="outlined"
              size="small"
              disabled={!hasSearched || sortedRecords.length === 0}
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
              disabled={!hasSearched || sortedRecords.length === 0}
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
            <Table size="small" sx={{ minWidth: 1200 }}>
              <TableHead sx={HEAD_SX}>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={allSelected}
                      indeterminate={
                        selectedIds.length > 0 && selectedIds.length < sortedRecords.length
                      }
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    S.no
                  </TableCell>
                  {[
                    { key: "username", label: "Username" },
                    { key: "admissionNo", label: "Admission No" },
                    { key: "rollNo", label: "Roll No" },
                    { key: "name", label: "Name" },
                    { key: "className", label: "Class" },
                    { key: "section", label: "Section" },
                    { key: "session", label: "Session" },
                    { key: "status", label: "Status" },
                  ].map((col) => (
                    <TableCell
                      key={col.key}
                      sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}
                    >
                      <TableSortLabel
                        active={sortBy === col.key}
                        direction={sortBy === col.key ? sortDir : "asc"}
                        onClick={() => handleSort(col.key)}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Receipt No
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Payment Date
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Contact No.
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Payment Mode
                  </TableCell>
                  {cols.totalFee && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                      Total
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    Paid
                  </TableCell>
                  {cols.discount && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                      Discount
                    </TableCell>
                  )}
                  {cols.balance && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                      Balance
                    </TableCell>
                  )}
                  {cols.fatherName && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                      Father Name
                    </TableCell>
                  )}
                  {cols.createdBy && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                      Created By
                    </TableCell>
                  )}
                  {cols.feeDetails && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                      Fee Details
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody sx={BODY_SX}>
                {!hasSearched || (!loading && sortedRecords.length === 0) ? (
                  <TableRow>
                    <TableCell colSpan={22} align="center" sx={{ py: 5, borderBottom: 0 }}>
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
                    <TableCell colSpan={22} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedRecords.map((row, idx) => (
                    <TableRow key={row._id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={selectedIds.includes(row._id)}
                          onChange={() => handleToggleRow(row._id)}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, color: "#475569" }}>
                        {row.username || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.admissionNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, color: "#1677ff", fontWeight: 500, whiteSpace: "nowrap" }}>
                        {row.studentId ? (
                          <Box
                            component="span"
                            onClick={() => navigate(`/school/students/admission/view/${row.studentId}`)}
                            sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                          >
                            {row.name}
                          </Box>
                        ) : (
                          row.name
                        )}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.className || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.section || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.session || "-"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11.5,
                          fontWeight: 500,
                          color: statusBadgeColor(row.status),
                        }}
                      >
                        {row.status}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.receiptNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.paymentDate || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.contactNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.paymentMode || "-"}</TableCell>
                      {cols.totalFee && (
                        <TableCell sx={{ fontSize: 11.5 }}>{row.total}</TableCell>
                      )}
                      <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>{row.paid}</TableCell>
                      {cols.discount && (
                        <TableCell sx={{ fontSize: 11.5 }}>{row.discount}</TableCell>
                      )}
                      {cols.balance && (
                        <TableCell sx={{ fontSize: 11.5 }}>{row.balance}</TableCell>
                      )}
                      {cols.fatherName && (
                        <TableCell sx={{ fontSize: 11.5 }}>{row.fatherName || "-"}</TableCell>
                      )}
                      {cols.createdBy && (
                        <TableCell sx={{ fontSize: 11.5 }}>{row.createdBy || "-"}</TableCell>
                      )}
                      {cols.feeDetails && (
                        <TableCell sx={{ fontSize: 11.5, maxWidth: 220 }}>
                          {row.feeDetails || "-"}
                        </TableCell>
                      )}
                      <TableCell>
                        <IconButton
                          size="small"
                          title="Print Receipt Row"
                          onClick={() => {
                            setSelectedIds([row._id]);
                            setTimeout(handlePrint, 50);
                          }}
                        >
                          <PrintOutlined sx={{ fontSize: 15, color: "#475569" }} />
                        </IconButton>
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
        onClose={() => dispatch(clearReceiptWiseFeeReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearReceiptWiseFeeReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}