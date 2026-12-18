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
  clearFeeBalanceReportError,
  fetchFeeBalanceOptions,
  searchFeeBalanceReport,
} from "../../../state/feeBalanceReportSlice";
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

export default function FeeBalance() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { options, summary, feeHeadColumns, records, hasSearched, loading, error } =
    useSelector((state) => state.feeBalanceReport);

  const [classId, setClassId] = useState([]);
  const [section, setSection] = useState([]);
  const [balanceMin, setBalanceMin] = useState("");
  const [balanceMax, setBalanceMax] = useState("");
  const [feeType, setFeeType] = useState([]);
  const [term, setTerm] = useState([]);
  const [studentStatus, setStudentStatus] = useState("CURRENTLY STUDYING");

  const [exportCols, setExportCols] = useState({
    username: true,
    className: true,
    section: true,
    rollNo: true,
    admNo: true,
    contact: true,
    fatherName: true,
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchFeeBalanceOptions());
  }, [dispatch]);

  const handleSearch = () => {
    setSelectedIds([]);
    dispatch(
      searchFeeBalanceReport({
        classId,
        section,
        balanceMin,
        balanceMax,
        feeType,
        term,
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
    list.sort((a, b) => {
      if (["totalFee", "adjustmentFee", "totalPaid", "balance"].includes(sortBy)) {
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
      const obj = { "S.No.": idx + 1, Name: r.name };
      if (exportCols.username) obj.Username = r.username;
      if (exportCols.className) obj.Class = r.className;
      if (exportCols.section) obj.Section = r.section;
      if (exportCols.rollNo) obj["Roll No"] = r.rollNo;
      if (exportCols.admNo) obj["Adm No"] = r.admNo;
      if (exportCols.contact) obj.Contact = r.contact;
      if (exportCols.fatherName) obj["Father Name"] = r.fatherName;
      obj["Total Fee"] = r.totalFee;
      obj["Adjustment Fee"] = r.adjustmentFee;
      obj["Total Paid"] = r.totalPaid;
      obj.Balance = r.balance;
      for (const head of feeHeadColumns) {
        obj[head] = r.headBalances?.[head] ?? 0;
      }
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fee Balance Report");
    XLSX.writeFile(
      wb,
      `Fee_Balance_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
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
    const termTitle = term.length ? term.join(", ") : (options.terms || []).join(", ");

    const htmlRows = rows
      .map(
        (r) => `
      <tr>
        <td>${r.name || ""}</td>
        ${exportCols.username ? `<td>${r.username || ""}</td>` : ""}
        ${exportCols.className ? `<td>${r.className || ""}</td>` : ""}
        ${exportCols.section ? `<td>${r.section || ""}</td>` : ""}
        ${exportCols.rollNo ? `<td>${r.rollNo || ""}</td>` : ""}
        ${exportCols.admNo ? `<td>${r.admNo || ""}</td>` : ""}
        ${exportCols.contact ? `<td>${r.contact || ""}</td>` : ""}
        ${exportCols.fatherName ? `<td>${r.fatherName || ""}</td>` : ""}
        <td>${r.totalFee}</td>
        <td>${r.adjustmentFee}</td>
        <td>${r.totalPaid}</td>
        <td>${r.balance}</td>
        ${feeHeadColumns.map((h) => `<td>${r.headBalances?.[h] ?? 0}</td>`).join("")}
      </tr>`
      )
      .join("");

    const printWin = window.open("", "_blank", "width=1250,height=800");
    if (!printWin) return;

    printWin.document.write(`<!doctype html>
<html>
<head>
  <title>Fee Balance Report</title>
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
  <div class="title">Fee Balance Report</div>
  <div class="meta">
    <div>${termTitle ? `Term: ${termTitle}` : ""}</div>
    <div>Print Date: ${printDate}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Name</th>
        ${exportCols.username ? "<th>Username</th>" : ""}
        ${exportCols.className ? "<th>Class</th>" : ""}
        ${exportCols.section ? "<th>Section</th>" : ""}
        ${exportCols.rollNo ? "<th>Roll No</th>" : ""}
        ${exportCols.admNo ? "<th>Admn No</th>" : ""}
        ${exportCols.contact ? "<th>Contact no.</th>" : ""}
        ${exportCols.fatherName ? "<th>Father Name</th>" : ""}
        <th>Total Fee</th>
        <th>Adjustment Fee</th>
        <th>Total Paid</th>
        <th>Balance</th>
        ${feeHeadColumns.map((h) => `<th>${h}</th>`).join("")}
      </tr>
    </thead>
    <tbody>${htmlRows}</tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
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

  const kpi = hasSearched
    ? summary
    : { totalFee: 0, adjustmentFee: 0, totalPaid: 0, totalBalance: 0 };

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
            sx={{ mb: 2.25, letterSpacing: "0.04em", background: "linear-gradient(90deg,#6d28d9,#db2777,#f26522)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block" }}
          >
            FEE BALANCE REPORT
          </Typography>

          {/* 4 KPI Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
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
                background: "linear-gradient(135deg, #ffa900 0%, #f08c00 100%)",
              }}
            >
              <Typography fontSize={19} fontWeight={700}>
                {formatINR(kpi.adjustmentFee)}
              </Typography>
              <Typography fontSize={11} sx={{ opacity: 0.92, mt: 0.5 }}>
                Adjustment Fee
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
          </Box>

          {/* Filter Row 1 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
              gap: 1.5,
              mb: 1.5,
            }}
          >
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
            <TextField
              size="small"
              type="number"
              placeholder="Balance <="
              value={balanceMax}
              onChange={(e) => setBalanceMax(e.target.value)}
              sx={fieldSx}
            />
          </Box>

          {/* Filter Row 2 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
              gap: 1.5,
              mb: 1.75,
            }}
          >
            {renderMultiSelect("Fee Type", feeType, setFeeType, options.feeTypes || [])}
            {renderMultiSelect("Select Term", term, setTerm, options.terms || [])}

            <FormControl fullWidth size="small" sx={fieldSx}>
              <Select
                displayEmpty
                value={studentStatus}
                onChange={(e) => setStudentStatus(e.target.value)}
                renderValue={(selected) =>
                  selected ? selected : <span style={{ color: "#94a3b8" }}>Student Status</span>
                }
              >
                <MenuItem value="" sx={{ fontSize: 11.5 }}>
                  All Status
                </MenuItem>
                {(options.studentStatuses || []).map((st) => (
                  <MenuItem
                    key={st}
                    value={st}
                    sx={{
                      fontSize: 11.5,
                      "&.Mui-selected": { bgcolor: "#f5f3ff", fontWeight: 600 },
                    }}
                  >
                    {st}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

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

          {/* Select columns for Excel / Print */}
          <Box
            sx={{
              border: "1px solid #e5e7eb",
              borderRadius: "2px",
              px: 2,
              py: 1.25,
              mb: 1.75,
            }}
          >
            <Typography fontSize={11} fontWeight={600} color="#334155" mb={0.5}>
              Select columns for Excel / Print:
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={1}>
              {[
                { key: "username", label: "Username" },
                { key: "className", label: "Class" },
                { key: "section", label: "Section" },
                { key: "rollNo", label: "Roll No" },
                { key: "admNo", label: "Admn No" },
                { key: "contact", label: "Contact No" },
                { key: "fatherName", label: "Father Name" },
              ].map((col) => (
                <FormControlLabel
                  key={col.key}
                  control={
                    <Checkbox
                      size="small"
                      checked={exportCols[col.key]}
                      onChange={() =>
                        setExportCols((prev) => ({ ...prev, [col.key]: !prev[col.key] }))
                      }
                      sx={{
                        color: "#cbd5e1",
                        "&.Mui-checked": { color: PRIMARY_ORANGE },
                      }}
                    />
                  }
                  label={
                    <Typography fontSize={11} color="#334155">
                      {col.label}
                    </Typography>
                  }
                />
              ))}
            </Stack>
          </Box>

          {/* Print & Export to Excel */}
          <Stack direction="row" spacing={1.25} mb={1.75}>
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

          {/* Table (NO pagination) */}
          <TableContainer sx={tableSx}>
            <Table size="small" sx={{ minWidth: 1250 }}>
              <TableHead>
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
                    { key: "name", label: "Name" },
                    { key: "className", label: "Class" },
                    { key: "section", label: "Section" },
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
                  {[
                    { key: "totalFee", label: "Total Fee" },
                    { key: "adjustmentFee", label: "Adjustment Fee" },
                    { key: "totalPaid", label: "Total Paid" },
                    { key: "balance", label: "Balance" },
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
                  {hasSearched &&
                    feeHeadColumns.map((col) => (
                      <TableCell
                        key={col}
                        sx={{ fontWeight: 600, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap" }}
                      >
                        {col}
                      </TableCell>
                    ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {!hasSearched || (!loading && sortedRecords.length === 0) ? (
                  <TableRow>
                    <TableCell
                      colSpan={hasSearched ? feeHeadColumns.length + 14 : 14}
                      align="center"
                      sx={{ py: 5, borderBottom: 0 }}
                    >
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
                    <TableCell
                      colSpan={feeHeadColumns.length + 14}
                      align="center"
                      sx={{ py: 5 }}
                    >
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
                      <TableCell
                        sx={{
                          fontSize: 11.5,
                          color: "#1677ff",
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Box
                          component="span"
                          onClick={() => navigate(`/school/students/admission/view/${row.studentId || row._id}`)}
                          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                        >
                          {row.name}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.className || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.section || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.rollNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.admNo || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.contact || "-"}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                        {row.fatherName || "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.totalFee}</TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.adjustmentFee}</TableCell>
                      <TableCell sx={{ fontSize: 11.5, fontWeight: 600 }}>
                        {row.totalPaid}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11.5 }}>{row.balance}</TableCell>
                      {feeHeadColumns.map((col) => (
                        <TableCell key={col} sx={{ fontSize: 11.5 }}>
                          {row.headBalances?.[col] ?? 0}
                        </TableCell>
                      ))}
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
        onClose={() => dispatch(clearFeeBalanceReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearFeeBalanceReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}