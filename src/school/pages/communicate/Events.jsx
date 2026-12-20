import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Add,
  CelebrationOutlined,
  Delete,
  Edit,
  EventAvailableOutlined,
  ImageOutlined,
  PowerSettingsNew,
  Refresh,
  Search,
  TodayOutlined,
} from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader, StatusPill } from "./communicateTheme";
import {
  clearEventNotice,
  deleteEvent,
  fetchEvents,
  updateEventStatus,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere

// Table header: explicit gradient + white bold text so it stays readable over the shell theme
const headSx = (from, to, solid) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: solid ? `${solid} !important` : "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
});
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  name: "#6366f1",
  from: "#0ea5e9",
  to: "#14b8a6",
  days: "#f59e0b",
  ok: "#10b981",
  danger: "#ef4444",
  muted: "#64748b",
  purple: "#8b5cf6",
  pink: "#ec4899",
};

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
});

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
});

const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.25)}`,
  borderTop: `3px solid ${color}`,
  boxShadow: `0 6px 22px -14px ${alpha(color, 0.6)}`,
});

const btnBase = {
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  borderRadius: R,
  boxShadow: "none",
  transition: `all .25s ${EASE}`,
};

const gradientBtn = (from, to) => ({
  ...btnBase,
  color: "#fff !important",
  background: `linear-gradient(110deg,${from},${to})`,
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

const getData = (record) => record?.data || record || {};

const parseDate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day) : null;
};

const dateLabel = (value) => {
  const date = parseDate(value);
  return date ? date.toLocaleDateString() : "-";
};

const getNoOfDays = (record) => {
  const data = getData(record);
  if (data.noOfDays) return data.noOfDays;
  if (!data.fromDate || !data.toDate || data.toDate < data.fromDate) return "-";
  const start = Date.parse(`${String(data.fromDate).slice(0, 10)}T00:00:00.000Z`);
  const end = Date.parse(`${String(data.toDate).slice(0, 10)}T00:00:00.000Z`);
  return Number.isNaN(start) || Number.isNaN(end) ? "-" : Math.floor((end - start) / 86400000) + 1;
};

// Ongoing / upcoming / past badge based on today's date
const periodStatus = (fromDate, toDate) => {
  const from = parseDate(fromDate);
  const to = parseDate(toDate);
  if (!from || !to) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (today < from) {
    const diff = Math.round((from - today) / 86400000);
    return { label: diff === 1 ? "Tomorrow" : `In ${diff} days`, color: COLORS.from };
  }
  if (today > to) return { label: "Past", color: COLORS.muted };
  return { label: "Ongoing", color: COLORS.ok };
};

const StatBox = ({ icon, label, value, color }) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ px: 1.25, py: 0.75, borderRadius: R, border: `1px solid ${alpha(color, 0.3)}`, bgcolor: alpha(color, 0.07), minWidth: 120 }}
  >
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography fontSize={15} fontWeight={800} color={color} lineHeight={1.1}>{value}</Typography>
      <Typography fontSize={10} color="#64748b">{label}</Typography>
    </Box>
  </Stack>
);

export default function Events() {
  useDocumentTitle("Events");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    eventRecords,
    eventLoading,
    eventSaving,
    eventDeletingId,
    eventError,
    eventSuccess,
  } = useSelector((state) => state.communication);
  const [statusView, setStatusView] = useState("Active");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    dispatch(fetchEvents(statusView));
  }, [dispatch, statusView]);

  const visibleRecords = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return eventRecords;
    return eventRecords.filter((record) => {
      const data = getData(record);
      return `${data.eventName || data.title || ""} ${data.description || ""}`.toLowerCase().includes(text);
    });
  }, [eventRecords, query]);

  const stats = useMemo(() => {
    let ongoing = 0;
    let upcoming = 0;
    let withImage = 0;
    visibleRecords.forEach((record) => {
      const data = getData(record);
      const period = periodStatus(data.fromDate, data.toDate);
      if (period?.label === "Ongoing") ongoing += 1;
      else if (period && period.label !== "Past") upcoming += 1;
      if (data.eventImage || data.imageUrl) withImage += 1;
    });
    return { total: visibleRecords.length, ongoing, upcoming, withImage };
  }, [visibleRecords]);

  const handleStatusToggle = async (record) => {
    const data = getData(record);
    const status = (data.status || record.status || "Active") === "Active" ? "Inactive" : "Active";
    try {
      await dispatch(updateEventStatus({ id: record._id, status })).unwrap();
      await dispatch(fetchEvents(statusView)).unwrap();
    } catch {
      // The rejected thunk message is displayed in the page notification.
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteEvent(deleteTarget._id)).unwrap();
      setDeleteTarget(null);
    } catch {
      // Keep the confirmation open so the failed action can be retried.
    }
  };

  const closeNotice = () => dispatch(clearEventNotice());

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1500, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#6366f1", 0.05)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Event List"
              subtitle="Create, schedule and manage school events"
              accent={ACCENT}
              actions={
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Refresh sx={{ fontSize: 16 }} />}
                    onClick={() => dispatch(fetchEvents(statusView))}
                    disabled={eventLoading}
                    sx={{ ...btnBase, fontWeight: 600, borderColor: alpha("#0ea5e9", 0.5), color: "#0284c7", "&:hover": { borderColor: "#0ea5e9", bgcolor: alpha("#0ea5e9", 0.08) } }}
                  >
                    Refresh
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Add sx={{ fontSize: 16 }} />}
                    onClick={() => navigate("/school/communicate/events/addevent")}
                    sx={gradientBtn("#f4511e", "#f59e0b")}
                  >
                    Add Event
                  </Button>
                </Stack>
              }
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<CelebrationOutlined sx={{ fontSize: 20 }} />} label={`${statusView} events`} value={stats.total} color={COLORS.name} />
              <StatBox icon={<TodayOutlined sx={{ fontSize: 20 }} />} label="Ongoing now" value={stats.ongoing} color={COLORS.ok} />
              <StatBox icon={<EventAvailableOutlined sx={{ fontSize: 20 }} />} label="Upcoming" value={stats.upcoming} color={COLORS.from} />
              <StatBox icon={<ImageOutlined sx={{ fontSize: 20 }} />} label="With image" value={stats.withImage} color={COLORS.pink} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx("#6366f1")}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ sm: "center" }} justifyContent="space-between" sx={{ mb: 1.75 }}>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={statusView}
                onChange={(_, value) => value && setStatusView(value)}
                sx={{
                  "& .MuiToggleButton-root": {
                    textTransform: "none",
                    fontSize: 11.5,
                    fontWeight: 700,
                    px: 1.75,
                    py: 0.5,
                    borderRadius: R,
                    color: COLORS.muted,
                    borderColor: alpha("#6366f1", 0.3),
                    transition: `all .2s ${EASE}`,
                  },
                  "& .MuiToggleButton-root.Mui-selected": { color: "#fff", bgcolor: statusView === "Active" ? COLORS.ok : COLORS.danger },
                  "& .MuiToggleButton-root.Mui-selected:hover": { filter: "brightness(1.06)", bgcolor: statusView === "Active" ? COLORS.ok : COLORS.danger },
                }}
              >
                <ToggleButton value="Active">Active</ToggleButton>
                <ToggleButton value="Inactive">Inactive</ToggleButton>
              </ToggleButtonGroup>
              <TextField
                size="small"
                placeholder="Search event"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                sx={{ ...fieldSx("#6366f1"), width: { xs: "100%", sm: 260 } }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#6366f1" }} /></InputAdornment>,
                }}
              />
            </Stack>

            {eventLoading ? (
              <Stack spacing={1}>{[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={48} sx={{ borderRadius: R }} />)}</Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha("#6366f1", 0.3)}`, borderRadius: R, minHeight: 164, overflowX: "auto" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={headSx("#6366f1", "#ec4899")}>
                      <TableCell>Event</TableCell>
                      <TableCell>Event Image</TableCell>
                      <TableCell>No. of Days</TableCell>
                      <TableCell>From Date</TableCell>
                      <TableCell>To Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleRecords.length ? visibleRecords.map((record) => {
                      const data = getData(record);
                      const status = data.status || record.status || "Active";
                      const image = data.eventImage || data.imageUrl;
                      const days = getNoOfDays(record);
                      const period = periodStatus(data.fromDate, data.toDate);
                      return (
                        <TableRow
                          key={record._id}
                          hover
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&:hover": { bgcolor: `${alpha("#6366f1", 0.06)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155" },
                          }}
                        >
                          <TableCell sx={{ minWidth: 160 }}>
                            <Typography fontSize={12} fontWeight={700} color="#1e293b">{data.eventName || data.title || "-"}</Typography>
                            {data.description && (
                              <Typography fontSize={10.5} color="#94a3b8" sx={{ maxWidth: 260 }} noWrap title={data.description}>
                                {data.description}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {image ? (
                              <Avatar
                                src={image}
                                alt={data.eventName || "Event"}
                                variant="rounded"
                                sx={{ width: 72, height: 40, borderRadius: R, border: `1px solid ${alpha(COLORS.purple, 0.3)}` }}
                              />
                            ) : (
                              <Box sx={{ width: 72, height: 40, borderRadius: R, border: `1px dashed ${alpha(COLORS.muted, 0.4)}`, display: "grid", placeItems: "center", color: alpha(COLORS.muted, 0.6) }}>
                                <ImageOutlined sx={{ fontSize: 18 }} />
                              </Box>
                            )}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              <Chip size="small" label={days === "-" ? "-" : `${days} ${Number(days) === 1 ? "day" : "days"}`} sx={tagSx(COLORS.days)} />
                              {period && <Chip size="small" label={period.label} sx={tagSx(period.color)} />}
                            </Stack>
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}><Chip size="small" label={dateLabel(data.fromDate)} sx={tagSx(COLORS.from)} /></TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}><Chip size="small" label={dateLabel(data.toDate)} sx={tagSx(COLORS.to)} /></TableCell>
                          <TableCell><StatusPill status={status} /></TableCell>
                          <TableCell align="center">
                            <Stack direction="row" justifyContent="center" spacing={0.5}>
                              <Tooltip title="Edit event">
                                <IconButton
                                  size="small"
                                  aria-label="Edit event"
                                  onClick={() => navigate(`/school/communicate/events/${record._id}/edit`, { state: { event: record } })}
                                  sx={{ borderRadius: R, color: "#6366f1", "&:hover": { bgcolor: alpha("#6366f1", 0.12) } }}
                                >
                                  <Edit sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={status === "Active" ? "Deactivate event" : "Activate event"}>
                                <span>
                                  <IconButton
                                    size="small"
                                    aria-label={status === "Active" ? "Deactivate event" : "Activate event"}
                                    onClick={() => handleStatusToggle(record)}
                                    disabled={eventSaving}
                                    sx={{
                                      borderRadius: R,
                                      color: status === "Active" ? COLORS.days : COLORS.ok,
                                      "&:hover": { bgcolor: alpha(status === "Active" ? COLORS.days : COLORS.ok, 0.14) },
                                    }}
                                  >
                                    <PowerSettingsNew sx={{ fontSize: 17 }} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                              <Tooltip title="Delete event">
                                <span>
                                  <IconButton
                                    size="small"
                                    aria-label="Delete event"
                                    onClick={() => setDeleteTarget(record)}
                                    disabled={eventDeletingId === record._id}
                                    sx={{ borderRadius: R, color: COLORS.danger, "&:hover": { bgcolor: alpha(COLORS.danger, 0.12) } }}
                                  >
                                    <Delete sx={{ fontSize: 17 }} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    }) : (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState
                            title="No Data"
                            hint={query ? "No event matches your search." : `No ${statusView.toLowerCase()} events found.`}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            <Box sx={{ pt: 1.25, textAlign: "right" }}>
              <Chip size="small" label={`${visibleRecords.length} events`} sx={tagSx(COLORS.muted)} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete event?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>Delete “{getData(deleteTarget).eventName || "this event"}”?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={handleDelete}
            disabled={Boolean(eventDeletingId)}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(eventError || eventSuccess)} autoHideDuration={4500} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={eventError ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {eventError || eventSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}