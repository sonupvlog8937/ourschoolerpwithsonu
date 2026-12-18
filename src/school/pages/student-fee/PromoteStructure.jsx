import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, Card, Checkbox, Chip, CircularProgress, Dialog,
  DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, IconButton,
  MenuItem, Snackbar, Stack, Switch, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import {
  ArrowForward, AutoAwesome, CalendarMonth, CheckCircleOutline, Close,
  DateRange, History, Inbox, KeyboardArrowDown, Layers, Percent, Refresh,
  RocketLaunch, TableChart, WarningAmber,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  executePromoteFeeStructureThunk,
  fetchPromoteFeeStructureHistoryThunk,
  fetchStudentFeeOptions,
  previewPromoteFeeStructureThunk,
} from "../../../state/studentFeeSlice";

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const compactSelectSx = (focusColor = "#4f46e5") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "6px",
    fontSize: "11.5px",
    bgcolor: "#fff",
    height: 36,
    "& .MuiSelect-select": { py: "6px", px: "11px", fontSize: "11.5px" },
    "& input": { py: "6px", px: "10px", fontSize: "11.5px" },
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: focusColor },
    "&.Mui-focused fieldset": { borderColor: focusColor, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${focusColor}18` },
  },
});

export default function PromoteStructure() {
  const dispatch = useDispatch();
  const {
    options,
    promoteStructurePreview,
    promoteStructurePreviewLoading,
    promoteStructureRunning,
    promoteStructureHistory,
    promoteStructureHistoryLoading,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const sessionOptions = useMemo(() => options?.sessions || [], [options]);

  const [fromSession, setFromSession] = useState("");
  const [toSession, setToSession] = useState("");
  const [includeTerms, setIncludeTerms] = useState(true);
  const [includeGroups, setIncludeGroups] = useState(true);
  const [includeSchedules, setIncludeSchedules] = useState(true);
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [percentageHike, setPercentageHike] = useState("0");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!options) dispatch(fetchStudentFeeOptions());
    dispatch(fetchPromoteFeeStructureHistoryThunk());
  }, [dispatch, options]);

  // Fetch live DB preview whenever both sessions are chosen
  useEffect(() => {
    if (fromSession && toSession) {
      dispatch(previewPromoteFeeStructureThunk({ fromSession, toSession }));
    }
  }, [dispatch, fromSession, toSession]);

  const sameSession = Boolean(fromSession && toSession && fromSession.toLowerCase() === toSession.toLowerCase());
  const preview = fromSession && toSession ? promoteStructurePreview : null;
  const sourceTotal = preview?.source?.totalItems || 0;

  const canSubmit =
    Boolean(fromSession && toSession) &&
    !sameSession &&
    (includeTerms || includeGroups || includeSchedules) &&
    !promoteStructureRunning;

  const handleOpenConfirm = (e) => {
    if (e) e.preventDefault();
    if (!canSubmit) return;
    setConfirmOpen(true);
  };

  const handleExecutePromote = async () => {
    const res = await dispatch(
      executePromoteFeeStructureThunk({
        fromSession,
        toSession,
        includeTerms,
        includeGroups,
        includeSchedules,
        overwriteExisting,
        percentageHike: Number(percentageHike) || 0,
      })
    );
    setConfirmOpen(false);
    if (!res.error) {
      dispatch(previewPromoteFeeStructureThunk({ fromSession, toSession }));
      dispatch(fetchPromoteFeeStructureHistoryThunk());
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        background:
          "radial-gradient(circle at 8% 5%, rgba(99,102,241,0.10), transparent 36%), radial-gradient(circle at 92% 6%, rgba(249,115,22,0.10), transparent 34%), radial-gradient(circle at 50% 95%, rgba(16,185,129,0.08), transparent 40%), #f5f7fc",
      }}
    >
      {/* ═══ 1. VIBRANT MULTI-COLORFUL HERO HEADER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.6,
          borderRadius: "10px",
          overflow: "hidden",
          background: "linear-gradient(120deg, #4f46e5 0%, #7c3aed 38%, #ec4899 74%, #f97316 100%)",
          color: "#fff",
          boxShadow: "0 8px 24px rgba(79,70,229,0.20)",
        }}
      >
        <Box sx={{ px: 2, py: 1.35 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
          >
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: "9px",
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.32)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <RocketLaunch sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "14px", fontWeight: 800, letterSpacing: "0.03em" }}>
                    PROMOTE FEE STRUCTURE
                  </Typography>
                  <Chip
                    size="small"
                    label={`${sessionOptions.length} DB Session(s)`}
                    sx={{ height: 19, fontSize: "9.8px", fontWeight: 800, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10.5px", color: "rgba(255,255,255,0.88)", mt: 0.15 }}>
                  Carry forward Fee Terms, Class Fee Groups &amp; Class-wise Fee Schedules cleanly from one academic session to the next with auto-shifted dates.
                </Typography>
              </Box>
            </Stack>

            <Button
              size="small"
              variant="contained"
              startIcon={<Refresh sx={{ fontSize: 14 }} />}
              onClick={() => {
                dispatch(fetchStudentFeeOptions());
                dispatch(fetchPromoteFeeStructureHistoryThunk());
                if (fromSession && toSession) {
                  dispatch(previewPromoteFeeStructureThunk({ fromSession, toSession }));
                }
              }}
              sx={{
                height: 30,
                px: 1.3,
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "6px",
                bgcolor: "rgba(255,255,255,0.20)",
                border: "1px solid rgba(255,255,255,0.35)",
                boxShadow: "none",
                "&:hover": { bgcolor: "rgba(255,255,255,0.30)", boxShadow: "none" },
              }}
            >
              Refresh
            </Button>
          </Stack>
        </Box>
      </Card>

      {/* ═══ 2. PRIMARY PROMOTION CARD (Exact From Session | To Session | Submit) ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.6,
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg, #f97316, #ec4899, #7c3aed, #06b6d4)" }} />
        <Box component="form" onSubmit={handleOpenConfirm} sx={{ p: 2 }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={4}>
              <Typography sx={{ fontSize: "10.2px", fontWeight: 700, color: "#4f46e5", mb: 0.45, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                From Session
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={fromSession}
                onChange={(e) => setFromSession(e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>From Session</span>,
                }}
                sx={compactSelectSx("#4f46e5")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>Select From Session</MenuItem>
                {sessionOptions.map((s) => (
                  <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.2px" }}>
                    {s.label} {s.isCurrent ? "★ (Current)" : ""}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <Typography sx={{ fontSize: "10.2px", fontWeight: 700, color: "#0d9488", mb: 0.45, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                To Session
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={toSession}
                onChange={(e) => setToSession(e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>To Session</span>,
                }}
                sx={compactSelectSx("#0d9488")}
              >
                <MenuItem value="" sx={{ fontSize: "11px" }}>Select To Session</MenuItem>
                {sessionOptions.map((s) => (
                  <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11.2px" }}>
                    {s.label} {s.isCurrent ? "★ (Current)" : ""}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={4} sx={{ mt: { xs: 0.5, md: 2.3 } }}>
              <Button
                type="submit"
                fullWidth
                size="small"
                variant="contained"
                disabled={!canSubmit}
                startIcon={promoteStructureRunning ? <CircularProgress size={13} color="inherit" /> : <RocketLaunch sx={{ fontSize: 15 }} />}
                sx={{
                  height: 36,
                  fontSize: "12px",
                  fontWeight: 800,
                  textTransform: "none",
                  borderRadius: "6px",
                  background: canSubmit
                    ? "linear-gradient(135deg, #f97316 0%, #ea580c 55%, #dc2626 100%)"
                    : undefined,
                  boxShadow: canSubmit ? "0 4px 12px rgba(249,115,22,0.32)" : "none",
                  "&:hover": {
                    background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)",
                  },
                }}
              >
                Submit
              </Button>
            </Grid>
          </Grid>

          {/* Compact Smart Options Strip */}
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            sx={{
              mt: 1.5,
              pt: 1.2,
              borderTop: "1px dashed #e2e8f0",
            }}
          >
            <Stack direction="row" spacing={0.5} alignItems="center">
              <AutoAwesome sx={{ fontSize: 13, color: "#7c3aed" }} />
              <Typography sx={{ fontSize: "10.3px", fontWeight: 800, color: "#475569" }}>
                Include:
              </Typography>
            </Stack>

            <FormControlLabel
              control={<Checkbox size="small" checked={includeTerms} onChange={(e) => setIncludeTerms(e.target.checked)} sx={{ p: 0.3, color: "#0284c7", "&.Mui-checked": { color: "#0284c7" } }} />}
              label={<Typography sx={{ fontSize: "10.8px", fontWeight: 700, color: "#334155" }}>Fee Terms</Typography>}
              sx={{ m: 0 }}
            />
            <FormControlLabel
              control={<Checkbox size="small" checked={includeGroups} onChange={(e) => setIncludeGroups(e.target.checked)} sx={{ p: 0.3, color: "#7c3aed", "&.Mui-checked": { color: "#7c3aed" } }} />}
              label={<Typography sx={{ fontSize: "10.8px", fontWeight: 700, color: "#334155" }}>Fee Groups</Typography>}
              sx={{ m: 0 }}
            />
            <FormControlLabel
              control={<Checkbox size="small" checked={includeSchedules} onChange={(e) => setIncludeSchedules(e.target.checked)} sx={{ p: 0.3, color: "#059669", "&.Mui-checked": { color: "#059669" } }} />}
              label={<Typography sx={{ fontSize: "10.8px", fontWeight: 700, color: "#334155" }}>Class Schedules</Typography>}
              sx={{ m: 0 }}
            />

            <Stack direction="row" spacing={0.6} alignItems="center" sx={{ ml: { sm: "auto" } }}>
              <Percent sx={{ fontSize: 13, color: "#ea580c" }} />
              <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>Fee Hike %:</Typography>
              <TextField
                size="small"
                type="number"
                value={percentageHike}
                onChange={(e) => setPercentageHike(e.target.value)}
                inputProps={{ min: -50, max: 200, step: 1 }}
                sx={{
                  width: 68,
                  "& .MuiOutlinedInput-root": {
                    height: 27,
                    fontSize: "11px",
                    borderRadius: "5px",
                    "& input": { py: "3px", px: "7px", fontSize: "11px", textAlign: "center" },
                  },
                }}
              />
            </Stack>

            <FormControlLabel
              control={<Switch size="small" checked={overwriteExisting} onChange={(e) => setOverwriteExisting(e.target.checked)} />}
              label={<Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>Overwrite Existing</Typography>}
              sx={{ m: 0 }}
            />
          </Stack>

          {sameSession && (
            <Alert severity="warning" sx={{ mt: 1.3, py: 0.3, fontSize: "11px", borderRadius: "6px" }}>
              From Session and To Session must be different.
            </Alert>
          )}
        </Box>
      </Card>

      {/* ═══ 3. LIVE DB SESSION PREVIEW CARDS ═══ */}
      {fromSession && toSession && !sameSession && (
        <Card
          elevation={0}
          sx={{
            mb: 1.6,
            p: 1.6,
            borderRadius: "8px",
            border: "1px solid #c7d2fe",
            background: "linear-gradient(135deg, #ffffff 0%, #f5f3ff 55%, #ecfeff 100%)",
            boxShadow: "0 4px 16px rgba(79,70,229,0.06)",
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={0.8} sx={{ mb: 1.2 }}>
            <Stack direction="row" spacing={0.8} alignItems="center">
              <Chip size="small" label={fromSession} sx={{ height: 22, fontSize: "10.5px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca" }} />
              <ArrowForward sx={{ fontSize: 15, color: "#ec4899" }} />
              <Chip size="small" label={toSession} sx={{ height: 22, fontSize: "10.5px", fontWeight: 800, bgcolor: "#dcfce7", color: "#15803d" }} />
              <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1e293b" }}>
                Live Structure Preview
              </Typography>
            </Stack>
            {preview?.source?.classes?.length > 0 && (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {preview.source.classes.slice(0, 8).map((cls) => (
                  <Chip key={cls} size="small" label={cls} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                ))}
                {preview.source.classes.length > 8 && (
                  <Chip size="small" label={`+${preview.source.classes.length - 8} more`} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#475569" }} />
                )}
              </Stack>
            )}
          </Stack>

          {promoteStructurePreviewLoading ? (
            <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 1.5 }}>
              <CircularProgress size={18} />
              <Typography sx={{ fontSize: "11px", color: "#64748b" }}>Scanning source &amp; target sessions...</Typography>
            </Stack>
          ) : preview ? (
            <>
              <Grid container spacing={1.2}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ p: 1.25, borderRadius: "7px", bgcolor: "#fff", border: "1px solid #bae6fd", borderTop: "3px solid #0284c7" }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={0.6} alignItems="center">
                        <CalendarMonth sx={{ fontSize: 16, color: "#0284c7" }} />
                        <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#0c4a6e" }}>Fee Terms</Typography>
                      </Stack>
                      <Chip size="small" label={includeTerms ? "Included" : "Skipped"} sx={{ height: 18, fontSize: "9.5px", fontWeight: 700, bgcolor: includeTerms ? "#e0f2fe" : "#f1f5f9", color: includeTerms ? "#0369a1" : "#64748b" }} />
                    </Stack>
                    <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#0284c7", mt: 0.5 }}>
                      {preview.source.termsCount} <Box component="span" sx={{ fontSize: "10.5px", fontWeight: 600, color: "#64748b" }}>in {fromSession}</Box>
                    </Typography>
                    <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                      Target ({toSession}) currently has: <b>{preview.target.termsCount}</b>
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Box sx={{ p: 1.25, borderRadius: "7px", bgcolor: "#fff", border: "1px solid #ddd6fe", borderTop: "3px solid #7c3aed" }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={0.6} alignItems="center">
                        <Layers sx={{ fontSize: 16, color: "#7c3aed" }} />
                        <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#4c1d95" }}>Fee Groups</Typography>
                      </Stack>
                      <Chip size="small" label={includeGroups ? "Included" : "Skipped"} sx={{ height: 18, fontSize: "9.5px", fontWeight: 700, bgcolor: includeGroups ? "#f3e8ff" : "#f1f5f9", color: includeGroups ? "#7e22ce" : "#64748b" }} />
                    </Stack>
                    <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#7c3aed", mt: 0.5 }}>
                      {preview.source.groupsCount} <Box component="span" sx={{ fontSize: "10.5px", fontWeight: 600, color: "#64748b" }}>in {fromSession}</Box>
                    </Typography>
                    <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                      Target ({toSession}) currently has: <b>{preview.target.groupsCount}</b>
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Box sx={{ p: 1.25, borderRadius: "7px", bgcolor: "#fff", border: "1px solid #a7f3d0", borderTop: "3px solid #059669" }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={0.6} alignItems="center">
                        <TableChart sx={{ fontSize: 16, color: "#059669" }} />
                        <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#064e3b" }}>Class Schedules</Typography>
                      </Stack>
                      <Chip size="small" label={includeSchedules ? "Included" : "Skipped"} sx={{ height: 18, fontSize: "9.5px", fontWeight: 700, bgcolor: includeSchedules ? "#dcfce7" : "#f1f5f9", color: includeSchedules ? "#15803d" : "#64748b" }} />
                    </Stack>
                    <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#059669", mt: 0.5 }}>
                      {preview.source.schedulesCount} <Box component="span" sx={{ fontSize: "10.5px", fontWeight: 600, color: "#64748b" }}>in {fromSession}</Box>
                    </Typography>
                    <Typography sx={{ fontSize: "10px", color: "#64748b" }}>
                      Target ({toSession}) currently has: <b>{preview.target.schedulesCount}</b>
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {sourceTotal === 0 && (
                <Alert severity="info" sx={{ mt: 1.2, py: 0.3, fontSize: "10.8px", borderRadius: "6px" }}>
                  No active Fee Terms, Fee Groups, or Class Schedules found in <b>{fromSession}</b>. Create fee setup in {fromSession} first to promote it.
                </Alert>
              )}
            </>
          ) : null}
        </Card>
      )}

      {/* ═══ 4. PROMOTION HISTORY AUDIT TABLE ═══ */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
        }}
      >
        <Box
          sx={{
            px: 1.8,
            py: 0.9,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #334155 0%, #3b4a68 55%, #4f46e5 100%)",
            color: "#fff",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center">
            <History sx={{ fontSize: 16 }} />
            <Typography sx={{ fontSize: "12px", fontWeight: 800, letterSpacing: "0.02em" }}>
              Fee Structure Promotion History
            </Typography>
          </Stack>
          <Chip
            size="small"
            label={`${promoteStructureHistory.length} record(s)`}
            sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "rgba(255,255,255,0.20)", color: "#fff" }}
          />
        </Box>

        <TableContainer sx={{ maxHeight: 380 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10.4px",
                    fontWeight: 800,
                    bgcolor: "#f8fafc",
                    color: "#334155",
                    py: 0.8,
                    whiteSpace: "nowrap",
                    borderBottom: "1px solid #e2e8f0",
                  },
                }}
              >
                <TableCell>S.No</TableCell>
                <TableCell>From Session</TableCell>
                <TableCell>To Session</TableCell>
                <TableCell align="center">Fee Terms</TableCell>
                <TableCell align="center">Fee Groups</TableCell>
                <TableCell align="center">Schedules</TableCell>
                <TableCell align="center">Hike %</TableCell>
                <TableCell>Promoted By</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {promoteStructureHistoryLoading ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={20} />
                  </TableCell>
                </TableRow>
              ) : promoteStructureHistory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 4.5 }}>
                    <Inbox sx={{ fontSize: 32, color: "#cbd5e1", mb: 0.4 }} />
                    <Typography sx={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
                      No fee structure promotions recorded yet
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                promoteStructureHistory.map((row, idx) => (
                  <TableRow
                    key={row._id}
                    hover
                    sx={{
                      bgcolor: idx % 2 === 1 ? "#fafbff" : "#fff",
                      "& td": { fontSize: "10.6px", py: 0.65, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                    }}
                  >
                    <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                    <TableCell>
                      <Chip size="small" icon={<DateRange sx={{ fontSize: "12px !important" }} />} label={row.fromSession} sx={{ height: 20, fontSize: "10px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
                    </TableCell>
                    <TableCell>
                      <Chip size="small" icon={<DateRange sx={{ fontSize: "12px !important" }} />} label={row.toSession} sx={{ height: 20, fontSize: "10px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={row.termsPromoted ?? 0} sx={{ height: 19, fontSize: "10px", fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1" }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={row.groupsPromoted ?? 0} sx={{ height: 19, fontSize: "10px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={row.schedulesPromoted ?? 0} sx={{ height: 19, fontSize: "10px", fontWeight: 700, bgcolor: "#ccfbf1", color: "#0f766e" }} />
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700, color: Number(row.percentageHike) ? "#ea580c" : "#64748b" }}>
                      {Number(row.percentageHike || 0)}%
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>{row.promotedBy || "Admin"}</TableCell>
                    <TableCell sx={{ color: "#64748b" }}>{fmtDate(row.createdAt)}</TableCell>
                    <TableCell align="center">
                      <Chip
                        size="small"
                        icon={<CheckCircleOutline sx={{ fontSize: "12px !important", color: "#15803d !important" }} />}
                        label={row.status || "Applied"}
                        sx={{ height: 20, fontSize: "9.8px", fontWeight: 800, bgcolor: "#dcfce7", color: "#15803d" }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* ═══ CONFIRMATION DIALOG ═══ */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "10px", overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #f97316, #ec4899, #7c3aed)" }} />
        <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={0.8} alignItems="center">
            <WarningAmber sx={{ fontSize: 18, color: "#ea580c" }} />
            <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>Confirm Fee Structure Promotion</Typography>
          </Stack>
          <IconButton size="small" onClick={() => setConfirmOpen(false)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          <Stack spacing={1.1} sx={{ fontSize: "11.2px", color: "#334155" }}>
            <Typography sx={{ fontSize: "11.5px" }}>
              Promote active fee structure from <b>{fromSession}</b> → <b>{toSession}</b>?
            </Typography>
            <Box sx={{ p: 1.2, borderRadius: "6px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "10.8px", lineHeight: 1.7 }}>
              <div>• <b>Fee Terms:</b> {includeTerms ? `${preview?.source?.termsCount ?? 0} term(s) (dates auto-shifted)` : "Excluded"}</div>
              <div>• <b>Fee Groups:</b> {includeGroups ? `${preview?.source?.groupsCount ?? 0} group(s)` : "Excluded"}</div>
              <div>• <b>Class Schedules:</b> {includeSchedules ? `${preview?.source?.schedulesCount ?? 0} schedule(s)` : "Excluded"}</div>
              <div>• <b>Fee Hike:</b> {Number(percentageHike || 0)}%</div>
              <div>• <b>Existing in {toSession}:</b> {overwriteExisting ? "Overwrite existing items" : "Skip existing items (safe)"}</div>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setConfirmOpen(false)} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            disabled={promoteStructureRunning}
            onClick={handleExecutePromote}
            startIcon={promoteStructureRunning ? <CircularProgress size={12} color="inherit" /> : <RocketLaunch sx={{ fontSize: 14 }} />}
            sx={{
              fontSize: "11px",
              fontWeight: 800,
              textTransform: "none",
              background: "linear-gradient(135deg, #f97316, #ea580c)",
            }}
          >
            {promoteStructureRunning ? "Promoting..." : "Confirm & Promote"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4200}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          variant="filled"
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: "11.5px", borderRadius: "6px" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
