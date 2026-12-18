import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, FormControlLabel, Grid, IconButton, InputAdornment, InputLabel, LinearProgress, MenuItem, Select,
  Skeleton, Snackbar, Alert, Stack, Switch, TextField, Tooltip, Typography,
} from "@mui/material";
import { alpha, darken } from "@mui/material/styles";
import {
  Add, CalendarMonth, CheckCircleOutline, Close, DeleteOutline, EditOutlined, Event, EventAvailable, LocationOn,
  People, PlayCircleOutline, Refresh, Schedule, Search,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { fetchEvents, createEvent, updateEvent, deleteEvent, rsvpEvent, clearEventNotice } from "../../../state/eventSlice";
import {
  CampusShell, ConfirmDialog, EmptyState, enter, FilterPills, ink, lineColor, liftOnHover, muted, PageHeader, StatTile, StatusPill, tileGradients,
} from "./campusTheme";

const categoryColors = {
  academic: "#4f46e5", sports: "#059669", cultural: "#d97706", workshop: "#7c3aed", meeting: "#0284c7", holiday: "#e11d48", exam: "#db2777", other: "#64748b",
};

const emptyForm = {
  title: "", description: "", date: "", endDate: "", time: "", location: "", category: "other",
  image: "", maxAttendees: "", isPublic: true, status: "upcoming",
};

const cap = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);
const toInputDate = (value) => (value ? new Date(value).toISOString().split("T")[0] : "");
const formatDate = (date) => date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const endOfDay = (date) => { const d = new Date(date); d.setHours(23, 59, 59, 999); return d; };
const isSameDay = (a, b) => a.toDateString() === b.toDateString();

/* ---------- Event card ---------- */
const MetaRow = ({ icon: Icon, text, color }) => (
  <Stack direction="row" gap={1} alignItems="center" sx={{ minWidth: 0 }}>
    <Icon sx={{ fontSize: 15, color, flexShrink: 0 }} />
    <Typography noWrap sx={{ fontSize: 12.5, color: "#475467" }}>{text}</Typography>
  </Stack>
);
MetaRow.propTypes = { icon: PropTypes.elementType.isRequired, text: PropTypes.string.isRequired, color: PropTypes.string.isRequired };

