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
  FormControl,
  FormHelperText,
  Grid,
  InputAdornment,
  MenuItem,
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
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  PlaceOutlined as PlaceIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTransportNotice,
  createTransport,
  deleteTransport,
  fetchStoppagePageData,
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
const RESOURCE = "stoppage";

const initialForm = {
  routeId: "",
  stoppageName: "",
  longitude: "77.7034359",
  latitude: "12.9567949",
  searchPlace: "",
  farePerStudent: "",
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

export default function Stoppage() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.transport || {});

  const stoppages = recordsByResource[RESOURCE] || [];
  const routes = recordsByResource.routes || [];

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Active");
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchStoppagePageData());
  }, [dispatch]);

  const filteredStoppages = useMemo(
    () => stoppages.filter((record) => getStatus(record) === statusFilter),
    [stoppages, statusFilter]
  );

  const counts = useMemo(() => {
    const active = stoppages.filter((r) => getStatus(r) === "Active").length;
    return { Active: active, Inactive: stoppages.length - active };
  }, [stoppages]);

  const mapLat = Number(form.latitude) || 12.9567949;
  const mapLng = Number(form.longitude) || 77.7034359;
  const bboxDelta = 0.015;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapLng - bboxDelta}%2C${mapLat - bboxDelta}%2C${mapLng + bboxDelta}%2C${mapLat + bboxDelta}&layer=mapnik&marker=${mapLat}%2C${mapLng}`;

  const handlePlaceSearch = async () => {
    const query = form.searchPlace.trim();
    if (!query) return;
    setSearchingPlace(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setForm((prev) => ({
          ...prev,
          latitude: String(Number(data[0].lat).toFixed(7)),
          longitude: String(Number(data[0].lon).toFixed(7)),
          stoppageName: prev.stoppageName || query,
        }));
      }
    } catch {
      // Ignore network/geocode errors and allow manual coordinates
    } finally {
      setSearchingPlace(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setErrors({});
    setEditingRecord(null);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.routeId) nextErrors.routeId = "Route Name is required";
    if (!form.stoppageName.trim()) nextErrors.stoppageName = "Stoppage Name is required";
    if (form.farePerStudent === "" || Number.isNaN(Number(form.farePerStudent)) || Number(form.farePerStudent) < 0) {
      nextErrors.farePerStudent = "Fare Per Student is required";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedRoute = routes.find((r) => r._id === form.routeId);
    const payload = {
      routeId: form.routeId,
      routeName: selectedRoute?.data?.routeName || selectedRoute?.data?.name || "",
      stoppageName: form.stoppageName.trim(),
      longitude: String(form.longitude).trim(),
      latitude: String(form.latitude).trim(),
      searchPlace: form.searchPlace.trim(),
      farePerStudent: Number(form.farePerStudent),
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
      routeId: d.routeId || "",
      stoppageName: d.stoppageName || "",
      longitude: d.longitude || "77.7034359",
      latitude: d.latitude || "12.9567949",
      searchPlace: d.searchPlace || "",
      farePerStudent: d.farePerStudent ?? "",
    });
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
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
      {/* Create / Edit Stoppage Card */}
      <Card elevation={0} sx={{ ...cardSx, mb: 2 }}>
        <TopStrip />
        <CardContent sx={{ p: { xs: 2, md: 2.5 }, "&:last-child": { pb: { xs: 2, md: 2.5 } } }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.75 }}>
            <SectionTitle
              icon={<PlaceIcon sx={{ fontSize: 17 }} />}
              color={C.teal}
              bg={C.tealSoft}
              title={editingRecord ? "Edit Stoppage" : "Create Stoppage"}
              subtitle="Search a place on the map or enter coordinates manually"
            />
            {editingRecord && (
              <Chip
                size="small"
                label="Editing"
                sx={{ borderRadius: RADIUS, height: 22, fontSize: "11px", fontWeight: 600, bgcolor: C.amberSoft, color: C.amber }}
              />
            )}
          </Stack>

          {/* Interactive Map */}
          <Box
            sx={{
              border: `1px solid ${C.border}`,
              borderRadius: RADIUS,
              overflow: "hidden",
              mb: 2,
            }}
          >
            <Box
              component="iframe"
              title="Stoppage Location Map"
              src={osmUrl}
              sx={{
                width: "100%",
                height: 260,
                border: 0,
                display: "block",
                backgroundColor: "#f1f5f9",
              }}
            />
            <TextField
              fullWidth
              size="small"
              placeholder="Search Place and press Enter"
              value={form.searchPlace}
              onChange={(e) => setForm((prev) => ({ ...prev, searchPlace: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handlePlaceSearch();
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 16, color: "#94a3b8" }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Button
                      size="small"
                      variant="contained"
                      onClick={handlePlaceSearch}
                      disabled={searchingPlace}
                      sx={{
                        textTransform: "none",
                        fontSize: "12px",
                        borderRadius: RADIUS,
                        boxShadow: "none",
                        bgcolor: C.teal,
                        "&:hover": { bgcolor: "#0f766e", boxShadow: "none" },
                      }}
                    >
                      {searchingPlace ? "Searching..." : "Locate"}
                    </Button>
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 0,
                  fontSize: "12.5px",
                  backgroundColor: "#f8fafc",
                  "& fieldset": { border: "none", borderTop: `1px solid ${C.border}` },
                },
              }}
            />
          </Box>

          {/* Form Fields */}
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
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
                      if (!val) return <span style={{ color: "#94a3b8" }}>Select Route</span>;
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
              </Grid>

              <Grid item xs={12} md={6}>
                <FieldLabel required>Stoppage Name</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Main Gate"
                  value={form.stoppageName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, stoppageName: e.target.value }));
                    if (errors.stoppageName) setErrors((prev) => ({ ...prev, stoppageName: "" }));
                  }}
                  error={Boolean(errors.stoppageName)}
                  helperText={errors.stoppageName}
                  sx={fieldSx}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <FieldLabel>Longitude</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  value={form.longitude}
                  onChange={(e) => setForm((prev) => ({ ...prev, longitude: e.target.value }))}
                  sx={fieldSx}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <FieldLabel>Latitude</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  value={form.latitude}
                  onChange={(e) => setForm((prev) => ({ ...prev, latitude: e.target.value }))}
                  sx={fieldSx}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <FieldLabel required>Fare Per Student</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="0"
                  inputProps={{ min: 0 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Typography sx={{ fontSize: "12.5px", color: C.green, fontWeight: 600 }}>₹</Typography>
                      </InputAdornment>
                    ),
                  }}
                  value={form.farePerStudent}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, farePerStudent: e.target.value }));
                    if (errors.farePerStudent) setErrors((prev) => ({ ...prev, farePerStudent: "" }));
                  }}
                  error={Boolean(errors.farePerStudent)}
                  helperText={errors.farePerStudent}
                  sx={fieldSx}
                />
              </Grid>
            </Grid>

            <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2.25 }}>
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

      {/* Stoppage List Card */}
      <Card elevation={0} sx={cardSx}>
        <TopStrip />
        <CardContent sx={{ p: { xs: 2, md: 2.5 }, "&:last-child": { pb: { xs: 2, md: 2.5 } } }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
            sx={{ mb: 1.75 }}
          >
            <SectionTitle
              icon={<PlaceIcon sx={{ fontSize: 17 }} />}
              color={C.primary}
              bg={C.primarySoft}
              title="Stoppage List"
              subtitle={`${filteredStoppages.length} ${statusFilter.toLowerCase()} stoppage${filteredStoppages.length === 1 ? "" : "s"}`}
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
            <Table size="small" sx={{ minWidth: 780 }}>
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
                  <TableCell sx={{ width: 64 }}>S.No</TableCell>
                  <TableCell>Route Name</TableCell>
                  <TableCell>Stoppage Name</TableCell>
                  <TableCell>Fare Per Student</TableCell>
                  <TableCell>Latitude</TableCell>
                  <TableCell>Longitude</TableCell>
                  <TableCell sx={{ width: 90 }}>Status</TableCell>
                  <TableCell sx={{ width: 170 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                      <CircularProgress size={26} sx={{ color: C.primary }} />
                    </TableCell>
                  </TableRow>
                ) : filteredStoppages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxIcon sx={{ fontSize: 40, color: "#c7d2fe" }} />
                        <Typography sx={{ color: C.muted, fontSize: "12.5px" }}>No Data</Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStoppages.map((record, index) => {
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
                        <TableCell sx={{ color: `${C.muted} !important` }}>{index + 1}</TableCell>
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
                        <TableCell sx={{ fontWeight: 600 }}>{d.stoppageName || "-"}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={`₹${d.farePerStudent ?? 0}`}
                            sx={{ borderRadius: "3px", height: 20, fontSize: "11px", fontWeight: 600, bgcolor: C.greenSoft, color: C.green }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: `${C.muted} !important` }}>{d.latitude || "-"}</TableCell>
                        <TableCell sx={{ color: `${C.muted} !important` }}>{d.longitude || "-"}</TableCell>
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
        </CardContent>
      </Card>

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
          Remove Stoppage
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px", color: C.muted }}>
            Are you sure you want to remove{" "}
            <strong style={{ color: C.text }}>{deleteTarget?.data?.stoppageName || "this stoppage"}</strong>?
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