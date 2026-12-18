import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Autocomplete, Box, Button, Card, CardContent, CircularProgress,
  Dialog, DialogActions, DialogContent, Grid, IconButton,
  InputAdornment, MenuItem, Skeleton, Slide, Snackbar, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import {
  Add, CheckCircleOutline, Clear, Close, DeleteOutline, EditOutlined, HourglassEmpty,
  Inbox, Inventory2, ReceiptLong, Refresh, Search, WarningAmber,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentFeeNotice, createStudentFee, deleteStudentFee,
  fetchStudentFee, fetchStudentFeeOptions, updateStudentFee,
} from "../../../state/studentFeeSlice";

/* ═══════════════════════════════════════════════════════════════════════════
   Design tokens
   - Font sizes are intentionally small (11–13px)
   - Border radius is intentionally small (4–6px)
   - Each page passes its own `accent` colour, exposed to children through the
     CSS variable --fee-accent (so dialogs / fields / tables pick it up).
   ═══════════════════════════════════════════════════════════════════════════ */
const DEFAULT_ACCENT = "#4f46e5";
const RADIUS = "6px";
const RADIUS_SM = "4px";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const ACC = "var(--fee-accent, #4f46e5)";
const tint = (pct, base = ACC) => `color-mix(in srgb, ${base} ${pct}%, transparent)`;
const accentGradient = `linear-gradient(135deg, ${ACC}, color-mix(in srgb, ${ACC} 55%, #ec4899))`;

const fadeUp = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); }`;
const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const barGrow = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`;
const spinOnce = keyframes`from { transform: rotate(0deg); } to { transform: rotate(360deg); }`;
const popIn = keyframes`0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); }`;

const REDUCED = { "@media (prefers-reduced-motion: reduce)": { animation: "none !important", transition: "none !important" } };
const enter = (ms = 0, anim = fadeUp) => ({ animation: `${anim} .45s ${EASE} ${ms}ms backwards`, ...REDUCED });
const smooth = `all .22s ${EASE}`;

/* ─── Formatting helpers (unchanged API) ─────────────────────────────────── */
export const inr = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
export const fmtDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export const STATUS_COLORS = {
  Active: "success", Paid: "success", Approved: "success", Recovered: "success",
  Promoted: "success", Applied: "success", Sent: "success",
  Pending: "warning", Partial: "info", Issued: "info", Scheduled: "info",
  Draft: "default", Rejected: "error", Cancelled: "error", Inactive: "default",
};

export const STATUS_HEX = {
  Active: "#16a34a", Paid: "#16a34a", Approved: "#16a34a", Recovered: "#16a34a",
  Promoted: "#16a34a", Applied: "#16a34a", Sent: "#16a34a",
  Pending: "#d97706", Partial: "#0284c7", Issued: "#4f46e5", Scheduled: "#7c3aed",
  Draft: "#64748b", Rejected: "#dc2626", Cancelled: "#dc2626", Inactive: "#94a3b8",
};

export const moneyKeys = new Set(["amount", "paidAmount", "totalAmount", "balance", "maxLimit", "value", "fineAmount"]);
export const dateKeys = new Set(["dueDate", "startDate", "endDate", "lastDateOfAdmission"]);

export function cellText(record, key) {
  const value = record?.[key];
  if (key === "groups" && Array.isArray(value)) return value.map((g) => g.name).join(", ") || "-";
  if (key === "installments" && Array.isArray(value)) return `${value.length} installment(s)`;
  if (moneyKeys.has(key)) return value === undefined || value === null || value === "" ? "-" : inr(value);
  if (dateKeys.has(key)) return fmtDate(value);
  if (value === undefined || value === null || value === "") return "-";
  if (typeof value === "object") return value.name || value.class_text || value.label || "-";
  return String(value);
}

export const pretty = (key) => key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

