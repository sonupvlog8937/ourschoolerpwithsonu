import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Pagination,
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
import { Close, ContentCopy, InboxOutlined, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearInventoryNotice,
  createInventory,
  deleteInventory,
  fetchAddItemOptions,
  fetchInventory,
  updateAddItemStatus,
  updateInventory,
} from "../../../state/inventorySlice";

const PRIMARY_ORANGE = "#4f46e5";
const PRIMARY_ORANGE_HOVER = "#4338ca";
const PAGE_SIZE = 10;

const initialForm = {
  itemName: "",
  quantity: "",
  purchasePrice: "",
  sellingPrice: "",
  categoryId: "",
  description: "",
};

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
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #4f46e5 0%, #0ea5e9 100%) !important" },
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
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f5f7ff" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#f5f7ff", filter: "brightness(0.98)" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #4f46e5" };

export default function AddItem() {
  const dispatch = useDispatch();
  const { records, addItemOptions, loading, saving, error, success } = useSelector((state) => state.inventory);

  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewStatus, setViewStatus] = useState("Active"); // "Active" | "Inactive"
  const [searchText, setSearchText] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [codeTarget, setCodeTarget] = useState(null);
  const [copiedMsg, setCopiedMsg] = useState("");

  useEffect(() => {
    setPage(1);
    dispatch(fetchInventory({ resource: "add-item", status: viewStatus, search: searchText.trim() }));
  }, [dispatch, viewStatus, searchText]);

  useEffect(() => {
    dispatch(fetchAddItemOptions());
  }, [dispatch]);

  const totalPages = Math.max(1, Math.ceil((records?.length || 0) / PAGE_SIZE));
  const pagedRecords = useMemo(() => {
    const list = Array.isArray(records) ? records : [];
    const start = (page - 1) * PAGE_SIZE;
    return list.slice(start, start + PAGE_SIZE);
  }, [records, page]);

  const validate = () => {
    const next = {};
    if (!form.itemName.trim()) next.itemName = "Item Name is required";
    if (form.quantity === "" || Number(form.quantity) < 0) next.quantity = "Valid Quantity is required";
    if (form.purchasePrice !== "" && Number(form.purchasePrice) < 0) next.purchasePrice = "Valid Purchase Price is required";
    if (form.sellingPrice === "" || Number(form.sellingPrice) < 0) next.sellingPrice = "Valid Selling Price is required";
    if (!form.categoryId) next.categoryId = "Item Category is required";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedCat = (addItemOptions?.categories || []).find((c) => c._id === form.categoryId);
    const payload = {
      itemName: form.itemName.trim(),
      name: form.itemName.trim(),
      quantity: Number(form.quantity),
      purchasePrice: form.purchasePrice === "" ? 0 : Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      categoryId: form.categoryId,
      categoryName: selectedCat?.name || editingRecord?.data?.categoryName || "",
      description: form.description.trim(),
      itemCode: editingRecord?.data?.itemCode || "",
      status: editingRecord ? editingRecord.status || "Active" : "Active",
    };

    const res = editingRecord
      ? await dispatch(updateInventory({ resource: "add-item", id: editingRecord._id, data: payload }))
      : await dispatch(createInventory({ resource: "add-item", data: payload }));

    if (createInventory.fulfilled.match(res) || updateInventory.fulfilled.match(res)) {
      setEditingRecord(null);
      setForm(initialForm);
      if (viewStatus !== "Active") setViewStatus("Active");
      dispatch(fetchInventory({ resource: "add-item", status: "Active", search: searchText.trim() }));
    }
  };

  const handleEdit = (rec) => {
    const d = rec.data || {};
    setEditingRecord(rec);
    setForm({
      itemName: d.itemName || d.name || "",
      quantity: d.quantity ?? "",
      purchasePrice: d.purchasePrice ?? d.costPrice ?? d.unitPrice ?? "",
      sellingPrice: d.sellingPrice ?? "",
      categoryId: d.categoryId || "",
      description: d.description || "",
    });
    setFormErrors({});
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setFormErrors({});
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updateAddItemStatus({ id: rec._id, status: nextStatus }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteInventory({ resource: "add-item", id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedMsg("Item code copied");
  };

  const categories = addItemOptions?.categories || [];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #eef2ff 0%, #f5f3ff 55%, #ecfeff 100%)", minHeight: "calc(100vh - 64px)", ...PAGE_SX }}>

      {/* Two-Column Layout */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "300px 1fr" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Left Card: ADD ITEM */}
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid #4f46e5", borderRadius: 0.5, backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.06)" }}>
          <CardContent sx={{ p: 2.5 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 13, color: "#4f46e5", mb: 2.5, letterSpacing: 0.2 }}>
              {editingRecord ? "EDIT ITEM" : "ADD ITEM"}
            </Typography>

            <form onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Item Name
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Item Name"
                    value={form.itemName}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, itemName: e.target.value }));
                      if (formErrors.itemName) setFormErrors((prev) => ({ ...prev, itemName: undefined }));
                    }}
                    error={Boolean(formErrors.itemName)}
                    helperText={formErrors.itemName}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Quantity
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    placeholder="Quantity"
                    inputProps={{ min: 0 }}
                    value={form.quantity}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, quantity: e.target.value }));
                      if (formErrors.quantity) setFormErrors((prev) => ({ ...prev, quantity: undefined }));
                    }}
                    error={Boolean(formErrors.quantity)}
                    helperText={formErrors.quantity}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Purchase Price
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    placeholder="Purchase Price"
                    inputProps={{ min: 0, step: "any" }}
                    value={form.purchasePrice}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, purchasePrice: e.target.value }));
                      if (formErrors.purchasePrice) setFormErrors((prev) => ({ ...prev, purchasePrice: undefined }));
                    }}
                    error={Boolean(formErrors.purchasePrice)}
                    helperText={formErrors.purchasePrice}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Selling Price
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    placeholder="Selling Price"
                    inputProps={{ min: 0, step: "any" }}
                    value={form.sellingPrice}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, sellingPrice: e.target.value }));
                      if (formErrors.sellingPrice) setFormErrors((prev) => ({ ...prev, sellingPrice: undefined }));
                    }}
                    error={Boolean(formErrors.sellingPrice)}
                    helperText={formErrors.sellingPrice}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Item Category
                  </Typography>
                  <FormControl fullWidth size="small" error={Boolean(formErrors.categoryId)}>
                    <Select
                      displayEmpty
                      value={form.categoryId}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, categoryId: e.target.value }));
                        if (formErrors.categoryId) setFormErrors((prev) => ({ ...prev, categoryId: undefined }));
                      }}
                      renderValue={(selected) => {
                        if (!selected) {
                          return (
                            <Typography color="#9ca3af" fontSize={12.5}>
                              Please select Item Category
                            </Typography>
                          );
                        }
                        return categories.find((c) => c._id === selected)?.name || selected;
                      }}
                    >
                      {categories.length === 0 ? (
                        <MenuItem disabled value="">
                          <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                            <InboxOutlined sx={{ fontSize: 28, color: "#d1d5db" }} />
                            <Typography fontSize={12}>No Data</Typography>
                          </Stack>
                        </MenuItem>
                      ) : (
                        categories.map((c) => (
                          <MenuItem key={c._id} value={c._id}>
                            {c.name}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                    {formErrors.categoryId ? <FormHelperText>{formErrors.categoryId}</FormHelperText> : null}
                  </FormControl>
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Description
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </Box>
              </Stack>

              <Divider sx={{ my: 2.5 }} />

              <Stack direction="row" justifyContent="flex-end" spacing={1}>
                {editingRecord ? (
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    sx={{ textTransform: "none", color: "#374151", borderColor: "#d1d5db" }}
                  >
                    Cancel
                  </Button>
                ) : null}
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={saving}
                  sx={{
                    px: 2.5,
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
                  {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
                </Button>
              </Stack>
            </form>
          </CardContent>
        </Card>

        {/* Right Card: ITEM LIST */}
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid #0d9488", borderRadius: 0.5, backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.06)" }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 13, color: "#0d9488", letterSpacing: 0.2 }}>
                ITEM LIST
              </Typography>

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
                {viewStatus === "Active" ? "Inactive" : "Active"}
              </Button>
            </Stack>

            <TableContainer sx={{ border: "1px solid #f0f0f0", borderRadius: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#fafafa" }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, borderRight: "1px solid #f0f0f0" }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <span>Item Name</span>
                        <IconButton
                          size="small"
                          onClick={(e) => setSearchAnchor(e.currentTarget)}
                          sx={{ p: 0.25, color: searchText ? PRIMARY_ORANGE : "#9ca3af" }}
                        >
                          <Search sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                    {["Category", "Selling Price", "Quantity", "Status", "Action"].map((col, idx, arr) => (
                      <TableCell
                        key={col}
                        sx={{
                          fontWeight: 600,
                          fontSize: 12,
                          color: "#374151",
                          py: 1.4,
                          borderRight: idx < arr.length - 1 ? "1px solid #f0f0f0" : "none",
                        }}
                      >
                        {col}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                      </TableCell>
                    </TableRow>
                  ) : pagedRecords.length === 0 ? (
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
                    pagedRecords.map((rec) => {
                      const d = rec.data || {};
                      const isActive = (rec.status || "Active") === "Active";
                      const itemCode = d.itemCode || `ITM-${String(rec._id).slice(-6).toUpperCase()}`;
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                            {d.itemName || d.name || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.categoryName || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#111827" }}>{Number(d.sellingPrice ?? 0)}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#111827" }}>{Number(d.quantity ?? 0)}</TableCell>
                          <TableCell>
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
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => handleEdit(rec)}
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
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setCodeTarget({ name: d.itemName || d.name, code: itemCode })}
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
                                Item Code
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

            {records.length > 0 ? (
              <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, val) => setPage(val)}
                  size="small"
                  shape="rounded"
                  sx={{
                    "& .MuiPaginationItem-root.Mui-selected": {
                      backgroundColor: PRIMARY_ORANGE,
                      color: "#fff",
                    },
                  }}
                />
              </Stack>
            ) : null}
          </CardContent>
        </Card>
      </Box>

      {/* Item Name Search Popover */}
      <Popover PaperProps={{ sx: { ...PAPER_SX, borderTop: "3px solid #0d9488" } }}
        open={Boolean(searchAnchor)}
        anchorEl={searchAnchor}
        onClose={() => setSearchAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Box sx={{ p: 1.5, width: 220 }}>
          <TextField
            size="small"
            fullWidth
            autoFocus
            placeholder="Search item name"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {searchText ? (
            <Button
              size="small"
              onClick={() => {
                setSearchText("");
                setSearchAnchor(null);
              }}
              sx={{ mt: 1, textTransform: "none", fontSize: 11.5 }}
            >
              Reset
            </Button>
          ) : null}
        </Box>
      </Popover>

      {/* Item Code Modal */}
      <Dialog PaperProps={{ sx: PAPER_SX }} open={Boolean(codeTarget)} onClose={() => setCodeTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle fontSize={14} fontWeight={600}>
          Item Code — {codeTarget?.name}
        </DialogTitle>
        <DialogContent>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ p: 2, border: "1px dashed #d1d5db", borderRadius: 0.5, backgroundColor: "#f9fafb" }}
          >
            <Typography fontSize={18} fontWeight={700} letterSpacing={1} color="#111827">
              {codeTarget?.code}
            </Typography>
            <IconButton size="small" onClick={() => handleCopyCode(codeTarget?.code || "")}>
              <ContentCopy fontSize="small" />
            </IconButton>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button onClick={() => setCodeTarget(null)} sx={{ textTransform: "none" }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog PaperProps={{ sx: PAPER_SX }} open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle fontSize={14} fontWeight={600}>
          Remove Item?
        </DialogTitle>
        <DialogContent>
          <Typography fontSize={12.5} color="text.secondary">
            Are you sure you want to remove{" "}
            <strong>{deleteTarget?.data?.itemName || deleteTarget?.data?.name || "this item"}</strong>?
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
        open={Boolean(error || success || copiedMsg)}
        autoHideDuration={4000}
        onClose={() => {
          dispatch(clearInventoryNotice());
          setCopiedMsg("");
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => {
            dispatch(clearInventoryNotice());
            setCopiedMsg("");
          }}
          variant="filled"
        >
          {error || success || copiedMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
}