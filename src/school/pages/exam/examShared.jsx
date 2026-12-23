import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Autocomplete, Box, Button, Card, CardContent, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, Grid, Grow, IconButton,
  InputAdornment, MenuItem, Slide, Snackbar, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import {
  Add, Delete, Edit, Refresh, Search, FormatListBulleted, TaskAlt, HourglassBottom, InboxOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearExamNotice, createExam, deleteExam,
  fetchExam, fetchExamOptions, updateExam,
} from "../../../state/examSlice";
import ExamFx from "./examFx";

/* ═══════════════════════════ Formatters (unchanged API) ═══════════════════════════ */
export const inr = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
export const fmtDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export function getCurrentAcademicSession(options = {}, allSettings = {}) {
  const configuredValues = [
    allSettings?.defaultSession,
    allSettings?.currentSession,
    options?.defaultSession,
    options?.currentSession,
  ];
  for (const configured of configuredValues) {
    const name = typeof configured === "string"
      ? configured
      : configured?.name || configured?.data?.session || configured?.data?.name || configured?.value || "";
    if (name) return name;
  }

  const sessions = Array.isArray(options) ? options : options?.sessions || [];
  const current = sessions.find((session) => session?.isCurrentSession || session?.current);
  return (typeof current === "string" ? current : current?.value) ||
    (typeof sessions[0] === "string" ? sessions[0] : sessions[0]?.value) ||
    "";
}

export function getSessionTermOptions(terms = [], session = "") {
  const termList = Array.isArray(terms) ? terms : [];
  const sessionTerms = session ? termList.filter((term) => term.session === session) : [];
  const availableTerms = sessionTerms.length ? sessionTerms : termList;
  const uniqueTerms = new Map();

  availableTerms.forEach((term) => {
    if (term?.value && !uniqueTerms.has(term.value)) uniqueTerms.set(term.value, term);
  });

  return Array.from(uniqueTerms.values()).map((term) => ({
    ...term,
    session: session || term.session,
    label: session ? `${term.value} (${session})` : term.label,
  }));
}

export const STATUS_COLORS = {
  Active: "success", Paid: "success", Approved: "success", Recovered: "success",
  Promoted: "success", Applied: "success", Sent: "success",
  Pending: "warning", Partial: "info", Issued: "info", Scheduled: "info",
  Draft: "default", Rejected: "error", Cancelled: "error", Inactive: "default",
};

// colourful chip palette per status
const STATUS_STYLE = {
  success: { bg: "#dcfce7", fg: "#15803d", bd: "#86efac" },
  warning: { bg: "#fef3c7", fg: "#b45309", bd: "#fcd34d" },
  info: { bg: "#dbeafe", fg: "#1d4ed8", bd: "#93c5fd" },
  error: { bg: "#fee2e2", fg: "#b91c1c", bd: "#fca5a5" },
  default: { bg: "#f1f5f9", fg: "#64748b", bd: "#cbd5e1" },
};

export const moneyKeys = new Set(["amount", "paidAmount", "totalAmount", "balance", "maxLimit", "value", "fineAmount"]);
export const dateKeys = new Set(["dueDate", "startDate", "endDate", "lastDateOfAdmission", "date", "examDate", "dob", "birthDate", "admissionDate"]);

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

/* ═══════════════════════════ Design tokens ═══════════════════════════ */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const smooth = (props = "all", ms = 250) => `${props} ${ms}ms ${EASE}`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none !important", transition: "none !important" } };