// ─── Data hook (unchanged) ───────────────────────────────────────────────────
export function useFeeResource(resource) {
  const dispatch = useDispatch();
  const { byResource, loading, saving, error, success, options } = useSelector((state) => state.studentFee);

  useEffect(() => {
    dispatch(fetchStudentFee(resource));
    if (!options) dispatch(fetchStudentFeeOptions());
  }, [dispatch, resource, options]);

  const records = useMemo(() => byResource[resource] || [], [byResource, resource]);

  const optionList = (source) => (source && options?.[source]) || [];

  const save = (data, editingId) => {
    if (editingId) dispatch(updateStudentFee({ resource, id: editingId, data }));
    else dispatch(createStudentFee({ resource, data }));
  };
  const remove = (id) => dispatch(deleteStudentFee({ resource, id }));
  const refresh = () => dispatch(fetchStudentFee(resource));

  return { records, loading: Boolean(loading[resource]), saving, error, success, options, optionList, save, remove, refresh, dispatch };
}
useFeeResource.propTypes = { resource: PropTypes.string };

// ─── Small animated number ───────────────────────────────────────────────────
export function CountUp({ value, format, duration = 700 }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setShown(target); prev.current = target; return undefined; }
    const from = prev.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + (target - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else prev.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  const n = Math.round(shown);
  return <>{format ? format(n) : n.toLocaleString("en-IN")}</>;
}
CountUp.propTypes = { value: PropTypes.any, format: PropTypes.func, duration: PropTypes.number };

// ─── Status pill ─────────────────────────────────────────────────────────────
export function StatusChip({ status }) {
  if (!status) return <span>-</span>;
  const color = STATUS_HEX[status] || "#64748b";
  return (
    <Box component="span" sx={{
      display: "inline-flex", alignItems: "center", gap: 0.6, px: 0.9, py: 0.2, borderRadius: RADIUS_SM,
      fontSize: 11, fontWeight: 700, lineHeight: 1.5, color,
      bgcolor: tint(11, color), border: `1px solid ${tint(28, color)}`, transition: smooth,
    }}>
      <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: color, animation: `${popIn} .4s ${EASE} backwards`, ...REDUCED }} />
      {status}
    </Box>
  );
}
StatusChip.propTypes = { status: PropTypes.string };

// ─── Shared field styling ────────────────────────────────────────────────────
const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 12.5, borderRadius: RADIUS, bgcolor: "#fff", transition: smooth },
  "& .MuiInputBase-input": { fontSize: 12.5 },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: ACC },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec", transition: smooth },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(55) },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACC, borderWidth: "1px" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${tint(15)}` },
  "& .MuiFormHelperText-root": { fontSize: 10.5 },
};
const menuPaperSx = { borderRadius: RADIUS, border: "1px solid #e2e8f0", boxShadow: "0 8px 24px rgba(15,23,42,.12)" };
const menuItemSx = { fontSize: 12.5, minHeight: 32, transition: smooth, "&:hover": { bgcolor: "#f1f5f9" }, "&.Mui-selected": { bgcolor: "#eef2ff", fontWeight: 600 } };
const listboxProps = { sx: { py: 0.5, "& .MuiAutocomplete-option": { fontSize: 12.5, minHeight: 32, transition: smooth } } };
const SlideUp = forwardRef(function SlideUp(props, ref) { return <Slide direction="up" ref={ref} {...props} />; });
const SlideLeft = forwardRef(function SlideLeft(props, ref) { return <Slide direction="left" ref={ref} {...props} />; });

