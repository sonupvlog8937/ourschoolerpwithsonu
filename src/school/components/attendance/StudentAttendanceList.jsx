import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import { baseUrl } from "../../../environment";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import PhoneIcon from "@mui/icons-material/Phone";
import VisibilityIcon from "@mui/icons-material/Visibility";
import GroupsIcon from "@mui/icons-material/Groups";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import ClassOutlinedIcon from "@mui/icons-material/ClassOutlined";
import { Link } from "react-router-dom";
import CustomizedSnackbars from "../../../basic utility components/CustomizedSnackbars";
import Attendee from "./attendee/Attendee";
import PageHeader from "../../../school/ui/PageHeader";
import SectionCard from "../../../school/ui/SectionCard";

const toSortableRoll = (rollNumber) => {
  if (!rollNumber) return Number.MAX_SAFE_INTEGER;
  const numeric = String(rollNumber).match(/\d+/)?.[0];
  return numeric ? Number(numeric) : Number.MAX_SAFE_INTEGER;
};

const StudentAttendanceList = () => {
  const [students, setStudents] = useState([]);
  const [classSummary, setClassSummary] = useState([]);
  const [schoolSummary, setSchoolSummary] = useState({
    totalStudents: 0,
    presentCount: 0,
    absentCount: 0,
    markedCount: 0,
    attendancePercentage: 0,
    latestAttendanceDate: null,
  });
  const [loading, setLoading] = useState(true);
  const [studentClass, setStudentClass] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [params, setParams] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [message, setMessage] = useState("");
  const [type, setType] = useState("success");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const handleMessage = (nextType, nextMessage) => {
    setType(nextType);
    setMessage(nextMessage);
  };

  const resetMessage = () => {
    setMessage("");
  };

  const fetchStudentClass = () => {
    axios
      .get(`${baseUrl}/class/fetch-all`)
      .then((resp) => {
        setStudentClass(resp.data.data || []);
      })
      .catch((e) => {
        console.log("Error in fetching student classes", e);
      });
  };

  useEffect(() => {
    const fetchAttendanceOverview = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${baseUrl}/attendance/school/overview`, {
          params: {
            ...params,
            page: pagination.page,
            limit: pagination.limit,
          },
        });
        setStudents(response.data.data || []);
        setClassSummary(response.data.classSummary || []);
        setSchoolSummary(
          response.data.schoolSummary || {
            totalStudents: 0,
            presentCount: 0,
            absentCount: 0,
            markedCount: 0,
            attendancePercentage: 0,
            latestAttendanceDate: null,
          }
        );
        if (response.data.pagination) {
          setPagination((prev) => ({
            ...prev,
            total: response.data.pagination.total,
            totalPages: response.data.pagination.totalPages,
          }));
        }
      } catch (error) {
        console.error("Error fetching attendance overview:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendanceOverview();
  }, [params, pagination.page, pagination.limit, message]);

  useEffect(() => {
    fetchStudentClass();
  }, []);

  const handleClass = (e) => {
    const classId = e.target.value;
    setSelectedClass(classId);
    setPagination((prev) => ({ ...prev, page: 1 }));
    setParams((prev) => {
      const newParams = { ...prev };
      if (classId) {
        newParams.student_class = classId;
      } else {
        delete newParams.student_class;
      }
      return newParams;
    });
  };

  const handleSearch = (e) => {
    const searchValue = e.target.value;
    setPagination((prev) => ({ ...prev, page: 1 }));
    setParams((prev) => {
      const newParams = { ...prev };
      if (searchValue) {
        newParams.search = searchValue;
      } else {
        delete newParams.search;
      }
      return newParams;
    });
  };

  const sortedStudents = useMemo(() => {
    return [...students].sort((a, b) => toSortableRoll(a.roll_number) - toSortableRoll(b.roll_number));
  }, [students]);

  const summaryCards = [
    {
      title: "Total Students",
      value: schoolSummary.totalStudents,
      icon: <GroupsIcon fontSize="small" />,
      color: "#1d4ed8",
    },
    {
      title: "Total Present",
      value: schoolSummary.presentCount,
      icon: <CheckCircleOutlineIcon fontSize="small" />,
      color: "#059669",
    },
    {
      title: "Total Absent",
      value: schoolSummary.absentCount,
      icon: <HighlightOffIcon fontSize="small" />,
      color: "#dc2626",
    },
    {
      title: "Classes",
      value: classSummary.length,
      icon: <ClassOutlinedIcon fontSize="small" />,
      color: "#7c3aed",
    },
  ];

  return (
    <>
      {message && (
        <CustomizedSnackbars reset={resetMessage} type={type} message={message} />
      )}
      <Box sx={{ px: { xs: 1.25, md: 2 }, py: 2 }}>
        <PageHeader
          title="Attendance"
          subtitle="Fully dynamic attendance overview with student-level details and quick actions."
        />

        <Grid container spacing={2} sx={{ mb: 2 }}>
          {summaryCards.map((card) => (
            <Grid key={card.title} size={{ xs: 12, sm: 6, lg: 3 }}>
              <SectionCard sx={{ height: "100%" }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {card.title}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 900 }}>
                      {card.value ?? 0}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: `${card.color}15`, color: card.color }}>{card.icon}</Avatar>
                </Stack>
              </SectionCard>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <SectionCard>
              <Stack spacing={2}>
                <FormControl fullWidth>
                  <InputLabel id="class-select-label">Student Class</InputLabel>
                  <Select
                    labelId="class-select-label"
                    id="class-select"
                    value={selectedClass}
                    label="Student Class"
                    onChange={handleClass}
                  >
                    <MenuItem value="">All Classes</MenuItem>
                    {studentClass.map((value) => (
                      <MenuItem key={value._id} value={value._id}>
                        {value.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField label="Search student name" onChange={handleSearch} fullWidth />
                {selectedClass ? (
                  <Attendee params={params} classId={selectedClass} handleMessage={handleMessage} />
                ) : null}
              </Stack>
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, md: 8 }}>
            <SectionCard sx={{ p: 0 }}>
              <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                <Table aria-label="student attendance table">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 800 }}>Roll No.</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Student</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Class</TableCell>
                      <TableCell sx={{ fontWeight: 800 }} align="right">Present</TableCell>
                      <TableCell sx={{ fontWeight: 800 }} align="right">Absent</TableCell>
                      <TableCell sx={{ fontWeight: 800 }} align="right">Attendance %</TableCell>
                      <TableCell sx={{ fontWeight: 800 }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell align="center" colSpan={7}>
                          Loading attendance data...
                        </TableCell>
                      </TableRow>
                    ) : sortedStudents.length > 0 ? (
                      sortedStudents.map((student, index) => (
                        <TableRow key={student._id} hover>
                          <TableCell>{student.roll_number || index + 1}</TableCell>
                          <TableCell>
                            <Stack spacing={0.25}>
                              <Typography sx={{ fontWeight: 700 }}>{student.name}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                Guardian: {student.guardian || "N/A"} ({student.guardian_phone || "N/A"})
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>{student.student_class?.class_text || "N/A"}</TableCell>
                          <TableCell align="right">{student.attendanceSummary?.presentCount || 0}</TableCell>
                          <TableCell align="right">{student.attendanceSummary?.absentCount || 0}</TableCell>
                          <TableCell align="right">
                            <Chip
                              size="small"
                              color={
                                (student.attendanceSummary?.attendancePercentage || 0) >= 75
                                  ? "success"
                                  : "warning"
                              }
                              label={`${student.attendanceSummary?.attendancePercentage || 0}%`}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                              <Tooltip title="View details">
                                <IconButton onClick={() => setSelectedStudent(student)}>
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              {student.guardian_phone ? (
                                <Tooltip title="Call guardian">
                                  <IconButton component="a" href={`tel:${student.guardian_phone}`}>
                                    <PhoneIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              ) : null}
                              <Button
                                component={Link}
                                to={`/school/attendance-student/${student._id}`}
                                size="small"
                                variant="outlined"
                                sx={{ textTransform: "none", borderRadius: 2 }}
                              >
                                Records
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell align="center" colSpan={7}>
                          No students found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box
                sx={{
                  mt: 1.5,
                  px: 2,
                  pb: 2,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1.5,
                }}
              >
                <Typography variant="body2">
                  Showing {sortedStudents.length} of {pagination.total} students
                </Typography>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <FormControl size="small" sx={{ minWidth: 110 }}>
                    <InputLabel id="attendance-limit-label">Per Page</InputLabel>
                    <Select
                      labelId="attendance-limit-label"
                      label="Per Page"
                      value={pagination.limit}
                      onChange={(e) =>
                        setPagination((prev) => ({
                          ...prev,
                          limit: Number(e.target.value),
                          page: 1,
                        }))
                      }
                    >
                      <MenuItem value={5}>5</MenuItem>
                      <MenuItem value={10}>10</MenuItem>
                      <MenuItem value={20}>20</MenuItem>
                      <MenuItem value={30}>30</MenuItem>
                    </Select>
                  </FormControl>
                  <Pagination
                    color="primary"
                    page={pagination.page}
                    count={pagination.totalPages || 1}
                    onChange={(_, value) =>
                      setPagination((prev) => ({ ...prev, page: value }))
                    }
                  />
                </Stack>
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>

      <Dialog
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Student Details</DialogTitle>
        <DialogContent dividers>
          {selectedStudent ? (
            <Stack spacing={1}>
              <Typography><strong>Name:</strong> {selectedStudent.name}</Typography>
              <Typography><strong>Roll Number:</strong> {selectedStudent.roll_number || "Auto"}</Typography>
              <Typography><strong>Class:</strong> {selectedStudent.student_class?.class_text || "N/A"}</Typography>
              <Typography><strong>Guardian:</strong> {selectedStudent.guardian || "N/A"}</Typography>
              <Typography><strong>Phone:</strong> {selectedStudent.guardian_phone || "N/A"}</Typography>
              <Typography><strong>Present:</strong> {selectedStudent.attendanceSummary?.presentCount || 0}</Typography>
              <Typography><strong>Absent:</strong> {selectedStudent.attendanceSummary?.absentCount || 0}</Typography>
              <Typography>
                <strong>Attendance:</strong> {selectedStudent.attendanceSummary?.attendancePercentage || 0}%
              </Typography>
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {selectedStudent?.guardian_phone ? (
            <Button
              component="a"
              href={`tel:${selectedStudent.guardian_phone}`}
              variant="contained"
              startIcon={<PhoneIcon />}
              sx={{ textTransform: "none", borderRadius: 2, boxShadow: "none" }}
            >
              Call
            </Button>
          ) : null}
          <Button
            onClick={() => setSelectedStudent(null)}
            variant="outlined"
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default StudentAttendanceList;
