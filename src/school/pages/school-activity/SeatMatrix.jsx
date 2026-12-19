import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import GridViewIcon from "@mui/icons-material/GridView";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchSeatMatrix,
  saveSeatMatrixBulk,
  clearMessages,
  selectSeatMatrixState,
} from "../../../state/activitySeatMatrixSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
function SeatMatrix() {
  const dispatch = useDispatch();
  const { seatMatrixRows = [], stats, loading, submitLoading, error, successMsg } =
    useSelector(selectSeatMatrixState);

  const sessions = Array.isArray(stats?.sessions) ? stats.sessions : [];
  const defaultSession = stats?.currentSession || sessions[0] || "";

  const [session, setSession] = useState("");
  const [draftRows, setDraftRows] = useState([]);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const activeSession = session || defaultSession;

  const load = useCallback(
    (sess) => {
      dispatch(fetchSeatMatrix(sess ? { session: sess } : {}));
    },
    [dispatch]
  );

  useEffect(() => {
    load(activeSession);
  }, [load, activeSession]);

  useEffect(() => {
    setDraftRows(
      seatMatrixRows.map((r) => ({
        ...r,
        totalSeats: Number(r.totalSeats ?? 0),
        filled: Number(r.filled ?? 0),
      }))
    );
  }, [seatMatrixRows]);

  useEffect(() => {
    if (successMsg) {
      setToast({ open: true, severity: "success", text: successMsg });
      dispatch(clearMessages());
      load(activeSession);
    }
  }, [successMsg, dispatch, load, activeSession]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearMessages());
    }
  }, [error, dispatch]);

  const handleSeatChange = (idx, value) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setDraftRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, totalSeats: num } : row))
    );
  };

  const totals = useMemo(() => {
    const totalSeats = draftRows.reduce((s, r) => s + (Number(r.totalSeats) || 0), 0);
    const totalFilled = draftRows.reduce((s, r) => s + (Number(r.filled) || 0), 0);
    const totalAvailable = totalSeats - totalFilled;
    return { totalSeats, totalFilled, totalAvailable };
  }, [draftRows]);

  const handleSave = () => {
    if (!activeSession || !draftRows.length) return;
    dispatch(
      saveSeatMatrixBulk({
        session: activeSession,
        rows: draftRows.map((r) => ({
          className: r.className,
          section: r.section,
          totalSeats: Number(r.totalSeats) || 0,
          filled: Number(r.filled) || 0,
        })),
      })
    );
  };

  const getRowStatus = (total, filled) => {
    if (total === 0) return { label: "Not set", bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" };
    if (filled > total) return { label: "Overfilled", bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5" };
    if (filled === total) return { label: "Full", bg: "#fef3c7", color: "#b45309", border: "#fcd34d" };
    return { label: "Available", bg: "#dcfce7", color: "#15803d", border: "#86efac" };
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #ecfdf5 50%, #eef2ff 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: "4px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        {/* Emerald/Teal Header */}
        <Box
          sx={{
            px: { xs: 2, md: 3 },
            py: 1.75,
            background: "linear-gradient(90deg, #059669 0%, #10b981 55%, #0d9488 100%)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, color: "#ffffff" }}>
            <GridViewIcon />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, letterSpacing: 0.3 }}>
              Admission Seat Matrix
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap" }}>
            <FormControl size="small" sx={{ minWidth: 145 }}>
              <Select
                value={activeSession}
                onChange={(e) => setSession(e.target.value)}
                sx={{
                  borderRadius: "4px",
                  bgcolor: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                }}
              >
                {sessions.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={submitLoading || loading || draftRows.length === 0}
              onClick={handleSave}
              sx={{
                borderRadius: "4px",
                px: 2.5,
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #f59e0b, #f97316 50%, #ec4899)",
                color: "#ffffff",
                boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                "&:hover": { background: "linear-gradient(135deg, #f97316, #ea580c 50%, #db2777)" },
                "&.Mui-disabled": { background: "#e5e7eb", color: "#9ca3af", boxShadow: "none" },
              }}
            >
              {submitLoading ? "Saving..." : "Save"}
            </Button>
          </Box>
        </Box>

        <Box sx={{ p: { xs: 2, md: 3 } }}>
          {/* 3 Summary Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 2,
              mb: 2,
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                borderLeft: "4px solid #10b981",
                bgcolor: "#ffffff",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", letterSpacing: 0.5 }}>
                TOTAL SEATS
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#059669", mt: 0.5 }}>
                {totals.totalSeats}
              </Typography>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                borderLeft: "4px solid #2563eb",
                bgcolor: "#ffffff",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", letterSpacing: 0.5 }}>
                SEATS FILLED
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#2563eb", mt: 0.5 }}>
                {totals.totalFilled}
              </Typography>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                borderLeft: `4px solid ${totals.totalAvailable < 0 ? "#dc2626" : "#16a34a"}`,
                bgcolor: "#ffffff",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", letterSpacing: 0.5 }}>
                SEATS AVAILABLE
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: totals.totalAvailable < 0 ? "#dc2626" : "#16a34a",
                  mt: 0.5,
                }}
              >
                {totals.totalAvailable}
              </Typography>
            </Paper>
          </Box>

          {/* Info Note */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 2, color: "#64748b" }}>
            <InfoOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              Set the total seats per class/section, then Save. &ldquo;Filled&rdquo; reflects currently-studying students enrolled in this session; &ldquo;Available&rdquo; updates live as you edit.
            </Typography>
          </Box>

          {/* Matrix Table */}
          <TableContainer
            sx={{
              borderRadius: "4px",
              border: "1px solid #e2e8f0",
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow
                  sx={{
                    background: "linear-gradient(90deg, #059669, #0d9488, #2563eb)",
                    "& th": {
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      py: 1.35,
                      borderBottom: "none",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell>#</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Section</TableCell>
                  <TableCell>Total Seats</TableCell>
                  <TableCell align="center">Filled</TableCell>
                  <TableCell align="center">Available</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {draftRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading ? "Loading seat matrix..." : "No classes or sections found"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  draftRows.map((row, idx) => {
                    const available = (Number(row.totalSeats) || 0) - (Number(row.filled) || 0);
                    const st = getRowStatus(Number(row.totalSeats) || 0, Number(row.filled) || 0);
                    return (
                      <TableRow
                        key={row._id || `${row.className}-${row.section}-${idx}`}
                        hover
                        sx={{
                          bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                          "&:hover": { bgcolor: "#fff7ed" },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 800, color: "#0f172a" }}>{row.className}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.section}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: "#fff7ed",
                              color: "#ea580c",
                              border: "1px solid #bfdbfe",
                              borderRadius: "2px",
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            type="number"
                            size="small"
                            inputProps={{ min: 0 }}
                            value={row.totalSeats}
                            onChange={(e) => handleSeatChange(idx, e.target.value)}
                            sx={{
                              width: 110,
                              "& .MuiOutlinedInput-root": { borderRadius: "3px", bgcolor: "#ffffff" },
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={row.filled}
                            size="small"
                            sx={{ fontWeight: 700, bgcolor: "#dbeafe", color: "#1d4ed8", minWidth: 38 }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={available}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              minWidth: 38,
                              bgcolor: available < 0 ? "#fee2e2" : "#dcfce7",
                              color: available < 0 ? "#dc2626" : "#15803d",
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={st.label}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: st.bg,
                              color: st.color,
                              border: `1px solid ${st.border}`,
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
        </Box>
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Wrap page in the shared School Activity theme: small fonts, tight corners, colourful + smooth.
export default function SeatMatrixPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <SeatMatrix {...props} />
    </ThemeProvider>
  );
}