const fadeUp = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); }`;
const rowIn = keyframes`from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); }`;
const pop = keyframes`0% { opacity: 0; transform: scale(.92); } 100% { opacity: 1; transform: scale(1); }`;
const flow = keyframes`0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; }`;
const float = keyframes`0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); }`;

const R = "3px"; // the one (small) border radius used across the module
const FONT = 12;

// Each page gets its own accent colour (picked from the page title)
const THEMES = [
  { c1: "#4f46e5", c2: "#818cf8", tint: "#eef2ff", grad: "linear-gradient(135deg,#4f46e5,#7c3aed)", page: "linear-gradient(135deg,#eef2ff 0%,#f5f3ff 50%,#fdf2f8 100%)" },
  { c1: "#0d9488", c2: "#2dd4bf", tint: "#f0fdfa", grad: "linear-gradient(135deg,#0d9488,#0891b2)", page: "linear-gradient(135deg,#ecfeff 0%,#f0fdfa 50%,#f0fdf4 100%)" },
  { c1: "#ea580c", c2: "#fb923c", tint: "#fff7ed", grad: "linear-gradient(135deg,#ea580c,#e11d48)", page: "linear-gradient(135deg,#fff7ed 0%,#fffbeb 50%,#fef2f2 100%)" },
  { c1: "#db2777", c2: "#f472b6", tint: "#fdf2f8", grad: "linear-gradient(135deg,#db2777,#9333ea)", page: "linear-gradient(135deg,#fdf2f8 0%,#faf5ff 50%,#eff6ff 100%)" },
  { c1: "#2563eb", c2: "#60a5fa", tint: "#eff6ff", grad: "linear-gradient(135deg,#2563eb,#06b6d4)", page: "linear-gradient(135deg,#eff6ff 0%,#ecfeff 50%,#f5f3ff 100%)" },
  { c1: "#16a34a", c2: "#4ade80", tint: "#f0fdf4", grad: "linear-gradient(135deg,#16a34a,#65a30d)", page: "linear-gradient(135deg,#f0fdf4 0%,#fefce8 50%,#ecfeff 100%)" },
  { c1: "#7c3aed", c2: "#a78bfa", tint: "#f5f3ff", grad: "linear-gradient(135deg,#7c3aed,#c026d3)", page: "linear-gradient(135deg,#f5f3ff 0%,#fdf4ff 50%,#eef2ff 100%)" },
  { c1: "#e11d48", c2: "#fb7185", tint: "#fff1f2", grad: "linear-gradient(135deg,#e11d48,#f97316)", page: "linear-gradient(135deg,#fff1f2 0%,#fff7ed 50%,#fdf2f8 100%)" },
];
const RAINBOW = "linear-gradient(90deg,#4f46e5,#06b6d4,#16a34a,#f59e0b,#ef4444,#db2777,#4f46e5)";

export const themeFor = (title = "") => {
  const clean = String(title).replace(/^(Add|Edit)\s+/, "");
  let h = 0;
  for (let i = 0; i < clean.length; i += 1) h = (h * 31 + clean.charCodeAt(i)) % 9973;
  return THEMES[h % THEMES.length];
};

const ThemeCtx = createContext(THEMES[0]);
const useAccent = () => useContext(ThemeCtx);

const useFieldSx = () => {
  const t = useAccent();
  return {
    "& .MuiInputBase-root": { fontSize: FONT, borderRadius: R, background: "#fff", transition: smooth("box-shadow,border-color", 200) },
    "& .MuiInputBase-input": { fontSize: FONT },
    "& .MuiInputLabel-root": { fontSize: FONT },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ea" },
    "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: t.c2 },
    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: t.c1, borderWidth: 1.5 },
    "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${t.c1}1f` },
    "& .MuiInputLabel-root.Mui-focused": { color: t.c1 },
  };
};

/* ═══════════════════════════ Data hook (unchanged) ═══════════════════════════ */
export function useExamResource(resource) {
  const dispatch = useDispatch();
  const { byResource, loading, saving, error, success, options } = useSelector((state) => state.exam);

  useEffect(() => {
    dispatch(fetchExam(resource));
    if (!options) dispatch(fetchExamOptions());
  }, [dispatch, resource, options]);

  const records = useMemo(() => byResource[resource] || [], [byResource, resource]);

  const optionList = (source) => (source && options?.[source]) || [];

  const save = (data, editingId) => {
    if (editingId) dispatch(updateExam({ resource, id: editingId, data }));
    else dispatch(createExam({ resource, data }));
  };
  const remove = (id) => dispatch(deleteExam({ resource, id }));
  const refresh = () => dispatch(fetchExam(resource));

  return { records, loading: Boolean(loading[resource]), saving, error, success, options, optionList, save, remove, refresh, dispatch };
}
useExamResource.propTypes = { resource: PropTypes.string };

/* ═══════════════════════════ Page chrome ═══════════════════════════ */
const btnBase = { textTransform: "none", fontSize: FONT, fontWeight: 600, borderRadius: R, px: 1.6, transition: smooth() };

