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
  Collapse,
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
  TextField,
  Typography,
} from "@mui/material";
import {
  AddBoxOutlined,
  CalendarTodayOutlined,
  Check,
  Close,
  DownloadOutlined,
  InboxOutlined,
  IndeterminateCheckBoxOutlined,
  PrintOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { baseUrl } from "../../../environment";
import {
  clearFeeCollectedReportError,
  fetchFeeCollectedOptions,
  resetFeeCollectedResults,
  searchFeeCollectedReport,
} from "../../../state/feeCollectedReportSlice";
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

export default function FeeCollected() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    options,
    summary,
    feeHeadColumns,
    records,
    hasSearched,
    loading,
    error,
  } = useSelector((state) => state.feeCollectedReport);

  const [activeTab, setActiveTab] = useState("fee-collected");

  // Shared & Tab-specific filters
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [classId, setClassId] = useState([]);
  const [section, setSection] = useState([]);
  const [balanceMin, setBalanceMin] = useState("");
  const [balanceMax, setBalanceMax] = useState("");
  const [feeType, setFeeType] = useState([]);
  const [term, setTerm] = useState([]);
  const [studentStatus, setStudentStatus] = useState([]);
  const [statusesInitialized, setStatusesInitialized] = useState(false);
  const [createdBy, setCreatedBy] = useState("");
  const [sessions, setSessions] = useState([]);
  const [bankAccount, setBankAccount] = useState("");

  // Column toggles for Fee Collected
  const [cols, setCols] = useState({
    totalFee: true,
    balance: true,
    discount: true,
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [expandedIds, setExpandedIds] = useState([]);
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchFeeCollectedOptions());
  }, [dispatch]);

  useEffect(() => {
    if (!statusesInitialized && options.studentStatuses?.length) {
      setStudentStatus(options.studentStatuses);
      setStatusesInitialized(true);
    }
  }, [options.studentStatuses, statusesInitialized]);

  const handleTabSwitch = (nextTab) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    setSelectedIds([]);
    setExpandedIds([]);
    setSortBy("");
    dispatch(resetFeeCollectedResults());
  };

  const handleSearch = () => {
    setSelectedIds([]);
    setExpandedIds([]);
    dispatch(
      searchFeeCollectedReport({
        mode: activeTab,
        startDate,
        endDate,
        classId,
        section,
        balanceMin,
        balanceMax,
        feeType,
        term,
        studentStatus,
        createdBy,
        sessions,
        bankAccount,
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
    list.sort((a, b) => {
      if (["total", "amountPaid", "balance", "discount"].includes(sortBy)) {
        return (Number(a[sortBy] || 0) - Number(b[sortBy] || 0)) * mult;
      }
      return (
        String(a[sortBy] || "").localeCompare(String(b[sortBy] || ""), undefined, {
          numeric: true,
        }) * mult
      );
    });
    return list;
  }, [records, sortBy, sortDir]);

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

  const handleToggleExpand = (id) => {
    setExpandedIds((prev) =>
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
        Name: r.name,
        Class: r.className,
        Section: r.section,
        Session: r.session,
        Status: r.status,
        "Roll No": r.rollNo,
        "Adm No": r.admNo,
        Contact: r.contact,
        "Father Name": r.fatherName,
        Date: r.date,
        "Created By": r.createdBy,
        "Receipt No": r.receiptNo,
        "Payment Method": r.paymentMethod,
      };
      if (activeTab === "account-wise") {
        obj["Bank Account"] = r.bankAccount;
        obj["Transaction Ref"] = r.transactionRef;
      }
      if (activeTab === "fee-collected" && cols.totalFee) {
        obj.Total = r.total;
      }
      obj["Amount Paid"] = r.amountPaid;
      if (activeTab === "account-wise" || cols.balance) {
        obj.Balance = r.balance;
      }
      if (activeTab === "account-wise" || cols.discount) {
        obj.Discount = r.discount;
      }
      for (const head of feeHeadColumns) {
        obj[head] = r.feeHeads?.[head] || 0;
      }
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      ws,
      activeTab === "account-wise" ? "Account Wise" : "Fee Collected"
    );
    XLSX.writeFile(
      wb,
      `${activeTab === "account-wise" ? "Account_Wise_" : ""}Fee_Collected_Report_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`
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

    const printWin = window.open("", "_blank", "width=1200,height=800");
    if (!printWin) return;

    if (activeTab === "account-wise") {
      let sumPaid = 0;
      let sumCash = 0;
      let sumOnline = 0;
      let sumDiscount = 0;
      let sumBalance = 0;
      const headTotals = {};

      for (const r of rows) {
        sumPaid += r.amountPaid;
        sumDiscount += r.discount;
        sumBalance += r.balance;
        if (String(r.paymentMethod || "").toLowerCase() === "cash") sumCash += r.amountPaid;
        else sumOnline += r.amountPaid;
        for (const head of feeHeadColumns) {
          headTotals[head] = (headTotals[head] || 0) + (r.feeHeads?.[head] || 0);
        }
      }

      const bodyRows = rows
        .map(
          (r, i) => `
          <tr>
            <td>${i + 1}</td>
            <td><strong>${r.name}</strong><br/><span style="font-size:10px;color:#555">Roll: ${r.rollNo || "-"} Adm: ${r.admNo || "-"}</span></td>
            <td>${r.className}${r.section ? `-${r.section}` : ""}</td>
            <td>${r.date}</td>
            <td>${r.receiptNo}</td>
            <td>${r.paymentMethod}</td>
            <td>${r.amountPaid}</td>
            <td>${r.balance}</td>
            <td>${r.discount}</td>
            ${feeHeadColumns.map((h) => `<td>${r.feeHeads?.[h] || 0}</td>`).join("")}
          </tr>`
        )
        .join("");

      printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Account Wise Fee Collected Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 22px; color: #111; }
    .header { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 8px; }
    .logo { position: absolute; left: 0; top: 0; width: 60px; height: 60px; object-fit: contain; }
    .school-info { text-align: center; }
    .school-info h2 { margin: 0; font-size: 17px; }
    .school-info p { margin: 2px 0; font-size: 11px; color: #333; }
    .title { text-align: center; font-weight: 700; font-size: 14px; margin: 10px 0 6px; }
    .meta { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 14px; }
    th, td { border: 1px solid #bbb; padding: 5px 6px; text-align: left; }
    th { background: #2c3e50; color: #fff; font-weight: 600; }
    .total-row { background: #f1f5f9; font-weight: 700; }
    .summary-title { font-weight: 700; font-size: 13px; margin-bottom: 6px; }
  </style>
</head>
<body>
  <div class="header">
    ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="Logo" />` : ""}
    <div class="school-info">
      <h2>${(school.school_name || "SCHOOL NAME").toUpperCase()}</h2>
      <p>${[school.address, school.email ? `Email: ${school.email}` : "", school.phone ? `Ph: ${school.phone}` : ""].filter(Boolean).join(" | ")}</p>
    </div>
  </div>
  <div class="title">Account Wise Fee Collected Report</div>
  <div class="meta">
    <div>From: ${startDate || "-"} To: ${endDate || "-"}</div>
    <div>Print Date: ${printDate} | Total Collection: ${summary.totalCollected || sumPaid}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No</th>
        <th>Student Details</th>
        <th>Class</th>
        <th>Date</th>
        <th>Rcpt No</th>
        <th>Payment Details</th>
        <th>Paid</th>
        <th>Balance</th>
        <th>Discount</th>
        ${feeHeadColumns.map((h) => `<th>${h}</th>`).join("")}
      </tr>
    </thead>
    <tbody>
      ${bodyRows}
      <tr class="total-row">
        <td colspan="6">TOTAL</td>
        <td>${sumPaid}</td>
        <td>${sumBalance}</td>
        <td>${sumDiscount}</td>
        ${feeHeadColumns.map((h) => `<td>${headTotals[h] || 0}</td>`).join("")}
      </tr>
    </tbody>
  </table>
  <div class="summary-title">Summary (Selected Records)</div>
  <table>
    <thead>
      <tr>
        <th>Total Collected</th>
        <th>Cash</th>
        <th>Online</th>
        <th>Discount</th>
        <th>Balance</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${sumPaid}</td>
        <td>${sumCash}</td>
        <td>${sumOnline}</td>
        <td>${sumDiscount}</td>
        <td>${sumBalance}</td>
      </tr>
    </tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
      printWin.document.close();
      return;
    }

    // Fee Collected Print
    const bodyRows = rows
      .map(
        (r) => `
      <tr>
        <td>${r.username || ""}</td>
        <td>${r.name || ""}</td>
        <td>${r.className || ""}</td>
        <td>${r.section || ""}</td>
        <td>${r.session || ""}</td>
        <td>${r.status || ""}</td>
        <td>${r.rollNo || ""}</td>
        <td>${r.admNo || ""}</td>
        <td>${r.contact || ""}</td>
        <td>${r.fatherName || ""}</td>
        <td>${r.date || ""}</td>
        <td>${r.createdBy || ""}</td>
        <td>${r.receiptNo || ""}</td>
        <td>${r.paymentMethod || ""}</td>
        <td>${r.amountPaid}</td>
        ${feeHeadColumns.map((h) => `<td>${r.feeHeads?.[h] || 0}</td>`).join("")}
      </tr>`
      )
      .join("");

    printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Fee Collected Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; color: #111; }
    .header { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 10px; }
    .logo { position: absolute; left: 0; top: 0; width: 60px; height: 60px; object-fit: contain; }
    .school-info { text-align: center; }
    .school-info h2 { margin: 0; font-size: 17px; }
    .school-info p { margin: 2px 0; font-size: 11px; color: #333; }
    .title { text-align: center; font-weight: 700; font-size: 14px; margin: 10px 0 8px; }
    .meta { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th, td { border: 1px solid #999; padding: 4px 5px; text-align: left; }
    th { background: #f2f2f2; font-weight: 700; }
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
  <div class="title">Fee Collected Report</div>
  <div class="meta">
    <div>From Date: ${startDate || ""}<br/>Print Date: ${printDate}</div>
    <div>To Date: ${endDate || ""}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Username</th>
        <th>Name</th>
        <th>Class</th>
        <th>Section</th>
        <th>Session</th>
        <th>Status</th>
        <th>Roll No</th>
        <th>Admn No</th>
        <th>Contact no.</th>
        <th>Father Name</th>
        <th>Date</th>
        <th>Created By</th>
        <th>Receipt No</th>
        <th>Payment Method</th>
        <th>Amount Paid</th>
        ${feeHeadColumns.map((h) => `<th>${h}</th>`).join("")}
      </tr>
    </thead>
    <tbody>${bodyRows}</tbody>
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
    : {
        totalFee: 0,
        totalPaid: 0,
        totalCollected: 0,
        totalDiscount: 0,
        totalBalance: 0,
        cashPaid: 0,
        onlinePaid: 0,
        totalRecords: 0,
      };

  const renderMultiSelect = (label, value, setValue, items, getValue = (x) => x, getLabel = (x) => x) => (
    <FormControl fullWidth size="small" sx={fieldSx}>
      <Select
        multiple
        displayEmpty
        value={value}
        onChange={(e) =>
          setValue(typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value)
        }
        renderValue={(selected) => {
          if (!selected.length) return <span style={{ color: "#94a3b8" }}>{label}</span>;
          const visible = selected.slice(0, 2);
          const extra = selected.length - visible.length;
          return (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, alignItems: "center" }}>
              {visible.map((val) => {
                const found = items.find((it) => getValue(it) === val);
                const chipLabel = found ? getLabel(found) : val;
                return (
                  <Chip
                    key={val}
                    label={chipLabel}
                    size="small"
                    onMouseDown={(e) => e.stopPropagation()}
                    onDelete={() => setValue((prev) => prev.filter((item) => item !== val))}
                    deleteIcon={<Close sx={{ fontSize: "11.5px !important" }} />}
                    sx={{ height: 22, fontSize: 11, borderRadius: "2px", bgcolor: "#ede9fe", color: "#5b21b6", fontWeight: 600 }}
                  />
                );
              })}
              {extra > 0 && (
                <Chip
                  label={`+${extra} more`}
                  size="small"
                  sx={{ height: 22, fontSize: 11, borderRadius: "2px", bgcolor: "#ede9fe", color: "#5b21b6", fontWeight: 600 }}
                />
              )}
            </Box>
          );
        }}
      >
        {items.map((it) => {
          const val = getValue(it);
          const txt = getLabel(it);
          const isSel = value.includes(val);
          return (
            <MenuItem
              key={val}
              value={val}
              sx={{
                fontSize: 11.5,
                bgcolor: isSel ? "#f5f3ff" : "transparent",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <ListItemText primary={txt} primaryTypographyProps={{ fontSize: 11.5 }} />
              {isSel && <Check sx={{ fontSize: 15, color: PRIMARY_ORANGE }} />}
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );

  const renderStatusSelect = () => (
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
          if (!selected.length) return <span style={{ color: "#94a3b8" }}>Student Status</span>;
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
                  sx={{ height: 22, fontSize: 11, borderRadius: "2px", bgcolor: "#ede9fe", color: "#5b21b6", fontWeight: 600 }}
                />
              ))}
              {extra > 0 && (
                <Chip
                  label={`+${extra} more`}
                  size="small"
                  sx={{ height: 22, fontSize: 11, borderRadius: "2px", bgcolor: "#ede9fe", color: "#5b21b6", fontWeight: 600 }}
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
                fontSize: 11.5,
                bgcolor: isSel ? "#f5f3ff" : "transparent",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <ListItemText primary={st} primaryTypographyProps={{ fontSize: 11.5 }} />
              {isSel && <Check sx={{ fontSize: 15, color: PRIMARY_ORANGE }} />}
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );

  const renderSessionSelect = () => (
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
                fontSize: 11.5,
                bgcolor: isSel ? "#f5f3ff" : "transparent",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <ListItemText primary={s} primaryTypographyProps={{ fontSize: 11.5 }} />
              {isSel && <Check sx={{ fontSize: 15, color: PRIMARY_ORANGE }} />}
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );

  const renderDateRange = () => (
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
  );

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
          {/* Header + Mode Switcher */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            mb={2.25}
          >
            <Typography fontSize={15.5} fontWeight={600} color="#1e293b">
              Fee Collected Report
            </Typography>

            <Stack direction="row" spacing={0.5}>
              <Button
                variant={activeTab === "fee-collected" ? "contained" : "outlined"}
                size="small"
                disableElevation
                onClick={() => handleTabSwitch("fee-collected")}
                sx={{
                  textTransform: "none",
                  fontSize: 11,
                  fontWeight: 600,
                  borderRadius: "2px",
                  ...(activeTab === "fee-collected"
                    ? { bgcolor: PRIMARY_ORANGE, "&:hover": { filter: "brightness(1.1)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(109,40,217,.35)" } }
                    : { borderColor: "#d9d9d9", color: "#475569" }),
                }}
              >
                Fee Collected
              </Button>
              <Button
                variant={activeTab === "account-wise" ? "contained" : "outlined"}
                size="small"
                disableElevation
                onClick={() => handleTabSwitch("account-wise")}
                sx={{
                  textTransform: "none",
                  fontSize: 11,
                  fontWeight: 600,
                  borderRadius: "2px",
                  ...(activeTab === "account-wise"
                    ? { bgcolor: PRIMARY_ORANGE, "&:hover": { filter: "brightness(1.1)", transform: "translateY(-1px)", boxShadow: "0 4px 10px rgba(109,40,217,.35)" } }
                    : { borderColor: "#d9d9d9", color: "#475569" }),
                }}
              >
                Account Wise
              </Button>
            </Stack>
          </Stack>

          {/* 5 KPI Cards */}
          {activeTab === "fee-collected" ? (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(5, 1fr)" },
                gap: 2,
                mb: 3,
              }}
            >
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #ff7a45 0%, #f96332 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalFee)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Fee
                </Typography>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #37a14c 0%, #2b8a3e 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalPaid)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Paid
                </Typography>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #ffa900 0%, #f08c00 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalDiscount)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Discount
                </Typography>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #e03131 0%, #c92a2a 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalBalance)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Balance
                </Typography>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2,
                  px: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                  border: "1px solid #d8f5a2",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #ebfbee 0%, #e7f5ff 100%)",
                }}
              >
                <Box textAlign="center" sx={{ flex: 1 }}>
                  <Typography fontSize={14} fontWeight={700} color="#2b8a3e">
                    {formatINR(kpi.cashPaid)}
                  </Typography>
                  <Typography fontSize={11.5} color="#2b8a3e" mt={0.25}>
                    Cash Paid
                  </Typography>
                </Box>
                <Box sx={{ width: "1px", height: 36, bgcolor: "#cbd5e1" }} />
                <Box textAlign="center" sx={{ flex: 1 }}>
                  <Typography fontSize={14} fontWeight={700} color="#1971c2">
                    {formatINR(kpi.onlinePaid)}
                  </Typography>
                  <Typography fontSize={11.5} color="#1971c2" mt={0.25}>
                    Online Paid
                  </Typography>
                </Box>
              </Box>
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(5, 1fr)" },
                gap: 2,
                mb: 3,
              }}
            >
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #37a14c 0%, #2b8a3e 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalCollected)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Collected
                </Typography>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #ffa900 0%, #f08c00 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalDiscount)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Discount
                </Typography>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #e03131 0%, #c92a2a 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalBalance)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Balance
                </Typography>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2,
                  px: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                  border: "1px solid #d8f5a2",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #ebfbee 0%, #e7f5ff 100%)",
                }}
              >
                <Box textAlign="center" sx={{ flex: 1 }}>
                  <Typography fontSize={14} fontWeight={700} color="#2b8a3e">
                    {formatINR(kpi.cashPaid)}
                  </Typography>
                  <Typography fontSize={11.5} color="#2b8a3e" mt={0.25}>
                    Cash Paid
                  </Typography>
                </Box>
                <Box sx={{ width: "1px", height: 36, bgcolor: "#cbd5e1" }} />
                <Box textAlign="center" sx={{ flex: 1 }}>
                  <Typography fontSize={14} fontWeight={700} color="#1971c2">
                    {formatINR(kpi.onlinePaid)}
                  </Typography>
                  <Typography fontSize={11.5} color="#1971c2" mt={0.25}>
                    Online Paid
                  </Typography>
                </Box>
              </Box>
              <Box
                sx={{
                  borderRadius: "2px",
                  py: 2.5,
                  px: 2,
                  textAlign: "center",
                  color: "#fff",
                  animation: `${fadeUp} .5s ease both`,
                transition: "transform .2s ease, box-shadow .2s ease",
                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 14px rgba(0,0,0,.18)" },
                background: "linear-gradient(135deg, #ff7a45 0%, #f96332 100%)",
                }}
              >
                <Typography fontSize={19} fontWeight={700}>
                  {formatINR(kpi.totalRecords)}
                </Typography>
                <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                  Total Records
                </Typography>
              </Box>
            </Box>
          )}

          {/* Filters */}
          {activeTab === "fee-collected" ? (
            <>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
                  gap: 1.5,
                  mb: 1.5,
                }}
              >
                {renderDateRange()}

                {renderMultiSelect("Class", classId, setClassId, options.classes || [], (c) => c._id, (c) => c.label)}
                {renderMultiSelect("Section", section, setSection, options.sections || [])}

                <TextField
                  size="small"
                  type="number"
                  placeholder="Balance >="
                  value={balanceMin}
                  onChange={(e) => setBalanceMin(e.target.value)}
                  sx={fieldSx}
                />
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
                  gap: 1.5,
                  mb: 1.5,
                }}
              >
                <TextField
                  size="small"
                  type="number"
                  placeholder="Balance <="
                  value={balanceMax}
                  onChange={(e) => setBalanceMax(e.target.value)}
                  sx={fieldSx}
                />

                {renderMultiSelect("Fee Type", feeType, setFeeType, options.feeTypes || [])}
                {renderMultiSelect("Select Term", term, setTerm, options.terms || [])}
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "1.3fr 1fr 1fr" },
                  gap: 1.5,
                  mb: 1.5,
                }}
              >
                {renderStatusSelect()}

                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={createdBy}
                    onChange={(e) => setCreatedBy(e.target.value)}
                    renderValue={(selected) =>
                      selected ? selected : <span style={{ color: "#94a3b8" }}>Created By</span>
                    }
                  >
                    <MenuItem value="" sx={{ fontSize: 11.5 }}>
                      All Users
                    </MenuItem>
                    {(options.createdByList || []).map((u) => (
                      <MenuItem key={u} value={u} sx={{ fontSize: 11.5 }}>
                        {u}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {renderSessionSelect()}
              </Box>

              <Box mb={1.75}>
                <Button
                  variant="contained"
                  disableElevation
                  onClick={handleSearch}
                  disabled={loading}
                  sx={{
                    height: 36,
                    minWidth: 200,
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

              {/* Column Toggle Checkboxes */}
              <Box
                sx={{
                  bgcolor: "#f8fafc",
                  borderRadius: "2px",
                  px: 2,
                  py: 0.5,
                  mb: 1.75,
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                {[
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
                        onChange={() =>
                          setCols((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                        }
                        sx={{
                          color: "#cbd5e1",
                          "&.Mui-checked": { color: PRIMARY_ORANGE },
                        }}
                      />
                    }
                    label={
                      <Typography fontSize={11} color="#475569">
                        {item.label}
                      </Typography>
                    }
                  />
                ))}
              </Box>
            </>
          ) : (
            /* Account Wise Filters */
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  lg: "1fr 1fr 0.9fr 0.9fr 1.2fr 1.3fr auto",
                },
                gap: 1.25,
                alignItems: "center",
                mb: 2,
              }}
            >
              {renderSessionSelect()}

              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  renderValue={(selected) =>
                    selected ? selected : <span style={{ color: "#94a3b8" }}>Bank Account</span>
                  }
                >
                  <MenuItem value="" sx={{ fontSize: 11.5 }}>
                    All Accounts
                  </MenuItem>
                  {(options.bankAccounts || []).map((acc) => (
                    <MenuItem key={acc} value={acc} sx={{ fontSize: 11.5 }}>
                      {acc}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {renderMultiSelect("Class", classId, setClassId, options.classes || [], (c) => c._id, (c) => c.label)}
              {renderMultiSelect("Section", section, setSection, options.sections || [])}

              {renderStatusSelect()}
              {renderDateRange()}

              <Button
                variant="contained"
                disableElevation
                onClick={handleSearch}
                disabled={loading}
                sx={{
                  height: 38,
                  px: 2.25,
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
          )}

          {/* Select All + Print + Export to Excel */}
          <Stack direction="row" spacing={1.25} mb={1.75} flexWrap="wrap" useFlexGap>
            {hasSearched && sortedRecords.length > 0 && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => handleSelectAll(!allSelected)}
                sx={{
                  textTransform: "none",
                  fontSize: 11,
                  borderColor: "#d9d9d9",
                  color: "#334155",
                  borderRadius: "2px",
                }}
              >
                {allSelected
                  ? `Deselect All (${sortedRecords.length})`
                  : `Select All ${sortedRecords.length} Records`}
              </Button>
            )}
            <Button
              variant="outlined"
              size="small"
              disabled={!hasSearched || sortedRecords.length === 0}
              startIcon={<PrintOutlined sx={{ fontSize: 15 }} />}
              onClick={handlePrint}
              sx={softBtn("#1c7ed6")}
            >
              Print
            </Button>
            <Button
              variant="outlined"
              size="small"
              disabled={!hasSearched || sortedRecords.length === 0}
              startIcon={<DownloadOutlined sx={{ fontSize: 15 }} />}
              onClick={handleExportExcel}
              sx={softBtn("#2b8a3e")}
            >
              Export to Excel
            </Button>
          </Stack>

          {/* Data Table (NO pagination) */}
          <TableContainer sx={tableSx}>
            <Table size="small" sx={{ minWidth: 1350 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  {activeTab === "account-wise" && <TableCell sx={{ width: 38 }} />}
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
                    { key: "name", label: "Name" },
                    { key: "className", label: "Class" },
                    { key: "section", label: "Section" },
                    { key: "session", label: "Session" },
                    ...(activeTab === "fee-collected" ? [{ key: "status", label: "Status" }] : []),
                    { key: "rollNo", label: "Roll No" },
                    { key: "admNo", label: "Adm No" },
                    { key: "contact", label: "Contact" },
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
                    Father Name
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                    Date
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Created By
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Receipt No
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    Payment Method
                  </TableCell>
                  {activeTab === "account-wise" && (
                    <>
                      <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                        Bank Account
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                        Transaction Ref
                      </TableCell>
                    </>
                  )}
                  {activeTab === "fee-collected" && cols.totalFee && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                      <TableSortLabel
                        active={sortBy === "total"}
                        direction={sortBy === "total" ? sortDir : "asc"}
                        onClick={() => handleSort("total")}
                      >
                        Total
                      </TableSortLabel>
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}>
                    <TableSortLabel
                      active={sortBy === "amountPaid"}
                      direction={sortBy === "amountPaid" ? sortDir : "asc"}
                      onClick={() => handleSort("amountPaid")}
                    >
                      Amount Paid
                    </TableSortLabel>
                  </TableCell>
                  {(activeTab === "account-wise" || cols.balance) && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                      Balance
                    </TableCell>
                  )}
                  {(activeTab === "account-wise" || cols.discount) && (
                    <TableCell sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155" }}>
                      Discount
                    </TableCell>
                  )}
                  {activeTab === "fee-collected" &&
                    feeHeadColumns.map((head) => (
                      <TableCell
                        key={head}
                        sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}
                      >
                        {head}
                      </TableCell>
                    ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {!hasSearched || (!loading && sortedRecords.length === 0) ? (
                  <TableRow>
                    <TableCell colSpan={26} align="center" sx={{ py: 5, borderBottom: 0 }}>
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
                    <TableCell colSpan={26} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedRecords.map((row, idx) => {
                    const isExpanded = expandedIds.includes(row._id);
                    return (
                      <React.Fragment key={row._id}>
                        <TableRow hover>
                          {activeTab === "account-wise" && (
                            <TableCell sx={{ p: 0.5 }}>
                              <IconButton
                                size="small"
                                onClick={() => handleToggleExpand(row._id)}
                                sx={{ color: isExpanded ? PRIMARY_ORANGE : "#94a3b8" }}
                              >
                                {isExpanded ? (
                                  <IndeterminateCheckBoxOutlined sx={{ fontSize: 17 }} />
                                ) : (
                                  <AddBoxOutlined sx={{ fontSize: 17 }} />
                                )}
                              </IconButton>
                            </TableCell>
                          )}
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
                          {activeTab === "fee-collected" && (
                            <TableCell
                              sx={{
                                fontSize: 11.5,
                                fontWeight: 500,
                                color: statusBadgeColor(row.status),
                              }}
                            >
                              {row.status}
                            </TableCell>
                          )}
                          <TableCell sx={{ fontSize: 11.5 }}>{row.rollNo || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5 }}>{row.admNo || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5 }}>{row.contact || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                            {row.fatherName || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                            {row.date || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                            {row.createdBy || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 11.5 }}>{row.receiptNo || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 11.5 }}>{row.paymentMethod || "-"}</TableCell>
                          {activeTab === "account-wise" && (
                            <>
                              <TableCell sx={{ fontSize: 11.5 }}>{row.bankAccount || "-"}</TableCell>
                              <TableCell sx={{ fontSize: 11.5 }}>
                                {row.transactionRef || "-"}
                              </TableCell>
                            </>
                          )}
                          {activeTab === "fee-collected" && cols.totalFee && (
                            <TableCell sx={{ fontSize: 11.5 }}>{row.total}</TableCell>
                          )}
                          <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>
                            {row.amountPaid}
                          </TableCell>
                          {(activeTab === "account-wise" || cols.balance) && (
                            <TableCell sx={{ fontSize: 11.5 }}>{row.balance}</TableCell>
                          )}
                          {(activeTab === "account-wise" || cols.discount) && (
                            <TableCell sx={{ fontSize: 11.5 }}>{row.discount}</TableCell>
                          )}
                          {activeTab === "fee-collected" &&
                            feeHeadColumns.map((head) => (
                              <TableCell key={head} sx={{ fontSize: 11.5 }}>
                                {row.feeHeads?.[head] || 0}
                              </TableCell>
                            ))}
                        </TableRow>

                        {activeTab === "account-wise" && (
                          <TableRow>
                            <TableCell colSpan={22} sx={{ py: 0, borderBottom: isExpanded ? 1 : 0 }}>
                              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                <Box sx={{ p: 1.5, bgcolor: "#f8fafc" }}>
                                  <Typography fontSize={11.5} fontWeight={600} mb={0.75}>
                                    Fee Breakdown (Receipt #{row.receiptNo})
                                  </Typography>
                                  <Stack direction="row" spacing={2} flexWrap="wrap">
                                    {Object.entries(row.feeHeads || {}).map(([head, amt]) => (
                                      <Chip
                                        key={head}
                                        size="small"
                                        label={`${head}: ${formatINR(amt)}`}
                                        sx={{ bgcolor: "#fff", border: "1px solid #e2e8f0" }}
                                      />
                                    ))}
                                  </Stack>
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearFeeCollectedReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearFeeCollectedReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}