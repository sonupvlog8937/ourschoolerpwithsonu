import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Popover,
  Select,
  Snackbar,
  Stack,
  Switch,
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
  AddCircleOutline,
  ArrowBack,
  ArrowDownward,
  ArrowUpward,
  Close,
  DeleteOutline,
  InboxOutlined,
  Search,
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  clearInventoryNotice,
  createInventory,
  deleteInventory,
  fetchInventory,
  fetchPurchaseOptions,
  updateInventory,
  updatePurchaseStatus,
} from "../../../state/inventorySlice";

const PRIMARY_ORANGE = "#2563eb";
const PRIMARY_ORANGE_HOVER = "#1d4ed8";

const todayIso = () => new Date().toISOString().slice(0, 10);

const formatDateDisplay = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleDateString("en-GB");
};

const emptyLineItem = () => ({ itemId: "", itemName: "", unitPrice: "", quantity: "" });

const initialForm = () => ({
  supplierId: "",
  supplierName: "",
  date: todayIso(),
  invoiceNumber: "",
  discountType: "Amount",
  discount: 0,
  sumTotal: 0,
  totalAmount: 0,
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
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #2563eb 0%, #7c3aed 100%) !important" },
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
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#eff6ff" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#eff6ff", filter: "brightness(0.98)" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #2563eb" };

export default function Purchase() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { records, purchaseOptions, loading, saving, error, success } = useSelector((state) => state.inventory);

  const [viewMode, setViewMode] = useState("list"); // "list" | "form"
  const [viewStatus, setViewStatus] = useState("Active"); // "Active" | "Inactive"
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startFocused, setStartFocused] = useState(false);
  const [endFocused, setEndFocused] = useState(false);

  const [supplierSearch, setSupplierSearch] = useState("");
  const [invoiceSearch, setInvoiceSearch] = useState("");
  const [supplierAnchor, setSupplierAnchor] = useState(null);
  const [invoiceAnchor, setInvoiceAnchor] = useState(null);
  const [sortField, setSortField] = useState(null); // "supplierName" | "totalAmount" | null
  const [sortDir, setSortDir] = useState("asc");

  const [editingRecord, setEditingRecord] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (hasSearched) {
      dispatch(fetchInventory({ resource: "purchase", status: viewStatus, startDate, endDate }));
    }
  }, [dispatch, viewStatus, hasSearched]);

  useEffect(() => {
    dispatch(fetchPurchaseOptions());
  }, [dispatch]);

  useEffect(() => {
    if (location.state?.openCreate) {
      setEditingRecord(null);
      setForm(initialForm());
      setFormError("");
      setViewMode("form");
    }
  }, [location.state]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    dispatch(fetchInventory({ resource: "purchase", status: viewStatus, startDate, endDate }));
  };

  const toggleSort = (field) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortField(null);
    }
  };

  const processedRecords = useMemo(() => {
    if (!hasSearched) return [];
    let list = Array.isArray(records) ? [...records] : [];
    if (supplierSearch.trim()) {
      const q = supplierSearch.trim().toLowerCase();
      list = list.filter((r) => String(r.data?.supplierName || "").toLowerCase().includes(q));
    }
    if (invoiceSearch.trim()) {
      const q = invoiceSearch.trim().toLowerCase();
      list = list.filter((r) => String(r.data?.invoiceNumber || "").toLowerCase().includes(q));
    }
    if (sortField) {
      list.sort((a, b) => {
        if (sortField === "totalAmount") {
          const diff = Number(a.data?.totalAmount || 0) - Number(b.data?.totalAmount || 0);
          return sortDir === "asc" ? diff : -diff;
        }
        const valA = String(a.data?.[sortField] || "").toLowerCase();
        const valB = String(b.data?.[sortField] || "").toLowerCase();
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [records, supplierSearch, invoiceSearch, sortField, sortDir]);

  const recalculateTotals = (nextForm) => {
    const sumTotal = (nextForm.items || []).reduce(
      (sum, it) => sum + Number(it.unitPrice || 0) * Number(it.quantity || 0),
      0
    );
    const discVal = Number(nextForm.discount || 0);
    const discAmt = nextForm.discountType === "Percentage" ? (sumTotal * discVal) / 100 : discVal;
    const totalAmount = Math.max(0, sumTotal - discAmt);
    return { ...nextForm, sumTotal, totalAmount };
  };

  const openCreateForm = () => {
    setEditingRecord(null);
    setForm(initialForm());
    setFormError("");
    dispatch(fetchPurchaseOptions());
    setViewMode("form");
  };

  const openEditForm = (rec) => {
    const d = rec.data || {};
    setEditingRecord(rec);
    const loaded = {
      supplierId: d.supplierId || "",
      supplierName: d.supplierName || "",
      date: d.date ? String(d.date).slice(0, 10) : todayIso(),
      invoiceNumber: d.invoiceNumber || "",
      discountType: d.discountType || "Amount",
      discount: d.discount ?? 0,
      sumTotal: d.sumTotal ?? 0,
      totalAmount: d.totalAmount ?? 0,
      items: Array.isArray(d.items) && d.items.length ? d.items : [emptyLineItem()],
    };
    setForm(recalculateTotals(loaded));
    setFormError("");
    dispatch(fetchPurchaseOptions());
    setViewMode("form");
  };

  const handleBackToList = () => {
    if (saving) return;
    setViewMode("list");
    setEditingRecord(null);
    setFormError("");
  };

  const handleItemSelect = (idx, itemId) => {
    const selected = (purchaseOptions?.items || []).find((i) => i._id === itemId);
    setForm((prev) => {
      const nextItems = prev.items.map((row, i) =>
        i === idx
          ? {
              ...row,
              itemId,
              itemName: selected?.itemName || "",
              unitPrice: selected
                ? (selected.purchasePrice ?? selected.unitPrice ?? selected.sellingPrice ?? row.unitPrice)
                : row.unitPrice,
              quantity: row.quantity || 1,
            }
          : row
      );
      return recalculateTotals({ ...prev, items: nextItems });
    });
  };

  const handleItemFieldChange = (idx, field, val) => {
    setForm((prev) => {
      const nextItems = prev.items.map((row, i) => (i === idx ? { ...row, [field]: val } : row));
      return recalculateTotals({ ...prev, items: nextItems });
    });
  };

  const addItemRow = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, emptyLineItem()] }));
  };

  const removeItemRow = (idx) => {
    setForm((prev) => {
      const nextItems = prev.items.filter((_, i) => i !== idx);
      return recalculateTotals({ ...prev, items: nextItems.length ? nextItems : [emptyLineItem()] });
    });
  };

  const handleCalculate = () => {
    setForm((prev) => recalculateTotals(prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const calculated = recalculateTotals(form);
    setForm(calculated);

    if (!calculated.supplierName.trim()) {
      setFormError("Supplier Name is required");
      return;
    }
    if (!calculated.date) {
      setFormError("Date is required");
      return;
    }
    const validItems = calculated.items.filter((it) => it.itemName && Number(it.quantity) > 0);
    if (validItems.length === 0) {
      setFormError("Add at least one item with quantity greater than 0");
      return;
    }
    setFormError("");

    const payload = {
      supplierId: calculated.supplierId,
      supplierName: calculated.supplierName.trim(),
      date: calculated.date,
      invoiceNumber: calculated.invoiceNumber.trim(),
      discountType: calculated.discountType,
      discount: Number(calculated.discount || 0),
      sumTotal: calculated.sumTotal,
      totalAmount: calculated.totalAmount,
      items: validItems,
      status: editingRecord ? editingRecord.status || "Active" : "Active",
    };

    const res = editingRecord
      ? await dispatch(updateInventory({ resource: "purchase", id: editingRecord._id, data: payload }))
      : await dispatch(createInventory({ resource: "purchase", data: payload }));

    if (createInventory.fulfilled.match(res) || updateInventory.fulfilled.match(res)) {
      setViewMode("list");
      setEditingRecord(null);
      setForm(initialForm());
      dispatch(fetchInventory({ resource: "purchase", status: viewStatus, startDate, endDate }));
    }
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updatePurchaseStatus({ id: rec._id, status: nextStatus }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteInventory({ resource: "purchase", id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <UnfoldMore sx={{ fontSize: 13.5, color: "#9ca3af" }} />;
    return sortDir === "asc" ? (
      <ArrowUpward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
    ) : (
      <ArrowDownward sx={{ fontSize: 13, color: PRIMARY_ORANGE }} />
    );
  };

  const suppliers = purchaseOptions?.suppliers || [];
  const items = purchaseOptions?.items || [];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #eff6ff 0%, #eef2ff 55%, #f5f3ff 100%)", minHeight: "calc(100vh - 64px)", ...PAGE_SX }}>

      {viewMode === "form" ? (
        /* ADD ITEM RECEIVE FORM */
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid #4f46e5", borderRadius: 0.5, backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.06)" }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#4f46e5", letterSpacing: 0.2 }}>
                {editingRecord ? "EDIT ITEM RECEIVE" : "ADD ITEM RECEIVE"}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<ArrowBack sx={{ fontSize: 14 }} />}
                onClick={handleBackToList}
                sx={{ textTransform: "none", color: "#374151", borderColor: "#d1d5db" }}
              >
                Back to List
              </Button>
            </Stack>

            <form onSubmit={handleSubmit}>
              {/* Row 1: Supplier Name, Date, Invoice Number */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
                  gap: 2.5,
                  mb: 2.5,
                }}
              >
                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Supplier Name:
                  </Typography>
                  <Autocomplete
                    freeSolo
                    options={suppliers}
                    getOptionLabel={(opt) => (typeof opt === "string" ? opt : opt?.name || "")}
                    inputValue={form.supplierName}
                    onInputChange={(_, val) => setForm((prev) => ({ ...prev, supplierName: val }))}
                    onChange={(_, val) => {
                      if (val && typeof val === "object") {
                        setForm((prev) => ({ ...prev, supplierId: val._id, supplierName: val.name }));
                      }
                    }}
                    renderInput={(params) => <TextField {...params} size="small" />}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Date:
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                    inputProps={{
                      onClick: (e) => {
                        try { e.currentTarget.showPicker?.(); } catch {}
                      },
                      style: { cursor: "pointer" },
                    }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Invoice Number:
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={form.invoiceNumber}
                    onChange={(e) => setForm((prev) => ({ ...prev, invoiceNumber: e.target.value }))}
                  />
                </Box>
              </Box>

              {/* Row 2: Discount Type, Discount, Sum Total, Total Amount */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
                  gap: 2.5,
                  mb: 3,
                }}
              >
                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Discount Type:
                  </Typography>
                  <FormControl fullWidth size="small">
                    <Select
                      value={form.discountType}
                      onChange={(e) =>
                        setForm((prev) => recalculateTotals({ ...prev, discountType: e.target.value }))
                      }
                    >
                      <MenuItem value="Amount">Amount</MenuItem>
                      <MenuItem value="Percentage">Percentage</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Discount:
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    inputProps={{ min: 0, step: "any" }}
                    value={form.discount}
                    onChange={(e) =>
                      setForm((prev) => recalculateTotals({ ...prev, discount: e.target.value }))
                    }
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Sum Total:
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={form.sumTotal}
                    InputProps={{ readOnly: true }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Total Amount:
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={form.totalAmount}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
              </Box>

              {/* Line Items Table */}
              <TableContainer sx={{ border: "1px solid #e5e7eb", borderRadius: 0.5, mb: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#fafafa" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, width: "26%" }}>
                        Item Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, width: "33%" }}>
                        Unit Price
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, width: "33%" }}>
                        Quantity
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, width: "8%" }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {form.items.map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <FormControl fullWidth size="small">
                            <Select
                              displayEmpty
                              value={row.itemId}
                              onChange={(e) => handleItemSelect(idx, e.target.value)}
                              renderValue={(selected) => {
                                if (!selected) return "---";
                                const it = items.find((x) => x._id === selected);
                                return it
                                  ? `${it.itemName} | Cost: ${it.purchasePrice ?? it.unitPrice ?? it.sellingPrice ?? 0} | Q: ${it.quantity}`
                                  : row.itemName;
                              }}
                            >
                              <MenuItem value="">---</MenuItem>
                              {items.map((it) => (
                                <MenuItem key={it._id} value={it._id}>
                                  {it.itemName} | Cost: {it.purchasePrice ?? it.unitPrice ?? it.sellingPrice ?? 0} | Q: {it.quantity}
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
                            inputProps={{ min: 0, step: "any" }}
                            value={row.unitPrice}
                            onChange={(e) => handleItemFieldChange(idx, "unitPrice", e.target.value)}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            inputProps={{ min: 1 }}
                            value={row.quantity}
                            onChange={(e) => handleItemFieldChange(idx, "quantity", e.target.value)}
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.5}>
                            <IconButton
                              size="small"
                              onClick={addItemRow}
                              sx={{
                                backgroundColor: PRIMARY_ORANGE,
                                color: "#fff",
                                borderRadius: 0.5,
                                "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER },
                              }}
                            >
                              <Add fontSize="small" />
                            </IconButton>
                            {form.items.length > 1 ? (
                              <IconButton size="small" color="error" onClick={() => removeItemRow(idx)}>
                                <DeleteOutline fontSize="small" />
                              </IconButton>
                            ) : null}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Full-width Orange + Button */}
              <Button
                fullWidth
                variant="contained"
                onClick={addItemRow}
                sx={{
                  mb: 2.5,
                  height: 36,
                  backgroundColor: PRIMARY_ORANGE,
                  boxShadow: "none",
                  "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                }}
              >
                <AddCircleOutline fontSize="small" />
              </Button>

              {formError ? (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {formError}
                </Alert>
              ) : null}

              <Stack direction="row" spacing={1.5}>
                <Button
                  type="button"
                  variant="contained"
                  size="small"
                  onClick={handleCalculate}
                  sx={{
                    px: 2.5,
                    height: 36,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    borderRadius: 0.5,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  Calculate
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={saving}
                  sx={{
                    px: 3,
                    height: 36,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    borderRadius: 0.5,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
                </Button>
              </Stack>
            </form>
          </CardContent>
        </Card>
      ) : (
        /* PURCHASE LIST VIEW */
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid #0d9488", borderRadius: 0.5, backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.06)" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              gap={1.5}
              sx={{ mb: 2.5 }}
            >
              <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#0d9488", letterSpacing: 0.2 }}>
                PURCHASE
              </Typography>

              <Stack direction="row" spacing={2} alignItems="center">
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => setViewStatus((prev) => (prev === "Active" ? "Inactive" : "Active"))}
                  sx={{
                    px: 2.25,
                    height: 34,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    borderRadius: 0.5,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  {viewStatus === "Active" ? "INACTIVE" : "ACTIVE"}
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  onClick={openCreateForm}
                  sx={{
                    px: 2.25,
                    height: 34,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    borderRadius: 0.5,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  PURCHASE ITEM
                </Button>
              </Stack>
            </Stack>

            {/* Date Filter Bar */}
            <Box component="form" onSubmit={handleSearch} sx={{ mb: 2 }}>
              <Stack direction="row" flexWrap="wrap" gap={1.5} alignItems="center">
                <TextField
                  size="small"
                  type="date"
                  label="Start Date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    onClick: (e) => {
                      try { e.currentTarget.showPicker?.(); } catch {}
                    },
                    style: { cursor: "pointer" },
                  }}
                  sx={{ width: 165, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12, cursor: "pointer" } }}
                />
                <Typography color="#9ca3af" fontSize={12}>
                  ~
                </Typography>
                <TextField
                  size="small"
                  type="date"
                  label="End Date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    min: startDate || undefined,
                    onClick: (e) => {
                      try { e.currentTarget.showPicker?.(); } catch {}
                    },
                    style: { cursor: "pointer" },
                  }}
                  sx={{ width: 165, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12, cursor: "pointer" } }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={loading}
                  sx={{
                    px: 2.25,
                    height: 34,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    borderRadius: 0.5,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  Search
                </Button>
              </Stack>
            </Box>

            {/* Table */}
            <TableContainer sx={{ border: "1px solid #f0f0f0", borderRadius: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#fafafa" }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      S. No.
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: "pointer" }} onClick={() => toggleSort("supplierName")}>
                          <span>Supplier Name</span>
                          {renderSortIcon("supplierName")}
                        </Stack>
                        <IconButton size="small" onClick={(e) => setSupplierAnchor(e.currentTarget)} sx={{ p: 0.25, color: supplierSearch ? PRIMARY_ORANGE : "#9ca3af" }}>
                          <Search sx={{ fontSize: 13.5 }} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <span>Invoice</span>
                        <IconButton size="small" onClick={(e) => setInvoiceAnchor(e.currentTarget)} sx={{ p: 0.25, color: invoiceSearch ? PRIMARY_ORANGE : "#9ca3af" }}>
                          <Search sx={{ fontSize: 13.5 }} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      Date
                    </TableCell>
                    <TableCell
                      onClick={() => toggleSort("totalAmount")}
                      sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0", cursor: "pointer" }}
                    >
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <span>Total Amount</span>
                        {renderSortIcon("totalAmount")}
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5 }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                      </TableCell>
                    </TableRow>
                  ) : processedRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#d1d5db" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    processedRecords.map((rec, idx) => {
                      const d = rec.data || {};
                      const isActive = (rec.status || "Active") === "Active";
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{idx + 1}</TableCell>
                          <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                            {d.supplierName || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#374151" }}>{d.invoiceNumber || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563", whiteSpace: "nowrap" }}>
                            {formatDateDisplay(d.date || rec.createdAt)}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>
                            ₹ {Number(d.totalAmount || 0).toLocaleString("en-IN")}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(rec)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                    backgroundColor: PRIMARY_ORANGE,
                                    opacity: 1,
                                  },
                                }}
                              />
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => openEditForm(rec)}
                                sx={{
                                  minWidth: 0,
                                  px: 1.25,
                                  py: 0.25,
                                  fontSize: 11.5,
                                  textTransform: "none",
                                  color: "#2563eb",
                                  borderColor: "#93c5fd", backgroundColor: "#eff6ff",
                                  "&:hover": { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Close sx={{ fontSize: "13px !important" }} />}
                                onClick={() => setDeleteTarget(rec)}
                                sx={{
                                  minWidth: 0,
                                  px: 1.25,
                                  py: 0.25,
                                  fontSize: 11.5,
                                  textTransform: "none",
                                  color: "#ef4444",
                                  borderColor: "#fca5a5", backgroundColor: "#fef2f2",
                                  "&:hover": { borderColor: "#ef4444", backgroundColor: "#fef2f2" },
                                }}
                              >
                                Remove
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Search Popovers */}
      {[
        { anchor: supplierAnchor, setAnchor: setSupplierAnchor, value: supplierSearch, setValue: setSupplierSearch, placeholder: "Search supplier" },
        { anchor: invoiceAnchor, setAnchor: setInvoiceAnchor, value: invoiceSearch, setValue: setInvoiceSearch, placeholder: "Search invoice" },
      ].map((pop, i) => (
        <Popover PaperProps={{ sx: { ...PAPER_SX, borderTop: "3px solid #0d9488" } }}
          key={i}
          open={Boolean(pop.anchor)}
          anchorEl={pop.anchor}
          onClose={() => pop.setAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Box sx={{ p: 1.5, width: 220 }}>
            <TextField
              size="small"
              fullWidth
              autoFocus
              placeholder={pop.placeholder}
              value={pop.value}
              onChange={(e) => pop.setValue(e.target.value)}
            />
            {pop.value ? (
              <Button
                size="small"
                onClick={() => {
                  pop.setValue("");
                  pop.setAnchor(null);
                }}
                sx={{ mt: 1, textTransform: "none", fontSize: 11.5 }}
              >
                Reset
              </Button>
            ) : null}
          </Box>
        </Popover>
      ))}

      {/* Delete Confirmation Dialog */}
      <Dialog PaperProps={{ sx: PAPER_SX }} open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle fontSize={14} fontWeight={600}>
          Remove Purchase?
        </DialogTitle>
        <DialogContent>
          <Typography fontSize={12.5} color="text.secondary">
            Are you sure you want to remove purchase from{" "}
            <strong>{deleteTarget?.data?.supplierName || "this supplier"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button variant="contained" color="error" onClick={handleDeleteConfirm} sx={{ textTransform: "none" }}>
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearInventoryNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearInventoryNotice())}
          variant="filled"
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}