export function ExamPageShell({ title, description, onRefresh, onAdd, addLabel = "Add New", addIcon, children }) {
  const t = useMemo(() => themeFor(title), [title]);
  return (
    <ThemeCtx.Provider value={t}>
      <ExamFx />
      <Box className="exam-ui" sx={{ p: { xs: 1.5, md: 3 }, background: t.page, minHeight: "calc(100vh - 64px)", animation: `${fadeUp} .4s ${EASE}`, ...NO_MOTION }}>
        <Card sx={{ maxWidth: 1400, mx: "auto", borderRadius: R, border: `1px solid ${t.c1}22`, boxShadow: `0 4px 24px ${t.c1}14`, overflow: "hidden" }}>
          <Box sx={{ height: 4, background: RAINBOW, backgroundSize: "200% 100%", animation: `${flow} 6s linear infinite`, ...NO_MOTION }} />
          <CardContent sx={{ p: { xs: 1.5, md: 2.2 }, "&:last-child": { pb: 2.2 } }}>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5}>
              <Stack direction="row" alignItems="center" spacing={1.4}>
                <Box sx={{ width: 6, height: 34, borderRadius: "3px", background: t.grad, animation: `${float} 3s ease-in-out infinite`, ...NO_MOTION }} />
                <Box>
                  <Typography sx={{ fontSize: 15, fontWeight: 800, background: t.grad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.25 }}>{title}</Typography>
                  {description ? <Typography sx={{ fontSize: 11, color: "#64748b", mt: 0.2 }}>{description}</Typography> : null}
                </Box>
              </Stack>
              <Stack direction="row" gap={1}>
                <Button size="small" startIcon={<Refresh sx={{ transition: smooth("transform", 500) }} />} onClick={onRefresh}
                  sx={{ ...btnBase, color: t.c1, border: `1px solid ${t.c1}44`, background: t.tint, "&:hover": { background: `${t.c1}18`, borderColor: t.c1, "& .MuiSvgIcon-root": { transform: "rotate(180deg)" } } }}>
                  Refresh
                </Button>
                {onAdd ? (
                  <Button size="small" variant="contained" disableElevation startIcon={addIcon || <Add />} onClick={onAdd}
                    sx={{ ...btnBase, background: t.grad, boxShadow: `0 4px 12px ${t.c1}40`, "&:hover": { transform: "translateY(-1px)", boxShadow: `0 8px 18px ${t.c1}55`, filter: "brightness(1.06)" }, "&:active": { transform: "translateY(0)" } }}>
                    {addLabel}
                  </Button>
                ) : null}
              </Stack>
            </Stack>
            {children}
          </CardContent>
        </Card>
      </Box>
    </ThemeCtx.Provider>
  );
}
ExamPageShell.propTypes = {
  title: PropTypes.string.isRequired, description: PropTypes.string,
  onRefresh: PropTypes.func.isRequired, onAdd: PropTypes.func, addLabel: PropTypes.string, addIcon: PropTypes.node, children: PropTypes.node,
};

function useCountUp(target, ms = 700) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / ms);
      setV(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function StatBox({ label, value, color, tint, icon: Icon, delay }) {
  const shown = useCountUp(value);
  return (
    <Grid item xs={4}>
      <Box sx={{
        display: "flex", alignItems: "center", gap: 1.2, p: 1.3, borderRadius: R, border: `1px solid ${color}30`,
        background: `linear-gradient(135deg, ${tint} 0%, ${color}24 100%)`, borderBottom: `3px solid ${color}`, transition: smooth(), cursor: "default",
        animation: `${pop} .45s ${EASE} ${delay}ms backwards`, ...NO_MOTION,
        "&:hover": { transform: "translateY(-3px)", boxShadow: `0 8px 20px ${color}28`, borderColor: `${color}66` },
      }}>
        <Box sx={{ width: 34, height: 34, borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: `linear-gradient(135deg, ${color}, ${color}bb)`, boxShadow: `0 3px 10px ${color}44`, flexShrink: 0 }}>
          <Icon sx={{ fontSize: 17 }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 18, fontWeight: 800, color, lineHeight: 1.1 }}>{shown}</Typography>
          <Typography sx={{ fontSize: 10.5, color: "#64748b", fontWeight: 600, letterSpacing: 0.3 }}>{label}</Typography>
        </Box>
      </Box>
    </Grid>
  );
}
StatBox.propTypes = { label: PropTypes.string, value: PropTypes.number, color: PropTypes.string, tint: PropTypes.string, icon: PropTypes.elementType, delay: PropTypes.number };

