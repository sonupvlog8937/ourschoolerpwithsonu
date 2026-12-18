import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearBehaviourNotice,
  deleteBehaviour,
  fetchEscalationTickets,
  raiseEscalationTicket,
  updateEscalationTicketStatus,
} from "../../../state/behaviourSlice";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  OutlinedInput,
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
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

const C = {
  accent: "#ef5a29", accentDark: "#d9481a", accentBg: "#fff0ea",
  blue: "#2f6fed", blueBg: "#e9f0ff",
  teal: "#0f9d8a", tealBg: "#e3f6f3",
  violet: "#7c4dff", violetBg: "#f0eaff",
  amber: "#d98f00", amberBg: "#fff4d9",
  rose: "#e5365b", roseBg: "#ffe8ed",
  green: "#1fa35c", greenBg: "#e6f7ee",
  ink: "#1e293b", sub: "#475569", muted: "#94a3b8",
  line: "#e7eaf2", page: "#f3f5fb", head: "#f7f8fd",
};

const R = "4px";

const R_SM = "3px";

const EASE = "all 0.18s ease";

const RAINBOW = `linear-gradient(90deg, ${C.accent}, ${C.amber}, ${C.green}, ${C.teal}, ${C.blue}, ${C.violet})`;

const BANNER_BG = `linear-gradient(90deg, ${C.accent} 0%, #f2762f 55%, ${C.amber} 100%)`;

const pageSx = { p: { xs: 1.5, sm: 2.5 }, bgcolor: C.page, minHeight: "100%" };

const paperSx = {
  borderRadius: R,
  overflow: "hidden",
  border: `1px solid ${C.line}`,
  bgcolor: "#ffffff",
  boxShadow: "0 1px 3px rgba(30, 41, 59, 0.05)",
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R_SM,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: "#dde2ec", transition: EASE },
    "&:hover fieldset": { borderColor: "#b6bfd0" },
    "&.Mui-focused fieldset": {
      borderColor: C.accent,
      borderWidth: "1px",
      boxShadow: `0 0 0 3px ${C.accentBg}`,
    },
  },
  "& .MuiInputBase-input::placeholder": { fontSize: "12.5px" },
  "& .MuiFormHelperText-root": { fontSize: "11px", mx: 0 },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: R,
      mt: 0.5,
      border: `1px solid ${C.line}`,
      boxShadow: "0 6px 18px rgba(30,41,59,0.10)",
      "& .MuiMenuItem-root": { fontSize: "12.5px", minHeight: 32 },
    },
  },
};

const primaryBtn = {
  backgroundColor: C.accent,
  color: "#fff",
  "&:hover": { backgroundColor: C.accentDark },
  textTransform: "none",
  fontWeight: 600,
  fontSize: "12.5px",
  borderRadius: R_SM,
  px: 1.75,
  py: 0.7,
  boxShadow: "none",
  transition: EASE,
  "&.Mui-disabled": { backgroundColor: "#eef1f6", color: "#b3bccb" },
};

const bannerBtn = {
  bgcolor: "#ffffff",
  color: C.accent,
  fontWeight: 600,
  fontSize: "12.5px",
  textTransform: "none",
  borderRadius: R_SM,
  px: 1.75,
  py: 0.7,
  boxShadow: "none",
  transition: EASE,
  "&:hover": { bgcolor: C.accentBg, boxShadow: "none" },
};

const ghostBtn = {
  textTransform: "none",
  fontWeight: 500,
  fontSize: "12.5px",
  borderRadius: R_SM,
  borderColor: "#d5dbe6",
  color: C.sub,
  px: 1.75,
  py: 0.7,
  transition: EASE,
  "&:hover": { borderColor: "#b6bfd0", backgroundColor: C.head },
};

const actionBtn = (color, bg) => ({
  color,
  backgroundColor: "transparent",
  borderRadius: R_SM,
  p: 0.7,
  transition: EASE,
  "&:hover": { backgroundColor: bg },
});

const labelSx = { fontSize: "12px", fontWeight: 600, color: C.sub, mb: 0.6 };

const tableWrapSx = { border: `1px solid ${C.line}`, borderRadius: R, overflowX: "auto" };

