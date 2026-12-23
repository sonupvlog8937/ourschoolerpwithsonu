import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Chip,
  Grid,
  Card,
  CardContent,
  Stack,
  Typography,
  Avatar,
  CircularProgress,
  Paper,
} from "@mui/material";

// Redux actions
import {
  fetchStaffDashboard,
  fetchStaffAttendance,
  fetchUpcomingEvents,
  fetchUpcomingHolidays,
  fetchRecentNotices,
} from "../../../state/staffDashboardSlice";

// Icons
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import EventIcon from "@mui/icons-material/Event";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";

/**
 * Staff Dashboard Component
 * Shows personalized dashboard for staff with attendance and events
 * Uses Redux Toolkit for state management
 *
 * UI: animated entrance, hover lift, colorful gradient accents per section,
 * small fonts and a small (3px) corner radius everywhere.
 */

const R = "3px"; // single small radius used everywhere

// Keyframe animations injected once via a <style> tag (no extra deps needed)
const dashboardAnimationStyles = `
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes shimmerPulse {
  0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.35); }
  70% { box-shadow: 0 0 0 8px rgba(99, 102, 241, 0); }
  100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
}
@keyframes floatIcon {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}
@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
.dash-fade-in { animation: fadeSlideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
.dash-header-gradient { background-size: 200% 200%; animation: gradientShift 8s ease infinite; }
.dash-hover-lift { transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1); }
.dash-hover-lift:hover { transform: translateY(-3px); }
.dash-stat-pulse:hover { animation: shimmerPulse 1.4s ease-out infinite; }
.dash-icon-float { animation: floatIcon 3s ease-in-out infinite; }
.dash-list-item { transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease; }
.dash-list-item:hover { transform: translateX(4px); }
@media (prefers-reduced-motion: reduce) {
  .dash-fade-in, .dash-header-gradient, .dash-icon-float, .dash-stat-pulse:hover { animation: none; }
}
`;

const sectionTitleSx = { fontWeight: 700, color: "#1e293b", fontSize: "13px" };

/* Attendance stat tile */
const StatBox = ({ icon: Icon, value, label, color, dark, from, to, border }) => (
  <Paper
    className="dash-stat-pulse dash-hover-lift"
    elevation={0}
    sx={{
      p: 1.25,
      textAlign: "center",
      background: `linear-gradient(160deg, ${from} 0%, ${to} 100%)`,
      borderRadius: R,
      border: `1px solid ${border}`,
      borderTop: `3px solid ${color}`,
      cursor: "default",
    }}
  >
    <Box sx={{ display: "flex", justifyContent: "center", mb: 0.4 }}>
      <Icon sx={{ color, fontSize: 20 }} />
    </Box>
    <Typography sx={{ fontWeight: 800, color, mb: 0.1, fontSize: "17px", lineHeight: 1.2 }}>{value}</Typography>
    <Typography sx={{ fontSize: "9.5px", color: dark, fontWeight: 700, letterSpacing: "0.4px" }}>{label}</Typography>
  </Paper>
);

/* Card with a list of items (events / holidays / notices) */
const ListCard = ({ title, icon: Icon, color, from, to, loading, items, emptyText, delay, renderItem }) => (
  <Card
    className="dash-fade-in dash-hover-lift"
    sx={{
      borderRadius: R,
      boxShadow: `0 3px 12px ${color}14`,
      animationDelay: delay,
      border: `1px solid ${color}26`,
      borderTop: `3px solid ${color}`,
      "&:hover": { boxShadow: `0 10px 24px ${color}2e` },
    }}
  >
    <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.25 }}>
        <Box sx={{ width: 26, height: 26, borderRadius: R, display: "grid", placeItems: "center", bgcolor: `${color}16` }}>
          <Icon className="dash-icon-float" sx={{ color, fontSize: 17 }} />
        </Box>
        <Typography variant="subtitle1" sx={sectionTitleSx}>{title}</Typography>
        {items && items.length > 0 && (
          <Box sx={{ ml: "auto", px: 0.9, py: 0.1, fontSize: "10px", fontWeight: 700, color, bgcolor: `${color}14`, borderRadius: R }}>
            {items.length}
          </Box>
        )}
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
          <CircularProgress size={24} sx={{ color }} />
        </Box>
      ) : items && items.length > 0 ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {items.map((item, index) => (
            <Paper
              key={index}
              className="dash-list-item"
              elevation={0}
              sx={{
                p: 1.25,
                background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
                borderRadius: R,
                borderLeft: `3px solid ${color}`,
                cursor: "default",
                "&:hover": { boxShadow: `0 4px 12px ${color}26` },
              }}
            >
              {renderItem(item)}
            </Paper>
          ))}
        </Box>
      ) : (
        <Box sx={{ textAlign: "center", py: 2.5, color: "#94a3b8" }}>
          <Icon sx={{ fontSize: 30, mb: 0.8, opacity: 0.5 }} />
          <Typography sx={{ fontSize: "11.5px" }}>{emptyText}</Typography>
        </Box>
      )}
    </CardContent>
  </Card>
);