const softBtn = (color) => ({
  textTransform: "none", fontSize: 12, fontWeight: 600, borderRadius: RADIUS, color, px: 1.4,
  border: `1px solid ${tint(30, color)}`, bgcolor: tint(6, color), transition: smooth,
  "&:hover": { bgcolor: tint(14, color), borderColor: color, transform: "translateY(-1px)" },
  "&:active": { transform: "translateY(0)" }, ...REDUCED,
});
const solidBtn = {
  textTransform: "none", fontSize: 12, fontWeight: 700, borderRadius: RADIUS, color: "#fff", px: 1.6, boxShadow: "none",
  backgroundImage: accentGradient, backgroundSize: "140% 100%", backgroundPosition: "0% 0%", transition: smooth,
  "&:hover": { backgroundPosition: "100% 0%", boxShadow: `0 6px 16px ${tint(35)}`, transform: "translateY(-1px)" },
  "&:active": { transform: "translateY(0)" },
  "&.Mui-disabled": { color: "#fff", opacity: 0.6 }, ...REDUCED,
};

// ─── Page chrome ─────────────────────────────────────────────────────────────
export function FeePageShell({ title, description, onRefresh, onAdd, children, accent = DEFAULT_ACCENT }) {
  const [spin, setSpin] = useState(false);
  const handleRefresh = () => { setSpin(true); setTimeout(() => setSpin(false), 650); onRefresh(); };
  return (
    <Box sx={{
      "--fee-accent": accent, p: { xs: 1.25, md: 2.25 }, minHeight: "calc(100vh - 64px)", fontSize: 12.5,
      background: `radial-gradient(820px 380px at 0% 0%, color-mix(in srgb, ${accent} 16%, transparent) 0%, transparent 60%), radial-gradient(700px 380px at 100% 0%, #f59e0b1a 0%, transparent 60%), radial-gradient(760px 420px at 50% 105%, #ec48991a 0%, transparent 60%), #f8fafc`,
    }}>
      <Card elevation={0} sx={{
        maxWidth: 1400, mx: "auto", borderRadius: RADIUS, overflow: "hidden", bgcolor: "rgba(255,255,255,.92)",
        border: `1px solid ${tint(20)}`, boxShadow: `0 10px 30px ${tint(10)}`, ...enter(0),
      }}>
        <Box sx={{ height: 3, backgroundImage: `linear-gradient(90deg, ${ACC}, #f59e0b, #ec4899, #06b6d4)`, transformOrigin: "left", animation: `${barGrow} .8s ${EASE} .1s backwards`, ...REDUCED }} />
        <CardContent sx={{ p: { xs: 1.5, md: 2 }, "&:last-child": { pb: { xs: 1.5, md: 2 } } }}>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5} sx={enter(80)}>
            <Stack direction="row" alignItems="center" gap={1.2}>
              <Box sx={{ width: 34, height: 34, borderRadius: RADIUS, display: "grid", placeItems: "center", color: "#fff", backgroundImage: accentGradient, boxShadow: `0 6px 14px ${tint(30)}` }}>
                <ReceiptLong sx={{ fontSize: 18 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 15, fontWeight: 800, lineHeight: 1.25, color: `color-mix(in srgb, ${ACC} 80%, #0f172a)` }}>{title}</Typography>
                {description ? <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.2 }}>{description}</Typography> : null}
              </Box>
            </Stack>
            <Stack direction="row" gap={1}>
              <Button size="small" onClick={handleRefresh} sx={softBtn("#0891b2")}
                startIcon={<Refresh sx={{ fontSize: 16, animation: spin ? `${spinOnce} .65s ${EASE}` : "none", ...REDUCED }} />}>Refresh</Button>
              <Button size="small" variant="contained" onClick={onAdd} sx={solidBtn} startIcon={<Add sx={{ fontSize: 17 }} />}>Add New</Button>
            </Stack>
          </Stack>
          {children}
        </CardContent>
      </Card>
    </Box>
  );
}
FeePageShell.propTypes = {
  title: PropTypes.string.isRequired, description: PropTypes.string,
  onRefresh: PropTypes.func.isRequired, onAdd: PropTypes.func.isRequired, children: PropTypes.node, accent: PropTypes.string,
};

