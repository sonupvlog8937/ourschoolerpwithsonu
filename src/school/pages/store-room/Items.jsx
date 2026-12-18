import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  InputAdornment,
  Link as MuiLink,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  Add,
  Close,
  DeleteOutline,
  EditOutlined,
  InboxOutlined,
  Search,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearStoreRoomNotice,
  createStoreRoom,
  deleteStoreRoom,
  fetchStoreItemOptions,
  fetchStoreRoom,
  updateItemStatus,
  updateStoreRoom,
} from "../../../state/storeRoomSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const initialForm = {
  name: "",
  code: "",
  category: "",
  unit: "",
  minStock: 0,
  active: true,
};

const HEADER = "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)";

// Colorful compact look: small font, low radius
const accountUi = (outer) =>
  createTheme(outer, {
    shape: { borderRadius: 3 },
    palette: { primary: { main: "#4f46e5", light: "#818cf8", dark: "#3730a3" } },
    typography: { body1: { fontSize: "0.8125rem" }, body2: { fontSize: "0.75rem" } },
    components: {
      MuiCard: { styleOverrides: { root: { "&&": { borderTop: "3px solid #7c3aed", boxShadow: "0 4px 18px rgba(79,70,229,0.08)" } } } },
      MuiButton: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, borderRadius: 3, textTransform: "none", transition: "all .18s" } },
          containedPrimary: {
            "&&": { backgroundImage: "linear-gradient(90deg, #f05a28, #db2777)" },
            "&&:hover": { filter: "brightness(1.08)" },
            "&&.Mui-disabled": { opacity: 0.6, color: "#fff" },
          },
        },
      },
      MuiOutlinedInput: { styleOverrides: { root: { "&&": { fontSize: 12.5, borderRadius: 3 } } } },
      MuiMenuItem: { styleOverrides: { root: { fontSize: 12.5 } } },
      MuiTableHead: { styleOverrides: { root: { "&& tr": { backgroundImage: HEADER, backgroundColor: "#4f46e5" } } } },
      MuiTableCell: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, paddingTop: 6, paddingBottom: 6 } },
          head: { "&&": { color: "#fff", backgroundColor: "transparent" }, "&& *": { color: "#fff" } },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "tbody &:nth-of-type(even)": { backgroundColor: "#f5f3ff" },
            "tbody &.MuiTableRow-hover:hover": { backgroundColor: "#fdf2f8" },
          },
        },
      },
      MuiChip: { styleOverrides: { root: { "&&": { borderRadius: 3, fontSize: 11 } } } },
      MuiDialog: { styleOverrides: { paper: { "&&": { borderRadius: 6 } } } },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            "&&": { backgroundImage: HEADER, color: "#fff", fontSize: 14, padding: "10px 16px" },
            "&& .MuiTypography-root, && .MuiIconButton-root": { color: "#fff" },
          },
        },
      },
    },
  });

