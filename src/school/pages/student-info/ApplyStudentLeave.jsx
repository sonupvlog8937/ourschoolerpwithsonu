import React, { useEffect, useMemo, useRef, useState } from "react";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import EventNoteIcon from "@mui/icons-material/EventNote";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import FlightLandIcon from "@mui/icons-material/FlightLand";
import NotesIcon from "@mui/icons-material/Notes";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import {
  applyStudentLeave,
  clearStudentInfoNotice,
  fetchStudentDropdown,
} from "../../../state/studentInfoSlice";
import { AuthContext } from "../../../context/AuthContext";
import StudentLeaveApplicationsView from "./StudentLeaveApplicationsView";

/* ---------- design tokens ---------- */
const R = "4px"; // common (small) corner radius
const C = {
  indigo: "#4f46e5",
  orange: "#f97316",
  teal: "#0d9488",
  pink: "#db2777",
  ink: "#1e293b",
  mute: "#64748b",
  line: "#e2e8f0",
  soft: "#f8fafc",
};
const QUICK_REASONS = [
  { label: "Fever / Illness", color: "#dc2626", bg: "#fef2f2" },
  { label: "Family function", color: "#7c3aed", bg: "#f5f3ff" },
  { label: "Medical appointment", color: "#0d9488", bg: "#f0fdfa" },
  { label: "Out of station", color: "#ea580c", bg: "#fff7ed" },
  { label: "Festival", color: "#db2777", bg: "#fdf2f8" },
];

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    bgcolor: C.soft,
    fontSize: "0.82rem",
    transition: "all .2s",
    "& fieldset": { borderColor: C.line },
    "&:hover fieldset": { borderColor: color },
    "&.Mui-focused": { bgcolor: "#fff", boxShadow: `0 0 0 3px ${color}22` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
});

const Label = ({ icon, color, children }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.6 }}>
    <Box
      sx={{
        width: 20,
        height: 20,
        borderRadius: "3px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: `${color}1a`,
        color,
      }}
    >
      {React.cloneElement(icon, { sx: { fontSize: 14 } })}
    </Box>
    <Typography sx={{ fontWeight: 700, color: C.ink, fontSize: "0.78rem" }}>
      {children} <span style={{ color: "#ef4444" }}>*</span>
    </Typography>
  </Box>
);

