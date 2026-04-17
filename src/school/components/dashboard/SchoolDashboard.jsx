import React, { useMemo, useRef, useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Tooltip as MuiTooltip,
  Typography,
  useTheme,
} from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import PreviewIcon from "@mui/icons-material/Preview";
import GroupsIcon from "@mui/icons-material/Groups";
import SchoolIcon from "@mui/icons-material/School";
import ClassIcon from "@mui/icons-material/Class";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";

// ChartJS setup
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { baseUrl } from "../../../environment";
import styled from "@emotion/styled";
import EditIcon from "@mui/icons-material/Edit";

import CustomizedSnackbars from "../../../basic utility components/CustomizedSnackbars";
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: "#fff",
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: "center",
  color: theme.palette.text.secondary,
  ...theme.applyStyles("dark", {
    backgroundColor: "#1A2027",
  }),
}));

const SchoolDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const [totalStudents, setTotalStudents] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [schoolDetails, setSchoolDetails] = useState(null);
  const [schoolName, setSchoolName] = useState('');
  const [schooImage, setSchoolImage] = useState('');
  const [schoolAttendanceSummary, setSchoolAttendanceSummary] = useState({
    totalStudents: 0,
    presentCount: 0,
    absentCount: 0,
    attendancePercentage: 0,
    latestAttendanceDate: null,
  });
  const [schoolEdit, setSchoolEdit] = useState(false);
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [classesQuery, setClassesQuery] = useState("");
  const [subjectsQuery, setSubjectsQuery] = useState("");

  const [message, setMessage] = useState("");
  const [type, setType] = useState("success");
  const resetMessage = () => setMessage("");

  // Dummy Data
  const dummyData = {
    totalStudents: 120,
    totalTeachers: 15,
    classes: [
      { _id: "1", class_text: "Class 1" },
      { _id: "2", class_text: "Class 2" },
      { _id: "3", class_text: "Class 3" },
      { _id: "4", class_text: "Class 4" },
    ],
    subjects: [
      { _id: "1", subject_name: "Mathematics" },
      { _id: "2", subject_name: "Science" },
      { _id: "3", subject_name: "History" },
      { _id: "4", subject_name: "Geography" },
    ],
  };

  // Fetch data from the backend
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setLoadError("");
      try {
        const studentRes = await axios.get(
          `${baseUrl}/student/fetch-with-query`,{params:{}}
        );
        const teacherRes = await axios.get(
          `${baseUrl}/teacher/fetch-with-query`,{params:{}}
        );
        const classesRes = await axios.get(`${baseUrl}/class/fetch-all`);
        const subjectsRes = await axios.get(`${baseUrl}/subject/fetch-all`);
        const schoolData = await axios.get(`${baseUrl}/school/fetch-single`);
        const attendanceOverviewRes = await axios.get(`${baseUrl}/attendance/school/overview`, {
          params: { page: 1, limit: 1 },
        });

        setSchoolDetails(schoolData.data.data);
        setSchoolName(schoolData.data.data.school_name);
        setSchoolImage(schoolData.data.data.school_image)
        setTotalStudents(
          studentRes.data.data.length
        );
        setTotalTeachers(
          teacherRes.data.data.length
        );
        setSchoolAttendanceSummary(
          attendanceOverviewRes.data.schoolSummary || {
            totalStudents: studentRes.data.data.length || 0,
            presentCount: 0,
            absentCount: 0,
            attendancePercentage: 0,
            latestAttendanceDate: null,
          }
        );
        setClasses(classesRes.data.data || dummyData.classes);
        setSubjects(subjectsRes.data.data || dummyData.subjects);
      } catch (error) {
        setLoadError("Unable to load dashboard data. Showing fallback data.");
        setTotalStudents(dummyData.totalStudents);
        setTotalTeachers(dummyData.totalTeachers);
        setSchoolAttendanceSummary({
          totalStudents: dummyData.totalStudents,
          presentCount: 0,
          absentCount: dummyData.totalStudents,
          attendancePercentage: 0,
          latestAttendanceDate: null,
        });
        setClasses(dummyData.classes);
        setSubjects(dummyData.subjects);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [message]);

  const handleSchoolEdit = ()=>{
    setSchoolEdit(true)
    setImageUrl(null)
  }


  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null); // Independent state for image preview

  const getSchoolImageSrc = (imageValue) => {
    if (!imageValue) return "";
    // If backend already stores a full URL (cloudinary/etc.)
    if (/^https?:\/\//i.test(imageValue)) return imageValue;
    const apiOrigin = baseUrl.replace(/\/api\/?$/, "");
    return `${apiOrigin}/images/uploaded/school/${imageValue}`;
  };

  // Handle image file selection
  const addImage = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setImageUrl(URL.createObjectURL(selectedFile));
    }
  };


  const fileInputRef = useRef(null);
  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Clear the file input
    }
    setFile(null); // Reset the file state
    // setImageUrl(null); // Clear the image preview
  };

