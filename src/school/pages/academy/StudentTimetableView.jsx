import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import PrintIcon from "@mui/icons-material/Print";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  clearTimetableNotice,
  deleteStudentTimetableSlot,
  fetchStudentTimetable,
  fetchStudentTimetableOptions,
  saveStudentTimetableSlot,
} from "../../../state/timetableSlice";

const ORANGE = "#fb542d";
const DAYS_HEADER = "#299bdd";

export default function StudentTimetableView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { classId } = useParams();
  const [searchParams] = useSearchParams();
  const sectionId = searchParams.get("sectionId");
  const {
    studentTimetableOptions,
    studentSchedule,
    studentScheduleLoading,
    studentTimetableSaving,
    error,
    success,
  } = useSelector((state) => state.timetable);
  const schoolData = useSelector((state) => state.school?.data || state.school?.schoolData || {});
  const schoolInfo = useSelector((state) => state.masterConfiguration?.allSettings?.schoolInfo || {});
  const sessionData = useSelector((state) => state.masterConfiguration?.allSettings?.defaultSession || {});

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);
  const [formData, setFormData] = useState({ subjectId: "", teacherId: "" });

  useEffect(() => {
    dispatch(fetchStudentTimetableOptions());
  }, [dispatch]);

  useEffect(() => {
    if (classId) dispatch(fetchStudentTimetable({ classId, sectionId }));
  }, [dispatch, classId, sectionId]);

  const className = studentSchedule?.class?.label || location.state?.classData?.label || "";
  const schoolName = schoolData.school_name || schoolInfo.school_name || "";
  const schoolLogo = schoolData.school_image || schoolInfo.school_image || schoolInfo.logo || "";
  const schoolAddress = schoolData.address || schoolData.school_address || schoolInfo.address || "";
  const academicSession = sessionData.name || sessionData.data?.session || sessionData.data?.name || "";
  const periods = studentSchedule?.periods || [];
  const days = studentSchedule?.days || [];
  const slots = studentSchedule?.slots || [];
  const options = studentTimetableOptions || {};
  const printRowHeight = `${Math.max(8, Math.min(15, 150 / Math.max(periods.length, 1)))}mm`;

  const getSlot = (periodId, day) => slots.find((slot) =>
    String(slot.period?._id || slot.period) === String(periodId) &&
    String(slot.day || "").toLowerCase() === String(day || "").toLowerCase()
  );

  const openCell = (period, day, slot) => {
    setSelectedCell({ period, day, slot });
    setFormData({
      subjectId: slot?.subject?._id || slot?.subject || "",
      teacherId: slot?.teacher?._id || slot?.teacher || "",
    });
    setDialogOpen(true);
    if (error || success) dispatch(clearTimetableNotice());
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setSelectedCell(null);
  };

  const handleSave = async () => {
    if (!selectedCell || !studentSchedule?.class?._id || !formData.subjectId || !formData.teacherId) return;
    try {
      await dispatch(saveStudentTimetableSlot({
        id: selectedCell.slot?._id,
        data: {
          classId,
          sectionId: studentSchedule.section?._id || null,
          periodId: selectedCell.period._id,
          day: selectedCell.day,
          subjectId: formData.subjectId,
          teacherId: formData.teacherId,
        },
      })).unwrap();
      closeDialog();
    } catch {
      // The rejected thunk message is shown by the page snackbar.
    }
  };

  const handleDelete = async () => {
    if (!selectedCell?.slot?._id) return;
    try {
      await dispatch(deleteStudentTimetableSlot(selectedCell.slot._id)).unwrap();
      closeDialog();
    } catch {
      // The rejected thunk message is shown by the page snackbar.
    }
  };

  const noticeOpen = Boolean(error || success);
  const closeNotice = () => dispatch(clearTimetableNotice());

  return (
    <Box sx={{ minHeight: "calc(100vh - 64px)", bgcolor: "#f1f3f6", p: { xs: 1.5, md: 3 } }}>
      <style>{`
        @page { size: A4 landscape; margin: 6mm; }
        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          html, body, #root {
            width: 100% !important; height: 100% !important; max-height: 100% !important; margin: 0 !important;
            background: #fff !important; overflow: hidden !important;
          }
          body * { visibility: hidden !important; }
          #student-timetable-print, #student-timetable-print * { visibility: visible !important; }
          #student-timetable-print {
            position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important;
            width: auto !important; max-width: none !important;
            min-height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: visible !important;
            border: 0 !important; border-radius: 0 !important; box-shadow: none !important; background: #fff !important;
          }
          #student-timetable-print .student-timetable-toolbar,
          #student-timetable-print .student-timetable-actions { display: none !important; }
          #student-timetable-print .student-timetable-print-header { display: flex !important; }
          #student-timetable-print .MuiTableContainer-root { max-height: none !important; overflow: visible !important; }
          #student-timetable-print table { width: 100% !important; min-width: 0 !important; table-layout: fixed !important; border-collapse: collapse !important; }
          #student-timetable-print thead { display: table-header-group; }
          #student-timetable-print tr { break-inside: avoid !important; page-break-inside: avoid !important; }
          #student-timetable-print th, #student-timetable-print td {
            border: 1px solid #555 !important; padding: 3px 4px !important; color: #111 !important;
            font-size: 8pt !important; background: #fff !important; vertical-align: middle !important;
          }
          #student-timetable-print thead th { background: #dcecf7 !important; font-weight: 700 !important; }
          #student-timetable-print thead th:first-child,
          #student-timetable-print tbody td:first-child { width: 18% !important; }
          #student-timetable-print tbody tr { height: var(--student-timetable-print-row-height) !important; }
          #student-timetable-print tbody td:first-child { background: #f2f2f2 !important; }
          #student-timetable-print .MuiTypography-root { color: #111 !important; }
        }
      `}</style>
      <Box id="student-timetable-print" style={{ "--student-timetable-print-row-height": printRowHeight }} sx={{ maxWidth: 1320, mx: "auto", bgcolor: "#fff", borderRadius: "3px", p: { xs: 1.5, md: 2.5 } }}>
        <Stack className="student-timetable-print-header" direction="row" alignItems="center" justifyContent="center" spacing={1.5} sx={{ display: "none", pb: 1, mb: 1, borderBottom: "2px solid #222" }}>
          {schoolLogo && (
            <Box component="img" src={schoolLogo} alt={`${schoolName} logo`} sx={{ width: 56, height: 56, objectFit: "contain" }} />
          )}
          <Box sx={{ textAlign: "center" }}>
            {schoolName && <Typography sx={{ fontSize: 20, fontWeight: 800, textTransform: "uppercase" }}>{schoolName}</Typography>}
            {schoolAddress && <Typography sx={{ fontSize: 9, mt: 0.3 }}>{schoolAddress}</Typography>}
            <Typography sx={{ fontSize: 14, fontWeight: 700, mt: 0.5 }}>STUDENT TIME TABLE</Typography>
            <Typography sx={{ fontSize: 10, mt: 0.3 }}>
              {className}{academicSession ? ` | ${academicSession}` : ""}
            </Typography>
          </Box>
        </Stack>
        <Stack className="student-timetable-toolbar" direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <Box>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/school/academics/student-timetable")}
              sx={{ color: ORANGE, textTransform: "none", mb: 0.5, "@media print": { display: "none" } }}
            >
              Back
            </Button>
            <Typography sx={{ color: ORANGE, fontSize: 13, fontWeight: 600 }}>
              Time Table ({className})
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<PrintIcon />}
            onClick={() => window.print()}
            sx={{ bgcolor: ORANGE, textTransform: "none", "&:hover": { bgcolor: "#e94724" }, "@media print": { display: "none" } }}
          >
            Print
          </Button>
        </Stack>

        {studentScheduleLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress size={30} sx={{ color: ORANGE }} />
          </Box>
        ) : periods.length && days.length ? (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 900, "& td, & th": { border: "1px solid #e1e1e1" } }}>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 170, bgcolor: DAYS_HEADER, color: "#fff", fontWeight: 700, fontSize: 12 }}>
                    PERIOD
                  </TableCell>
                  {days.map((day) => (
                    <TableCell key={day} align="center" sx={{ bgcolor: DAYS_HEADER, color: "#fff", fontWeight: 700, fontSize: 12 }}>
                      {String(day).toUpperCase()}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {periods.map((period) => (
                  <TableRow key={period._id} sx={{ height: 150 }}>
                    <TableCell align="center" sx={{ px: 1, py: 2 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#252525" }}>
                        {period.period}
                      </Typography>
                      <Typography sx={{ mt: 0.6, fontSize: 10, color: "#737373" }}>
                        ({period.startTime} - {period.endTime})
                      </Typography>
                    </TableCell>
                    {days.map((day) => {
                      const slot = getSlot(period._id, day);
                      return (
                        <TableCell key={`${period._id}-${day}`} align="center" sx={{ minWidth: 140, p: 1 }}>
                          {slot ? (
                            <Stack alignItems="center" spacing={0.3}>
                              <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                                {slot.subject?.subject_name || "-"}
                              </Typography>
                              <Typography sx={{ fontSize: 10, color: "#6b7280", fontStyle: "italic" }}>
                                -{slot.teacher?.name || ""}
                              </Typography>
                              <IconButton
                                className="student-timetable-actions"
                                aria-label="Edit timetable entry"
                                onClick={() => openCell(period, day, slot)}
                                sx={{ width: 34, height: 34, bgcolor: ORANGE, color: "#fff", "&:hover": { bgcolor: "#e94724" }, "@media print": { display: "none" } }}
                              >
                                <EditIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton
                              className="student-timetable-actions"
                              aria-label={`Add ${day} ${period.period}`}
                              onClick={() => openCell(period, day, null)}
                              sx={{ width: 34, height: 34, bgcolor: ORANGE, color: "#fff", "&:hover": { bgcolor: "#e94724" }, "@media print": { display: "none" } }}
                            >
                              <AddIcon sx={{ fontSize: 19 }} />
                            </IconButton>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Stack alignItems="center" spacing={1.5} sx={{ py: 7 }}>
            <Typography sx={{ color: "#64748b", textAlign: "center", fontSize: 13 }}>
              No active periods or working days are configured for this timetable.
            </Typography>
            <Button
              size="small"
              variant="contained"
              onClick={() => navigate("/school/academics/timing-configuration")}
              sx={{ bgcolor: ORANGE, textTransform: "none", "&:hover": { bgcolor: "#e94724" } }}
            >
              Configure Timings
            </Button>
          </Stack>
        )}
      </Box>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm" sx={{ "@media print": { display: "none" } }}>
        <DialogTitle sx={{ color: ORANGE, fontSize: 15, fontWeight: 700 }}>
          {selectedCell?.slot ? "Edit Timetable Entry" : "Add Timetable Entry"}
          <IconButton onClick={closeDialog} sx={{ position: "absolute", right: 8, top: 8 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {selectedCell && (
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="Period"
                value={`${selectedCell.period.period} (${selectedCell.period.startTime} - ${selectedCell.period.endTime})`}
                size="small"
                fullWidth
                InputProps={{ readOnly: true }}
              />
              <TextField label="Day" value={selectedCell.day} size="small" fullWidth InputProps={{ readOnly: true }} />
              <TextField
                select
                label="Subject"
                value={formData.subjectId}
                onChange={(event) => setFormData((current) => ({ ...current, subjectId: event.target.value }))}
                size="small"
                fullWidth
                required
              >
                {options.subjects.map((subject) => (
                  <MenuItem key={subject._id} value={subject._id}>{subject.subject_name}</MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Teacher"
                value={formData.teacherId}
                onChange={(event) => setFormData((current) => ({ ...current, teacherId: event.target.value }))}
                size="small"
                fullWidth
                required
              >
                {options.teachers.map((teacher) => (
                  <MenuItem key={teacher._id} value={teacher._id}>{teacher.name}</MenuItem>
                ))}
              </TextField>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {selectedCell?.slot && (
            <Button
              startIcon={<DeleteOutlineIcon />}
              onClick={handleDelete}
              disabled={studentTimetableSaving}
              sx={{ mr: "auto", color: "#dc2626", textTransform: "none" }}
            >
              Remove
            </Button>
          )}
          <Button onClick={closeDialog} sx={{ color: "#64748b", textTransform: "none" }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={studentTimetableSaving || !formData.subjectId || !formData.teacherId}
            sx={{ bgcolor: ORANGE, textTransform: "none", "&:hover": { bgcolor: "#e94724" } }}
          >
            {studentTimetableSaving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={noticeOpen} autoHideDuration={4500} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={error ? "error" : "success"} variant="filled" onClose={closeNotice}>
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