const headRowSx = {
  bgcolor: C.head,
  "& th": {
    fontWeight: 700,
    fontSize: "12px",
    color: C.sub,
    py: 1.25,
    whiteSpace: "nowrap",
    borderBottom: `1px solid ${C.line}`,
  },
};

const rowSx = (hoverBg = C.head, accent) => ({
  transition: "background-color 0.15s ease",
  "&:hover": { backgroundColor: `${hoverBg} !important` },
  "&:last-of-type td": { borderBottom: "none" },
  "& td": { fontSize: "12.5px", color: C.ink, py: 1, borderBottom: `1px solid ${C.line}` },
  ...(accent ? { "& td:first-of-type": { borderLeft: `3px solid ${accent}` } } : {}),
});

const dialogPaper = { sx: { borderRadius: R, overflow: "hidden" } };

const dialogActionsSx = { px: 2.5, py: 1.5, gap: 1, borderTop: `1px solid ${C.line}`, bgcolor: C.head };

const fmtDate = (v) => (v ? new Date(v).toLocaleDateString("en-IN") : "-");

const statusStyle = (status) =>
  String(status).toLowerCase() === "closed"
    ? { fg: C.green, bg: C.greenBg }
    : { fg: C.amber, bg: C.amberBg };

const Req = () => (
  <Box component="span" sx={{ color: C.rose, mr: 0.5 }}>
    *
  </Box>
);

function Tag({ label, fg, bg, onClick, title }) {
  return (
    <Box
      component={onClick ? "button" : "span"}
      type={onClick ? "button" : undefined}
      onClick={onClick}
      title={title}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 0.9,
        py: 0.2,
        fontFamily: "inherit",
        fontSize: "11.5px",
        fontWeight: 700,
        lineHeight: "18px",
        color: fg,
        bgcolor: bg,
        border: `1px solid ${fg}33`,
        borderRadius: R_SM,
        whiteSpace: "nowrap",
        cursor: onClick ? "pointer" : "default",
        transition: EASE,
        ...(onClick ? { "&:hover": { bgcolor: `${fg}22` } } : {}),
      }}
    >
      {label}
    </Box>
  );
}

function EmptyBox({ icon, text, hint, action, color = C.accent, bg = C.accentBg }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, py: 1 }}>
      <Box sx={{ width: 46, height: 46, display: "grid", placeItems: "center", bgcolor: bg, borderRadius: R, color }}>
        {icon || <InboxOutlinedIcon sx={{ fontSize: 26 }} />}
      </Box>
      <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.sub }}>{text}</Typography>
      {hint && <Typography sx={{ fontSize: "11.5px", color: C.muted }}>{hint}</Typography>}
      {action}
    </Box>
  );
}

function EmptyRow({ cols, ...rest }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} align="center" sx={{ py: 5, borderBottom: "none" }}>
        <EmptyBox {...rest} />
      </TableCell>
    </TableRow>
  );
}

function LoadingRow({ cols }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} align="center" sx={{ py: 7, borderBottom: "none" }}>
        <CircularProgress size={26} sx={{ color: C.accent }} />
      </TableCell>
    </TableRow>
  );
}

function Banner({ icon, title, subtitle, action }) {
  return (
    <Box>
      <Box sx={{ height: 3, background: RAINBOW }} />
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.75,
          background: BANNER_BG,
          color: "#ffffff",
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.5,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {icon}
            <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{title}</Typography>
          </Box>
          {subtitle && (
            <Typography sx={{ fontSize: "12px", opacity: 0.92, mt: 0.25 }}>{subtitle}</Typography>
          )}
        </Box>
        {action}
      </Box>
    </Box>
  );
}

