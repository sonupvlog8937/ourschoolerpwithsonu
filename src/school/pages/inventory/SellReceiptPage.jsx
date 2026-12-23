import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  LinearProgress,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  AssignmentReturn as ReturnIcon,
  Cancel as CancelIcon,
  DeleteOutline as DeleteIcon,
  Description as InvoiceIcon,
  LocalShipping as ChallanIcon,
  Payment as PaymentIcon,
  Print as PrintIcon,
  Receipt as ReceiptIcon,
  ReceiptLong as ThermalIcon,
} from "@mui/icons-material";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { baseUrl } from "../../../environment";
import { fetchSchoolData } from "../../../state/schoolSlice";
import {
  fmtDateDash,
  fmtDateIso,
  normalizeBillForPrint,
  printDeliveryChallan,
  printDualReceipt,
  printFullInvoice,
  printThermalReceipt,
} from "./sellReceiptPrintUtils";

/* ---------- design tokens ---------- */
const R = "3px"; // one small corner radius for the whole page
const EASE = "all .18s ease";
const C = {
  indigo: "#4f46e5",
  violet: "#7c3aed",
  teal: "#0d9488",
  green: "#059669",
  pink: "#db2777",
  rose: "#e11d48",
  sky: "#0284c7",
  ink: "#1e1b4b",
  mute: "#64748b",
  line: "#e2e8f0",
};

const authConfig = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
    },
  };
};

const todayIso = () => new Date().toISOString().slice(0, 10);
const genTxnNo = () => `${Date.now()}${Math.floor(10000 + Math.random() * 89999)}`;

const PAYMENT_METHODS = [
  { label: "Cash", color: "#059669" },
  { label: "UPI", color: "#7c3aed" },
  { label: "Card", color: "#2563eb" },
  { label: "Bank Transfer", color: "#0d9488" },
  { label: "Cheque", color: "#d97706" },
];

const PAGE_SX = {
  fontSize: 12,
  "& .MuiOutlinedInput-root": {
    fontSize: 12,
    borderRadius: R,
    backgroundColor: "#fff",
    transition: EASE,
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px #6366f122" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#4f46e5", borderWidth: 1 },
  },
  "& .MuiOutlinedInput-input": { py: "7px" },
  "& .MuiSelect-select": { py: "7px !important" },
  "& .MuiButton-root": { borderRadius: R, textTransform: "none", fontWeight: 600, fontSize: 11.5, transition: EASE },
  "& .MuiButton-root:hover:not(:disabled)": { filter: "brightness(1.05)", boxShadow: "0 3px 8px rgba(15,23,42,.16)" },
  "& .MuiTableContainer-root": { borderRadius: R, border: "1px solid #e2e8f0" },
  "& .MuiTableHead-root .MuiTableCell-root": {
    color: "#fff",
    fontWeight: 700,
    fontSize: 11,
    whiteSpace: "nowrap",
    borderBottom: "none",
    py: 0.9,
  },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 11.5 },
  "& .MuiChip-root": { borderRadius: "3px" },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
};

const openPicker = (e) => {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    // ignore unsupported browser
  }
};

// small label above an input
const FieldLabel = ({ children, color = "#334155", required }) => (
  <Typography sx={{ fontSize: 11, fontWeight: 700, color, mb: 0.5 }}>
    {required && <Box component="span" sx={{ color: "#ef4444", mr: 0.4 }}>*</Box>}
    {children}
  </Typography>
);

const readOnlySx = { "& .MuiOutlinedInput-root": { bgcolor: "#f1f5f9", fontWeight: 600 } };

