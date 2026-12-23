import React, { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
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
  Link as MuiLink,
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
import { Close, InboxOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearInventoryNotice,
  createInventory,
  deleteInventory,
  fetchInventory,
  fetchItemBundleOptions,
  updateInventory,
} from "../../../state/inventorySlice";

const PRIMARY_ORANGE = "#7c3aed";
const PRIMARY_ORANGE_HOVER = "#6d28d9";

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
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #6d28d9 0%, #be185d 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #7c3aed 0%, #ec4899 100%) !important" },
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
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#faf5ff" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#faf5ff", filter: "brightness(0.98)" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #7c3aed" };

export default function ItemBundle() {
  const dispatch = useDispatch();
  const { records, itemBundleOptions, loading, saving, error, success } = useSelector(
    (state) => state.inventory
  );

  const [bundleName, setBundleName] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchInventory({ resource: "item-bundle" }));
    dispatch(fetchItemBundleOptions());
  }, [dispatch]);

  const validate = () => {
    const next = {};
    if (!bundleName.trim()) next.bundleName = "Bundle Name is required";
    if (selectedItems.length === 0) next.items = "Please select at least one Item";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      bundleName: bundleName.trim(),
      name: bundleName.trim(),
      items: selectedItems.map((i) => ({ _id: i._id, name: i.name })),
      itemNames: selectedItems.map((i) => i.name).join(", "),
      status: editingRecord ? editingRecord.status || "Active" : "Active",
    };

    const res = editingRecord
      ? await dispatch(updateInventory({ resource: "item-bundle", id: editingRecord._id, data: payload }))
      : await dispatch(createInventory({ resource: "item-bundle", data: payload }));

    if (createInventory.fulfilled.match(res) || updateInventory.fulfilled.match(res)) {
      setEditingRecord(null);
      setBundleName("");
      setSelectedItems([]);
      setFormErrors({});
    }
  };

  const handleEdit = (rec) => {
    const d = rec.data || {};
    const options = itemBundleOptions?.items || [];
    const matched = Array.isArray(d.items)
      ? d.items.map(
          (it) =>
            options.find((o) => o._id === (it._id || it) || o.name === (it.name || it)) || {
              _id: it._id || it,
              name: it.name || it,
            }
        )
      : [];

    setEditingRecord(rec);
    setBundleName(d.bundleName || d.name || "");
    setSelectedItems(matched);
    setFormErrors({});
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
    setBundleName("");
    setSelectedItems([]);
    setFormErrors({});
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteInventory({ resource: "item-bundle", id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const itemOptions = itemBundleOptions?.items || [];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #f5f3ff 0%, #fdf2f8 55%, #eef2ff 100%)", minHeight: "calc(100vh - 64px)", ...PAGE_SX }}>

      {/* Two-Column Layout */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "310px 1fr" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Left Card: ITEM BUNDLE */}
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid #4f46e5", borderRadius: 0.5, backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.06)" }}>
          <CardContent sx={{ p: 2.5 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 13, color: "#4f46e5", mb: 2.5, letterSpacing: 0.2 }}>
              {editingRecord ? "EDIT ITEM BUNDLE" : "ITEM BUNDLE"}
            </Typography>

            <form onSubmit={handleSubmit}>
              <Stack spacing={2.25}>
                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Bundle Name
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Bundle Name"
                    value={bundleName}
                    onChange={(e) => {
                      setBundleName(e.target.value);
                      if (formErrors.bundleName) setFormErrors((prev) => ({ ...prev, bundleName: undefined }));
                    }}
                    error={Boolean(formErrors.bundleName)}
                    helperText={formErrors.bundleName}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Item
                  </Typography>
                  <Autocomplete
                    multiple
                    options={itemOptions}
                    value={selectedItems}
                    onChange={(_, val) => {
                      setSelectedItems(val);
                      if (formErrors.items) setFormErrors((prev) => ({ ...prev, items: undefined }));
                    }}
                    isOptionEqualToValue={(opt, val) => opt._id === val._id}
                    getOptionLabel={(opt) => opt?.name || ""}
                    noOptionsText="No Data"
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          size="small"
                          label={option.name}
                          {...getTagProps({ index })}
                          key={option._id}
                          sx={{ fontSize: 11.5 }}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        placeholder={selectedItems.length ? "" : "Please select Item"}
                        error={Boolean(formErrors.items)}
                        helperText={formErrors.items}
                      />
                    )}
                  />
                </Box>
              </Stack>

              <Divider sx={{ my: 2.5 }} />

              <Stack direction="row" spacing={1}>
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
              </Stack>
            </form>
          </CardContent>
        </Card>

        {/* Right Card: ITEM BUNDLE LIST */}
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid #0d9488", borderRadius: 0.5, backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.06)" }}>
          <CardContent sx={{ p: 2.5 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 13, color: "#0d9488", mb: 2.5, letterSpacing: 0.2 }}>
              ITEM BUNDLE LIST
            </Typography>

            <TableContainer sx={{ border: "1px solid #f0f0f0", borderRadius: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#fafafa" }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, borderRight: "1px solid #f0f0f0" }}>
                      Bundle Name
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, borderRight: "1px solid #f0f0f0" }}>
                      Item Name
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.4, width: 200 }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 7 }}>
                        <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                      </TableCell>
                    </TableRow>
                  ) : records.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 7 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#d1d5db" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    records.map((rec) => {
                      const d = rec.data || {};
                      const itemNames =
                        d.itemNames ||
                        (Array.isArray(d.items) ? d.items.map((i) => i.name || i).join(", ") : "-");
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                            {d.bundleName || d.name || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{itemNames || "-"}</TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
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
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog PaperProps={{ sx: PAPER_SX }} open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle fontSize={14} fontWeight={600}>
          Remove Item Bundle?
        </DialogTitle>
        <DialogContent>
          <Typography fontSize={12.5} color="text.secondary">
            Are you sure you want to remove{" "}
            <strong>{deleteTarget?.data?.bundleName || deleteTarget?.data?.name || "this bundle"}</strong>?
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