export function FeeStatCards({ records }) {
  const stats = useMemo(() => ({
    total: records.length,
    active: records.filter((r) => ["Active", "Paid", "Approved", "Recovered", "Promoted", "Applied", "Sent"].includes(r.status)).length,
    pending: records.filter((r) => ["Pending", "Draft", "Issued", "Scheduled", "Partial"].includes(r.status)).length,
  }), [records]);
  const cards = [
    ["Total Records", stats.total, "var(--fee-accent, #4f46e5)", Inventory2],
    ["Active", stats.active, "#16a34a", CheckCircleOutline],
    ["Pending", stats.pending, "#f59e0b", HourglassEmpty],
  ];
  return (
    <Grid container spacing={1.25} sx={{ my: 1.5 }}>
      {cards.map(([label, value, color, Icon], i) => (
        <Grid item xs={4} key={label}>
          <Box sx={{
            position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 1.2, p: 1.2, borderRadius: RADIUS,
            border: `1px solid ${tint(22, color)}`, backgroundImage: `linear-gradient(135deg, ${tint(10, color)}, transparent 70%)`,
            transition: smooth, "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 20px ${tint(20, color)}`, borderColor: tint(50, color) },
            "&::before": { content: '""', position: "absolute", left: 0, top: 0, bottom: 0, width: 3, bgcolor: color },
            ...enter(120 + i * 70),
          }}>
            <Box sx={{ width: 30, height: 30, flexShrink: 0, borderRadius: RADIUS, display: "grid", placeItems: "center", color, bgcolor: tint(15, color) }}>
              <Icon sx={{ fontSize: 17 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 18, fontWeight: 800, lineHeight: 1.1, color }}><CountUp value={value} /></Typography>
              <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#64748b" }}>{label}</Typography>
            </Box>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}
FeeStatCards.propTypes = { records: PropTypes.array.isRequired };

export function FeeToolbar({ search, setSearch, statusFilter, setStatusFilter, statuses }) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ mb: 1.5, ...enter(260) }}>
      <TextField size="small" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
        sx={{ minWidth: 250, ...fieldSx }}
        InputProps={{
          startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: ACC }} /></InputAdornment>,
          endAdornment: search ? (
            <InputAdornment position="end">
              <IconButton size="small" onClick={() => setSearch("")} sx={{ p: 0.3 }}><Clear sx={{ fontSize: 15 }} /></IconButton>
            </InputAdornment>
          ) : null,
        }} />
      <TextField select size="small" label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ minWidth: 160, ...fieldSx }}
        SelectProps={{ MenuProps: { PaperProps: { sx: menuPaperSx }, TransitionProps: { timeout: 220 } } }}>
        <MenuItem value="" sx={menuItemSx}>All</MenuItem>
        {statuses.map((s) => <MenuItem key={s} value={s} sx={menuItemSx}>{s}</MenuItem>)}
      </TextField>
    </Stack>
  );
}
FeeToolbar.propTypes = {
  search: PropTypes.string.isRequired, setSearch: PropTypes.func.isRequired,
  statusFilter: PropTypes.string.isRequired, setStatusFilter: PropTypes.func.isRequired,
  statuses: PropTypes.array.isRequired,
};

// columns: [{ key, label, render?(record) }]
const headCellSx = { fontSize: 11, fontWeight: 800, py: 0.9, px: 1.25, whiteSpace: "nowrap", color: `color-mix(in srgb, ${ACC} 80%, #0f172a)`, borderBottom: `2px solid ${tint(35)}` };
const bodyCellSx = { fontSize: 12, py: 0.8, px: 1.25, color: "#334155", borderBottom: "1px solid #eef2f7" };