export default function SellReceiptPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const authUser = useSelector((state) => state.auth?.user);
  const schoolData = useSelector((state) => state.school?.data);

  const [record, setRecord] = useState(location.state?.record || null);
  const [returnsList, setReturnsList] = useState([]);
  const [loading, setLoading] = useState(!location.state?.record);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    const q = new URLSearchParams(location.search).get("tab");
    if (q === "payment") return 1;
    if (q === "return") return 2;
    return 0;
  });
  const [toast, setToast] = useState({ open: false, severity: "success", message: "" });
  const [cancelDialog, setCancelDialog] = useState({ open: false, reason: "" });

  // Add Payment form state
  const [payForm, setPayForm] = useState({
    amountPaid: "",
    paymentMethod: "Cash",
    transactionNo: genTxnNo(),
    date: todayIso(),
  });
  const [payCalculated, setPayCalculated] = useState(false);

  // Item Return form state
  const [retForm, setRetForm] = useState({
    date: todayIso(),
    invoiceNumber: "",
    discountType: "Amount",
    discount: 0,
    rows: [{ itemId: "", itemName: "", unitPrice: 0, quantity: 1 }],
  });
  const [retCalculated, setRetCalculated] = useState(false);

  const notify = (message, severity = "success") =>
    setToast({ open: true, severity, message });

  useEffect(() => {
    if (!schoolData) {
      dispatch(fetchSchoolData());
    }
  }, [dispatch, schoolData]);

  const loadBill = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await axios.get(`${baseUrl}/inventory/sell/${id}`, authConfig());
      const data = res.data?.data;
      if (data) {
        setRecord(data);
        setReturnsList(Array.isArray(data.returns) ? data.returns : []);
      }
    } catch (err) {
      notify(err.response?.data?.message || "Unable to load sell receipt", "error");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBill();
  }, [loadBill]);

  const bill = useMemo(() => normalizeBillForPrint(record || {}), [record]);
  const isCancelled = record?.status === "Inactive";

  // Sync default payment & return form fields when bill loads/changes
  useEffect(() => {
    if (!record) return;
    setPayForm((prev) => ({
      ...prev,
      amountPaid: bill.balanceAmount > 0 ? String(bill.balanceAmount) : "",
      transactionNo: prev.transactionNo || genTxnNo(),
    }));
    setRetForm((prev) => ({
      ...prev,
      invoiceNumber: String(bill.billNo || ""),
    }));
  }, [record, bill.balanceAmount, bill.billNo]);

  const schoolInfo = useMemo(() => {
    const s = schoolData || authUser || {};
    return {
      name: s.school_name || s.name || "SCHOOL",
      address: String(s.address || "").trim(),
      phone: s.phone || s.officeNo || s.helpNo || s.mobile || "",
      email: s.email || "",
      logo: s.school_image || authUser?.image_url || "",
      principalSignature: s.principalSignature || "",
    };
  }, [schoolData, authUser]);

  const handleRunPrint = (fn) => {
    if (!record) return;
    const ok = fn(record, schoolInfo);
    if (!ok) notify("Popup blocked! Please allow popups to print.", "error");
  };

  /* ───── Add Payment logic ───── */
  const payAmountNum = Number(payForm.amountPaid || 0);
  const amountLeftAfterPay = Math.max(
    0,
    Number((bill.balanceAmount - (Number.isFinite(payAmountNum) ? payAmountNum : 0)).toFixed(2))
  );
  const payTooMuch = Number.isFinite(payAmountNum) && payAmountNum > bill.balanceAmount && bill.balanceAmount > 0;

  const setPayAmount = (v) => {
    setPayCalculated(false);
    setPayForm((p) => ({ ...p, amountPaid: String(v) }));
  };

  const handlePaymentSubmit = async () => {
    const amt = Number(payForm.amountPaid || 0);
    if (!Number.isFinite(amt) || amt <= 0) {
      notify("Enter a valid payment amount greater than 0.", "error");
      return;
    }
    if (!payForm.paymentMethod) {
      notify("Please select a payment method.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await axios.patch(
        `${baseUrl}/inventory/sell/${id}/payment`,
        {
          amount: amt,
          paymentMethod: payForm.paymentMethod,
          transactionNo: payForm.transactionNo || genTxnNo(),
          date: payForm.date || todayIso(),
        },
        authConfig()
      );
      if (res.data?.data) {
        setRecord(res.data.data);
      }
      setPayForm({
        amountPaid: "",
        paymentMethod: "Cash",
        transactionNo: genTxnNo(),
        date: todayIso(),
      });
      setPayCalculated(false);
      notify(res.data?.message || "Payment recorded successfully");
      setActiveTab(0);
    } catch (err) {
      notify(err.response?.data?.message || "Unable to record payment", "error");
    } finally {
      setSaving(false);
    }
  };

  /* ───── Item Return logic ───── */
  const retSubTotal = useMemo(
    () =>
      retForm.rows.reduce(
        (sum, r) => sum + (Number(r.unitPrice) || 0) * (Number(r.quantity) || 0),
        0
      ),
    [retForm.rows]
  );

  const retTotalAmount = useMemo(() => {
    const disc = Number(retForm.discount || 0);
    const ded =
      retForm.discountType === "Percentage" ? (retSubTotal * disc) / 100 : disc;
    return Math.max(0, Number((retSubTotal - ded).toFixed(2)));
  }, [retSubTotal, retForm.discount, retForm.discountType]);

  const handleChipAddReturnItem = (origItem) => {
    setRetCalculated(false);
    setRetForm((prev) => {
      const rows = [...prev.rows];
      const existingIdx = rows.findIndex(
        (r) =>
          (origItem.itemId && r.itemId === origItem.itemId) ||
          r.itemName === origItem.itemName
      );
      if (existingIdx >= 0) {
        const nextQty = Math.min(
          Number(origItem.quantity || 1),
          (Number(rows[existingIdx].quantity) || 0) + 1
        );
        rows[existingIdx] = { ...rows[existingIdx], quantity: nextQty };
        return { ...prev, rows };
      }
      const blankIdx = rows.findIndex((r) => !r.itemName);
      const entry = {
        itemId: origItem.itemId || "",
        itemName: origItem.itemName || "",
        unitPrice: Number(origItem.unitPrice || 0),
        quantity: 1,
      };
      if (blankIdx >= 0) {
        rows[blankIdx] = entry;
      } else {
        rows.push(entry);
      }
      return { ...prev, rows };
    });
  };

  const handleReturnRowSelect = (idx, itemName) => {
    const matched = bill.items.find((it) => it.itemName === itemName);
    setRetCalculated(false);
    setRetForm((prev) => {
      const rows = [...prev.rows];
      rows[idx] = {
        ...rows[idx],
        itemId: matched?.itemId || "",
        itemName,
        unitPrice: matched ? Number(matched.unitPrice || 0) : rows[idx].unitPrice,
        quantity: rows[idx].quantity || 1,
      };
      return { ...prev, rows };
    });
  };

  const handleAddReturnRow = () => {
    setRetCalculated(false);
    setRetForm((prev) => ({
      ...prev,
      rows: [...prev.rows, { itemId: "", itemName: "", unitPrice: 0, quantity: 1 }],
    }));
  };

  const handleRemoveReturnRow = (idx) => {
    setRetCalculated(false);
    setRetForm((prev) => ({
      ...prev,
      rows:
        prev.rows.length > 1
          ? prev.rows.filter((_, i) => i !== idx)
          : [{ itemId: "", itemName: "", unitPrice: 0, quantity: 1 }],
    }));
  };

  const handleReturnSubmit = async () => {
    const validRows = retForm.rows.filter(
      (r) => r.itemName && Number(r.quantity) > 0
    );
    if (validRows.length === 0) {
      notify("Select at least one item with valid quantity to return.", "error");
      return;
    }
    setSaving(true);
    try {
      await Promise.all(
        validRows.map((r) =>
          axios.post(
            `${baseUrl}/inventory/return-invoice`,
            {
              studentName: bill.studentName,
              username: bill.username,
              invoiceNo: retForm.invoiceNumber || String(bill.billNo || ""),
              itemId: r.itemId || "",
              itemName: r.itemName,
              quantity: Number(r.quantity),
              unitPrice: Number(r.unitPrice || 0),
              date: retForm.date || todayIso(),
            },
            authConfig()
          )
        )
      );
      notify(`Returned ${validRows.length} item(s) and updated stock.`);
      setRetForm({
        date: todayIso(),
        invoiceNumber: String(bill.billNo || ""),
        discountType: "Amount",
        discount: 0,
        rows: [{ itemId: "", itemName: "", unitPrice: 0, quantity: 1 }],
      });
      setRetCalculated(false);
      await loadBill();
      setActiveTab(0);
    } catch (err) {
      notify(err.response?.data?.message || "Unable to record item return", "error");
    } finally {
      setSaving(false);
    }
  };

  /* ───── Cancel Invoice logic ───── */
  const handleConfirmCancelInvoice = async () => {
    setSaving(true);
    try {
      const res = await axios.patch(
        `${baseUrl}/inventory/sell/${id}/cancel`,
        { reason: cancelDialog.reason || "Cancelled by admin" },
        authConfig()
      );
      if (res.data?.data) setRecord(res.data.data);
      setCancelDialog({ open: false, reason: "" });
      notify(res.data?.message || "Invoice cancelled");
    } catch (err) {
      notify(err.response?.data?.message || "Unable to cancel invoice", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !record) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 360 }}>
        <CircularProgress size={28} sx={{ color: C.indigo }} />
      </Box>
    );
  }

  if (!record) {
    return (
      <Box sx={{ p: 3, ...PAGE_SX }}>
        <Alert severity="warning" sx={{ mb: 2, borderRadius: R, fontSize: 12 }}>
          Sell receipt not found.
        </Alert>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/school/inventory/sell")}
          sx={{ bgcolor: C.indigo, boxShadow: "none" }}
        >
          Back to Sales Management
        </Button>
      </Box>
    );
  }

  const statusLabel = isCancelled
    ? "Cancelled"
    : bill.balanceAmount <= 0
    ? "Paid"
    : bill.paidAmount > 0
    ? "Partial"
    : "Pending";
  const statusBg = isCancelled
    ? "#fee2e2"
    : bill.balanceAmount <= 0
    ? "#dcfce7"
    : bill.paidAmount > 0
    ? "#e0f2fe"
    : "#fef3c7";
  const statusColor = isCancelled
    ? "#b91c1c"
    : bill.balanceAmount <= 0
    ? "#15803d"
    : bill.paidAmount > 0
    ? "#0369a1"
    : "#b45309";

  const paidPct = bill.totalAmount > 0 ? Math.min((bill.paidAmount / bill.totalAmount) * 100, 100) : 0;

  const printButtons = [
    { label: "Receipt (2-Copy)", icon: ReceiptIcon, fn: printDualReceipt, grad: "linear-gradient(135deg, #059669 0%, #0d9488 100%)" },
    { label: "Thermal (80mm)", icon: ThermalIcon, fn: printThermalReceipt, grad: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)" },
    { label: "Full Invoice (A4)", icon: InvoiceIcon, fn: printFullInvoice, grad: "linear-gradient(135deg, #2563eb 0%, #0284c7 100%)" },
    { label: "Delivery Challan", icon: ChallanIcon, fn: printDeliveryChallan, grad: "linear-gradient(135deg, #9333ea 0%, #db2777 100%)" },
  ];

  const kpis = [
    { label: "Total Amount", value: bill.totalAmount, grad: "linear-gradient(135deg, #4f46e5, #7c3aed)" },
    { label: "Paid Amount", value: bill.paidAmount, grad: "linear-gradient(135deg, #059669, #0d9488)", bar: true },
    { label: "Balance / Due", value: bill.balanceAmount, grad: "linear-gradient(135deg, #e11d48, #db2777)" },
    { label: "Discount", value: bill.discountValue, grad: "linear-gradient(135deg, #0284c7, #2563eb)" },
  ];

  const tabBadge = (n, bg, color) =>
    n > 0 ? (
      <Box component="span" sx={{ ml: 0.75, px: 0.7, borderRadius: "2px", bgcolor: bg, color, fontSize: 10, fontWeight: 800 }}>
        {n}
      </Box>
    ) : null;

  const headRow = (grad) => ({ backgroundImage: grad });

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2.25 },
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(135deg, #ecfdf5 0%, #eef2ff 50%, #fdf2f8 100%)",
        ...PAGE_SX,
      }}
    >
      {/* ---------- Banner ---------- */}
      <Box
        sx={{
          mb: 1.5,
          px: 2,
          py: 1.5,
          borderRadius: R,
          color: "#fff",
          background: "linear-gradient(120deg,#4f46e5 0%,#7c3aed 45%,#db2777 80%,#f97316 100%)",
          boxShadow: "0 8px 20px rgba(79,70,229,.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
          <Button
            size="small"
            startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
            onClick={() => navigate("/school/inventory/sell")}
            sx={{ color: "#fff", bgcolor: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.4)", "&:hover": { bgcolor: "rgba(255,255,255,.3)" } }}
          >
            Back to Sales
          </Button>
          <Box>
            <Typography sx={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.2 }}>
              Bill #{bill.billNo} — {bill.studentName}
            </Typography>
            <Typography sx={{ fontSize: 10.5, opacity: 0.9 }}>
              {fmtDateIso(bill.date)} · {bill.items.length} item(s)
            </Typography>
          </Box>
          <Chip
            size="small"
            label={statusLabel}
            sx={{ bgcolor: statusBg, color: statusColor, fontWeight: 800, fontSize: 10.5, height: 21, borderRadius: "2px" }}
          />
        </Stack>

        {/* Print format buttons */}
        <Stack direction="row" spacing={0.9} flexWrap="wrap" useFlexGap alignItems="center">
          <Typography sx={{ fontSize: 10.5, fontWeight: 700, opacity: 0.9, display: "flex", alignItems: "center", gap: 0.4 }}>
            <PrintIcon sx={{ fontSize: 14 }} /> Print:
          </Typography>
          {printButtons.map((b) => (
            <Button
              key={b.label}
              size="small"
              variant="contained"
              startIcon={<b.icon sx={{ fontSize: 15 }} />}
              onClick={() => handleRunPrint(b.fn)}
              sx={{ backgroundImage: b.grad, color: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,.2)", border: "1px solid rgba(255,255,255,.35)" }}
            >
              {b.label}
            </Button>
          ))}
        </Stack>
      </Box>

      {loading && record && (
        <LinearProgress
          sx={{ height: 2, mb: 1, borderRadius: "2px", bgcolor: "#e0e7ff", "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#4f46e5,#db2777,#f97316)" } }}
        />
      )}

      {/* ---------- KPI cards ---------- */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          gap: 1.25,
          mb: 1.5,
        }}
      >
        {kpis.map((kpi) => (
          <Box
            key={kpi.label}
            sx={{
              backgroundImage: kpi.grad,
              color: "#fff",
              borderRadius: R,
              px: 1.75,
              py: 1.2,
              boxShadow: "0 3px 10px rgba(15,23,42,0.12)",
              transition: EASE,
              "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 18px rgba(15,23,42,.2)" },
            }}
          >
            <Typography sx={{ fontSize: 10.5, opacity: 0.92, fontWeight: 600 }}>{kpi.label}</Typography>
            <Typography sx={{ fontSize: 17, fontWeight: 800, lineHeight: 1.25 }}>
              ₹ {Number(kpi.value || 0).toLocaleString("en-IN")}
            </Typography>
            {kpi.bar && (
              <Box sx={{ mt: 0.6 }}>
                <Box sx={{ height: 4, borderRadius: "2px", bgcolor: "rgba(255,255,255,.3)", overflow: "hidden" }}>
                  <Box sx={{ height: "100%", width: `${paidPct}%`, bgcolor: "#fff", borderRadius: "2px", transition: "width .5s ease" }} />
                </Box>
                <Typography sx={{ fontSize: 9.5, mt: 0.3, opacity: 0.92 }}>{paidPct.toFixed(0)}% paid</Typography>
              </Box>
            )}
          </Box>
        ))}
      </Box>

      {/* ---------- Main tabbed workspace ---------- */}
      <Card
        sx={{
          borderTop: "3px solid #4f46e5",
          borderRadius: R,
          boxShadow: "0 2px 10px rgba(15,23,42,0.08)",
        }}
      >
        <Box sx={{ borderBottom: "1px solid #e2e8f0", px: 1.5, bgcolor: "#f8fafc" }}>
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{
              minHeight: 40,
              "& .MuiTabs-indicator": { height: 3, borderRadius: "2px 2px 0 0", background: "linear-gradient(90deg,#4f46e5,#db2777)" },
              "& .MuiTab-root": { minHeight: 40, textTransform: "none", fontWeight: 700, fontSize: 12, color: C.mute, transition: EASE },
              "& .MuiTab-root.Mui-selected": { color: C.indigo },
              "& .MuiTab-root:hover": { color: C.indigo },
            }}
          >
            <Tab
              icon={<PrintIcon sx={{ fontSize: 16 }} />}
              iconPosition="start"
              label={<>Receipt &amp; Payment History{tabBadge(bill.payments.length, "#e0e7ff", "#4338ca")}</>}
            />
            <Tab
              icon={<PaymentIcon sx={{ fontSize: 16 }} />}
              iconPosition="start"
              label="Add Payment"
              disabled={isCancelled}
            />
            <Tab
              icon={<ReturnIcon sx={{ fontSize: 16 }} />}
              iconPosition="start"
              label={<>Item Return{tabBadge(returnsList.length, "#fce7f3", "#be185d")}</>}
              disabled={isCancelled}
            />
          </Tabs>
        </Box>

        <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
          {/* ================= TAB 0: RECEIPT & HISTORY ================= */}
          {activeTab === 0 && (
            <Box>
              {/* Student & Bill Info Strip */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
                  gap: 1.25,
                  p: 1.5,
                  mb: 2,
                  borderRadius: R,
                  bgcolor: "#f8f9ff",
                  border: "1px solid #e0e7ff",
                  borderLeft: "3px solid #6366f1",
                }}
              >
                {[
                  ["Student Name", bill.studentName, "#4f46e5"],
                  ["Username", bill.username, "#7c3aed"],
                  ["Father Name", bill.fatherName, "#db2777"],
                  ["Class / Section", [bill.className, bill.section].filter(Boolean).join(" - ") || "-", "#0d9488"],
                  ["Admission No.", bill.admissionNo, "#d97706"],
                  ["Roll No.", bill.rollNumber, "#0284c7"],
                  ["Phone", bill.contact, "#059669"],
                  ["Purchase Date", fmtDateIso(bill.date), "#e11d48"],
                ].map(([lbl, val, c]) => (
                  <Box key={lbl}>
                    <Typography sx={{ fontSize: 10, color: c, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {lbl}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: "#0f172a", fontWeight: 600 }}>
                      {val || "-"}
                    </Typography>
                  </Box>
                ))}
              </Box>

              {/* Items Sold Table */}
              <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: C.ink, mb: 0.9 }}>
                Sold Items ({bill.items.length})
              </Typography>
              <TableContainer sx={{ mb: 2.25 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={headRow("linear-gradient(90deg, #059669, #0284c7)")}>
                      <TableCell sx={{ width: 60 }}>S.No</TableCell>
                      <TableCell>Item Name</TableCell>
                      <TableCell align="right">Unit Price (₹)</TableCell>
                      <TableCell align="right">Quantity</TableCell>
                      <TableCell align="right">Amount (₹)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bill.items.map((it, idx) => {
                      const amt = (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0);
                      return (
                        <TableRow
                          key={`${it.itemName}-${idx}`}
                          sx={{ transition: EASE, "&:nth-of-type(even)": { bgcolor: "#f8fafc" }, "&:hover": { bgcolor: "#eef2ff" } }}
                        >
                          <TableCell sx={{ color: C.mute }}>{idx + 1}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{String(it.itemName || "-").toUpperCase()}</TableCell>
                          <TableCell align="right">{Number(it.unitPrice || 0).toLocaleString("en-IN")}</TableCell>
                          <TableCell align="right">{it.quantity || 0}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>{amt.toLocaleString("en-IN")}</TableCell>
                        </TableRow>
                      );
                    })}
                    <TableRow sx={{ bgcolor: "#f1f5f9" }}>
                      <TableCell colSpan={4} align="right" sx={{ fontWeight: 700 }}>
                        Sum Total
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        ₹ {bill.sumTotal.toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={4} align="right">
                        Discount {bill.discountType === "Percentage" ? `(${bill.rawDiscount}%)` : ""}
                      </TableCell>
                      <TableCell align="right" sx={{ color: "#0284c7", fontWeight: 600 }}>
                        - ₹ {bill.discountValue.toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                    <TableRow sx={{ bgcolor: "#eef2ff" }}>
                      <TableCell colSpan={4} align="right" sx={{ fontWeight: 800, color: C.ink }}>
                        TOTAL
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800, color: C.indigo }}>
                        ₹ {bill.totalAmount.toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Payment History Table */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.9}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: C.ink }}>
                  Payment Details ({bill.payments.length})
                </Typography>
                {!isCancelled && bill.balanceAmount > 0 && (
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<PaymentIcon sx={{ fontSize: 15 }} />}
                    onClick={() => setActiveTab(1)}
                    sx={{ backgroundImage: "linear-gradient(135deg, #2563eb, #7c3aed)", color: "#fff", boxShadow: "none" }}
                  >
                    Add Payment
                  </Button>
                )}
              </Stack>
              <TableContainer sx={{ mb: 2.25 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={headRow("linear-gradient(90deg, #4f46e5, #7c3aed)")}>
                      <TableCell>Paid On</TableCell>
                      <TableCell>Amount Paid</TableCell>
                      <TableCell>Transaction No</TableCell>
                      <TableCell>Payment Method</TableCell>
                      <TableCell>Collected By</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bill.payments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 2.5, color: "#94a3b8" }}>
                          No payments recorded yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      bill.payments.map((p, idx) => (
                        <TableRow
                          key={`${p.transactionNo || idx}-${idx}`}
                          sx={{ transition: EASE, "&:nth-of-type(even)": { bgcolor: "#faf5ff" }, "&:hover": { bgcolor: "#eef2ff" } }}
                        >
                          <TableCell>{fmtDateDash(p.paidOn)}</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: "#059669" }}>
                            Rs {Number(p.amountPaid || 0).toLocaleString("en-IN")}
                          </TableCell>
                          <TableCell>{p.transactionNo || "-"}</TableCell>
                          <TableCell>
                            <Box
                              component="span"
                              sx={{
                                px: 0.8, py: 0.1, borderRadius: "2px", fontSize: 10.5, fontWeight: 700,
                                color: PAYMENT_METHODS.find((m) => m.label === (p.paymentMethod || "Cash"))?.color || C.mute,
                                bgcolor: "#f1f5f9",
                              }}
                            >
                              {p.paymentMethod || "Cash"}
                            </Box>
                          </TableCell>
                          <TableCell>{p.collectedBy || "Admin"}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Returned Items (if any) */}
              {returnsList.length > 0 && (
                <Box mb={2.25}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#be123c", mb: 0.9 }}>
                    Returned Items ({returnsList.length})
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={headRow("linear-gradient(90deg, #e11d48, #9333ea)")}>
                          <TableCell>Date</TableCell>
                          <TableCell>Item Name</TableCell>
                          <TableCell align="right">Quantity</TableCell>
                          <TableCell align="right">Unit Price (₹)</TableCell>
                          <TableCell align="right">Refund Value (₹)</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {returnsList.map((r) => {
                          const rd = r.data || {};
                          const val = (Number(rd.quantity) || 0) * (Number(rd.unitPrice) || 0);
                          return (
                            <TableRow key={r._id} sx={{ "&:nth-of-type(even)": { bgcolor: "#fff1f2" } }}>
                              <TableCell>{fmtDateDash(rd.date || r.createdAt)}</TableCell>
                              <TableCell sx={{ fontWeight: 600 }}>{rd.itemName || "-"}</TableCell>
                              <TableCell align="right">{rd.quantity || 0}</TableCell>
                              <TableCell align="right">{Number(rd.unitPrice || 0).toLocaleString("en-IN")}</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700, color: "#be123c" }}>
                                ₹ {val.toLocaleString("en-IN")}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}

              {/* Bottom Quick Actions */}
              {!isCancelled && (
                <>
                  <Divider sx={{ my: 1.75 }} />
                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ReturnIcon sx={{ fontSize: 15 }} />}
                      onClick={() => setActiveTab(2)}
                      sx={{ borderColor: "#d8b4fe", color: "#7e22ce", bgcolor: "#faf5ff", "&:hover": { bgcolor: "#7e22ce", color: "#fff", borderColor: "#7e22ce" } }}
                    >
                      Return Items
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<CancelIcon sx={{ fontSize: 15 }} />}
                      onClick={() => setCancelDialog({ open: true, reason: "" })}
                      sx={{ borderColor: "#fecdd3", color: "#be123c", bgcolor: "#fff1f2", "&:hover": { bgcolor: "#be123c", color: "#fff", borderColor: "#be123c" } }}
                    >
                      Cancel Invoice
                    </Button>
                  </Stack>
                </>
              )}
            </Box>
          )}

          {/* ================= TAB 1: ADD PAYMENT ================= */}
          {activeTab === 1 && (
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.indigo, mb: 1.75, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Add payment
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 1.75,
                  mb: 2,
                }}
              >
                <Box>
                  <FieldLabel color="#4f46e5">Total Amount</FieldLabel>
                  <TextField fullWidth size="small" value={bill.totalAmount} InputProps={{ readOnly: true }} sx={readOnlySx} />
                </Box>

                <Box>
                  <FieldLabel color="#059669" required>Amount Paid</FieldLabel>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    placeholder="Enter payment amount"
                    value={payForm.amountPaid}
                    error={payTooMuch}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      setPayCalculated(false);
                      setPayForm((p) => ({ ...p, amountPaid: e.target.value }));
                    }}
                    inputProps={{ min: 0, step: "any" }}
                    helperText={payTooMuch ? `More than the balance (₹${bill.balanceAmount.toLocaleString("en-IN")})` : " "}
                    FormHelperTextProps={{ sx: { fontSize: 10.5, mx: 0.25, mt: 0.3 } }}
                  />
                  <Stack direction="row" spacing={0.6} sx={{ mt: -0.4 }}>
                    <Chip
                      size="small"
                      label="Full balance"
                      onClick={() => setPayAmount(bill.balanceAmount)}
                      sx={{ height: 21, borderRadius: "2px", fontSize: 10.5, fontWeight: 700, bgcolor: "#d1fae5", color: "#047857", border: "1px solid #6ee7b7", "&:hover": { bgcolor: "#6ee7b7" } }}
                    />
                    <Chip
                      size="small"
                      label="Half"
                      onClick={() => setPayAmount(Number((bill.balanceAmount / 2).toFixed(2)))}
                      sx={{ height: 21, borderRadius: "2px", fontSize: 10.5, fontWeight: 700, bgcolor: "#e0e7ff", color: "#4338ca", border: "1px solid #a5b4fc", "&:hover": { bgcolor: "#c7d2fe" } }}
                    />
                  </Stack>
                </Box>

                <Box>
                  <FieldLabel color="#e11d48">Amount Left</FieldLabel>
                  <TextField fullWidth size="small" value={amountLeftAfterPay} InputProps={{ readOnly: true }} sx={readOnlySx} />
                </Box>

                <Box>
                  <FieldLabel color="#7c3aed">Transaction No.</FieldLabel>
                  <TextField
                    fullWidth
                    size="small"
                    value={payForm.transactionNo}
                    onChange={(e) => setPayForm((p) => ({ ...p, transactionNo: e.target.value }))}
                  />
                </Box>

                <Box>
                  <FieldLabel color="#0d9488">Payment Method</FieldLabel>
                  <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                    {PAYMENT_METHODS.map((m) => {
                      const on = payForm.paymentMethod === m.label;
                      return (
                        <Chip
                          key={m.label}
                          size="small"
                          label={m.label}
                          onClick={() => setPayForm((p) => ({ ...p, paymentMethod: m.label }))}
                          sx={{
                            height: 26,
                            borderRadius: R,
                            fontSize: 11,
                            fontWeight: 700,
                            color: on ? "#fff" : m.color,
                            bgcolor: on ? m.color : `${m.color}12`,
                            border: `1px solid ${on ? m.color : `${m.color}44`}`,
                            boxShadow: on ? `0 3px 8px ${m.color}55` : "none",
                            transition: EASE,
                            "&:hover": { bgcolor: on ? m.color : `${m.color}26` },
                          }}
                        />
                      );
                    })}
                  </Stack>
                </Box>

                <Box>
                  <FieldLabel color="#d97706">Date</FieldLabel>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    value={payForm.date}
                    onChange={(e) => setPayForm((p) => ({ ...p, date: e.target.value }))}
                    inputProps={{ onClick: openPicker, style: { cursor: "pointer" } }}
                  />
                </Box>
              </Box>

              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                <Button
                  variant="contained"
                  onClick={() => setPayCalculated(true)}
                  sx={{ backgroundImage: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)", color: "#fff", px: 2.25, boxShadow: "none" }}
                >
                  Calculate
                </Button>
                <Button
                  variant="contained"
                  disabled={saving || Number(payForm.amountPaid || 0) <= 0}
                  onClick={handlePaymentSubmit}
                  startIcon={saving ? <CircularProgress size={13} color="inherit" /> : null}
                  sx={{
                    backgroundImage: "linear-gradient(135deg, #059669 0%, #0d9488 100%)",
                    color: "#fff",
                    px: 2.5,
                    boxShadow: "none",
                    "&.Mui-disabled": { backgroundImage: "none", bgcolor: "#e2e8f0", color: "#94a3b8" },
                  }}
                >
                  {saving ? "Saving..." : "Submit Payment"}
                </Button>
                {payCalculated && (
                  <Box component="span" sx={{ px: 1, py: 0.3, borderRadius: "2px", bgcolor: "#d1fae5", color: "#047857", fontSize: 11.5, fontWeight: 700, border: "1px solid #6ee7b7" }}>
                    Paying ₹{Number(payForm.amountPaid || 0).toLocaleString("en-IN")} · Remaining ₹{amountLeftAfterPay.toLocaleString("en-IN")}
                  </Box>
                )}
              </Stack>
            </Box>
          )}

          {/* ================= TAB 2: ITEM RETURN ================= */}
          {activeTab === 2 && (
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.violet, mb: 1.25, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Item return
              </Typography>

              {/* Original Purchase Info Box with clickable item chips */}
              <Box
                sx={{
                  p: 1.5,
                  mb: 2,
                  borderRadius: R,
                  border: "1px solid #e0e7ff",
                  borderLeft: "3px solid #7c3aed",
                  bgcolor: "#faf5ff",
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: "#334155", mb: 0.9 }}>
                  <strong>Original Purchase:</strong> Invoice <strong>#{bill.billNo}</strong> dated{" "}
                  <strong>{fmtDateIso(bill.date)}</strong> — <strong>Rs. {bill.totalAmount.toLocaleString("en-IN")}</strong>
                </Typography>
                <Typography sx={{ fontSize: 10.5, color: C.mute, mb: 0.7 }}>
                  Tap an item to add it to the return list (tap again for more quantity)
                </Typography>
                <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                  {bill.items.map((it, idx) => (
                    <Chip
                      key={`${it.itemName}-${idx}`}
                      size="small"
                      clickable
                      onClick={() => handleChipAddReturnItem(it)}
                      label={`${String(it.itemName || "").toUpperCase()} × ${it.quantity || 0}`}
                      sx={{
                        borderRadius: "2px",
                        bgcolor: "#e0f2fe",
                        color: "#0369a1",
                        fontWeight: 700,
                        fontSize: 10.5,
                        height: 23,
                        border: "1px solid #bae6fd",
                        transition: EASE,
                        "&:hover": { bgcolor: "#0284c7", color: "#fff" },
                      }}
                    />
                  ))}
                </Stack>
              </Box>

              {/* Return Meta Fields Row */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)", md: "repeat(6, 1fr)" },
                  gap: 1.25,
                  mb: 2,
                }}
              >
                <Box>
                  <FieldLabel color="#d97706" required>Date</FieldLabel>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    value={retForm.date}
                    onChange={(e) => setRetForm((p) => ({ ...p, date: e.target.value }))}
                    inputProps={{ onClick: openPicker, style: { cursor: "pointer" } }}
                  />
                </Box>
                <Box>
                  <FieldLabel color="#4f46e5">Invoice Number</FieldLabel>
                  <TextField
                    fullWidth
                    size="small"
                    value={retForm.invoiceNumber}
                    onChange={(e) => setRetForm((p) => ({ ...p, invoiceNumber: e.target.value }))}
                  />
                </Box>
                <Box>
                  <FieldLabel color="#7c3aed">Discount Type</FieldLabel>
                  <FormControl fullWidth size="small">
                    <Select
                      value={retForm.discountType}
                      MenuProps={{ PaperProps: { sx: { borderRadius: R } } }}
                      onChange={(e) => {
                        setRetCalculated(false);
                        setRetForm((p) => ({ ...p, discountType: e.target.value }));
                      }}
                    >
                      <MenuItem value="Amount" sx={{ fontSize: 12 }}>Amount</MenuItem>
                      <MenuItem value="Percentage" sx={{ fontSize: 12 }}>Percentage</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
                <Box>
                  <FieldLabel color="#db2777">Discount</FieldLabel>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    value={retForm.discount}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      setRetCalculated(false);
                      setRetForm((p) => ({ ...p, discount: e.target.value }));
                    }}
                    inputProps={{ min: 0, step: "any" }}
                  />
                </Box>
                <Box>
                  <FieldLabel color="#0284c7" required>Sub Total</FieldLabel>
                  <TextField fullWidth size="small" value={retSubTotal} InputProps={{ readOnly: true }} sx={readOnlySx} />
                </Box>
                <Box>
                  <FieldLabel color="#e11d48" required>Total Amount</FieldLabel>
                  <TextField fullWidth size="small" value={retTotalAmount} InputProps={{ readOnly: true }} sx={{ "& .MuiOutlinedInput-root": { bgcolor: "#fff1f2", fontWeight: 800, color: "#be123c" } }} />
                </Box>
              </Box>

              {/* Return Item Rows */}
              <TableContainer sx={{ mb: 1.25 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={headRow("linear-gradient(90deg, #7c3aed, #db2777)")}>
                      <TableCell>Item Name</TableCell>
                      <TableCell sx={{ width: 150 }}>Unit Price</TableCell>
                      <TableCell sx={{ width: 170 }}>Quantity</TableCell>
                      <TableCell sx={{ width: 90 }} align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {retForm.rows.map((row, idx) => {
                      const sold = bill.items.find((it) => it.itemName === row.itemName);
                      const soldQty = Number(sold?.quantity || 0);
                      const overQty = sold && Number(row.quantity) > soldQty;
                      return (
                        <TableRow key={idx} sx={{ "&:nth-of-type(even)": { bgcolor: "#faf5ff" } }}>
                          <TableCell>
                            <FormControl fullWidth size="small">
                              <Select
                                displayEmpty
                                value={row.itemName}
                                MenuProps={{ PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } }}
                                onChange={(e) => handleReturnRowSelect(idx, e.target.value)}
                              >
                                <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                                  Select item from invoice
                                </MenuItem>
                                {bill.items.map((it, i) => (
                                  <MenuItem key={`${it.itemName}-${i}`} value={it.itemName} sx={{ fontSize: 12 }}>
                                    {it.itemName} (Sold: {it.quantity} · ₹{it.unitPrice})
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell>
                            <TextField
                              fullWidth
                              size="small"
                              type="number"
                              value={row.unitPrice}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                setRetCalculated(false);
                                const v = e.target.value;
                                setRetForm((p) => {
                                  const rows = [...p.rows];
                                  rows[idx] = { ...rows[idx], unitPrice: v };
                                  return { ...p, rows };
                                });
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              fullWidth
                              size="small"
                              type="number"
                              value={row.quantity}
                              error={Boolean(overQty)}
                              inputProps={{ min: 1 }}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                setRetCalculated(false);
                                const v = e.target.value;
                                setRetForm((p) => {
                                  const rows = [...p.rows];
                                  rows[idx] = { ...rows[idx], quantity: v };
                                  return { ...p, rows };
                                });
                              }}
                              helperText={overQty ? `Only ${soldQty} sold` : sold ? `Sold: ${soldQty}` : " "}
                              FormHelperTextProps={{ sx: { fontSize: 10, mx: 0.25, mt: 0.2 } }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Stack direction="row" spacing={0.5} justifyContent="center">
                              <IconButton
                                size="small"
                                onClick={handleAddReturnRow}
                                sx={{ borderRadius: R, bgcolor: "#7c3aed", color: "#fff", "&:hover": { bgcolor: "#6d28d9" } }}
                              >
                                <AddIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleRemoveReturnRow(idx)}
                                sx={{ borderRadius: R, color: "#e11d48", bgcolor: "#fff1f2", "&:hover": { bgcolor: "#fecdd3" } }}
                              >
                                <DeleteIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Full-width + Add Row Bar */}
              <Button
                fullWidth
                variant="contained"
                onClick={handleAddReturnRow}
                startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                sx={{
                  mb: 1.75,
                  height: 32,
                  boxShadow: "none",
                  backgroundImage: "linear-gradient(90deg, #7c3aed 0%, #db2777 100%)",
                  color: "#fff",
                }}
              >
                Add another item
              </Button>

              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                <Button
                  variant="contained"
                  onClick={() => setRetCalculated(true)}
                  sx={{ backgroundImage: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)", color: "#fff", px: 2.25, boxShadow: "none" }}
                >
                  Calculate
                </Button>
                <Button
                  variant="contained"
                  disabled={saving}
                  onClick={handleReturnSubmit}
                  startIcon={saving ? <CircularProgress size={13} color="inherit" /> : null}
                  sx={{
                    backgroundImage: "linear-gradient(135deg, #e11d48 0%, #9333ea 100%)",
                    color: "#fff",
                    px: 2.5,
                    boxShadow: "none",
                    "&.Mui-disabled": { backgroundImage: "none", bgcolor: "#e2e8f0", color: "#94a3b8" },
                  }}
                >
                  {saving ? "Submitting..." : "Submit Return"}
                </Button>
                {retCalculated && (
                  <Box component="span" sx={{ px: 1, py: 0.3, borderRadius: "2px", bgcolor: "#f3e8ff", color: "#7e22ce", fontSize: 11.5, fontWeight: 700, border: "1px solid #d8b4fe" }}>
                    Return Total: ₹{retTotalAmount.toLocaleString("en-IN")}
                  </Box>
                )}
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Cancel Invoice Dialog */}
      <Dialog
        open={cancelDialog.open}
        onClose={() => setCancelDialog({ open: false, reason: "" })}
        maxWidth="xs"
        fullWidth
        sx={{ "& .MuiDialog-paper": { borderRadius: R, borderTop: "4px solid #e11d48" } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#b91c1c" }}>
          Cancel Invoice #{bill.billNo}?
        </DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ fontSize: 12, color: "#475569", mb: 1.5 }}>
            Cancelling this invoice will move it to Cancelled Invoices and restore item stock quantities.
          </Typography>
          <TextField
            fullWidth
            size="small"
            label="Reason for cancellation"
            value={cancelDialog.reason}
            onChange={(e) => setCancelDialog((p) => ({ ...p, reason: e.target.value }))}
          />
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.25 }}>
          <Button onClick={() => setCancelDialog({ open: false, reason: "" })} sx={{ color: C.mute }}>
            Close
          </Button>
          <Button
            variant="contained"
            disabled={saving}
            onClick={handleConfirmCancelInvoice}
            sx={{ bgcolor: "#e11d48", boxShadow: "none", "&:hover": { bgcolor: "#be123c" } }}
          >
            {saving ? "Cancelling..." : "Confirm Cancel"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((p) => ({ ...p, open: false }))}
          sx={{ borderRadius: R, fontSize: 12 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}