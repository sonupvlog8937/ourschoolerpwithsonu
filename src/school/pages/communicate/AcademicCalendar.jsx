import { useEffect, useMemo, useState } from "react";
import {
  Alert,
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
  Skeleton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  BeachAccessOutlined,
  CalendarMonth,
  CelebrationOutlined,
  ChevronLeft,
  ChevronRight,
  EventNote,
  Refresh,
  SchoolOutlined,
  TodayOutlined,
  ViewList,
} from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader, lineColor } from "./communicateTheme";
import { clearAcademicCalendarError, fetchAcademicCalendar } from "../../../state/communicationSlice";
import { useDispatch, useSelector } from "react-redux";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#6366f1";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CATEGORIES = [
  { type: "Holiday", color: "#ef4444", icon: BeachAccessOutlined },
  { type: "Event", color: "#2563eb", icon: CelebrationOutlined },
  { type: "Exam", color: "#7c3aed", icon: SchoolOutlined },
];

const pad = (value) => String(value).padStart(2, "0");
const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseDate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};
const colorFor = (type) => CATEGORIES.find((category) => category.type === type)?.color || ACCENT;
const timeLabel = (entry) => [entry.startTime, entry.endTime].filter(Boolean).join(" - ");

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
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

// One entry shown in list view and in the day dialog
const EntryCard = ({ entry }) => {
  const color = colorFor(entry.type);
  return (
    <Box sx={{ p: 1, borderLeft: `3px solid ${color}`, borderRadius: R, bgcolor: alpha(color, 0.06), border: `1px solid ${alpha(color, 0.2)}`, borderLeftWidth: 3, borderLeftColor: color }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Typography sx={{ fontWeight: 700, fontSize: 12, color: "#1e293b" }}>{entry.title}</Typography>
        <Chip size="small" label={entry.type} sx={tagSx(color)} />
      </Stack>
      {entry.description && (
        <Typography sx={{ display: "block", mt: 0.4, fontSize: 11, color: "#64748b", lineHeight: 1.5 }}>
          {entry.description}
        </Typography>
      )}
      {timeLabel(entry) && (
        <Typography sx={{ mt: 0.4, fontSize: 10.5, fontWeight: 600, color }}>{timeLabel(entry)}</Typography>
      )}
    </Box>
  );
};

export default function AcademicCalendar() {
  useDocumentTitle("Academic Calendar");
  const dispatch = useDispatch();
  const { academicCalendarEntries, academicCalendarLoading, academicCalendarError } = useSelector((state) => state.communication);
  const [view, setView] = useState("calendar");
  const [hiddenTypes, setHiddenTypes] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  useEffect(() => {
    dispatch(fetchAcademicCalendar());
  }, [dispatch]);

  const visibleEntries = useMemo(
    () => academicCalendarEntries.filter((entry) => !hiddenTypes.includes(entry.type)),
    [academicCalendarEntries, hiddenTypes]
  );

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(cursor.year, cursor.month, 1);
    const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
    const gridStart = new Date(cursor.year, cursor.month, 1 - mondayOffset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      return date;
    });
  }, [cursor]);

  const entriesByDay = useMemo(() => {
    const grouped = {};
    if (!calendarDays.length) return grouped;
    const visibleStart = calendarDays[0];
    const visibleEnd = calendarDays[calendarDays.length - 1];
    visibleEntries.forEach((entry) => {
      const start = parseDate(entry.fromDate);
      const end = parseDate(entry.toDate) || start;
      if (!start || !end || end < visibleStart || start > visibleEnd) return;
      const current = new Date(Math.max(start.getTime(), visibleStart.getTime()));
      const last = new Date(Math.min(end.getTime(), visibleEnd.getTime()));
      while (current <= last) {
        const key = dateKey(current);
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(entry);
        current.setDate(current.getDate() + 1);
      }
    });
    Object.values(grouped).forEach((entries) => {
      entries.sort((a, b) => String(a.startTime || "").localeCompare(String(b.startTime || "")) || String(a.title || "").localeCompare(String(b.title || "")));
    });
    return grouped;
  }, [visibleEntries, calendarDays]);

  const monthDaysWithEvents = useMemo(
    () => calendarDays.filter((date) => date.getMonth() === cursor.month && date.getFullYear() === cursor.year && entriesByDay[dateKey(date)]?.length),
    [calendarDays, cursor, entriesByDay]
  );

  // Count of distinct entries per type that fall inside the selected month
  const monthStats = useMemo(() => {
    const seen = {};
    CATEGORIES.forEach(({ type }) => { seen[type] = new Set(); });
    calendarDays.forEach((date) => {
      if (date.getMonth() !== cursor.month) return;
      (entriesByDay[dateKey(date)] || []).forEach((entry) => {
        if (seen[entry.type]) seen[entry.type].add(entry.id);
      });
    });
    return seen;
  }, [calendarDays, cursor.month, entriesByDay]);

  const todayKey = dateKey(new Date());
  const isCurrentMonth = cursor.year === new Date().getFullYear() && cursor.month === new Date().getMonth();

  const changeMonth = (amount) => {
    setCursor((current) => {
      const date = new Date(current.year, current.month + amount, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  };
  const goToday = () => {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
  };
  const toggleType = (type) => {
    setHiddenTypes((current) => (current.includes(type) ? current.filter((item) => item !== type) : [...current, type]));
  };
  const closeError = () => dispatch(clearAcademicCalendarError());

  const selectedEntries = selectedDate ? entriesByDay[dateKey(selectedDate)] || [] : [];

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1500, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#ec4899", 0.05)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Academic Calendar"
              subtitle="Holidays, events and exams in one place"
              accent={ACCENT}
              icon={EventNote}
              actions={(
                <Stack direction="row" spacing={0.5} sx={{ p: 0.4, bgcolor: alpha(ACCENT, 0.08), borderRadius: R, border: `1px solid ${alpha(ACCENT, 0.25)}` }}>
                  {[
                    { key: "calendar", label: "Calendar", icon: <CalendarMonth sx={{ fontSize: 16 }} /> },
                    { key: "list", label: "List", icon: <ViewList sx={{ fontSize: 16 }} /> },
                  ].map((item) => (
                    <Button
                      key={item.key}
                      size="small"
                      startIcon={item.icon}
                      onClick={() => setView(item.key)}
                      sx={{
                        ...btnBase,
                        px: 1.5,
                        color: view === item.key ? "#fff !important" : "#4338ca",
                        background: view === item.key ? "linear-gradient(110deg,#6366f1,#8b5cf6)" : "transparent",
                        "&:hover": { background: view === item.key ? "linear-gradient(110deg,#6366f1,#8b5cf6)" : alpha(ACCENT, 0.1) },
                      }}
                    >
                      {item.label}
                    </Button>
                  ))}
                </Stack>
              )}
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              {CATEGORIES.map(({ type, color, icon: Icon }) => (
                <StatBox key={type} icon={<Icon sx={{ fontSize: 20 }} />} label={`${type}s in ${MONTHS[cursor.month]}`} value={monthStats[type]?.size || 0} color={color} />
              ))}
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx("#8b5cf6")}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              alignItems={{ xs: "flex-start", md: "center" }}
              justifyContent="space-between"
              spacing={1.5}
              sx={{ mb: 1.75 }}
            >
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Tooltip title="Previous month">
                  <IconButton size="small" aria-label="Previous month" onClick={() => changeMonth(-1)} sx={{ borderRadius: R, color: ACCENT, border: `1px solid ${alpha(ACCENT, 0.35)}`, "&:hover": { bgcolor: alpha(ACCENT, 0.1) } }}>
                    <ChevronLeft sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
                <Typography sx={{ fontWeight: 800, fontSize: 15, minWidth: 140, textAlign: "center", color: "#1e293b" }}>
                  {MONTHS[cursor.month]} {cursor.year}
                </Typography>
                <Tooltip title="Next month">
                  <IconButton size="small" aria-label="Next month" onClick={() => changeMonth(1)} sx={{ borderRadius: R, color: ACCENT, border: `1px solid ${alpha(ACCENT, 0.35)}`, "&:hover": { bgcolor: alpha(ACCENT, 0.1) } }}>
                    <ChevronRight sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
                <Button
                  size="small"
                  startIcon={<TodayOutlined sx={{ fontSize: 16 }} />}
                  onClick={goToday}
                  disabled={isCurrentMonth}
                  sx={{ ...btnBase, color: "#0284c7", border: `1px solid ${alpha("#0ea5e9", 0.45)}`, "&:hover": { bgcolor: alpha("#0ea5e9", 0.08) } }}
                >
                  Today
                </Button>
                <Tooltip title="Refresh calendar">
                  <span>
                    <IconButton size="small" aria-label="Refresh calendar" onClick={() => dispatch(fetchAcademicCalendar())} disabled={academicCalendarLoading} sx={{ borderRadius: R, color: "#14b8a6", "&:hover": { bgcolor: alpha("#14b8a6", 0.12) } }}>
                      <Refresh sx={{ fontSize: 18 }} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>

              {/* Legend doubles as a filter: click to hide or show a type */}
              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                {CATEGORIES.map(({ type, color }) => {
                  const hidden = hiddenTypes.includes(type);
                  return (
                    <Chip
                      key={type}
                      size="small"
                      clickable
                      onClick={() => toggleType(type)}
                      label={type}
                      aria-pressed={!hidden}
                      icon={<Box sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: hidden ? "#cbd5e1" : color, ml: "8px !important" }} />}
                      sx={{
                        ...tagSx(hidden ? "#94a3b8" : color),
                        height: 22,
                        textDecoration: hidden ? "line-through" : "none",
                        transition: `all .2s ${EASE}`,
                        "&:hover": { bgcolor: alpha(hidden ? "#94a3b8" : color, 0.2) },
                      }}
                    />
                  );
                })}
              </Stack>
            </Stack>

            {academicCalendarLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3, 4].map((row) => <Skeleton key={row} variant="rounded" height={view === "calendar" ? 62 : 54} sx={{ borderRadius: R }} />)}
              </Stack>
            ) : view === "calendar" ? (
              <Box sx={{ border: `1px solid ${alpha(ACCENT, 0.3)}`, borderRadius: R, overflow: "hidden" }}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                    background: "linear-gradient(90deg,#6366f1,#8b5cf6 50%,#ec4899)",
                  }}
                >
                  {WEEKDAYS.map((day) => (
                    <Typography
                      key={day}
                      align="center"
                      sx={{ py: 0.75, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase", color: "#fff", textShadow: "0 1px 2px rgba(0,0,0,.3)" }}
                    >
                      {day}
                    </Typography>
                  ))}
                </Box>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                    gridAutoRows: { xs: 84, md: 104 },
                    bgcolor: "#fff",
                  }}
                >
                  {calendarDays.map((date) => {
                    const key = dateKey(date);
                    const items = entriesByDay[key] || [];
                    const inMonth = date.getMonth() === cursor.month;
                    const isToday = key === todayKey;
                    const weekend = date.getDay() === 0 || date.getDay() === 6;
                    const openDay = () => setSelectedDate(date);
                    return (
                      <Box
                        key={key}
                        role="button"
                        tabIndex={0}
                        aria-label={`${date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}, ${items.length} entries`}
                        onClick={openDay}
                        onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), openDay())}
                        sx={{
                          minWidth: 0,
                          p: 0.6,
                          overflow: "hidden",
                          cursor: "pointer",
                          borderRight: `1px solid ${lineColor}`,
                          borderBottom: `1px solid ${lineColor}`,
                          bgcolor: !inMonth ? "#f8fafc" : weekend ? alpha("#ef4444", 0.035) : "#fff",
                          outline: isToday ? `2px solid ${ACCENT}` : "none",
                          outlineOffset: -2,
                          transition: "background-color .15s",
                          "&:hover": { bgcolor: alpha(ACCENT, 0.07) },
                          "&:focus-visible": { outline: `2px solid ${ACCENT}`, outlineOffset: -2 },
                        }}
                      >
                        <Box
                          sx={{
                            display: "inline-grid",
                            placeItems: "center",
                            minWidth: 21,
                            height: 21,
                            mb: 0.3,
                            px: 0.4,
                            borderRadius: R,
                            fontSize: "0.7rem",
                            fontWeight: isToday ? 800 : 600,
                            color: isToday ? "#fff" : weekend ? "#ef4444" : inMonth ? "#334155" : "#b6bcc8",
                            background: isToday ? "linear-gradient(110deg,#6366f1,#8b5cf6)" : "transparent",
                          }}
                        >
                          {date.getDate()}
                        </Box>
                        <Stack spacing={0.3}>
                          {items.slice(0, 2).map((entry) => {
                            const color = colorFor(entry.type);
                            return (
                              <Tooltip key={`${entry.id}-${key}`} title={`${entry.title} (${entry.type})${entry.description ? ` — ${entry.description}` : ""}`}>
                                <Box
                                  sx={{
                                    px: 0.5,
                                    py: 0.15,
                                    borderLeft: `3px solid ${color}`,
                                    borderRadius: R,
                                    bgcolor: alpha(color, 0.14),
                                    color: "#27304b",
                                    fontSize: { xs: 8.5, md: 9.5 },
                                    fontWeight: 600,
                                    lineHeight: 1.3,
                                    overflow: "hidden",
                                    whiteSpace: "nowrap",
                                    textOverflow: "ellipsis",
                                    opacity: inMonth ? 1 : 0.6,
                                  }}
                                >
                                  {entry.title}
                                </Box>
                              </Tooltip>
                            );
                          })}
                          {items.length > 2 && (
                            <Typography sx={{ fontSize: 9, fontWeight: 700, color: ACCENT, lineHeight: 1.2 }}>
                              +{items.length - 2} more
                            </Typography>
                          )}
                        </Stack>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            ) : monthDaysWithEvents.length ? (
              <Stack spacing={1} sx={{ maxHeight: "68vh", overflowY: "auto", pr: 0.5 }}>
                {monthDaysWithEvents.map((date) => {
                  const entries = entriesByDay[dateKey(date)] || [];
                  const isToday = dateKey(date) === todayKey;
                  return (
                    <Box
                      key={dateKey(date)}
                      sx={{ p: 1.25, border: `1px solid ${alpha(isToday ? ACCENT : "#94a3b8", isToday ? 0.6 : 0.3)}`, borderRadius: R, bgcolor: isToday ? alpha(ACCENT, 0.05) : "#f8fafc" }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.9 }}>
                        <Box sx={{ minWidth: 28, height: 28, display: "grid", placeItems: "center", borderRadius: R, color: "#fff", fontSize: 13, fontWeight: 800, background: "linear-gradient(110deg,#6366f1,#8b5cf6)" }}>
                          {date.getDate()}
                        </Box>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569" }}>
                          {date.toLocaleDateString(undefined, { weekday: "long" })}
                        </Typography>
                        {isToday && <Chip size="small" label="Today" sx={tagSx(ACCENT)} />}
                        <Chip size="small" label={`${entries.length} ${entries.length === 1 ? "entry" : "entries"}`} sx={tagSx("#64748b")} />
                      </Stack>
                      <Stack spacing={0.75}>
                        {entries.map((entry) => <EntryCard key={`${entry.id}-${dateKey(date)}`} entry={entry} />)}
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            ) : (
              <Box sx={{ border: `1px solid ${alpha(ACCENT, 0.3)}`, borderRadius: R, bgcolor: "#fff" }}>
                <EmptyState title="No calendar entries" hint={`No events or exams scheduled for ${MONTHS[cursor.month]} ${cursor.year}.`} />
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Day details */}
      <Dialog
        open={Boolean(selectedDate)}
        onClose={() => setSelectedDate(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${ACCENT}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#4338ca" }}>
          {selectedDate?.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </DialogTitle>
        <DialogContent dividers>
          {selectedEntries.length ? (
            <Stack spacing={0.75}>
              {selectedEntries.map((entry) => <EntryCard key={`${entry.id}-day`} entry={entry} />)}
            </Stack>
          ) : (
            <Typography sx={{ fontSize: 12, color: "#64748b", py: 1 }}>Nothing is scheduled for this day.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button size="small" onClick={() => setSelectedDate(null)} sx={{ ...btnBase, fontWeight: 600, color: "#64748b" }}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(academicCalendarError)} autoHideDuration={4500} onClose={closeError} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="error" variant="filled" onClose={closeError} sx={{ borderRadius: R, fontSize: 12.5 }}>{academicCalendarError}</Alert>
      </Snackbar>
    </CommunicateShell>
  );
}