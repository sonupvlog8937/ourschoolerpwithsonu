import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import {
  CalendarTodayOutlined,
  CancelOutlined,
  CheckCircleOutline,
  LogoutOutlined,
  ScheduleOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

const pad2 = (n) => String(Number(n || 0)).padStart(2, "0");

const ordinal = (d) => {
  if (d > 3 && d < 21) return `${d}th`;
  switch (d % 10) {
    case 1: return `${d}st`;
    case 2: return `${d}nd`;
    case 3: return `${d}rd`;
    default: return `${d}th`;
  }
};

const STATUS_STYLE = {
  Present: { bg: "#dcfce7", color: "#15803d", dot: "#16a34a" },
  Absent: { bg: "#fee2e2", color: "#dc2626", dot: "#ef4444" },
  Leave: { bg: "#ffedd5", color: "#ea580c", dot: "#f97316" },
  "On Leave": { bg: "#ffedd5", color: "#ea580c", dot: "#f97316" },
  "Half Day": { bg: "#e0e7ff", color: "#4338ca", dot: "#6366f1" },
};

export default function MyAttendanceView() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({
    present: 0,
    absent: 0,
    leave: 0,
    halfDay: 0,
    totalMarked: 0,
    percentage: 0,
  });

  const years = useMemo(() => {
    const cur = new Date().getFullYear();
    return [cur - 2, cur - 1, cur, cur + 1];
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${baseUrl}/attendance/my-monthly`, {
          params: { month, year },
          headers: {
            Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
          },
        });
        if (active && res.data?.success) {
          setRecords(res.data.data?.records || []);
          setSummary(
            res.data.data?.summary || {
              present: 0,
              absent: 0,
              leave: 0,
              halfDay: 0,
              totalMarked: 0,
              percentage: 0,
            }
          );
        }
      } catch {
        if (active) {
          setRecords([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [month, year]);

  const recordByDay = useMemo(() => {
    const map = new Map();
    for (const r of records) {
      map.set(r.day, r.status);
    }
    return map;
  }, [records]);

  const daysInMonth = useMemo(() => new Date(year, month, 0).getDate(), [month, year]);

  const calendarCells = useMemo(() => {
    const firstWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7; // Monday = 0
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  }, [daysInMonth, month, year]);

  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === month;
  const todayDay = now.getDate();

  const statCards = [
    { label: "PRESENT", value: summary.present, bg: "#ecfdf5", color: "#15803d", icon: CheckCircleOutline },
    { label: "ABSENT", value: summary.absent, bg: "#fef2f2", color: "#dc2626", icon: CancelOutlined },
    { label: "LEAVE", value: summary.leave, bg: "#fff7ed", color: "#ea580c", icon: LogoutOutlined },
    { label: "HALF DAY", value: summary.halfDay, bg: "#eef2ff", color: "#4f46e5", icon: ScheduleOutlined },
  ];

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f8fafc", minHeight: "calc(100vh - 64px)" }}>
      <Card elevation={0} sx={{ borderRadius: "8px", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            mb={2.5}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <CalendarTodayOutlined sx={{ fontSize: 18, color: "#ea580c" }} />
              <Typography fontSize={15} fontWeight={700} color="#ea580c">
                My Attendance
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1}>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <Select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  sx={{ height: 34, fontSize: 12.5, borderRadius: "4px" }}
                >
                  {MONTHS.map((m, idx) => (
                    <MenuItem key={m} value={idx + 1} sx={{ fontSize: 12.5 }}>
                      {m}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 85 }}>
                <Select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  sx={{ height: 34, fontSize: 12.5, borderRadius: "4px" }}
                >
                  {years.map((y) => (
                    <MenuItem key={y} value={y} sx={{ fontSize: 12.5 }}>
                      {y}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Stack>

          {/* Summary Row */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            <Grid item xs={12} md={8}>
              <Grid container spacing={1.5}>
                {statCards.map((c) => {
                  const Icon = c.icon;
                  return (
                    <Grid item xs={6} key={c.label}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: "8px",
                          bgcolor: c.bg,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          minHeight: 82,
                        }}
                      >
                        <Box>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: "50%",
                              bgcolor: "#fff",
                              color: c.color,
                              display: "grid",
                              placeItems: "center",
                              mb: 0.75,
                            }}
                          >
                            <Icon sx={{ fontSize: 15 }} />
                          </Box>
                          <Typography fontSize={10.5} fontWeight={700} color={c.color} letterSpacing={0.5}>
                            {c.label}
                          </Typography>
                        </Box>
                        <Typography fontSize={26} fontWeight={800} color={c.color}>
                          {pad2(c.value)}
                        </Typography>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box
                sx={{
                  height: "100%",
                  minHeight: 176,
                  p: 2,
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  bgcolor: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography fontSize={10.5} fontWeight={700} color="#64748b" letterSpacing={0.6} mb={1}>
                  ATTENDANCE
                </Typography>
                <Box sx={{ position: "relative", display: "inline-flex" }}>
                  <CircularProgress
                    variant="determinate"
                    value={100}
                    size={88}
                    thickness={4.2}
                    sx={{ color: "#e2e8f0", position: "absolute" }}
                  />
                  <CircularProgress
                    variant="determinate"
                    value={Math.min(100, Math.max(0, summary.percentage || 0))}
                    size={88}
                    thickness={4.2}
                    sx={{ color: "#16a34a" }}
                  />
                  <Box
                    sx={{
                      inset: 0,
                      position: "absolute",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Typography fontSize={15} fontWeight={800} color="#15803d">
                      {(summary.percentage || 0).toFixed(1)}%
                    </Typography>
                  </Box>
                </Box>
                <Typography fontSize={11} color="#64748b" mt={1}>
                  {summary.present} of {summary.totalMarked} days marked
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Monthly Overview Calendar */}
          <Box
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              bgcolor: "#fff",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
              <Typography fontSize={13} fontWeight={700} color="#1e293b">
                Monthly Overview
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                {[
                  { label: "P", color: "#16a34a" },
                  { label: "A", color: "#ef4444" },
                  { label: "L", color: "#f97316" },
                  { label: "H", color: "#6366f1" },
                ].map((leg) => (
                  <Stack key={leg.label} direction="row" spacing={0.5} alignItems="center">
                    <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: leg.color }} />
                    <Typography fontSize={11} color="#64748b" fontWeight={600}>
                      {leg.label}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: 0.75,
                textAlign: "center",
              }}
            >
              {WEEKDAYS.map((wd) => (
                <Typography key={wd} fontSize={10.5} fontWeight={700} color="#94a3b8" py={0.5}>
                  {wd}
                </Typography>
              ))}
              {calendarCells.map((day, idx) => {
                if (!day) return <Box key={`empty-${idx}`} />;
                const status = recordByDay.get(day);
                const st = status ? STATUS_STYLE[status] : null;
                const isToday = isCurrentMonth && day === todayDay;
                return (
                  <Box
                    key={day}
                    sx={{
                      py: 0.75,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: "6px",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 12,
                        fontWeight: isToday || st ? 700 : 500,
                        bgcolor: isToday ? "#4f46e5" : st ? st.bg : "transparent",
                        color: isToday ? "#fff" : st ? st.color : "#334155",
                      }}
                    >
                      {day}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Daily Log */}
          <Typography fontSize={11} fontWeight={700} color="#64748b" letterSpacing={0.6} mb={1}>
            DAILY LOG
          </Typography>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
              <CircularProgress size={24} sx={{ color: "#f26522" }} />
            </Box>
          ) : (
            <Box sx={{ border: "1px solid #f1f5f9", borderRadius: "6px" }}>
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const status = recordByDay.get(day);
                const st = status ? STATUS_STYLE[status] : null;
                return (
                  <Stack
                    key={day}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{
                      px: 2,
                      py: 1.1,
                      borderBottom: day === daysInMonth ? "none" : "1px solid #f1f5f9",
                      "&:hover": { bgcolor: "#fafafa" },
                    }}
                  >
                    <Typography fontSize={12.5} color="#334155" fontWeight={500}>
                      {ordinal(day)} {MONTH_SHORT[month - 1]}
                    </Typography>
                    {st ? (
                      <Chip
                        size="small"
                        label={status}
                        sx={{
                          height: 22,
                          fontSize: 11,
                          fontWeight: 600,
                          bgcolor: st.bg,
                          color: st.color,
                          borderRadius: "4px",
                        }}
                      />
                    ) : (
                      <Chip
                        size="small"
                        label="-"
                        sx={{
                          height: 22,
                          minWidth: 40,
                          fontSize: 11,
                          bgcolor: "#f1f5f9",
                          color: "#94a3b8",
                          borderRadius: "4px",
                        }}
                      />
                    )}
                  </Stack>
                );
              })}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
