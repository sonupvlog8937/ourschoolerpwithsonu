import React, { useEffect, useState } from "react";
import {
  Alert, Box, Breadcrumbs, Button, Card, CardContent, Chip, CircularProgress, InputAdornment,
  LinearProgress, Link as MuiLink, Popover, Snackbar, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { ErrorOutline, InboxOutlined, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import { clearLeaveNotice, fetchLeave, initializeStaffBalances } from "../../../state/leaveSlice";

const HEADER = "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)";
const ACTION = "linear-gradient(90deg, #f05a28, #db2777)";

const actionSx = {
  backgroundImage: ACTION,
  textTransform: "none",
  fontWeight: 600,
  fontSize: 12,
  borderRadius: "3px",
  boxShadow: "none",
  "&:hover": { backgroundImage: ACTION, filter: "brightness(1.08)" },
  "&.Mui-disabled": { opacity: 0.6, color: "#fff" },
};

const headCell = { color: "#fff", fontWeight: 600, fontSize: 12, py: 1, whiteSpace: "nowrap" };

export default function StaffLeaveBalance() {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.leave);
  const [confirmAnchor, setConfirmAnchor] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchLeave("staff-balance"));
  }, [dispatch]);

  const handleConfirmInitialize = () => {
    setConfirmAnchor(null);
    dispatch(initializeStaffBalances());
  };

  const list = records || [];
  const q = search.trim().toLowerCase();
  const rows = q
    ? list.filter((r) => `${r.data?.staffName || ""} ${r.data?.leaveTypeName || ""}`.toLowerCase().includes(q))
    : list;

  const sum = (key) => rows.reduce((total, r) => total + Number(r.data?.[key] || 0), 0);
  const cards = [
    { label: "Staff", value: new Set(rows.map((r) => r.data?.staffName).filter(Boolean)).size, color: "#7c3aed" },
    { label: "Total allowed", value: sum("totalAllowed"), color: "#0284c7" },
    { label: "Used", value: sum("used"), color: "#ea580c" },
    { label: "Remaining", value: sum("remaining"), color: "#15803d" },
  ];

  const emptyRow = (content) => (
    <TableRow>
      <TableCell colSpan={5} align="center" sx={{ py: 5 }}>{content}</TableCell>
    </TableRow>
  );

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, minHeight: "100%", background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)" }}>
      <Breadcrumbs sx={{ mb: 1.5, fontSize: 12 }}>
        <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school">Home</MuiLink>
        <Typography color="#4f46e5" fontWeight={600} fontSize={12}>Staff Leave Balance</Typography>
      </Breadcrumbs>

      {/* Summary */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 1.25, mb: 1.5 }}>
        {cards.map((c) => (
          <Box key={c.label} sx={{ bgcolor: c.color, color: "#fff", borderRadius: "3px", px: 1.75, py: 1.25 }}>
            <Typography fontSize={11.5}>{c.label}</Typography>
            <Typography fontSize={18} fontWeight={700}>{c.value}</Typography>
          </Box>
        ))}
      </Box>

      <Card sx={{ borderRadius: "4px", borderTop: "3px solid #7c3aed", boxShadow: "0 4px 18px rgba(79,70,229,0.08)" }}>
        <CardContent sx={{ p: { xs: 1.5, md: 2 } }}>
          <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center" mb={1.5}>
            <Typography sx={{ color: "#3730a3", fontWeight: 700, fontSize: 15, mr: "auto" }}>
              Staff Leave Balance
            </Typography>
            <TextField
              size="small"
              placeholder="Search staff / leave type"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ width: { xs: "100%", sm: 230 }, "& .MuiOutlinedInput-root": { fontSize: 12.5, borderRadius: "3px" } }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end"><Search sx={{ fontSize: 16, color: "#7c3aed" }} /></InputAdornment>
                ),
              }}
            />
            <Button variant="contained" disabled={saving} onClick={(e) => setConfirmAnchor(e.currentTarget)} sx={actionSx}>
              {saving ? "Initializing..." : "Initialize Balances"}
            </Button>
          </Stack>

          <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: "3px", maxHeight: "60vh" }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow sx={{ backgroundImage: HEADER }}>
                  {["Staff Name", "Leave Type", "Total Allowed", "Used", "Remaining"].map((h) => (
                    <TableCell key={h} sx={{ ...headCell, bgcolor: "#4f46e5" }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading
                  ? emptyRow(<CircularProgress size={26} />)
                  : rows.length === 0
                  ? emptyRow(
                      <Stack alignItems="center" spacing={0.75} color="#818cf8">
                        <InboxOutlined sx={{ fontSize: 36 }} />
                        <Typography fontSize={12.5}>
                          {q ? "No match found. Try another name." : "No balances yet. Click Initialize Balances."}
                        </Typography>
                      </Stack>
                    )
                  : rows.map((row) => {
                      const d = row.data || {};
                      const total = Number(d.totalAllowed || 0);
                      const remaining = Number(d.remaining || 0);
                      const percent = total > 0 ? Math.min(100, Math.max(0, (remaining / total) * 100)) : 0;
                      const color = percent > 50 ? "#15803d" : percent > 20 ? "#d97706" : "#e11d48";
                      return (
                        <TableRow
                          key={row._id}
                          hover
                          sx={{
                            "& td": { fontSize: 12, py: 0.9 },
                            "&:nth-of-type(even)": { bgcolor: "#f5f3ff" },
                          }}
                        >
                          <TableCell sx={{ fontWeight: 600 }}>{d.staffName || "-"}</TableCell>
                          <TableCell>
                            <Chip size="small" label={d.leaveTypeName || "-"} sx={{ height: 20, fontSize: 11, borderRadius: "3px", bgcolor: "#e0e7ff", color: "#3730a3" }} />
                          </TableCell>
                          <TableCell>{d.totalAllowed ?? 0}</TableCell>
                          <TableCell sx={{ color: "#ea580c", fontWeight: 600 }}>{d.used ?? 0}</TableCell>
                          <TableCell sx={{ minWidth: 120 }}>
                            <Typography fontSize={12} fontWeight={700} color={color}>{d.remaining ?? 0}</Typography>
                            <LinearProgress
                              variant="determinate"
                              value={percent}
                              sx={{ height: 4, borderRadius: "2px", bgcolor: "#e5e7eb", "& .MuiLinearProgress-bar": { bgcolor: color } }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Popover
        open={Boolean(confirmAnchor)}
        anchorEl={confirmAnchor}
        onClose={() => setConfirmAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { borderRadius: "4px", borderTop: "3px solid #f59e0b" } }}
      >
        <Box sx={{ p: 2, maxWidth: 300 }}>
          <Stack direction="row" spacing={1} alignItems="flex-start" mb={1.5}>
            <ErrorOutline sx={{ fontSize: 18, color: "#f59e0b" }} />
            <Typography fontSize={12.5}>This will initialize leave balances for all staff. Continue?</Typography>
          </Stack>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button size="small" variant="outlined" onClick={() => setConfirmAnchor(null)} sx={{ textTransform: "none", fontSize: 12, borderRadius: "3px" }}>
              Cancel
            </Button>
            <Button size="small" variant="contained" onClick={handleConfirmInitialize} sx={actionSx}>
              OK
            </Button>
          </Stack>
        </Box>
      </Popover>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearLeaveNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity={error ? "error" : "success"} variant="filled" onClose={() => dispatch(clearLeaveNotice())}>
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}