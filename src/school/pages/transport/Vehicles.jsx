import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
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
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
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
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import {
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  DirectionsBus as BusIcon,
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTransportNotice,
  createTransport,
  deleteTransport,
  fetchVehiclePageData,
  updateTransport,
} from "../../../state/transportSlice";

/* ---------- Theme ---------- */
const C = {
  primary: "#4f46e5",
  primaryDark: "#4338ca",
  primarySoft: "#eef2ff",
  teal: "#0d9488",
  tealSoft: "#ccfbf1",
  sky: "#0284c7",
  skySoft: "#e0f2fe",
  violet: "#7c3aed",
  violetSoft: "#ede9fe",
  amber: "#d97706",
  amberSoft: "#fef3c7",
  rose: "#e11d48",
  roseSoft: "#ffe4e6",
  green: "#16a34a",
  greenSoft: "#dcfce7",
  text: "#1e293b",
  muted: "#64748b",
  border: "#e2e8f0",
  bg: "#f4f6fb",
};
const RADIUS = "4px";
const RESOURCE = "vehicles";

const initialForm = {
  vehicleNo: "",
  modelNo: "",
  assetNo: "",
  yearMade: "",
  driverId: "",
  routeId: "",
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: "box-shadow .2s, border-color .2s",
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: "#c7d2fe" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(79,70,229,.12)" },
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: C.primary,
      borderWidth: "1px",
    },
  },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

const cardSx = {
  borderRadius: "6px",
  border: `1px solid ${C.border}`,
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
  backgroundColor: "#fff",
  overflow: "hidden",
};

const TopStrip = () => (
  <Box
    sx={{
      height: 3,
      background: `linear-gradient(90deg, ${C.primary}, ${C.violet}, ${C.teal}, ${C.amber})`,
    }}
  />
);

const FieldLabel = ({ required, children }) => (
  <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#334155", mb: 0.5 }}>
    {required && (
      <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>
        *
      </Box>
    )}
    {children}
  </Typography>
);

const SectionTitle = ({ icon, color, bg, title, subtitle }) => (
  <Stack direction="row" alignItems="center" spacing={1}>
    <Avatar sx={{ width: 28, height: 28, bgcolor: bg, color, borderRadius: RADIUS }}>{icon}</Avatar>
    <Box>
      <Typography sx={{ color: C.text, fontWeight: 700, fontSize: "13.5px", lineHeight: 1.2 }}>{title}</Typography>
      {subtitle && <Typography sx={{ color: C.muted, fontSize: "11px" }}>{subtitle}</Typography>}
    </Box>
  </Stack>
);

const toggleSx = {
  "& .MuiToggleButton-root": {
    textTransform: "none",
    fontSize: "12px",
    fontWeight: 600,
    px: 1.5,
    py: 0.4,
    borderRadius: RADIUS,
    color: C.muted,
    borderColor: C.border,
    transition: "all .2s",
  },
};

const getStatus = (record) => record.status || record.data?.status || "Active";

const selectPlaceholder = (text) => <span style={{ color: "#94a3b8" }}>{text}</span>;

