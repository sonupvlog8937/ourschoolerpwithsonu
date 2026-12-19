import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Alert, Avatar, Box, Button, Card, Chip, CircularProgress, Collapse, Dialog,
  DialogActions, DialogContent, DialogTitle, Grid, IconButton, LinearProgress,
  MenuItem, Snackbar, Stack, Table, TableBody, TableCell, TableContainer,
  TableFooter, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  AccountBalanceWallet, Add, CalendarMonth, CheckCircle, Close, CreditCard,
  Delete, Download, Edit, FilterAlt, Groups, Inbox, KeyboardArrowDown,
  LocalAtm, LocalOffer, OpenInNew, Payment, Person, Print, ReceiptLong, Refresh,
  Remove, RestartAlt, School, Search, Today, UnfoldLess, UnfoldMore, WarningAmber,
} from "@mui/icons-material";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import {
  clearStudentFeeNotice,
  deleteStudentFeeReceiptThunk,
  fetchStudentFeeOptions,
  searchFeePaymentReceiptsThunk,
  updateStudentFeeReceiptThunk,
} from "../../../state/studentFeeSlice";
import { ConfirmActionDialog, EditReceiptDialog } from "../../pages/student-fee/FeePaymentDialogs";

/* ─── Design tokens ─────────────────────────────────────────────────────── */
const R = { card: "4px", input: "4px", btn: "4px", chip: "3px", icon: "3px" }; // chhote rounded corners
const PAGE_GAP = 2.5; // 20px left/right gap (same as Search Due page)

const PAYMENT_MODES = ["Cash", "UPI", "Bank Transfer", "Cheque", "Card", "DD"];

const MODE_STYLE = {
  Cash: { color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", grad: "linear-gradient(135deg, #059669, #10b981)" },
  UPI: { color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd", grad: "linear-gradient(135deg, #7c3aed, #ec4899)" },
  "Bank Transfer": { color: "#2563eb", bg: "#eff6ff", border: "#93c5fd", grad: "linear-gradient(135deg, #2563eb, #06b6d4)" },
  Cheque: { color: "#d97706", bg: "#fffbeb", border: "#fcd34d", grad: "linear-gradient(135deg, #d97706, #f59e0b)" },
  Card: { color: "#db2777", bg: "#fdf2f8", border: "#f9a8d4", grad: "linear-gradient(135deg, #db2777, #f43f5e)" },
  DD: { color: "#0284c7", bg: "#f0f9ff", border: "#7dd3fc", grad: "linear-gradient(135deg, #0284c7, #6366f1)" },
};

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #059669, #06b6d4)",
  "linear-gradient(135deg, #4f46e5, #ec4899)",
  "linear-gradient(135deg, #f97316, #ef4444)",
  "linear-gradient(135deg, #7c3aed, #3b82f6)",
  "linear-gradient(135deg, #0d9488, #10b981)",
];

const DATE_PRESETS = [
  { key: "TODAY", label: "Today", color: "#059669" },
  { key: "YESTERDAY", label: "Yesterday", color: "#0284c7" },
  { key: "WEEK", label: "Last 7 Days", color: "#7c3aed" },
  { key: "MONTH", label: "This Month", color: "#ea580c" },
  { key: "ALL", label: "All Dates", color: "#475569" },
];

const inr = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const numFmt = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const esc = (str = "") =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const isoOffsetDays = (delta = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
};

const startOfMonthIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};

const initialsOf = (name = "") =>
  String(name || "ST")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase() || "ST";

const compactInputSx = (focusColor = "#4f46e5") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R.input,
    fontSize: "11px",
    bgcolor: "#fff",
    height: 33,
    transition: "box-shadow 0.18s ease, border-color 0.18s ease",
    "& input": { py: "5px", px: "9px", fontSize: "11px" },
    "& .MuiSelect-select": { py: "5px", px: "9px", fontSize: "11px" },
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: focusColor },
    "&.Mui-focused fieldset": { borderColor: focusColor, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${focusColor}20` },
  },
});

function FieldLabel({ icon, text, color }) {
  return (
    <Stack direction="row" spacing={0.45} alignItems="center" sx={{ mb: 0.35 }}>
      <Box sx={{ color, display: "flex", alignItems: "center" }}>{icon}</Box>
      <Typography sx={{ fontSize: "9.8px", fontWeight: 700, color: "#475569", letterSpacing: "0.02em", textTransform: "uppercase" }}>
        {text}
      </Typography>
    </Stack>
  );
}

FieldLabel.propTypes = {
  icon: PropTypes.node,
  text: PropTypes.string.isRequired,
  color: PropTypes.string,
};

function KpiCard({ title, value, sub, icon, gradient, bgTint, borderColor, textColor }) {
  return (
    <Card
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: R.card,
        border: `1px solid ${borderColor}`,
        background: `linear-gradient(135deg, #ffffff 0%, ${bgTint} 100%)`,
        p: 1.2,
        height: "100%",
        boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 20px rgba(15,23,42,0.09)" },
      }}
    >
      <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: gradient }} />
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: "9.8px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: "15px", fontWeight: 800, color: textColor, lineHeight: 1.25, mt: 0.2 }}>
            {value}
          </Typography>
          <Typography sx={{ fontSize: "9.8px", color: "#64748b", mt: 0.15 }} noWrap>
            {sub}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: R.icon,
            background: gradient,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 3px 8px rgba(15,23,42,0.14)",
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Card>
  );
}

KpiCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  sub: PropTypes.string,
  icon: PropTypes.node,
  gradient: PropTypes.string,
  bgTint: PropTypes.string,
  borderColor: PropTypes.string,
  textColor: PropTypes.string,
};