export function FeeTable({ columns, records, onEdit, onDelete, loading }) {
  const colCount = columns.length + 2;
  return (
    <TableContainer sx={{ border: "1px solid #e8edf4", borderRadius: RADIUS, bgcolor: "#fff", ...enter(320) }}>
      <Table size="small" sx={{ minWidth: 640 }}>
        <TableHead>
          <TableRow sx={{ backgroundImage: `linear-gradient(90deg, ${tint(12)}, ${tint(4)})` }}>
            <TableCell sx={headCellSx}>S.No</TableCell>
            {columns.map((col) => <TableCell key={col.key} sx={headCellSx}>{col.label}</TableCell>)}
            <TableCell sx={{ ...headCellSx, textAlign: "right" }}>Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? Array.from({ length: 6 }).map((_, r) => (
            <TableRow key={`sk-${r}`}>
              {Array.from({ length: colCount }).map((__, c) => (
                <TableCell key={c} sx={bodyCellSx}><Skeleton animation="wave" height={16} sx={{ borderRadius: RADIUS_SM, opacity: 1 - r * 0.12 }} /></TableCell>
              ))}
            </TableRow>
          )) : records.length ? records.map((record, index) => (
            <TableRow key={record._id} hover sx={{
              animation: `${fadeUp} .38s ${EASE} ${Math.min(index, 14) * 28}ms backwards`, ...REDUCED,
              transition: smooth, "&:nth-of-type(even)": { bgcolor: "#fafbfd" },
              "&:hover": { backgroundColor: `${tint(7)} !important` },
              "& td:first-of-type": { transition: smooth, boxShadow: "inset 3px 0 0 transparent" },
              "&:hover td:first-of-type": { boxShadow: `inset 3px 0 0 ${ACC}` },
              "&:last-child td": { borderBottom: 0 },
            }}>
              <TableCell sx={{ ...bodyCellSx, color: "#94a3b8", fontWeight: 600 }}>{index + 1}</TableCell>
              {columns.map((col) => (
                <TableCell key={col.key} sx={bodyCellSx}>
                  {col.render ? col.render(record) : col.key === "status"
                    ? <StatusChip status={record.status} />
                    : cellText(record, col.key)}
                </TableCell>
              ))}
              <TableCell sx={{ ...bodyCellSx, textAlign: "right", whiteSpace: "nowrap" }}>
                <Tooltip title="Edit" arrow><IconButton size="small" onClick={() => onEdit(record)}
                  sx={{ color: "#2563eb", mr: 0.5, borderRadius: RADIUS_SM, bgcolor: "#2563eb12", transition: smooth, "&:hover": { bgcolor: "#2563eb26", transform: "scale(1.1)" } }}><EditOutlined sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                <Tooltip title="Delete" arrow><IconButton size="small" onClick={() => onDelete(record)}
                  sx={{ color: "#dc2626", borderRadius: RADIUS_SM, bgcolor: "#dc262612", transition: smooth, "&:hover": { bgcolor: "#dc262626", transform: "scale(1.1)" } }}><DeleteOutline sx={{ fontSize: 16 }} /></IconButton></Tooltip>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={colCount} align="center" sx={{ border: 0, py: 6 }}>
                <Box sx={{ ...enter(0, fadeIn), display: "grid", justifyItems: "center", gap: 0.6 }}>
                  <Box sx={{ width: 44, height: 44, borderRadius: RADIUS, display: "grid", placeItems: "center", color: ACC, bgcolor: tint(12) }}><Inbox sx={{ fontSize: 24 }} /></Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#475569" }}>No records found</Typography>
                  <Typography sx={{ fontSize: 11.5, color: "#94a3b8" }}>Add a new record, or clear the search and status filter.</Typography>
                </Box>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
FeeTable.propTypes = {
  columns: PropTypes.array.isRequired, records: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired, loading: PropTypes.bool,
};

export function FeeNotices({ error, success, dispatch }) {
  return (
    <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearStudentFeeNotice())}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }} TransitionComponent={SlideLeft}>
      <Alert variant="filled" severity={error ? "error" : "success"} onClose={() => dispatch(clearStudentFeeNotice())}
        sx={{ fontSize: 12, fontWeight: 600, borderRadius: RADIUS, alignItems: "center", boxShadow: "0 10px 28px rgba(15,23,42,.22)" }}>
        {error || success}
      </Alert>
    </Snackbar>
  );
}
FeeNotices.propTypes = { error: PropTypes.string, success: PropTypes.string, dispatch: PropTypes.func.isRequired };