export default function Vehicles() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    assignOptions = { drivers: [] },
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.transport || {});

  const vehicles = recordsByResource[RESOURCE] || [];
  const routes = recordsByResource.routes || [];
  const drivers = assignOptions.drivers || [];

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Active");
  const [searchText, setSearchText] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchVehiclePageData());
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    return vehicles.filter((record) => {
      if (getStatus(record) !== statusFilter) return false;
      if (searchText.trim()) {
        const vNo = String(record.data?.vehicleNo || "").toLowerCase();
        if (!vNo.includes(searchText.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [vehicles, statusFilter, searchText]);

  const counts = useMemo(() => {
    const active = vehicles.filter((r) => getStatus(r) === "Active").length;
    return { Active: active, Inactive: vehicles.length - active };
  }, [vehicles]);

  const resetForm = () => {
    setForm(initialForm);
    setErrors({});
    setEditingRecord(null);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.vehicleNo.trim()) nextErrors.vehicleNo = "Vehicle No is required";
    if (!form.modelNo.trim()) nextErrors.modelNo = "Model No is required";
    if (!form.driverId) nextErrors.driverId = "Driver Name is required";
    if (!form.routeId) nextErrors.routeId = "Route Name is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedDriver = drivers.find((d) => d._id === form.driverId);
    const selectedRoute = routes.find((r) => r._id === form.routeId);

    const payload = {
      vehicleNo: form.vehicleNo.trim(),
      modelNo: form.modelNo.trim(),
      assetNo: form.assetNo.trim(),
      yearMade: String(form.yearMade).trim(),
      driverId: form.driverId,
      driverName: selectedDriver?.name || selectedDriver?.label || "",
      routeId: form.routeId,
      routeName: selectedRoute?.data?.routeName || selectedRoute?.data?.name || "",
      status: editingRecord?.status || "Active",
    };

    let result;
    if (editingRecord?._id) {
      result = await dispatch(
        updateTransport({ resource: RESOURCE, id: editingRecord._id, data: payload })
      );
    } else {
      result = await dispatch(
        createTransport({ resource: RESOURCE, data: payload })
      );
    }

    if (!result.error) {
      resetForm();
    }
  };

  const handleEdit = (record) => {
    const d = record.data || {};
    setEditingRecord(record);
    setForm({
      vehicleNo: d.vehicleNo || "",
      modelNo: d.modelNo || "",
      assetNo: d.assetNo || "",
      yearMade: d.yearMade || "",
      driverId: d.driverId || "",
      routeId: d.routeId || "",
    });
    setErrors({});
  };

  const handleToggleStatus = async (record) => {
    const nextStatus = getStatus(record) === "Active" ? "Inactive" : "Active";
    await dispatch(
      updateTransport({
        resource: RESOURCE,
        id: record._id,
        data: {
          ...(record.data || {}),
          status: nextStatus,
        },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteTransport({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: C.bg, minHeight: "calc(100vh - 64px)" }}>
      <Grid container spacing={2} alignItems="flex-start">
        {/* Left Card: ADD VEHICLE */}
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={cardSx}>
            <TopStrip />
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <SectionTitle
                  icon={<BusIcon sx={{ fontSize: 17 }} />}
                  color={C.teal}
                  bg={C.tealSoft}
                  title={editingRecord ? "Edit Vehicle" : "Add Vehicle"}
                  subtitle="Fields marked * are required"
                />
                {editingRecord && (
                  <Chip
                    size="small"
                    label="Editing"
                    sx={{ borderRadius: RADIUS, height: 22, fontSize: "11px", fontWeight: 600, bgcolor: C.amberSoft, color: C.amber }}
                  />
                )}
              </Stack>

              <form onSubmit={handleSubmit}>
                <Stack spacing={1.5}>
                  <Box>
                    <FieldLabel required>Vehicle No</FieldLabel>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Vehicle No"
                      value={form.vehicleNo}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, vehicleNo: e.target.value }));
                        if (errors.vehicleNo) setErrors((prev) => ({ ...prev, vehicleNo: "" }));
                      }}
                      error={Boolean(errors.vehicleNo)}
                      helperText={errors.vehicleNo}
                      sx={fieldSx}
                    />
                  </Box>

                  <Box>
                    <FieldLabel required>Model No</FieldLabel>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Model No"
                      value={form.modelNo}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, modelNo: e.target.value }));
                        if (errors.modelNo) setErrors((prev) => ({ ...prev, modelNo: "" }));
                      }}
                      error={Boolean(errors.modelNo)}
                      helperText={errors.modelNo}
                      sx={fieldSx}
                    />
                  </Box>

                  <Stack direction="row" spacing={1.5}>
                    <Box sx={{ flex: 1 }}>
                      <FieldLabel>Asset No.</FieldLabel>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Asset No."
                        value={form.assetNo}
                        onChange={(e) => setForm((prev) => ({ ...prev, assetNo: e.target.value }))}
                        sx={fieldSx}
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <FieldLabel>Year Made</FieldLabel>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Year"
                        value={form.yearMade}
                        onChange={(e) => setForm((prev) => ({ ...prev, yearMade: e.target.value }))}
                        sx={fieldSx}
                      />
                    </Box>
                  </Stack>

                  <Box>
                    <FieldLabel required>Driver Name</FieldLabel>
                    <FormControl fullWidth size="small" error={Boolean(errors.driverId)} sx={fieldSx}>
                      <Select
                        displayEmpty
                        value={form.driverId}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, driverId: e.target.value }));
                          if (errors.driverId) setErrors((prev) => ({ ...prev, driverId: "" }));
                        }}
                        renderValue={(val) => {
                          if (!val) return selectPlaceholder("Please select Member!");
                          return drivers.find((d) => d._id === val)?.label || val;
                        }}
                      >
                        {drivers.length === 0 ? (
                          <MenuItem disabled sx={{ justifyContent: "center", py: 2 }}>
                            <Typography sx={{ fontSize: "12px", color: "#9ca3af" }}>No staff found</Typography>
                          </MenuItem>
                        ) : (
                          drivers.map((drv) => (
                            <MenuItem key={drv._id} value={drv._id} sx={{ fontSize: "12.5px" }}>
                              {drv.label}
                            </MenuItem>
                          ))
                        )}
                      </Select>
                      {errors.driverId && <FormHelperText>{errors.driverId}</FormHelperText>}
                    </FormControl>
                  </Box>

                  <Box>
                    <FieldLabel required>Route Name</FieldLabel>
                    <FormControl fullWidth size="small" error={Boolean(errors.routeId)} sx={fieldSx}>
                      <Select
                        displayEmpty
                        value={form.routeId}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, routeId: e.target.value }));
                          if (errors.routeId) setErrors((prev) => ({ ...prev, routeId: "" }));
                        }}
                        renderValue={(val) => {
                          if (!val) return selectPlaceholder("Select Route");
                          const r = routes.find((rt) => rt._id === val);
                          return r?.data?.routeName || r?.data?.name || val;
                        }}
                      >
                        {routes.length === 0 ? (
                          <MenuItem disabled sx={{ justifyContent: "center", py: 2 }}>
                            <Typography sx={{ fontSize: "12px", color: "#9ca3af" }}>No routes found</Typography>
                          </MenuItem>
                        ) : (
                          routes.map((rt) => (
                            <MenuItem key={rt._id} value={rt._id} sx={{ fontSize: "12.5px" }}>
                              {rt.data?.routeName || rt.data?.name || "Unnamed Route"}
                            </MenuItem>
                          ))
                        )}
                      </Select>
                      {errors.routeId && <FormHelperText>{errors.routeId}</FormHelperText>}
                    </FormControl>
                  </Box>
                </Stack>

                <Divider sx={{ my: 2, borderColor: "#f1f5f9" }} />

                <Stack direction="row" justifyContent="flex-end" spacing={1}>
                  {editingRecord && (
                    <Button
                      variant="outlined"
                      onClick={resetForm}
                      disabled={saving}
                      sx={{
                        textTransform: "none",
                        borderRadius: RADIUS,
                        fontSize: "12.5px",
                        borderColor: C.border,
                        color: C.muted,
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                    sx={{
                      backgroundColor: C.primary,
                      "&:hover": { backgroundColor: C.primaryDark },
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "12.5px",
                      borderRadius: RADIUS,
                      px: 2.5,
                      boxShadow: "none",
                      transition: "all .2s",
                    }}
                  >
                    {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Card: VEHICLE LIST */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={cardSx}>
            <TopStrip />
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1}
                sx={{ mb: 1.75 }}
              >
                <SectionTitle
                  icon={<BusIcon sx={{ fontSize: 17 }} />}
                  color={C.primary}
                  bg={C.primarySoft}
                  title="Vehicle List"
                  subtitle={`${filteredRecords.length} ${statusFilter.toLowerCase()} vehicle${filteredRecords.length === 1 ? "" : "s"}${searchText ? ` matching "${searchText}"` : ""}`}
                />

                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={statusFilter}
                  onChange={(_, v) => v && setStatusFilter(v)}
                  sx={toggleSx}
                >
                  <ToggleButton
                    value="Active"
                    sx={{
                      "&.Mui-selected, &.Mui-selected:hover": { bgcolor: C.greenSoft, color: C.green, borderColor: "#86efac" },
                    }}
                  >
                    Active ({counts.Active})
                  </ToggleButton>
                  <ToggleButton
                    value="Inactive"
                    sx={{
                      "&.Mui-selected, &.Mui-selected:hover": { bgcolor: C.roseSoft, color: C.rose, borderColor: "#fda4af" },
                    }}
                  >
                    Inactive ({counts.Inactive})
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>

              <TableContainer
                sx={{
                  border: `1px solid ${C.border}`,
                  borderRadius: RADIUS,
                  overflowX: "auto",
                }}
              >
                <Table size="small" sx={{ minWidth: 760 }}>
                  <TableHead>
                    <TableRow
                      sx={{
                        "& th": {
                          backgroundColor: C.primarySoft,
                          fontWeight: 700,
                          fontSize: "11.5px",
                          color: "#3730a3",
                          py: 1.1,
                          borderBottom: `2px solid ${C.primary}`,
                          borderRight: "1px solid #e0e7ff",
                          whiteSpace: "nowrap",
                          "&:last-of-type": { borderRight: "none" },
                        },
                      }}
                    >
                      <TableCell>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <span>Vehicle No</span>
                          <IconButton
                            size="small"
                            onClick={(e) => setSearchAnchor(e.currentTarget)}
                            sx={{
                              color: searchText ? "#fff" : C.primary,
                              bgcolor: searchText ? C.primary : "transparent",
                              borderRadius: RADIUS,
                              p: 0.25,
                              "&:hover": { bgcolor: searchText ? C.primaryDark : "#e0e7ff" },
                            }}
                          >
                            <SearchIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell>Model No</TableCell>
                      <TableCell>Asset No.</TableCell>
                      <TableCell>Year Made</TableCell>
                      <TableCell>Driver Name</TableCell>
                      <TableCell>Routes</TableCell>
                      <TableCell sx={{ width: 90 }}>Status</TableCell>
                      <TableCell sx={{ width: 170 }}>Action</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                          <CircularProgress size={26} sx={{ color: C.primary }} />
                        </TableCell>
                      </TableRow>
                    ) : filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 7, borderBottom: "none" }}>
                          <Stack alignItems="center" spacing={0.75}>
                            <InboxIcon sx={{ fontSize: 42, color: "#c7d2fe" }} />
                            <Typography sx={{ color: C.muted, fontSize: "12.5px" }}>No Data</Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((record, index) => {
                        const d = record.data || {};
                        const isActive = getStatus(record) === "Active";

                        return (
                          <TableRow
                            key={record._id || index}
                            hover
                            sx={{
                              transition: "background-color .15s",
                              "&:nth-of-type(even)": { backgroundColor: "#fafbff" },
                              "&:hover": { backgroundColor: `${C.primarySoft} !important` },
                              "& td": {
                                fontSize: "12px",
                                color: C.text,
                                py: 0.9,
                                borderBottom: "1px solid #f1f5f9",
                              },
                            }}
                          >
                            <TableCell>
                              <Chip
                                size="small"
                                label={d.vehicleNo || "-"}
                                sx={{ borderRadius: "3px", height: 20, fontSize: "11.5px", fontWeight: 700, bgcolor: C.violetSoft, color: C.violet }}
                              />
                            </TableCell>
                            <TableCell>{d.modelNo || "-"}</TableCell>
                            <TableCell>{d.assetNo || "-"}</TableCell>
                            <TableCell>{d.yearMade || "-"}</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>{d.driverName || "-"}</TableCell>
                            <TableCell>
                              {d.routeName ? (
                                <Chip
                                  size="small"
                                  label={d.routeName}
                                  sx={{ borderRadius: "3px", height: 20, fontSize: "11px", fontWeight: 600, bgcolor: C.skySoft, color: C.sky }}
                                />
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(record)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: C.green },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: C.green },
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.75}>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<EditIcon sx={{ fontSize: 13 }} />}
                                  onClick={() => handleEdit(record)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: "11.5px",
                                    borderRadius: RADIUS,
                                    borderColor: "#93c5fd",
                                    color: C.sky,
                                    py: 0.2,
                                    px: 1,
                                    minWidth: "auto",
                                    transition: "all .2s",
                                    "&:hover": { bgcolor: C.skySoft, borderColor: C.sky },
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                                  onClick={() => setDeleteTarget(record)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: "11.5px",
                                    borderRadius: RADIUS,
                                    borderColor: "#fda4af",
                                    color: C.rose,
                                    py: 0.2,
                                    px: 1,
                                    minWidth: "auto",
                                    transition: "all .2s",
                                    "&:hover": { bgcolor: C.roseSoft, borderColor: C.rose },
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

              {/* Vehicle No Search Popover */}
              <Popover
                open={Boolean(searchAnchor)}
                anchorEl={searchAnchor}
                onClose={() => setSearchAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                PaperProps={{ sx: { borderRadius: RADIUS, border: `1px solid ${C.border}` } }}
              >
                <Box sx={{ p: 1.5, width: 240 }}>
                  <TextField
                    size="small"
                    fullWidth
                    autoFocus
                    placeholder="Search Vehicle No..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: "#94a3b8" }} />
                        </InputAdornment>
                      ),
                      endAdornment: searchText ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setSearchText("")} sx={{ p: 0.25 }}>
                            <CloseIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                    sx={fieldSx}
                  />
                </Box>
              </Popover>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "6px" } }}
      >
        <DialogTitle sx={{ fontSize: "14.5px", fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
          <Avatar sx={{ width: 26, height: 26, bgcolor: C.roseSoft, color: C.rose, borderRadius: RADIUS }}>
            <DeleteIcon sx={{ fontSize: 16 }} />
          </Avatar>
          Remove Vehicle
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px", color: C.muted }}>
            Are you sure you want to remove{" "}
            <strong style={{ color: C.text }}>{deleteTarget?.data?.vehicleNo || "this vehicle"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none", fontSize: "12.5px", color: C.muted }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDelete}
            sx={{
              textTransform: "none",
              fontSize: "12.5px",
              boxShadow: "none",
              borderRadius: RADIUS,
              bgcolor: C.rose,
              "&:hover": { bgcolor: "#be123c", boxShadow: "none" },
            }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearTransportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearTransportNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearTransportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearTransportNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}