export function ExamStatCards({ records }) {
  const stats = useMemo(() => ({
    total: records.length,
    active: records.filter((r) => ["Active", "Paid", "Approved", "Recovered", "Promoted", "Applied", "Sent"].includes(r.status)).length,
    pending: records.filter((r) => ["Pending", "Draft", "Issued", "Scheduled", "Partial"].includes(r.status)).length,
  }), [records]);
  return (
    <Grid container spacing={1.5} sx={{ my: 1.5 }}>
      <StatBox label="Total Records" value={stats.total} color="#2563eb" tint="#eff6ff" icon={FormatListBulleted} delay={0} />
      <StatBox label="Active" value={stats.active} color="#16a34a" tint="#f0fdf4" icon={TaskAlt} delay={70} />
      <StatBox label="Pending" value={stats.pending} color="#d97706" tint="#fffbeb" icon={HourglassBottom} delay={140} />
    </Grid>
  );
}
ExamStatCards.propTypes = { records: PropTypes.array.isRequired };

export function ExamToolbar({ search, setSearch, statusFilter, setStatusFilter, statuses, children }) {
  const t = useAccent();
  const sx = useFieldSx();
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2} sx={{ mb: 1.5, animation: `${fadeUp} .45s ${EASE} .1s backwards`, ...NO_MOTION }}>
      <TextField size="small" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
        sx={{ minWidth: 260, ...sx, "& .MuiInputBase-root": { ...sx["& .MuiInputBase-root"], background: t.tint } }}
        InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: t.c1 }} /></InputAdornment> }} />
      <TextField select size="small" label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ minWidth: 150, ...sx }}>
        <MenuItem value="" sx={{ fontSize: FONT }}>All</MenuItem>
        {statuses.map((s) => <MenuItem key={s} value={s} sx={{ fontSize: FONT }}>{s}</MenuItem>)}
      </TextField>
      {children ? <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1, flexWrap: "wrap" }}>{children}</Box> : null}
    </Stack>
  );
}
ExamToolbar.propTypes = {
  search: PropTypes.string.isRequired, setSearch: PropTypes.func.isRequired,
  statusFilter: PropTypes.string.isRequired, setStatusFilter: PropTypes.func.isRequired,
  statuses: PropTypes.array.isRequired, children: PropTypes.node,
};

