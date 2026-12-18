import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Drawer,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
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
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Add, Close, InboxOutlined, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearStoreRoomNotice,
  fetchStockTransactions,
  recordStockTransaction,
} from "../../../state/storeRoomSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const TX_TYPES = ["Receive", "Issue", "Transfer", "Adjustment"];

const TX_TYPE_STYLES = {
  Receive: { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" },
  Issue: { bg: "#fff7ed", color: "#ea580c", border: "#fed7aa" },
  Transfer: { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe" },
  Adjustment: { bg: "#faf5ff", color: "#9333ea", border: "#e9d5ff" },
};

const todayIso = () => new Date().toISOString().slice(0, 10);

const formatDate = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleDateString("en-GB");
};

const initialForm = () => ({
  type: "Receive",
  date: todayIso(),
  roomId: "",
  toRoomId: "",
  itemId: "",
  quantity: 1,
  reference: "",
  note: "",
});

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

export default function Transactions() {
  const dispatch = useDispatch();
  const { records, stockRooms, stockItems, loading, saving, error, success } = useSelector(
    (state) => state.storeRoom
  );

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [roomFilter, setRoomFilter] = useState("");
  const [itemFilter, setItemFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startFocused, setStartFocused] = useState(false);
  const [endFocused, setEndFocused] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchStockTransactions({
          search,
          type: typeFilter,
          room: roomFilter,
          item: itemFilter,
          startDate,
          endDate,
        })
      );
    }, 200);
    return () => clearTimeout(timer);
  }, [dispatch, search, typeFilter, roomFilter, itemFilter, startDate, endDate]);

  const openDrawer = () => {
    setForm(initialForm());
    setFormErrors({});
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (saving) return;
    setDrawerOpen(false);
    setFormErrors({});
  };

  const validate = () => {
    const next = {};
    if (!form.type) next.type = "Type is required";
    if (!form.roomId) next.roomId = "Room is required";
    if (form.type === "Transfer" && (!form.toRoomId || form.toRoomId === form.roomId)) {
      next.toRoomId = "Select a different destination To Room";
    }
    if (!form.itemId) next.itemId = "Item is required";
    if (!form.quantity || Number(form.quantity) <= 0) {
      next.quantity = "Quantity must be greater than 0";
    }
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRecord = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const res = await dispatch(
      recordStockTransaction({
        type: form.type,
        date: form.date || todayIso(),
        roomId: form.roomId,
        toRoomId: form.type === "Transfer" ? form.toRoomId : "",
        itemId: form.itemId,
        quantity: Number(form.quantity),
        reference: form.reference.trim(),
        note: form.note.trim(),
      })
    );

    if (recordStockTransaction.fulfilled.match(res)) {
      setDrawerOpen(false);
      setForm(initialForm());
      dispatch(
        fetchStockTransactions({
          search,
          type: typeFilter,
          room: roomFilter,
          item: itemFilter,
          startDate,
          endDate,
        })
      );
    }
  };

  const rooms = stockRooms || [];
  const items = stockItems || [];
  const rows = Array.isArray(records) ? records : [];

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
            Stock Transactions
          </Typography>
        </Breadcrumbs>

        <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            {/* Header */}
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
              <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#1f2937" }}>
                Stock Transactions
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<Add />}
                onClick={openDrawer}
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
                New Transaction
              </Button>
            </Stack>

            {/* Filter Toolbar */}
            <Stack direction="row" flexWrap="wrap" gap={1.25} alignItems="center" sx={{ mb: 2 }}>
              <TextField
                size="small"
                placeholder="Search item / reference / note"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: { xs: "100%", sm: 210 }, "& .MuiOutlinedInput-root": { height: 34, fontSize: 12 } }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Search sx={{ fontSize: 16, color: "#9ca3af" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <FormControl size="small" sx={{ minWidth: 115 }}>
                <Select
                  displayEmpty
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  sx={{ height: 34, fontSize: 12 }}
                  renderValue={(selected) =>
                    selected ? (
                      selected
                    ) : (
                      <Typography color="#9ca3af" fontSize={12}>
                        Type
                      </Typography>
                    )
                  }
                >
                  <MenuItem value="">All Types</MenuItem>
                  {TX_TYPES.map((t) => (
                    <MenuItem key={t} value={t}>
                      {t}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 140 }}>
                <Select
                  displayEmpty
                  value={roomFilter}
                  onChange={(e) => setRoomFilter(e.target.value)}
                  sx={{ height: 34, fontSize: 12 }}
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <Typography color="#9ca3af" fontSize={12}>
                          Room
                        </Typography>
                      );
                    }
                    return rooms.find((r) => r._id === selected)?.name || selected;
                  }}
                >
                  {rooms.length === 0 ? (
                    <MenuItem disabled value="">
                      <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                        <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                        <Typography fontSize={12.5}>No Data</Typography>
                      </Stack>
                    </MenuItem>
                  ) : (
                    [
                      <MenuItem key="" value="">
                        All Rooms
                      </MenuItem>,
                      ...rooms.map((r) => (
                        <MenuItem key={r._id} value={r._id}>
                          {r.name}
                        </MenuItem>
                      )),
                    ]
                  )}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 165 }}>
                <Select
                  displayEmpty
                  value={itemFilter}
                  onChange={(e) => setItemFilter(e.target.value)}
                  sx={{ height: 34, fontSize: 12 }}
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <Typography color="#9ca3af" fontSize={12}>
                          Item
                        </Typography>
                      );
                    }
                    return items.find((i) => i._id === selected)?.name || selected;
                  }}
                >
                  {items.length === 0 ? (
                    <MenuItem disabled value="">
                      <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                        <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                        <Typography fontSize={12.5}>No Data</Typography>
                      </Stack>
                    </MenuItem>
                  ) : (
                    [
                      <MenuItem key="" value="">
                        All Items
                      </MenuItem>,
                      ...items.map((i) => (
                        <MenuItem key={i._id} value={i._id}>
                          {i.name}
                        </MenuItem>
                      )),
                    ]
                  )}
                </Select>
              </FormControl>

              <Stack direction="row" alignItems="center" spacing={0.5}>
                <TextField
                  size="small"
                  type={startFocused || startDate ? "date" : "text"}
                  placeholder="Start date"
                  value={startDate}
                  onFocus={() => setStartFocused(true)}
                  onBlur={() => setStartFocused(false)}
                  onChange={(e) => setStartDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ width: 135, "& .MuiOutlinedInput-root": { height: 34, fontSize: 12 } }}
                />
                <Typography color="#9ca3af" fontSize={12}>
                  ~
                </Typography>
                <TextField
                  size="small"
                  type={endFocused || endDate ? "date" : "text"}
                  placeholder="End date"
                  value={endDate}
                  onFocus={() => setEndFocused(true)}
                  onBlur={() => setEndFocused(false)}
                  onChange={(e) => setEndDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ width: 135, "& .MuiOutlinedInput-root": { height: 34, fontSize: 12 } }}
                />
              </Stack>
            </Stack>

            {/* Table */}
            <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                    {["Date", "Type", "Item", "Quantity", "Room", "To Room", "Reference", "By"].map((col) => (
                      <TableCell
                        key={col}
                        align={col === "Quantity" ? "right" : "left"}
                        sx={{ fontWeight: 600, fontSize: 12.5, color: "#3730a3", py: 1.5 }}
                      >
                        {col}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                        <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                          <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                          <Typography fontSize={12} color="#9ca3af">
                            No Data
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((rec) => {
                      const d = rec.data || {};
                      const t = d.type || "Receive";
                      const style = TX_TYPE_STYLES[t] || TX_TYPE_STYLES.Receive;
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell sx={{ fontSize: 12.5, whiteSpace: "nowrap" }}>
                            {formatDate(d.date || rec.createdAt)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={t}
                              sx={{
                                height: 22,
                                fontSize: 11.5,
                                fontWeight: 500,
                                backgroundColor: style.bg,
                                color: style.color,
                                border: `1px solid ${style.border}`,
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                            {d.itemName || "-"}
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: 12, fontWeight: 600 }}>
                            {Number(d.quantity ?? 0)}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#3730a3" }}>{d.roomName || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#3730a3" }}>{d.toRoomName || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{d.reference || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12.5, color: "#6b7280" }}>{d.by || "-"}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Right-Side New Stock Transaction Drawer */}
        <Drawer
          anchor="right"
          open={drawerOpen}
          onClose={closeDrawer}
          PaperProps={{ sx: { width: { xs: "100%", sm: 440 }, p: 0 } }}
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
              New Stock Transaction
            </Typography>
            <IconButton size="small" onClick={closeDrawer} disabled={saving}>
              <Close fontSize="small" />
            </IconButton>
          </Box>

          <Box component="form" onSubmit={handleRecord} sx={{ p: 3 }}>
            <Stack spacing={2.25}>
              {/* Type & Date */}
              <Stack direction="row" spacing={1.5}>
                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Type
                  </Typography>
                  <FormControl fullWidth size="small" error={Boolean(formErrors.type)}>
                    <Select
                      value={form.type}
                      onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                    >
                      {TX_TYPES.map((t) => (
                        <MenuItem key={t} value={t}>
                          {t}
                        </MenuItem>
                      ))}
                    </Select>
                    {formErrors.type ? <FormHelperText>{formErrors.type}</FormHelperText> : null}
                  </FormControl>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    Date
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                  />
                </Box>
              </Stack>

              {/* Room */}
              <Box>
                <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                  <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                  {form.type === "Transfer" ? "From Room" : "Room"}
                </Typography>
                <FormControl fullWidth size="small" error={Boolean(formErrors.roomId)}>
                  <Select
                    displayEmpty
                    value={form.roomId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, roomId: e.target.value }));
                      if (formErrors.roomId) setFormErrors((prev) => ({ ...prev, roomId: undefined }));
                    }}
                    renderValue={(selected) => {
                      if (!selected) return "";
                      return rooms.find((r) => r._id === selected)?.name || selected;
                    }}
                  >
                    {rooms.length === 0 ? (
                      <MenuItem disabled value="">
                        <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                          <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                          <Typography fontSize={12.5}>No Data</Typography>
                        </Stack>
                      </MenuItem>
                    ) : (
                      rooms.map((r) => (
                        <MenuItem key={r._id} value={r._id}>
                          {r.name}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {formErrors.roomId ? <FormHelperText>{formErrors.roomId}</FormHelperText> : null}
                </FormControl>
              </Box>

              {/* To Room (only for Transfer) */}
              {form.type === "Transfer" ? (
                <Box>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    To Room
                  </Typography>
                  <FormControl fullWidth size="small" error={Boolean(formErrors.toRoomId)}>
                    <Select
                      displayEmpty
                      value={form.toRoomId}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, toRoomId: e.target.value }));
                        if (formErrors.toRoomId) setFormErrors((prev) => ({ ...prev, toRoomId: undefined }));
                      }}
                      renderValue={(selected) => {
                        if (!selected) return "";
                        return rooms.find((r) => r._id === selected)?.name || selected;
                      }}
                    >
                      {rooms.filter((r) => r._id !== form.roomId).length === 0 ? (
                        <MenuItem disabled value="">
                          <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                            <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                            <Typography fontSize={12.5}>No Data</Typography>
                          </Stack>
                        </MenuItem>
                      ) : (
                        rooms
                          .filter((r) => r._id !== form.roomId)
                          .map((r) => (
                            <MenuItem key={r._id} value={r._id}>
                              {r.name}
                            </MenuItem>
                          ))
                      )}
                    </Select>
                    {formErrors.toRoomId ? <FormHelperText>{formErrors.toRoomId}</FormHelperText> : null}
                  </FormControl>
                </Box>
              ) : null}

              {/* Item & Quantity */}
              <Stack direction="row" spacing={1.5}>
                <Box sx={{ flex: 2 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Item
                  </Typography>
                  <FormControl fullWidth size="small" error={Boolean(formErrors.itemId)}>
                    <Select
                      displayEmpty
                      value={form.itemId}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, itemId: e.target.value }));
                        if (formErrors.itemId) setFormErrors((prev) => ({ ...prev, itemId: undefined }));
                      }}
                      renderValue={(selected) => {
                        if (!selected) return "";
                        return items.find((i) => i._id === selected)?.name || selected;
                      }}
                    >
                      {items.length === 0 ? (
                        <MenuItem disabled value="">
                          <Stack alignItems="center" width="100%" py={2} spacing={0.5} color="#9ca3af">
                            <InboxOutlined sx={{ fontSize: 28, color: "#c7d2fe" }} />
                            <Typography fontSize={12.5}>No Data</Typography>
                          </Stack>
                        </MenuItem>
                      ) : (
                        items.map((i) => (
                          <MenuItem key={i._id} value={i._id}>
                            {i.name} {i.unit ? `(${i.unit})` : ""}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                    {formErrors.itemId ? <FormHelperText>{formErrors.itemId}</FormHelperText> : null}
                  </FormControl>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    Quantity
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    inputProps={{ min: 1, step: "any" }}
                    value={form.quantity}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, quantity: e.target.value }));
                      if (formErrors.quantity) setFormErrors((prev) => ({ ...prev, quantity: undefined }));
                    }}
                    error={Boolean(formErrors.quantity)}
                    helperText={formErrors.quantity}
                  />
                </Box>
              </Stack>

              {/* Reference */}
              <Box>
                <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                  Reference (supplier, recipient, voucher #)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  value={form.reference}
                  onChange={(e) => setForm((prev) => ({ ...prev, reference: e.target.value }))}
                />
              </Box>

              {/* Note */}
              <Box>
                <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                  Note
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                />
              </Box>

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
                  {saving ? "Recording..." : "Record"}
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