import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import {
  AssignmentOutlined,
  CalendarTodayOutlined,
  CelebrationOutlined,
  DescriptionOutlined,
  EmojiEventsOutlined,
  EventAvailableOutlined,
  EventBusyOutlined,
  MenuBookOutlined,
  NotificationsNoneOutlined,
  PaymentOutlined,
  PersonOutline,
  QuizOutlined,
  ScheduleOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const QUICK_ACTIONS = [
  { label: "Results", route: "/school/exam/report-card", icon: EmojiEventsOutlined, bg: "#fff7ed", color: "#ea580c" },
  { label: "Homework", route: "/school/communicate/homework", icon: MenuBookOutlined, bg: "#eff6ff", color: "#2563eb" },
  { label: "Attendance", route: "/school/attendance", icon: EventAvailableOutlined, bg: "#ecfdf5", color: "#16a34a" },
  { label: "Timetable", route: "/school/academics/student-timetable", icon: ScheduleOutlined, bg: "#fffbeb", color: "#d97706" },
  { label: "Payments", route: "/school/fees/overview", icon: PaymentOutlined, bg: "#fef2f2", color: "#dc2626" },
  { label: "My Tests", route: "/school/exam/online-exam", icon: QuizOutlined, bg: "#f5f3ff", color: "#7c3aed" },
  { label: "Exams", route: "/school/exam/schedule", icon: DescriptionOutlined, bg: "#f3e8ff", color: "#6d28d9" },
  { label: "Syllabus", route: "/school/curriculum/resource-library", icon: AssignmentOutlined, bg: "#fdf2f8", color: "#db2777" },
  { label: "Leave", route: "/school/student-info/leave-apply", icon: EventBusyOutlined, bg: "#f0fdfa", color: "#0d9488" },
  { label: "Events", route: "/school/communicate/events", icon: CelebrationOutlined, bg: "#fff7ed", color: "#f97316" },
  { label: "Holidays", route: "/school/communicate/holidays", icon: CalendarTodayOutlined, bg: "#fefce8", color: "#ca8a04" },
  { label: "Notices", route: "/school/communicate/circular", icon: NotificationsNoneOutlined, bg: "#eef2ff", color: "#4f46e5" },
  { label: "My Profile", route: "/school/myprofile", icon: PersonOutline, bg: "#f1f5f9", color: "#475569" },
];

function formatShortDate(iso) {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${baseUrl}/dashboard/student-dashboard`, {
          headers: {
            Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
          },
        });
        if (active && res.data?.success) {
          setData(res.data.data);
        }
      } catch {
        // Leave fallback state on error
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <CircularProgress sx={{ color: "#f26522" }} />
      </Box>
    );
  }

  const student = data?.student || {};
  const school = data?.school || {};
  const totalFeeDue = Number(data?.totalFeeDue || 0);
  const recentHomework = data?.recentHomework || [];
  const upcomingEvents = data?.upcomingEvents || [];
  const upcomingHolidays = data?.upcomingHolidays || [];
  const notices = data?.notices || [];

  const initials = (student.name || "S")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f8fafc", minHeight: "calc(100vh - 64px)" }}>
      {/* Welcome Banner */}
      <Card
        elevation={0}
        sx={{
          mb: 2.5,
          borderRadius: "6px",
          background: "linear-gradient(135deg, #f26522 0%, #fb7185 100%)",
          color: "#fff",
          boxShadow: "0 6px 20px rgba(242, 101, 34, 0.22)",
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar
                src={student.photo || undefined}
                sx={{
                  width: 58,
                  height: 58,
                  bgcolor: "rgba(255,255,255,0.24)",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: 20,
                  border: "2px solid rgba(255,255,255,0.5)",
                }}
              >
                {initials}
              </Avatar>
              <Box>
                <Typography fontSize={{ xs: 17, md: 20 }} fontWeight={800} lineHeight={1.2}>
                  Welcome, {student.name || "Student"}
                </Typography>
                <Typography fontSize={12.5} sx={{ opacity: 0.94, mt: 0.35, fontWeight: 500 }}>
                  {[
                    student.className || "",
                    student.admissionNo ? `Adm. No: ${student.admissionNo}` : "",
                    student.rollNumber ? `Roll No: ${student.rollNumber}` : "",
                  ]
                    .filter(Boolean)
                    .join(" | ") || "Student Portal"}
                </Typography>
                {school.name ? (
                  <Typography fontSize={11.5} sx={{ opacity: 0.85, mt: 0.25, textTransform: "uppercase", letterSpacing: 0.4 }}>
                    {school.name}
                  </Typography>
                ) : null}
              </Box>
            </Stack>

            <Box
              onClick={() => navigate("/school/fees/overview")}
              sx={{
                cursor: "pointer",
                px: 2.5,
                py: 1.25,
                borderRadius: "6px",
                bgcolor: "rgba(255,255,255,0.18)",
                border: "1px solid rgba(255,255,255,0.28)",
                textAlign: { xs: "left", sm: "center" },
                minWidth: 145,
                "&:hover": { bgcolor: "rgba(255,255,255,0.26)" },
              }}
            >
              <Typography fontSize={10} fontWeight={700} sx={{ letterSpacing: 0.6, opacity: 0.9 }}>
                TOTAL FEE DUE
              </Typography>
              <Typography fontSize={20} fontWeight={800} mt={0.2}>
                ₹ {totalFeeDue.toLocaleString("en-IN")}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Typography fontSize={14} fontWeight={700} color="#1e293b" mb={1.25}>
        Quick Actions
      </Typography>
      <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
        {QUICK_ACTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <Grid item xs={6} sm={4} md={2} key={item.label}>
              <Card
                elevation={0}
                onClick={() => navigate(item.route)}
                sx={{
                  cursor: "pointer",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  bgcolor: "#fff",
                  transition: "transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
                    borderColor: "#cbd5e1",
                  },
                }}
              >
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 }, textAlign: "center" }}>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      mx: "auto",
                      mb: 1,
                      borderRadius: "6px",
                      display: "grid",
                      placeItems: "center",
                      bgcolor: item.bg,
                      color: item.color,
                    }}
                  >
                    <Icon sx={{ fontSize: 20 }} />
                  </Box>
                  <Typography fontSize={12} fontWeight={600} color="#334155">
                    {item.label}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Bottom Summary Cards */}
      <Grid container spacing={2}>
        {[
          {
            title: "Recent Homework",
            route: "/school/communicate/homework",
            items: recentHomework,
            emptyText: "No homework assigned",
            renderItem: (hw) => (
              <Box key={hw._id} sx={{ py: 0.75, borderBottom: "1px solid #f1f5f9" }}>
                <Typography fontSize={12} fontWeight={600} color="#1e293b" noWrap>
                  {hw.title || hw.subject || "Homework"}
                </Typography>
                <Typography fontSize={11} color="#64748b">
                  {hw.dueDate ? `Due: ${formatShortDate(hw.dueDate)}` : formatShortDate(hw.createdAt)}
                </Typography>
              </Box>
            ),
          },
          {
            title: "Upcoming Events",
            route: "/school/communicate/events",
            items: upcomingEvents,
            emptyText: "No upcoming events",
            renderItem: (ev) => (
              <Box key={ev._id} sx={{ py: 0.75, borderBottom: "1px solid #f1f5f9" }}>
                <Typography fontSize={12} fontWeight={600} color="#1e293b" noWrap>
                  {ev.title}
                </Typography>
                <Typography fontSize={11} color="#64748b">
                  {formatShortDate(ev.startDate)}
                </Typography>
              </Box>
            ),
          },
          {
            title: "Upcoming Holidays",
            route: "/school/communicate/holidays",
            items: upcomingHolidays,
            emptyText: "No upcoming holidays",
            renderItem: (hol) => (
              <Box key={hol._id} sx={{ py: 0.75, borderBottom: "1px solid #f1f5f9" }}>
                <Typography fontSize={12} fontWeight={600} color="#1e293b" noWrap>
                  {hol.title}
                </Typography>
                <Typography fontSize={11} color="#64748b">
                  {formatShortDate(hol.startDate)}
                </Typography>
              </Box>
            ),
          },
          {
            title: "Notices",
            route: "/school/communicate/circular",
            items: notices,
            emptyText: "No notices",
            renderItem: (n) => (
              <Box key={n._id} sx={{ py: 0.75, borderBottom: "1px solid #f1f5f9" }}>
                <Typography fontSize={12} fontWeight={600} color="#1e293b" noWrap>
                  {n.title}
                </Typography>
                <Typography fontSize={11} color="#64748b">
                  {formatShortDate(n.createdAt)}
                </Typography>
              </Box>
            ),
          },
        ].map((section) => (
          <Grid item xs={12} sm={6} md={3} key={section.title}>
            <Card
              elevation={0}
              sx={{
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                bgcolor: "#fff",
                height: "100%",
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography fontSize={13} fontWeight={700} color="#1e293b">
                    {section.title}
                  </Typography>
                  <Button
                    size="small"
                    onClick={() => navigate(section.route)}
                    sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, p: 0, minWidth: "auto" }}
                  >
                    View All
                  </Button>
                </Stack>
                {section.items.length === 0 ? (
                  <Typography fontSize={12} color="#94a3b8" textAlign="center" py={2.5}>
                    {section.emptyText}
                  </Typography>
                ) : (
                  <Box>{section.items.map(section.renderItem)}</Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