function AdminApplyStudentLeave() {
  const dispatch = useDispatch();
  const { user } = useContext(AuthContext);
  const isStudent = user?.role === "STUDENT";
  const { saving, error, success } = useSelector((state) => state.studentInfo || {});

  const [studentId, setStudentId] = useState(isStudent ? user?.id || "" : "");
  const [studentSearch, setStudentSearch] = useState("");
  const [studentOptions, setStudentOptions] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });
  const studentSearchRequest = useRef(0);

  useEffect(() => {
    if (isStudent) return undefined;
    const requestId = studentSearchRequest.current + 1;
    studentSearchRequest.current = requestId;
    const timer = setTimeout(async () => {
      setLoadingStudents(true);
      const result = await dispatch(fetchStudentDropdown({ search: studentSearch.trim(), limit: 20 }));
      if (requestId !== studentSearchRequest.current) return;
      setLoadingStudents(false);
      if (result.meta.requestStatus === "fulfilled") {
        setStudentOptions(result.payload);
      } else {
        setToast({ open: true, severity: "error", text: result.payload || "Unable to load students" });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      if (studentSearchRequest.current === requestId) studentSearchRequest.current += 1;
    };
  }, [dispatch, isStudent, studentSearch]);

  useEffect(() => {
    if (isStudent) {
      setStudentId(user?.id || "");
      setSelectedStudent(null);
    }
  }, [isStudent, user?.id]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      resetForm();
      dispatch(clearStudentInfoNotice());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success, dispatch]);

  useEffect(() => {
    if (error) setToast({ open: true, severity: "error", text: error });
  }, [error]);

  const resetForm = () => {
    setStudentId(isStudent ? user?.id || "" : "");
    setStudentSearch("");
    setSelectedStudent(null);
    setFromDate("");
    setToDate("");
    setReason("");
  };

  const selected = selectedStudent;
  const displayedStudentOptions =
    selectedStudent && !studentOptions.some((student) => student._id === selectedStudent._id)
      ? [selectedStudent, ...studentOptions]
      : studentOptions;

  const days = useMemo(() => {
    if (!fromDate || !toDate) return 0;
    const diff = Math.round((new Date(toDate) - new Date(fromDate)) / 86400000) + 1;
    return diff > 0 ? diff : 0;
  }, [fromDate, toDate]);

  const nameOf = (s) => `${s.firstName || ""} ${s.lastName || ""}`.trim() || s.admissionNo || "Student";
  const classOf = (s) =>
    s.class?.class_text ? `${s.class.class_text}${s.section ? ` - ${s.section}` : ""}` : "";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!studentId || !fromDate || !toDate || !reason.trim()) {
      setToast({ open: true, severity: "warning", text: "Please fill Student, From Date, To Date, and Reason" });
      return;
    }
    if (new Date(toDate) < new Date(fromDate)) {
      setToast({ open: true, severity: "warning", text: "To Date must be on or after From Date" });
      return;
    }
    dispatch(
      applyStudentLeave({
        studentId,
        from_date: fromDate,
        to_date: toDate,
        reason: reason.trim(),
      })
    );
  };

  const addQuick = (text) => setReason((prev) => (prev.trim() ? prev : text));

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #fff7ed 100%)",
      }}
    >
      <Paper
        elevation={0}
        component="form"
        onSubmit={handleSubmit}
        sx={{
          width: "100%",
          maxWidth: 760,
          borderRadius: "6px",
          border: `1px solid ${C.line}`,
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.07)",
          overflow: "hidden",
          background: "#fff",
        }}
      >
        {/* multicolour top strip */}
        <Box sx={{ height: 4, background: `linear-gradient(90deg, ${C.orange}, ${C.pink}, ${C.indigo}, ${C.teal})` }} />

        <Box sx={{ p: { xs: 2, md: 3 } }}>
          {/* Header */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 2.5 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: R,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${C.orange}, ${C.pink})`,
                color: "#fff",
              }}
            >
              <EventNoteIcon sx={{ fontSize: 19 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: C.ink, lineHeight: 1.2 }}>
                Apply Student Leave
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: C.mute }}>
                Choose a student, pick the dates and add a reason.
              </Typography>
            </Box>
          </Box>

          {!isStudent && <Box sx={{ mb: 2 }}>
            <Label icon={<PersonOutlineIcon />} color={C.indigo}>Student</Label>
            <Autocomplete
              fullWidth
              size="small"
              options={displayedStudentOptions}
              value={selectedStudent}
              inputValue={studentSearch}
              loading={loadingStudents}
              filterOptions={(options) => options}
              getOptionLabel={(student) => nameOf(student)}
              isOptionEqualToValue={(option, value) => option?._id === value?._id}
              onInputChange={(_, value, reason) => {
                if (reason === "input" || reason === "clear") {
                  setStudentSearch(value);
                  setStudentId("");
                  setSelectedStudent(null);
                }
              }}
              onChange={(_, value) => {
                setSelectedStudent(value);
                setStudentId(value?._id || "");
                setStudentSearch(value ? nameOf(value) : "");
              }}
              noOptionsText={studentSearch ? "No matching students" : "No students found"}
              loadingText="Loading students..."
              renderOption={(props, student) => (
                <Box component="li" {...props} key={student._id} sx={{ gap: 1.25, minHeight: 48 }}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: "0.7rem", bgcolor: C.indigo, borderRadius: "4px" }}>
                    {nameOf(student).charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, lineHeight: 1.2 }}>{nameOf(student)}</Typography>
                    <Typography sx={{ fontSize: "0.7rem", color: C.mute }}>
                      {[classOf(student), student.admissionNo].filter(Boolean).join("  •  ")}
                    </Typography>
                  </Box>
                </Box>
              )}
              renderInput={(params) => <TextField {...params} placeholder="Select or search student" sx={fieldSx(C.indigo)} />}
              slotProps={{ paper: { sx: { maxHeight: 320, borderRadius: R } } }}
            />

            {selected && (
              <Box
                sx={{
                  mt: 1,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 0.75,
                  p: 1,
                  borderRadius: R,
                  bgcolor: "#eef2ff",
                  border: "1px solid #c7d2fe",
                }}
              >
                <Chip size="small" label={nameOf(selected)} sx={{ borderRadius: "3px", bgcolor: C.indigo, color: "#fff", fontWeight: 700, fontSize: "0.7rem" }} />
                {classOf(selected) && (
                  <Chip size="small" label={`Class ${classOf(selected)}`} sx={{ borderRadius: "3px", bgcolor: "#fef3c7", color: "#b45309", fontWeight: 600, fontSize: "0.7rem" }} />
                )}
                {selected.admissionNo && (
                  <Chip size="small" label={`Adm. ${selected.admissionNo}`} sx={{ borderRadius: "3px", bgcolor: "#ccfbf1", color: "#0f766e", fontWeight: 600, fontSize: "0.7rem" }} />
                )}
              </Box>
            )}
          </Box>}

          {/* Dates */}
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2, mb: 1 }}>
            <Box>
              <Label icon={<FlightTakeoffIcon />} color={C.orange}>From Date</Label>
              <TextField
                type="date"
                size="small"
                fullWidth
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  if (toDate && e.target.value && new Date(toDate) < new Date(e.target.value)) setToDate(e.target.value);
                }}
                sx={fieldSx(C.orange)}
              />
            </Box>
            <Box>
              <Label icon={<FlightLandIcon />} color={C.teal}>To Date</Label>
              <TextField
                type="date"
                size="small"
                fullWidth
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                inputProps={{ min: fromDate || undefined }}
                sx={fieldSx(C.teal)}
              />
            </Box>
          </Box>

          <Box sx={{ minHeight: 26, mb: 1.5 }}>
            {days > 0 && (
              <Chip
                size="small"
                label={`Total: ${days} ${days === 1 ? "day" : "days"}`}
                sx={{ borderRadius: "3px", bgcolor: "#fff7ed", color: "#c2410c", border: "1px solid #fdba74", fontWeight: 700, fontSize: "0.72rem" }}
              />
            )}
          </Box>

          {/* Reason */}
          <Box sx={{ mb: 2.5 }}>
            <Label icon={<NotesIcon />} color={C.pink}>Reason</Label>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6, mb: 1 }}>
              {QUICK_REASONS.map((q) => (
                <Chip
                  key={q.label}
                  size="small"
                  label={q.label}
                  onClick={() => addQuick(q.label)}
                  sx={{
                    borderRadius: "3px",
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    bgcolor: q.bg,
                    color: q.color,
                    border: `1px solid ${q.color}44`,
                    "&:hover": { bgcolor: q.color, color: "#fff" },
                  }}
                />
              ))}
            </Box>
            <TextField
              multiline
              rows={3}
              fullWidth
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Write the reason for leave"
              inputProps={{ maxLength: 500 }}
              sx={fieldSx(C.pink)}
            />
            <Typography sx={{ textAlign: "right", fontSize: "0.68rem", color: C.mute, mt: 0.4 }}>
              {reason.length}/500
            </Typography>
          </Box>

          {/* Actions */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, pt: 1.5, borderTop: `1px dashed ${C.line}` }}>
            <Button
              type="button"
              variant="outlined"
              color="inherit"
              startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
              onClick={resetForm}
              disabled={saving}
              sx={{ borderRadius: R, textTransform: "none", fontSize: "0.8rem", fontWeight: 600, borderColor: C.line, color: C.mute }}
            >
              Clear
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SendIcon sx={{ fontSize: 16 }} />}
              disabled={saving}
              sx={{
                px: 3,
                borderRadius: R,
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
                boxShadow: "none",
                background: `linear-gradient(135deg, ${C.orange}, ${C.pink})`,
                "&:hover": { boxShadow: "0 4px 12px rgba(219,39,119,.3)", filter: "brightness(.95)" },
              }}
            >
              {saving ? "Submitting..." : "Submit Leave"}
            </Button>
          </Box>
        </Box>
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((p) => ({ ...p, open: false }))}
          sx={{ borderRadius: R, fontSize: "0.8rem" }}
        >
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function ApplyStudentLeave() {
  const { user } = useContext(AuthContext);
  const roleUpper = String(user?.portalRole || user?.role || "").toUpperCase();
  if (roleUpper === "STUDENT" || roleUpper === "PARENT") {
    return <StudentLeaveApplicationsView />;
  }
  return <AdminApplyStudentLeave />;
}