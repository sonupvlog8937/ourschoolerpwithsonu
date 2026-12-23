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
  IconButton,
  Link as MuiLink,
  Popover,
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
  ArrowBack,
  ArrowDownward,
  ArrowUpward,
  Close,
  InboxOutlined,
  Search,
  UnfoldMore,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearInventoryNotice,
  createInventory,
  deleteInventory,
  fetchInventory,
  updateInventory,
  updateSupplierStatus,
} from "../../../state/inventorySlice";

const PRIMARY_ORANGE = "#0d9488";
const PRIMARY_ORANGE_HOVER = "#0f766e";

const initialForm = {
  name: "",
  companyName: "",
  companyAddress: "",
  email: "",
  phoneNo: "",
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
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #0f766e 0%, #0369a1 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #0d9488 0%, #0284c7 100%) !important" },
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
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f0fdfa" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#f0fdfa", filter: "brightness(0.98)" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #0d9488" };

export default function SupplierList() {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.inventory);

  const [viewMode, setViewMode] = useState("list"); // "list" | "form"
  const [viewStatus, setViewStatus] = useState("Active"); // "Active" | "Inactive"
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [nameError, setNameError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [nameSearch, setNameSearch] = useState("");
  const [companySearch, setCompanySearch] = useState("");
  const [nameAnchor, setNameAnchor] = useState(null);
  const [companyAnchor, setCompanyAnchor] = useState(null);
  const [sortField, setSortField] = useState(null); // "name" | "phoneNo" | null
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchInventory({ resource: "supplier-list", status: viewStatus }));
  }, [dispatch, viewStatus]);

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
    let list = Array.isArray(records) ? [...records] : [];
    if (nameSearch.trim()) {
      const q = nameSearch.trim().toLowerCase();
      list = list.filter((r) => String(r.data?.name || "").toLowerCase().includes(q));
    }
    if (companySearch.trim()) {
      const q = companySearch.trim().toLowerCase();
      list = list.filter((r) => String(r.data?.companyName || "").toLowerCase().includes(q));
    }
    if (sortField) {
      list.sort((a, b) => {
        const valA = String(a.data?.[sortField] || "").toLowerCase();
        const valB = String(b.data?.[sortField] || "").toLowerCase();
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [records, nameSearch, companySearch, sortField, sortDir]);

  const openCreateForm = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setNameError("");
    setViewMode("form");
  };

  const openEditForm = (rec) => {
    const d = rec.data || {};
    setEditingRecord(rec);
    setForm({
      name: d.name || "",
      companyName: d.companyName || "",
      companyAddress: d.companyAddress || "",
      email: d.email || "",
      phoneNo: d.phoneNo || "",
      description: d.description || "",
    });
    setNameError("");
    setViewMode("form");
  };

  const handleBackToList = () => {
    if (saving) return;
    setViewMode("list");
    setEditingRecord(null);
    setNameError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setNameError("Supplier Name is required");
      return;
    }
    setNameError("");

    const payload = {
      name: form.name.trim(),
      companyName: form.companyName.trim(),
      companyAddress: form.companyAddress.trim(),
      email: form.email.trim(),
      phoneNo: form.phoneNo.trim(),
      description: form.description.trim(),
      status: editingRecord ? editingRecord.status || "Active" : "Active",
    };

    const res = editingRecord
      ? await dispatch(updateInventory({ resource: "supplier-list", id: editingRecord._id, data: payload }))
      : await dispatch(createInventory({ resource: "supplier-list", data: payload }));

    if (createInventory.fulfilled.match(res) || updateInventory.fulfilled.match(res)) {
      setViewMode("list");
      setEditingRecord(null);
      setForm(initialForm);
      if (viewStatus !== "Active") setViewStatus("Active");
      dispatch(fetchInventory({ resource: "supplier-list", status: "Active" }));
    }
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updateSupplierStatus({ id: rec._id, status: nextStatus }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteInventory({ resource: "supplier-list", id: deleteTarget._id }));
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

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #f0fdfa 0%, #ecfeff 55%, #eff6ff 100%)", minHeight: "calc(100vh - 64px)", ...PAGE_SX }}>

      {viewMode === "form" ? (
        /* ADD / EDIT SUPPLIER FORM */
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderTop: "3px solid #4f46e5", borderRadius: 0.5, backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.06)" }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#4f46e5", letterSpacing: 0.2 }}>
                {editingRecord ? "EDIT SUPPLIER" : "ADD SUPPLIER"}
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

            <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#111827", mb: 2.5 }}>
              Main Parameters
            </Typography>

            <form onSubmit={handleSubmit}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 2.5,
                  mb: 3.5,
                }}
              >
                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Name
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Name"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (nameError) setNameError("");
                    }}
                    error={Boolean(nameError)}
                    helperText={nameError}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Company Name
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Company Name"
                    value={form.companyName}
                    onChange={(e) => setForm((prev) => ({ ...prev, companyName: e.target.value }))}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Company Address
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Company Address"
                    value={form.companyAddress}
                    onChange={(e) => setForm((prev) => ({ ...prev, companyAddress: e.target.value }))}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Email
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  />
                </Box>

                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#374151" mb={0.75}>
                    Phone No.
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Phone No."
                    value={form.phoneNo}
                    onChange={(e) => setForm((prev) => ({ ...prev, phoneNo: e.target.value }))}
                  />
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
              </Box>

              <Divider sx={{ mb: 2.5 }} />

              <Stack direction="row" justifyContent="flex-end">
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  sx={{
                    px: 3,
                    height: 36,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12.5,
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
        /* SUPPLIER LIST VIEW */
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
                SUPPLIER LIST AP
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
                  ADD SUPPLIER
                </Button>
              </Stack>
            </Stack>

            <TableContainer sx={{ border: "1px solid #f0f0f0", borderRadius: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#fafafa" }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: "pointer" }} onClick={() => toggleSort("name")}>
                          <span>Name</span>
                          {renderSortIcon("name")}
                        </Stack>
                        <IconButton size="small" onClick={(e) => setNameAnchor(e.currentTarget)} sx={{ p: 0.25, color: nameSearch ? PRIMARY_ORANGE : "#9ca3af" }}>
                          <Search sx={{ fontSize: 13.5 }} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <span>Company Name</span>
                        <IconButton size="small" onClick={(e) => setCompanyAnchor(e.currentTarget)} sx={{ p: 0.25, color: companySearch ? PRIMARY_ORANGE : "#9ca3af" }}>
                          <Search sx={{ fontSize: 13.5 }} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      Company Address
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      Email
                    </TableCell>
                    <TableCell
                      onClick={() => toggleSort("phoneNo")}
                      sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0", cursor: "pointer" }}
                    >
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <span>Phone No</span>
                        {renderSortIcon("phoneNo")}
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      Description
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5, borderRight: "1px solid #f0f0f0" }}>
                      Status
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#374151", py: 1.5 }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                      </TableCell>
                    </TableRow>
                  ) : processedRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#d1d5db" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    processedRecords.map((rec) => {
                      const d = rec.data || {};
                      const isActive = (rec.status || "Active") === "Active";
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>{d.name || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#374151" }}>{d.companyName || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.companyAddress || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.email || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.phoneNo || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.description || "-"}</TableCell>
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
                            <Stack direction="row" spacing={1} alignItems="center">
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
        { anchor: nameAnchor, setAnchor: setNameAnchor, value: nameSearch, setValue: setNameSearch, placeholder: "Search name" },
        { anchor: companyAnchor, setAnchor: setCompanyAnchor, value: companySearch, setValue: setCompanySearch, placeholder: "Search company name" },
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
          Remove Supplier?
        </DialogTitle>
        <DialogContent>
          <Typography fontSize={12.5} color="text.secondary">
            Are you sure you want to remove{" "}
            <strong>{deleteTarget?.data?.name || "this supplier"}</strong>?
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