// ─── Dialogs ─────────────────────────────────────────────────────────────────
const dialogPaperSx = (accent) => ({ "--fee-accent": accent, borderRadius: RADIUS, overflow: "hidden", boxShadow: "0 24px 60px rgba(15,23,42,.28)" });
const dialogBackdrop = { backdropFilter: "blur(3px)", backgroundColor: "rgba(15,23,42,.38)" };

export function DeleteConfirmDialog({ record, onClose, onConfirm }) {
  return (
    <Dialog open={Boolean(record)} onClose={onClose} TransitionComponent={SlideUp} transitionDuration={260}
      PaperProps={{ sx: { ...dialogPaperSx("#dc2626"), maxWidth: 380 } }} BackdropProps={{ sx: dialogBackdrop }}>
      <Box sx={{ p: 2.25, textAlign: "center" }}>
        <Box sx={{ width: 44, height: 44, mx: "auto", mb: 1.2, borderRadius: RADIUS, display: "grid", placeItems: "center", color: "#dc2626", bgcolor: "#dc262614", animation: `${popIn} .4s ${EASE} .1s backwards`, ...REDUCED }}>
          <WarningAmber sx={{ fontSize: 24 }} />
        </Box>
        <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#1e293b" }}>Delete this record?</Typography>
        <Typography sx={{ fontSize: 12, color: "#64748b", mt: 0.6 }}>This action cannot be undone.</Typography>
      </Box>
      <DialogActions sx={{ px: 2, py: 1.25, gap: 0.5, bgcolor: "#f8fafc", borderTop: "1px solid #eef2f7", justifyContent: "center" }}>
        <Button size="small" onClick={onClose} sx={softBtn("#64748b")}>Cancel</Button>
        <Button size="small" variant="contained" onClick={onConfirm}
          sx={{ ...solidBtn, backgroundImage: "linear-gradient(135deg,#dc2626,#f97316)", "&:hover": { ...solidBtn["&:hover"], boxShadow: "0 6px 16px #dc262655" } }}>Delete</Button>
      </DialogActions>
    </Dialog>
  );
}
DeleteConfirmDialog.propTypes = { record: PropTypes.object, onClose: PropTypes.func.isRequired, onConfirm: PropTypes.func.isRequired };

// ─── Form dialog + fields ────────────────────────────────────────────────────
export function FeeFormDialog({ open, onClose, title, onSubmit, saving, submitLabel = "Save", children, error, accent = DEFAULT_ACCENT }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" TransitionComponent={SlideUp} transitionDuration={280}
      PaperProps={{ sx: dialogPaperSx(accent) }} BackdropProps={{ sx: dialogBackdrop }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.2, color: "#fff", backgroundImage: `linear-gradient(110deg, ${accent}, color-mix(in srgb, ${accent} 55%, #ec4899))` }}>
        <Typography sx={{ fontSize: 14, fontWeight: 800 }}>{title}</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: "#fff", transition: smooth, "&:hover": { bgcolor: "rgba(255,255,255,.2)", transform: "rotate(90deg)" } }}>
          <Close sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
      <DialogContent sx={{ p: 2, bgcolor: "#fcfdff" }}>
        {error ? <Alert severity="error" sx={{ mb: 1.5, fontSize: 12, borderRadius: RADIUS, py: 0.2, animation: `${fadeUp} .3s ${EASE}`, ...REDUCED }}>{error}</Alert> : null}
        <Grid container spacing={1.5} sx={{ mt: 0 }}>{children}</Grid>
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.25, gap: 0.5, bgcolor: "#f8fafc", borderTop: "1px solid #eef2f7" }}>
        <Button size="small" onClick={onClose} sx={softBtn("#64748b")}>Cancel</Button>
        <Button size="small" variant="contained" disabled={saving} onClick={onSubmit} sx={solidBtn}
          startIcon={saving ? <CircularProgress size={13} color="inherit" /> : null}>{submitLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}
