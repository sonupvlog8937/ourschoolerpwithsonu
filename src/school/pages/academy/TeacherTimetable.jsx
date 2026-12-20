import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Box, Button, Card, CardContent, CircularProgress, Grid, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { fetchStudentTimetableOptions } from "../../../state/timetableSlice";

const ORANGE = "#fb542d";

export default function TeacherTimetable() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { studentTimetableOptions, studentTimetableOptionsLoading, error } = useSelector((state) => state.timetable);
  const teachers = studentTimetableOptions.teachers || [];

  useEffect(() => {
    dispatch(fetchStudentTimetableOptions());
  }, [dispatch]);

  const openTimetable = (teacher) => {
    navigate(`/school/academics/teachers-timetable/${teacher._id}`, {
      state: { teacherData: teacher },
    });
  };

  return (
    <Box sx={{ minHeight: "calc(100vh - 64px)", bgcolor: "#f1f3f6", p: { xs: 2, md: 3 } }}>
      <Card sx={{ maxWidth: 1280, mx: "auto", borderRadius: "3px", boxShadow: "none" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Typography sx={{ mb: 2, color: ORANGE, fontWeight: 700, fontSize: 14 }}>
            TEACHER&apos;S TIME TABLE
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {studentTimetableOptionsLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress size={28} sx={{ color: ORANGE }} />
            </Box>
          ) : teachers.length ? (
            <Grid container spacing={1.5}>
              {teachers.map((teacher) => (
                <Grid item xs={12} sm={6} md={4} key={teacher._id}>
                  <Button
                    fullWidth
                    onClick={() => openTimetable(teacher)}
                    sx={{
                      minHeight: 34,
                      bgcolor: ORANGE,
                      color: "#fff",
                      borderRadius: "2px",
                      fontSize: 11,
                      fontWeight: 500,
                      textTransform: "uppercase",
                      "&:hover": { bgcolor: "#e94724" },
                    }}
                  >
                    {teacher.name}
                  </Button>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Typography sx={{ py: 6, color: "#64748b", textAlign: "center", fontSize: 13 }}>
              No teachers are available.
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
