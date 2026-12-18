import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import {
  clearInventoryStockReportError,
  fetchInventoryStockReport,
} from "../../../state/inventoryStockReportSlice";
import { baseUrl } from "../../../environment";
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


const ACCENT = "#6d28d9";

const formatNumber = (val) => {
  const num = Number(val || 0);
  if (!Number.isFinite(num)) return "0";
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
};

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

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

export default function InventoryStock() {
  const dispatch = useDispatch();
  const { items, school, loading, error } = useSelector(
    (state) => state.inventoryStockReport
  );

  const [searchText, setSearchText] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    dispatch(fetchInventoryStockReport());
  }, [dispatch]);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (row) =>
        String(row.itemName || "").toLowerCase().includes(q) ||
        String(row.category || "").toLowerCase().includes(q)
    );
  }, [items, searchText]);

  const filteredTotals = useMemo(() => {
    return filteredRows.reduce(
      (acc, r) => {
        acc.quantity += Number(r.quantity || 0);
        acc.purchasePrice += Number(r.purchasePrice || 0);
        acc.sellingPrice += Number(r.sellingPrice || 0);
        acc.totalPurchaseValue += Number(r.totalPurchaseValue || 0);
        acc.totalSellValue += Number(r.totalSellValue || 0);
        acc.totalProfit += Number(r.totalProfit || 0);
        return acc;
      },
      {
        quantity: 0,
        purchasePrice: 0,
        sellingPrice: 0,
        totalPurchaseValue: 0,
        totalSellValue: 0,
        totalProfit: 0,
      }
    );
  }, [filteredRows]);

  const allSelected =
    filteredRows.length > 0 &&
    filteredRows.every((row) => selectedIds.includes(row._id));
  const someSelected =
    filteredRows.some((row) => selectedIds.includes(row._id)) && !allSelected;

  const handleToggleAll = (checked) => {
    if (checked) {
      setSelectedIds(filteredRows.map((row) => row._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getActiveRows = () => {
    if (selectedIds.length > 0) {
      const selectedSet = new Set(selectedIds);
      return filteredRows.filter((row) => selectedSet.has(row._id));
    }
    return filteredRows;
  };

  const computeRowTotals = (rows) =>
    rows.reduce(
      (acc, r) => {
        acc.quantity += Number(r.quantity || 0);
        acc.purchasePrice += Number(r.purchasePrice || 0);
        acc.sellingPrice += Number(r.sellingPrice || 0);
        acc.totalPurchaseValue += Number(r.totalPurchaseValue || 0);
        acc.totalSellValue += Number(r.totalSellValue || 0);
        acc.totalProfit += Number(r.totalProfit || 0);
        return acc;
      },
      {
        quantity: 0,
        purchasePrice: 0,
        sellingPrice: 0,
        totalPurchaseValue: 0,
        totalSellValue: 0,
        totalProfit: 0,
      }
    );

  const handlePrint = () => {
    const rowsToPrint = getActiveRows();
    if (rowsToPrint.length === 0) return;

    const printTotals = computeRowTotals(rowsToPrint);
    const serverBase = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = school?.school_image
      ? school.school_image.startsWith("http")
        ? school.school_image
        : `${serverBase}/images/uploaded/school/${school.school_image}`
      : "";

    const rowsHtml = rowsToPrint
      .map(
        (row, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(row.itemName)}</td>
            <td>${escapeHtml(row.category)}</td>
            <td>${formatNumber(row.quantity)}</td>
            <td>${formatNumber(row.purchasePrice)}</td>
            <td>${formatNumber(row.sellingPrice)}</td>
            <td>${formatNumber(row.totalPurchaseValue)}</td>
            <td>${formatNumber(row.totalSellValue)}</td>
            <td>${formatNumber(row.totalProfit)}</td>
          </tr>
        `
      )
      .join("");

    const printWindow = window.open("", "_blank", "width=1100,height=750");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Inventory Stock Report</title>
          <style>
            body {
              font-family: Arial, Helvetica, sans-serif;
              margin: 24px;
              color: #111827;
            }
            .school-header {
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
              margin-bottom: 18px;
              min-height: 70px;
            }
            .school-logo {
              position: absolute;
              left: 0;
              top: 0;
              width: 68px;
              height: 68px;
              object-fit: contain;
            }
            .school-meta {
              text-align: center;
            }
            .school-name {
              font-size: 18px;
              font-weight: 700;
              text-transform: uppercase;
              margin: 0 0 4px 0;
            }
            .school-line {
              font-size: 12px;
              margin: 2px 0;
              color: #374151;
            }
            .report-title {
              text-align: center;
              font-size: 15px;
              font-weight: 700;
              margin: 14px 0 16px 0;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 12px;
            }
            th, td {
              border: 1px solid #d1d5db;
              padding: 7px 9px;
              text-align: left;
            }
            th {
              background-color: #f3f4f6;
              font-weight: 700;
            }
            tfoot td {
              font-weight: 600;
              background-color: #fafafa;
            }
            @media print {
              body { margin: 12px; }
            }
          </style>
        </head>
        <body>
          <div class="school-header">
            ${logoUrl ? `<img class="school-logo" src="${escapeHtml(logoUrl)}" alt="School Logo" />` : ""}
            <div class="school-meta">
              <div class="school-name">${escapeHtml(school?.school_name || "SCHOOL")}</div>
              ${school?.address ? `<div class="school-line">${escapeHtml(school.address)}</div>` : ""}
              ${school?.email ? `<div class="school-line">Email: ${escapeHtml(school.email)}</div>` : ""}
              ${school?.phone ? `<div class="school-line">Ph: ${escapeHtml(school.phone)}</div>` : ""}
            </div>
          </div>
          <div class="report-title">Inventory Stock Report</div>
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Item Name</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Purchase Price</th>
                <th>Selling Price</th>
                <th>Total Purchase Value</th>
                <th>Total Sell/Stock Value</th>
                <th>Total Profit</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td></td>
                <td>Total</td>
                <td></td>
                <td>${formatNumber(printTotals.quantity)}</td>
                <td>${formatNumber(printTotals.purchasePrice)}</td>
                <td>${formatNumber(printTotals.sellingPrice)}</td>
                <td>${formatNumber(printTotals.totalPurchaseValue)}</td>
                <td>${formatNumber(printTotals.totalSellValue)}</td>
                <td>${formatNumber(printTotals.totalProfit)}</td>
              </tr>
            </tfoot>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  const handleExportExcel = () => {
    const rowsToExport = getActiveRows();
    if (rowsToExport.length === 0) return;

    const exportTotals = computeRowTotals(rowsToExport);
    const worksheetData = rowsToExport.map((row, idx) => ({
      "S.No": idx + 1,
      "Item Name": row.itemName,
      Category: row.category,
      Quantity: row.quantity,
      "Purchase Price": row.purchasePrice,
      "Selling Price": row.sellingPrice,
      "Total Purchase Value": row.totalPurchaseValue,
      "Total Sell/Stock Value": row.totalSellValue,
      "Total Profit": row.totalProfit,
    }));

    worksheetData.push({
      "S.No": "",
      "Item Name": "Total",
      Category: "",
      Quantity: exportTotals.quantity,
      "Purchase Price": exportTotals.purchasePrice,
      "Selling Price": exportTotals.sellingPrice,
      "Total Purchase Value": exportTotals.totalPurchaseValue,
      "Total Sell/Stock Value": exportTotals.totalSellValue,
      "Total Profit": exportTotals.totalProfit,
    });

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory Stock Report");
    XLSX.writeFile(workbook, "Inventory_Stock_Report.xlsx");
  };

  return (
    <Box sx={{ ...UPGRADE_SX, p: { xs: 1.5, sm: 2.5 }, background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)", minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          ...cardTopSx,
          p: { xs: 2, sm: 3 },
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          backgroundColor: "#ffffff",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
            mb: 1.5,
          }}
        >
          <Typography
            sx={{
              color: ACCENT,
              fontWeight: 600,
              fontSize: "13px",
              letterSpacing: "0.3px",
              textTransform: "uppercase",
            }}
          >
            INVENTORY STOCK REPORT
          </Typography>
          <Typography
            sx={{
              color: ACCENT,
              fontWeight: 600,
              fontSize: "13px",
              letterSpacing: "0.3px",
              textTransform: "uppercase",
            }}
          >
            TOTAL SELL/STOCK VALUE : {formatNumber(filteredTotals.totalSellValue)}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<PrintIcon fontSize="small" />}
            onClick={handlePrint}
            disabled={loading || filteredRows.length === 0}
            sx={softBtn("#1c7ed6")}
          >
            Print
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<FileDownloadIcon fontSize="small" />}
            onClick={handleExportExcel}
            disabled={loading || filteredRows.length === 0}
            sx={{
              textTransform: "none",
              color: "#6b7280",
              borderColor: "#d1d5db",
              backgroundColor: "#f9fafb",
              "&:hover": {
                borderColor: ACCENT,
                color: ACCENT,
                backgroundColor: "#f5f3ff",
              },
            }}
          >
            Export to Excel
          </Button>
        </Box>

        <Box sx={{ mb: 2 }}>
          <TextField
            size="small"
            placeholder="Search Item/Category"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{
              width: { xs: "100%", sm: 240 },
              "& .MuiOutlinedInput-root": {
                fontSize: "11.5px",
                "&.Mui-focused fieldset": {
                  borderColor: ACCENT,
                },
              },
            }}
          />
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => dispatch(clearInventoryStockReportError())}
          >
            {error}
          </Alert>
        )}

        <TableContainer sx={tableSx}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                <TableCell padding="checkbox" sx={{ borderBottom: "1px solid #e5e7eb" }}>
                  <Checkbox
                    size="small"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={(e) => handleToggleAll(e.target.checked)}
                    sx={{
                      color: "#d1d5db",
                      "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: ACCENT },
                    }}
                  />
                </TableCell>
                {[
                  "Item Name",
                  "Category",
                  "Quantity",
                  "Purchase Price",
                  "Selling Price",
                  "Total Purchase Value",
                  "Total Sell/Stock Value",
                  "Total Profit",
                ].map((header) => (
                  <TableCell
                    key={header}
                    sx={{
                      fontWeight: 600,
                      fontSize: "11px",
                      color: "#374151",
                      whiteSpace: "nowrap",
                      py: 1.4,
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={26} sx={{ color: ACCENT }} />
                  </TableCell>
                </TableRow>
              ) : filteredRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5, color: "#9ca3af" }}>
                    <InboxOutlinedIcon sx={{ fontSize: 36, mb: 0.5, opacity: 0.6 }} />
                    <Typography variant="body2">No Data</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRows.map((row) => {
                  const isSelected = selectedIds.includes(row._id);
                  return (
                    <TableRow
                      key={row._id}
                      hover
                      selected={isSelected}
                      sx={{
                        "&:hover": { backgroundColor: "#f3f4f6" },
                        "&.Mui-selected": { backgroundColor: "#eef2f6" },
                        "&.Mui-selected:hover": { backgroundColor: "#e5e7eb" },
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={isSelected}
                          onChange={() => handleToggleRow(row._id)}
                          sx={{
                            color: "#d1d5db",
                            "&.Mui-checked": { color: ACCENT },
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {row.itemName}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {row.category}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {formatNumber(row.quantity)}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {formatNumber(row.purchasePrice)}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {formatNumber(row.sellingPrice)}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {formatNumber(row.totalPurchaseValue)}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {formatNumber(row.totalSellValue)}
                      </TableCell>
                      <TableCell sx={{ fontSize: "11px", color: "#374151", py: 1.3 }}>
                        {formatNumber(row.totalProfit)}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}