/* ─── Printable Receipt HTML Builders (A4 & 80mm Thermal) ─────────────────── */
function buildReceiptPreviewHtml(receipt, school, format = "a4") {
  const logoHtml = school?.school_image
    ? `<img src="${esc(school.school_image)}" alt="Logo" style="width:${format === "thermal" ? 44 : 56}px;height:${format === "thermal" ? 44 : 56}px;border-radius:50%;object-fit:cover;border:1.5px solid #cbd5e1;" />`
    : "";

  const rowsHtml = (receipt.allocations || []).length
    ? receipt.allocations
        .map(
          (a, i) => `<tr>
            ${format === "a4" ? `<td>${i + 1}</td>` : ""}
            <td>${esc(a.groupName || "Fee")}</td>
            <td>${esc(a.term || "-")}</td>
            <td class="num">${inr(a.paidAmount)}</td>
            ${format === "a4" ? `<td class="num">${inr(a.discountAmount)}</td><td class="num">${inr(a.fineAmount)}</td>` : ""}
          </tr>`
        )
        .join("")
    : `<tr>${format === "a4" ? "<td>1</td>" : ""}<td>Fee Payment</td><td>-</td><td class="num">${inr(receipt.amountPaid)}</td>${format === "a4" ? `<td class="num">${inr(receipt.feeDiscount)}</td><td class="num">${inr(receipt.fineAmount)}</td>` : ""}</tr>`;

  if (format === "thermal") {
    return `<!doctype html><html><head><meta charset="utf-8" /><title>Receipt #${esc(receipt.receiptNo)}</title>
    <style>
      @page { size: 80mm auto; margin: 4mm; }
      * { box-sizing: border-box; font-family: Arial, sans-serif; color: #111827; }
      body { margin: 0; padding: 14px; background: #e2e8f0; }
      .slip { width: 78mm; margin: 0 auto; background: #fff; padding: 12px; border-radius: 3px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); font-size: 9.8px; }
      .center { text-align: center; }
      .school { font-size: 13px; font-weight: 800; text-transform: uppercase; margin-top: 3px; }
      .sub { font-size: 8.8px; color: #475569; margin-top: 2px; }
      .title { font-size: 11px; font-weight: 800; margin: 7px 0 5px; border-top: 1px dashed #94a3b8; border-bottom: 1px dashed #94a3b8; padding: 4px 0; }
      .meta { line-height: 1.55; margin-bottom: 6px; font-size: 9.3px; }
      table { width: 100%; border-collapse: collapse; margin-top: 4px; }
      th, td { border: 1px solid #374151; padding: 3px 5px; font-size: 9px; text-align: left; }
      th { background: #e5e7eb; }
      .num { text-align: right; }
      .tot td { font-weight: 800; background: #f8fafc; }
      .sig { margin-top: 24px; text-align: right; font-weight: 700; font-size: 9.3px; }
      @media print { body { background: #fff; padding: 0; } .slip { width: 72mm; box-shadow: none; padding: 0; } }
    </style></head><body>
      <div class="slip">
        <div class="center">${logoHtml}<div class="school">${esc(school?.school_name || "SCHOOL")}</div><div class="sub">${esc(school?.address || "")}</div><div class="sub">${school?.phone ? `Ph: ${esc(school.phone)}` : ""}</div><div class="title">FEE PAYMENT RECEIPT #${esc(receipt.receiptNo)}</div></div>
        <div class="meta">
          <div><b>Date:</b> ${esc(fmtDate(receipt.datePaid))} · <b>Session:</b> ${esc(receipt.session || "-")}</div>
          <div><b>Student:</b> ${esc(receipt.studentName)}</div>
          <div><b>Class/Sec:</b> ${esc([receipt.className, receipt.section].filter(Boolean).join("/") || "-")} · <b>Adm:</b> ${esc(receipt.admissionNo || "-")}</div>
          <div><b>Mode:</b> ${esc(receipt.paymentMode)} ${receipt.transactionId ? `(${esc(receipt.transactionId)})` : ""}</div>
          <div><b>Collected By:</b> ${esc(receipt.collectedByUser)}</div>
        </div>
        <table><thead><tr><th>Group</th><th>Term</th><th class="num">Paid</th></tr></thead><tbody>${rowsHtml}<tr class="tot"><td colspan="2">TOTAL PAID</td><td class="num">${inr(receipt.amountPaid)}</td></tr></tbody></table>
        ${receipt.feeDiscount > 0 ? `<div style="margin-top:4px;font-size:9px;"><b>Discount:</b> ${inr(receipt.feeDiscount)}</div>` : ""}
        ${receipt.remarks ? `<div style="margin-top:4px;font-size:9px;"><b>Note:</b> ${esc(receipt.remarks)}</div>` : ""}
        <div class="sig">Authorized Signatory</div>
      </div>
    </body></html>`;
  }

  return `<!doctype html><html><head><meta charset="utf-8" /><title>Receipt #${esc(receipt.receiptNo)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; }
    body { margin: 0; padding: 16px; background: #e2e8f0; font-size: 11.5px; }
    .box { max-width: 760px; margin: 0 auto; background: #fff; border: 1.5px solid #cbd5e1; border-radius: 4px; padding: 20px 24px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; margin-bottom: 14px; gap: 12px; }
    .school { font-size: 18px; font-weight: 800; color: #1e1b4b; text-transform: uppercase; }
    .sub { font-size: 10.5px; color: #475569; margin-top: 2px; }
    .badge { display: inline-block; background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; border-radius: 3px; padding: 4px 10px; font-weight: 800; font-size: 11.5px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px 14px; background: #f8fafc; padding: 10px 12px; border-radius: 3px; border: 1px solid #e2e8f0; margin-bottom: 14px; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; font-size: 11px; }
    th { background: #eef2ff; color: #1e1b4b; font-weight: 700; }
    .num { text-align: right; }
    .tot td { background: #f1f5f9; font-weight: 800; }
    .footer { display: flex; justify-content: space-between; margin-top: 34px; padding-top: 10px; border-top: 1px dashed #cbd5e1; font-size: 11px; color: #475569; }
    @media print { body { background: #fff; padding: 0; } .box { max-width: none; box-shadow: none; } }
  </style></head><body>
    <div class="box">
      <div class="header">
        <div style="display:flex;align-items:center;gap:12px;">
          ${logoHtml}
          <div>
            <div class="school">${esc(school?.school_name || "SCHOOL FEE RECEIPT")}</div>
            <div class="sub">${esc(school?.address || "")} ${school?.phone ? `· Ph: ${esc(school.phone)}` : ""}</div>
            ${school?.email ? `<div class="sub">Email: ${esc(school.email)}</div>` : ""}
          </div>
        </div>
        <div style="text-align:right">
          <div class="badge">RECEIPT #${esc(receipt.receiptNo)}</div>
          <div class="sub" style="margin-top:4px;">Date: ${esc(fmtDate(receipt.datePaid))}</div>
          <div class="sub">Session: ${esc(receipt.session || "-")}</div>
        </div>
      </div>
      <div class="grid">
        <div><b>Student:</b> ${esc(receipt.studentName)}</div>
        <div><b>Class / Sec:</b> ${esc([receipt.className, receipt.section].filter(Boolean).join(" / ") || "-")}</div>
        <div><b>Admission No:</b> ${esc(receipt.admissionNo || "-")}</div>
        <div><b>Father:</b> ${esc(receipt.fatherName || "-")}</div>
        <div><b>Payment Mode:</b> ${esc(receipt.paymentMode)} ${receipt.transactionId ? `(${esc(receipt.transactionId)})` : ""}</div>
        <div><b>Collected By:</b> ${esc(receipt.collectedByUser)}</div>
      </div>
      <table>
        <thead><tr><th>#</th><th>Fee Group</th><th>Term</th><th class="num">Paid</th><th class="num">Discount</th><th class="num">Fine</th></tr></thead>
        <tbody>
          ${rowsHtml}
          <tr class="tot"><td colspan="3">TOTAL</td><td class="num">${inr(receipt.amountPaid)}</td><td class="num">${inr(receipt.feeDiscount)}</td><td class="num">${inr(receipt.fineAmount)}</td></tr>
        </tbody>
      </table>
      ${receipt.remarks ? `<div style="margin-top:10px;font-size:11px;"><b>Remarks:</b> ${esc(receipt.remarks)}</div>` : ""}
      <div class="footer"><span>Parent / Student Signature</span><span>Authorized Signatory (${esc(receipt.collectedByUser)})</span></div>
    </div>
  </body></html>`;
}