function DialogHeader({ icon, title, subtitle, onClose }) {
  return (
    <Box>
      <Box sx={{ height: 3, background: RAINBOW }} />
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          background: BANNER_BG,
          color: "#ffffff",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {icon}
            <Typography sx={{ fontSize: 15, fontWeight: 700 }}>{title}</Typography>
          </Box>
          {subtitle && (
            <Typography sx={{ fontSize: "11.5px", opacity: 0.92, mt: 0.25 }}>{subtitle}</Typography>
          )}
        </Box>
        <IconButton
          size="small"
          aria-label="Close"
          onClick={onClose}
          sx={{ color: "#ffffff", borderRadius: R_SM, "&:hover": { bgcolor: "rgba(255,255,255,0.18)" } }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
    </Box>
  );
}

function Seg({ options, value, onChange }) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        p: 0.4,
        gap: 0.4,
        bgcolor: C.head,
        border: `1px solid ${C.line}`,
        borderRadius: R,
      }}
    >
      {options.map((o) => {
        const active = value === o.value;
        const color = o.color || C.accent;
        return (
          <Box
            key={o.value}
            component="button"
            type="button"
            onClick={() => onChange(o.value)}
            sx={{
              px: 1.5,
              py: 0.5,
              border: 0,
              borderRadius: R_SM,
              fontFamily: "inherit",
              fontSize: "12px",
              fontWeight: active ? 700 : 500,
              cursor: "pointer",
              color: active ? "#fff" : C.sub,
              bgcolor: active ? color : "transparent",
              transition: EASE,
              "&:hover": { bgcolor: active ? color : `${color}1a`, color: active ? "#fff" : color },
              "&:focus-visible": { outline: `2px solid ${color}`, outlineOffset: 1 },
            }}
          >
            {o.label}
          </Box>
        );
      })}
    </Box>
  );
}

function Notice({ error, success, onClose }) {
  return (
    <Snackbar
      open={Boolean(error || success)}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert
        severity={error ? "error" : "success"}
        onClose={onClose}
        variant="filled"
        sx={{ borderRadius: R, fontSize: "12.5px" }}
      >
        {error || success}
      </Alert>
    </Snackbar>
  );
}

const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;

const STATUS_TABS = [
  { value: "All", label: "All", color: C.ink },
  { value: "Open", label: "Open", color: C.amber },
  { value: "Closed", label: "Closed", color: C.green },
];

