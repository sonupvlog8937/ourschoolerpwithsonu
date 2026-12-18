import React, { useEffect } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Link as MuiLink,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  CalendarTodayOutlined,
  HighlightOffOutlined,
  HomeOutlined,
  InboxOutlined,
  LocalOfferOutlined,
  ShowChartOutlined,
  WarningAmberOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import { clearStoreRoomNotice, fetchStoreRoomDashboard } from "../../../state/storeRoomSlice";

const TX_TYPE_STYLES = {
  Receive: { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" },
  Issue: { bg: "#fff7ed", color: "#ea580c", border: "#fed7aa" },
  Transfer: { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe" },
  Adjustment: { bg: "#faf5ff", color: "#9333ea", border: "#e9d5ff" },
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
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

export default function Dashboard() {
  const dispatch = useDispatch();
  const { dashboardData, loadingDashboard, error, success } = useSelector((state) => state.storeRoom);

  useEffect(() => {
    dispatch(fetchStoreRoomDashboard());
  }, [dispatch]);

  const kpis = dashboardData?.kpis || {};
  const txByType = dashboardData?.transactionsByType || {};
  const stockByRoom = dashboardData?.stockByRoom || [];
  const lowStockTop = dashboardData?.lowStockTop || [];
  const recentTransactions = dashboardData?.recentTransactions || [];

  const kpiCards = [
    {
      label: "Active Rooms",
      value: kpis.activeRooms ?? 0,
      icon: <HomeOutlined sx={{ fontSize: 20 }} />,
      bg: "#eff6ff",
      color: "#3b82f6",
    },
    {
      label: "Active Items",
      value: kpis.activeItems ?? 0,
      icon: <LocalOfferOutlined sx={{ fontSize: 20 }} />,
      bg: "#faf5ff",
      color: "#9333ea",
    },
    {
      label: "Low Stock",
      value: kpis.lowStock ?? 0,
      icon: <WarningAmberOutlined sx={{ fontSize: 20 }} />,
      bg: "#fffbeb",
      color: "#f59e0b",
    },
    {
      label: "Out of Stock",
      value: kpis.outOfStock ?? 0,
      icon: <HighlightOffOutlined sx={{ fontSize: 20 }} />,
      bg: "#fef2f2",
      color: "#ef4444",
    },
    {
      label: "Today's Txns",
      value: kpis.todaysTxns ?? 0,
      icon: <CalendarTodayOutlined sx={{ fontSize: 17 }} />,
      bg: "#f0fdf4",
      color: "#16a34a",
    },
    {
      label: "Txns (30d)",
      value: kpis.txns30d ?? 0,
      icon: <ShowChartOutlined sx={{ fontSize: 20 }} />,
      bg: "#ecfeff",
      color: "#06b6d4",
    },
  ];

  return (
    <ThemeProvider theme={accountUi}>
      <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)", minHeight: "calc(100vh - 64px)" }}>
        {/* Breadcrumb */}
        <Breadcrumbs separator="/" aria-label="breadcrumb" sx={{ mb: 1.5, fontSize: 12.5, color: "text.secondary" }}>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/dashboard">
            Home
          </MuiLink>
          <Typography color="text.secondary" fontSize={12.5}>
            Store &amp; Inventory
          </Typography>
          <Typography color="text.primary" fontWeight={600} fontSize={12.5}>
            Store Room
          </Typography>
        </Breadcrumbs>

        <Typography sx={{ fontSize: 16, fontWeight: 700, color: "#4f46e5", mb: 2.25 }}>
          Store Room Dashboard
        </Typography>

        {loadingDashboard && !dashboardData ? (
          <Box sx={{ display: "grid", placeItems: "center", minHeight: 280 }}>
            <CircularProgress size={30} />
          </Box>
        ) : (
          <Stack spacing={2.25}>
            {/* 6 KPI Cards */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                gap: 2,
              }}
            >
              {kpiCards.map((card) => (
                <Card
                  key={card.label}
                  elevation={0}
                  sx={{
                    border: "1px solid #e0e7ff", "&&": { borderTop: `3px solid ${card.color}` },
                    borderRadius: 1,
                    backgroundColor: card.bg,
                  }}
                >
                  <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", alignItems: "center", gap: 1.75 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 1,
                        backgroundColor: "#fff",
                        color: card.color,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      {card.icon}
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: 18, fontWeight: 700, color: card.color, lineHeight: 1.2 }}>
                        {card.value}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "#6b7280", mt: 0.25 }}>
                        {card.label}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>

            {/* Transactions by Type (last 30 days) */}
            <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
              <CardContent sx={{ p: 2.25 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1f2937", mb: 2 }}>
                  Transactions by Type (last 30 days)
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                    gap: 2,
                  }}
                >
                  {["Receive", "Issue", "Transfer", "Adjustment"].map((type) => {
                    const style = TX_TYPE_STYLES[type];
                    const stats = txByType[type] || { count: 0, qty: 0 };
                    return (
                      <Box
                        key={type}
                        sx={{
                          border: "1px solid #e0e7ff",
                          borderRadius: 1,
                          px: 2,
                          py: 1.5,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Chip
                          size="small"
                          label={type}
                          sx={{
                            height: 24,
                            fontSize: 12,
                            fontWeight: 500,
                            borderRadius: 1,
                            backgroundColor: style.bg,
                            color: style.color,
                            border: `1px solid ${style.border}`,
                          }}
                        />
                        <Box sx={{ textAlign: "right" }}>
                          <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>
                            {stats.count ?? 0}
                          </Typography>
                          <Typography sx={{ fontSize: 11.5, color: "#9ca3af" }}>
                            qty {stats.qty ?? 0}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </CardContent>
            </Card>

            {/* Stock by Room & Low Stock */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2,
              }}
            >
              {/* Stock by Room */}
              <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
                <CardContent sx={{ p: 2.25 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1f2937", mb: 2 }}>
                    Stock by Room
                  </Typography>
                  {stockByRoom.length === 0 ? (
                    <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 5, color: "#9ca3af" }}>
                      <InboxOutlined sx={{ fontSize: 40, color: "#c7d2fe" }} />
                      <Typography fontSize={12.5} color="#9ca3af">
                        No stock yet
                      </Typography>
                    </Stack>
                  ) : (
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Room</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12.5 }}>Items</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12.5 }}>Total Qty</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {stockByRoom.map((room) => (
                          <TableRow key={room.roomName} hover>
                            <TableCell sx={{ fontSize: 12 }}>{room.roomName}</TableCell>
                            <TableCell align="right" sx={{ fontSize: 12 }}>{room.itemCount}</TableCell>
                            <TableCell align="right" sx={{ fontSize: 12, fontWeight: 600 }}>{room.totalQty}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              {/* Low Stock */}
              <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
                <CardContent sx={{ p: 2.25 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1f2937" }}>
                      Low Stock (top {lowStockTop.length})
                    </Typography>
                    <MuiLink
                      component={RouterLink}
                      to="/school/store/current-stock"
                      underline="hover"
                      sx={{ fontSize: 12.5, color: "#6b7280" }}
                    >
                      View all
                    </MuiLink>
                  </Stack>
                  {lowStockTop.length === 0 ? (
                    <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 5, color: "#9ca3af" }}>
                      <InboxOutlined sx={{ fontSize: 40, color: "#c7d2fe" }} />
                      <Typography fontSize={12.5} color="#9ca3af">
                        All good — no low-stock items
                      </Typography>
                    </Stack>
                  ) : (
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Item</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Room</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12.5 }}>Qty</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {lowStockTop.map((item) => (
                          <TableRow key={item._id} hover>
                            <TableCell sx={{ fontSize: 12 }}>{item.itemName}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#6b7280" }}>{item.roomName}</TableCell>
                            <TableCell align="right" sx={{ fontSize: 12, fontWeight: 600, color: "#d97706" }}>
                              {item.quantity} / {item.minStock}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </Box>

            {/* Recent Transactions */}
            <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
              <CardContent sx={{ p: 2.25 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1f2937" }}>
                    Recent Transactions
                  </Typography>
                  <MuiLink
                    component={RouterLink}
                    to="/school/store/transactions"
                    underline="hover"
                    sx={{ fontSize: 12.5, color: "#6b7280" }}
                  >
                    View all
                  </MuiLink>
                </Stack>
                {recentTransactions.length === 0 ? (
                  <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 5, color: "#9ca3af" }}>
                    <InboxOutlined sx={{ fontSize: 40, color: "#c7d2fe" }} />
                    <Typography fontSize={12.5} color="#9ca3af">
                      No recent transactions
                    </Typography>
                  </Stack>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                        <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Type</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Item</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Room</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12.5 }}>Qty</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 12.5 }}>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentTransactions.map((tx) => {
                        const style = TX_TYPE_STYLES[tx.type] || TX_TYPE_STYLES.Receive;
                        return (
                          <TableRow key={tx._id} hover>
                            <TableCell>
                              <Chip
                                size="small"
                                label={tx.type}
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
                            <TableCell sx={{ fontSize: 12 }}>{tx.itemName}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#6b7280" }}>{tx.roomName}</TableCell>
                            <TableCell align="right" sx={{ fontSize: 12, fontWeight: 600 }}>{tx.quantity}</TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: "#6b7280" }}>{formatDateTime(tx.date)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </Stack>
        )}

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