FeeFormDialog.propTypes = {
  open: PropTypes.bool.isRequired, onClose: PropTypes.func.isRequired, title: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired, saving: PropTypes.bool, submitLabel: PropTypes.string,
  children: PropTypes.node, error: PropTypes.string, accent: PropTypes.string,
};

const fieldGrid = (span) => ({ xs: 12, sm: span === 12 ? 12 : 6 });

export function FText({ label, value, onChange, required, multiline, rows = 3, type = "text" }) {
  return (
    <Grid item {...fieldGrid(multiline ? 12 : 6)}>
      <TextField fullWidth size="small" label={label} required={required} value={value ?? ""} sx={fieldSx}
        onChange={(e) => onChange(type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
        multiline={multiline} minRows={multiline ? rows : undefined}
        type={type === "number" ? "number" : "text"} />
    </Grid>
  );
}
FText.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool, multiline: PropTypes.bool, rows: PropTypes.number, type: PropTypes.string };

export function FCurrency({ label, value, onChange, required }) {
  return (
    <Grid item xs={12} sm={6}>
      <TextField fullWidth size="small" label={label} required={required} type="number" value={value ?? ""} sx={fieldSx}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        InputProps={{ startAdornment: <InputAdornment position="start"><Box component="span" sx={{ fontSize: 12.5, fontWeight: 700, color: ACC }}>₹</Box></InputAdornment> }} />
    </Grid>
  );
}
FCurrency.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool };

export function FDate({ label, value, onChange, required }) {
  return (
    <Grid item xs={12} sm={6}>
      <TextField fullWidth size="small" label={label} required={required} type="date" value={value ?? ""} sx={fieldSx}
        onChange={(e) => onChange(e.target.value)} InputLabelProps={{ shrink: true }} />
    </Grid>
  );
}
FDate.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool };

export function FSelect({ label, value, onChange, options, required, freeSolo = true }) {
  const opts = (options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Grid item xs={12} sm={6}>
      <Autocomplete
        freeSolo={freeSolo} size="small" fullWidth options={opts} sx={fieldSx} ListboxProps={listboxProps}
        getOptionLabel={(option) => (typeof option === "string" ? option : option?.label || "")}
        isOptionEqualToValue={(option, val) => (typeof val === "string" ? option?.value === val || option?.label === val : option?.value === val?.value)}
        value={(() => {
          if (value === undefined || value === null || value === "") return null;
          return opts.find((o) => o.value === value || o.label === value) || value;
        })()}
        onChange={(_, val) => {
          if (val === null) { onChange(""); return; }
          if (typeof val === "string") { onChange(val); return; }
          onChange(val.value ?? val.label);
        }}
        onInputChange={(_, val, reason) => { if (freeSolo && reason === "input") onChange(val); }}
        renderInput={(params) => <TextField {...params} label={label} required={required} />}
      />
    </Grid>
  );
}
FSelect.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, options: PropTypes.array, required: PropTypes.bool, freeSolo: PropTypes.bool };

// Student picker: onChange(id) plus optional onPick(option) for auto-fill fields
export function FStudentSelect({ label, value, onChange, onPick, options, required }) {
  return (
    <Grid item xs={12} sm={6}>
      <Autocomplete
        size="small" fullWidth options={options || []} sx={fieldSx} ListboxProps={listboxProps}
        getOptionLabel={(option) => (typeof option === "string" ? option : option?.label || "")}
        isOptionEqualToValue={(option, val) => option?.value === (typeof val === "string" ? val : val?.value)}
        value={(options || []).find((o) => o.value === value) || null}
        onChange={(_, val) => {
          if (!val) { onChange(""); onPick?.(null); return; }
          onChange(val.value);
          onPick?.(val);
        }}
        renderInput={(params) => <TextField {...params} label={label} required={required} />}
      />
    </Grid>
  );
}
FStudentSelect.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, onPick: PropTypes.func, options: PropTypes.array, required: PropTypes.bool };