const KpiTile = ({ color, bg, icon, count, label }) => (
  <Paper
    elevation={0}
    sx={{
      p: 1.5,
      borderRadius: R,
      border: `1px solid ${color}26`,
      borderLeft: `3px solid ${color}`,
      bgcolor: bg,
      display: "flex",
      alignItems: "center",
      gap: 1.5,
      transition: EASE,
      "&:hover": { transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(30,41,59,0.08)" },
    }}
  >
    <Box
      sx={{
        width: 34,
        height: 34,
        borderRadius: R_SM,
        bgcolor: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontSize: 20, fontWeight: 700, color, lineHeight: 1.1 }}>{count}</Typography>
      <Typography sx={{ fontSize: "11.5px", color: C.sub, mt: 0.25 }}>{label}</Typography>
    </Box>
  </Paper>
);

const DetailRow = ({ label, children }) => (
  <Box sx={{ display: "flex", gap: 1.5, py: 0.9, borderBottom: `1px solid ${C.line}` }}>
    <Typography sx={{ width: 120, flexShrink: 0, fontSize: "12px", fontWeight: 600, color: C.muted }}>
      {label}
    </Typography>
    <Box sx={{ fontSize: "12.5px", color: C.ink, minWidth: 0, wordBreak: "break-word" }}>{children}</Box>
  </Box>
);

const initialForm = {
  classId: "",
  section: "",
  studentId: "",
  categoryId: "",
  message: "",
  showToParent: false,
  escalationHeads: [],
  attachments: [],
};

export default function EscalationTickets() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { escalationTicketsData, ticketsLoading, saving, error, success } = useSelector(
    (state) => state.behaviour
  );

  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [raiseOpen, setRaiseOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [localError, setLocalError] = useState("");
  const [viewTicket, setViewTicket] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchEscalationTickets({ status: statusFilter, search }));
    }, 200);
    return () => clearTimeout(timer);
  }, [dispatch, statusFilter, search]);

  const tickets = escalationTicketsData?.tickets || [];
  const summary = escalationTicketsData?.summary || { total: 0, open: 0, closed: 0, today: 0 };
  const options = escalationTicketsData?.options || {
    classes: [],
    sections: [],
    students: [],
    categories: [],
    escalationHeads: [],
  };

  const filteredStudents = useMemo(() => {
    return (options.students || []).filter((stu) => {
      if (form.classId && String(stu.classId) !== String(form.classId)) return false;
      if (form.section && stu.section !== form.section) return false;
      return true;
    });
  }, [options.students, form.classId, form.section]);

  const openRaiseModal = () => {
    setForm(initialForm);
    setLocalError("");
    setRaiseOpen(true);
  };

  const closeRaiseModal = () => {
    setRaiseOpen(false);
    setLocalError("");
  };

  const handleAttachmentChange = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const oversized = files.find((f) => f.size > MAX_ATTACHMENT_SIZE);
    if (oversized) {
      setLocalError(`"${oversized.name}" exceeds 5 MB limit.`);
      return;
    }

    try {
      const readFiles = await Promise.all(
        files.map(
          (file) =>
            new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                resolve({
                  name: file.name,
                  size: file.size,
                  type: file.type,
                  url: String(reader.result || ""),
                });
              reader.onerror = reject;
              reader.readAsDataURL(file);
            })
        )
      );
      setLocalError("");
      setForm((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...readFiles],
      }));
    } catch {
      setLocalError("Unable to read selected attachment(s).");
    }
  };

  const handleRaiseSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!form.studentId) {
      setLocalError("Please select a student.");
      return;
    }
    if (!form.categoryId) {
      setLocalError("Please select a behaviour category.");
      return;
    }
    if (!form.message.trim()) {
      setLocalError("Please enter a message describing what happened.");
      return;
    }

    const selectedCat = (options.categories || []).find((c) => c._id === form.categoryId);
    const action = await dispatch(
      raiseEscalationTicket({
        studentId: form.studentId,
        categoryId: form.categoryId,
        category: selectedCat?.data?.name || selectedCat?.name || "",
        message: form.message.trim(),
        showToParent: form.showToParent,
        escalationHeads: form.escalationHeads,
        attachments: form.attachments,
      })
    );

    if (!action.error) {
      closeRaiseModal();
    }
  };

  const handleToggleTicketStatus = async (ticket) => {
    const current = String(ticket.data?.status || ticket.status || "Open");
    const nextStatus = current === "Closed" ? "Open" : "Closed";
    await dispatch(updateEscalationTicketStatus({ id: ticket._id, status: nextStatus }));
    dispatch(fetchEscalationTickets({ status: statusFilter, search }));
    if (viewTicket?._id === ticket._id) {
      setViewTicket((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatus,
              data: { ...(prev.data || {}), status: nextStatus },
            }
          : null
      );
    }
  };

  const handleDeleteTicket = async (id) => {
    await dispatch(deleteBehaviour({ resource: "escalation-tickets", id }));
    dispatch(fetchEscalationTickets({ status: statusFilter, search }));
  };

  const viewStatus = viewTicket ? viewTicket.data?.status || viewTicket.status || "Open" : "Open";

  return (
    <Box sx={pageSx}>
      <Paper elevation={0} sx={paperSx}>
        <Banner
          icon={<ConfirmationNumberOutlinedIcon sx={{ fontSize: 20 }} />}
          title="Behaviour Escalation Tickets"
          subtitle="Raise, track and resolve student behaviour tickets"
          action={
            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: "17px !important" }} />}
              onClick={openRaiseModal}
              sx={bannerBtn}
            >
              Raise Ticket
            </Button>
          }
        />

        <Box sx={{ p: { xs: 1.75, sm: 2.5 } }}>
          {/* KPI Cards */}
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={3}>
              <KpiTile
                color={C.accent}
                bg={C.accentBg}
                icon={<ListAltOutlinedIcon sx={{ color: C.accent, fontSize: 19 }} />}
                count={summary.total}
                label="Total"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiTile
                color={C.amber}
                bg={C.amberBg}
                icon={<FolderOpenOutlinedIcon sx={{ color: C.amber, fontSize: 19 }} />}
                count={summary.open}
                label="Open"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiTile
                color={C.green}
                bg={C.greenBg}
                icon={<CheckCircleOutlineIcon sx={{ color: C.green, fontSize: 19 }} />}
                count={summary.closed}
                label="Closed"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiTile
                color={C.blue}
                bg={C.blueBg}
                icon={<CalendarTodayOutlinedIcon sx={{ color: C.blue, fontSize: 17 }} />}
                count={summary.today}
                label="Today"
              />
            </Grid>
          </Grid>

          {/* Filter & Search Row */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
              mb: 2,
            }}
          >
            <Seg options={STATUS_TABS} value={statusFilter} onChange={setStatusFilter} />

            <TextField
              size="small"
              placeholder="Search ticket #, student, message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ width: { xs: "100%", sm: 280 }, ...fieldSx }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 17, color: C.muted }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearch("")}
                      sx={{ p: 0.25 }}
                    >
                      <CloseIcon sx={{ fontSize: 15, color: C.muted }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
          </Box>

          {/* Tickets Table */}
          <TableContainer sx={tableWrapSx}>
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow sx={headRowSx}>
                  <TableCell>Ticket #</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Raised By</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell align="right" sx={{ width: 120 }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ticketsLoading ? (
                  <LoadingRow cols={7} />
                ) : tickets.length === 0 ? (
                  <EmptyRow
                    cols={7}
                    text={search || statusFilter !== "All" ? "No tickets match your filters" : "No tickets yet"}
                    action={
                      search || statusFilter !== "All" ? (
                        <Button
                          size="small"
                          onClick={() => {
                            setSearch("");
                            setStatusFilter("All");
                          }}
                          sx={{ textTransform: "none", fontSize: "12px", color: C.accent }}
                        >
                          Clear filters
                        </Button>
                      ) : null
                    }
                  />
                ) : (
                  tickets.map((ticket) => {
                    const data = ticket.data || {};
                    const ticketStatus = data.status || ticket.status || "Open";
                    const isClosed = ticketStatus === "Closed";
                    const st = statusStyle(ticketStatus);
                    return (
                      <TableRow key={ticket._id} sx={rowSx(st.bg, st.fg)}>
                        <TableCell sx={{ fontWeight: 700, color: C.accent }}>{data.ticketNo || "-"}</TableCell>
                        <TableCell>
                          <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                            {data.studentName || "-"}
                          </Typography>
                          <Typography sx={{ fontSize: "11px", color: C.muted }}>
                            {data.className} {data.section} · {data.admissionNo}
                          </Typography>
                        </TableCell>
                        <TableCell>{data.category || "-"}</TableCell>
                        <TableCell>
                          <Tag label={ticketStatus} fg={st.fg} bg={st.bg} />
                        </TableCell>
                        <TableCell>{data.raisedBy || "Staff"}</TableCell>
                        <TableCell sx={{ color: C.sub }}>{fmtDate(ticket.createdAt)}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.25 }}>
                            <Tooltip title="View Details" arrow>
                              <IconButton
                                size="small"
                                onClick={() => setViewTicket(ticket)}
                                sx={actionBtn(C.blue, C.blueBg)}
                              >
                                <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={isClosed ? "Reopen Ticket" : "Close Ticket"} arrow>
                              <IconButton
                                size="small"
                                onClick={() => handleToggleTicketStatus(ticket)}
                                sx={isClosed ? actionBtn(C.amber, C.amberBg) : actionBtn(C.green, C.greenBg)}
                              >
                                <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteTicket(ticket._id)}
                                sx={actionBtn(C.rose, C.roseBg)}
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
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

      {/* Raise Behaviour Ticket Modal */}
      <Dialog open={raiseOpen} onClose={closeRaiseModal} fullWidth maxWidth="sm" PaperProps={dialogPaper}>
        <DialogHeader
          icon={<ConfirmationNumberOutlinedIcon sx={{ fontSize: 20 }} />}
          title="Raise Behaviour Ticket"
          subtitle="Report a student behaviour issue and escalate it for review"
          onClose={closeRaiseModal}
        />

        <form onSubmit={handleRaiseSubmit}>
          <DialogContent sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            {localError && (
              <Alert severity="error" sx={{ borderRadius: R_SM, fontSize: "12.5px", py: 0.25 }}>
                {localError}
              </Alert>
            )}

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={4}>
                <Typography sx={labelSx}>Class</Typography>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={form.classId}
                    MenuProps={menuProps}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, classId: e.target.value, studentId: "" }))
                    }
                  >
                    <MenuItem value="">Class</MenuItem>
                    {options.classes.map((c) => (
                      <MenuItem key={c._id} value={c._id}>
                        {c.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography sx={labelSx}>Section</Typography>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={form.section}
                    MenuProps={menuProps}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, section: e.target.value, studentId: "" }))
                    }
                  >
                    <MenuItem value="">Section</MenuItem>
                    {options.sections.map((s) => (
                      <MenuItem key={s._id} value={s.name}>
                        {s.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography sx={labelSx}>
                  <Req />
                  Student
                </Typography>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={form.studentId}
                    MenuProps={menuProps}
                    onChange={(e) => setForm((prev) => ({ ...prev, studentId: e.target.value }))}
                  >
                    <MenuItem value="">Student</MenuItem>
                    {filteredStudents.map((stu) => (
                      <MenuItem key={stu._id} value={stu._id}>
                        {stu.name} ({stu.admissionNo})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Behaviour Category */}
            <Box>
              <Typography sx={labelSx}>
                <Req />
                Behaviour Category
              </Typography>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={form.categoryId}
                  MenuProps={menuProps}
                  onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
                >
                  <MenuItem value="" disabled>
                    Select behaviour tag
                  </MenuItem>
                  {options.categories.length === 0 ? (
                    <MenuItem disabled value="__empty__">
                      No categories found
                    </MenuItem>
                  ) : (
                    options.categories.map((cat) => (
                      <MenuItem key={cat._id} value={cat._id}>
                        {cat.data?.name || cat.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Box>

            {/* Message */}
            <Box>
              <Typography sx={labelSx}>
                <Req />
                Message
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={3}
                placeholder="Describe what happened..."
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                sx={fieldSx}
              />
            </Box>

            <FormControlLabel
              sx={{ mx: 0 }}
              control={
                <Checkbox
                  size="small"
                  checked={form.showToParent}
                  onChange={(e) => setForm((prev) => ({ ...prev, showToParent: e.target.checked }))}
                  sx={{ "&.Mui-checked": { color: C.accent } }}
                />
              }
              label={
                <Typography sx={{ fontSize: "12.5px", color: C.sub }}>
                  Show this message to the student &amp; their parent
                </Typography>
              }
            />

            {/* Escalation Heads */}
            <Box>
              <Typography sx={labelSx}>Escalation Heads</Typography>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  multiple
                  displayEmpty
                  value={form.escalationHeads}
                  MenuProps={menuProps}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      escalationHeads:
                        typeof e.target.value === "string"
                          ? e.target.value.split(",")
                          : e.target.value,
                    }))
                  }
                  input={<OutlinedInput />}
                  renderValue={(selected) => {
                    if (!selected.length) {
                      return (
                        <Typography sx={{ fontSize: "12.5px", color: C.muted }}>
                          Select escalation heads
                        </Typography>
                      );
                    }
                    return (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((val) => (
                          <Tag key={val} label={val} fg={C.violet} bg={C.violetBg} />
                        ))}
                      </Box>
                    );
                  }}
                >
                  {options.escalationHeads.length === 0 ? (
                    <MenuItem disabled value="">
                      No staff found
                    </MenuItem>
                  ) : (
                    options.escalationHeads.map((head) => (
                      <MenuItem key={head._id} value={head.name}>
                        {head.name} ({head.role})
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
              <FormHelperText sx={{ mx: 0, fontSize: "11px", color: C.muted }}>
                Reviewers are notified and can close the ticket
              </FormHelperText>
            </Box>

            {/* Attachments */}
            <Box>
              <Typography sx={labelSx}>Attachments</Typography>
              <input ref={fileInputRef} type="file" multiple hidden onChange={handleAttachmentChange} />
              <Box
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  p: 1.25,
                  cursor: "pointer",
                  border: "1.5px dashed #c5cddc",
                  bgcolor: "#fafbff",
                  borderRadius: R,
                  transition: EASE,
                  "&:hover": { borderColor: C.accent, bgcolor: C.accentBg },
                  "&:focus-visible": { outline: `2px solid ${C.accent}`, outlineOffset: 2 },
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: R_SM,
                    bgcolor: C.accent,
                    color: "#ffffff",
                  }}
                >
                  <FileUploadOutlinedIcon sx={{ fontSize: 19 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: C.ink }}>
                    Add files
                  </Typography>
                  <Typography sx={{ fontSize: "11px", color: C.muted }}>Up to 5 MB each</Typography>
                </Box>
              </Box>
              {form.attachments.length > 0 && (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 1 }}>
                  {form.attachments.map((att, index) => (
                    <Box
                      key={`${att.name}-${index}`}
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.5,
                        pl: 1,
                        pr: 0.25,
                        py: 0.2,
                        bgcolor: C.blueBg,
                        color: C.blue,
                        border: `1px solid ${C.blue}33`,
                        borderRadius: R_SM,
                        fontSize: "11.5px",
                        fontWeight: 600,
                      }}
                    >
                      {att.name}
                      <IconButton
                        size="small"
                        aria-label={`Remove ${att.name}`}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            attachments: prev.attachments.filter((_, i) => i !== index),
                          }))
                        }
                        sx={{ p: 0.25, color: C.blue, borderRadius: "2px" }}
                      >
                        <CloseIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          </DialogContent>

          <DialogActions sx={dialogActionsSx}>
            <Button variant="outlined" onClick={closeRaiseModal} sx={ghostBtn}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtn}>
              {saving ? "Raising..." : "Raise Ticket"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* View Ticket Dialog */}
      <Dialog
        open={Boolean(viewTicket)}
        onClose={() => setViewTicket(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={dialogPaper}
      >
        <DialogHeader
          icon={<ConfirmationNumberOutlinedIcon sx={{ fontSize: 20 }} />}
          title={`Ticket ${viewTicket?.data?.ticketNo || ""}`}
          subtitle="Ticket details"
          onClose={() => setViewTicket(null)}
        />
        <DialogContent sx={{ px: 2.5, pt: 2, pb: 1.5 }}>
          {viewTicket && (
            <Box>
              <DetailRow label="Student">
                {viewTicket.data?.studentName} ({viewTicket.data?.className} {viewTicket.data?.section})
              </DetailRow>
              <DetailRow label="Category">{viewTicket.data?.category}</DetailRow>
              <DetailRow label="Status">
                <Tag label={viewStatus} fg={statusStyle(viewStatus).fg} bg={statusStyle(viewStatus).bg} />
              </DetailRow>
              <DetailRow label="Message">{viewTicket.data?.message}</DetailRow>
              <DetailRow label="Visible to parent">
                <Tag
                  label={viewTicket.data?.showToParent ? "Yes" : "No"}
                  fg={viewTicket.data?.showToParent ? C.blue : C.sub}
                  bg={viewTicket.data?.showToParent ? C.blueBg : "#eef1f6"}
                />
              </DetailRow>
              <DetailRow label="Escalation heads">
                {(viewTicket.data?.escalationHeads || []).length ? (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {viewTicket.data.escalationHeads.map((h) => (
                      <Tag key={h} label={h} fg={C.violet} bg={C.violetBg} />
                    ))}
                  </Box>
                ) : (
                  "None"
                )}
              </DetailRow>
              {(viewTicket.data?.attachments || []).length > 0 && (
                <DetailRow label="Attachments">
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                    {viewTicket.data.attachments.map((att, idx) => (
                      <Box
                        key={`${att.name}-${idx}`}
                        component="a"
                        href={att.url}
                        download={att.name}
                        sx={{
                          px: 1,
                          py: 0.25,
                          bgcolor: C.blueBg,
                          color: C.blue,
                          border: `1px solid ${C.blue}33`,
                          borderRadius: R_SM,
                          fontSize: "11.5px",
                          fontWeight: 600,
                          textDecoration: "none",
                          transition: EASE,
                          "&:hover": { bgcolor: `${C.blue}22` },
                        }}
                      >
                        {att.name}
                      </Box>
                    ))}
                  </Box>
                </DetailRow>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={dialogActionsSx}>
          <Button variant="outlined" onClick={() => setViewTicket(null)} sx={ghostBtn}>
            Close
          </Button>
          {viewTicket && (
            <Button
              variant="contained"
              onClick={() => handleToggleTicketStatus(viewTicket)}
              sx={{
                ...primaryBtn,
                bgcolor: viewStatus === "Closed" ? C.amber : C.green,
                "&:hover": { bgcolor: viewStatus === "Closed" ? "#b87900" : "#188a4d" },
              }}
            >
              {viewStatus === "Closed" ? "Reopen Ticket" : "Close Ticket"}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Notice error={error} success={success} onClose={() => dispatch(clearBehaviourNotice())} />
    </Box>
  );
}