function buildCollectionRegisterHtml({ school, receipts, summary, session, dateFrom, dateTo }) {
  const rows = receipts
    .map(
      (r, i) => `<tr>
        <td>${i + 1}</td>
        <td><b>${esc(r.receiptNo)}</b></td>
        <td>${esc(fmtDate(r.datePaid))}</td>
        <td>${esc(r.studentName)} (${esc(r.admissionNo || r.username)})</td>
        <td>${esc([r.className, r.section].filter(Boolean).join("/") || "-")}</td>
        <td>${esc(r.paymentMode)}</td>
        <td>${esc(r.collectedByUser)}</td>
        <td class="num">${numFmt(r.amountPaid)}</td>
        <td class="num">${numFmt(r.feeDiscount)}</td>
        <td class="num">${numFmt(r.fineAmount)}</td>
      </tr>`
    )
    .join("");

  return `<!doctype html><html><head><meta charset="utf-8" /><title>Fee Collection Register</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; }
    body { margin: 0; padding: 14px; background: #e2e8f0; font-size: 10.5px; }
    .sheet { background: #fff; max-width: 1040px; margin: 0 auto; padding: 18px 20px; border-radius: 4px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); }
    .head { display: flex; justify-content: space-between; border-bottom: 2px solid #059669; padding-bottom: 8px; margin-bottom: 10px; }
    .school { font-size: 16px; font-weight: 800; text-transform: uppercase; color: #064e3b; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 4.5px 6px; font-size: 10px; text-align: left; }
    th { background: #ecfdf5; color: #065f46; font-weight: 800; }
    .num { text-align: right; }
    .tot td { background: #f1f5f9; font-weight: 800; }
    @media print { body { background: #fff; padding: 0; } .sheet { max-width: none; box-shadow: none; padding: 0; } }
  </style></head><body>
    <div class="sheet">
      <div class="head">
        <div><div class="school">${esc(school?.school_name || "SCHOOL")} — FEE COLLECTION REGISTER</div><div>${esc(school?.address || "")}</div></div>
        <div style="text-align:right"><b>Session:</b> ${esc(session || "All")}<br/><b>Range:</b> ${esc(dateFrom || "All")} to ${esc(dateTo || "All")}</div>
      </div>
      <table>
        <thead><tr><th>#</th><th>Receipt No</th><th>Date</th><th>Student</th><th>Class</th><th>Mode</th><th>Collector</th><th class="num">Paid (₹)</th><th class="num">Discount (₹)</th><th class="num">Fine (₹)</th></tr></thead>
        <tbody>
          ${rows}
          <tr class="tot"><td colspan="7">GRAND TOTAL (${receipts.length} receipts)</td><td class="num">${inr(summary.totalCollected)}</td><td class="num">${inr(summary.totalDiscount)}</td><td class="num">${inr(summary.totalFine)}</td></tr>
        </tbody>
      </table>
    </div>
  </body></html>`;
}

