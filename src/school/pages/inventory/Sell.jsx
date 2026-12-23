import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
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
  Add,
  ArrowBack,
  Close,
  DeleteOutline,
  InboxOutlined,
  Remove,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  clearInventoryNotice,
  clearSellStudents,
  createInventory,
  fetchInventory,
  fetchSellOptions,
  recordSellPayment,
  searchSellStudents,
  updateInventory,
} from "../../../state/inventorySlice";
import { fetchSchoolData } from "../../../state/schoolSlice";

const PRIMARY_ORANGE = "#059669";
const PRIMARY_ORANGE_HOVER = "#047857";

const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const todayIso = () => new Date().toISOString().slice(0, 10);

const formatDisplayDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const toIsoDateInput = (value) => {
  if (!value) return todayIso();
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return todayIso();
  return d.toISOString().slice(0, 10);
};

const emptyLineItem = () => ({
  itemId: "",
  itemName: "",
  unitPrice: "",
  quantity: "",
  availableQuantity: 0,
});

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

const emptyForm = () => ({
  studentId: "",
  username: "",
  studentName: "",
  className: "",
  section: "",
  rollNumber: "",
  admissionNo: "",
  fatherName: "",
  contact: "",
  date: todayIso(),
  discountType: "Amount",
  discount: 0,
  sumTotal: 0,
  totalAmount: 0,
  bundleId: "",
  bundleName: "",
  items: [emptyLineItem()],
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
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #059669 0%, #0284c7 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #047857 0%, #0369a1 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #059669 0%, #0284c7 100%) !important" },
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
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#ecfdf5" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#ecfdf5", filter: "brightness(0.98)" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #059669" };

export default function Sell() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    records,
    loading,
    saving,
    error,
    success,
    sellOptions,
    sellStudents,
    searchingSellStudents,
  } = useSelector((state) => state.inventory);
  const authUser = useSelector((state) => state.auth?.user);
  const schoolData = useSelector((state) => state.school?.data);

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState(emptyFilters);
  const [hasSearched, setHasSearched] = useState(false);
  const [startDateFocused, setStartDateFocused] = useState(false);
  const [endDateFocused, setEndDateFocused] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [studentInput, setStudentInput] = useState("");
  const [selectedStudentObj, setSelectedStudentObj] = useState(null);
  const [calculated, setCalculated] = useState(false);

  const [paymentDialog, setPaymentDialog] = useState({
    open: false,
    record: null,
    amount: "",
    paymentMethod: "Cash",
  });

  const [localError, setLocalError] = useState("");

  const classesList = useMemo(() => sellOptions?.classes || [], [sellOptions]);
  const sectionsList = useMemo(() => sellOptions?.sections || [], [sellOptions]);
  const bundlesList = useMemo(() => sellOptions?.bundles || [], [sellOptions]);
  const itemsList = useMemo(() => sellOptions?.items || [], [sellOptions]);

  const loadList = (activeFilters = filters) => {
    dispatch(
      fetchInventory({
        resource: "sell",
        startDate: activeFilters.startDate || undefined,
        endDate: activeFilters.endDate || undefined,
        username: activeFilters.username || undefined,
        className: activeFilters.className || undefined,
        section: activeFilters.section || undefined,
        rollNo: activeFilters.rollNo || undefined,
        admissionNo: activeFilters.admissionNo || undefined,
        studentName: activeFilters.studentName || undefined,
      })
    );
  };

  useEffect(() => {
    dispatch(fetchSellOptions());
    if (!schoolData) {
      dispatch(fetchSchoolData());
    }
  }, [dispatch, schoolData]);

  useEffect(() => {
    if (mode !== "form") return undefined;
    const trimmed = studentInput.trim();
    const timer = setTimeout(() => {
      dispatch(searchSellStudents(trimmed));
    }, 200);
    return () => clearTimeout(timer);
  }, [studentInput, mode, dispatch]);

  const handleSearchClick = () => {
    setHasSearched(true);
    loadList(filters);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setSelectedStudentObj(null);
    setStudentInput("");
    setCalculated(false);
    dispatch(searchSellStudents(""));
    dispatch(fetchSellOptions());
    setMode("form");
  };

  const handleOpenEdit = (row) => {
    const d = row.data || row;
    setEditingId(row._id);
    const mappedItems =
      Array.isArray(d.items) && d.items.length > 0
        ? d.items.map((it) => {
            const matched = itemsList.find(
              (opt) =>
                (it.itemId && String(opt._id) === String(it.itemId)) ||
                opt.itemName === it.itemName
            );
            return {
              itemId: it.itemId || matched?._id || "",
              itemName: it.itemName || matched?.itemName || "",
              unitPrice: it.unitPrice ?? matched?.sellingPrice ?? 0,
              quantity: it.quantity ?? 1,
              availableQuantity: matched?.quantity ?? 0,
            };
          })
        : [emptyLineItem()];

    const studentObj = {
      _id: d.studentId || row._id,
      username: d.username || "",
      name: d.studentName || "",
      className: d.className || "",
      section: d.section || "",
      rollNumber: d.rollNumber || "",
      admissionNo: d.admissionNo || "",
      fatherName: d.fatherName || "",
      contact: d.contact || "",
    };

    const studentLabel = [
      d.username,
      d.studentName,
      [d.className, d.section].filter(Boolean).join("-"),
      d.rollNumber || "0",
    ]
      .filter(Boolean)
      .join(" | ");

    setSelectedStudentObj(studentObj);
    setStudentInput(studentLabel);
    setForm({
      studentId: d.studentId || "",
      username: d.username || "",
      studentName: d.studentName || "",
      className: d.className || "",
      section: d.section || "",
      rollNumber: d.rollNumber || "",
      admissionNo: d.admissionNo || "",
      fatherName: d.fatherName || "",
      contact: d.contact || "",
      date: toIsoDateInput(d.date || row.createdAt),
      discountType: d.discountType || "Amount",
      discount: Number(d.discount || 0),
      sumTotal: Number(d.sumTotal || 0),
      totalAmount: Number(d.totalAmount || 0),
      bundleId: d.bundleId || "",
      bundleName: d.bundleName || "",
      items: mappedItems,
    });
    setCalculated(true);
    dispatch(fetchSellOptions());
    setMode("form");
  };

  const computeTotals = (items, discountType, discount) => {
    const sumTotal = (items || []).reduce((sum, row) => {
      const price = Number(row.unitPrice) || 0;
      const qty = Number(row.quantity) || 0;
      return sum + price * qty;
    }, 0);
    const disc = Math.max(0, Number(discount) || 0);
    const totalAmount =
      discountType === "Percentage"
        ? Math.max(0, sumTotal - (sumTotal * disc) / 100)
        : Math.max(0, sumTotal - disc);
    return {
      sumTotal: Number(sumTotal.toFixed(2)),
      totalAmount: Number(totalAmount.toFixed(2)),
    };
  };

  const handleCalculate = () => {
    const { sumTotal, totalAmount } = computeTotals(
      form.items,
      form.discountType,
      form.discount
    );
    setForm((prev) => ({ ...prev, sumTotal, totalAmount }));
    setCalculated(true);
  };

  const handleBundleChange = (bundleId) => {
    const bundle = bundlesList.find((b) => String(b._id) === String(bundleId));
    if (!bundle) {
      setForm((prev) => ({ ...prev, bundleId: "", bundleName: "" }));
      return;
    }

    const bundleItems = Array.isArray(bundle.items)
      ? bundle.items.map((bi) => {
          const matched = itemsList.find(
            (opt) =>
              (bi.itemId && String(opt._id) === String(bi.itemId)) ||
              opt.itemName === bi.itemName
          );
          return {
            itemId: matched?._id || bi.itemId || "",
            itemName: matched?.itemName || bi.itemName || "",
            unitPrice: matched?.sellingPrice ?? bi.unitPrice ?? 0,
            quantity: bi.quantity || 1,
            availableQuantity: matched?.quantity ?? 0,
          };
        })
      : [emptyLineItem()];

    const nextItems = bundleItems.length > 0 ? bundleItems : [emptyLineItem()];
    const totals = computeTotals(nextItems, form.discountType, form.discount);
    setForm((prev) => ({
      ...prev,
      bundleId: bundle._id,
      bundleName: bundle.bundleName || "",
      items: nextItems,
      ...totals,
    }));
    setCalculated(true);
  };

  const handleItemRowSelect = (index, itemId) => {
    const matched = itemsList.find((it) => String(it._id) === String(itemId));
    setForm((prev) => {
      const nextItems = prev.items.map((row, i) => {
        if (i !== index) return row;
        if (!matched) return emptyLineItem();
        return {
          itemId: matched._id,
          itemName: matched.itemName,
          unitPrice: matched.sellingPrice ?? 0,
          quantity: row.quantity || 1,
          availableQuantity: matched.quantity ?? 0,
        };
      });
      return { ...prev, items: nextItems };
    });
    setCalculated(false);
  };

  const handleQuantityChange = (index, value) => {
    setForm((prev) => {
      const nextItems = prev.items.map((row, i) =>
        i === index ? { ...row, quantity: value } : row
      );
      return { ...prev, items: nextItems };
    });
    setCalculated(false);
  };

  const handleAddItemRow = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, emptyLineItem()] }));
    setCalculated(false);
  };

  const handleRemoveItemRow = (index) => {
    setForm((prev) => {
      if (prev.items.length <= 1) return { ...prev, items: [emptyLineItem()] };
      return { ...prev, items: prev.items.filter((_, i) => i !== index) };
    });
    setCalculated(false);
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!form.studentName && !form.studentId) {
      setLocalError("Please search and select a student.");
      return;
    }
    if (!form.date) {
      setLocalError("Please select a date.");
      return;
    }
    const validItems = form.items.filter(
      (it) => it.itemName && Number(it.quantity) > 0
    );
    if (validItems.length === 0) {
      setLocalError("Please select at least one item with quantity greater than 0.");
      return;
    }

    for (const it of validItems) {
      if (!editingId && it.availableQuantity > 0 && Number(it.quantity) > Number(it.availableQuantity)) {
        setLocalError(`Insufficient stock for ${it.itemName}. Available: ${it.availableQuantity}`);
        return;
      }
    }

    const totals = computeTotals(validItems, form.discountType, form.discount);
    const payload = {
      studentId: form.studentId || undefined,
      username: form.username,
      studentName: form.studentName,
      className: form.className,
      section: form.section,
      rollNumber: form.rollNumber,
      admissionNo: form.admissionNo,
      fatherName: form.fatherName,
      contact: form.contact,
      date: form.date,
      discountType: form.discountType,
      discount: Number(form.discount) || 0,
      sumTotal: totals.sumTotal,
      totalAmount: totals.totalAmount,
      bundleId: form.bundleId || undefined,
      bundleName: form.bundleName || undefined,
      items: validItems.map((it) => ({
        itemId: it.itemId || undefined,
        itemName: it.itemName,
        unitPrice: Number(it.unitPrice) || 0,
        quantity: Number(it.quantity) || 0,
      })),
    };

    const action = editingId
      ? updateInventory({ resource: "sell", id: editingId, data: payload })
      : createInventory({ resource: "sell", data: payload });

    const res = await dispatch(action);
    if (!res.error) {
      setMode("list");
      setEditingId(null);
      dispatch(fetchSellOptions());
      loadList(filters);
    }
  };

  const handleOpenPayment = (row) => {
    const d = row.data || row;
    const total = Number(d.totalAmount || 0);
    const paid = Number(d.paidAmount || 0);
    const due = Math.max(0, total - paid);
    setPaymentDialog({
      open: true,
      record: { _id: row._id, ...d },
      amount: due > 0 ? String(due) : "",
      paymentMethod: d.paymentMethod || "Cash",
    });
  };

  const handleSubmitPayment = async () => {
    const amountNum = Number(paymentDialog.amount);
    if (!amountNum || amountNum <= 0) {
      setLocalError("Please enter a valid payment amount.");
      return;
    }
    const res = await dispatch(
      recordSellPayment({
        id: paymentDialog.record._id,
        amount: amountNum,
        paymentMethod: paymentDialog.paymentMethod,
      })
    );
    if (!res.error) {
      setPaymentDialog({ open: false, record: null, amount: "", paymentMethod: "Cash" });
    }
  };

  const handlePrintReceipt = (row) => {
    const d = row.data || row;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print the receipt.");
      return;
    }
    const rowsHtml = (d.items || [])
      .map((item, idx) => {
        const lineTotal = (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0);
        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td>${item.itemName || "-"}</td>
            <td style="text-align:right;">${item.quantity || 0}</td>
            <td style="text-align:right;">${Number(item.unitPrice || 0).toFixed(2)}</td>
            <td style="text-align:right;">${lineTotal.toFixed(2)}</td>
          </tr>
        `;
      })
      .join("");

    const totalAmount = Number(d.totalAmount || 0);
    const paidAmount = Number(d.paidAmount || 0);
    const dueAmount = Math.max(0, totalAmount - paidAmount);

    const s = schoolData || authUser || {};
    const schoolName = s.school_name || s.name || "SCHOOL";
    const schoolAddress = String(s.address || "").trim();
    const schoolPhone = s.phone || s.officeNo || s.helpNo || "";
    const schoolEmail = s.email || "";
    const schoolLogo = s.school_image || authUser?.image_url || "";
    const principalSignature = s.principalSignature || "";
    const contactLine = [
      schoolPhone ? `Phone: ${escapeHtml(schoolPhone)}` : "",
      schoolEmail ? `Email: ${escapeHtml(schoolEmail)}` : "",
    ]
      .filter(Boolean)
      .join(" &nbsp;|&nbsp; ");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Sell Receipt - Bill #${escapeHtml(d.billNo || "")}</title>
          <style>
            @page { size: A4 portrait; margin: 12mm; }
            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: Arial, sans-serif; color: #222; margin: 0; padding: 16px; }
            .school-header {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 14px;
              border-bottom: 2.5px solid #059669;
              padding-bottom: 12px;
              margin-bottom: 12px;
            }
            .school-logo {
              width: 62px;
              height: 62px;
              object-fit: contain;
              border-radius: 6px;
              flex-shrink: 0;
            }
            .school-info { text-align: center; }
            .school-info h1 { margin: 0; font-size: 20px; color: #eab308; text-transform: uppercase; letter-spacing: 0.4px; }
            .school-info p { margin: 3px 0 0; font-size: 12px; color: #374151; line-height: 1.4; }
            .school-info .contact { font-size: 11.5px; color: #4b5563; font-weight: 600; margin-top: 3px; }
            .header { text-align: center; margin-bottom: 16px; }
            .header h2 { margin: 0; font-size: 15px; color: #0f172a; letter-spacing: 0.5px; }
            .header p { margin: 4px 0 0; font-size: 12.5px; color: #475569; }
            .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; font-size: 13px; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px; }
            th, td { border: 1px solid #d1d5db; padding: 8px 10px; }
            th { background: #f3f4f6; text-align: left; }
            .summary { width: 320px; margin-left: auto; font-size: 13px; }
            .summary-row { display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #eee; }
            .summary-row.total { font-weight: bold; font-size: 15px; border-top: 2px solid #222; border-bottom: none; padding-top: 8px; }
            .footer { margin-top: 48px; display: flex; justify-content: space-between; align-items: flex-end; font-size: 12px; color: #555; }
            .sig-box { text-align: center; min-width: 140px; }
            .sig-img { height: 34px; max-width: 130px; object-fit: contain; display: block; margin: 0 auto 4px; }
            .sig-line { border-top: 1px solid #6b7280; padding-top: 4px; }
          </style>
        </head>
        <body>
          <div class="school-header">
            ${schoolLogo ? `<img class="school-logo" src="${escapeHtml(schoolLogo)}" alt="School Logo" />` : ""}
            <div class="school-info">
              <h1>${escapeHtml(schoolName)}</h1>
              ${schoolAddress ? `<p>${escapeHtml(schoolAddress)}</p>` : ""}
              ${contactLine ? `<p class="contact">${contactLine}</p>` : ""}
            </div>
          </div>
          <div class="header">
            <h2>INVENTORY SELL RECEIPT</h2>
            <p>Bill No: <strong>${escapeHtml(d.billNo || "-")}</strong> &nbsp;|&nbsp; Date: <strong>${escapeHtml(formatDisplayDate(d.date || row.createdAt))}</strong></p>
          </div>
          <div class="meta">
            <div><strong>Student Name:</strong> ${escapeHtml(d.studentName || "-")}</div>
            <div><strong>Username:</strong> ${escapeHtml(d.username || "-")}</div>
            <div><strong>Class / Section:</strong> ${escapeHtml(d.className || "-")} / ${escapeHtml(d.section || "-")}</div>
            <div><strong>Roll No / Adm No:</strong> ${escapeHtml(d.rollNumber || "-")} / ${escapeHtml(d.admissionNo || "-")}</div>
            <div><strong>Father Name:</strong> ${escapeHtml(d.fatherName || "-")}</div>
            <div><strong>Contact:</strong> ${escapeHtml(d.contact || "-")}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width:55px;text-align:center;">S. No.</th>
                <th>Item Name</th>
                <th style="width:90px;text-align:right;">Quantity</th>
                <th style="width:110px;text-align:right;">Unit Price</th>
                <th style="width:120px;text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="summary">
            <div class="summary-row"><span>Sum Total:</span><span>₹ ${Number(d.sumTotal || totalAmount).toFixed(2)}</span></div>
            <div class="summary-row"><span>Discount (${escapeHtml(d.discountType || "Amount")}):</span><span>${escapeHtml(d.discount || 0)}</span></div>
            <div class="summary-row total"><span>Total Amount:</span><span>₹ ${totalAmount.toFixed(2)}</span></div>
            <div class="summary-row"><span>Paid Amount:</span><span>₹ ${paidAmount.toFixed(2)}</span></div>
            <div class="summary-row"><span>Due Amount:</span><span>₹ ${dueAmount.toFixed(2)}</span></div>
          </div>
          <div class="footer">
            <div class="sig-box"><div class="sig-line">Receiver Signature</div></div>
            <div class="sig-box">
              ${principalSignature ? `<img class="sig-img" src="${escapeHtml(principalSignature)}" alt="Authorized Signatory" />` : ""}
              <div class="sig-line">Authorized Signatory</div>
            </div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 450);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, background: "linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 55%, #eff6ff 100%)", minHeight: "100%", ...PAGE_SX }}>

      {mode === "list" ? (
        <Card sx={{ borderTop: "3px solid #4f46e5", borderRadius: 0.5, boxShadow: "0 1px 3px rgba(15,23,42,.08)" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
              <Typography sx={{ color: "#4f46e5", fontWeight: 600, fontSize: 14 }}>
                SELL
              </Typography>
              <Button
                variant="contained"
                onClick={handleOpenAdd}
                sx={{
                  bgcolor: PRIMARY_ORANGE,
                  "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                  textTransform: "uppercase",
                  fontWeight: 600,
                  fontSize: 11.5,
                  px: 2,
                  boxShadow: "none",
                }}
              >
                ADD SELL
              </Button>
            </Stack>

            {/* Filter Grid matching screenshot */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                gap: 1.5,
                mb: 2,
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
                onClick={handleSearchClick}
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

            <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    <TableCell sx={{ width: 42 }} />
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>S. No.</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Username</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Class</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Section</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Roll No.</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Adm No.</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Father Name</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Contact</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Bill No</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Total Amount</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={14} align="center" sx={{ py: 5 }}>
                        <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                      </TableCell>
                    </TableRow>
                  ) : !hasSearched || records.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={14} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                        <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                        <Typography fontSize={12}>No Data</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    records.map((row, idx) => {
                      const d = row.data || row;
                      const isExpanded = expandedRowId === row._id;
                      return (
                        <React.Fragment key={row._id}>
                          <TableRow hover sx={{ "& td": { fontSize: 12, py: 1 } }}>
                            <TableCell>
                              <IconButton
                                size="small"
                                onClick={() => setExpandedRowId(isExpanded ? null : row._id)}
                                sx={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: 0.5,
                                  border: `1px solid ${isExpanded ? PRIMARY_ORANGE : "#d9d9d9"}`,
                                  bgcolor: isExpanded ? PRIMARY_ORANGE : "#fff",
                                  color: isExpanded ? "#fff" : "#8c8c8c",
                                  "&:hover": {
                                    bgcolor: isExpanded ? PRIMARY_ORANGE_HOVER : "#f5f5f5",
                                  },
                                }}
                              >
                                {isExpanded ? (
                                  <Remove sx={{ fontSize: 12 }} />
                                ) : (
                                  <Add sx={{ fontSize: 12 }} />
                                )}
                              </IconButton>
                            </TableCell>
                            <TableCell>{idx + 1}</TableCell>
                            <TableCell>{d.username || "-"}</TableCell>
                            <TableCell>
                              <Typography
                                component="span"
                                onClick={() => handleOpenEdit(row)}
                                sx={{
                                  color: "#2563eb",
                                  fontSize: 12,
                                  cursor: "pointer",
                                  "&:hover": { textDecoration: "underline" },
                                }}
                              >
                                {d.studentName || "-"}
                              </Typography>
                            </TableCell>
                            <TableCell>{d.className || "-"}</TableCell>
                            <TableCell>{d.section || "-"}</TableCell>
                            <TableCell>{d.rollNumber || "-"}</TableCell>
                            <TableCell>{d.admissionNo || "-"}</TableCell>
                            <TableCell>{d.fatherName || "-"}</TableCell>
                            <TableCell>{d.contact || "-"}</TableCell>
                            <TableCell>{d.billNo || "-"}</TableCell>
                            <TableCell>{formatDisplayDate(d.date || row.createdAt)}</TableCell>
                            <TableCell>{d.totalAmount ?? 0}</TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.75}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => handleOpenEdit(row)}
                                  sx={{
                                    minWidth: 0,
                                    px: 1,
                                    py: 0.25,
                                    fontSize: 11,
                                    textTransform: "none",
                                    color: "#2563eb",
                                    borderColor: "#bfdbfe",
                                    bgcolor: "#eff6ff",
                                    "&:hover": { bgcolor: "#dbeafe", borderColor: "#93c5fd", backgroundColor: "#eff6ff" },
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() =>
                                    navigate(`/school/inventory/sell/receipt/${row._id}?tab=payment`, {
                                      state: { record: row },
                                    })
                                  }
                                  sx={{
                                    minWidth: 0,
                                    px: 1,
                                    py: 0.25,
                                    fontSize: 11,
                                    textTransform: "none",
                                    color: "#7c3aed",
                                    borderColor: "#ddd6fe",
                                    bgcolor: "#f5f3ff",
                                    "&:hover": { bgcolor: "#ede9fe", borderColor: "#c4b5fd" },
                                  }}
                                >
                                  Payment
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() =>
                                    navigate(`/school/inventory/sell/receipt/${row._id}`, {
                                      state: { record: row },
                                    })
                                  }
                                  sx={{
                                    minWidth: 0,
                                    px: 1,
                                    py: 0.25,
                                    fontSize: 11,
                                    textTransform: "none",
                                    whiteSpace: "nowrap",
                                    color: "#059669",
                                    borderColor: "#a7f3d0",
                                    bgcolor: "#ecfdf5",
                                    "&:hover": { bgcolor: "#d1fae5", borderColor: "#6ee7b7" },
                                  }}
                                >
                                  Go to Print Receipt
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell colSpan={14} sx={{ p: 0, borderBottom: isExpanded ? undefined : "none" }}>
                              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                <Box sx={{ pl: 6, pr: 2, py: 1.5, bgcolor: "#fafafa" }}>
                                  <Table size="small" sx={{ bgcolor: "#fff", border: "1px solid #ececec" }}>
                                    <TableHead>
                                      <TableRow sx={{ bgcolor: "#f5f5f5" }}>
                                        <TableCell sx={{ fontWeight: 600, fontSize: 11.5 }}>Item Name</TableCell>
                                        <TableCell sx={{ fontWeight: 600, fontSize: 11.5 }}>Quantity</TableCell>
                                        <TableCell sx={{ fontWeight: 600, fontSize: 11.5 }}>Unit Price</TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      {(d.items || []).map((it, i) => (
                                        <TableRow
                                          key={`${row._id}-item-${i}`}
                                          sx={{
                                            bgcolor: i % 2 === 1 ? "#eef2f6" : "#fff",
                                            "& td": { fontSize: 11.5, py: 0.9 },
                                          }}
                                        >
                                          <TableCell>{it.itemName || "-"}</TableCell>
                                          <TableCell>{it.quantity ?? 0}</TableCell>
                                          <TableCell>{it.unitPrice ?? 0}</TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        </React.Fragment>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ borderTop: "3px solid #0d9488", borderRadius: 0.5, boxShadow: "0 1px 3px rgba(15,23,42,.08)" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography sx={{ color: "#0d9488", fontWeight: 600, fontSize: 14 }}>
                {editingId ? "EDIT ITEM SELL" : "ADD ITEM SELL"}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={() => setMode("list")}
                sx={{
                  textTransform: "none",
                  borderColor: "#d9d9d9",
                  color: "#555",
                  fontSize: 12,
                }}
              >
                Back
              </Button>
            </Stack>

            <Box component="form" onSubmit={handleSubmitForm}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
                  gap: 2.5,
                  mb: 2.5,
                }}
              >
                <Box>
                  <Typography fontSize={12} fontWeight={500} mb={0.75}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.5 }}>
                      *
                    </Box>
                    Student (Search student with any details) :
                  </Typography>
                  <Autocomplete
                    size="small"
                    openOnFocus
                    options={sellStudents}
                    loading={searchingSellStudents}
                    value={selectedStudentObj}
                    inputValue={studentInput}
                    isOptionEqualToValue={(option, value) => option._id === value?._id}
                    filterOptions={(opts) => opts}
                    getOptionLabel={(option) =>
                      typeof option === "string"
                        ? option
                        : [
                            option.username || "-",
                            option.name || "-",
                            [option.className, option.section].filter(Boolean).join("-") || "-",
                            option.rollNumber || "0",
                          ].join(" | ")
                    }
                    onInputChange={(_, newInputValue, reason) => {
                      setStudentInput(newInputValue);
                      if (reason === "clear") {
                        setSelectedStudentObj(null);
                        setForm((p) => ({
                          ...p,
                          studentId: "",
                          username: "",
                          studentName: "",
                          className: "",
                          section: "",
                          rollNumber: "",
                          admissionNo: "",
                          fatherName: "",
                          contact: "",
                        }));
                      }
                    }}
                    onChange={(_, val) => {
                      if (!val || typeof val === "string") return;
                      setSelectedStudentObj(val);
                      setForm((p) => ({
                        ...p,
                        studentId: val._id,
                        username: val.username || "",
                        studentName: val.name || "",
                        className: val.className || "",
                        section: val.section || "",
                        rollNumber: val.rollNumber || "",
                        admissionNo: val.admissionNo || "",
                        fatherName: val.fatherName || "",
                        contact: val.contact || "",
                      }));
                    }}
                    noOptionsText="No matching students found"
                    renderOption={(props, option) => (
                      <li {...props} key={option._id}>
                        <Typography fontSize={12}>
                          {[
                            option.username || "-",
                            option.name || "-",
                            [option.className, option.section].filter(Boolean).join("-") || "-",
                            option.rollNumber || "0",
                          ].join(" | ")}
                        </Typography>
                      </li>
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Search by name, admission no, username, contact..."
                      />
                    )}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} mb={0.75}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.5 }}>
                      *
                    </Box>
                    Date :
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    inputProps={{
                      onClick: (e) => {
                        try { e.currentTarget.showPicker?.(); } catch {}
                      },
                      style: { cursor: "pointer" },
                    }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} mb={0.75}>
                    Discount Type :
                  </Typography>
                  <FormControl fullWidth size="small">
                    <Select
                      value={form.discountType}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, discountType: e.target.value }));
                        setCalculated(false);
                      }}
                    >
                      <MenuItem value="Amount">Amount</MenuItem>
                      <MenuItem value="Percentage">Percentage</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} mb={0.75}>
                    Discount :
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    inputProps={{ min: 0 }}
                    value={form.discount}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, discount: e.target.value }));
                      setCalculated(false);
                    }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} mb={0.75}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.5 }}>
                      *
                    </Box>
                    Sum Total :
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={form.sumTotal}
                    InputProps={{ readOnly: true }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} mb={0.75}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.5 }}>
                      *
                    </Box>
                    Total Amount :
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={form.totalAmount}
                    InputProps={{ readOnly: true }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} mb={0.75}>
                    Bundle :
                  </Typography>
                  <FormControl fullWidth size="small">
                    <Select
                      displayEmpty
                      value={form.bundleId}
                      onChange={(e) => handleBundleChange(e.target.value)}
                      sx={{ color: form.bundleId ? "inherit" : "#9e9e9e" }}
                    >
                      <MenuItem value="">Please select Item Bundle!</MenuItem>
                      {bundlesList.map((bundle) => (
                        <MenuItem key={bundle._id} value={bundle._id}>
                          {bundle.bundleName}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5, mb: 1.5 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#fafafa" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, width: "42%" }}>
                        Item Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, width: "26%" }}>
                        Unit Price
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, width: "24%" }}>
                        Quantity
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, width: "8%" }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {form.items.map((row, idx) => (
                      <TableRow key={`sell-row-${idx}`}>
                        <TableCell>
                          <FormControl fullWidth size="small">
                            <Select
                              displayEmpty
                              value={row.itemId || ""}
                              onChange={(e) => handleItemRowSelect(idx, e.target.value)}
                            >
                              <MenuItem value="">---</MenuItem>
                              {itemsList.map((item) => {
                                const outOfStock = Number(item.quantity || 0) <= 0;
                                return (
                                  <MenuItem
                                    key={item._id}
                                    value={item._id}
                                    disabled={outOfStock}
                                    sx={{
                                      color: outOfStock ? "#d32f2f" : "inherit",
                                      fontWeight: outOfStock ? 600 : 400,
                                      "&.Mui-disabled": {
                                        opacity: 1,
                                        color: "#d32f2f",
                                      },
                                    }}
                                  >
                                    {`${item.itemName} | SP: ${item.sellingPrice ?? 0} | Q: ${
                                      item.quantity ?? 0
                                    }`}
                                  </MenuItem>
                                );
                              })}
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>
                          <TextField
                            fullWidth
                            size="small"
                            disabled
                            value={row.unitPrice}
                            sx={{ bgcolor: "#f5f5f5" }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            inputProps={{ min: 1 }}
                            value={row.quantity}
                            onChange={(e) => handleQuantityChange(idx, e.target.value)}
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.5}>
                            <IconButton
                              size="small"
                              onClick={handleAddItemRow}
                              sx={{
                                bgcolor: PRIMARY_ORANGE,
                                color: "#fff",
                                borderRadius: 0.5,
                                "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                              }}
                            >
                              <Add fontSize="small" />
                            </IconButton>
                            {form.items.length > 1 && (
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRemoveItemRow(idx)}
                              >
                                <DeleteOutline fontSize="small" />
                              </IconButton>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Button
                fullWidth
                variant="contained"
                onClick={handleAddItemRow}
                sx={{
                  bgcolor: PRIMARY_ORANGE,
                  "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                  mb: 2,
                  boxShadow: "none",
                }}
              >
                <Add />
              </Button>

              <Stack direction="row" spacing={1.5}>
                <Button
                  type="button"
                  variant="contained"
                  onClick={handleCalculate}
                  sx={{
                    bgcolor: PRIMARY_ORANGE,
                    "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                    textTransform: "none",
                    fontWeight: 600,
                    boxShadow: "none",
                  }}
                >
                  Calculate
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  sx={{
                    bgcolor: PRIMARY_ORANGE,
                    "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                    textTransform: "none",
                    fontWeight: 600,
                    boxShadow: "none",
                  }}
                >
                  {saving ? "Submitting..." : calculated || editingId ? "Submit" : "Submit"}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Payment Modal */}
      <Dialog PaperProps={{ sx: PAPER_SX }}
        open={paymentDialog.open}
        onClose={() => setPaymentDialog({ open: false, record: null, amount: "", paymentMethod: "Cash" })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography fontWeight={600} fontSize={14}>
            Record Payment (Bill #{paymentDialog.record?.billNo || "-"})
          </Typography>
          <IconButton
            size="small"
            onClick={() =>
              setPaymentDialog({ open: false, record: null, amount: "", paymentMethod: "Cash" })
            }
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {paymentDialog.record && (
            <Stack spacing={1.5}>
              <Typography fontSize={12}>
                <strong>Student:</strong> {paymentDialog.record.studentName} (
                {paymentDialog.record.username})
              </Typography>
              <Stack direction="row" justifyContent="space-between" fontSize={12}>
                <span>Total: ₹{paymentDialog.record.totalAmount ?? 0}</span>
                <span>Paid: ₹{paymentDialog.record.paidAmount ?? 0}</span>
                <span>
                  Due: ₹
                  {Math.max(
                    0,
                    Number(paymentDialog.record.totalAmount || 0) -
                      Number(paymentDialog.record.paidAmount || 0)
                  )}
                </span>
              </Stack>
              <TextField
                fullWidth
                size="small"
                label="Payment Amount"
                type="number"
                value={paymentDialog.amount}
                onChange={(e) => setPaymentDialog((p) => ({ ...p, amount: e.target.value }))}
              />
              <FormControl fullWidth size="small">
                <Select
                  value={paymentDialog.paymentMethod}
                  onChange={(e) =>
                    setPaymentDialog((p) => ({ ...p, paymentMethod: e.target.value }))
                  }
                >
                  <MenuItem value="Cash">Cash</MenuItem>
                  <MenuItem value="UPI">UPI</MenuItem>
                  <MenuItem value="Online">Online</MenuItem>
                  <MenuItem value="Card">Card</MenuItem>
                  <MenuItem value="Cheque">Cheque</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              setPaymentDialog({ open: false, record: null, amount: "", paymentMethod: "Cash" })
            }
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={saving}
            onClick={handleSubmitPayment}
            sx={{ bgcolor: PRIMARY_ORANGE, "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER } }}
          >
            {saving ? "Saving..." : "Submit Payment"}
          </Button>
        </DialogActions>
      </Dialog>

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