const EventCard = ({ event, onEdit, onDelete, onRSVP, currentUserId, index = 0 }) => {
  const start = new Date(event.date);
  const end = event.endDate ? new Date(event.endDate) : null;
  const validStart = !Number.isNaN(start.getTime());
  const color = categoryColors[event.category] || categoryColors.other;
  const going = event.attendees?.filter((a) => a.rsvpStatus === "going").length || 0;
  const capacity = Number(event.maxAttendees) || 0;
  const full = capacity > 0 && going >= capacity;
  const cancelled = event.status === "cancelled";
  const over = event.status === "completed" || (validStart && endOfDay(end || start) < new Date());
  const canRSVP = !over && !cancelled;

  const myRsvp = currentUserId ? event.attendees?.find((a) => (a.userId === currentUserId || a.user === currentUserId))?.rsvpStatus : null;
  const goingSelected = myRsvp === "going";
  const interestedSelected = myRsvp === "interested";

  const dateLabel = !validStart ? "Date not set" : end && !isSameDay(start, end) ? `${formatDate(start)} – ${formatDate(end)}` : formatDate(start);

  return (
    <Card
      sx={{
        height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", opacity: cancelled ? 0.82 : 1, ...liftOnHover, ...enter(index),
        "&:hover": { ...liftOnHover["&:hover"], borderColor: alpha(color, 0.45) },
        "&:hover .ev-img": { transform: "scale(1.06)" },
        "&:hover .ev-badge": { transform: "translateY(-2px)" },
      }}
    >
      {/* Banner */}
      <Box sx={{ position: "relative", height: 120, overflow: "hidden", background: `linear-gradient(135deg,${color},${darken(color, 0.3)})` }}>
        {event.image ? (
          <Box component="img" className="ev-img" src={event.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform .6s cubic-bezier(.22,.9,.24,1)" }} />
        ) : (
          <>
            <Box sx={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.16) 1px,transparent 1px)", backgroundSize: "14px 14px" }} />
            <Event sx={{ position: "absolute", right: 12, bottom: -8, fontSize: 72, color: "rgba(255,255,255,.16)" }} />
          </>
        )}
        <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(15,23,42,.28) 0%,transparent 45%)" }} />
        {validStart && (
          <Box className="ev-badge" sx={{ position: "absolute", left: 10, top: 10, width: 40, textAlign: "center", borderRadius: "6px", overflow: "hidden", bgcolor: "#fff", boxShadow: "0 4px 10px -4px rgba(0,0,0,.35)", transition: "transform .3s" }}>
            <Box sx={{ bgcolor: color, color: "#fff", fontSize: 9.5, fontWeight: 700, lineHeight: "14px" }}>{start.toLocaleDateString("en-US", { month: "short" })}</Box>
            <Box sx={{ fontSize: 16, fontWeight: 700, lineHeight: "22px", color: ink }}>{start.getDate()}</Box>
          </Box>
        )}
        <Box sx={{ position: "absolute", right: 8, top: 8, bgcolor: "#fff", borderRadius: "4px", boxShadow: "0 4px 10px -4px rgba(0,0,0,.35)" }}>
          <StatusPill status={event.status} />
        </Box>
      </Box>

      <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", p: 1.75, "&:last-child": { pb: 1.75 } }}>
        <Chip size="small" label={cap(event.category || "other")} sx={{ alignSelf: "flex-start", mb: 1, bgcolor: alpha(color, 0.1), color: darken(color, 0.2), border: `1px solid ${alpha(color, 0.25)}`, height: 20, fontSize: 10.5 }} />

        <Typography component="h3" sx={{ fontWeight: 700, fontSize: 14.5, color: ink, lineHeight: 1.35, letterSpacing: "-0.01em", mb: 0.75, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {event.title}
        </Typography>

        {event.description && (
          <Typography sx={{ color: muted, fontSize: 12.5, lineHeight: 1.5, mb: 1.25, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {event.description}
          </Typography>
        )}

        <Stack spacing={0.75} sx={{ mb: 1.5, mt: event.description ? 0 : 0.5 }}>
          <MetaRow icon={CalendarMonth} text={dateLabel} color={color} />
          {event.time && <MetaRow icon={Schedule} text={event.time} color={color} />}
          {event.location && <MetaRow icon={LocationOn} text={event.location} color={color} />}
          {capacity === 0 && <MetaRow icon={People} text={`${going} ${going === 1 ? "person" : "people"} going`} color={color} />}
        </Stack>

        {capacity > 0 && (
          <Box sx={{ mb: 1.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
              <Typography sx={{ fontSize: 12, color: "#475467" }}>{going} of {capacity} going</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: full ? "#e11d48" : darken(color, 0.15) }}>{full ? "Full" : `${capacity - going} left`}</Typography>
            </Stack>
            <LinearProgress variant="determinate" value={Math.min(100, Math.round((going / capacity) * 100))} aria-label="Event capacity" sx={{ height: 5, borderRadius: 2.5, bgcolor: alpha(color, 0.12), "& .MuiLinearProgress-bar": { bgcolor: full ? "#e11d48" : color, borderRadius: 2.5 } }} />
          </Box>
        )}

        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} sx={{ mt: "auto", pt: 1.25, borderTop: `1px solid ${lineColor}` }}>
          {canRSVP ? (
            <Stack direction="row" spacing={0.5}>
              <Button size="small" variant={goingSelected ? "contained" : "outlined"} color="success" disabled={full && !goingSelected} onClick={() => onRSVP(event._id, "going")} startIcon={goingSelected ? <CheckCircleOutline sx={{ fontSize: 14 }} /> : null}
                sx={goingSelected ? { minWidth: 76, py: 0.4, fontSize: 11.5 } : { minWidth: 76, py: 0.4, fontSize: 11.5, borderColor: alpha("#059669", 0.4), color: "#047857", "&:hover": { borderColor: "#059669", bgcolor: alpha("#059669", 0.06) } }}>
                Going
              </Button>
              <Button size="small" variant={interestedSelected ? "contained" : "outlined"} color={interestedSelected ? "primary" : "inherit"} onClick={() => onRSVP(event._id, "interested")}
                sx={interestedSelected ? { minWidth: 88, py: 0.4, fontSize: 11.5 } : { minWidth: 88, py: 0.4, fontSize: 11.5, borderColor: "#cbd5e1", color: "#475467", "&:hover": { borderColor: "#94a3b8", bgcolor: "#f8fafc" } }}>
                Interested
              </Button>
            </Stack>
          ) : (
            <Typography sx={{ fontSize: 12, color: muted, fontWeight: 500 }}>{cancelled ? "Cancelled" : "Ended"}</Typography>
          )}
          <Stack direction="row" spacing={0.25}>
            <Tooltip title="Edit event"><IconButton size="small" aria-label={`Edit ${event.title}`} onClick={() => onEdit(event)} sx={{ color: "#64748b", "&:hover": { color: "#4f46e5", bgcolor: alpha("#4f46e5", 0.08) } }}><EditOutlined sx={{ fontSize: 16 }} /></IconButton></Tooltip>
            <Tooltip title="Delete event"><IconButton size="small" aria-label={`Delete ${event.title}`} onClick={() => onDelete(event)} sx={{ color: "#64748b", "&:hover": { color: "#dc2626", bgcolor: alpha("#dc2626", 0.08) } }}><DeleteOutline sx={{ fontSize: 16 }} /></IconButton></Tooltip>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

EventCard.propTypes = { index: PropTypes.number, event: PropTypes.object.isRequired, onEdit: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired, onRSVP: PropTypes.func.isRequired, currentUserId: PropTypes.string };

/* ---------- Page ---------- */
export default function Events() {
  const dispatch = useDispatch();
  const { events = [], loading, saving, error, success } = useSelector((state) => state.events);
  const currentUserId = useSelector((state) => state.auth?.user?._id || state.auth?.user?.id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [query, setQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [formData, setFormData] = useState(emptyForm);
  const [imageBroken, setImageBroken] = useState(false);

  useEffect(() => { dispatch(fetchEvents()); }, [dispatch]);

  const countStatus = (status) => events.filter((event) => event.status === status).length;

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((event) => {
      if (filterCategory && event.category !== filterCategory) return false;
      if (filterStatus !== "all" && event.status !== filterStatus) return false;
      if (q && !`${event.title || ""} ${event.description || ""} ${event.location || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [events, query, filterCategory, filterStatus]);

  const hasFilters = Boolean(query.trim() || filterCategory || filterStatus !== "all");
  const clearFilters = () => { setQuery(""); setFilterCategory(""); setFilterStatus("all"); };

  const statusOptions = [
    { value: "all", label: "All", count: events.length, color: "#4f46e5" },
    { value: "upcoming", label: "Upcoming", count: countStatus("upcoming"), color: "#2563eb" },
    { value: "ongoing", label: "Ongoing", count: countStatus("ongoing"), color: "#16a34a" },
    { value: "completed", label: "Completed", count: countStatus("completed"), color: "#64748b" },
    { value: "cancelled", label: "Cancelled", count: countStatus("cancelled"), color: "#dc2626" },
  ];

  const openDialog = (event = null) => {
    setImageBroken(false);
    if (event) {
      setEditingEvent(event);
      setFormData({ title: event.title || "", description: event.description || "", date: toInputDate(event.date), endDate: toInputDate(event.endDate), time: event.time || "", location: event.location || "", category: event.category || "other", image: event.image || "", maxAttendees: event.maxAttendees || "", isPublic: event.isPublic !== false, status: event.status || "upcoming" });
    } else {
      setEditingEvent(null);
      setFormData(emptyForm);
    }
    setDialogOpen(true);
  };

  const closeDialog = () => { setDialogOpen(false); setEditingEvent(null); };
  const handleChange = (e) => { const { name, value, type, checked } = e.target; if (name === "image") setImageBroken(false); setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value })); };

  const endDateInvalid = Boolean(formData.endDate && formData.date && formData.endDate < formData.date);
  const capacityInvalid = formData.maxAttendees !== "" && Number(formData.maxAttendees) < 1;
  const canSave = Boolean(formData.title.trim() && formData.date) && !endDateInvalid && !capacityInvalid && !saving;

  const handleSubmit = () => {
    if (!canSave) return;
    const payload = { ...formData, title: formData.title.trim(), maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees, 10) : undefined };
    if (editingEvent) dispatch(updateEvent({ id: editingEvent._id, data: payload }));
    else dispatch(createEvent(payload));
    closeDialog();
  };

  const confirmDelete = () => { if (deleteTarget) dispatch(deleteEvent(deleteTarget._id)); setDeleteTarget(null); };
  const handleRSVP = (id, status) => dispatch(rsvpEvent({ id, status }));

  return (
    <CampusShell accent="#4f46e5">
      <Box sx={{ maxWidth: 1400, mx: "auto" }}>
        <PageHeader title="Campus events" subtitle="Plan, discover and RSVP to everything happening on campus." actions={(<><Button variant="outlined" startIcon={<Refresh />} onClick={() => dispatch(fetchEvents())} disabled={loading}>Refresh</Button><Button variant="contained" startIcon={<Add />} onClick={() => openDialog()}>Create event</Button></>)} />

        <Grid container spacing={2} sx={{ mb: 2.5 }}>
          <Grid item xs={6} md={3}><StatTile label="Total events" value={events.length} gradient={tileGradients.blue} icon={Event} delay={0} /></Grid>
          <Grid item xs={6} md={3}><StatTile label="Upcoming" value={countStatus("upcoming")} gradient={tileGradients.green} icon={EventAvailable} delay={60} /></Grid>
          <Grid item xs={6} md={3}><StatTile label="Ongoing" value={countStatus("ongoing")} gradient={tileGradients.purple} icon={PlayCircleOutline} delay={120} /></Grid>
          <Grid item xs={6} md={3}><StatTile label="Completed" value={countStatus("completed")} gradient={tileGradients.orange} icon={CheckCircleOutline} delay={180} /></Grid>
        </Grid>

        <Card sx={{ mb: 2, overflow: "hidden" }}>
          <Stack direction={{ xs: "column", md: "row" }} gap={1.5} alignItems={{ md: "center" }} justifyContent="space-between" sx={{ p: 1.5 }}>
            <Box sx={{ overflowX: "auto", pb: { xs: 0.5, md: 0 }, mx: { xs: -0.5, md: 0 }, px: { xs: 0.5, md: 0 }, "&::-webkit-scrollbar": { display: "none" } }}>
              <FilterPills ariaLabel="Filter events by status" options={statusOptions} value={filterStatus} onChange={setFilterStatus} />
            </Box>
            <Stack direction={{ xs: "column", sm: "row" }} gap={1} alignItems={{ sm: "center" }}>
              <TextField value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, place or description" inputProps={{ "aria-label": "Search events" }} sx={{ minWidth: { sm: 250 } }} InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: "#94a3b8" }} /></InputAdornment>, endAdornment: query ? <InputAdornment position="end"><IconButton size="small" aria-label="Clear search" onClick={() => setQuery("")}><Close sx={{ fontSize: 16 }} /></IconButton></InputAdornment> : null }} />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel id="ev-category-filter">Category</InputLabel>
                <Select labelId="ev-category-filter" value={filterCategory} label="Category" onChange={(e) => setFilterCategory(e.target.value)}>
                  <MenuItem value="">All categories</MenuItem>
                  {Object.keys(categoryColors).map((cat) => (<MenuItem key={cat} value={cat}><Box component="span" sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: categoryColors[cat], mr: 1.25, display: "inline-block" }} />{cap(cat)}</MenuItem>))}
                </Select>
              </FormControl>
            </Stack>
          </Stack>
          {(hasFilters || loading) && (
            <>
              {loading && <LinearProgress sx={{ height: 2 }} />}
              {hasFilters && (<Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 1.5, py: 0.75, borderTop: `1px solid ${lineColor}`, bgcolor: "#f8fafc" }}><Typography sx={{ fontSize: 12.5, color: muted }}>Showing {filteredEvents.length} of {events.length} events</Typography><Button size="small" onClick={clearFilters}>Clear filters</Button></Stack>)}
            </>
          )}
        </Card>

        {loading && events.length === 0 ? (
          <Grid container spacing={2}>
            {[0, 1, 2, 3].map((i) => (<Grid item xs={12} sm={6} md={4} lg={3} key={i}><Card sx={{ opacity: 1 - i * 0.12 }}><Skeleton variant="rectangular" height={120} /><Box sx={{ p: 1.75 }}><Skeleton variant="rounded" width={60} height={20} /><Skeleton variant="text" width="75%" sx={{ mt: 1, fontSize: 18 }} /><Skeleton variant="text" /><Skeleton variant="text" width="85%" /><Skeleton variant="rounded" height={28} sx={{ mt: 1.25 }} /></Box></Card></Grid>))}
          </Grid>
        ) : filteredEvents.length === 0 ? (
          <EmptyState icon={<Event sx={{ fontSize: 28 }} />} title={hasFilters ? "No events match your filters" : "No events yet"} description={hasFilters ? "Try a different search term or clear the filters to see every event." : "Create the first event and it will show up here for everyone on campus."} action={hasFilters ? <Button variant="outlined" onClick={clearFilters}>Clear filters</Button> : <Button variant="contained" startIcon={<Add />} onClick={() => openDialog()}>Create event</Button>} />
        ) : (
          <Grid container spacing={2}>{filteredEvents.map((event, i) => (<Grid item xs={12} sm={6} md={4} lg={3} key={event._id}><EventCard index={i} event={event} onEdit={openDialog} onDelete={setDeleteTarget} onRSVP={handleRSVP} currentUserId={currentUserId} /></Grid>))}</Grid>
        )}

        <Dialog open={dialogOpen} onClose={closeDialog} maxWidth="sm" fullWidth scroll="paper">
          <DialogTitle><Stack direction="row" justifyContent="space-between" alignItems="center">{editingEvent ? "Edit event" : "Create event"}<IconButton onClick={closeDialog} size="small" aria-label="Close dialog"><Close fontSize="small" /></IconButton></Stack></DialogTitle>
          <DialogContent dividers sx={{ borderColor: lineColor, maxHeight: "68vh" }}>
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <TextField name="title" label="Event title" value={formData.title} onChange={handleChange} fullWidth required autoFocus />
              <TextField name="description" label="Description" value={formData.description} onChange={handleChange} fullWidth multiline rows={3} />
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}><TextField name="date" label="Start date" type="date" value={formData.date} onChange={handleChange} fullWidth required InputLabelProps={{ shrink: true }} /></Grid>
                <Grid item xs={12} sm={6}><TextField name="endDate" label="End date" type="date" value={formData.endDate} onChange={handleChange} fullWidth InputLabelProps={{ shrink: true }} inputProps={{ min: formData.date || undefined }} error={endDateInvalid} helperText={endDateInvalid ? "End date can't be before the start date" : " "} /></Grid>
                <Grid item xs={12} sm={6}><TextField name="time" label="Time" value={formData.time} onChange={handleChange} fullWidth placeholder="10:00 AM – 2:00 PM" /></Grid>
                <Grid item xs={12} sm={6}><TextField name="location" label="Location" value={formData.location} onChange={handleChange} fullWidth /></Grid>
                <Grid item xs={12} sm={editingEvent ? 6 : 12}><FormControl fullWidth><InputLabel id="ev-category">Category</InputLabel><Select labelId="ev-category" name="category" value={formData.category} label="Category" onChange={handleChange}>{Object.keys(categoryColors).map((cat) => (<MenuItem key={cat} value={cat}><Box component="span" sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: categoryColors[cat], mr: 1.25, display: "inline-block" }} />{cap(cat)}</MenuItem>))}</Select></FormControl></Grid>
                {editingEvent && (<Grid item xs={12} sm={6}><FormControl fullWidth><InputLabel id="ev-status">Status</InputLabel><Select labelId="ev-status" name="status" value={formData.status} label="Status" onChange={handleChange}><MenuItem value="upcoming">Upcoming</MenuItem><MenuItem value="ongoing">Ongoing</MenuItem><MenuItem value="completed">Completed</MenuItem><MenuItem value="cancelled">Cancelled</MenuItem></Select></FormControl></Grid>)}
              </Grid>
              <TextField name="image" label="Cover image URL" value={formData.image} onChange={handleChange} fullWidth placeholder="https://example.com/cover.jpg" />
              {formData.image && !imageBroken && (<Box component="img" src={formData.image} alt="Cover preview" onError={() => setImageBroken(true)} sx={{ width: "100%", height: 120, objectFit: "cover", borderRadius: "6px", border: `1px solid ${lineColor}` }} />)}
              {formData.image && imageBroken && (<Typography sx={{ fontSize: 12, color: "#dc2626" }}>This image couldn't be loaded. Check the URL.</Typography>)}
              <TextField name="maxAttendees" label="Maximum attendees" type="number" value={formData.maxAttendees} onChange={handleChange} fullWidth inputProps={{ min: 1 }} error={capacityInvalid} helperText={capacityInvalid ? "Enter 1 or more, or leave empty for no limit" : "Leave empty for no limit"} />
              <FormControlLabel control={<Switch checked={formData.isPublic} name="isPublic" onChange={handleChange} />} label={<Typography sx={{ fontSize: 13 }}>Visible to everyone on campus</Typography>} />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ position: "sticky", bottom: 0, zIndex: 2 }}>
            <Button variant="outlined" onClick={closeDialog}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} disabled={!canSave} startIcon={saving ? <CircularProgress size={14} color="inherit" /> : null}>{editingEvent ? "Save changes" : "Create event"}</Button>
          </DialogActions>
        </Dialog>

        <ConfirmDialog open={Boolean(deleteTarget)} title="Delete this event?" description={deleteTarget ? `“${deleteTarget.title}” and its RSVPs will be removed. This can't be undone.` : ""} confirmLabel="Delete event" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
        <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearEventNotice())} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}><Alert severity={error ? "error" : "success"} variant="filled" onClose={() => dispatch(clearEventNotice())}>{error || success}</Alert></Snackbar>
      </Box>
    </CampusShell>
  );
}