export default function Items() {
  const dispatch = useDispatch();
  const { records, itemOptions, loading, saving, error, success } = useSelector((state) => state.storeRoom);

  const [searchTerm, setSearchTerm] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [nameError, setNameError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchStoreRoom("items"));
    dispatch(fetchStoreItemOptions());
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = Array.isArray(records) ? records : [];
    if (!q) return list;
    return list.filter((rec) => {
      const d = rec.data || {};
      return (
        String(d.name || "").toLowerCase().includes(q) ||
        String(d.code || "").toLowerCase().includes(q) ||
        String(d.category || "").toLowerCase().includes(q)
      );
    });
  }, [records, searchTerm]);

  const openCreateDrawer = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setNameError("");
    dispatch(fetchStoreItemOptions());
    setDrawerOpen(true);
  };

  const openEditDrawer = (rec) => {
    const d = rec.data || {};
    setEditingRecord(rec);
    setForm({
      name: d.name || "",
      code: d.code || "",
      category: d.category || "",
      unit: d.unit || "",
      minStock: d.minStock ?? 0,
      active: (rec.status || "Active") === "Active",
    });
    setNameError("");
    dispatch(fetchStoreItemOptions());
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (saving) return;
    setDrawerOpen(false);
    setEditingRecord(null);
    setNameError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setNameError("Item name is required");
      return;
    }
    setNameError("");

    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
      category: String(form.category || "").trim(),
      unit: String(form.unit || "").trim(),
      minStock: Number(form.minStock || 0),
      status: form.active ? "Active" : "Inactive",
    };

    const res = editingRecord
      ? await dispatch(updateStoreRoom({ resource: "items", id: editingRecord._id, data: payload }))
      : await dispatch(createStoreRoom({ resource: "items", data: payload }));

    if (createStoreRoom.fulfilled.match(res) || updateStoreRoom.fulfilled.match(res)) {
      setDrawerOpen(false);
      setEditingRecord(null);
      setForm(initialForm);
      dispatch(fetchStoreRoom("items"));
      dispatch(fetchStoreItemOptions());
    }
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updateItemStatus({ id: rec._id, status: nextStatus }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteStoreRoom({ resource: "items", id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  return (
    <ThemeProvider theme={accountUi}>
      <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)", minHeight: "calc(100vh - 64px)" }}>
        {/* Breadcrumb */}
        <Breadcrumbs separator="/" aria-label="breadcrumb" sx={{ mb: 2, fontSize: 12.5, color: "text.secondary" }}>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/dashboard">
            Home
          </MuiLink>
          <Typography color="text.secondary" fontSize={12.5}>
            Store &amp; Inventory
          </Typography>
          <Typography color="text.primary" fontWeight={600} fontSize={12.5}>
            Store Items
          </Typography>
        </Breadcrumbs>

        <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            {/* Header */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              gap={1.5}
              sx={{ mb: 2.5 }}
            >
              <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#1f2937" }}>
                Store Items
              </Typography>

              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search name / code / category"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{ width: { xs: "100%", sm: 235 }, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12 } }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Search sx={{ fontSize: 16, color: "#9ca3af" }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Add />}
                  onClick={openCreateDrawer}
                  sx={{
                    px: 2,
                    height: 36,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    borderRadius: 1,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  Add Item
                </Button>
              </Stack>
            </Stack>

            {/* Table */}
            <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                    {["Name", "Code", "Category", "Unit", "Min Stock", "Status", "Action"].map((col) => (
                      <TableCell key={col} sx={{ fontWeight: 600, fontSize: 12.5, color: "#3730a3", py: 1.5 }}>
                        {col}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : filteredRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRecords.map((rec) => {
                      const d = rec.data || {};
                      const isActive = (rec.status || "Active") === "Active";
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                            {d.name || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.code || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.category || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.unit || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#3730a3" }}>{Number(d.minStock ?? 0)}</TableCell>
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
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <Tooltip title="Edit Item">
                                <IconButton size="small" color="primary" onClick={() => openEditDrawer(rec)}>
                                  <EditOutlined sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Item">
                                <IconButton size="small" color="error" onClick={() => setDeleteTarget(rec)}>
                                  <DeleteOutline sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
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

        {/* Right-Side Add / Edit Item Drawer */}
        <Drawer
          anchor="right"
          open={drawerOpen}
          onClose={closeDrawer}
          PaperProps={{ sx: { width: { xs: "100%", sm: 420 }, p: 0 } }}
        >
          <Box
            sx={{
              px: 3,
              py: 2,
              borderBottom: "1px solid #e0e7ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography fontSize={15} fontWeight={600} color="#1f2937">
              {editingRecord ? "Edit Item" : "Add Item"}
            </Typography>
            <IconButton size="small" onClick={closeDrawer} disabled={saving}>
              <Close fontSize="small" />
            </IconButton>
          </Box>

          <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
            <Stack spacing={2.25}>
              {/* Name & Code */}
              <Stack direction="row" spacing={1.5}>
                <Box sx={{ flex: 2 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Name
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (nameError) setNameError("");
                    }}
                    error={Boolean(nameError)}
                    helperText={nameError}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    Code
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={form.code}
                    onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value }))}
                  />
                </Box>
              </Stack>

              {/* Category & Unit */}
              <Stack direction="row" spacing={1.5}>
                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    Category
                  </Typography>
                  <Autocomplete
                    freeSolo
                    options={itemOptions?.categories || []}
                    inputValue={form.category}
                    onInputChange={(_, val) => setForm((prev) => ({ ...prev, category: val }))}
                    renderInput={(params) => (
                      <TextField {...params} size="small" placeholder="e.g. Stationery, Kitchen" />
                    )}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    Unit
                  </Typography>
                  <Autocomplete
                    freeSolo
                    options={itemOptions?.units || []}
                    inputValue={form.unit}
                    onInputChange={(_, val) => setForm((prev) => ({ ...prev, unit: val }))}
                    renderInput={(params) => (
                      <TextField {...params} size="small" placeholder="pcs, kg, litre, box" />
                    )}
                  />
                </Box>
              </Stack>

              {/* Min Stock & Status */}
              <Stack direction="row" spacing={2} alignItems="flex-end">
                <Box sx={{ flex: 1.4 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    Min Stock (low-stock alert)
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    inputProps={{ min: 0 }}
                    value={form.minStock}
                    onChange={(e) => setForm((prev) => ({ ...prev, minStock: e.target.value }))}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.5}>
                    Status
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ height: 38 }}>
                    <Switch
                      checked={form.active}
                      onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                          backgroundColor: PRIMARY_ORANGE,
                          opacity: 1,
                        },
                      }}
                    />
                    <Typography fontSize={12} color="#3730a3">
                      Active
                    </Typography>
                  </Stack>
                </Box>
              </Stack>

              {/* Buttons */}
              <Stack direction="row" spacing={1.25} sx={{ pt: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={saving}
                  sx={{
                    px: 2.5,
                    height: 36,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12.5,
                    borderRadius: 1,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  {saving ? "Saving..." : editingRecord ? "Update" : "Create"}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={closeDrawer}
                  disabled={saving}
                  sx={{
                    px: 2.5,
                    height: 36,
                    textTransform: "none",
                    color: "#3730a3",
                    borderColor: "#c7d2fe",
                  }}
                >
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Drawer>

        {/* Delete Confirmation Dialog */}
        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle fontSize={15} fontWeight={600}>
            Delete Item?
          </DialogTitle>
          <DialogContent>
            <Typography fontSize={12.5} color="text.secondary">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.data?.name || "this item"}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, pb: 2 }}>
            <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirm} sx={{ textTransform: "none" }}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notifications */}
        <Snackbar
          open={Boolean(error || success)}
          autoHideDuration={4000}
          onClose={() => dispatch(clearStoreRoomNotice())}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={error ? "error" : "success"}
            onClose={() => dispatch(clearStoreRoomNotice())}
            variant="filled"
          >
            {error || success}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}