// columns: [{ key, label, render?(record) }]
export function ExamTable({ columns, records, onEdit, onDelete, loading, renderActions, actionsLabel = "Action" }) {
  const t = useAccent();
  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 220 }}>
        <CircularProgress size={30} thickness={4} sx={{ color: t.c1 }} />
      </Box>
    );
  }
  const headCell = { fontSize: 10.5, fontWeight: 700, color: "#fff", py: 1, whiteSpace: "nowrap", letterSpacing: 0.4, textTransform: "uppercase", border: 0 };
  const renderCell = (col, record) => {
    if (col.render) {
      const out = col.render(record);
      return typeof out === "function" ? out(record) : out; // supports render: (rec) => (r) => ...
    }
    if (col.key === "status") {
      const s = STATUS_STYLE[STATUS_COLORS[record.status] || "default"];
      return (
        <Chip size="small" label={record.status || "-"}
          sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: "3px", background: s.bg, color: s.fg, border: `1px solid ${s.bd}` }} />
      );
    }
    return cellText(record, col.key);
  };
  return (
    <Box sx={{ borderRadius: R, overflow: "auto", border: `1px solid ${t.c1}22`, animation: `${fadeUp} .5s ${EASE} .15s backwards`, ...NO_MOTION }}>
      <Table size="small" sx={{ "& .MuiTableCell-root": { fontSize: FONT } }}>
        <TableHead>
          <TableRow sx={{ background: t.grad }}>
            <TableCell sx={headCell}>S.No</TableCell>
            {columns.map((col) => <TableCell key={col.key} sx={headCell}>{col.label}</TableCell>)}
            <TableCell sx={{ ...headCell, textAlign: "center" }}>{actionsLabel}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.length ? records.map((record, index) => (
            <TableRow key={record._id} hover
              sx={{
                animation: `${rowIn} .4s ${EASE} ${Math.min(index, 14) * 35}ms backwards`, ...NO_MOTION,
                transition: smooth("background,box-shadow", 200),
                "&:nth-of-type(even)": { background: `${t.tint}99` },
                "&:hover": { background: `${t.c1}12 !important`, boxShadow: `inset 3px 0 0 ${t.c1}` },
                "& td": { borderColor: `${t.c1}14`, color: "#334155" },
              }}>
              <TableCell sx={{ color: `${t.c1} !important`, fontWeight: 700 }}>{index + 1}</TableCell>
              {columns.map((col) => <TableCell key={col.key}>{renderCell(col, record)}</TableCell>)}
              <TableCell sx={{ whiteSpace: "nowrap", textAlign: "center" }}>
                {renderActions ? renderActions(record) : <>
                  <Tooltip title="Edit" arrow>
                    <IconButton size="small" onClick={() => onEdit(record)}
                      sx={{ mr: 0.6, color: "#2563eb", background: "#eff6ff", borderRadius: R, transition: smooth(), "&:hover": { background: "#2563eb", color: "#fff", transform: "translateY(-2px)", boxShadow: "0 4px 10px #2563eb44" } }}>
                      <Edit sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete" arrow>
                    <IconButton size="small" onClick={() => onDelete(record)}
                      sx={{ color: "#e11d48", background: "#fff1f2", borderRadius: R, transition: smooth(), "&:hover": { background: "#e11d48", color: "#fff", transform: "translateY(-2px)", boxShadow: "0 4px 10px #e11d4844" } }}>
                      <Delete sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                </>}
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={columns.length + 2} align="center" sx={{ py: 7, border: 0 }}>
                <Box sx={{ color: "#94a3b8", animation: `${pop} .5s ${EASE}`, ...NO_MOTION }}>
                  <InboxOutlined sx={{ fontSize: 38, color: t.c2, animation: `${float} 3s ease-in-out infinite`, ...NO_MOTION }} />
                  <Typography sx={{ fontSize: 12, fontWeight: 600 }}>No Data</Typography>
                </Box>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Box>
  );
}
ExamTable.propTypes = {
  columns: PropTypes.array.isRequired, records: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired, loading: PropTypes.bool,
  renderActions: PropTypes.func, actionsLabel: PropTypes.string,
};

export function ExamNotices({ error, success, dispatch }) {
  return (
    <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearExamNotice())}
      TransitionComponent={Slide} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
      <Alert severity={error ? "error" : "success"} variant="filled" sx={{ fontSize: FONT, borderRadius: R, boxShadow: "0 8px 24px #0003" }}>{error || success}</Alert>
    </Snackbar>
  );
}
ExamNotices.propTypes = { error: PropTypes.string, success: PropTypes.string, dispatch: PropTypes.func.isRequired };

const dialogPaper = { borderRadius: "3px", overflow: "hidden", boxShadow: "0 24px 60px #0f172a33" };