// Repeatable rows editor (fee groups / installments)
export function FRowList({ label, rows, onChange, mode, groupOptions }) {
  const isGroups = mode === "groups";
  const cols = isGroups
    ? [{ key: "name", label: "Group Name", options: groupOptions }, { key: "amount", label: "Amount", type: "number" }]
    : [{ key: "label", label: "Month / Label" }, { key: "amount", label: "Amount", type: "number" }];
  const list = Array.isArray(rows) ? rows : [];
  const update = (i, key, val) => onChange(list.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  return (
    <Grid item xs={12}>
      <Box sx={{ p: 1.25, borderRadius: RADIUS, border: `1px dashed ${tint(45)}`, bgcolor: tint(4) }}>
        <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: `color-mix(in srgb, ${ACC} 80%, #0f172a)`, mb: 1 }}>{label}</Typography>
        {list.map((row, i) => (
          <Stack key={i} direction="row" spacing={1} sx={{ mb: 1, animation: `${fadeUp} .3s ${EASE}`, ...REDUCED }}>
            {cols.map((col) => col.options ? (
              <TextField key={col.key} select size="small" fullWidth label={col.label} value={row[col.key] ?? ""} sx={fieldSx}
                SelectProps={{ MenuProps: { PaperProps: { sx: menuPaperSx } } }}
                onChange={(e) => update(i, col.key, e.target.value)}>
                {col.options.map((opt) => <MenuItem key={opt.value} value={opt.value} sx={menuItemSx}>{opt.label}</MenuItem>)}
              </TextField>
            ) : (
              <TextField key={col.key} size="small" fullWidth label={col.label} sx={fieldSx}
                type={col.type === "number" ? "number" : "text"} value={row[col.key] ?? ""}
                onChange={(e) => update(i, col.key, col.type === "number" ? Number(e.target.value) : e.target.value)} />
            ))}
            <IconButton onClick={() => onChange(list.filter((_, idx) => idx !== i))}
              sx={{ alignSelf: "center", color: "#dc2626", borderRadius: RADIUS_SM, bgcolor: "#dc262612", transition: smooth, "&:hover": { bgcolor: "#dc262626", transform: "scale(1.08)" } }}>
              <DeleteOutline sx={{ fontSize: 17 }} />
            </IconButton>
          </Stack>
        ))}
        <Button size="small" startIcon={<Add sx={{ fontSize: 16 }} />} sx={softBtn("#7c3aed")}
          onClick={() => onChange([...list, isGroups ? { name: "", amount: 0 } : { label: "", amount: 0 }])}>Add Row</Button>
      </Box>
    </Grid>
  );
}
FRowList.propTypes = { label: PropTypes.string.isRequired, rows: PropTypes.array, onChange: PropTypes.func.isRequired, mode: PropTypes.string.isRequired, groupOptions: PropTypes.array };

// Applies common payload computations (totals, balance) shared by dues/demand pages
export function finalizePayload(payload, hasPaidAmount) {
  const next = { ...payload };
  if (next.groups) next.totalAmount = next.groups.reduce((s, g) => s + (Number(g.amount) || 0), 0);
  if (next.installments) next.amount = next.installments.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  if (hasPaidAmount && next.paidAmount !== undefined && (next.totalAmount !== undefined || next.amount !== undefined)) {
    next.balance = (next.totalAmount ?? next.amount ?? 0) - (Number(next.paidAmount) || 0);
  }
  return next;
}
