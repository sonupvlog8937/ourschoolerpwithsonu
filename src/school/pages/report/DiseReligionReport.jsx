import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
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
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { useDispatch, useSelector } from "react-redux";
import {
  clearDiseReligionReportError,
  fetchDiseReligionReport,
} from "../../../state/diseReligionReportSlice";
import { baseUrl } from "../../../environment";

const ACCENT = "#f26522";
const RADIUS = "2px";
const CLASS_COLOR = "#1e3a8a";
const SECTION_COLOR = "#0891b2";
const TOTAL_COLOR = "#0f766e";
const PALETTE = [
  "#2563eb",
  "#16a34a",
  "#f26522",
  "#9333ea",
  "#db2777",
  "#ca8a04",
  "#0891b2",
  "#dc2626",
];

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const colorAt = (i) => PALETTE[i % PALETTE.length];

function StatCard({ label, value, color }) {
  return (
    <Box
      sx={{
        flex: "1 1 120px",
        minWidth: 110,
        p: 1.25,
        borderRadius: "2px",
        backgroundColor: `${color}12`,
        borderLeft: `3px solid ${color}`,
        transition: "transform .15s ease, box-shadow .15s ease",
        "&:hover": {
          transform: "translateY(-1px)",
          boxShadow: `0 2px 6px ${color}33`,
        },
      }}
    >
      <Typography sx={{ fontSize: "11px", color: "#6b7280", fontWeight: 500 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: "18px", fontWeight: 700, color, lineHeight: 1.3 }}>
        {value}
      </Typography>
    </Box>
  );
}

function CountChip({ value, color }) {
  const n = Number(value || 0);
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        minWidth: 28,
        px: 0.9,
        py: 0.15,
        borderRadius: "2px",
        textAlign: "center",
        fontSize: "11.5px",
        fontWeight: 600,
        color: n > 0 ? color : "#9ca3af",
        backgroundColor: n > 0 ? `${color}18` : "#f3f4f6",
      }}
    >
      {n}
    </Box>
  );
}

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
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even):not(.Mui-selected)": { backgroundColor: "#f8fafc" },
  "& .MuiTableBody-root .MuiTableRow-root:hover:not(.Mui-selected)": { backgroundColor: "#eef4ff" },
  "& .MuiTableContainer-root": { scrollbarWidth: "thin", scrollbarColor: `${UI_ACCENT} #f1f5f9` },
  "& .MuiTableContainer-root::-webkit-scrollbar": { height: 8, width: 8 },
  "& .MuiTableContainer-root::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "& .MuiTableContainer-root::-webkit-scrollbar-thumb": { background: `linear-gradient(180deg, ${UI_ACCENT}, #db2777)`, borderRadius: "2px" },
};