export function DeleteConfirmDialog({ record, onClose, onConfirm }) {
  return (
    <Dialog open={Boolean(record)} onClose={onClose} TransitionComponent={Grow} PaperProps={{ sx: dialogPaper }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg,#e11d48,#f97316)" }} />
      <DialogTitle sx={{ fontSize: 13, fontWeight: 800, color: "#be123c", display: "flex", alignItems: "center", gap: 1 }}>
        <Delete sx={{ fontSize: 17 }} /> Delete Record
      </DialogTitle>
      <DialogContent sx={{ fontSize: FONT, color: "#475569" }}>
        Are you sure you want to delete this record? This action cannot be undone.
      </DialogContent>
      <DialogActions sx={{ px: 2, pb: 1.5 }}>
        <Button size="small" onClick={onClose} sx={{ ...btnBase, color: "#64748b", "&:hover": { background: "#f1f5f9" } }}>Cancel</Button>
        <Button size="small" variant="contained" disableElevation onClick={onConfirm}
          sx={{ ...btnBase, background: "linear-gradient(135deg,#e11d48,#f97316)", "&:hover": { transform: "translateY(-1px)", boxShadow: "0 6px 16px #e11d4855" } }}>
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}
DeleteConfirmDialog.propTypes = { record: PropTypes.object, onClose: PropTypes.func.isRequired, onConfirm: PropTypes.func.isRequired };

/* ═══════════════════════════ Form dialog + fields ═══════════════════════════ */
export function ExamFormDialog({ open, onClose, title, onSubmit, saving, submitLabel = "Submit", children, error }) {
  const t = useMemo(() => themeFor(title), [title]);
  return (
    <ThemeCtx.Provider value={t}>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" TransitionComponent={Grow} PaperProps={{ sx: dialogPaper }}>
        <Box sx={{ height: 4, background: RAINBOW, backgroundSize: "200% 100%", animation: `${flow} 6s linear infinite`, ...NO_MOTION }} />
        <DialogTitle sx={{ fontSize: 13.5, fontWeight: 800, color: "#fff", background: t.grad, py: 1.3 }}>{title}</DialogTitle>
        <DialogContent dividers sx={{ background: t.tint, borderColor: `${t.c1}22` }}>
          {error ? <Alert severity="error" sx={{ mb: 2, fontSize: FONT, borderRadius: R, animation: `${pop} .3s ${EASE}`, ...NO_MOTION }}>{error}</Alert> : null}
          <Grid container spacing={1.6} sx={{ mt: 0.3 }}>{children}</Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.3 }}>
          <Button size="small" onClick={onClose} sx={{ ...btnBase, color: "#64748b", "&:hover": { background: "#f1f5f9" } }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation disabled={saving} onClick={onSubmit}
            sx={{ ...btnBase, background: t.grad, "&:hover": { transform: "translateY(-1px)", boxShadow: `0 6px 16px ${t.c1}55` }, "&.Mui-disabled": { opacity: 0.6, color: "#fff" } }}>
            {submitLabel}
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeCtx.Provider>
  );
}
ExamFormDialog.propTypes = {
  open: PropTypes.bool.isRequired, onClose: PropTypes.func.isRequired, title: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired, saving: PropTypes.bool, submitLabel: PropTypes.string,
  children: PropTypes.node, error: PropTypes.string,
};

const fieldGrid = (span) => ({ xs: 12, sm: span === 12 ? 12 : 6 });
const listboxProps = { sx: { fontSize: FONT } };

export function FText({ label, value, onChange, required, multiline, rows = 3, type = "text" }) {
  const sx = useFieldSx();
  return (
    <Grid item {...fieldGrid(multiline ? 12 : 6)}>
      <TextField fullWidth size="small" label={label} required={required} value={value ?? ""} sx={sx}
        onChange={(e) => onChange(type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
        multiline={multiline} minRows={multiline ? rows : undefined}
        type={type === "number" ? "number" : "text"} />
    </Grid>
  );
}
FText.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool, multiline: PropTypes.bool, rows: PropTypes.number, type: PropTypes.string };

export function FCurrency({ label, value, onChange, required }) {
  const sx = useFieldSx();
  const t = useAccent();
  return (
    <Grid item xs={12} sm={6}>
      <TextField fullWidth size="small" label={label} required={required} type="number" value={value ?? ""} sx={sx}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        InputProps={{ startAdornment: <InputAdornment position="start"><span style={{ color: t.c1, fontWeight: 700, fontSize: FONT }}>₹</span></InputAdornment> }} />
    </Grid>
  );
}
FCurrency.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool };

export function FDate({ label, value, onChange, required }) {
  const sx = useFieldSx();
  return (
    <Grid item xs={12} sm={6}>
      <TextField fullWidth size="small" label={label} required={required} type="date" value={value ?? ""} sx={sx}
        onChange={(e) => onChange(e.target.value)} InputLabelProps={{ shrink: true }} />
    </Grid>
  );
}
FDate.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired, required: PropTypes.bool };

