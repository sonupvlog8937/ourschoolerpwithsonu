import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Box, Button, Card, Checkbox, Chip, CircularProgress, Dialog,
  DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, IconButton,
  LinearProgress, MenuItem, Snackbar, Stack, Switch, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  ArrowForward, AutoAwesome, CalendarMonth, CheckCircleOutline, Close,
  DateRange, History, Inbox, KeyboardArrowDown, Layers, Percent, Refresh,
  RocketLaunch, SwapHoriz, TableChart, WarningAmber,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice,
  executePromoteFeeStructureThunk,
  fetchPromoteFeeStructureHistoryThunk,
  fetchStudentFeeOptions,
  previewPromoteFeeStructureThunk,
} from "../../../state/studentFeeSlice";

/* ───────────── Constants ───────────── */

// Less-rounded, rectangular look everywhere
const RAD = "4px"; // cards, dialogs
const RAD_SM = "3px"; // buttons, inputs, chips
const SMOOTH = "all 0.18s ease";

const HIKE_PRESETS = [0, 5, 10, 15];

/* ───────────── Helpers ───────────── */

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
    borderRadius: RAD_SM,
    fontSize: "11.2px",
    bgcolor: "#fff",
    height: 34,
    transition: SMOOTH,
    "& .MuiSelect-select": { py: "6px", px: "11px", fontSize: "11.2px" },
    "& input": { py: "6px", px: "10px", fontSize: "11.2px" },
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: focusColor },
    "&.Mui-focused fieldset": { borderColor: focusColor, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${focusColor}1f` },
  },
});

const scrollbarSx = {
  "&::-webkit-scrollbar": { height: 8, width: 8 },
  "&::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "&::-webkit-scrollbar-thumb": {
    background: "linear-gradient(180deg, #818cf8, #ec4899)",
    borderRadius: "2px",
  },
};

/* ───────────── Small components ───────────── */

function StepBadge({ n, color }) {
  return (
    <Box
      sx={{
        width: 18,
        height: 18,
        borderRadius: "3px",
        bgcolor: color,
        color: "#fff",
        fontSize: "10px",
        fontWeight: 800,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {n}
    </Box>
  );
}

StepBadge.propTypes = {
  n: PropTypes.number.isRequired,
  color: PropTypes.string.isRequired,
};

function PreviewTile({ icon, title, included, count, targetCount, fromSession, toSession, color, tint, border, chipBg, chipColor }) {
  return (
    <Box
      sx={{
        p: 1.2,
        borderRadius: RAD,
        bgcolor: "#fff",
        border: `1px solid ${border}`,
        borderTop: `3px solid ${color}`,
        opacity: included ? 1 : 0.65,
        background: `linear-gradient(135deg, #ffffff 0%, ${tint} 100%)`,
        transition: SMOOTH,
        "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 18px rgba(15,23,42,0.08)" },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Stack direction="row" spacing={0.6} alignItems="center">
          <Box sx={{ color, display: "flex" }}>{icon}</Box>
          <Typography sx={{ fontSize: "10.8px", fontWeight: 800, color: "#1e293b" }}>{title}</Typography>
        </Stack>
        <Chip
          size="small"
          label={included ? "Included" : "Skipped"}
          sx={{ height: 18, fontSize: "9.4px", fontWeight: 700, borderRadius: "2px", bgcolor: included ? chipBg : "#f1f5f9", color: included ? chipColor : "#64748b" }}
        />
      </Stack>
      <Typography sx={{ fontSize: "15px", fontWeight: 800, color, mt: 0.5 }}>
        {count}{" "}
        <Box component="span" sx={{ fontSize: "10.2px", fontWeight: 600, color: "#64748b" }}>
          in {fromSession}
        </Box>
      </Typography>
      <Typography sx={{ fontSize: "9.8px", color: "#64748b" }}>
        Target ({toSession}) currently has: <b>{targetCount}</b>
      </Typography>
    </Box>
  );
}

PreviewTile.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string.isRequired,
  included: PropTypes.bool,
  count: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  targetCount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  fromSession: PropTypes.string,
  toSession: PropTypes.string,
  color: PropTypes.string,
  tint: PropTypes.string,
  border: PropTypes.string,
  chipBg: PropTypes.string,
  chipColor: PropTypes.string,
};