export default function StaffDashboard() {
  const dispatch = useDispatch();

  // Redux state
  const {
    user,
    attendance,
    events,
    holidays,
    notices,
    attendanceLoading,
    eventsLoading,
    holidaysLoading,
    noticesLoading,
  } = useSelector((state) => state.staffDashboard);

  useEffect(() => {
    // Fetch all dashboard data from the database
    // fetchStaffDashboard will set the user data from API
    dispatch(fetchStaffDashboard());
    dispatch(fetchStaffAttendance());
    dispatch(fetchUpcomingEvents());
    dispatch(fetchUpcomingHolidays());
    dispatch(fetchRecentNotices(5));
  }, [dispatch]);

  const getInitials = (firstName, lastName) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Show loading state while attendance is loading
  const isMainLoading = attendanceLoading;

  const itemTitleSx = { fontSize: "12.5px", fontWeight: 600, color: "#1e293b", mb: 0.3 };
  const itemDateSx = { fontSize: "10.5px", color: "#64748b" };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, md: 3 },
        background:
          "radial-gradient(900px 420px at 0% 0%, #667eea1c 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, #ec48991c 0%, transparent 60%), #f8fafc",
      }}
    >
      {/* Inject keyframe animation styles once */}
      <style>{dashboardAnimationStyles}</style>

      {/* Header Card */}
      <Card
        className="dash-fade-in dash-header-gradient"
        sx={{
          mb: 2.5,
          borderRadius: R,
          background: "linear-gradient(120deg, #667eea 0%, #764ba2 45%, #ec4899 100%)",
          color: "#fff",
          boxShadow: "0 8px 22px rgba(118, 75, 162, 0.3)",
          animationDelay: "0s",
        }}
      >
        <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar
              className="dash-icon-float"
              sx={{
                width: 50,
                height: 50,
                bgcolor: "rgba(255, 255, 255, 0.22)",
                fontSize: "17px",
                fontWeight: 700,
                border: "2px solid rgba(255, 255, 255, 0.4)",
              }}
            >
              {getInitials(user?.firstName, user?.lastName)}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.3, fontSize: "16px" }}>
                Hello, {user?.firstName || "User"} {user?.lastName || ""}
              </Typography>
              <Typography
                sx={{
                  display: "inline-block",
                  fontSize: "10.5px",
                  px: 0.9,
                  py: 0.15,
                  borderRadius: R,
                  bgcolor: "rgba(255,255,255,.2)",
                  textTransform: "uppercase",
                  letterSpacing: "0.6px",
                  fontWeight: 600,
                }}
              >
                {user?.role || "STAFF"}
              </Typography>
              <Typography sx={{ fontSize: "11px", opacity: 0.88, mt: 0.5 }}>
                {user?.school_name || "WISDOM WORLD PUBLIC SCHOOL"}
              </Typography>
              {user?.studentDetails ? (
                <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1 }}>
                  {user.studentDetails.admissionNo ? (
                    <Chip
                      size="small"
                      label={`Adm No: ${user.studentDetails.admissionNo}`}
                      sx={{ height: 22, fontSize: "10.5px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                    />
                  ) : null}
                  {user.studentDetails.className ? (
                    <Chip
                      size="small"
                      label={`Class: ${user.studentDetails.className}`}
                      sx={{ height: 22, fontSize: "10.5px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                    />
                  ) : null}
                  {user.studentDetails.rollNumber ? (
                    <Chip
                      size="small"
                      label={`Roll No: ${user.studentDetails.rollNumber}`}
                      sx={{ height: 22, fontSize: "10.5px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                    />
                  ) : null}
                  {user.studentDetails.fatherName ? (
                    <Chip
                      size="small"
                      label={`Father: ${user.studentDetails.fatherName}`}
                      sx={{ height: 22, fontSize: "10.5px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                    />
                  ) : null}
                  {user.studentDetails.studentStatus ? (
                    <Chip
                      size="small"
                      label={user.studentDetails.studentStatus}
                      sx={{ height: 22, fontSize: "10.5px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                    />
                  ) : null}
                </Stack>
              ) : null}
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        {/* This Month's Attendance Section */}
        <Grid item xs={12} md={6}>
          <Card
            className="dash-fade-in dash-hover-lift"
            sx={{
              borderRadius: R,
              boxShadow: "0 3px 12px rgba(16, 185, 129, 0.1)",
              height: "100%",
              animationDelay: "0.08s",
              border: "1px solid rgba(16, 185, 129, 0.22)",
              borderTop: "3px solid #10b981",
              "&:hover": { boxShadow: "0 10px 24px rgba(16, 185, 129, 0.22)" },
            }}
          >
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <Typography variant="subtitle1" sx={{ ...sectionTitleSx, mb: 2 }}>
                This Month&apos;s Attendance
              </Typography>

              {isMainLoading ? (
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "260px" }}>
                  <CircularProgress sx={{ color: "#667eea" }} />
                </Box>
              ) : (
                <>
                  {/* Circular Progress */}
                  <Box sx={{ display: "flex", justifyContent: "center", mb: 2.25 }}>
                    <Box sx={{ position: "relative", display: "inline-flex", transition: "transform 0.3s ease", "&:hover": { transform: "scale(1.03)" } }}>
                      <CircularProgress
                        variant="determinate"
                        value={100}
                        size={130}
                        thickness={4}
                        sx={{ color: "#e5e7eb", position: "absolute" }}
                      />
                      <CircularProgress
                        variant="determinate"
                        value={attendance.percentage || 0}
                        size={130}
                        thickness={4}
                        sx={{
                          color: "#10b981",
                          transition: "all 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
                          "& .MuiCircularProgress-circle": { strokeLinecap: "round" },
                        }}
                      />
                      <Box
                        sx={{
                          top: 0, left: 0, bottom: 0, right: 0,
                          position: "absolute",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 800,
                            lineHeight: 1,
                            fontSize: "24px",
                            background: "linear-gradient(135deg, #10b981, #0d9488)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                          }}
                        >
                          {attendance.percentage || 0}%
                        </Typography>
                        <Typography sx={{ fontSize: "9.5px", color: "#64748b", mt: 0.4, letterSpacing: "0.5px", fontWeight: 600 }}>
                          ATTENDANCE
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Attendance Stats */}
                  <Grid container spacing={1.25}>
                    <Grid item xs={4}>
                      <StatBox icon={CheckCircleOutlineIcon} value={attendance.present || 0} label="PRESENT" color="#10b981" dark="#059669" from="#ecfdf5" to="#d1fae5" border="rgba(16, 185, 129, 0.2)" />
                    </Grid>
                    <Grid item xs={4}>
                      <StatBox icon={CancelOutlinedIcon} value={attendance.absent || 0} label="ABSENT" color="#ef4444" dark="#dc2626" from="#fee2e2" to="#fecaca" border="rgba(239, 68, 68, 0.2)" />
                    </Grid>
                    <Grid item xs={4}>
                      <StatBox icon={BeachAccessIcon} value={attendance.leave || 0} label="LEAVE" color="#f59e0b" dark="#d97706" from="#fef3c7" to="#fde68a" border="rgba(245, 158, 11, 0.2)" />
                    </Grid>
                  </Grid>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Events and Holidays */}
        <Grid item xs={12} md={6}>
          <Grid container spacing={2.5}>
            <Grid item xs={12}>
              <ListCard
                title="Upcoming Events"
                icon={EventIcon}
                color="#6366f1"
                from="#f5f6ff"
                to="#eef0ff"
                loading={eventsLoading}
                items={events}
                emptyText="No upcoming events"
                delay="0.16s"
                renderItem={(event) => (
                  <>
                    <Typography sx={itemTitleSx}>{event.title}</Typography>
                    <Typography sx={itemDateSx}>{formatDate(event.date)}</Typography>
                  </>
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <ListCard
                title="Upcoming Holidays"
                icon={BeachAccessIcon}
                color="#f59e0b"
                from="#fffbeb"
                to="#fef3c7"
                loading={holidaysLoading}
                items={holidays}
                emptyText="No upcoming holidays"
                delay="0.24s"
                renderItem={(holiday) => (
                  <>
                    <Typography sx={itemTitleSx}>{holiday.title}</Typography>
                    <Typography sx={itemDateSx}>{formatDate(holiday.date)}</Typography>
                  </>
                )}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* Notices & Circulars */}
        <Grid item xs={12}>
          <ListCard
            title="Notices & Circulars"
            icon={NotificationsActiveIcon}
            color="#ec4899"
            from="#fef2f2"
            to="#fce7f3"
            loading={noticesLoading}
            items={notices}
            emptyText="No notices"
            delay="0.32s"
            renderItem={(notice) => (
              <>
                {notice.type === "circular" && (
                  <Typography sx={{ fontSize: "9.5px", fontWeight: 800, color: "#0d9488", mb: 0.2 }}>CIRCULAR</Typography>
                )}
                <Typography sx={itemTitleSx}>{notice.title}</Typography>
                <Typography sx={{ fontSize: "11.5px", color: "#475569", mb: 0.3 }}>{notice.description || notice.message}</Typography>
                <Typography sx={{ fontSize: "10px", color: "#94a3b8" }}>{formatDate(notice.createdAt || notice.date)}</Typography>
              </>
            )}
          />
        </Grid>
      </Grid>
    </Box>
  );
}