export default function DiseReligionReport() {
  const dispatch = useDispatch();
  const { religions, items, schoolInfo, loading, error } = useSelector(
    (state) => state.diseReligionReport
  );
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchDiseReligionReport());
  }, [dispatch]);

  const rowTotal = (row) =>
    religions.reduce((sum, rel) => sum + Number(row.counts?.[rel] || 0), 0);

  const calcTotals = (rows) => {
    const result = {};
    religions.forEach((rel) => {
      result[rel] = rows.reduce((sum, row) => sum + Number(row.counts?.[rel] || 0), 0);
    });
    return result;
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (row) =>
        String(row.className || "").toLowerCase().includes(q) ||
        String(row.section || "").toLowerCase().includes(q)
    );
  }, [items, search]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const shownTotals = useMemo(() => calcTotals(filteredItems), [filteredItems, religions]);

  const grandTotal = useMemo(
    () => religions.reduce((sum, rel) => sum + Number(shownTotals[rel] || 0), 0),
    [religions, shownTotals]
  );

  const handlePrint = () => {
    if (items.length === 0) return;

    const serverBase = baseUrl.replace(/\/api\/?$/, "");
    const logoUrl = schoolInfo?.school_image
      ? schoolInfo.school_image.startsWith("http")
        ? schoolInfo.school_image
        : `${serverBase}/images/uploaded/school/${schoolInfo.school_image}`
      : "";

    const printTotals = calcTotals(items);
    const printGrand = religions.reduce((s, r) => s + Number(printTotals[r] || 0), 0);

    const religionHeaders = religions
      .map(
        (rel, i) =>
          `<th style="background:${colorAt(i)}">${escapeHtml(rel)}</th>`
      )
      .join("");

    const rowsHtml = items
      .map((row, idx) => {
        const relCells = religions
          .map((rel, i) => {
            const n = Number(row.counts?.[rel] || 0);
            return `<td style="color:${n > 0 ? colorAt(i) : "#9ca3af"};font-weight:${n > 0 ? 600 : 400}">${n}</td>`;
          })
          .join("");
        return `
          <tr class="${idx % 2 === 1 ? "alt" : ""}">
            <td class="cls">${escapeHtml(row.className)}</td>
            <td class="sec">${escapeHtml(row.section)}</td>
            ${relCells}
            <td class="tot">${rowTotal(row)}</td>
          </tr>
        `;
      })
      .join("");

    const totalCells = religions
      .map(
        (rel, i) =>
          `<td style="color:${colorAt(i)}">${Number(printTotals[rel] || 0)}</td>`
      )
      .join("");

    const printWindow = window.open("", "_blank", "width=1000,height=750");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Religion Count Report</title>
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
              margin-bottom: 14px;
              min-height: 70px;
              padding-bottom: 10px;
              border-bottom: 3px solid ${ACCENT};
            }
            .school-logo {
              position: absolute;
              left: 0;
              top: 0;
              width: 68px;
              height: 68px;
              object-fit: contain;
            }
            .school-meta { text-align: center; }
            .school-name {
              font-size: 18px;
              font-weight: 700;
              text-transform: uppercase;
              margin: 0 0 4px 0;
              color: ${CLASS_COLOR};
            }
            .school-line {
              font-size: 12px;
              margin: 2px 0;
              color: #374151;
            }
            .report-title {
              text-align: center;
              font-size: 14px;
              font-weight: 700;
              margin: 12px 0 16px 0;
              color: ${ACCENT};
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 12px;
            }
            th, td {
              padding: 6px 10px;
              text-align: left;
              border-bottom: 1px solid #e5e7eb;
            }
            th {
              color: #ffffff;
              font-weight: 600;
            }
            td.cls { font-weight: 600; color: ${CLASS_COLOR}; }
            td.sec { font-weight: 600; color: ${SECTION_COLOR}; }
            td.tot { font-weight: 700; color: ${TOTAL_COLOR}; }
            tr.alt td { background-color: #f3f4f6; }
            tfoot td {
              background-color: #fff7ed;
              font-weight: 700;
              border-top: 2px solid ${ACCENT};
            }
            @media print {
              body { margin: 12px; }
              th, tr.alt td, tfoot td {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="school-header">
            ${logoUrl ? `<img class="school-logo" src="${escapeHtml(logoUrl)}" alt="School Logo" />` : ""}
            <div class="school-meta">
              <div class="school-name">${escapeHtml(schoolInfo?.school_name || "SCHOOL")}</div>
              ${schoolInfo?.address ? `<div class="school-line">${escapeHtml(schoolInfo.address)}</div>` : ""}
              ${schoolInfo?.email ? `<div class="school-line">Email: ${escapeHtml(schoolInfo.email)}</div>` : ""}
              ${schoolInfo?.phone ? `<div class="school-line">Ph: ${escapeHtml(schoolInfo.phone)}</div>` : ""}
            </div>
          </div>
          <div class="report-title">Religion Count Report</div>
          <table>
            <thead>
              <tr>
                <th style="background:${CLASS_COLOR}">Class</th>
                <th style="background:${SECTION_COLOR}">Section</th>
                ${religionHeaders}
                <th style="background:${TOTAL_COLOR}">Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td></td>
                ${totalCells}
                <td style="color:${TOTAL_COLOR}">${printGrand}</td>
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

  const headCellSx = (color) => ({
    fontWeight: 700,
    fontSize: "11.5px",
    color,
    whiteSpace: "nowrap",
    py: 1.1,
    backgroundColor: "#f8fafc",
    borderBottom: `2px solid ${color}`,
  });

  const bodyCellSx = {
    fontSize: "11.5px",
    color: "#374151",
    py: 0.9,
    borderBottom: "1px solid #eef0f3",
  };

  const footBorder = `2px solid ${ACCENT}`;
  const colSpan = 3 + religions.length;

  return (
    <Box sx={{ ...UPGRADE_SX, p: { xs: 1.5, sm: 2.5 }, background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)", minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          borderTop: `3px solid ${ACCENT}`,
          backgroundColor: "#ffffff",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box>
            <Typography
              sx={{
                color: ACCENT,
                fontWeight: 700,
                fontSize: "13px",
                letterSpacing: "0.3px",
                textTransform: "uppercase",
              }}
            >
              CLASS WISE RELIGIONS COUNT OF STUDENTS
            </Typography>
            <Typography sx={{ fontSize: "11px", color: "#6b7280", mt: 0.25 }}>
              Class and section wise student count for each religion
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            <TextField
              size="small"
              placeholder="Search class or section"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 15, color: "#9ca3af" }} />
                  </InputAdornment>
                ),
                sx: {
                  fontSize: "11.5px",
                  borderRadius: "2px",
                  backgroundColor: "#f9fafb",
                  "& fieldset": { borderColor: "#e5e7eb" },
                  "&:hover fieldset": { borderColor: "#2563eb !important" },
                  "&.Mui-focused fieldset": { borderColor: "#2563eb !important" },
                },
              }}
              sx={{ width: { xs: "100%", sm: 210 } }}
            />
            <Button
              variant="contained"
              size="small"
              startIcon={<PrintOutlinedIcon sx={{ fontSize: 15 }} />}
              onClick={handlePrint}
              disabled={loading || items.length === 0}
              sx={{
                textTransform: "none",
                fontSize: "11.5px",
                fontWeight: 600,
                borderRadius: "2px",
                backgroundColor: ACCENT,
                color: "#ffffff",
                boxShadow: "none",
                px: 2,
                transition: "all .2s ease",
                "&:hover": {
                  backgroundColor: "#d9531e",
                  boxShadow: "0 2px 6px rgba(242,101,34,0.35)",
                },
              }}
            >
              Print
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2, fontSize: "11.5px", borderRadius: "2px" }}
            onClose={() => dispatch(clearDiseReligionReportError())}
          >
            {error}
          </Alert>
        )}

        {/* Summary cards */}
        {!loading && items.length > 0 && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, mb: 2 }}>
            <StatCard label="Total Students" value={grandTotal} color={TOTAL_COLOR} />
            {religions.map((rel, i) => (
              <StatCard
                key={rel}
                label={rel}
                value={Number(shownTotals[rel] || 0)}
                color={colorAt(i)}
              />
            ))}
          </Box>
        )}

        {/* Table */}
        <TableContainer
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: "2px",
            overflowX: "auto",
            maxHeight: 520,
          }}
        >
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={headCellSx(CLASS_COLOR)}>Class</TableCell>
                <TableCell sx={headCellSx(SECTION_COLOR)}>Section</TableCell>
                {religions.map((rel, i) => (
                  <TableCell key={rel} sx={headCellSx(colorAt(i))}>
                    {rel}
                  </TableCell>
                ))}
                <TableCell sx={headCellSx(TOTAL_COLOR)}>Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={colSpan} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={24} sx={{ color: ACCENT }} />
                  </TableCell>
                </TableRow>
              ) : filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={colSpan} align="center" sx={{ py: 5, color: "#9ca3af" }}>
                    <InboxOutlinedIcon sx={{ fontSize: 34, mb: 0.5, opacity: 0.6 }} />
                    <Typography sx={{ fontSize: "11.5px" }}>
                      {search.trim() ? "No class or section matches your search" : "No Data"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {filteredItems.map((row, idx) => (
                    <TableRow
                      key={row._id}
                      hover
                      sx={{
                        backgroundColor: idx % 2 === 1 ? "#fafbfc" : "#ffffff",
                        transition: "background-color .15s ease",
                        "&:hover": { backgroundColor: "#eef4ff !important" },
                      }}
                    >
                      <TableCell sx={{ ...bodyCellSx, fontWeight: 600, color: CLASS_COLOR }}>
                        {row.className}
                      </TableCell>
                      <TableCell sx={{ ...bodyCellSx, fontWeight: 600, color: SECTION_COLOR }}>
                        {row.section}
                      </TableCell>
                      {religions.map((rel, i) => (
                        <TableCell key={rel} sx={bodyCellSx}>
                          <CountChip value={row.counts?.[rel]} color={colorAt(i)} />
                        </TableCell>
                      ))}
                      <TableCell sx={{ ...bodyCellSx, fontWeight: 700, color: TOTAL_COLOR }}>
                        {rowTotal(row)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ backgroundColor: "#fff7ed" }}>
                    <TableCell
                      sx={{
                        ...bodyCellSx,
                        fontWeight: 700,
                        color: ACCENT,
                        borderTop: footBorder,
                      }}
                    >
                      Total
                    </TableCell>
                    <TableCell sx={{ ...bodyCellSx, borderTop: footBorder }} />
                    {religions.map((rel, i) => (
                      <TableCell
                        key={rel}
                        sx={{
                          ...bodyCellSx,
                          fontWeight: 700,
                          color: colorAt(i),
                          borderTop: footBorder,
                        }}
                      >
                        {Number(shownTotals[rel] || 0)}
                      </TableCell>
                    ))}
                    <TableCell
                      sx={{
                        ...bodyCellSx,
                        fontWeight: 700,
                        color: TOTAL_COLOR,
                        borderTop: footBorder,
                      }}
                    >
                      {grandTotal}
                    </TableCell>
                  </TableRow>
                </>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}