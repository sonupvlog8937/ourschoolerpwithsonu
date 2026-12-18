import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  IconButton,
  InputAdornment,
  Link as MuiLink,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { InboxOutlined, Refresh, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import { clearStoreRoomNotice, fetchCurrentStock } from "../../../state/storeRoomSlice";

const PRIMARY_ORANGE = "#f05a28";

const STATUS_STYLES = {
  "In Stock": { bg: "#ecfdf5", color: "#16a34a", border: "#a7f3d0" },
  "Low Stock": { bg: "#fffbeb", color: "#d97706", border: "#fde68a" },
  "Out of Stock": { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" },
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

export default function CurrentStock() {
  const dispatch = useDispatch();
  const { records, stockRooms, loading, error, success } = useSelector((state) => state.storeRoom);

  const [search, setSearch] = useState("");
  const [room, setRoom] = useState("");
  const [lowOnly, setLowOnly] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchCurrentStock({ search, room, lowOnly }));
    }, 200);
    return () => clearTimeout(timer);
  }, [dispatch, search, room, lowOnly]);

  const handleRefresh = () => {
    dispatch(fetchCurrentStock({ search, room, lowOnly }));
  };

  const rooms = stockRooms || [];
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
            Current Stock
          </Typography>
        </Breadcrumbs>

        <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            {/* Header & Toolbar */}
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
              gap={1.5}
              sx={{ mb: 2.5 }}
            >
              <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#1f2937" }}>
                Current Stock
              </Typography>

              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search item / code / room"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  sx={{ width: { xs: "100%", sm: 215 }, "& .MuiOutlinedInput-root": { height: 34, fontSize: 12 } }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Search sx={{ fontSize: 16, color: "#9ca3af" }} />
                      </InputAdornment>
                    ),
                  }}
                />

                <FormControl size="small" sx={{ minWidth: 165 }}>
                  <Select
                    displayEmpty
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    sx={{ height: 34, fontSize: 12 }}
                    renderValue={(selected) => {
                      if (!selected) {
                        return (
                          <Typography color="#9ca3af" fontSize={12}>
                            All rooms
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
                          All rooms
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

                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Switch
                    size="small"
                    checked={lowOnly}
                    onChange={(e) => setLowOnly(e.target.checked)}
                    sx={{
                      "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                        backgroundColor: PRIMARY_ORANGE,
                        opacity: 1,
                      },
                    }}
                  />
                  <Typography fontSize={12} color="#3730a3">
                    Low only
                  </Typography>
                </Stack>

                <Tooltip title="Refresh">
                  <IconButton
                    size="small"
                    onClick={handleRefresh}
                    disabled={loading}
                    sx={{
                      height: 34,
                      width: 34,
                      border: "1px solid #c7d2fe",
                      borderRadius: 1,
                      color: "#3730a3",
                    }}
                  >
                    <Refresh sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>

            {/* Table */}
            <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                    {["Room", "Item", "Code", "Quantity", "Unit", "Min Stock", "Status"].map((col) => (
                      <TableCell
                        key={col}
                        align={col === "Quantity" || col === "Min Stock" ? "right" : "left"}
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
                      <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : rows.length === 0 ? (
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
                    rows.map((rec) => {
                      const st = rec.stockStatus || "In Stock";
                      const stStyle = STATUS_STYLES[st] || STATUS_STYLES["In Stock"];
                      return (
                        <TableRow key={rec._id} hover>
                          <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                            {rec.roomName || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#1f2937" }}>{rec.itemName || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{rec.code || "-"}</TableCell>
                          <TableCell align="right" sx={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>
                            {Number(rec.quantity ?? 0)}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{rec.unit || "-"}</TableCell>
                          <TableCell align="right" sx={{ fontSize: 12, color: "#4b5563" }}>
                            {Number(rec.minStock ?? 0)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={st}
                              sx={{
                                height: 22,
                                fontSize: 11.5,
                                fontWeight: 500,
                                backgroundColor: stStyle.bg,
                                color: stStyle.color,
                                border: `1px solid ${stStyle.border}`,
                              }}
                            />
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