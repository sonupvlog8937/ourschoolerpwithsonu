import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Checkbox, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, FormControl, FormControlLabel, Grid, IconButton, InputLabel,
  MenuItem, Select, Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, Typography, Grow,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import {
  CheckCircle, Close, Delete, ErrorOutline, Message, PendingActions, Refresh, Search, Send,
  Visibility, Email, Sms, GroupAdd, EventAvailable,
} from "@mui/icons-material";
import { clearCommunicationNotice, deleteCommunication, fetchCommunication, sendCommunication, updateCommunicationStatus } from "../../../state/communicationSlice";
import { fetchClassesForDropdown, fetchSectionsForDropdown } from "../../../state/academicModuleSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

/* ---------- animations ---------- */
const rise = keyframes`from{opacity:0;transform:translate3d(0,16px,0)}to{opacity:1;transform:translate3d(0,0,0)}`;
const pop = keyframes`from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}`;
const slideIn = keyframes`from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}`;
const float = keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}`;
const shimmer = keyframes`0%{background-position:0% 50%}100%{background-position:200% 50%}`;
const pulse = keyframes`0%{box-shadow:0 0 0 0 rgba(16,185,129,.5)}70%{box-shadow:0 0 0 7px rgba(16,185,129,0)}100%{box-shadow:0 0 0 0 rgba(16,185,129,0)}`;

const ease = "cubic-bezier(.22,1,.36,1)";
const delay = (i, base = 0.06) => `${i * base}s`;

/* ---------- border radius tokens (kam rounded) ---------- */
const R_CARD = "6px";   // cards, dialogs
const R_SM = "4px";     // buttons, inputs, chips, icon buttons, menus
const R_XS = "2px";     // progress bars, small rows

/* ---------- design tokens ---------- */
const GRADIENTS = [
  "linear-gradient(135deg,#3b82f6,#4f46e5)",
  "linear-gradient(135deg,#34d399,#059669)",
  "linear-gradient(135deg,#fb7185,#f97316)",
  "linear-gradient(135deg,#c084fc,#db2777)",
];
const CHANNEL = {
  sms: { bg: "#fef3c7", fg: "#b45309" },
  email: { bg: "#fce7f3", fg: "#be185d" },
  both: { bg: "#ede9fe", fg: "#6d28d9" },
};
const STATUS = {
  sent: { bg: "#dcfce7", fg: "#15803d" },
  pending: { bg: "#fef3c7", fg: "#b45309" },
  scheduled: { bg: "#dbeafe", fg: "#1d4ed8" },
  failed: { bg: "#fee2e2", fg: "#b91c1c" },
};
const cardSx = {
  borderRadius: R_CARD,
  border: "1px solid #e8ebf4",
  boxShadow: "0 1px 2px rgba(16,24,40,.04), 0 8px 24px -12px rgba(30,41,110,.14)",
  transition: `transform .3s ${ease}, box-shadow .3s ${ease}`,
  "&:hover": { boxShadow: "0 1px 2px rgba(16,24,40,.04), 0 14px 32px -14px rgba(30,41,110,.22)" },
};
const th = { fontWeight: 700, fontSize: 10.5, color: "#56617f", py: 1.3, textTransform: "uppercase", letterSpacing: ".07em", whiteSpace: "nowrap" };
const td = { fontSize: 12, color: "#334155", py: 1.1 };
const MP = { PaperProps: { sx: { borderRadius: R_SM, "& .MuiMenuItem-root": { fontSize: 12.5 } } } };
const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 12.5, borderRadius: R_SM, transition: "box-shadow .25s", "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,.15)" } },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
};

/* ---------- helpers ---------- */
const normalizeRecord = (record = {}) => {
  const payload = record.data || record;
  return {
    ...payload,
    _id: record._id || payload._id || Date.now().toString(),
    title: payload.title || payload.subject || "Group message",
    message: payload.message || "",
    channel: payload.channel || "sms",
    status: payload.status || "Sent",
    createdAt: payload.createdAt || payload.sentAt || record.createdAt || new Date().toISOString(),
    recipientCount: payload.recipientCount ?? (Array.isArray(payload.recipients) ? payload.recipients.length : 0),
    recipients: payload.recipients || [],
  };
};

const useCountUp = (target, duration = 800) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf, start;
    const step = (t) => {
      start = start ?? t;
      const p = Math.min((t - start) / duration, 1);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
};

const StatCard = ({ item, index }) => {
  const n = useCountUp(item.value);
  return (
    <Card sx={{
      borderRadius: R_CARD, color: "#fff", background: item.gradient, position: "relative", overflow: "hidden",
      boxShadow: "0 10px 26px rgba(99,102,241,.22)",
      animation: `${rise} .6s ${ease} both`, animationDelay: delay(index),
      transition: `transform .3s ${ease}`, "&:hover": { transform: "translateY(-4px) scale(1.02)" },
    }}>
      <Box sx={{ position: "absolute", right: -22, top: -22, width: 90, height: 90, borderRadius: "50%", bgcolor: "rgba(255,255,255,.16)" }} />
      <Box sx={{ position: "absolute", right: 18, bottom: -30, width: 70, height: 70, borderRadius: "50%", bgcolor: "rgba(255,255,255,.1)" }} />
      <CardContent sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", "&:last-child": { pb: 2 } }}>
        <Box>
          <Typography sx={{ fontWeight: 800, lineHeight: 1, fontSize: { xs: 24, md: 28 } }}>{n}</Typography>
          <Typography sx={{ mt: 0.8, opacity: 0.95, fontSize: 12 }}>{item.label}</Typography>
        </Box>
        <Box sx={{ width: 38, height: 38, borderRadius: R_SM, bgcolor: "rgba(255,255,255,.22)", display: "grid", placeItems: "center", animation: `${float} 3s ease-in-out infinite`, animationDelay: delay(index, 0.3) }}>
          {item.icon}
        </Box>
      </CardContent>
    </Card>
  );
};

const emptyForm = {
  messageType: "group", title: "", message: "", channel: "both",
  recipients: { classes: [], sections: [], roles: [], individuals: "" },
  priority: "normal", scheduleType: "now", scheduledDate: "", scheduledTime: "", includeAbsentees: true,
};

export default function GroupMessage() {
  useDocumentTitle("Group Message");
  const dispatch = useDispatch();
  const { records, loading, saving, error, success, pagination } = useSelector((state) => state.communication);
  const { dropdownData } = useSelector((state) => state.academicModule);
  const classes = dropdownData?.classes || [];
  const sections = dropdownData?.sections || [];
  const PAGE_SIZE = 10;

  const [openDialog, setOpenDialog] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [viewDialog, setViewDialog] = useState({ open: false, message: null });
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    dispatch(fetchCommunication({ resource: "group-message", page, limit: PAGE_SIZE }));
    dispatch(fetchClassesForDropdown());
    dispatch(fetchSectionsForDropdown());
  }, [dispatch, page]);

  useEffect(() => () => dispatch(clearCommunicationNotice()), [dispatch]);

  const normalizedRecords = useMemo(() => (records || []).map(normalizeRecord), [records]);
  const nowLabel = useMemo(
    () => new Date().toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    []
  );

  const handleOpenDialog = (preset = {}) => {
    setFormData({ ...emptyForm, ...preset });
    setOpenDialog(true);
  };
  const handleCloseDialog = () => setOpenDialog(false);

  const handleSubmit = () => {
    if (!formData.message.trim()) {
      alert("Please enter a message");
      return;
    }
    const payload = {
      resource: "group-message",
      channel: formData.channel,
      messageType: formData.messageType,
      title: formData.title,
      message: formData.message,
      recipients:
        formData.messageType === "individual"
          ? formData.recipients.individuals.split(",").map((i) => i.trim()).filter(Boolean)
          : formData.messageType === "role" ? formData.recipients.roles
          : formData.messageType === "class" ? formData.recipients.classes
          : formData.messageType === "section" ? formData.recipients.sections
          : ["all"],
      priority: formData.priority,
      scheduleType: formData.scheduleType,
      scheduledDate: formData.scheduleType === "scheduled" ? formData.scheduledDate : null,
      scheduledTime: formData.scheduleType === "scheduled" ? formData.scheduledTime : null,
      includeAbsentees: formData.includeAbsentees,
    };
    dispatch(sendCommunication(payload)).then((result) => {
      if (result.type.includes("fulfilled")) {
        handleCloseDialog();
        setPage(1);
        dispatch(fetchCommunication({ resource: "group-message", page: 1, limit: PAGE_SIZE }));
      }
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      dispatch(deleteCommunication({ resource: "group-message", id })).then(() => dispatch(fetchCommunication({ resource: "group-message", page, limit: PAGE_SIZE })));
    }
  };

  const updateStatus = (record, status) => {
    dispatch(updateCommunicationStatus({ resource: "group-message", id: record._id, status }))
      .then(() => dispatch(fetchCommunication({ resource: "group-message", page, limit: PAGE_SIZE })));
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "sent": return "success";
      case "scheduled": return "info";
      case "pending": return "warning";
      case "failed": return "error";
      default: return "default";
    }
  };
  const statusStyle = (s) => STATUS[s?.toLowerCase()] || { bg: "#f1f5f9", fg: "#475569" };
  const statusIcon = (s) => {
    switch (s?.toLowerCase()) {
      case "sent": return <CheckCircle sx={{ fontSize: 13 }} />;
      case "pending": return <PendingActions sx={{ fontSize: 13 }} />;
      case "failed": return <ErrorOutline sx={{ fontSize: 13 }} />;
      case "scheduled": return <EventAvailable sx={{ fontSize: 13 }} />;
      default: return <Message sx={{ fontSize: 13 }} />;
    }
  };

  const filteredRecords = normalizedRecords.filter((record) => {
    const matchesStatus = filterStatus === "all" || record.status?.toLowerCase() === filterStatus;
    const query = searchQuery.toLowerCase();
    const matchesQuery = !query || `${record.title || ""} ${record.message || ""}`.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const totalPages = Math.max(1, pagination?.totalPages || 1);
  const totalRecords = pagination?.total || normalizedRecords.length;

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, totalPages));
  }, [totalPages]);

  const count = (s) => normalizedRecords.filter((i) => i.status?.toLowerCase() === s).length;
  const stats = { total: normalizedRecords.length, sent: count("sent"), pending: count("pending"), scheduled: count("scheduled"), failed: count("failed") };
  const pct = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);
  const deliveryPercent = pct(stats.sent);
  const pendingPercent = pct(stats.pending);
  const failedPercent = pct(stats.failed);

  const recentActivities = normalizedRecords.slice(0, 4).map((record, index) => ({
    title: `${record.title || "Group message"} sent to ${record.recipientCount || 0} recipients`,
    time: record.createdAt ? new Date(record.createdAt).toLocaleDateString() : "Just now",
    tone: index % 2 === 0 ? "message" : "email",
  }));

  const statCards = [
    { label: "Total Messages", value: stats.total, gradient: GRADIENTS[0], icon: <Message sx={{ fontSize: 20 }} /> },
    { label: "Sent", value: stats.sent, gradient: GRADIENTS[1], icon: <CheckCircle sx={{ fontSize: 20 }} /> },
    { label: "Pending", value: stats.pending, gradient: GRADIENTS[2], icon: <PendingActions sx={{ fontSize: 20 }} /> },
    { label: "Scheduled", value: stats.scheduled, gradient: GRADIENTS[3], icon: <EventAvailable sx={{ fontSize: 20 }} /> },
  ];

  const quickActions = [
    { label: "Send Message", bg: "linear-gradient(135deg,#d1fae5,#a7f3d0)", fg: "#047857", icon: <Send sx={{ fontSize: 18 }} />, preset: { channel: "both" } },
    { label: "Send Email", bg: "linear-gradient(135deg,#dbeafe,#bfdbfe)", fg: "#1d4ed8", icon: <Email sx={{ fontSize: 18 }} />, preset: { channel: "email" } },
    { label: "Send SMS", bg: "linear-gradient(135deg,#fef3c7,#fde68a)", fg: "#b45309", icon: <Sms sx={{ fontSize: 18 }} />, preset: { channel: "sms" } },
    { label: "Add Group", bg: "linear-gradient(135deg,#ede9fe,#fbcfe8)", fg: "#7e22ce", icon: <GroupAdd sx={{ fontSize: 18 }} />, preset: { messageType: "class" } },
  ];

  const setRecipients = (key, value) => setFormData({ ...formData, recipients: { ...formData.recipients, [key]: value } });
  const updateForm = (key) => (e) => setFormData({ ...formData, [key]: e.target.value });

  return (
    <Box sx={{
      minHeight: "100vh", p: { xs: 2, md: 3 }, fontSize: 13, fontFamily: '"Inter","Segoe UI",Roboto,Arial,sans-serif',WebkitFontSmoothing: "antialiased",
      background: "linear-gradient(135deg,#f3f0ff 0%,#f8f9ff 38%,#fff5f7 100%)",
      "@media (prefers-reduced-motion: reduce)": { "*": { animation: "none !important", transition: "none !important" } },
    }}>
      {/* top bar */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5, animation: `${slideIn} .5s ${ease} both` }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.3, background: "linear-gradient(90deg,#6366f1,#ec4899,#06b6d4,#6366f1)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: `${shimmer} 6s linear infinite` }}>
          / School / Communicate / Group-message
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.6, py: 0.7, borderRadius: R_SM, bgcolor: "#fff", boxShadow: "0 4px 14px rgba(99,102,241,.12)" }}>
          <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#10b981", animation: `${pulse} 2s infinite` }} />
          <Typography sx={{ color: "#475569", fontWeight: 600, fontSize: 11.5 }}>{nowLabel}</Typography>
        </Box>
      </Box>

      {/* stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {statCards.map((item, i) => (
          <Grid item xs={6} md={3} key={item.label}><StatCard item={item} index={i} /></Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ ...cardSx, mb: 3, animation: `${rise} .6s ${ease} .25s both` }}>
            <CardContent sx={{ p: 2.2, "&:last-child": { pb: 2.2 } }}>
              <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
                <Box>
                  <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#7c3aed", mb: 0.5 }}>Communicate</Typography>
                  <Typography sx={{ fontSize: 19, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.02em", background: "linear-gradient(90deg,#7c3aed,#db2777 60%,#f97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block" }}>Group Message</Typography>
                  <Typography sx={{ color: "#64748b", fontSize: 12 }}>Manage school communication records</Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Button
                    startIcon={<Refresh sx={{ fontSize: 16, transition: "transform .5s", ".MuiButton-root:hover &": { transform: "rotate(180deg)" } }} />}
                    onClick={() => {
                      setPage(1);
                      dispatch(fetchCommunication({ resource: "group-message", page: 1, limit: PAGE_SIZE }));
                    }}
                    sx={{ textTransform: "none", borderRadius: R_SM, px: 1.8, fontSize: 12, color: "#e11d48", bgcolor: "#fff", border: "1px solid #fb7185", transition: `all .25s ${ease}`, "&:hover": { bgcolor: "#fff1f2", transform: "translateY(-1px)" } }}
                  >Refresh</Button>
                  <Button
                    variant="contained" startIcon={<Send sx={{ fontSize: 16 }} />} onClick={() => handleOpenDialog()}
                    sx={{ textTransform: "none", borderRadius: R_SM, px: 2.2, fontSize: 12, fontWeight: 700, boxShadow: "0 6px 16px rgba(99,102,241,.35)", background: "linear-gradient(135deg,#10b981,#059669)", transition: `all .25s ${ease}`, "&:hover": { transform: "translateY(-2px)", boxShadow: "0 10px 22px rgba(236,72,153,.35)", background: "linear-gradient(135deg,#4f46e5,#db2777)" }, "&:active": { transform: "scale(.97)" } }}
                  >Add Message</Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ ...cardSx, animation: `${rise} .6s ${ease} .35s both` }}>
            <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
              <Box sx={{ px: 2.2, py: 1.8, display: "flex", flexDirection: { xs: "column", md: "row" }, justifyContent: "space-between", gap: 2, alignItems: { xs: "stretch", md: "center" } }}>
                <TextField
                  size="small" fullWidth value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search message..."
                  InputProps={{ startAdornment: <Search sx={{ color: "#8b5cf6", mr: 1, fontSize: 18 }} /> }}
                  sx={{ maxWidth: { md: 380 }, ...fieldSx }}
                />
                <Select size="small" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} MenuProps={MP} sx={{ minWidth: 140, borderRadius: R_SM, fontSize: 12.5, bgcolor: "#f5f3ff" }}>
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="sent">Sent</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                  <MenuItem value="scheduled">Scheduled</MenuItem>
                </Select>
              </Box>

              {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}><CircularProgress size={30} sx={{ color: "#8b5cf6" }} /></Box>
              ) : (
                <>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ background: "linear-gradient(180deg,#fafbff,#f1f3fb)" }}>
                          {["Channel", "Recipients", "Subject", "Message", "Status", "Sent At", "Action"].map((h) => <TableCell key={h} sx={th}>{h}</TableCell>)}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredRecords.length > 0 ? filteredRecords.map((record, i) => {
                          const ch = CHANNEL[record.channel?.toLowerCase()] || CHANNEL.sms;
                          const st = statusStyle(record.status);
                          return (
                            <TableRow key={record._id} hover sx={{ animation: `${slideIn} .45s ${ease} both`, animationDelay: `${Math.min(i, 10) * 0.04}s`, transition: "background .2s, transform .2s", "&:hover": { bgcolor: "#f5f3ff !important", transform: "translateX(3px)" } }}>
                              <TableCell sx={td}><Chip label={String(record.channel || "sms").toUpperCase()} size="small" sx={{ borderRadius: R_SM, bgcolor: ch.bg, color: ch.fg, fontWeight: 700, fontSize: 10.5, height: 22 }} /></TableCell>
                              <TableCell sx={td}>
                                <Box sx={{ display: "inline-grid", placeItems: "center", minWidth: 26, height: 22, px: 1, borderRadius: R_SM, bgcolor: "#e0f2fe", color: "#0369a1", fontWeight: 700, fontSize: 11 }}>{record.recipientCount || 0}</Box>
                              </TableCell>
                              <TableCell sx={{ ...td, fontWeight: 600, color: "#1e1b4b" }}>{record.title || "-"}</TableCell>
                              <TableCell sx={{ ...td, maxWidth: 220 }}>
                                <Typography sx={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 200 }}>{record.message || "-"}</Typography>
                              </TableCell>
                              <TableCell sx={td}>
                                <Select size="small" value={record.status || "Sent"} onChange={(e) => updateStatus(record, e.target.value)} MenuProps={MP}
                                  sx={{ minWidth: 110, height: 26, fontSize: 11, fontWeight: 700, borderRadius: R_SM, bgcolor: st.bg, color: st.fg, "& .MuiSelect-select": { py: 0.3, px: 1 }, "& .MuiOutlinedInput-notchedOutline": { border: "none" } }}>
                                  {["Sent", "Delivered", "Failed", "Scheduled"].map((s) => <MenuItem key={s} value={s} sx={{ fontSize: 12 }}>{s}</MenuItem>)}
                                </Select>
                              </TableCell>
                              <TableCell sx={{ ...td, whiteSpace: "nowrap", color: "#64748b" }}>{record.createdAt ? new Date(record.createdAt).toLocaleString() : "-"}</TableCell>
                              <TableCell sx={td}>
                                <Stack direction="row" spacing={0.8}>
                                  <IconButton size="small" onClick={() => setViewDialog({ open: true, message: record })} sx={{ borderRadius: R_SM, bgcolor: "#e0e7ff", color: "#4f46e5", transition: "all .2s", "&:hover": { bgcolor: "#c7d2fe", transform: "scale(1.12)" } }}><Visibility sx={{ fontSize: 16 }} /></IconButton>
                                  <IconButton size="small" onClick={() => handleDelete(record._id)} sx={{ borderRadius: R_SM, bgcolor: "#ffe4e6", color: "#e11d48", transition: "all .2s", "&:hover": { bgcolor: "#fecdd3", transform: "scale(1.12)" } }}><Delete sx={{ fontSize: 16 }} /></IconButton>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          );
                        }) : (
                          <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 6, color: "#64748b" }}>
                              <Message sx={{ fontSize: 34, color: "#a78bfa", opacity: 0.6, mb: 1, animation: `${float} 3s ease-in-out infinite` }} />
                              <Typography sx={{ fontSize: 12.5 }}>No messages found</Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  {totalPages > 1 && (
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2.2, py: 1.5, borderTop: "1px solid #e2e8f0", bgcolor: "#faf5ff" }}>
                      <Typography sx={{ fontSize: 12, color: "#475569" }}>Showing {normalizedRecords.length} of {totalRecords} messages</Typography>
                      <Stack direction="row" spacing={1}>
                        <Button variant="outlined" size="small" disabled={page === 1 || loading} onClick={() => setPage((current) => Math.max(1, current - 1))} sx={{ textTransform: "none", fontSize: 11.5, borderRadius: R_SM }}>Previous</Button>
                        <Button variant="contained" size="small" disabled={page >= totalPages || loading} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} sx={{ textTransform: "none", fontSize: 11.5, borderRadius: R_SM, background: "linear-gradient(135deg,#6366f1,#ec4899)" }}>Next</Button>
                      </Stack>
                    </Box>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ ...cardSx, mb: 3, animation: `${rise} .6s ${ease} .3s both` }}>
            <CardContent>
              <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 1.5, color: "#1e1b4b" }}>Message Statistics</Typography>
              <Box sx={{ display: "flex", justifyContent: "center", my: 1 }}>
                <Box sx={{ width: 150, height: 150, borderRadius: "50%", display: "grid", placeItems: "center", animation: `${pop} .8s ${ease} .5s both`, background: stats.total ? `conic-gradient(#10b981 0 ${deliveryPercent}%, #f59e0b ${deliveryPercent}% ${deliveryPercent + pendingPercent}%, #ef4444 ${deliveryPercent + pendingPercent}% ${deliveryPercent + pendingPercent + failedPercent}%, #8b5cf6 ${deliveryPercent + pendingPercent + failedPercent}% 100%)` : "#e2e8f0", boxShadow: "0 8px 24px rgba(139,92,246,.25)" }}>
                  <Box sx={{ width: 98, height: 98, borderRadius: "50%", bgcolor: "#fff", display: "grid", placeItems: "center" }}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography sx={{ fontWeight: 800, fontSize: 22, color: "#1e1b4b", lineHeight: 1 }}>{deliveryPercent}%</Typography>
                      <Typography sx={{ fontSize: 10, color: "#64748b" }}>delivered</Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
              <Stack spacing={1.2} sx={{ mt: 2 }}>
                {[["Delivered", "#10b981", deliveryPercent], ["Pending", "#f59e0b", pendingPercent], ["Failed", "#ef4444", failedPercent]].map(([label, color, value]) => (
                  <Box key={label}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: color }} />
                        <Typography sx={{ fontSize: 12 }}>{label}</Typography>
                      </Box>
                      <Typography sx={{ fontWeight: 700, fontSize: 12 }}>{value}%</Typography>
                    </Box>
                    <Box sx={{ height: 5, borderRadius: R_XS, bgcolor: "#f1f5f9", overflow: "hidden" }}>
                      <Box sx={{ height: "100%", width: `${value}%`, bgcolor: color, borderRadius: R_XS, transition: `width 1s ${ease}` }} />
                    </Box>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ ...cardSx, mb: 3, animation: `${rise} .6s ${ease} .4s both` }}>
            <CardContent>
              <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 1.5, color: "#1e1b4b" }}>Quick Actions</Typography>
              <Grid container spacing={1.2}>
                {quickActions.map((a) => (
                  <Grid item xs={6} key={a.label}>
                    <Box role="button" tabIndex={0} onClick={() => handleOpenDialog(a.preset)} onKeyDown={(e) => e.key === "Enter" && handleOpenDialog(a.preset)}
                      sx={{ cursor: "pointer", display: "flex", alignItems: "center", flexDirection: "column", gap: 0.8, background: a.bg, color: a.fg, borderRadius: R_SM, py: 1.8, textAlign: "center", transition: `all .3s ${ease}`, "&:hover": { transform: "translateY(-4px)", boxShadow: `0 10px 20px ${a.fg}33` }, "&:active": { transform: "scale(.96)" }, "&:focus-visible": { outline: `2px solid ${a.fg}` } }}>
                      {a.icon}
                      <Typography sx={{ fontWeight: 600, fontSize: 11.5 }}>{a.label}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ ...cardSx, animation: `${rise} .6s ${ease} .5s both` }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.2 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#1e1b4b" }}>Recent Activities</Typography>
                <Typography sx={{ color: "#6366f1", fontWeight: 700, fontSize: 11, cursor: "pointer", "&:hover": { textDecoration: "underline" } }}>View All →</Typography>
              </Box>
              <Stack spacing={1}>
                {recentActivities.length ? recentActivities.map((item, i) => (
                  <Box key={`${item.title}-${i}`} sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, py: 0.8, px: 1, borderRadius: R_XS, animation: `${slideIn} .5s ${ease} both`, animationDelay: `${0.6 + i * 0.08}s`, transition: "background .2s", "&:hover": { bgcolor: "#f5f3ff" } }}>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Box sx={{ width: 28, height: 28, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", bgcolor: item.tone === "email" ? "#fce7f3" : "#e0f2fe", color: item.tone === "email" ? "#be185d" : "#0369a1" }}>
                        <Message sx={{ fontSize: 14 }} />
                      </Box>
                      <Typography sx={{ color: "#334155", maxWidth: 190, fontSize: 12 }}>{item.title}</Typography>
                    </Box>
                    <Typography sx={{ color: "#94a3b8", whiteSpace: "nowrap", fontSize: 10.5 }}>{item.time}</Typography>
                  </Box>
                )) : (
                  <Typography sx={{ color: "#64748b", py: 1.5, fontSize: 12 }}>No communication activity yet.</Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* compose dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth TransitionComponent={Grow} transitionDuration={350} PaperProps={{ sx: { borderRadius: R_CARD, overflow: "hidden" } }}>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#fff", py: 1.5, background: "linear-gradient(135deg,#6366f1,#ec4899,#f59e0b)", backgroundSize: "200% auto", animation: `${shimmer} 8s linear infinite` }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700 }}>Compose Group Message</Typography>
          <IconButton onClick={handleCloseDialog} size="small" sx={{ borderRadius: R_SM, color: "#fff", transition: "transform .3s", "&:hover": { transform: "rotate(90deg)" } }}><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 3, "& .MuiGrid-item": { animation: `${rise} .4s ${ease} both` } }}>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={12}>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <InputLabel>Message Type</InputLabel>
                <Select value={formData.messageType} label="Message Type" MenuProps={MP} onChange={updateForm("messageType")}>
                  <MenuItem value="group">Group</MenuItem>
                  <MenuItem value="class">Class</MenuItem>
                  <MenuItem value="section">Section</MenuItem>
                  <MenuItem value="role">Role</MenuItem>
                  <MenuItem value="individual">Individual</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {formData.messageType === "class" && (
              <Grid item xs={12}><FormControl fullWidth size="small" sx={fieldSx}>
                <InputLabel>Select classes</InputLabel>
                <Select multiple value={formData.recipients.classes} label="Select classes" MenuProps={MP} onChange={(e) => setRecipients("classes", e.target.value)}>
                  {classes.map((item) => <MenuItem key={item._id} value={item._id}>{item.class_text}</MenuItem>)}
                </Select>
              </FormControl></Grid>
            )}
            {formData.messageType === "section" && (
              <Grid item xs={12}><FormControl fullWidth size="small" sx={fieldSx}>
                <InputLabel>Select sections</InputLabel>
                <Select multiple value={formData.recipients.sections} label="Select sections" MenuProps={MP} onChange={(e) => setRecipients("sections", e.target.value)}>
                  {sections.map((item) => <MenuItem key={item._id} value={item._id}>{item.name}</MenuItem>)}
                </Select>
              </FormControl></Grid>
            )}
            {formData.messageType === "role" && (
              <Grid item xs={12}><FormControl fullWidth size="small" sx={fieldSx}>
                <InputLabel>Select roles</InputLabel>
                <Select multiple value={formData.recipients.roles} label="Select roles" MenuProps={MP} onChange={(e) => setRecipients("roles", e.target.value)}>
                  <MenuItem value="parent">Parents</MenuItem>
                  <MenuItem value="teacher">Teachers</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
                </Select>
              </FormControl></Grid>
            )}
            {formData.messageType === "individual" && (
              <Grid item xs={12}><TextField fullWidth size="small" label="Phone numbers (comma separated)" multiline rows={2} value={formData.recipients.individuals} onChange={(e) => setRecipients("individuals", e.target.value)} sx={fieldSx} /></Grid>
            )}

            <Grid item xs={12}><TextField fullWidth size="small" label="Title" value={formData.title} onChange={updateForm("title")} sx={fieldSx} /></Grid>
            <Grid item xs={12}><TextField fullWidth size="small" label="Message" multiline rows={5} value={formData.message} onChange={updateForm("message")} required sx={fieldSx} /></Grid>

            <Grid item xs={12} md={6}><FormControl fullWidth size="small" sx={fieldSx}>
              <InputLabel>Channel</InputLabel>
              <Select value={formData.channel} label="Channel" MenuProps={MP} onChange={updateForm("channel")}>
                <MenuItem value="sms">SMS</MenuItem><MenuItem value="email">Email</MenuItem><MenuItem value="both">Both</MenuItem>
              </Select>
            </FormControl></Grid>

            <Grid item xs={12} md={6}><FormControl fullWidth size="small" sx={fieldSx}>
              <InputLabel>Priority</InputLabel>
              <Select value={formData.priority} label="Priority" MenuProps={MP} onChange={updateForm("priority")}>
                <MenuItem value="low">Low</MenuItem><MenuItem value="normal">Normal</MenuItem><MenuItem value="high">High</MenuItem><MenuItem value="urgent">Urgent</MenuItem>
              </Select>
            </FormControl></Grid>

            <Grid item xs={12} md={6}><FormControl fullWidth size="small" sx={fieldSx}>
              <InputLabel>Send option</InputLabel>
              <Select value={formData.scheduleType} label="Send option" MenuProps={MP} onChange={updateForm("scheduleType")}>
                <MenuItem value="now">Send Now</MenuItem><MenuItem value="scheduled">Schedule</MenuItem>
              </Select>
            </FormControl></Grid>

            {formData.scheduleType === "scheduled" && (
              <>
                <Grid item xs={12} md={6}><TextField fullWidth size="small" type="date" label="Date" value={formData.scheduledDate} InputLabelProps={{ shrink: true }} onChange={updateForm("scheduledDate")} sx={fieldSx} /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth size="small" type="time" label="Time" value={formData.scheduledTime} InputLabelProps={{ shrink: true }} onChange={updateForm("scheduledTime")} sx={fieldSx} /></Grid>
              </>
            )}

            <Grid item xs={12}>
              <FormControlLabel control={<Checkbox size="small" checked={formData.includeAbsentees} onChange={(e) => setFormData({ ...formData, includeAbsentees: e.target.checked })} sx={{ color: "#a78bfa", "&.Mui-checked": { color: "#8b5cf6" } }} />} label={<Typography sx={{ fontSize: 12.5 }}>Include absent students</Typography>} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.8, bgcolor: "#faf5ff" }}>
          <Button onClick={handleCloseDialog} sx={{ textTransform: "none", fontSize: 12.5, color: "#64748b", borderRadius: R_SM }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving || !formData.message.trim()} startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <Send sx={{ fontSize: 15 }} />}
            sx={{ textTransform: "none", fontSize: 12.5, borderRadius: R_SM, px: 2.4, background: "linear-gradient(135deg,#6366f1,#ec4899)", transition: `all .25s ${ease}`, "&:hover": { transform: "translateY(-1px)", boxShadow: "0 8px 18px rgba(236,72,153,.3)" } }}>
            {saving ? "Sending..." : "Send Message"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* view dialog */}
      <Dialog open={viewDialog.open} onClose={() => setViewDialog({ ...viewDialog, open: false })} maxWidth="sm" fullWidth TransitionComponent={Grow} transitionDuration={300} PaperProps={{ sx: { borderRadius: R_CARD } }}>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700, color: "#fff", py: 1.5, background: "linear-gradient(135deg,#06b6d4,#6366f1)" }}>Message Details</DialogTitle>
        <DialogContent dividers>
          {viewDialog.message && (
            <Stack spacing={2}>
              <Box><Typography sx={{ color: "#8b5cf6", fontSize: 11, fontWeight: 700 }}>Title</Typography><Typography sx={{ fontWeight: 600, fontSize: 13.5 }}>{viewDialog.message.title || "-"}</Typography></Box>
              <Divider />
              <Box><Typography sx={{ color: "#8b5cf6", fontSize: 11, fontWeight: 700 }}>Message</Typography><Typography sx={{ fontSize: 13 }}>{viewDialog.message.message || "-"}</Typography></Box>
              <Box sx={{ display: "flex", gap: 3 }}>
                <Box>
                  <Typography sx={{ color: "#8b5cf6", fontSize: 11, fontWeight: 700 }}>Channel</Typography>
                  <Chip label={String(viewDialog.message.channel || "sms").toUpperCase()} size="small" sx={{ borderRadius: R_SM, mt: 0.5, fontSize: 10.5, fontWeight: 700, bgcolor: (CHANNEL[viewDialog.message.channel?.toLowerCase()] || CHANNEL.sms).bg, color: (CHANNEL[viewDialog.message.channel?.toLowerCase()] || CHANNEL.sms).fg }} />
                </Box>
                <Box>
                  <Typography sx={{ color: "#8b5cf6", fontSize: 11, fontWeight: 700 }}>Status</Typography>
                  <Chip label={viewDialog.message.status || "Sent"} color={getStatusColor(viewDialog.message.status)} size="small" sx={{ borderRadius: R_SM, mt: 0.5, fontSize: 10.5, fontWeight: 700 }} />
                </Box>
              </Box>
              <Box><Typography sx={{ color: "#8b5cf6", fontSize: 11, fontWeight: 700 }}>Date</Typography><Typography sx={{ fontSize: 13 }}>{viewDialog.message.createdAt ? new Date(viewDialog.message.createdAt).toLocaleString() : "-"}</Typography></Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setViewDialog({ ...viewDialog, open: false })} sx={{ textTransform: "none", fontSize: 12.5, borderRadius: R_SM }}>Close</Button></DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearCommunicationNotice())}>
        <Alert severity={error ? "error" : "success"} variant="filled" sx={{ fontSize: 12.5, borderRadius: R_SM }} onClose={() => dispatch(clearCommunicationNotice())}>{error || success}</Alert>
      </Snackbar>
    </Box>
  );
}