import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Box, Button, Card, CardContent, CircularProgress, Grid, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { fetchStudentTimetableOptions } from "../../../state/timetableSlice";

export default function StudentTimetable() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { studentTimetableOptions, studentTimetableOptionsLoading, error } = useSelector((state) => state.timetable);
  const classSections = studentTimetableOptions.classSections || [];

  useEffect(() => {
    dispatch(fetchStudentTimetableOptions());
  }, [dispatch]);

  const openTimetable = (classSection) => {
    const sectionQuery = classSection.sectionId ? `?sectionId=${classSection.sectionId}` : "";
    navigate(`/school/academics/student-timetable/${classSection.classId}${sectionQuery}`, {
      state: { classData: classSection },
    });
  };

  return (
    <Box sx={{ minHeight: "calc(100vh - 64px)", bgcolor: "#f1f3f6", p: { xs: 2, md: 3 } }}>
      <Card sx={{ maxWidth: 1280, mx: "auto", borderRadius: "3px", boxShadow: "none" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Typography sx={{ mb: 2, color: "#fb542d", fontWeight: 700, fontSize: 14 }}>
            Student Time Table
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {studentTimetableOptionsLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress size={28} sx={{ color: "#fb542d" }} />
            </Box>
          ) : classSections.length ? (
            <Grid container spacing={1.5}>
              {classSections.map((item) => (
                <Grid item xs={12} sm={6} md={4} key={`${item.classId}-${item.sectionId}`}>
                  <Button
                    fullWidth
                    onClick={() => openTimetable(item)}
                    sx={{
                      minHeight: 34,
                      bgcolor: "#fb542d",
                      color: "#fff",
                      borderRadius: "2px",
                      fontSize: 11,
                      fontWeight: 500,
                      textTransform: "uppercase",
                      "&:hover": { bgcolor: "#e94724" },
                    }}
                  >
                    {item.label}
                  </Button>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Stack alignItems="center" spacing={1.5} sx={{ py: 6 }}>
              <Typography sx={{ color: "#64748b", textAlign: "center", fontSize: 13 }}>
                No classes are available yet. Add a class and section to begin.
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="contained" onClick={() => navigate("/school/academics/classes")} sx={{ bgcolor: "#fb542d", textTransform: "none" }}>
                  Add Class
                </Button>
                <Button size="small" variant="outlined" onClick={() => navigate("/school/academics/sections")} sx={{ color: "#fb542d", borderColor: "#fb542d", textTransform: "none" }}>
                  Manage Sections
                </Button>
              </Stack>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
