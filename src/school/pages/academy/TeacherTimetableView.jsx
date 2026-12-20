import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PrintIcon from "@mui/icons-material/Print";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { fetchTeacherTimetable } from "../../../state/timetableSlice";

const ORANGE = "#fb542d";
const DAYS_HEADER = "#299bdd";

export default function TeacherTimetableView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { teacherId } = useParams();
  const { teacherSchedule, teacherScheduleLoading, error } = useSelector((state) => state.timetable);
  const schoolData = useSelector((state) => state.school?.data || state.school?.schoolData || {});
  const schoolInfo = useSelector((state) => state.masterConfiguration?.allSettings?.schoolInfo || {});
  const sessionData = useSelector((state) => state.masterConfiguration?.allSettings?.defaultSession || {});

  useEffect(() => {
    if (teacherId) dispatch(fetchTeacherTimetable(teacherId));
  }, [dispatch, teacherId]);

  const teacherName = teacherSchedule?.teacher?.name || location.state?.teacherData?.name || "";
  const schoolName = schoolData.school_name || schoolInfo.school_name || "";
  const schoolLogo = schoolData.school_image || schoolInfo.school_image || schoolInfo.logo || "";
  const schoolAddress = schoolData.address || schoolInfo.address || "";
  const schoolPhone = schoolData.phone || schoolInfo.phone || "";
  const schoolEmail = schoolData.email || schoolInfo.email || "";
  const academicSession = sessionData.name || sessionData.data?.session || sessionData.data?.name || "";
  const periods = teacherSchedule?.periods || [];
  const days = teacherSchedule?.days || [];
  const slots = teacherSchedule?.slots || [];

  const slotsForCell = (periodId, day) => slots.filter((slot) =>
    String(slot.period?._id || slot.period) === String(periodId) &&
    String(slot.day || "").toLowerCase() === String(day || "").toLowerCase()
  );

  const classLabel = (slot) => {
    const className = slot.class?.class_text || "";
    const sectionName = slot.section?.name || "";
    return sectionName && !className.toLowerCase().endsWith(sectionName.toLowerCase())
      ? `${className} ${sectionName}`
      : className;
  };

  return (
    <Box sx={{ minHeight: "calc(100vh - 64px)", bgcolor: "#f1f3f6", p: { xs: 1.5, md: 3 } }}>
      <style>{`
        @page { size: A4 landscape; margin: 8mm; }
        @media print {
          html, body, #root { height: 100% !important; max-height: 100% !important; overflow: hidden !important; margin: 0 !important; }
          body * { visibility: hidden !important; }
          #teacher-timetable-print, #teacher-timetable-print * { visibility: visible !important; }
          #teacher-timetable-print {
            position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important;
            width: auto !important; max-width: none !important; margin: 0 !important; padding: 0 !important;
            border: 0 !important; box-shadow: none !important; background: #fff !important;
          }
          #teacher-timetable-print .teacher-timetable-toolbar { display: none !important; }
          #teacher-timetable-print .teacher-timetable-print-header { display: flex !important; }
          #teacher-timetable-print .teacher-timetable-error { display: none !important; }
          #teacher-timetable-print .MuiTableContainer-root { overflow: visible !important; max-height: none !important; }
          #teacher-timetable-print table { width: 100% !important; min-width: 0 !important; table-layout: fixed !important; }
          #teacher-timetable-print tr { break-inside: avoid !important; page-break-inside: avoid !important; }
          #teacher-timetable-print th, #teacher-timetable-print td {
            border: 1px solid #555 !important; padding: 4px !important; color: #111 !important;
            font-size: 8pt !important; background: #fff !important;
          }
          #teacher-timetable-print thead th { background: #dcecf7 !important; font-weight: 700 !important; }
          #teacher-timetable-print tbody td:first-child { background: #f2f2f2 !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <Box id="teacher-timetable-print" sx={{ maxWidth: 1320, mx: "auto", bgcolor: "#fff", borderRadius: "3px", p: { xs: 1.5, md: 2.5 } }}>
        <Stack className="teacher-timetable-print-header" direction="row" alignItems="center" justifyContent="center" spacing={1.5} sx={{ display: "none", pb: 1, mb: 1, borderBottom: "2px solid #222" }}>
          {schoolLogo && (
            <Box component="img" src={schoolLogo} alt={`${schoolName} logo`} sx={{ width: 56, height: 56, objectFit: "contain" }} />
          )}
          <Box sx={{ textAlign: "center" }}>
            {schoolName && <Typography sx={{ fontSize: 18, fontWeight: 800, textTransform: "uppercase" }}>{schoolName}</Typography>}
            {schoolAddress && <Typography sx={{ fontSize: 9, mt: 0.2 }}>{schoolAddress}</Typography>}
            {(schoolPhone || schoolEmail) && (
              <Typography sx={{ fontSize: 8, mt: 0.2 }}>
                {[schoolPhone, schoolEmail].filter(Boolean).join(" | ")}
              </Typography>
            )}
            <Typography sx={{ fontSize: 13, fontWeight: 700, mt: 0.4 }}>TEACHER TIME TABLE</Typography>
            <Typography sx={{ fontSize: 10, mt: 0.2 }}>
              {teacherName}{academicSession ? ` | ${academicSession}` : ""}
            </Typography>
          </Box>
        </Stack>
        <Stack className="teacher-timetable-toolbar" direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Box>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/school/academics/teachers-timetable")}
              sx={{ color: ORANGE, textTransform: "none", mb: 0.5, "@media print": { display: "none" } }}
            >
              Back
            </Button>
            <Typography sx={{ color: ORANGE, fontSize: 13, fontWeight: 600 }}>
              TIME TABLE ({teacherName})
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

        {error && <Alert className="teacher-timetable-error" severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {teacherScheduleLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 7 }}>
            <CircularProgress size={28} sx={{ color: ORANGE }} />
          </Box>
        ) : periods.length && days.length ? (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 900, "& td, & th": { border: "1px solid #d5d5d5" } }}>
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
                  <TableRow key={period._id} sx={{ height: 72 }}>
                    <TableCell align="center" sx={{ px: 1, py: 1 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#252525" }}>
                        {period.period}
                      </Typography>
                      <Typography sx={{ mt: 0.5, fontSize: 10, color: "#737373" }}>
                        ({period.startTime} - {period.endTime})
                      </Typography>
                    </TableCell>
                    {days.map((day) => {
                      const cellSlots = slotsForCell(period._id, day);
                      return (
                        <TableCell key={`${period._id}-${day}`} align="center" sx={{ minWidth: 140, p: 1 }}>
                          {cellSlots.length ? (
                            <Stack spacing={0.4}>
                              {cellSlots.map((slot) => (
                                <Box key={slot._id}>
                                  <Typography sx={{ fontSize: 11, fontWeight: 600 }}>
                                    {slot.subject?.subject_name || "-"}
                                  </Typography>
                                  <Typography sx={{ fontSize: 10, color: "#64748b", fontStyle: "italic" }}>
                                    {classLabel(slot)}
                                  </Typography>
                                </Box>
                              ))}
                            </Stack>
                          ) : (
                            <Typography sx={{ color: "#94a3b8", fontSize: 11 }}>-</Typography>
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
          <Typography sx={{ py: 6, color: "#64748b", textAlign: "center", fontSize: 13 }}>
            No active periods or working days are configured.
          </Typography>
        )}
      </Box>
    </Box>
  );
}