const handleSubmit = (e)=>{
    e.preventDefault();
    setSaving(true);
    const fd = new FormData();
    fd.append("school_name", schoolName)
    if (file) {
      fd.append("image", file, file.name);
    }

    axios
      .patch(`${baseUrl}/school/update`, fd)
      .then((resp) => {
        setMessage(resp.data.message);
        setType("success");
        handleClearFile();
        setSchoolEdit(false)
      })
      .catch((e) => {
        setMessage(e.response.data.message);
        setType("error");
      })
      .finally(() => {
        setSaving(false);
      });
  
}

  const filteredClasses = useMemo(() => {
    const q = classesQuery.trim().toLowerCase();
    if (!q) return classes;
    return (classes || []).filter((c) => (c.class_text || "").toLowerCase().includes(q));
  }, [classes, classesQuery]);

  const filteredSubjects = useMemo(() => {
    const q = subjectsQuery.trim().toLowerCase();
    if (!q) return subjects;
    return (subjects || []).filter((s) => (s.subject_name || "").toLowerCase().includes(q));
  }, [subjects, subjectsQuery]);

  const classesChartData = useMemo(() => {
    const labels = (filteredClasses || []).slice(0, 10).map((c) => c.class_text);
    return {
      labels,
      datasets: [
        {
          label: "Classes",
          data: labels.map(() => 1),
          backgroundColor: "rgba(54, 162, 235, 0.55)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
      ],
    };
  }, [filteredClasses]);

  const subjectsChartData = useMemo(() => {
    const labels = (filteredSubjects || []).slice(0, 10).map((s) => s.subject_name);
    return {
      labels,
      datasets: [
        {
          label: "Subjects",
          data: labels.map(() => 1),
          backgroundColor: "rgba(255, 99, 132, 0.55)",
          borderColor: "rgba(255, 99, 132, 1)",
          borderWidth: 1,
        },
      ],
    };
  }, [filteredSubjects]);

  const kpis = useMemo(
    () => [
      { label: "Students", value: totalStudents, icon: <GroupsIcon />, color: "#2563eb" },
      { label: "Teachers", value: totalTeachers, icon: <SchoolIcon />, color: "#7c3aed" },
      {
        label: "Present Today",
        value: schoolAttendanceSummary.presentCount,
        icon: <CheckCircleOutlineIcon />,
        color: "#059669",
      },
      {
        label: "Absent Today",
        value: schoolAttendanceSummary.absentCount,
        icon: <HighlightOffIcon />,
        color: "#dc2626",
      },
      { label: "Classes", value: classes?.length || 0, icon: <ClassIcon />, color: "#0f766e" },
      { label: "Subjects", value: subjects?.length || 0, icon: <MenuBookIcon />, color: "#b45309" },
    ],
    [totalStudents, totalTeachers, classes, subjects, schoolAttendanceSummary]
  );

  return (
    <Box sx={{ py: 3 }}>
       {message && (
        <CustomizedSnackbars
          reset={resetMessage}
          type={type}
          message={message}
        />
      )}
      <Container maxWidth="xl">
        <Stack spacing={2}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={1} alignItems={{ xs: "flex-start", md: "center" }} justifyContent="space-between">
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.text.primary }}>
                Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {schoolDetails?.school_name ? `Welcome back — ${schoolDetails.school_name}` : "School overview & quick actions"}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                variant="contained"
                onClick={() => navigate("/school/students")}
                endIcon={<ArrowForwardIcon />}
                sx={{ borderRadius: 2, boxShadow: "none", textTransform: "none", fontWeight: 700 }}
              >
                Manage Students
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/school/teachers")}
                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
              >
                Teachers
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/school/class")}
                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
              >
                Classes
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/school/subject")}
                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
              >
                Subjects
              </Button>
            </Stack>
          </Stack>

          {loadError ? <Alert severity="warning">{loadError}</Alert> : null}

          {/* School Banner / Profile */}
          <Card sx={{ borderRadius: 3, overflow: "hidden" }}>
            {loading ? (
              <Skeleton variant="rectangular" height={220} />
            ) : (
              <Box sx={{ position: "relative", height: 220, backgroundColor: "rgba(2,6,23,0.25)" }}>
                {schoolDetails?.school_image ? (
                  <CardMedia
                    component="img"
                    image={getSchoolImageSrc(schoolDetails.school_image)}
                    alt={`${schoolDetails.school_name || "School"} cover`}
                    sx={{ height: 220, width: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <Box
                    sx={{
                      height: 220,
                      background:
                        "linear-gradient(120deg, rgba(37,99,235,0.9), rgba(124,58,237,0.75), rgba(15,118,110,0.75))",
                    }}
                  />
                )}

                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(2,6,23,0.0) 0%, rgba(2,6,23,0.55) 70%, rgba(2,6,23,0.72) 100%)",
                  }}
                />

                <Box sx={{ position: "absolute", bottom: 16, left: 16, right: 16 }}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between">
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: "#fff" }}>
                        {schoolDetails?.school_name || "Your School"}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.85)" }}>
                        Keep your profile up to date for a better parent & staff experience.
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1}>
                      <MuiTooltip title="Preview cover">
                        <span>
                          <IconButton
                            onClick={() => setPreview(true)}
                            disabled={!schoolDetails?.school_image}
                            sx={{ bgcolor: "rgba(255,255,255,0.9)" }}
                          >
                            <PreviewIcon />
                          </IconButton>
                        </span>
                      </MuiTooltip>
                      <Button
                        onClick={handleSchoolEdit}
                        variant="contained"
                        startIcon={<EditIcon />}
                        sx={{ borderRadius: 2, boxShadow: "none", textTransform: "none", fontWeight: 800 }}
                      >
                        Edit profile
                      </Button>
                    </Stack>
                  </Stack>
                </Box>
              </Box>
            )}
          </Card>

          {/* KPI row */}
          <Grid2 container spacing={2}>
            {kpis.map((kpi) => (
              <Grid2 key={kpi.label} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ borderRadius: 3 }}>
                  <CardActionArea
                    onClick={() => {
                      if (kpi.label === "Students") navigate("/school/students");
                      if (kpi.label === "Teachers") navigate("/school/teachers");
                      if (kpi.label === "Present Today" || kpi.label === "Absent Today") navigate("/school/attendance");
                      if (kpi.label === "Classes") navigate("/school/class");
                      if (kpi.label === "Subjects") navigate("/school/subject");
                    }}
                    sx={{ p: 0 }}
                  >
                    <CardContent sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          height: 44,
                          width: 44,
                          borderRadius: 2,
                          bgcolor: `${kpi.color}14`,
                          color: kpi.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {kpi.icon}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          {kpi.label}
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="baseline">
                          {loading ? (
                            <Skeleton width={80} />
                          ) : (
                            <Typography variant="h5" sx={{ fontWeight: 900 }}>
                              {kpi.value}
                            </Typography>
                          )}
                        </Stack>
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid2>
            ))}
          </Grid2>

          {/* Overview section */}
          <Grid2 container spacing={2}>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <Item sx={{ borderRadius: 3 }}>
                <Paper sx={{ p: 2, borderRadius: 3 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Classes
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Search and quick view (top 10 shown in chart)
                      </Typography>
                    </Box>
                    <TextField
                      value={classesQuery}
                      onChange={(e) => setClassesQuery(e.target.value)}
                      size="small"
                      placeholder="Search classes..."
                      sx={{ width: { xs: 160, sm: 220 } }}
                    />
                  </Stack>

                  <Divider sx={{ my: 2 }} />

                  {loading ? (
                    <Skeleton variant="rectangular" height={220} />
                  ) : (
                    <Bar
                      data={classesChartData}
                      options={{
                        responsive: true,
                        plugins: { legend: { display: false } },
                        scales: { y: { ticks: { precision: 0 } } },
                      }}
                    />
                  )}

                  <Stack direction="row" spacing={1} mt={2} flexWrap="wrap" useFlexGap>
                    {(filteredClasses || []).slice(0, 12).map((c) => (
                      <Chip key={c._id || c.class_text} label={c.class_text} size="small" />
                    ))}
                    {!loading && (filteredClasses || []).length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No classes match your search.
                      </Typography>
                    ) : null}
                  </Stack>
                </Paper>
              </Item>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 6 }}>
              <Item sx={{ borderRadius: 3 }}>
                <Paper sx={{ p: 2, borderRadius: 3 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Subjects
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Search and quick view (top 10 shown in chart)
                      </Typography>
                    </Box>
                    <TextField
                      value={subjectsQuery}
                      onChange={(e) => setSubjectsQuery(e.target.value)}
                      size="small"
                      placeholder="Search subjects..."
                      sx={{ width: { xs: 160, sm: 220 } }}
                    />
                  </Stack>

                  <Divider sx={{ my: 2 }} />

                  {loading ? (
                    <Skeleton variant="rectangular" height={220} />
                  ) : (
                    <Bar
                      data={subjectsChartData}
                      options={{
                        responsive: true,
                        plugins: { legend: { display: false } },
                        scales: { y: { ticks: { precision: 0 } } },
                      }}
                    />
                  )}

                  <Stack direction="row" spacing={1} mt={2} flexWrap="wrap" useFlexGap>
                    {(filteredSubjects || []).slice(0, 12).map((s) => (
                      <Chip key={s._id || s.subject_name} label={s.subject_name} size="small" />
                    ))}
                    {!loading && (filteredSubjects || []).length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No subjects match your search.
                      </Typography>
                    ) : null}
                  </Stack>
                </Paper>
              </Item>
            </Grid2>
          </Grid2>
        </Stack>
      </Container>

      {/* Preview dialog */}
      <Dialog open={preview} onClose={() => setPreview(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Cover Preview</DialogTitle>
        <DialogContent dividers sx={{ p: 0, bgcolor: "#000" }}>
          {schoolDetails?.school_image ? (
            <CardMedia
              component="img"
              image={getSchoolImageSrc(schooImage)}
              alt="School cover preview"
              sx={{ width: "100%", maxHeight: "75vh", objectFit: "contain" }}
            />
          ) : (
            <Box sx={{ p: 3 }}>
              <Alert severity="info">No school cover image found.</Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreview(false)} variant="outlined" sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={schoolEdit} onClose={() => (saving ? null : setSchoolEdit(false))} maxWidth="md" fullWidth>
        <DialogTitle>Update School Profile</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Alert severity="info">
              Upload a new cover image (optional) and update the school name.
            </Alert>

            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                Cover Image
              </Typography>
              <TextField
                name="file"
                type="file"
                onChange={addImage}
                inputRef={fileInputRef}
                inputProps={{ accept: "image/*" }}
              />
              {imageUrl ? (
                <CardMedia component="img" image={imageUrl} alt="New cover preview" sx={{ borderRadius: 2, maxHeight: 320, objectFit: "cover" }} />
              ) : null}
            </Stack>

            <TextField
              fullWidth
              value={schoolName}
              label="School Name"
              variant="outlined"
              onChange={(e) => setSchoolName(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setSchoolEdit(false)}
            variant="outlined"
            disabled={saving}
            sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={saving}
            sx={{ borderRadius: 2, boxShadow: "none", textTransform: "none", fontWeight: 800 }}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SchoolDashboard;