/* ─── Page ─────────────────────────────────────────────────────────────── */
export default function SearchFeesPayment() {
  useDocumentTitle("Search Fee Payment");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    options,
    paymentReceiptsReport,
    paymentReceiptsLoading,
    paymentActionSaving,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const sessionOptions = useMemo(() => options?.sessions || [], [options]);
  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);

  // Filters
  const [session, setSession] = useState("");
  const [receiptNo, setReceiptNo] = useState("");
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [collectedBy, setCollectedBy] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [activeDatePreset, setActiveDatePreset] = useState("ALL");

  // Table & modals state
  const [hasSearched, setHasSearched] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});
  const [sortState, setSortState] = useState({ key: "datePaid", dir: "desc" });
  const [previewModal, setPreviewModal] = useState(null); // { mode: 'receipt'|'register', receipt?, format: 'a4'|'thermal' }
  const previewIframeRef = useRef(null);
  const [editReceipt, setEditReceipt] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!options) dispatch(fetchStudentFeeOptions());
  }, [dispatch, options]);

  useEffect(() => {
    if (!session && sessionOptions.length > 0) {
      const current =
        sessionOptions.find((s) => s.isCurrentSession || s.isDefault || s.isCurrent) ||
        sessionOptions.find((s) => s.value === options?.defaultSession) ||
        sessionOptions[0];
      setSession(current.value || current.label || "");
    }
  }, [session, sessionOptions, options?.defaultSession]);

  const loadReceipts = useCallback(
    (overrides = {}) => {
      const pick = (k, cur) => (overrides[k] !== undefined ? overrides[k] : cur);
      setHasSearched(true);
      dispatch(
        searchFeePaymentReceiptsThunk({
          session: pick("session", session),
          receiptNo: pick("receiptNo", receiptNo),
          search: pick("search", search),
          classId: pick("classId", classId),
          section: pick("section", section),
          paymentMode: pick("paymentMode", paymentMode),
          collectedBy: pick("collectedBy", collectedBy),
          dateFrom: pick("dateFrom", dateFrom),
          dateTo: pick("dateTo", dateTo),
        })
      );
    },
    [dispatch, session, receiptNo, search, classId, section, paymentMode, collectedBy, dateFrom, dateTo]
  );

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    loadReceipts();
  };

  // Preset click = turant search (pehle search kiye bina bhi kaam karega)
  const applyDatePreset = (preset) => {
    setActiveDatePreset(preset);
    let from = "";
    let to = "";
    if (preset === "TODAY") {
      from = isoOffsetDays(0);
      to = isoOffsetDays(0);
    } else if (preset === "YESTERDAY") {
      from = isoOffsetDays(-1);
      to = isoOffsetDays(-1);
    } else if (preset === "WEEK") {
      from = isoOffsetDays(-6);
      to = isoOffsetDays(0);
    } else if (preset === "MONTH") {
      from = startOfMonthIso();
      to = isoOffsetDays(0);
    }
    setDateFrom(from);
    setDateTo(to);
    if (hasSearched || preset !== "ALL") loadReceipts({ dateFrom: from, dateTo: to });
  };

  const handleReset = () => {
    setReceiptNo("");
    setSearch("");
    setClassId("");
    setSection("");
    setPaymentMode("");
    setCollectedBy("");
    setDateFrom("");
    setDateTo("");
    setActiveDatePreset("ALL");
    setExpandedRows({});
    setHasSearched(false);
  };

  const activeReport = hasSearched ? paymentReceiptsReport : null;
  const school = activeReport?.school || null;
  const summary = useMemo(() => activeReport?.summary || {}, [activeReport]);
  const modeBreakdown = useMemo(() => activeReport?.modeBreakdown || [], [activeReport]);
  const collectors = useMemo(() => paymentReceiptsReport?.collectors || [], [paymentReceiptsReport]);

  // Active filter chips (remove karne par turant re-search)
  const activeFilters = useMemo(() => {
    const list = [];
    const clsLabel = classOptions.find((c) => c.value === classId)?.label || classId;
    if (receiptNo) list.push({ key: "receiptNo", label: `Receipt: ${receiptNo}`, color: "#4f46e5", clear: () => setReceiptNo("") });
    if (search) list.push({ key: "search", label: `Student: ${search}`, color: "#db2777", clear: () => setSearch("") });
    if (classId) list.push({ key: "classId", label: `Class: ${clsLabel}`, color: "#7c3aed", clear: () => setClassId("") });
    if (section) list.push({ key: "section", label: `Section: ${section}`, color: "#0284c7", clear: () => setSection("") });
    if (paymentMode) list.push({ key: "paymentMode", label: `Mode: ${paymentMode}`, color: "#059669", clear: () => setPaymentMode("") });
    if (collectedBy) list.push({ key: "collectedBy", label: `By: ${collectedBy}`, color: "#d97706", clear: () => setCollectedBy("") });
    if (dateFrom) list.push({ key: "dateFrom", label: `From: ${fmtDate(dateFrom)}`, color: "#0d9488", clear: () => { setDateFrom(""); setActiveDatePreset("CUSTOM"); } });
    if (dateTo) list.push({ key: "dateTo", label: `To: ${fmtDate(dateTo)}`, color: "#0d9488", clear: () => { setDateTo(""); setActiveDatePreset("CUSTOM"); } });
    return list;
  }, [receiptNo, search, classId, section, paymentMode, collectedBy, dateFrom, dateTo, classOptions]);

  const toggleSort = (key) => {
    setSortState((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }
    );
  };

  const sortedReceipts = useMemo(() => {
    const arr = [...(activeReport?.receipts || [])];
    const { key, dir } = sortState;
    arr.sort((a, b) => {
      if (key === "datePaid") {
        const ta = new Date(a.datePaid || 0).getTime();
        const tb = new Date(b.datePaid || 0).getTime();
        return dir === "asc" ? ta - tb : tb - ta;
      }
      if (["amountPaid", "feeDiscount", "fineAmount"].includes(key)) {
        const na = Number(a[key]) || 0;
        const nb = Number(b[key]) || 0;
        return dir === "asc" ? na - nb : nb - na;
      }
      return dir === "asc"
        ? String(a[key] || "").localeCompare(String(b[key] || ""))
        : String(b[key] || "").localeCompare(String(a[key] || ""));
    });
    return arr;
  }, [activeReport, sortState]);

  const allExpanded = sortedReceipts.length > 0 && sortedReceipts.every((r) => expandedRows[r._id]);
  const toggleExpandAll = () => {
    if (allExpanded) setExpandedRows({});
    else setExpandedRows(Object.fromEntries(sortedReceipts.map((r) => [r._id, true])));
  };

  const previewHtml = useMemo(() => {
    if (!previewModal) return "";
    if (previewModal.mode === "register") {
      return buildCollectionRegisterHtml({ school, receipts: sortedReceipts, summary, session, dateFrom, dateTo });
    }
    if (previewModal.receipt) {
      return buildReceiptPreviewHtml(previewModal.receipt, school, previewModal.format || "a4");
    }
    return "";
  }, [previewModal, school, sortedReceipts, summary, session, dateFrom, dateTo]);

  const handlePrintFromPreview = () => {
    const iframeWin = previewIframeRef.current?.contentWindow;
    if (iframeWin) {
      iframeWin.focus();
      iframeWin.print();
    }
  };

  const handleEditReceiptSubmit = async (payload) => {
    if (!editReceipt?._id) return;
    const res = await dispatch(updateStudentFeeReceiptThunk({ receiptId: editReceipt._id, payload }));
    if (!res.error) {
      setEditReceipt(null);
      loadReceipts();
    }
  };

  const handleConfirmDeleteReceipt = async () => {
    if (!deleteTarget?._id) return;
    const res = await dispatch(deleteStudentFeeReceiptThunk(deleteTarget._id));
    setDeleteTarget(null);
    if (!res.error) loadReceipts();
  };

  const handleExportExcel = () => {
    if (!sortedReceipts.length) return;
    const rows = sortedReceipts.map((r, i) => ({
      "S.No": i + 1,
      "Receipt No": r.receiptNo,
      "Date Paid": fmtDate(r.datePaid),
      "Student Name": r.studentName,
      "Admission No": r.admissionNo,
      Class: r.className,
      Section: r.section,
      "Payment Mode": r.paymentMode,
      "Transaction ID": r.transactionId,
      "Collected By": r.collectedByUser,
      "Amount Paid": r.amountPaid,
      Discount: r.feeDiscount,
      Fine: r.fineAmount,
      Remarks: r.remarks,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fee Payments");
    XLSX.writeFile(wb, `Fee_Payments_${session || "All"}.xlsx`);
  };

  const sortIcon = (k) => (
    <UnfoldMore sx={{ fontSize: 12, verticalAlign: "middle", ml: 0.2, color: sortState.key === k ? "#059669" : "#94a3b8" }} />
  );

  const heroBtnSx = {
    height: 30,
    px: 1.2,
    fontSize: "10.5px",
    fontWeight: 700,
    textTransform: "none",
    borderRadius: R.btn,
    boxShadow: "none",
    transition: "all 0.18s ease",
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        px: PAGE_GAP, // left-right gap (Search Due page jitna)
        "@keyframes fadeUp": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
        "@keyframes spinIn": { from: { opacity: 0 }, to: { opacity: 1 } },
        background:
          "radial-gradient(circle at 6% 4%, rgba(16,185,129,0.10), transparent 34%), radial-gradient(circle at 94% 6%, rgba(99,102,241,0.10), transparent 34%), radial-gradient(circle at 50% 96%, rgba(236,72,153,0.08), transparent 40%), #f5f7fc",
      }}
    >
      {/* ═══ 1. HERO HEADER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: R.card,
          overflow: "hidden",
          background: "linear-gradient(120deg, #059669 0%, #0284c7 36%, #4f46e5 70%, #9333ea 100%)",
          color: "#fff",
          boxShadow: "0 8px 24px rgba(5,150,105,0.22)",
        }}
      >
        <Box sx={{ px: 2, py: 1.3 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.2}
          >
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: R.icon,
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.32)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ReceiptLong sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "14px", fontWeight: 800, letterSpacing: "0.03em" }}>
                    SEARCH FEE PAYMENT
                  </Typography>
                  <Chip
                    size="small"
                    label={session || "All Sessions"}
                    sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, borderRadius: R.chip, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10.5px", color: "rgba(255,255,255,0.88)", mt: 0.15 }}>
                  Search receipts by Receipt No, Student, Class, Date Range, Payment Mode or Collector — preview &amp; print A4/Thermal receipts, edit/revert, or export Excel.
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
              <TextField
                select
                size="small"
                value={session}
                onChange={(e) => {
                  setSession(e.target.value);
                  setHasSearched(false);
                  setExpandedRows({});
                }}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || "All Sessions",
                }}
                sx={{
                  minWidth: 128,
                  "& .MuiOutlinedInput-root": {
                    height: 30,
                    borderRadius: R.btn,
                    fontSize: "11px",
                    fontWeight: 700,
                    bgcolor: "rgba(255,255,255,0.95)",
                    "& .MuiSelect-select": { py: "4px", px: "10px", fontSize: "11px", color: "#064e3b" },
                  },
                }}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>All Sessions</MenuItem>
                {sessionOptions.map((s) => (
                  <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px" }}>
                    {s.label} {s.isCurrentSession || s.isDefault || s.isCurrent ? "★" : ""}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                size="small"
                variant="contained"
                disabled={sortedReceipts.length === 0}
                startIcon={<Print sx={{ fontSize: 14 }} />}
                onClick={() => setPreviewModal({ mode: "register" })}
                sx={{
                  ...heroBtnSx,
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.32)", boxShadow: "none" },
                  "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.5)" },
                }}
              >
                Print Register
              </Button>

              <Button
                size="small"
                variant="contained"
                disabled={sortedReceipts.length === 0}
                startIcon={<Download sx={{ fontSize: 14 }} />}
                onClick={handleExportExcel}
                sx={{
                  ...heroBtnSx,
                  bgcolor: "#f59e0b",
                  boxShadow: "0 2px 8px rgba(245,158,11,0.35)",
                  "&:hover": { bgcolor: "#d97706", boxShadow: "0 2px 8px rgba(245,158,11,0.35)" },
                  "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.18)", color: "rgba(255,255,255,0.55)" },
                }}
              >
                Export Excel
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Card>

      {/* ═══ 2. KPI CARDS (search ke baad) ═══ */}
      {hasSearched && (
        <Grid container spacing={1.2} sx={{ mb: 1.5, animation: "fadeUp 0.28s ease" }}>
          <Grid item xs={6} sm={4} md={2.4}>
            <KpiCard
              title="Total Receipts"
              value={summary.totalReceipts || 0}
              sub={`${summary.uniqueStudentsCount || 0} unique student(s)`}
              icon={<ReceiptLong sx={{ fontSize: 17 }} />}
              gradient="linear-gradient(135deg, #4f46e5, #06b6d4)"
              bgTint="#eef2ff"
              borderColor="#c7d2fe"
              textColor="#312e81"
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <KpiCard
              title="Total Collected"
              value={inr(summary.totalCollected)}
              sub={`Avg receipt: ${inr(summary.avgReceiptAmount)}`}
              icon={<AccountBalanceWallet sx={{ fontSize: 17 }} />}
              gradient="linear-gradient(135deg, #059669, #10b981)"
              bgTint="#ecfdf5"
              borderColor="#a7f3d0"
              textColor="#065f46"
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <KpiCard
              title="Today's Collection"
              value={inr(summary.todayCollected)}
              sub={`${summary.todayReceiptsCount || 0} receipt(s) today`}
              icon={<Today sx={{ fontSize: 17 }} />}
              gradient="linear-gradient(135deg, #0284c7, #38bdf8)"
              bgTint="#f0f9ff"
              borderColor="#bae6fd"
              textColor="#0c4a6e"
            />
          </Grid>
          <Grid item xs={6} sm={6} md={2.4}>
            <KpiCard
              title="Total Discount"
              value={inr(summary.totalDiscount)}
              sub="Fee concessions & waivers"
              icon={<LocalOffer sx={{ fontSize: 17 }} />}
              gradient="linear-gradient(135deg, #7c3aed, #ec4899)"
              bgTint="#fdf2f8"
              borderColor="#fbcfe8"
              textColor="#86198f"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <KpiCard
              title="Fine / Late Fee"
              value={inr(summary.totalFine)}
              sub="Late fees collected"
              icon={<WarningAmber sx={{ fontSize: 17 }} />}
              gradient="linear-gradient(135deg, #d97706, #f97316)"
              bgTint="#fffbeb"
              borderColor="#fde68a"
              textColor="#92400e"
            />
          </Grid>
        </Grid>
      )}

      {/* ═══ 3. PAYMENT MODE BREAKDOWN ═══ */}
      {modeBreakdown.length > 0 && (
        <Card
          elevation={0}
          sx={{
            mb: 1.5,
            p: 1.2,
            borderRadius: R.card,
            border: "1px solid #e2e8f0",
            bgcolor: "#fff",
            boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
            animation: "fadeUp 0.3s ease",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center" sx={{ mb: 0.9 }}>
            <LocalAtm sx={{ fontSize: 15, color: "#059669" }} />
            <Typography sx={{ fontSize: "10.6px", fontWeight: 800, color: "#334155", letterSpacing: "0.02em" }}>
              COLLECTION BY PAYMENT MODE (Click to filter)
            </Typography>
          </Stack>
          <Box sx={{ display: "flex", gap: 1, overflowX: "auto", pb: 0.3 }}>
            {modeBreakdown.map((m) => {
              const st = MODE_STYLE[m.mode] || MODE_STYLE.Cash;
              const active = paymentMode === m.mode;
              return (
                <Box
                  key={m.mode}
                  onClick={() => {
                    const nextMode = active ? "" : m.mode;
                    setPaymentMode(nextMode);
                    loadReceipts({ paymentMode: nextMode });
                  }}
                  sx={{
                    minWidth: 145,
                    flexShrink: 0,
                    p: 0.95,
                    borderRadius: R.card,
                    cursor: "pointer",
                    border: active ? `2px solid ${st.color}` : `1px solid ${st.border}`,
                    borderLeft: `4px solid ${st.color}`,
                    bgcolor: active ? st.bg : "#fafbff",
                    transition: "all 0.18s ease",
                    "&:hover": { transform: "translateY(-1px)", bgcolor: st.bg, boxShadow: `0 4px 10px ${st.color}22` },
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography sx={{ fontSize: "10.8px", fontWeight: 800, color: st.color }}>{m.mode}</Typography>
                    <Chip size="small" label={`${m.count}x`} sx={{ height: 17, fontSize: "9.4px", fontWeight: 700, borderRadius: R.chip, bgcolor: st.bg, color: st.color }} />
                  </Stack>
                  <Typography sx={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a", mt: 0.25 }}>
                    {inr(m.amount)}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={m.sharePct}
                    sx={{
                      mt: 0.5,
                      height: 4,
                      borderRadius: R.chip,
                      bgcolor: "#e2e8f0",
                      "& .MuiLinearProgress-bar": { background: st.grad, borderRadius: R.chip },
                    }}
                  />
                  <Typography sx={{ fontSize: "9.3px", color: "#64748b", mt: 0.25 }}>{m.sharePct}% share</Typography>
                </Box>
              );
            })}
          </Box>
        </Card>
      )}

      {/* ═══ 4. FILTER PANEL ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.5,
          borderRadius: R.card,
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 3px 14px rgba(15,23,42,0.04)",
        }}
      >
        <Box
          sx={{
            px: 1.6,
            py: 0.85,
            display: "flex",
            flexWrap: "wrap",
            gap: 0.8,
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #ecfdf5 0%, #eff6ff 50%, #f5f3ff 100%)",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <Stack direction="row" spacing={0.7} alignItems="center">
            <FilterAlt sx={{ fontSize: 15, color: "#059669" }} />
            <Typography sx={{ fontSize: "11.2px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.02em" }}>
              SEARCH RECEIPTS &amp; PAYMENTS
            </Typography>
            {activeFilters.length > 0 && (
              <Chip size="small" label={`${activeFilters.length} filter${activeFilters.length > 1 ? "s" : ""}`} sx={{ height: 18, fontSize: "9.5px", fontWeight: 800, borderRadius: R.chip, bgcolor: "#4f46e5", color: "#fff" }} />
            )}
          </Stack>

          <Stack direction="row" spacing={0.55} alignItems="center" flexWrap="wrap" useFlexGap>
            {DATE_PRESETS.map((p) => {
              const on = activeDatePreset === p.key;
              return (
                <Chip
                  key={p.key}
                  size="small"
                  label={p.label}
                  onClick={() => applyDatePreset(p.key)}
                  sx={{
                    height: 21,
                    fontSize: "9.9px",
                    fontWeight: 700,
                    cursor: "pointer",
                    borderRadius: R.chip,
                    bgcolor: on ? p.color : "#fff",
                    color: on ? "#fff" : p.color,
                    border: `1px solid ${p.color}66`,
                    transition: "all 0.16s ease",
                    "&:hover": { bgcolor: on ? p.color : `${p.color}14` },
                  }}
                />
              );
            })}
            <Button size="small" startIcon={<RestartAlt sx={{ fontSize: 13 }} />} onClick={handleReset} sx={{ minHeight: 22, py: 0.1, px: 0.8, fontSize: "10px", fontWeight: 700, textTransform: "none", borderRadius: R.btn, color: "#64748b", "&:hover": { color: "#dc2626", bgcolor: "#fef2f2" } }}>
              Reset
            </Button>
          </Stack>
        </Box>

        <Box component="form" onSubmit={handleSearchSubmit} sx={{ p: 1.5 }}>
          <Grid container spacing={1.15}>
            <Grid item xs={12} sm={6} md={2.5}>
              <FieldLabel icon={<ReceiptLong sx={{ fontSize: 13 }} />} text="Receipt / Txn No" color="#4f46e5" />
              <TextField fullWidth size="small" placeholder="e.g. 22001 / UPI Ref" value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} sx={compactInputSx("#4f46e5")} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel icon={<Search sx={{ fontSize: 13 }} />} text="Student / Adm No" color="#db2777" />
              <TextField fullWidth size="small" placeholder="Name, Adm No, Father, Phone..." value={search} onChange={(e) => setSearch(e.target.value)} sx={compactInputSx("#db2777")} />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <FieldLabel icon={<School sx={{ fontSize: 13 }} />} text="Class" color="#7c3aed" />
              <TextField
                select
                fullWidth
                size="small"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                SelectProps={{ displayEmpty: true, IconComponent: KeyboardArrowDown, renderValue: (v) => (v ? classOptions.find((c) => c.value === v)?.label || v : <span style={{ color: "#94a3b8" }}>All Classes</span>) }}
                sx={compactInputSx("#7c3aed")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>All Classes</MenuItem>
                {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: "11px" }}>{c.label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={4} md={1.5}>
              <FieldLabel icon={<Groups sx={{ fontSize: 13 }} />} text="Section" color="#0284c7" />
              <TextField
                select
                fullWidth
                size="small"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                SelectProps={{ displayEmpty: true, IconComponent: KeyboardArrowDown, renderValue: (v) => v || <span style={{ color: "#94a3b8" }}>All</span> }}
                sx={compactInputSx("#0284c7")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>All</MenuItem>
                {sectionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px" }}>{s.label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <FieldLabel icon={<CreditCard sx={{ fontSize: 13 }} />} text="Payment Mode" color="#059669" />
              <TextField
                select
                fullWidth
                size="small"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                SelectProps={{ displayEmpty: true, IconComponent: KeyboardArrowDown, renderValue: (v) => v || <span style={{ color: "#94a3b8" }}>All Modes</span> }}
                sx={compactInputSx("#059669")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>All Payment Modes</MenuItem>
                {PAYMENT_MODES.map((m) => (
                  <MenuItem key={m} value={m} sx={{ fontSize: "11px" }}>
                    <Box component="span" sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: MODE_STYLE[m].color, mr: 1, display: "inline-block" }} />
                    {m}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4} md={3}>
              <FieldLabel icon={<Person sx={{ fontSize: 13 }} />} text="Collected By" color="#d97706" />
              <TextField
                select
                fullWidth
                size="small"
                value={collectedBy}
                onChange={(e) => setCollectedBy(e.target.value)}
                SelectProps={{ displayEmpty: true, IconComponent: KeyboardArrowDown, renderValue: (v) => v || <span style={{ color: "#94a3b8" }}>All Collectors</span> }}
                sx={compactInputSx("#d97706")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>All Collectors</MenuItem>
                {collectors.map((c) => <MenuItem key={c} value={c} sx={{ fontSize: "11px" }}>{c}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <FieldLabel icon={<CalendarMonth sx={{ fontSize: 13 }} />} text="From Date" color="#0d9488" />
              <TextField
                fullWidth
                size="small"
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setActiveDatePreset("CUSTOM");
                }}
                sx={compactInputSx("#0d9488")}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <FieldLabel icon={<CalendarMonth sx={{ fontSize: 13 }} />} text="To Date" color="#0d9488" />
              <TextField
                fullWidth
                size="small"
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setActiveDatePreset("CUSTOM");
                }}
                sx={compactInputSx("#0d9488")}
              />
            </Grid>
            <Grid item xs={12} md={3} sx={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <Stack direction="row" spacing={0.8}>
                <Button
                  type="submit"
                  fullWidth
                  size="small"
                  variant="contained"
                  disabled={paymentReceiptsLoading}
                  startIcon={paymentReceiptsLoading ? <CircularProgress size={13} color="inherit" /> : <Search sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 34,
                    fontSize: "11.3px",
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: R.btn,
                    background: "linear-gradient(135deg, #059669 0%, #0284c7 55%, #4f46e5 100%)",
                    boxShadow: "0 4px 12px rgba(5,150,105,0.28)",
                    transition: "transform 0.16s ease, box-shadow 0.16s ease",
                    "&:hover": { transform: "translateY(-1px)", boxShadow: "0 6px 16px rgba(5,150,105,0.36)" },
                  }}
                >
                  Search Payments
                </Button>
                <Tooltip title="Refresh">
                  <IconButton
                    onClick={() => {
                      dispatch(fetchStudentFeeOptions());
                      if (hasSearched) loadReceipts();
                    }}
                    sx={{ height: 34, width: 34, borderRadius: R.btn, border: "1px solid #cbd5e1", bgcolor: "#f8fafc", "&:hover": { bgcolor: "#eef2ff", borderColor: "#4f46e5" } }}
                  >
                    <Refresh sx={{ fontSize: 16, color: "#4f46e5" }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Grid>
          </Grid>

          {/* Active filter chips: X dabao to filter hat ke turant re-search */}
          <Collapse in={activeFilters.length > 0} unmountOnExit>
            <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap alignItems="center" sx={{ mt: 1.1, pt: 1, borderTop: "1px dashed #e2e8f0" }}>
              <Typography sx={{ fontSize: "9.8px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Applied:</Typography>
              {activeFilters.map((f) => (
                <Chip
                  key={f.key}
                  size="small"
                  label={f.label}
                  onDelete={() => {
                    f.clear();
                    if (hasSearched) loadReceipts({ [f.key]: "" });
                  }}
                  sx={{
                    height: 21,
                    fontSize: "10px",
                    fontWeight: 700,
                    borderRadius: R.chip,
                    bgcolor: `${f.color}14`,
                    color: f.color,
                    border: `1px solid ${f.color}55`,
                    "& .MuiChip-deleteIcon": { fontSize: 13, color: f.color, opacity: 0.7, "&:hover": { opacity: 1, color: f.color } },
                  }}
                />
              ))}
            </Stack>
          </Collapse>
        </Box>
      </Card>

      {/* ═══ 5. RECEIPTS TABLE ═══ */}
      <Card
        elevation={0}
        sx={{
          borderRadius: R.card,
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 16px rgba(15,23,42,0.05)",
        }}
      >
        {/* Table toolbar */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 1.4, py: 0.7, borderBottom: "1px solid #e2e8f0", background: "linear-gradient(90deg, #f8fafc, #ecfdf5)" }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center">
            <ReceiptLong sx={{ fontSize: 14, color: "#059669" }} />
            <Typography sx={{ fontSize: "10.6px", fontWeight: 800, color: "#334155" }}>PAYMENT RECEIPTS</Typography>
            {hasSearched && !paymentReceiptsLoading && (
              <Chip size="small" label={`${sortedReceipts.length} found`} sx={{ height: 18, fontSize: "9.6px", fontWeight: 800, borderRadius: R.chip, bgcolor: "#d1fae5", color: "#047857" }} />
            )}
          </Stack>
          <Button
            size="small"
            disabled={sortedReceipts.length === 0}
            startIcon={allExpanded ? <UnfoldLess sx={{ fontSize: 14 }} /> : <UnfoldMore sx={{ fontSize: 14 }} />}
            onClick={toggleExpandAll}
            sx={{ minHeight: 24, py: 0.1, px: 1, fontSize: "10px", fontWeight: 700, textTransform: "none", borderRadius: R.btn, color: "#4f46e5", "&:hover": { bgcolor: "#eef2ff" } }}
          >
            {allExpanded ? "Collapse all" : "Expand all"}
          </Button>
        </Stack>

        <TableContainer sx={{ maxHeight: 540 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10.3px",
                    fontWeight: 800,
                    background: "linear-gradient(180deg, #f8fafc 0%, #ecfdf5 100%)",
                    color: "#0f172a",
                    py: 0.85,
                    px: 0.85,
                    whiteSpace: "nowrap",
                    borderBottom: "2px solid #6ee7b7",
                    userSelect: "none",
                  },
                  "& th[data-sort]:hover": { color: "#059669", cursor: "pointer" },
                }}
              >
                <TableCell sx={{ width: 28, px: 0.4 }} />
                <TableCell>S.No</TableCell>
                <TableCell data-sort onClick={() => toggleSort("receiptNo")}>Receipt No {sortIcon("receiptNo")}</TableCell>
                <TableCell data-sort onClick={() => toggleSort("datePaid")}>Date Paid {sortIcon("datePaid")}</TableCell>
                <TableCell data-sort onClick={() => toggleSort("studentName")}>Student {sortIcon("studentName")}</TableCell>
                <TableCell data-sort onClick={() => toggleSort("className")}>Class / Sec {sortIcon("className")}</TableCell>
                <TableCell data-sort onClick={() => toggleSort("paymentMode")}>Mode {sortIcon("paymentMode")}</TableCell>
                <TableCell>Collector</TableCell>
                <TableCell data-sort align="right" sx={{ color: "#047857 !important" }} onClick={() => toggleSort("amountPaid")}>
                  Amount Paid {sortIcon("amountPaid")}
                </TableCell>
                <TableCell data-sort align="right" sx={{ color: "#7c3aed !important" }} onClick={() => toggleSort("feeDiscount")}>
                  Discount {sortIcon("feeDiscount")}
                </TableCell>
                <TableCell data-sort align="right" sx={{ color: "#d97706 !important" }} onClick={() => toggleSort("fineAmount")}>
                  Fine {sortIcon("fineAmount")}
                </TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paymentReceiptsLoading ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 5.5 }}>
                    <CircularProgress size={24} sx={{ color: "#059669" }} />
                    <Typography sx={{ fontSize: "10.8px", color: "#64748b", mt: 0.8 }}>Loading payment receipts...</Typography>
                  </TableCell>
                </TableRow>
              ) : !hasSearched ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                    <Box
                      sx={{
                        width: 52, height: 52, mx: "auto", mb: 0.8, borderRadius: R.card,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "linear-gradient(135deg, #d1fae5, #e0e7ff)",
                      }}
                    >
                      <Inbox sx={{ fontSize: 28, color: "#4f46e5" }} />
                    </Box>
                    <Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: "#475569" }}>No Data</Typography>
                    <Typography sx={{ fontSize: "10.3px", color: "#94a3b8", mt: 0.2 }}>
                      Select filters above and click <b>Search Payments</b> — ya upar <b>Today</b> / <b>This Month</b> dabake turant dekho.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : sortedReceipts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                    <Box
                      sx={{
                        width: 52, height: 52, mx: "auto", mb: 0.8, borderRadius: R.card,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "linear-gradient(135deg, #fef3c7, #fce7f3)",
                      }}
                    >
                      <Inbox sx={{ fontSize: 28, color: "#d97706" }} />
                    </Box>
                    <Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: "#475569" }}>No fee payment receipts found</Typography>
                    <Typography sx={{ fontSize: "10.3px", color: "#94a3b8", mt: 0.2 }}>
                      Collect fee payments from Fee Payment or broaden your search filters above.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sortedReceipts.map((rec, idx) => {
                  const isExp = Boolean(expandedRows[rec._id]);
                  const ms = MODE_STYLE[rec.paymentMode] || MODE_STYLE.Cash;
                  return (
                    <Fragment key={rec._id}>
                      <TableRow
                        hover
                        sx={{
                          bgcolor: isExp ? "#f0fdf4" : idx % 2 === 1 ? "#fafbff" : "#fff",
                          transition: "background-color 0.18s ease",
                          "&:hover": { bgcolor: "#f1f5ff !important" },
                          "& td": { fontSize: "10.5px", py: 0.62, px: 0.85, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                          "& td:first-of-type": { borderLeft: `3px solid ${ms.color}` }, // mode ke hisaab se color strip
                        }}
                      >
                        <TableCell sx={{ px: 0.4 }}>
                          <IconButton
                            size="small"
                            onClick={() => setExpandedRows((p) => ({ ...p, [rec._id]: !p[rec._id] }))}
                            sx={{
                              width: 19,
                              height: 19,
                              borderRadius: R.icon,
                              border: "1px solid #6ee7b7",
                              color: "#059669",
                              bgcolor: isExp ? "#d1fae5" : "#ecfdf5",
                              transition: "all 0.16s ease",
                              "&:hover": { bgcolor: "#059669", color: "#fff" },
                            }}
                          >
                            {isExp ? <Remove sx={{ fontSize: 12 }} /> : <Add sx={{ fontSize: 12 }} />}
                          </IconButton>
                        </TableCell>
                        <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={`#${rec.receiptNo}`}
                            sx={{ height: 20, fontSize: "10px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca", borderRadius: R.chip }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#334155" }}>{fmtDate(rec.datePaid)}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.7} alignItems="center">
                            <Avatar variant="rounded" sx={{ width: 22, height: 22, borderRadius: R.icon, fontSize: "9px", fontWeight: 800, background: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length] }}>
                              {initialsOf(rec.studentName)}
                            </Avatar>
                            <Box>
                              <Typography
                                onClick={() => rec.studentId && navigate(`/school/fee-collection/${rec.studentId}`)}
                                sx={{ fontSize: "10.6px", fontWeight: 700, color: "#1d4ed8", cursor: rec.studentId ? "pointer" : "default", lineHeight: 1.2, "&:hover": rec.studentId ? { textDecoration: "underline" } : {} }}
                              >
                                {rec.studentName}
                              </Typography>
                              <Typography sx={{ fontSize: "9.4px", color: "#64748b" }}>
                                {rec.admissionNo ? `Adm: ${rec.admissionNo}` : rec.username || "-"}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.4} alignItems="center">
                            <Chip size="small" label={rec.className || "-"} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: R.chip, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                            {rec.section && <Chip size="small" label={rec.section} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: R.chip, bgcolor: "#e0f2fe", color: "#0369a1" }} />}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={rec.paymentMode}
                            sx={{ height: 19, fontSize: "9.7px", fontWeight: 800, borderRadius: R.chip, bgcolor: ms.bg, color: ms.color, border: `1px solid ${ms.border}` }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#475569" }}>{rec.collectedByUser}</TableCell>
                        <TableCell align="right">
                          <Chip
                            size="small"
                            label={inr(rec.amountPaid)}
                            sx={{ height: 20, fontSize: "10.2px", fontWeight: 800, borderRadius: R.chip, bgcolor: "#dcfce7", color: "#15803d", border: "1px solid #86efac" }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: rec.feeDiscount > 0 ? "#7c3aed" : "#94a3b8" }}>
                          {numFmt(rec.feeDiscount)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: rec.fineAmount > 0 ? "#d97706" : "#94a3b8" }}>
                          {numFmt(rec.fineAmount)}
                        </TableCell>
                        <TableCell align="center">
                          <Stack direction="row" spacing={0.45} justifyContent="center">
                            <Tooltip title="Preview & Print Receipt">
                              <IconButton
                                size="small"
                                onClick={() => setPreviewModal({ mode: "receipt", receipt: rec, format: "a4" })}
                                sx={{ width: 24, height: 24, borderRadius: R.icon, bgcolor: "#eef2ff", color: "#4f46e5", border: "1px solid #c7d2fe", transition: "all 0.16s ease", "&:hover": { bgcolor: "#4f46e5", color: "#fff" } }}
                              >
                                <Print sx={{ fontSize: 12.5 }} />
                              </IconButton>
                            </Tooltip>
                            {rec.studentId && (
                              <Tooltip title="Open Student Fee Ledger">
                                <IconButton
                                  size="small"
                                  onClick={() => navigate(`/school/fee-collection/${rec.studentId}`)}
                                  sx={{ width: 24, height: 24, borderRadius: R.icon, bgcolor: "#ecfdf5", color: "#059669", border: "1px solid #a7f3d0", transition: "all 0.16s ease", "&:hover": { bgcolor: "#059669", color: "#fff" } }}
                                >
                                  <OpenInNew sx={{ fontSize: 12 }} />
                                </IconButton>
                              </Tooltip>
                            )}
                            {rec.canEditDelete && (
                              <>
                                <Tooltip title="Edit Receipt">
                                  <IconButton
                                    size="small"
                                    onClick={() => setEditReceipt(rec)}
                                    sx={{ width: 24, height: 24, borderRadius: R.icon, bgcolor: "#fffbeb", color: "#d97706", border: "1px solid #fde68a", transition: "all 0.16s ease", "&:hover": { bgcolor: "#d97706", color: "#fff" } }}
                                  >
                                    <Edit sx={{ fontSize: 12 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete & Revert Receipt">
                                  <IconButton
                                    size="small"
                                    onClick={() => setDeleteTarget(rec)}
                                    sx={{ width: 24, height: 24, borderRadius: R.icon, bgcolor: "#fff1f2", color: "#dc2626", border: "1px solid #fecdd3", transition: "all 0.16s ease", "&:hover": { bgcolor: "#dc2626", color: "#fff" } }}
                                  >
                                    <Delete sx={{ fontSize: 12 }} />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>

                      {/* Smooth expand/collapse details */}
                      <TableRow>
                        <TableCell colSpan={12} sx={{ p: 0, border: 0 }}>
                          <Collapse in={isExp} timeout={220} unmountOnExit>
                            <Box sx={{ py: 0.9, px: 2.5, bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0", borderLeft: `3px solid ${ms.color}` }}>
                              <Stack spacing={0.65}>
                                <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ fontSize: "10.3px", color: "#475569" }}>
                                  {rec.fatherName && <span><b>Father:</b> {rec.fatherName}</span>}
                                  {rec.contactNo && <span><b>Contact:</b> {rec.contactNo}</span>}
                                  {rec.transactionId && <span><b>Transaction Ref:</b> {rec.transactionId}</span>}
                                  {rec.session && <span><b>Session:</b> {rec.session}</span>}
                                  {rec.remarks && <span><b>Remarks:</b> {rec.remarks}</span>}
                                </Stack>
                                {(rec.allocations || []).length > 0 && (
                                  <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                                    {rec.allocations.map((a, ai) => (
                                      <Chip
                                        key={ai}
                                        size="small"
                                        icon={<CheckCircle sx={{ fontSize: "11px !important", color: "#059669 !important" }} />}
                                        label={`${a.groupName || "Fee"} (${a.term || "-"}): Paid ${inr(a.paidAmount)}${a.discountAmount > 0 ? ` · Disc ${inr(a.discountAmount)}` : ""}${a.fineAmount > 0 ? ` · Fine ${inr(a.fineAmount)}` : ""}`}
                                        sx={{ height: 20, fontSize: "10px", fontWeight: 600, borderRadius: R.chip, bgcolor: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" }}
                                      />
                                    ))}
                                  </Stack>
                                )}
                              </Stack>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </Fragment>
                  );
                })
              )}
            </TableBody>

            {sortedReceipts.length > 0 && (
              <TableFooter>
                <TableRow
                  sx={{
                    "& td": {
                      position: "sticky",
                      bottom: 0,
                      zIndex: 2,
                      fontSize: "10.5px",
                      fontWeight: 800,
                      bgcolor: "#ecfdf5",
                      color: "#064e3b",
                      borderTop: "2px solid #10b981",
                      py: 0.75,
                      px: 0.85,
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell colSpan={8}>
                    GRAND TOTAL ({sortedReceipts.length} receipt{sortedReceipts.length === 1 ? "" : "s"})
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#047857 !important" }}>{inr(summary.totalCollected)}</TableCell>
                  <TableCell align="right" sx={{ color: "#6d28d9 !important" }}>{inr(summary.totalDiscount)}</TableCell>
                  <TableCell align="right" sx={{ color: "#b45309 !important" }}>{inr(summary.totalFine)}</TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </TableContainer>
      </Card>

      {/* ═══ PRINT PREVIEW MODAL ═══ */}
      <Dialog
        open={Boolean(previewModal)}
        onClose={() => setPreviewModal(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "6px", overflow: "hidden", height: "88vh", display: "flex", flexDirection: "column" } }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #059669, #0284c7, #4f46e5, #ec4899)", flexShrink: 0 }} />
        <DialogTitle sx={{ py: 1.05, px: 2, display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0", flexShrink: 0 }}>
          <Stack direction="row" spacing={0.9} alignItems="center">
            <Payment sx={{ fontSize: 17, color: "#059669" }} />
            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>
                {previewModal?.mode === "register"
                  ? "Fee Collection Register Preview"
                  : `Fee Payment Receipt #${previewModal?.receipt?.receiptNo || ""} Preview`}
              </Typography>
              <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                {previewModal?.mode === "register"
                  ? `${sortedReceipts.length} receipt(s) · Total ${inr(summary.totalCollected)}`
                  : `${previewModal?.receipt?.studentName || ""} · Paid ${inr(previewModal?.receipt?.amountPaid)}`}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.6} alignItems="center">
            {previewModal?.mode === "receipt" && (
              <>
                <Chip
                  size="small"
                  label="Standard A4"
                  onClick={() => setPreviewModal((p) => (p ? { ...p, format: "a4" } : p))}
                  sx={{ height: 22, fontSize: "10px", fontWeight: 700, cursor: "pointer", borderRadius: R.chip, bgcolor: previewModal.format === "a4" ? "#4f46e5" : "#f1f5f9", color: previewModal.format === "a4" ? "#fff" : "#475569", "&:hover": { bgcolor: previewModal.format === "a4" ? "#4338ca" : "#e2e8f0" } }}
                />
                <Chip
                  size="small"
                  label="Thermal 80mm"
                  onClick={() => setPreviewModal((p) => (p ? { ...p, format: "thermal" } : p))}
                  sx={{ height: 22, fontSize: "10px", fontWeight: 700, cursor: "pointer", borderRadius: R.chip, bgcolor: previewModal.format === "thermal" ? "#059669" : "#f1f5f9", color: previewModal.format === "thermal" ? "#fff" : "#475569", "&:hover": { bgcolor: previewModal.format === "thermal" ? "#047857" : "#e2e8f0" } }}
                />
              </>
            )}
            <IconButton size="small" onClick={() => setPreviewModal(null)} sx={{ borderRadius: R.icon }}><Close sx={{ fontSize: 16 }} /></IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: 0, flex: 1, bgcolor: "#e2e8f0", overflow: "hidden" }}>
          <iframe
            ref={previewIframeRef}
            title="Fee Payment Print Preview"
            srcDoc={previewHtml}
            style={{ width: "100%", height: "100%", border: "none", display: "block" }}
          />
        </DialogContent>

        <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0", justifyContent: "flex-end", gap: 1, flexShrink: 0 }}>
          <Button size="small" variant="outlined" onClick={() => setPreviewModal(null)} sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", borderRadius: R.btn, color: "#475569", borderColor: "#cbd5e1" }}>
            Close
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<Print sx={{ fontSize: 15 }} />}
            onClick={handlePrintFromPreview}
            sx={{ px: 2, fontSize: "11.2px", fontWeight: 800, textTransform: "none", borderRadius: R.btn, background: "linear-gradient(135deg, #059669, #0284c7)" }}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit & Delete Receipt Dialogs */}
      <EditReceiptDialog
        open={Boolean(editReceipt)}
        onClose={() => setEditReceipt(null)}
        receipt={editReceipt}
        saving={paymentActionSaving}
        onSubmit={handleEditReceiptSubmit}
      />
      <ConfirmActionDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete Receipt #${deleteTarget?.receiptNo}?`}
        message={`Deleting receipt #${deleteTarget?.receiptNo} (${inr(deleteTarget?.amountPaid)}) will revert the paid amount back to ${deleteTarget?.studentName}'s Fee Balance.`}
        confirmLabel="Delete & Revert"
        color="#dc2626"
        saving={paymentActionSaving}
        onConfirm={handleConfirmDeleteReceipt}
      />

      {/* Toast Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={3800}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={error ? "error" : "success"} variant="filled" onClose={() => dispatch(clearStudentFeeNotice())} sx={{ fontSize: "11.5px", borderRadius: R.btn }}>
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}