/* ───────────── Main page ───────────── */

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
  const historyRows = useMemo(() => promoteStructureHistory || [], [promoteStructureHistory]);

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

  // Auto-default From Session to the current DB session
  useEffect(() => {
    if (sessionOptions.length > 0 && !fromSession) {
      const curr =
        sessionOptions.find((s) => s.isCurrentSession || s.isDefault || s.isCurrent) ||
        sessionOptions.find((s) => s.value === options?.defaultSession) ||
        sessionOptions[0];
      if (curr?.value) setFromSession(curr.value);
    }
  }, [sessionOptions, options?.defaultSession, fromSession]);

  // Fetch live DB preview whenever both sessions are chosen
  useEffect(() => {
    if (fromSession && toSession) {
      dispatch(previewPromoteFeeStructureThunk({ fromSession, toSession }));
    }
  }, [dispatch, fromSession, toSession]);

  const sameSession = Boolean(fromSession && toSession && fromSession.toLowerCase() === toSession.toLowerCase());
  const preview = fromSession && toSession ? promoteStructurePreview : null;
  const sourceTotal = preview?.source?.totalItems || 0;
  const hikeNum = Number(percentageHike) || 0;

  const canSubmit =
    Boolean(fromSession && toSession) &&
    !sameSession &&
    (includeTerms || includeGroups || includeSchedules) &&
    !promoteStructureRunning;

  const includedCount = [includeTerms, includeGroups, includeSchedules].filter(Boolean).length;

  const handleOpenConfirm = (e) => {
    if (e) e.preventDefault();
    if (!canSubmit) return;
    setConfirmOpen(true);
  };

  const handleSwap = () => {
    setFromSession(toSession);
    setToSession(fromSession);
  };

  const handleHikeChange = (val) => {
    if (val === "") {
      setPercentageHike("");
      return;
    }
    const n = Math.min(200, Math.max(-50, Number(val)));
    setPercentageHike(Number.isNaN(n) ? "0" : String(n));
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
        percentageHike: hikeNum,
      })
    );
    setConfirmOpen(false);
    if (!res.error) {
      dispatch(previewPromoteFeeStructureThunk({ fromSession, toSession }));
      dispatch(fetchPromoteFeeStructureHistoryThunk());
    }
  };

  const handleRefresh = () => {
    dispatch(fetchStudentFeeOptions());
    dispatch(fetchPromoteFeeStructureHistoryThunk());
    if (fromSession && toSession) {
      dispatch(previewPromoteFeeStructureThunk({ fromSession, toSession }));
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        px: { xs: 1.25, sm: 1.5, md: 2 }, // left-right gap
        background:
          "radial-gradient(circle at 8% 5%, rgba(99,102,241,0.10), transparent 36%), radial-gradient(circle at 92% 6%, rgba(249,115,22,0.10), transparent 34%), radial-gradient(circle at 50% 95%, rgba(16,185,129,0.08), transparent 40%), #f5f7fc",
        "& .MuiButton-root, & .MuiChip-root, & .MuiTableRow-root": { transition: SMOOTH },
      }}
    >
      {/* ═══ 1. HERO HEADER ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.4,
          borderRadius: RAD,
          overflow: "hidden",
          background: "linear-gradient(120deg, #4f46e5 0%, #7c3aed 38%, #ec4899 74%, #f97316 100%)",
          color: "#fff",
          boxShadow: "0 6px 20px rgba(79,70,229,0.22)",
        }}
      >
        <Box sx={{ px: 1.8, py: 1.15 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
          >
            <Stack direction="row" spacing={1.1} alignItems="center">
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: RAD_SM,
                  bgcolor: "rgba(255,255,255,0.20)",
                  border: "1px solid rgba(255,255,255,0.32)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <RocketLaunch sx={{ fontSize: 18, color: "#fff" }} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Typography sx={{ fontSize: "13.5px", fontWeight: 800, letterSpacing: "0.04em" }}>
                    PROMOTE FEE STRUCTURE
                  </Typography>
                  <Chip
                    size="small"
                    label={`${sessionOptions.length} DB Session(s)`}
                    sx={{ height: 18, fontSize: "9.6px", fontWeight: 800, borderRadius: "2px", bgcolor: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "10px", color: "rgba(255,255,255,0.9)", mt: 0.1 }}>
                  Fee Terms, Class Fee Groups aur Class-wise Fee Schedules ko ek academic session se agle session me auto-shifted dates ke saath carry forward karein.
                </Typography>
              </Box>
            </Stack>

            <Button
              size="small"
              variant="contained"
              startIcon={<Refresh sx={{ fontSize: 14 }} />}
              onClick={handleRefresh}
              sx={{
                height: 29,
                px: 1.3,
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: RAD_SM,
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

      {/* ═══ 2. PROMOTION FORM CARD ═══ */}
      <Card
        elevation={0}
        sx={{
          mb: 1.4,
          borderRadius: RAD,
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 16px rgba(15,23,42,0.05)",
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg, #f97316, #ec4899, #7c3aed, #06b6d4)" }} />
        <Box component="form" onSubmit={handleOpenConfirm} sx={{ p: 1.8 }}>
          {/* Step 1: sessions */}
          <Stack direction="row" spacing={0.7} alignItems="center" sx={{ mb: 1 }}>
            <StepBadge n={1} color="#4f46e5" />
            <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.03em" }}>
              SELECT SESSIONS
            </Typography>
          </Stack>

          <Grid container spacing={1.2} alignItems="flex-end">
            <Grid item xs={12} md={4.5}>
              <Typography sx={{ fontSize: "9.8px", fontWeight: 800, color: "#4f46e5", mb: 0.4, textTransform: "uppercase", letterSpacing: "0.04em" }}>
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
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>Select From Session</span>,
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

            <Grid item xs={12} md={1} sx={{ display: "flex", justifyContent: "center" }}>
              <Tooltip title="From aur To session swap karein" arrow>
                <span>
                  <IconButton
                    size="small"
                    onClick={handleSwap}
                    disabled={!fromSession && !toSession}
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: RAD_SM,
                      border: "1px solid #c7d2fe",
                      bgcolor: "#eef2ff",
                      color: "#4f46e5",
                      "&:hover": { bgcolor: "#e0e7ff", transform: "rotate(180deg)" },
                      transition: "all 0.3s ease",
                    }}
                  >
                    <SwapHoriz sx={{ fontSize: 18 }} />
                  </IconButton>
                </span>
              </Tooltip>
            </Grid>

            <Grid item xs={12} md={4.5}>
              <Typography sx={{ fontSize: "9.8px", fontWeight: 800, color: "#0d9488", mb: 0.4, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                To Session
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={toSession}
                onChange={(e) => setToSession(e.target.value)}
                error={sameSession}
                SelectProps={{
                  displayEmpty: true,
                  IconComponent: KeyboardArrowDown,
                  renderValue: (val) => val || <span style={{ color: "#94a3b8" }}>Select To Session</span>,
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

            <Grid item xs={12} md={2}>
              <Button
                type="submit"
                fullWidth
                size="small"
                variant="contained"
                disabled={!canSubmit}
                startIcon={promoteStructureRunning ? <CircularProgress size={13} color="inherit" /> : <RocketLaunch sx={{ fontSize: 15 }} />}
                sx={{
                  height: 34,
                  fontSize: "11.5px",
                  fontWeight: 800,
                  textTransform: "none",
                  borderRadius: RAD_SM,
                  background: canSubmit ? "linear-gradient(135deg, #f97316 0%, #ea580c 55%, #dc2626 100%)" : undefined,
                  boxShadow: canSubmit ? "0 4px 12px rgba(249,115,22,0.32)" : "none",
                  "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)", transform: "translateY(-1px)" },
                }}
              >
                Submit
              </Button>
            </Grid>
          </Grid>

          {sameSession && (
            <Alert severity="warning" sx={{ mt: 1.2, py: 0.2, fontSize: "10.8px", borderRadius: RAD_SM }}>
              From Session aur To Session alag-alag hone chahiye.
            </Alert>
          )}

          {/* Step 2: options */}
          <Box sx={{ mt: 1.5, pt: 1.2, borderTop: "1px dashed #e2e8f0" }}>
            <Stack direction="row" spacing={0.7} alignItems="center" sx={{ mb: 0.9 }}>
              <StepBadge n={2} color="#7c3aed" />
              <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.03em" }}>
                CHOOSE WHAT TO PROMOTE
              </Typography>
              <AutoAwesome sx={{ fontSize: 13, color: "#ec4899" }} />
            </Stack>

            <Stack direction="row" spacing={1.4} alignItems="center" flexWrap="wrap" useFlexGap>
              {[
                { label: "Fee Terms", checked: includeTerms, set: setIncludeTerms, color: "#0284c7", bg: "#e0f2fe", icon: <CalendarMonth sx={{ fontSize: 14 }} /> },
                { label: "Fee Groups", checked: includeGroups, set: setIncludeGroups, color: "#7c3aed", bg: "#f3e8ff", icon: <Layers sx={{ fontSize: 14 }} /> },
                { label: "Class Schedules", checked: includeSchedules, set: setIncludeSchedules, color: "#059669", bg: "#dcfce7", icon: <TableChart sx={{ fontSize: 14 }} /> },
              ].map((opt) => (
                <Box
                  key={opt.label}
                  sx={{
                    px: 0.8,
                    py: 0.1,
                    borderRadius: RAD_SM,
                    border: `1px solid ${opt.checked ? opt.color : "#e2e8f0"}`,
                    bgcolor: opt.checked ? opt.bg : "#fff",
                    transition: SMOOTH,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={opt.checked}
                        onChange={(e) => opt.set(e.target.checked)}
                        sx={{ p: 0.3, color: opt.color, "&.Mui-checked": { color: opt.color } }}
                      />
                    }
                    label={
                      <Stack direction="row" spacing={0.4} alignItems="center" sx={{ color: opt.color }}>
                        {opt.icon}
                        <Typography sx={{ fontSize: "10.8px", fontWeight: 700, color: "#334155" }}>{opt.label}</Typography>
                      </Stack>
                    }
                    sx={{ m: 0 }}
                  />
                </Box>
              ))}
              {includedCount === 0 && (
                <Typography sx={{ fontSize: "10.2px", fontWeight: 700, color: "#dc2626" }}>
                  Kam se kam ek option chunein
                </Typography>
              )}
            </Stack>

            {/* Step 3: hike + overwrite */}
            <Stack direction="row" spacing={0.7} alignItems="center" sx={{ mt: 1.4, mb: 0.9 }}>
              <StepBadge n={3} color="#ea580c" />
              <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1e293b", letterSpacing: "0.03em" }}>
                FEE HIKE &amp; SAFETY
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
              <Stack direction="row" spacing={0.6} alignItems="center">
                <Percent sx={{ fontSize: 13, color: "#ea580c" }} />
                <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>Fee Hike %:</Typography>
                <TextField
                  size="small"
                  type="number"
                  value={percentageHike}
                  onChange={(e) => handleHikeChange(e.target.value)}
                  inputProps={{ min: -50, max: 200, step: 1 }}
                  sx={{
                    width: 70,
                    "& .MuiOutlinedInput-root": {
                      height: 27,
                      fontSize: "11px",
                      borderRadius: RAD_SM,
                      transition: SMOOTH,
                      "& input": { py: "3px", px: "7px", fontSize: "11px", textAlign: "center" },
                      "&.Mui-focused fieldset": { borderColor: "#ea580c" },
                    },
                  }}
                />
              </Stack>

              <Stack direction="row" spacing={0.5}>
                {HIKE_PRESETS.map((p) => {
                  const active = hikeNum === p && percentageHike !== "";
                  return (
                    <Chip
                      key={p}
                      size="small"
                      label={p === 0 ? "No hike" : `+${p}%`}
                      onClick={() => setPercentageHike(String(p))}
                      sx={{
                        height: 21,
                        fontSize: "10px",
                        fontWeight: 700,
                        cursor: "pointer",
                        borderRadius: RAD_SM,
                        bgcolor: active ? "#ea580c" : "#fff7ed",
                        color: active ? "#fff" : "#c2410c",
                        border: "1px solid #fdba74",
                      }}
                    />
                  );
                })}
              </Stack>

              <Box sx={{ ml: { md: "auto" }, display: "flex", alignItems: "center", gap: 0.6 }}>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={overwriteExisting}
                      onChange={(e) => setOverwriteExisting(e.target.checked)}
                      color="warning"
                    />
                  }
                  label={<Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: "#475569" }}>Overwrite Existing</Typography>}
                  sx={{ m: 0 }}
                />
                <Chip
                  size="small"
                  label={overwriteExisting ? "Existing items replace honge" : "Safe: existing skip honge"}
                  sx={{
                    height: 20,
                    fontSize: "9.6px",
                    fontWeight: 700,
                    borderRadius: RAD_SM,
                    bgcolor: overwriteExisting ? "#fee2e2" : "#dcfce7",
                    color: overwriteExisting ? "#b91c1c" : "#15803d",
                    border: `1px solid ${overwriteExisting ? "#fca5a5" : "#86efac"}`,
                  }}
                />
              </Box>
            </Stack>
          </Box>
        </Box>
      </Card>

      {/* ═══ 3. LIVE DB SESSION PREVIEW ═══ */}
      {fromSession && toSession && !sameSession && (
        <Card
          elevation={0}
          sx={{
            mb: 1.4,
            p: 1.5,
            borderRadius: RAD,
            border: "1px solid #c7d2fe",
            background: "linear-gradient(135deg, #ffffff 0%, #f5f3ff 55%, #ecfeff 100%)",
            boxShadow: "0 3px 14px rgba(79,70,229,0.06)",
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={0.8} sx={{ mb: 1.1 }}>
            <Stack direction="row" spacing={0.8} alignItems="center">
              <Chip size="small" label={fromSession} sx={{ height: 21, fontSize: "10.4px", fontWeight: 800, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4338ca" }} />
              <ArrowForward sx={{ fontSize: 15, color: "#ec4899" }} />
              <Chip size="small" label={toSession} sx={{ height: 21, fontSize: "10.4px", fontWeight: 800, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }} />
              <Typography sx={{ fontSize: "10.8px", fontWeight: 800, color: "#1e293b" }}>
                Live Structure Preview
              </Typography>
              {hikeNum !== 0 && (
                <Chip
                  size="small"
                  label={`${hikeNum > 0 ? "+" : ""}${hikeNum}% hike`}
                  sx={{ height: 19, fontSize: "9.6px", fontWeight: 800, borderRadius: "2px", bgcolor: "#ffedd5", color: "#c2410c" }}
                />
              )}
            </Stack>
            {preview?.source?.classes?.length > 0 && (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {preview.source.classes.slice(0, 8).map((cls) => (
                  <Chip key={cls} size="small" label={cls} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                ))}
                {preview.source.classes.length > 8 && (
                  <Chip size="small" label={`+${preview.source.classes.length - 8} more`} sx={{ height: 18, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "#f1f5f9", color: "#475569" }} />
                )}
              </Stack>
            )}
          </Stack>

          {promoteStructurePreviewLoading ? (
            <Box sx={{ py: 1.2 }}>
              <Typography sx={{ fontSize: "10.8px", color: "#64748b", mb: 0.6 }}>
                Scanning source &amp; target sessions...
              </Typography>
              <LinearProgress sx={{ height: 3, borderRadius: "2px" }} />
            </Box>
          ) : preview ? (
            <>
              <Grid container spacing={1.1}>
                <Grid item xs={12} sm={4}>
                  <PreviewTile
                    icon={<CalendarMonth sx={{ fontSize: 16 }} />}
                    title="Fee Terms"
                    included={includeTerms}
                    count={preview.source.termsCount}
                    targetCount={preview.target.termsCount}
                    fromSession={fromSession}
                    toSession={toSession}
                    color="#0284c7"
                    tint="#f0f9ff"
                    border="#bae6fd"
                    chipBg="#e0f2fe"
                    chipColor="#0369a1"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <PreviewTile
                    icon={<Layers sx={{ fontSize: 16 }} />}
                    title="Fee Groups"
                    included={includeGroups}
                    count={preview.source.groupsCount}
                    targetCount={preview.target.groupsCount}
                    fromSession={fromSession}
                    toSession={toSession}
                    color="#7c3aed"
                    tint="#faf5ff"
                    border="#ddd6fe"
                    chipBg="#f3e8ff"
                    chipColor="#7e22ce"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <PreviewTile
                    icon={<TableChart sx={{ fontSize: 16 }} />}
                    title="Class Schedules"
                    included={includeSchedules}
                    count={preview.source.schedulesCount}
                    targetCount={preview.target.schedulesCount}
                    fromSession={fromSession}
                    toSession={toSession}
                    color="#059669"
                    tint="#f0fdf4"
                    border="#a7f3d0"
                    chipBg="#dcfce7"
                    chipColor="#15803d"
                  />
                </Grid>
              </Grid>

              {sourceTotal === 0 && (
                <Alert severity="info" sx={{ mt: 1.1, py: 0.2, fontSize: "10.6px", borderRadius: RAD_SM }}>
                  <b>{fromSession}</b> me koi active Fee Term, Fee Group ya Class Schedule nahi mila. Promote karne se pehle {fromSession} me fee setup banayein.
                </Alert>
              )}
            </>
          ) : null}
        </Card>
      )}

      {/* ═══ 4. PROMOTION HISTORY ═══ */}
      <Card
        elevation={0}
        sx={{
          borderRadius: RAD,
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          bgcolor: "#fff",
          boxShadow: "0 4px 16px rgba(15,23,42,0.05)",
        }}
      >
        <Box
          sx={{
            px: 1.6,
            py: 0.85,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #334155 0%, #3b4a68 55%, #4f46e5 100%)",
            color: "#fff",
          }}
        >
          <Stack direction="row" spacing={0.8} alignItems="center">
            <History sx={{ fontSize: 16 }} />
            <Typography sx={{ fontSize: "11.5px", fontWeight: 800, letterSpacing: "0.03em" }}>
              Fee Structure Promotion History
            </Typography>
          </Stack>
          <Chip
            size="small"
            label={`${historyRows.length} record(s)`}
            sx={{ height: 19, fontSize: "9.6px", fontWeight: 700, borderRadius: "2px", bgcolor: "rgba(255,255,255,0.20)", color: "#fff" }}
          />
        </Box>

        {promoteStructureHistoryLoading && <LinearProgress sx={{ height: 2 }} />}

        <TableContainer sx={{ maxHeight: 380, ...scrollbarSx }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10px",
                    fontWeight: 800,
                    background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
                    color: "#334155",
                    py: 0.8,
                    whiteSpace: "nowrap",
                    borderBottom: "2px solid #c7d2fe",
                  },
                }}
              >
                <TableCell>S.No</TableCell>
                <TableCell>From Session</TableCell>
                <TableCell>To Session</TableCell>
                <TableCell align="center" sx={{ color: "#0369a1 !important" }}>Fee Terms</TableCell>
                <TableCell align="center" sx={{ color: "#7e22ce !important" }}>Fee Groups</TableCell>
                <TableCell align="center" sx={{ color: "#0f766e !important" }}>Schedules</TableCell>
                <TableCell align="center" sx={{ color: "#c2410c !important" }}>Hike %</TableCell>
                <TableCell>Promoted By</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {promoteStructureHistoryLoading && historyRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={20} />
                  </TableCell>
                </TableRow>
              ) : historyRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 4.5 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        mx: "auto",
                        mb: 0.8,
                        borderRadius: RAD,
                        background: "linear-gradient(135deg, #eef2ff, #fff7ed)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Inbox sx={{ fontSize: 24, color: "#6366f1" }} />
                    </Box>
                    <Typography sx={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>
                      Abhi tak koi fee structure promotion record nahi hai
                    </Typography>
                    <Typography sx={{ fontSize: "10px", color: "#94a3b8", mt: 0.2 }}>
                      Upar se sessions chunkar Submit karein.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                historyRows.map((row, idx) => (
                  <TableRow
                    key={row._id}
                    hover
                    sx={{
                      bgcolor: idx % 2 === 1 ? "#fafbff" : "#fff",
                      "&:hover": { bgcolor: "#f1f5ff" },
                      "& td": { fontSize: "10.4px", py: 0.6, whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
                      "& td:first-of-type": { borderLeft: "3px solid #34d399" },
                    }}
                  >
                    <TableCell sx={{ color: "#64748b", fontWeight: 700 }}>{idx + 1}</TableCell>
                    <TableCell>
                      <Chip size="small" icon={<DateRange sx={{ fontSize: "12px !important" }} />} label={row.fromSession} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4338ca" }} />
                    </TableCell>
                    <TableCell>
                      <Chip size="small" icon={<DateRange sx={{ fontSize: "12px !important" }} />} label={row.toSession} sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={row.termsPromoted ?? 0} sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, borderRadius: "2px", bgcolor: "#e0f2fe", color: "#0369a1" }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={row.groupsPromoted ?? 0} sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, borderRadius: "2px", bgcolor: "#f3e8ff", color: "#7e22ce" }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={row.schedulesPromoted ?? 0} sx={{ height: 18, fontSize: "9.8px", fontWeight: 700, borderRadius: "2px", bgcolor: "#ccfbf1", color: "#0f766e" }} />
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
                        sx={{ height: 19, fontSize: "9.6px", fontWeight: 800, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }}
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
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: RAD, overflow: "hidden" } }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #f97316, #ec4899, #7c3aed)" }} />
        <DialogTitle sx={{ py: 1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fafbff", borderBottom: "1px solid #e2e8f0" }}>
          <Stack direction="row" spacing={0.8} alignItems="center">
            <WarningAmber sx={{ fontSize: 18, color: "#ea580c" }} />
            <Typography sx={{ fontSize: "12.3px", fontWeight: 800 }}>Confirm Fee Structure Promotion</Typography>
          </Stack>
          <IconButton size="small" onClick={() => setConfirmOpen(false)}><Close sx={{ fontSize: 16 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          <Stack spacing={1.1} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography sx={{ fontSize: "11.2px" }}>Active fee structure promote hoga:</Typography>
              <Chip size="small" label={fromSession} sx={{ height: 20, fontSize: "10px", fontWeight: 800, borderRadius: "2px", bgcolor: "#eef2ff", color: "#4338ca" }} />
              <ArrowForward sx={{ fontSize: 14, color: "#ec4899" }} />
              <Chip size="small" label={toSession} sx={{ height: 20, fontSize: "10px", fontWeight: 800, borderRadius: "2px", bgcolor: "#dcfce7", color: "#15803d" }} />
            </Stack>
            <Box sx={{ p: 1.2, borderRadius: RAD_SM, bgcolor: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "10.8px", lineHeight: 1.8, color: "#334155" }}>
              <div>• <b style={{ color: "#0284c7" }}>Fee Terms:</b> {includeTerms ? `${preview?.source?.termsCount ?? 0} term(s) (dates auto-shifted)` : "Excluded"}</div>
              <div>• <b style={{ color: "#7c3aed" }}>Fee Groups:</b> {includeGroups ? `${preview?.source?.groupsCount ?? 0} group(s)` : "Excluded"}</div>
              <div>• <b style={{ color: "#059669" }}>Class Schedules:</b> {includeSchedules ? `${preview?.source?.schedulesCount ?? 0} schedule(s)` : "Excluded"}</div>
              <div>• <b style={{ color: "#ea580c" }}>Fee Hike:</b> {hikeNum}%</div>
              <div>• <b>Existing in {toSession}:</b> {overwriteExisting ? "Overwrite existing items" : "Skip existing items (safe)"}</div>
            </Box>
            {overwriteExisting && (
              <Alert severity="warning" sx={{ py: 0.2, fontSize: "10.6px", borderRadius: RAD_SM }}>
                Overwrite ON hai — {toSession} ke maujooda items replace ho jayenge.
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1, bgcolor: "#fafbff", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setConfirmOpen(false)} sx={{ fontSize: "10.8px", textTransform: "none", borderRadius: RAD_SM }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            disabled={promoteStructureRunning}
            onClick={handleExecutePromote}
            startIcon={promoteStructureRunning ? <CircularProgress size={12} color="inherit" /> : <RocketLaunch sx={{ fontSize: 14 }} />}
            sx={{
              fontSize: "10.8px",
              fontWeight: 800,
              textTransform: "none",
              borderRadius: RAD_SM,
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              boxShadow: "0 3px 10px rgba(249,115,22,0.32)",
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
          sx={{ fontSize: "11.2px", borderRadius: RAD_SM }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}