export function FSelect({ label, value, onChange, options, required, freeSolo = true }) {
  const sx = useFieldSx();
  const opts = (options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Grid item xs={12} sm={6}>
      <Autocomplete
        freeSolo={freeSolo} size="small" fullWidth options={opts} sx={sx} ListboxProps={listboxProps}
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
  const sx = useFieldSx();
  return (
    <Grid item xs={12} sm={6}>
      <Autocomplete
        size="small" fullWidth options={options || []} sx={sx} ListboxProps={listboxProps}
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

const rowBox = (t) => ({
  p: 1, mb: 1, borderRadius: R, background: "#fff", border: `1px solid ${t.c1}22`,
  animation: `${rowIn} .35s ${EASE}`, ...NO_MOTION, transition: smooth(),
  "&:hover": { borderColor: `${t.c1}66`, boxShadow: `0 3px 12px ${t.c1}18` },
});
const labelSx = (t) => ({ fontSize: 10.5, fontWeight: 700, color: t.c1, textTransform: "uppercase", letterSpacing: 0.4, display: "block", mb: 0.8 });
const addBtnSx = (t) => ({ ...btnBase, color: t.c1, background: "#fff", border: `1px dashed ${t.c1}88`, "&:hover": { background: `${t.c1}12`, borderColor: t.c1, transform: "translateY(-1px)" } });
const rmBtnSx = { color: "#e11d48", background: "#fff1f2", borderRadius: R, transition: smooth(), "&:hover": { background: "#e11d48", color: "#fff" } };

// Repeatable rows editor (fee groups / installments)
export function FRowList({ label, rows, onChange, mode, groupOptions }) {
  const t = useAccent();
  const sx = useFieldSx();
  const isGroups = mode === "groups";
  const cols = isGroups
    ? [{ key: "name", label: "Group Name", options: groupOptions }, { key: "amount", label: "Amount", type: "number" }]
    : [{ key: "label", label: "Month / Label" }, { key: "amount", label: "Amount", type: "number" }];
  const list = Array.isArray(rows) ? rows : [];
  const update = (i, key, val) => onChange(list.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  return (
    <Grid item xs={12}>
      <Typography sx={labelSx(t)}>{label}</Typography>
      {list.map((row, i) => (
        <Stack key={i} direction="row" spacing={1} sx={rowBox(t)}>
          {cols.map((col) => col.options ? (
            <TextField key={col.key} select size="small" fullWidth label={col.label} value={row[col.key] ?? ""} sx={sx}
              onChange={(e) => update(i, col.key, e.target.value)}>
              {col.options.map((opt) => <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: FONT }}>{opt.label}</MenuItem>)}
            </TextField>
          ) : (
            <TextField key={col.key} size="small" fullWidth label={col.label} sx={sx}
              type={col.type === "number" ? "number" : "text"} value={row[col.key] ?? ""}
              onChange={(e) => update(i, col.key, col.type === "number" ? Number(e.target.value) : e.target.value)} />
          ))}
          <IconButton sx={rmBtnSx} onClick={() => onChange(list.filter((_, idx) => idx !== i))}><Delete sx={{ fontSize: 15 }} /></IconButton>
        </Stack>
      ))}
      <Button size="small" startIcon={<Add />} sx={addBtnSx(t)} onClick={() => onChange([...list, isGroups ? { name: "", amount: 0 } : { label: "", amount: 0 }])}>Add Row</Button>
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

// Generic repeatable rows editor (subjects, grades, entries, remarks etc.)
export function FCustomRows({ label, rows, onChange, columns }) {
  const t = useAccent();
  const sx = useFieldSx();
  const list = Array.isArray(rows) ? rows : [];
  const update = (i, key, val) => onChange(list.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  return (
    <Grid item xs={12}>
      <Typography sx={labelSx(t)}>{label}</Typography>
      {list.map((row, i) => (
        <Stack key={i} direction="row" spacing={1} sx={rowBox(t)}>
          {columns.map((col) => col.options ? (
            <TextField key={col.key} select size="small" fullWidth label={col.label} value={row[col.key] ?? ""} sx={sx}
              onChange={(e) => update(i, col.key, e.target.value)}>
              {col.options.map((opt) => <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: FONT }}>{opt.label}</MenuItem>)}
            </TextField>
          ) : (
            <TextField key={col.key} size="small" fullWidth label={col.label} sx={sx}
              type={col.type === "number" ? "number" : col.type === "date" ? "date" : "text"}
              InputLabelProps={col.type === "date" ? { shrink: true } : undefined}
              value={row[col.key] ?? ""}
              onChange={(e) => update(i, col.key, col.type === "number" ? Number(e.target.value) : e.target.value)} />
          ))}
          <IconButton sx={rmBtnSx} onClick={() => onChange(list.filter((_, idx) => idx !== i))}><Delete sx={{ fontSize: 15 }} /></IconButton>
        </Stack>
      ))}
      <Button size="small" startIcon={<Add />} sx={addBtnSx(t)} onClick={() => onChange([...list, Object.fromEntries(columns.map((c) => [c.key, c.type === "number" ? 0 : ""]))])}>Add Row</Button>
    </Grid>
  );
}
FCustomRows.propTypes = { label: PropTypes.string.isRequired, rows: PropTypes.array, onChange: PropTypes.func.isRequired, columns: PropTypes.array.isRequired };
