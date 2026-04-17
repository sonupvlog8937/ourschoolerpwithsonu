import React, { useState, useEffect, useMemo, useContext } from 'react';
import {
  Container,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Select,
  MenuItem,
  Alert,
  FormControl,
  InputLabel,
  Box,
  Paper,
  Link,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TableContainer,
  Stack,
  Divider,
} from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import { baseUrl } from '../../../environment';
import { AuthContext } from '../../../context/AuthContext';

const AttendanceTeacher = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [attendanceStatus, setAttendanceStatus] = useState({});
  const [attendanceTaken, setAttendanceTaken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attendeeClass, setAttendeeClass] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [overview, setOverview] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const todayDate = moment().format('YYYY-MM-DD');

  useEffect(() => {
    const fetchAttendeeClasses = async () => {
      try {
        const attendee = await axios.get(`${baseUrl}/class/attendee`);
         setAttendeeClass(attendee.data);
      } catch (error) {
        console.error('Error fetching attendee classes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendeeClasses();
  }, []);

  useEffect(() => {
    const fetchClassData = async () => {
      if (!selectedClass?.id) {
        setStudents([]);
        setAttendanceStatus({});
        setAttendanceTaken(false);
        setOverview(null);
        setPeriods([]);
        return;
      }

      setLoading(true);
      try {
        const [attendanceResponse, overviewResponse] = await Promise.all([
          axios.get(`${baseUrl}/attendance/check/${selectedClass.id}`),
          axios.get(`${baseUrl}/attendance/class/${selectedClass.id}/overview`, {
            params: { date: todayDate },
          }),
        ]);

        const isTaken = Boolean(attendanceResponse.data?.attendanceTaken);
        const studentsData = overviewResponse.data?.data || [];
        setAttendanceTaken(isTaken);
        setStudents(studentsData);
        setOverview(overviewResponse.data?.summary || null);

        if (user?._id) {
          try {
            const teacherPeriodsResponse = await axios.get(`${baseUrl}/period/teacher/${user._id}`);
            const teacherPeriods = teacherPeriodsResponse.data?.periods || [];
            const classWiseTeacherPeriods = teacherPeriods.filter((period) => {
              const periodClassId = period.class?._id || period.class;
              return String(periodClassId) === String(selectedClass.id);
            });
            setPeriods(classWiseTeacherPeriods);
          } catch (periodError) {
            console.error('Error fetching teacher periods:', periodError);
            setPeriods([]);
          }
        } else {
          setPeriods([]);
        }

        const initialStatus = {};
        studentsData.forEach((student) => {
          if (student.todayStatus === 'Present' || student.todayStatus === 'Absent') {
            initialStatus[student._id] = student.todayStatus;
          } else {
            initialStatus[student._id] = 'Present';
          }
        });
        setAttendanceStatus(initialStatus);
      } catch (error) {
        console.error('Error fetching class attendance data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchClassData();
  }, [todayDate, selectedClass, user?._id]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceStatus((prevState) => ({
      ...prevState,
      [studentId]: status,
    }));
  };

  const handleClassChange = (event) => {
    const input = event.target.value;
    if (!input) {
      setSelectedClass(null);
      return;
    }
    setSelectedClass({ id: input.split(',')[0], class_text: input.split(',')[1] });
  };

  const submitAttendance = async () => {
    try {
      const attendanceRecords = students.map((student) => ({
        studentId: student._id,
        date: todayDate,
        status: attendanceStatus[student._id],
        classId: selectedClass.id,
      }));

      await Promise.all(
        attendanceRecords.map((record) => axios.post(`${baseUrl}/attendance/mark`, record))
      );

      alert('Attendance submitted successfully');
      setAttendanceTaken(true);
      const overviewResponse = await axios.get(`${baseUrl}/attendance/class/${selectedClass.id}/overview`, {
        params: { date: todayDate },
      });
      setOverview(overviewResponse.data?.summary || null);
      setStudents(overviewResponse.data?.data || []);
    } catch (error) {
      console.error('Error submitting attendance:', error);
    }
  };

  const scheduleRows = useMemo(
    () =>
      [...periods].sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      ),
    [periods]
  );

  const closeStudentDialog = () => {
    setSelectedStudent(null);
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>Mark Attendance</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        Select class and manage attendance with complete student details.
      </Typography>
      {attendeeClass.length > 0 ? <Alert severity="info" sx={{ mb: 2.5 }}>
          You are attendee of {attendeeClass.length} class{attendeeClass.length > 1 && 'es'}. Select the class and take attendance.
        </Alert>:
        <Alert severity='info'>You are not attendee of any Class.</Alert>}
     {attendeeClass.length > 0 && <FormControl fullWidth sx={{ mb: 2.5 }}>
        <InputLabel>Select Class</InputLabel>
        <Select value={selectedClass ? `${selectedClass.id},${selectedClass.class_text}` : ''} onChange={handleClassChange}>
          <MenuItem value={''}>Select Class</MenuItem>
          {attendeeClass && attendeeClass.map((student_class, i) => (
             <MenuItem key={i} value={`${student_class.classId},${student_class.class_text}`}>{student_class.class_text}</MenuItem>
          ))}
        </Select>
      </FormControl>} 

      {selectedClass && overview && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
            gap: 2,
            mb: 2.5,
          }}
        >
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">Total Students</Typography>
            <Typography variant="h6">{overview.totalStudents || 0}</Typography>
          </Paper>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">Present</Typography>
            <Typography variant="h6" color="success.main">{overview.presentCount || 0}</Typography>
          </Paper>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">Absent</Typography>
            <Typography variant="h6" color="error.main">{overview.absentCount || 0}</Typography>
          </Paper>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">Overall Attendance</Typography>
            <Typography variant="h6">{overview.attendancePercentage || 0}%</Typography>
          </Paper>
        </Box>
      )}
 
      {attendeeClass.length > 0 && selectedClass && attendanceTaken && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Attendance has already been taken for today for Class {selectedClass.class_text}
        </Alert>
      ) }
        {attendeeClass.length > 0 && selectedClass && !attendanceTaken && students.length < 1 && (
            <Alert severity="info" sx={{ mb: 3 }}>
            There are no students in {selectedClass.class_text} class right now.
          </Alert>
        )}
      {attendeeClass.length > 0 && selectedClass && students.length > 0 && (
        <>
          <Paper sx={{ borderRadius: 2, overflow: 'hidden', display: { xs: 'none', md: 'block' } }}>
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table sx={{ minWidth: 1300 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Student Name</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Roll Number</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Gender</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Age</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Guardian</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Phone</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Overall %</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Today</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Attendance Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student._id} hover>
                      <TableCell>{student.name}</TableCell>
                      <TableCell>{student.roll_number || '-'}</TableCell>
                      <TableCell>{student.gender || '-'}</TableCell>
                      <TableCell>{student.age || '-'}</TableCell>
                      <TableCell>{student.guardian || '-'}</TableCell>
                      <TableCell>
                        {student.guardian_phone ? (
                          <Link href={`tel:${student.guardian_phone}`} underline="hover">
                            {student.guardian_phone}
                          </Link>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>{student.email || '-'}</TableCell>
                      <TableCell>{student.attendanceSummary?.attendancePercentage || 0}%</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={student.todayStatus || 'Not Marked'}
                          color={
                            student.todayStatus === 'Present'
                              ? 'success'
                              : student.todayStatus === 'Absent'
                              ? 'error'
                              : 'default'
                          }
                          variant={
                            student.todayStatus === 'Present' || student.todayStatus === 'Absent'
                              ? 'filled'
                              : 'outlined'
                          }
                        />
                      </TableCell>
                      <TableCell>
                        {attendanceTaken ? (
                          <Chip
                            size="small"
                            label={student.todayStatus || attendanceStatus[student._id] || 'Not Marked'}
                            color={
                              (student.todayStatus || attendanceStatus[student._id]) === 'Present'
                                ? 'success'
                                : (student.todayStatus || attendanceStatus[student._id]) === 'Absent'
                                ? 'error'
                                : 'default'
                            }
                            variant={
                              (student.todayStatus || attendanceStatus[student._id]) === 'Present' ||
                              (student.todayStatus || attendanceStatus[student._id]) === 'Absent'
                                ? 'filled'
                                : 'outlined'
                            }
                          />
                        ) : (
                          <Select
                            size="small"
                            value={attendanceStatus[student._id]}
                            onChange={(e) => handleStatusChange(student._id, e.target.value)}
                            sx={{ minWidth: 120 }}
                          >
                            <MenuItem value="Present">Present</MenuItem>
                            <MenuItem value="Absent">Absent</MenuItem>
                          </Select>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setSelectedStudent(student)}
                          sx={{ borderRadius: 2, textTransform: 'none' }}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          <Stack spacing={1.2} sx={{ display: { xs: 'flex', md: 'none' } }}>
            {students.map((student) => (
              <Paper key={student._id} sx={{ p: 1.5, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'flex-start' }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>{student.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Roll No: {student.roll_number || '-'}
                    </Typography>
                    
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => setSelectedStudent(student)}
                    sx={{ borderRadius: 2, textTransform: 'none', flexShrink: 0 }}
                  >
                    Details
                  </Button>
                </Box>
                <Box sx={{ mt: 1 }}>
                  {attendanceTaken ? (
                    <Chip
                      size="small"
                      label={student.todayStatus || attendanceStatus[student._id] || 'Not Marked'}
                      color={
                        (student.todayStatus || attendanceStatus[student._id]) === 'Present'
                          ? 'success'
                          : (student.todayStatus || attendanceStatus[student._id]) === 'Absent'
                          ? 'error'
                          : 'default'
                      }
                      variant={
                        (student.todayStatus || attendanceStatus[student._id]) === 'Present' ||
                        (student.todayStatus || attendanceStatus[student._id]) === 'Absent'
                          ? 'filled'
                          : 'outlined'
                      }
                    />
                  ) : (
                    <FormControl size="small" fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        label="Status"
                        value={attendanceStatus[student._id]}
                        onChange={(e) => handleStatusChange(student._id, e.target.value)}
                      >
                        <MenuItem value="Present">Present</MenuItem>
                        <MenuItem value="Absent">Absent</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                </Box>
              </Paper>
            ))}
          </Stack>

          {!attendanceTaken && (
            <Button variant="contained" color="primary" onClick={submitAttendance} sx={{ mt: 2.5, borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
              Submit Attendance
            </Button>
          )}
        </>
      )}

      {selectedClass && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>Class Schedule</Typography>
          <Paper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Subject</TableCell>
                  <TableCell>Teacher</TableCell>
                  <TableCell>Start Time</TableCell>
                  <TableCell>End Time</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {scheduleRows.length > 0 ? (
                  scheduleRows.map((period) => (
                    <TableRow key={period._id}>
                      <TableCell>{period.subject?.subject_name || '-'}</TableCell>
                      <TableCell>{period.teacher?.name || '-'}</TableCell>
                      <TableCell>{moment(period.startTime).format('ddd, hh:mm A')}</TableCell>
                      <TableCell>{moment(period.endTime).format('ddd, hh:mm A')}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center">No schedule found for this class.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </Box>
      )}

      <Dialog open={Boolean(selectedStudent)} onClose={closeStudentDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Student Details</DialogTitle>
        <DialogContent dividers>
          {selectedStudent && (
            <Stack spacing={1.2}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.2 }}>
                <Typography><strong>Name:</strong> {selectedStudent.name || '-'}</Typography>
                <Typography><strong>Roll Number:</strong> {selectedStudent.roll_number || '-'}</Typography>
                <Typography><strong>Gender:</strong> {selectedStudent.gender || '-'}</Typography>
                <Typography><strong>Age:</strong> {selectedStudent.age || '-'}</Typography>
                <Typography><strong>Guardian:</strong> {selectedStudent.guardian || '-'}</Typography>
                <Typography><strong>Email:</strong> {selectedStudent.email || '-'}</Typography>
              </Box>
              <Divider />
              <Typography>
                <strong>Guardian Phone:</strong>{' '}
                {selectedStudent.guardian_phone ? (
                  <Link href={`tel:${selectedStudent.guardian_phone}`} underline="hover">
                    {selectedStudent.guardian_phone}
                  </Link>
                ) : (
                  '-'
                )}
              </Typography>
              <Typography>
                <strong>Overall Attendance:</strong>{' '}
                {selectedStudent.attendanceSummary?.attendancePercentage || 0}%
              </Typography>
              <Typography>
                <strong>Today Status:</strong>{' '}
                <Chip
                  size="small"
                  label={selectedStudent.todayStatus || 'Not Marked'}
                  color={
                    selectedStudent.todayStatus === 'Present'
                      ? 'success'
                      : selectedStudent.todayStatus === 'Absent'
                      ? 'error'
                      : 'default'
                  }
                  variant={selectedStudent.todayStatus === 'Not Marked' ? 'outlined' : 'filled'}
                  sx={{ ml: 1 }}
                />
              </Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeStudentDialog}>Close</Button>
        </DialogActions>
      </Dialog>
 
      
    </Container>
  );
};

export default AttendanceTeacher;
