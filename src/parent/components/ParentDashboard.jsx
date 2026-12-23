import { useEffect, useState } from "react";
import { Alert, Avatar, Box, Card, CardContent, Chip, CircularProgress, Grid, Stack, Typography } from "@mui/material";
import axios from "axios";
import { baseUrl } from "../../environment";

const cardSx = {
  height: "100%",
  border: "1px solid #e2e8f0",
  borderRadius: 2,
  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
};

export default function ParentDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");
    axios.get(`${baseUrl}/parent/dashboard`, {
      headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` },
    })
      .then((response) => {
        if (active) setDashboard(response.data?.data || null);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load your dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  if (loading) {
    return <Box sx={{ minHeight: "50vh", display: "grid", placeItems: "center" }}><CircularProgress /></Box>;
  }

  if (error || !dashboard) {
    return <Box sx={{ p: { xs: 2, md: 3 } }}><Alert severity="error">{error || "Dashboard data is unavailable."}</Alert></Box>;
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", p: { xs: 1.5, md: 3 } }}>
      <Box sx={{ maxWidth: 1100, mx: "auto" }}>
        <Typography variant="h5" fontWeight={800} sx={{ mb: 2, color: "#172554" }}>Parent Dashboard</Typography>
        <Grid container spacing={1.5}>
          {dashboard.children.map((child) => (
            <Grid item xs={12} key={child._id}>
              <Card sx={cardSx}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                    <Avatar src={child.student_image || undefined} sx={{ bgcolor: "#7c3aed", fontWeight: 800 }}>
                      {child.name?.slice(0, 1)?.toUpperCase() || "S"}
                    </Avatar>
                    <Box>
                      <Typography fontWeight={800}>{child.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Class: {child.student_class?.class_text || "—"} · Roll No: {child.roll_number || "—"}
                      </Typography>
                    </Box>
                  </Stack>

                  <Grid container spacing={1}>
                    {[
                      { label: "Attendance", value: `${child.attendance.attendancePercentage}%`, color: "#0f766e" },
                      { label: "Present", value: child.attendance.presentCount, color: "#2563eb" },
                      { label: "Absent", value: child.attendance.absentCount, color: "#dc2626" },
                      { label: "Performance", value: `${child.performance.overallPercentage}%`, color: "#7c3aed" },
                    ].map((stat) => (
                      <Grid item xs={6} sm={3} key={stat.label}>
                        <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                          <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                          <Typography fontWeight={800} sx={{ color: stat.color }}>{stat.value}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>

                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 0.5 }}>Exam Performance</Typography>
                    {child.performance.exams.length ? child.performance.exams.map((exam) => (
                      <Stack key={exam.examType} direction="row" justifyContent="space-between" sx={{ py: 0.5 }}>
                        <Typography variant="body2">{exam.examType}</Typography>
                        <Chip size="small" label={`${exam.percentage}%`} />
                      </Stack>
                    )) : <Typography variant="body2" color="text.secondary">No performance records yet.</Typography>}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
          {!dashboard.children.length && (
            <Grid item xs={12}><Alert severity="info">No children are linked to your account yet.</Alert></Grid>
          )}
          <Grid item xs={12}>
            <Card sx={cardSx}>
              <CardContent>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>Notices</Typography>
                {dashboard.notices.length ? dashboard.notices.map((notice) => (
                  <Box key={notice._id} sx={{ py: 1, borderBottom: "1px solid #f1f5f9" }}>
                    <Typography fontWeight={700}>{notice.title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ my: 0.5 }}>{notice.message}</Typography>
                    <Typography variant="caption" color="text.disabled">
                      {notice.date ? new Date(notice.date).toLocaleDateString() : ""}
                    </Typography>
                  </Box>
                )) : <Typography color="text.secondary">No notices at this time.</Typography>}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
