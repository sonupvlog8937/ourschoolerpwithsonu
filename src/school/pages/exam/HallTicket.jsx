import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, Collapse, Dialog, DialogActions, DialogContent, DialogTitle,
  Fade, FormControlLabel, GlobalStyles, Grid, IconButton, LinearProgress, MenuItem, Paper, Skeleton, Slide, Stack, Table, TableBody, TableCell,
  TableHead, TablePagination, TableRow, TextField, Tooltip, Typography, useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Print, Close, FilterAltOutlined, EventSeat, Phone, SearchOff, ClearAll, Settings,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  ExamNotices, ExamPageShell, ExamStatCards, ExamToolbar, useExamResource, fmtDate,
} from "./examShared";
import { fetchHallTicketStudents, generateHallTickets, fetchExam } from "../../../state/examSlice";
import { fetchSchoolData } from "../../../state/schoolSlice";

const RESOURCE = "hall-ticket";
const STATUSES = ["Issued", "Active", "Inactive", "Not Generated"];

/* ---------- design tokens ---------- */
const C = {
  primary: "#0f766e", primaryDark: "#115e59", ink: "#0f172a", muted: "#64748b", faint: "#94a3b8",
  line: "#e2e8f0", lineStrong: "#cbd5e1", surface: "#f8fafc",
};
// multiple accent colours used across filters, buttons, chips and cards
const ACC = {
  teal: { main: "#0d9488", dark: "#0f766e", soft: "#f0fdfa", border: "#99f6e4" },
  indigo: { main: "#4f46e5", dark: "#4338ca", soft: "#eef2ff", border: "#c7d2fe" },
  amber: { main: "#d97706", dark: "#b45309", soft: "#fffbeb", border: "#fde68a" },
  rose: { main: "#e11d48", dark: "#be123c", soft: "#fff1f2", border: "#fecdd3" },
  violet: { main: "#7c3aed", dark: "#6d28d9", soft: "#f5f3ff", border: "#ddd6fe" },
  sky: { main: "#0284c7", dark: "#0369a1", soft: "#f0f9ff", border: "#bae6fd" },
  emerald: { main: "#059669", dark: "#047857", soft: "#ecfdf5", border: "#a7f3d0" },
};
const ACC_LIST = [ACC.teal, ACC.indigo, ACC.amber, ACC.rose, ACC.violet, ACC.sky, ACC.emerald];
// kept small on purpose – minimal rounding
const R = { sm: "2px", md: "3px", lg: "4px" };
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const btnBase = {
  textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: R.md, px: 1.75, py: 0.55,
  transition: `all .25s ${EASE}`,
  "&:hover": { transform: "translateY(-1px)" },
  "&:active": { transform: "translateY(0)" },
};
const solidBtn = (a) => ({
  ...btnBase, color: "#fff", background: `linear-gradient(135deg, ${a.main}, ${a.dark})`,
  boxShadow: `0 2px 6px ${a.main}40`,
  "&:hover": { transform: "translateY(-1px)", boxShadow: `0 5px 12px ${a.main}55`, background: `linear-gradient(135deg, ${a.dark}, ${a.main})` },
  "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8", boxShadow: "none" },
});
const outlineBtnOf = (a) => ({
  ...btnBase, color: a.dark, borderColor: a.border, bgcolor: a.soft,
  "&:hover": { transform: "translateY(-1px)", borderColor: a.main, bgcolor: a.soft, boxShadow: `0 3px 8px ${a.main}30` },
  "&.Mui-disabled": { color: "#94a3b8", borderColor: C.line, bgcolor: "#f8fafc" },
});
const primaryBtn = solidBtn(ACC.teal);
const outlineBtn = outlineBtnOf(ACC.teal); // eslint-disable-line no-unused-vars

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    fontSize: 11.5, bgcolor: "#fff", borderRadius: R.md, transition: `all .2s ${EASE}`,
    "& fieldset": { borderColor: C.lineStrong, transition: "border-color .2s" },
    "&:hover fieldset": { borderColor: C.faint },
    "&.Mui-focused fieldset": { borderColor: ACC.indigo.main, borderWidth: 1.5 },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${ACC.indigo.main}1a` },
  },
  "& .MuiInputLabel-root": { fontSize: 11.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: ACC.indigo.main },
};
const filterSx = (a, minWidth) => ({
  minWidth,
  "& .MuiInputBase-root": {
    fontSize: 11.5, height: 32, borderRadius: R.md, bgcolor: a.soft, borderLeft: `3px solid ${a.main}`,
    transition: `all .2s ${EASE}`,
    "&:hover": { boxShadow: `0 2px 8px ${a.main}30` },
  },
  "& .MuiSelect-icon": { color: a.main, transition: `transform .25s ${EASE}` },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: a.border },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: a.main },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: a.main, borderWidth: 1.5 },
});
const thSx = { fontSize: 10.5, fontWeight: 800, color: "#fff", background: "linear-gradient(135deg,#0f766e,#4f46e5)", border: "1px solid rgba(255,255,255,.25)", py: 0.7, px: 1, whiteSpace: "nowrap" };
const tdSx = { fontSize: 11, color: C.ink, border: `1px solid ${C.lineStrong}`, py: 0.6, px: 1 };
const dialogTitleSx = (a) => ({
  fontSize: 12.5, fontWeight: 700, color: a.dark, bgcolor: a.soft, borderLeft: `4px solid ${a.main}`, py: 1.25,
});

/* ---------- student list styles ---------- */
const pill = (a) => ({
  display: "inline-block", px: 0.8, py: 0.1, borderRadius: R.sm, fontSize: 10.5, fontWeight: 700, lineHeight: 1.6,
  color: a.dark, bgcolor: a.soft, border: `1px solid ${a.border}`, whiteSpace: "nowrap",
});
const headCellSx = (a) => ({
  position: "sticky", top: 0, zIndex: 2, bgcolor: "#1e293b", color: "#fff", fontSize: 10.5, fontWeight: 700,
  whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: 0.3, py: 0.8, borderBottom: `2px solid ${a.main}`,
});
const initialsOf = (name) => {
  const text = String(name || "").trim();
  if (!text) return "?";
  return text.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
};
const colorIndexOf = (text, fallback = 0) => {
  const s = String(text || "");
  if (!s) return fallback % ACC_LIST.length;
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 997;
  return h % ACC_LIST.length;
};

const SlideUp = React.forwardRef(function SlideUp(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const fmtTime = (t) => {
  if (!t) return "-";
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return t;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
};

const STATUS_STYLE = {
  Issued: ACC.emerald,
  Active: ACC.sky,
  Inactive: { main: "#64748b", dark: "#475569", soft: "#f1f5f9", border: "#cbd5e1" },
  "Not Generated": ACC.amber,
};

const printStyles = {
  "@keyframes htFadeUp": { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "translateY(0)" } },
  "@keyframes htRowIn": { from: { opacity: 0, transform: "translateX(-8px)" }, to: { opacity: 1, transform: "translateX(0)" } },
  "@keyframes htPop": { from: { opacity: 0, transform: "scale(.96)" }, to: { opacity: 1, transform: "scale(1)" } },
  "@keyframes htShine": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
  "@keyframes htPulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
  "@media (prefers-reduced-motion: reduce)": {
    "*": { animation: "none !important", transition: "none !important" },
  },
};

const PRINT_FIELD_OPTIONS = [
  ["showHallTicketNoValue", "Hall ticket number"],
  ["showStudentImage", "Student photo"],
  ["showUsername", "Username"],
  ["showFatherName", "Father's name"],
  ["showMotherName", "Mother's name"],
  ["showAdmissionNo", "Admission number"],
  ["showClass", "Class"],
  ["showSection", "Section"],
  ["showRollNumber", "Roll number"],
  ["showSeating", "Seating"],
  ["showContactNo", "Contact number"],
  ["showStartTime", "Start / end time"],
  ["showDuration", "Duration"],
  ["showRegistrationDescription", "School registration details"],
  ["showClassTeacherSign", "Class teacher signature"],
  ["showExamInchargeSign", "Exam incharge signature"],
  ["showInvigilatorSign", "Invigilator signature"],
  ["showPrincipalSign", "Principal signature"],
  ["showNote", "Additional note"],
  ["noteInHindi", "Hindi exam reminder"],
];

const DEFAULT_PRINT_SETTINGS = {
  showHallTicketNoValue: true,
  showStudentImage: true,
  showUsername: true,
  showFatherName: true,
  showMotherName: true,
  showAdmissionNo: true,
  showClass: true,
  showSection: true,
  showRollNumber: true,
  showSeating: true,
  showContactNo: true,
  showStartTime: true,
  showDuration: true,
  showRegistrationDescription: false,
  showClassTeacherSign: true,
  showExamInchargeSign: true,
  showInvigilatorSign: true,
  showPrincipalSign: true,
  showNote: true,
  noteInHindi: false,
  note: "",
  ticketsPerPage: 1,
  seating: "",
};

function Sel({ label, value, onChange, options, required, xs = 6 }) {
  return (
    <Grid item xs={12} sm={xs}>
      <TextField select fullWidth size="small" label={label} required={required} value={value || ""} onChange={(e) => onChange(e.target.value)} sx={fieldSx}>
        <MenuItem value="" sx={{ fontSize: 11.5, color: C.faint }}>All</MenuItem>
        {(options || []).map((o) => <MenuItem key={o.value ?? o.label} value={o.value ?? o.label} sx={{ fontSize: 11.5 }}>{o.label}</MenuItem>)}
      </TextField>
    </Grid>
  );
}
Sel.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, options: PropTypes.array, required: PropTypes.bool, xs: PropTypes.number };

function FSelectStandalone({ label, value, onChange, options, required = false }) {
  const opts = (options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Autocomplete freeSolo size="small" fullWidth options={opts}
      getOptionLabel={(option) => (typeof option === "string" ? option : option?.label || "")}
      value={(() => { if (value === undefined || value === null || value === "") return null; return opts.find((o) => o.value === value || o.label === value) || value; })()}
      onChange={(_, val) => { if (val === null) { onChange(""); return; } onChange(typeof val === "string" ? val : (val.value ?? val.label)); }}
      onInputChange={(_, val, reason) => { if (reason === "input") onChange(val); }}
      renderInput={(params) => <TextField {...params} label={label} size="small" required={required} sx={fieldSx} />} />
  );
}
FSelectStandalone.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func.isRequired, options: PropTypes.array, required: PropTypes.bool };

// admit card — grs hallticket print layout
function AdmitCard({ rec, schoolInfo, compact = false }) {
  const subjects = rec.examSubjects?.length ? rec.examSubjects : (rec.examSubject ? [{ subjectName: rec.examSubject, date: rec.date, startTime: rec.startTime, duration: rec.duration }] : []);
  const signs = [
    ["Class Teacher", rec.showClassTeacherSign !== false],
    ["Exam Incharge", rec.showExamInchargeSign !== false],
    ["Invigilator", rec.showInvigilatorSign !== false],
    ["Principal", rec.showPrincipalSign !== false],
  ].filter(([, show]) => show);
  const details = [
    ["S. No.", rec.serialNo, true],
    ["Username", rec.username, rec.showUsername !== false],
    ["Class", rec.className, rec.showClass !== false],
    ["Section", rec.section, rec.showSection !== false],
    ["Admission No.", rec.admissionNo, rec.showAdmissionNo !== false],
    ["Roll No.", rec.rollNumber, rec.showRollNumber !== false],
    ["Name", rec.studentName, true],
    ["Contact No.", rec.contactNo, Boolean(rec.showContactNo)],
    ["Father's Name", rec.fatherName, rec.showFatherName !== false],
    ["Balance", rec.balance, true],
    ["Mother's Name", rec.motherName, rec.showMotherName !== false],
    ["Seating", rec.seating, rec.showSeating !== false],
  ].filter(([, , show]) => show);
  const subjectColumns = [
    { key: "subject", label: "Subject" },
    { key: "date", label: "Exam Date" },
    { key: "startTime", label: "Start Time", show: rec.showStartTime !== false },
    { key: "endTime", label: "End Time", show: rec.showStartTime !== false },
    { key: "duration", label: "Duration (min)", show: rec.showDuration !== false },
    { key: "seating", label: "Seating", show: rec.showSeating !== false },
    { key: "invigilator", label: "Invigilator Signature", show: rec.showInvigilatorSign !== false },
  ].filter((column) => column.show !== false);
  const baseTitle = rec.examType || rec.examName || "EXAMINATION";
  const sigColors = ["#2563eb", "#7c3aed", "#d97706", "#0d9488"];
  const hasNotes = Boolean(
    (rec.showRegistrationDescription && schoolInfo.registrationDescription) ||
    (rec.showNote !== false && rec.note) ||
    rec.noteInHindi,
  );
  return (
    <Box
      className="print-area"
      sx={{
        fontFamily: "'Segoe UI', Arial, Helvetica, sans-serif",
        maxWidth: 820,
        width: "100%",
        mx: "auto",
        border: "2.5px solid #1e3a8a",
        borderRadius: "6px",
        p: compact ? "2px" : "3px",
        bgcolor: "#fff",
        boxShadow: "0 8px 24px rgba(15,23,42,.1)",
        boxSizing: "border-box",
        animation: `htPop .4s ${EASE} both`,
      }}
    >
      {/* Inner Golden-Accent Certificate Frame */}
      <Box
        sx={{
          border: "1.5px solid #f59e0b",
          borderRadius: "4px",
          p: compact ? "6px 8px 7px" : { xs: "10px 10px", sm: "11px 14px 13px" },
          bgcolor: "#fff",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* 1. Vibrant Gradient School Header Banner */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0d9488 100%)",
            color: "#fff",
            borderRadius: "5px 5px 0 0",
            px: compact ? 1.2 : 1.8,
            py: compact ? 0.7 : 1.15,
            display: "grid",
            gridTemplateColumns: compact ? "40px 1fr 40px" : "56px 1fr 56px",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
            {schoolInfo.logo ? (
              <Box
                sx={{
                  width: compact ? 36 : 50,
                  height: compact ? 36 : 50,
                  borderRadius: "50%",
                  bgcolor: "#fff",
                  p: compact ? 0.25 : 0.35,
                  border: "2px solid #f59e0b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Box component="img" src={schoolInfo.logo} alt="School Logo" sx={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "50%" }} />
              </Box>
            ) : null}
          </Box>
          <Box sx={{ textAlign: "center" }}>
            {schoolInfo.name ? (
              <Typography sx={{ fontSize: compact ? 11.5 : 16.5, fontWeight: 800, color: "#fff", textTransform: "uppercase", letterSpacing: 0.7, lineHeight: 1.18 }}>
                {schoolInfo.name}
              </Typography>
            ) : null}
            {schoolInfo.address ? (
              <Typography sx={{ fontSize: compact ? 7.2 : 9.8, color: "#e0f2fe", mt: 0.2, lineHeight: 1.25 }}>
                {schoolInfo.address}
              </Typography>
            ) : null}
            {(schoolInfo.email || schoolInfo.phone) ? (
              <Typography sx={{ fontSize: compact ? 7 : 9.3, color: "#e0f2fe", mt: 0.15 }}>
                {[schoolInfo.email ? `Email: ${schoolInfo.email}` : "", schoolInfo.phone ? `Ph: ${schoolInfo.phone}` : ""].filter(Boolean).join("  |  ")}
              </Typography>
            ) : null}
          </Box>
          <Box />
        </Box>

        {/* 2. Title Ribbon & Hall Ticket Number Strip */}
        <Box
          sx={{
            borderTop: "3px solid #f59e0b",
            background: "linear-gradient(90deg, #eff6ff 0%, #f5f3ff 50%, #f0fdfa 100%)",
            borderBottom: "1px solid #bfdbfe",
            borderRadius: "0 0 5px 5px",
            px: compact ? 1 : 1.5,
            py: compact ? 0.55 : 0.85,
            mb: compact ? 0.8 : 1.2,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: rec.showHallTicketNoValue !== false ? "space-between" : "center",
            gap: 0.8,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Box
              component="span"
              sx={{
                display: "inline-block",
                background: "linear-gradient(90deg, #1e3a8a, #4f46e5, #0d9488)",
                color: "#fff",
                px: compact ? 1.2 : 1.8,
                py: compact ? 0.2 : 0.3,
                borderRadius: "12px",
                fontSize: compact ? 8.5 : 11,
                fontWeight: 800,
                letterSpacing: 1.1,
                textTransform: "uppercase",
              }}
            >
              {`${baseTitle} — ADMIT CARD`}
            </Box>
            {rec.session ? (
              <Typography sx={{ fontSize: compact ? 7.5 : 10, fontWeight: 700, color: "#334155" }}>
                Session: <Box component="span" sx={{ color: "#1d4ed8" }}>{rec.session}</Box>
              </Typography>
            ) : null}
          </Box>

          {rec.showHallTicketNoValue !== false ? (
            <Box
              sx={{
                bgcolor: "#fff",
                border: "1.5px dashed #0d9488",
                borderRadius: "4px",
                px: compact ? 1 : 1.5,
                py: compact ? 0.15 : 0.3,
                display: "inline-flex",
                alignItems: "center",
                gap: 0.6,
              }}
            >
              <Typography sx={{ fontSize: compact ? 7 : 9, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: 0.4 }}>
                Hall Ticket No:
              </Typography>
              <Typography sx={{ fontSize: compact ? 8.2 : 11, fontWeight: 800, color: "#0f766e", letterSpacing: 0.5 }}>
                {rec.hallTicketNo || "-"}
              </Typography>
            </Box>
          ) : null}
        </Box>

        {/* 3. Candidate Information Card + Photo Frame */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: compact ? 1 : 1.5,
            mb: compact ? 0.8 : 1.2,
            p: compact ? "5px 8px" : "8px 11px",
            borderRadius: "5px",
            background: "linear-gradient(135deg, #f0f9ff 0%, #eef2ff 55%, #f0fdfa 100%)",
            border: "1px solid #bfdbfe",
            borderLeft: "4px solid #4f46e5",
          }}
        >
          <Grid container columnSpacing={1.5} rowSpacing={compact ? 0.25 : 0.45} sx={{ flex: 1 }}>
            {details.map(([label, value]) => {
              const isName = label === "Name";
              return (
                <Grid item xs={6} key={label} sx={{ display: "flex", gap: 0.5, fontSize: compact ? 7.5 : 10, lineHeight: 1.3 }}>
                  <Typography sx={{ minWidth: compact ? 64 : 92, fontSize: "inherit", fontWeight: 700, color: "#1e40af", flexShrink: 0 }}>
                    {label}
                  </Typography>
                  <Typography sx={{ fontSize: "inherit", fontWeight: 700, color: "#6366f1" }}>:</Typography>
                  <Typography
                    sx={{
                      fontSize: "inherit",
                      fontWeight: isName ? 800 : 600,
                      color: isName ? "#1e3a8a" : "#0f172a",
                      textTransform: isName ? "uppercase" : "none",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {value || "-"}
                  </Typography>
                </Grid>
              );
            })}
          </Grid>

          {rec.showStudentImage !== false ? (
            rec.studentImage ? (
              <Box
                component="img"
                src={rec.studentImage}
                alt={rec.studentName || "Student"}
                sx={{
                  width: compact ? 46 : 74,
                  height: compact ? 56 : 88,
                  objectFit: "cover",
                  border: "2px solid #4f46e5",
                  borderRadius: "5px",
                  bgcolor: "#fff",
                  flexShrink: 0,
                  boxShadow: "0 2px 8px rgba(79,70,229,.18)",
                }}
              />
            ) : (
              <Box
                sx={{
                  width: compact ? 44 : 68,
                  height: compact ? 54 : 82,
                  border: "1.5px dashed #94a3b8",
                  borderRadius: "5px",
                  bgcolor: "#fff",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  px: 0.5,
                }}
              >
                <Typography sx={{ fontSize: compact ? 6.5 : 8.5, fontWeight: 700, color: "#94a3b8", lineHeight: 1.2 }}>
                  Passport Photo
                </Typography>
              </Box>
            )
          ) : null}
        </Box>

        {/* 4. Examination Time Table */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: compact ? 0.35 : 0.5, pb: 0.25, borderBottom: "1.5px solid rgba(30,58,138,0.25)" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
            <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: "#4f46e5" }} />
            <Typography sx={{ fontSize: compact ? 8 : 10, fontWeight: 800, color: "#1e3a8a", textTransform: "uppercase", letterSpacing: 0.6 }}>
              Examination Time Table
            </Typography>
          </Box>
          <Typography sx={{ fontSize: compact ? 7 : 9, fontWeight: 700, color: "#0f766e" }}>
            {subjects.length} Subject{subjects.length === 1 ? "" : "s"}
          </Typography>
        </Box>

        <Box sx={{ overflowX: "auto", mb: compact ? 0.7 : 1 }}>
          <Table size="small" sx={{ borderCollapse: "collapse", width: "100%" }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "#1e3a8a" }}>
                {subjectColumns.map((column) => (
                  <TableCell
                    key={column.key}
                    sx={{
                      fontSize: compact ? 6.8 : 9,
                      fontWeight: 700,
                      color: "#fff",
                      bgcolor: "#1e3a8a",
                      border: "1px solid #3b82f6",
                      py: compact ? 0.35 : 0.65,
                      px: compact ? 0.5 : 0.8,
                      whiteSpace: "nowrap",
                      textTransform: "uppercase",
                      letterSpacing: 0.25,
                      textAlign: column.key === "subject" ? "left" : "center",
                    }}
                  >
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {subjects.map((s, i) => (
                <TableRow key={i} sx={{ bgcolor: i % 2 ? "#f0f9ff" : "#fff" }}>
                  {subjectColumns.map((column) => {
                    const value = {
                      subject: s.subjectName || "-",
                      date: fmtDate(s.date),
                      startTime: fmtTime(s.startTime),
                      endTime: fmtTime(s.endTime),
                      duration: s.duration ? `${s.duration} min` : "-",
                      seating: s.seating || rec.seating || "-",
                      invigilator: "",
                    }[column.key];
                    return (
                      <TableCell
                        key={column.key}
                        sx={{
                          fontSize: compact ? 6.8 : 9.6,
                          color: column.key === "subject" ? "#0f172a" : "#334155",
                          fontWeight: column.key === "subject" ? 700 : 500,
                          border: "1px solid #cbd5e1",
                          py: compact ? 0.3 : 0.5,
                          px: compact ? 0.5 : 0.8,
                          textAlign: column.key === "subject" ? "left" : "center",
                          whiteSpace: column.key === "subject" ? "normal" : "nowrap",
                        }}
                      >
                        {column.key === "seating" && value !== "-" ? (
                          <Box
                            component="span"
                            sx={{
                              display: "inline-block",
                              px: 0.7,
                              py: 0.1,
                              borderRadius: "8px",
                              fontSize: compact ? 6.4 : 8.5,
                              fontWeight: 700,
                              bgcolor: "#eef2ff",
                              color: "#4338ca",
                              border: "1px solid #c7d2fe",
                            }}
                          >
                            {value}
                          </Box>
                        ) : value}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
              {!subjects.length ? (
                <TableRow>
                  <TableCell colSpan={subjectColumns.length} align="center" sx={{ fontSize: 10, color: C.faint, border: "1px solid #cbd5e1", py: 1.5 }}>
                    No subjects scheduled
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </Box>

        {/* 5. Instructions / Notes Box */}
        {hasNotes ? (
          <Box
            sx={{
              background: "linear-gradient(90deg, #fffbeb 0%, #fefce8 100%)",
              border: "1px solid #fcd34d",
              borderLeft: "3.5px solid #f59e0b",
              borderRadius: "4px",
              px: compact ? 0.9 : 1.2,
              py: compact ? 0.45 : 0.65,
              mb: compact ? 0.6 : 1,
            }}
          >
            {rec.showRegistrationDescription && schoolInfo.registrationDescription ? (
              <Typography sx={{ fontSize: compact ? 6.5 : 8.8, color: "#475569", mb: 0.2 }}>
                {schoolInfo.registrationDescription}
              </Typography>
            ) : null}
            {rec.showNote !== false && rec.note ? (
              <Typography sx={{ fontSize: compact ? 6.8 : 9.6, color: "#1e293b", fontWeight: 500 }}>
                <Box component="span" sx={{ fontWeight: 800, color: "#92400e" }}>Note: </Box>
                {rec.note}
              </Typography>
            ) : null}
            {rec.noteInHindi ? (
              <Typography sx={{ fontSize: compact ? 7 : 10, fontWeight: 700, color: "#be123c", mt: rec.note ? 0.25 : 0 }}>
                नोट: कृपया परीक्षा से 30 मिनट पहले विद्यालय पहुँचें।
              </Typography>
            ) : null}
          </Box>
        ) : null}

        {/* 6. Official Signatures Footer */}
        {signs.length ? (
          <Grid container spacing={compact ? 1.5 : 2.5} sx={{ mt: "auto", pt: compact ? 1.2 : 3.5 }}>
            {signs.map(([name], i) => (
              <Grid item xs={6} sm={12 / signs.length} key={name}>
                <Box sx={{ borderTop: `1.5px solid ${sigColors[i % sigColors.length]}`, pt: 0.45, textAlign: "center" }}>
                  <Typography sx={{ fontSize: compact ? 6.8 : 9.8, fontWeight: 700, color: "#0f172a" }}>
                    {name}
                  </Typography>
                  <Typography sx={{ fontSize: compact ? 5.8 : 8, color: "#64748b" }}>
                    Signature
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        ) : null}
      </Box>
    </Box>
  );
}
AdmitCard.propTypes = { rec: PropTypes.object, schoolInfo: PropTypes.object, compact: PropTypes.bool };

export default function HallTicket() {
  const { records, error, success, optionList, refresh, dispatch } = useExamResource(RESOURCE);
  const reduxDispatch = useDispatch();
  const schoolData = useSelector((state) => state.school?.data);
  const schedules = useSelector((state) => state.exam?.byResource?.schedule || []);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const dialogTransition = isMobile ? SlideUp : Fade;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [examTypeFilter, setExamTypeFilter] = useState("");
  const [genOpen, setGenOpen] = useState(false);
  const [genForm, setGenForm] = useState({});
  const [genError, setGenError] = useState("");
  const [genSaving, setGenSaving] = useState(false);
  const [printRecords, setPrintRecords] = useState([]);
  const printContentRef = useRef(null);

  // Isolated off-screen iframe print: immune to global fee print.css (body * { visibility: hidden !important }) and MUI Dialog portals
  const handlePrintHallTickets = () => {
    const contentEl = printContentRef.current;
    if (!contentEl) return;

    const collectedCss = [];
    Array.from(document.styleSheets).forEach((sheet) => {
      try {
        const rules = Array.from(sheet.cssRules || []).map((r) => r.cssText).join("\n");
        if (!rules) return;
        // Skip global fee print.css that hides body * with visibility: hidden !important
        if (rules.includes("#demand-bill-a4") && rules.includes("visibility: hidden")) return;
        collectedCss.push(rules);
      } catch {
        if (sheet.href) collectedCss.push(`@import url("${sheet.href}");`);
      }
    });

    const titleText = printMode === "seating"
      ? "Seating List"
      : (printRecords.length === 1 ? `Admit Card - ${printRecords[0]?.studentName || ""}` : `Hall Tickets (${printRecords.length})`);

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-10000px";
    iframe.style.top = "0";
    iframe.style.width = "820px";
    iframe.style.height = "1120px";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const win = iframe.contentWindow;
    const doc = win?.document || iframe.contentDocument;
    if (!win || !doc) {
      document.body.removeChild(iframe);
      return;
    }

    const overrideCss = `
      @page { size: A4 portrait; margin: 8mm; }
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        height: auto !important;
        overflow: visible !important;
        font-family: 'Segoe UI', Roboto, Arial, Helvetica, sans-serif;
      }
      body, body * {
        visibility: visible !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        animation: none !important;
        transition: none !important;
      }
      .ht-print-page {
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        page-break-after: always !important;
        break-after: page !important;
        box-sizing: border-box !important;
      }
      .ht-print-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }
      .ht-print-page-multi {
        height: 281mm !important;
        overflow: hidden !important;
      }
      .print-area {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        box-shadow: none !important;
        box-sizing: border-box !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .ht-print-page-multi .print-area {
        height: 100% !important;
        max-height: 100% !important;
      }
      .ht-print-seating .print-area {
        height: auto !important;
        max-height: none !important;
        page-break-inside: auto !important;
        break-inside: auto !important;
      }
    `;

    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${titleText.replace(/</g, "&lt;")}</title><style>${collectedCss.join("\n")}</style><style>${overrideCss}</style></head><body>${contentEl.innerHTML}</body></html>`);
    doc.close();

    const cleanup = () => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };
    win.addEventListener?.("afterprint", cleanup, { once: true });

    const imgs = Array.from(doc.images || []);
    const waitImages = Promise.all(
      imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      }))),
    );

    Promise.race([waitImages, new Promise((resolve) => setTimeout(resolve, 1500))]).then(() => {
      setTimeout(() => {
        win.focus();
        win.print();
        setTimeout(cleanup, 60000);
      }, 100);
    });
  };
  const [printMode, setPrintMode] = useState("ticket");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [studentRows, setStudentRows] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [rosterError, setRosterError] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [selectedRows, setSelectedRows] = useState({});
  const [selectingAll, setSelectingAll] = useState(false);
  const selectionTokenRef = useRef(0);
  const [printSettings, setPrintSettings] = useState(() => {
    try {
      return { ...DEFAULT_PRINT_SETTINGS, ...JSON.parse(localStorage.getItem("hallTicketPrintSettings") || "{}") };
    } catch (parseError) {
      console.error("Unable to load hall ticket print settings:", parseError);
      return DEFAULT_PRINT_SETTINGS;
    }
  });

  useEffect(() => {
    if (!schoolData) reduxDispatch(fetchSchoolData());
    reduxDispatch(fetchExam("schedule"));
  }, [reduxDispatch, schoolData]);

  useEffect(() => {
    try {
      localStorage.setItem("hallTicketPrintSettings", JSON.stringify(printSettings));
    } catch (storageError) {
      console.error("Unable to save hall ticket print settings:", storageError);
    }
  }, [printSettings]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setStudentsLoading(true);
      setRosterError("");
      reduxDispatch(fetchHallTicketStudents({
        page: page + 1,
        limit: rowsPerPage,
        classId: classFilter,
        section: sectionFilter,
        search: search.trim(),
        session: sessionFilter,
        examName: examTypeFilter,
        status: statusFilter,
      })).unwrap().then((result) => {
        if (!active) return;
        const rows = result?.records || [];
        setStudentRows(rows);
        setTotalStudents(Number(result?.total) || 0);
        setSelectedRows((current) => {
          const next = { ...current };
          rows.forEach((row) => {
            if (next[row._id]) next[row._id] = row;
          });
          return next;
        });
      }).catch((loadError) => {
        if (active) setRosterError(typeof loadError === "string" ? loadError : "Unable to load hall ticket students");
      }).finally(() => {
        if (active) setStudentsLoading(false);
      });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [reduxDispatch, page, rowsPerPage, classFilter, sectionFilter, search, sessionFilter, examTypeFilter, statusFilter, records]);

  const schoolInfo = useMemo(() => {
    let storedUser = {};
    try { storedUser = JSON.parse(localStorage.getItem("user") || "{}"); } catch (parseError) {
      console.error("Unable to read saved school details:", parseError);
    }
    const data = schoolData || storedUser.school || storedUser;
    return {
      name: data.school_name || data.schoolName || data.name || storedUser.school_name || storedUser.schoolName || "",
      address: [data.address || data.schoolAddress || storedUser.address || storedUser.schoolAddress, data.city || storedUser.city, data.state || storedUser.state, data.pincode || storedUser.pincode].filter(Boolean).join(", "),
      email: data.email || data.schoolEmail || storedUser.email || storedUser.schoolEmail || "",
      phone: data.phone || data.officeNo || data.helpNo || data.schoolPhone || storedUser.phone || storedUser.schoolPhone || "",
      logo: data.school_image || data.logo || storedUser.school_image || storedUser.logo || "",
      registrationDescription: data.registrationDescription || storedUser.registrationDescription || "",
    };
  }, [schoolData]);

  const setGen = (key) => (value) => setGenForm((p) => ({ ...p, [key]: value }));

  const classOptions = useMemo(() => {
    const map = new Map();
    optionList("classes").forEach((c) => map.set(c.value, c.label));
    records.forEach((r) => {
      const name = r.className || "";
      if (name && !/^[a-f\d]{24}$/i.test(name) && !map.has(name)) map.set(name, name);
    });
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [optionList, records]);

  const classLabel = useCallback((record) => {
    const storedName = String(record.className || "");
    const found = classOptions.find((option) => option.value === String(record.classId || storedName));
    if (found) return found.label;
    return storedName && !/^[a-f\d]{24}$/i.test(storedName) ? storedName : "-";
  }, [classOptions]);

  const sectionOptions = useMemo(() => {
    const set = new Set();
    optionList("sections").forEach((s) => set.add(s.value));
    records.forEach((r) => { if (r.section) set.add(r.section); });
    return [...set].map((s) => ({ value: s, label: s }));
  }, [optionList, records]);

  const examOptions = useMemo(() => {
    const set = new Map();
    optionList("examSystems").forEach((e) => { if (e.examType) set.set(e.examType, e.examType); if (e.label) set.set(e.label, e.label); });
    records.forEach((r) => { if (r.examName) set.set(r.examName, r.examName); });
    return [...set.entries()].map(([value, label]) => ({ value, label }));
  }, [optionList, records]);

  const sessionOptions = useMemo(() => {
    const set = new Set();
    optionList("sessions").forEach((s) => set.add(s.value));
    records.forEach((r) => { if (r.session) set.add(r.session); });
    return [...set].map((s) => ({ value: s, label: s }));
  }, [optionList, records]);

  const ticketPages = useMemo(() => {
    if (!printRecords.length) return [];
    const pages = [];
    for (let index = 0; index < printRecords.length;) {
      const pageSize = Math.max(1, Number(printRecords[index].ticketsPerPage) || 1);
      const pageItems = printRecords.slice(index, index + pageSize);
      pages.push(pageItems);
      index += pageItems.length;
    }
    return pages;
  }, [printRecords]);

  const selectedRecords = useMemo(() => Object.values(selectedRows), [selectedRows]);
  const totalSelected = selectedRecords.length;
  const allSelected = totalStudents > 0 && totalSelected >= totalStudents;
  const someSelected = totalSelected > 0 && !allSelected;
  const issuedOnPage = useMemo(() => studentRows.filter((row) => row.hasTicket).length, [studentRows]);

  const fetchAllStudents = useCallback(async () => {
    const all = [];
    let currentPage = 1;
    const pageSize = 100;
    while (true) {
      const result = await reduxDispatch(fetchHallTicketStudents({
        page: currentPage,
        limit: pageSize,
        classId: classFilter,
        section: sectionFilter,
        search: search.trim(),
        session: sessionFilter,
        examName: examTypeFilter,
        status: statusFilter,
      })).unwrap();
      const rows = result?.records || [];
      if (!rows.length) break;
      all.push(...rows);
      const total = Number(result?.total) || 0;
      if (all.length >= total || rows.length < pageSize) break;
      currentPage += 1;
    }
    return all;
  }, [reduxDispatch, classFilter, sectionFilter, search, sessionFilter, examTypeFilter, statusFilter]);

  const toggleStudentSelection = (record) => {
    setSelectedRows((current) => {
      const next = { ...current };
      if (next[record._id]) delete next[record._id];
      else next[record._id] = record;
      return next;
    });
  };

  const toggleAllSelection = async (checked) => {
    if (!checked) {
      selectionTokenRef.current += 1;
      setSelectedRows({});
      return;
    }
    const token = selectionTokenRef.current;
    setSelectingAll(true);
    setRosterError("");
    try {
      const allRows = await fetchAllStudents();
      if (token !== selectionTokenRef.current) return;
      setSelectedRows(Object.fromEntries(allRows.map((row) => [row._id, row])));
    } catch (error) {
      setRosterError(typeof error === "string" ? error : "Unable to select all students");
    } finally {
      setSelectingAll(false);
    }
  };

  const openSelectedPrint = (mode) => {
    if (!selectedRecords.length) return;
    const ungeneratedRecords = mode === "ticket" ? selectedRecords.filter((record) => !record.hasTicket) : [];
    if (ungeneratedRecords.length) {
      setGenError("");
      setGenForm({
        studentIds: selectedRecords.map((record) => record._id),
        printStudentIds: selectedRecords.map((record) => record._id),
        examName: "",
        examSystemId: "",
        examScheduleId: "",
        session: sessionFilter,
        selectedSubjects: [],
      });
      setGenOpen(true);
      return;
    }
    setPrintMode(mode);
    setPrintRecords(selectedRecords.map((record, index) => ({ ...record, ...printSettings, seating: printSettings.seating || record.seating || "", serialNo: index + 1, className: classLabel(record) })));
  };

  useEffect(() => {
    selectionTokenRef.current += 1;
    setSelectedRows({});
    setPage(0);
  }, [classFilter, sectionFilter, search, sessionFilter, examTypeFilter, statusFilter]);

  const openGenerate = () => {
    setGenError("");
    setGenForm({
      classId: "", className: "", studentIds: [], selectedSubjects: [], examScheduleId: "",
    });
    setGenOpen(true);
  };
  // eslint-disable-next-line no-unused-vars
  const _openGenerate = openGenerate;

  const scheduleOptions = useMemo(() => {
    const system = optionList("examSystems").find((s) => s.value === genForm.examSystemId);
    const systemClassNames = new Set((system?.classes || []).map((c) => c.className));
    return (schedules || [])
      .filter((s) => !genForm.examSystemId || String(s.examSystemId || "") === String(genForm.examSystemId) || systemClassNames.has(s.className))
      .map((s) => ({ value: String(s._id), label: `${s.examName || "Schedule"} — ${s.className || ""}${s.section ? `/${s.section}` : ""}${s.session ? ` (${s.session})` : ""}` }));
  }, [schedules, genForm.examSystemId]); // eslint-disable-line react-hooks/exhaustive-deps

  const runGenerate = async () => {
    setGenError("");
    const selectedClass = classOptions.find((option) => option.value === genForm.classId);
    const className = selectedClass?.label || genForm.className;
    const isSelectedGeneration = Boolean(genForm.studentIds?.length);
    const selectedExamSystem = optionList("examSystems").find((system) => system.value === genForm.examSystemId);
    const selectedSchedule = (schedules || []).find((s) => String(s._id) === String(genForm.examScheduleId));
    const examName = selectedSchedule?.examName || selectedExamSystem?.name || genForm.examName;
    const ticketSession = selectedExamSystem?.session || genForm.session;
    if ((isSelectedGeneration && !selectedExamSystem) || (!isSelectedGeneration && (!examName || !className))) {
      setGenError(isSelectedGeneration ? "Select an Exam System" : "Exam Name and Class are required");
      return;
    }
    setGenSaving(true);
    try {
      const cfg = {
        ...printSettings,
        selectedSubjects: selectedExamSystem?.subjects?.map((subject) => subject.subjectName).filter(Boolean) || genForm.selectedSubjects || [],
      };
      await reduxDispatch(generateHallTickets({ ...genForm, examName, session: ticketSession, className, config: cfg })).unwrap();
      if (isSelectedGeneration) {
        reduxDispatch(fetchExam(RESOURCE));
        const studentIdsToPrint = genForm.printStudentIds?.length ? genForm.printStudentIds : genForm.studentIds;
        const refreshedRoster = await reduxDispatch(fetchHallTicketStudents({
          studentIds: studentIdsToPrint.join(","),
          examName: genForm.examName,
          session: genForm.session,
        })).unwrap();
        const refreshedRecords = refreshedRoster?.records || [];
        if (!refreshedRecords.length) throw new Error("Unable to load the generated hall tickets");
        setSelectedRows(Object.fromEntries(refreshedRecords.map((record) => [record._id, record])));
        setPrintMode("ticket");
        setPrintRecords(refreshedRecords.map((record, index) => ({ ...record, ...printSettings, seating: printSettings.seating || record.seating || "", serialNo: index + 1, className: classLabel(record) })));
        setGenOpen(false);
        return;
      }
      setClassFilter(genForm.classId);
      setSectionFilter(genForm.section || "");
      setSessionFilter(genForm.session || "");
      setExamTypeFilter(genForm.examName);
      setStatusFilter("Issued");
      setPage(0);
      reduxDispatch(fetchExam(RESOURCE));
      setSelectedRows({});
      setGenOpen(false);
    } catch (e) {
      setGenError(typeof e === "string" ? e : e?.message || "Unable to generate hall tickets");
    } finally { setGenSaving(false); }
  };

  // student list columns (username is shown under the student name)
  const columns = [
    { key: "student", label: "Student", accent: ACC.indigo },
    { key: "className", label: "Class", accent: ACC.sky },
    { key: "section", label: "Section", accent: ACC.violet },
    { key: "admissionNo", label: "Admission No.", accent: ACC.teal },
    { key: "rollNumber", label: "Roll No.", accent: ACC.amber },
    { key: "contactNo", label: "Contact No.", accent: ACC.emerald },
    { key: "fatherName", label: "Father Name", accent: ACC.rose },
    { key: "balance", label: "Balance", accent: ACC.amber },
    { key: "status", label: "Status", accent: ACC.emerald },
    { key: "print", label: "Admit Card", accent: ACC.indigo },
  ];

  const renderCell = (column, record, index) => {
    switch (column.key) {
      case "student": {
        const a = ACC_LIST[colorIndexOf(record.studentName || record.username, index)];
        return (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 170 }}>
            <Box sx={{
              width: 28, height: 28, flexShrink: 0, borderRadius: R.md, display: "grid", placeItems: "center",
              background: `linear-gradient(135deg, ${a.main}, ${a.dark})`, color: "#fff", fontSize: 10.5, fontWeight: 800,
              boxShadow: `0 2px 6px ${a.main}44`, transition: `transform .25s ${EASE}`,
              "tr:hover &": { transform: "scale(1.08) rotate(-3deg)" },
            }}>{initialsOf(record.studentName)}</Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: ACC.indigo.dark, lineHeight: 1.25 }} noWrap>{record.studentName || "-"}</Typography>
              <Typography sx={{ fontSize: 10, color: C.faint, lineHeight: 1.2 }} noWrap>{record.username ? `@${record.username}` : "-"}</Typography>
            </Box>
          </Stack>
        );
      }
      case "className": {
        const label = classLabel(record);
        return label === "-" ? "-" : <Box component="span" sx={pill(ACC.sky)}>{label}</Box>;
      }
      case "section":
        return record.section ? <Box component="span" sx={{ ...pill(ACC.violet), minWidth: 22, textAlign: "center" }}>{record.section}</Box> : "-";
      case "admissionNo":
        return <Typography sx={{ fontSize: 11, color: ACC.teal.dark, fontWeight: 600 }}>{record.admissionNo || "-"}</Typography>;
      case "rollNumber":
        return record.rollNumber ? <Box component="span" sx={pill(ACC.amber)}>{record.rollNumber}</Box> : "-";
      case "contactNo":
        return record.contactNo ? (
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Phone sx={{ fontSize: 11.5, color: ACC.emerald.main }} />
            <Typography sx={{ fontSize: 11, color: C.ink }}>{record.contactNo}</Typography>
          </Stack>
        ) : "-";
      case "fatherName":
        return <Typography sx={{ fontSize: 11, color: C.ink }} noWrap>{record.fatherName || "-"}</Typography>;
      case "balance": {
        const bal = Number(record.balance || 0);
        const a = bal > 0 ? ACC.rose : ACC.emerald;
        return <Box component="span" sx={pill(a)}>{`₹ ${bal.toLocaleString("en-IN")}`}</Box>;
      }
      case "status": {
        const st = STATUS_STYLE[record.status] || (record.hasTicket ? ACC.emerald : STATUS_STYLE.Inactive);
        return (
          <Box component="span" sx={{ ...pill(st), display: "inline-flex", alignItems: "center", gap: 0.6 }}>
            <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: st.main, animation: record.hasTicket ? "none" : "htPulse 1.8s ease-in-out infinite" }} />
            {record.status || "-"}
          </Box>
        );
      }
      case "print":
        return (
          <Tooltip title={record.hasTicket ? "Print admit card" : "Generate ticket first"} arrow>
            <span>
              <Button size="small" variant="outlined" disabled={!record.hasTicket} startIcon={<Print sx={{ fontSize: 12 }} />}
                onClick={() => { setPrintMode("ticket"); setPrintRecords([{ ...record, ...printSettings, seating: printSettings.seating || record.seating || "", serialNo: 1, className: classLabel(record) }]); }}
                sx={{ ...outlineBtnOf(ACC.indigo), py: 0.2, px: 1.1, fontSize: 10.5 }}>Print</Button>
            </span>
          </Tooltip>
        );
      default:
        return record[column.key] || "-";
    }
  };

  const dialogPaper = { sx: { borderRadius: isMobile ? 0 : R.lg, overflow: "hidden" } };

  return (
    <>
      <GlobalStyles styles={printStyles} />
      <ExamPageShell
        title="Hall Ticket"
        description="Generate and print admit cards — class teacher, exam incharge, invigilator & principal signature options."
        onRefresh={refresh}
        onAdd={() => setSettingsOpen(true)}
        addLabel="Print Setting"
        addIcon={<Settings sx={{ fontSize: 16 }} />}
      >
        {/* action bar + filters */}
        <Paper
          elevation={0}
          sx={{
            mb: 1.5, p: 1.25, border: `1px solid ${C.line}`, borderTop: "3px solid transparent", borderRadius: R.lg, bgcolor: "#fff",
            borderImage: "linear-gradient(90deg,#0d9488,#4f46e5,#d97706,#e11d48) 1",
            boxShadow: "0 2px 10px rgba(15,23,42,.05)", animation: `htFadeUp .5s ${EASE} both`,
          }}
        >
          <Stack direction={{ xs: "column", md: "row" }} spacing={1.25} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button size="small" variant="contained" disableElevation startIcon={<Print sx={{ fontSize: 14 }} />} disabled={!selectedRecords.length} onClick={() => openSelectedPrint("ticket")} sx={solidBtn(ACC.indigo)}>
                Print Selected ({selectedRecords.length})
              </Button>
              <Button size="small" variant="outlined" startIcon={<EventSeat sx={{ fontSize: 14 }} />} disabled={!selectedRecords.length} onClick={() => openSelectedPrint("seating")} sx={outlineBtnOf(ACC.amber)}>
                Seating List
              </Button>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <FilterAltOutlined sx={{ fontSize: 16, color: ACC.violet.main }} />
              <TextField select size="small" value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setSectionFilter(""); setPage(0); }}
                SelectProps={{ displayEmpty: true }} sx={filterSx(ACC.sky, 130)}>
                <MenuItem value="" sx={{ fontSize: 11.5 }}>All Classes</MenuItem>
                {classOptions.map((c) => <MenuItem key={c.value} value={c.value} sx={{ fontSize: 11.5 }}>{c.label}</MenuItem>)}
              </TextField>
              <TextField select size="small" value={sectionFilter} onChange={(e) => { setSectionFilter(e.target.value); setPage(0); }}
                SelectProps={{ displayEmpty: true }} sx={filterSx(ACC.violet, 110)}>
                <MenuItem value="" sx={{ fontSize: 11.5 }}>All Sections</MenuItem>
                {sectionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 11.5 }}>{s.label}</MenuItem>)}
              </TextField>
              <TextField select size="small" value={sessionFilter} onChange={(e) => { setSessionFilter(e.target.value); setPage(0); }}
                SelectProps={{ displayEmpty: true }} sx={filterSx(ACC.amber, 110)}>
                <MenuItem value="" sx={{ fontSize: 11.5 }}>All Terms</MenuItem>
                {sessionOptions.map((s) => <MenuItem key={s.value} value={s.value} sx={{ fontSize: 11.5 }}>{s.label}</MenuItem>)}
              </TextField>
              <TextField select size="small" value={examTypeFilter} onChange={(e) => { setExamTypeFilter(e.target.value); setPage(0); }}
                SelectProps={{ displayEmpty: true }} sx={filterSx(ACC.rose, 130)}>
                <MenuItem value="" sx={{ fontSize: 11.5 }}>All Exams</MenuItem>
                {examOptions.map((e) => <MenuItem key={e.value} value={e.value} sx={{ fontSize: 11.5 }}>{e.label}</MenuItem>)}
              </TextField>
            </Stack>
          </Stack>
        </Paper>

        <Box sx={{ animation: `htFadeUp .55s ${EASE} .08s both` }}>
          <ExamStatCards records={records} />
        </Box>
        <Box sx={{ animation: `htFadeUp .55s ${EASE} .14s both` }}>
          <ExamToolbar search={search} setSearch={(value) => { setSearch(value); setPage(0); }} statusFilter={statusFilter} setStatusFilter={(value) => { setStatusFilter(value); setPage(0); }} statuses={STATUSES} />
        </Box>
        {rosterError ? <Alert severity="error" sx={{ mb: 1.5, fontSize: 11.5, borderRadius: R.md }}>{rosterError}</Alert> : null}

        {/* ---------------- student list ---------------- */}
        <Box sx={{ borderRadius: R.lg, overflow: "hidden", border: `1px solid ${C.line}`, bgcolor: "#fff", boxShadow: "0 4px 16px rgba(15,23,42,.06)", animation: `htFadeUp .6s ${EASE} .2s both` }}>
          {/* animated rainbow strip / loader */}
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#0d9488,#4f46e5,#d97706,#e11d48,#0d9488)", backgroundSize: "200% 100%", animation: "htShine 6s linear infinite" }}>
            {studentsLoading ? (
              <LinearProgress sx={{ height: 3, bgcolor: "transparent", "& .MuiLinearProgress-bar": { background: "#fff", opacity: 0.85 } }} />
            ) : null}
          </Box>

          {/* list header — title + summary chips */}
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap sx={{ px: 1.5, py: 1, borderBottom: `1px solid ${C.line}`, bgcolor: "#fcfdff" }}>
            <Typography sx={{ fontSize: 12, fontWeight: 800, color: C.ink }}>Student List</Typography>
            <Box component="span" sx={pill(ACC.indigo)}>Total {totalStudents}</Box>
            <Box component="span" sx={pill(ACC.emerald)}>Issued {issuedOnPage}</Box>
            <Box component="span" sx={pill(ACC.amber)}>Pending {Math.max(studentRows.length - issuedOnPage, 0)}</Box>
            <Typography sx={{ fontSize: 10.5, color: C.faint }}>(this page)</Typography>
          </Stack>

          {/* selection bar */}
          <Collapse in={selectedRecords.length > 0} timeout={250} unmountOnExit>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 1.5, py: 0.6, background: "linear-gradient(90deg,#eef2ff,#f5f3ff,#fff1f2)", borderBottom: `1px solid ${ACC.indigo.border}` }}>
              <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: ACC.indigo.main }} />
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: ACC.indigo.dark }}>{selectedRecords.length} student(s) selected</Typography>
              <Box sx={{ flexGrow: 1 }} />
              <Button size="small" startIcon={<ClearAll sx={{ fontSize: 13 }} />} onClick={() => { selectionTokenRef.current += 1; setSelectedRows({}); }} sx={{ ...btnBase, py: 0.2, fontSize: 10.5, color: ACC.rose.dark, "&:hover": { bgcolor: ACC.rose.soft, transform: "none" } }}>Clear</Button>
            </Stack>
          </Collapse>

          <Box sx={{
            overflow: "auto", maxHeight: "calc(100vh - 300px)", minHeight: 220,
            "&::-webkit-scrollbar": { height: 8, width: 8 },
            "&::-webkit-scrollbar-thumb": { background: "linear-gradient(180deg,#4f46e5,#0d9488)", borderRadius: "2px" },
            "&::-webkit-scrollbar-track": { background: "#f1f5f9" },
          }}>
            <Table size="small" stickyHeader={false}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox" sx={headCellSx(ACC.teal)}>
                    {selectingAll ? (
                      <CircularProgress size={18} sx={{ color: "#5eead4", ml: 0.5 }} />
                    ) : (
                      <Checkbox
                        size="small"
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={(event) => toggleAllSelection(event.target.checked)}
                        disabled={studentsLoading}
                        inputProps={{ "aria-label": "Select all students" }}
                        sx={{ color: "#94a3b8", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#5eead4" } }}
                      />
                    )}
                  </TableCell>
                  <TableCell sx={headCellSx(ACC.teal)}>S.No.</TableCell>
                  {columns.map((column) => <TableCell key={column.key} sx={headCellSx(column.accent)}>{column.label}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {studentsLoading && !studentRows.length ? (
                  Array.from({ length: 7 }).map((_, rowIdx) => (
                    <TableRow key={`sk-${rowIdx}`}>
                      <TableCell padding="checkbox"><Skeleton variant="rectangular" width={14} height={14} sx={{ ml: 1.2, borderRadius: R.sm }} /></TableCell>
                      <TableCell><Skeleton variant="text" width={18} /></TableCell>
                      {columns.map((column) => (
                        <TableCell key={column.key}>
                          {column.key === "student" ? (
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Skeleton variant="rectangular" width={28} height={28} sx={{ borderRadius: R.md }} />
                              <Box><Skeleton variant="text" width={90} /><Skeleton variant="text" width={50} sx={{ fontSize: 9 }} /></Box>
                            </Stack>
                          ) : <Skeleton variant="text" width={column.key === "print" ? 48 : 60} />}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : studentRows.length ? studentRows.map((record, index) => {
                  const rowAccent = ACC_LIST[index % ACC_LIST.length];
                  return (
                    <TableRow
                      key={record._id}
                      hover
                      selected={Boolean(selectedRows[record._id])}
                      sx={{
                        animation: `htRowIn .35s ${EASE} ${Math.min(index, 12) * 0.03}s both`,
                        opacity: studentsLoading ? 0.6 : 1,
                        transition: `background-color .2s ${EASE}, opacity .2s, box-shadow .2s`,
                        "&:nth-of-type(even)": { bgcolor: "#fafbff" },
                        "&:hover": { bgcolor: "#f0fdfa !important", boxShadow: `inset 3px 0 0 ${rowAccent.main}` },
                        "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "#eef2ff !important", boxShadow: `inset 3px 0 0 ${ACC.indigo.main}` },
                        "& .MuiTableCell-root": { fontSize: 11, py: 0.55, borderBottom: `1px solid ${C.line}` },
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Tooltip title={record.hasTicket ? "Select student" : "Select student; a ticket will be generated when printing"} arrow>
                          <span>
                            <Checkbox size="small" checked={Boolean(selectedRows[record._id])} onChange={() => toggleStudentSelection(record)} sx={{ color: C.lineStrong, "&.Mui-checked": { color: ACC.indigo.main } }} />
                          </span>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={{ color: C.faint, fontWeight: 700 }}>{page * rowsPerPage + index + 1}</TableCell>
                      {columns.map((column) => <TableCell key={column.key}>{renderCell(column, record, index)}</TableCell>)}
                    </TableRow>
                  );
                }) : (
                  <TableRow>
                    <TableCell colSpan={columns.length + 2} align="center" sx={{ py: 6, border: "none" }}>
                      <Box sx={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 0.5, animation: `htPop .4s ${EASE} both` }}>
                        <Box sx={{ width: 44, height: 44, display: "grid", placeItems: "center", borderRadius: R.md, bgcolor: ACC.indigo.soft, border: `1px solid ${ACC.indigo.border}` }}>
                          <SearchOff sx={{ fontSize: 23, color: ACC.indigo.main }} />
                        </Box>
                        <Typography sx={{ fontSize: 12, fontWeight: 700, color: C.ink }}>No students found</Typography>
                        <Typography sx={{ fontSize: 10.5, color: C.muted }}>Filters ya search change karke dobara try karo.</Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component="div"
            count={totalStudents}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[10, 25, 50, 100]}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            onRowsPerPageChange={(event) => { selectionTokenRef.current += 1; setRowsPerPage(Number(event.target.value)); setPage(0); setSelectedRows({}); }}
            sx={{
              borderTop: `1px solid ${C.line}`, background: "linear-gradient(90deg,#f8fafc,#eef2ff)",
              "& .MuiTablePagination-toolbar": { minHeight: 40 },
              "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows, & .MuiTablePagination-select": { fontSize: 11 },
              "& .MuiTablePagination-actions .MuiIconButton-root": { transition: `all .2s ${EASE}`, color: ACC.indigo.main, "&:hover": { bgcolor: ACC.indigo.soft, transform: "scale(1.1)" }, "&.Mui-disabled": { color: C.lineStrong } },
            }}
          />
        </Box>
      </ExamPageShell>

      {/* generate dialog */}
      <Dialog open={genOpen} onClose={() => setGenOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} TransitionComponent={dialogTransition} transitionDuration={280} PaperProps={dialogPaper}>
        <DialogTitle sx={dialogTitleSx(ACC.teal)}>Generate Hall Tickets</DialogTitle>
        <DialogContent dividers>
          {genError ? <Alert severity="error" sx={{ mb: 1.5, fontSize: 11.5, borderRadius: R.md }}>{genError}</Alert> : null}
          <Grid container spacing={1.75} sx={{ mt: 0.2 }}>
            {genForm.studentIds?.length ? (
              <Grid item xs={12}><Alert severity="info" sx={{ fontSize: 11.5, borderRadius: R.md }}>Generating tickets for {genForm.studentIds.length} selected student(s).</Alert></Grid>
            ) : null}
            {!genForm.studentIds?.length ? <>
            <Sel
              label="Select Class *"
              required
              value={genForm.classId}
              onChange={(value) => {
                const selected = classOptions.find((option) => option.value === value);
                setGenForm((current) => ({ ...current, classId: value, className: selected?.label || "" }));
              }}
              options={classOptions}
              xs={6}
            />
            <Sel label="Select Section" value={genForm.section} onChange={setGen("section")} options={optionList("sections")} xs={6} />
            </> : null}
            {genForm.studentIds?.length ? (
              <Sel
                label="Exam System *"
                required
                value={genForm.examSystemId || ""}
                onChange={(value) => {
                  const selectedSystem = optionList("examSystems").find((system) => system.value === value);
                  setGenForm((current) => ({
                    ...current,
                    examSystemId: value,
                    examScheduleId: "",
                    examName: selectedSystem?.name || "",
                    session: selectedSystem?.session || current.session || "",
                    selectedSubjects: (selectedSystem?.subjects || []).map((subject) => subject.subjectName).filter(Boolean),
                  }));
                }}
                options={optionList("examSystems")}
                xs={12}
              />
            ) : null}
            {!genForm.studentIds?.length ? <>
            <Grid item xs={12} sm={6}><FSelectStandalone label="Select Exam Type / Exam Name *" required value={genForm.examName} onChange={setGen("examName")} options={examOptions} /></Grid>
            <Grid item xs={12} sm={6}><FSelectStandalone label="Exam Subject" value={genForm.examSubject} onChange={setGen("examSubject")} options={optionList("subjects")} /></Grid>
            <Sel label="Session" value={genForm.session} onChange={setGen("session")} options={optionList("sessions")} xs={6} />
            <Grid item xs={12}>
              <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: ACC.violet.main, textTransform: "uppercase", mb: 0.5, letterSpacing: 0.4 }}>Exam Subjects (leave unselected for all)</Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {optionList("subjects").map((subject, i) => {
                  const selectedSubjects = genForm.selectedSubjects || [];
                  const a = ACC_LIST[i % ACC_LIST.length];
                  const checked = selectedSubjects.includes(subject.value);
                  return (
                    <FormControlLabel
                      key={subject.value}
                      sx={{
                        m: 0, pr: 1, border: `1px solid ${checked ? a.main : C.line}`, borderRadius: R.md, bgcolor: checked ? a.soft : "#fff",
                        transition: `all .2s ${EASE}`, "&:hover": { borderColor: a.main, bgcolor: a.soft },
                      }}
                      control={<Checkbox size="small" sx={{ color: C.faint, "&.Mui-checked": { color: a.main } }} checked={checked} onChange={(event) => {
                        const nextSubjects = event.target.checked
                          ? [...selectedSubjects, subject.value]
                          : selectedSubjects.filter((value) => value !== subject.value);
                        setGen("selectedSubjects")(nextSubjects);
                      }} />}
                      label={<Typography sx={{ fontSize: 11, color: checked ? a.dark : C.ink, fontWeight: checked ? 700 : 500 }}>{subject.label}</Typography>}
                    />
                  );
                })}
              </Stack>
            </Grid>
            </> : null}
            <Sel
              label="Exam Schedule (optional — uses that class's schedule)"
              value={genForm.examScheduleId || ""}
              onChange={(value) => {
                const picked = (schedules || []).find((s) => String(s._id) === String(value));
                setGenForm((current) => ({
                  ...current,
                  examScheduleId: value,
                  examName: picked?.examName || current.examName,
                  session: picked?.session || current.session || "",
                }));
              }}
              options={scheduleOptions}
              xs={12}
            />
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.25, borderTop: `1px solid ${C.line}`, bgcolor: C.surface }}>
          <Button size="small" onClick={() => setGenOpen(false)} sx={{ ...btnBase, color: C.muted }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation disabled={genSaving} onClick={runGenerate} sx={primaryBtn}>
            {genSaving ? "Generating…" : "Generate"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* print settings dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile} TransitionComponent={dialogTransition} transitionDuration={280} PaperProps={dialogPaper}>
        <DialogTitle sx={dialogTitleSx(ACC.violet)}>Hall Ticket Print Settings</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 1.5, fontSize: 11, color: C.muted }}>
            Choose the details to include on every printed hall ticket. Settings are saved in this browser and apply to tickets already generated.
          </Typography>
          <Grid container spacing={0.75}>
            {PRINT_FIELD_OPTIONS.map(([key, label], i) => {
              const a = ACC_LIST[i % ACC_LIST.length];
              const checked = Boolean(printSettings[key]);
              return (
                <Grid item xs={6} sm={4} key={key}>
                  <FormControlLabel
                    sx={{
                      m: 0, width: "100%", border: `1px solid ${checked ? a.border : C.line}`, borderLeft: `3px solid ${checked ? a.main : C.lineStrong}`,
                      borderRadius: R.md, bgcolor: checked ? a.soft : "#fff", transition: `all .22s ${EASE}`,
                      "&:hover": { bgcolor: a.soft, borderColor: a.main, transform: "translateY(-1px)" },
                    }}
                    control={<Checkbox size="small" sx={{ color: C.faint, "&.Mui-checked": { color: a.main } }} checked={checked} onChange={(event) => setPrintSettings((current) => ({ ...current, [key]: event.target.checked }))} />}
                    label={<Typography sx={{ fontSize: 11, fontWeight: checked ? 700 : 500, color: checked ? a.dark : C.ink }}>{label}</Typography>}
                  />
                </Grid>
              );
            })}
            <Grid item xs={12} sx={{ mt: 0.5 }}>
              <TextField
                fullWidth
                size="small"
                label="Additional note"
                multiline
                minRows={2}
                value={printSettings.note || ""}
                onChange={(event) => setPrintSettings((current) => ({ ...current, note: event.target.value }))}
                sx={fieldSx}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth size="small" label="Hall tickets per page" value={printSettings.ticketsPerPage} onChange={(event) => setPrintSettings((current) => ({ ...current, ticketsPerPage: Number(event.target.value) }))} sx={fieldSx}>
                {[1, 2, 3].map((count) => <MenuItem key={count} value={count} sx={{ fontSize: 11.5 }}>{count}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth size="small" label="Seating" value={printSettings.seating || ""} onChange={(event) => setPrintSettings((current) => ({ ...current, seating: event.target.value }))} sx={fieldSx}>
                <MenuItem value="" sx={{ fontSize: 11.5, color: C.faint }}>Auto (from schedule)</MenuItem>
                {["1st", "2nd", "3rd", "4th"].map((seat) => <MenuItem key={seat} value={seat} sx={{ fontSize: 11.5 }}>{seat} Seating</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.25, borderTop: `1px solid ${C.line}`, bgcolor: C.surface }}>
          <Button size="small" onClick={() => setPrintSettings(DEFAULT_PRINT_SETTINGS)} sx={{ ...btnBase, color: ACC.rose.dark }}>Restore Defaults</Button>
          <Button size="small" variant="contained" disableElevation onClick={() => setSettingsOpen(false)} sx={primaryBtn}>Done</Button>
        </DialogActions>
      </Dialog>

      {/* admit card preview + print */}
      <Dialog open={Boolean(printRecords.length)} onClose={() => setPrintRecords([])} maxWidth="md" fullWidth fullScreen={isMobile} TransitionComponent={dialogTransition} transitionDuration={300} PaperProps={dialogPaper}>
        <DialogTitle className="no-print" sx={{ ...dialogTitleSx(ACC.indigo), display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {printMode === "seating" ? "Seating List" : printRecords.length === 1 ? `Admit Card — ${printRecords[0]?.studentName}` : `Print ${printRecords.length} Hall Tickets`}
          <IconButton size="small" onClick={() => setPrintRecords([])} sx={{ color: C.muted, transition: `all .25s ${EASE}`, "&:hover": { color: ACC.rose.main, bgcolor: ACC.rose.soft, transform: "rotate(90deg)" } }}><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 1, md: 2 }, background: "linear-gradient(180deg,#f8fafc,#eef2ff)" }}>
          <Box ref={printContentRef}>
          {printMode === "seating" ? (
            <Box className="print-page ht-print-page ht-print-seating" sx={{ height: "auto !important", overflow: "visible !important", pageBreakAfter: "auto" }}>
              <Box className="print-area" sx={{ height: "auto !important", maxHeight: "none !important", bgcolor: "#fff", border: "2.5px solid #1e3a8a", borderRadius: "6px", p: "3px", boxShadow: "0 8px 24px rgba(15,23,42,.1)", animation: `htPop .4s ${EASE} both` }}>
                <Box sx={{ border: "1.5px solid #f59e0b", borderRadius: "4px", p: 1.8 }}>
                  <Box
                    sx={{
                      background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0d9488 100%)",
                      color: "#fff",
                      borderRadius: "5px 5px 0 0",
                      px: 2,
                      py: 1.2,
                      display: "grid",
                      gridTemplateColumns: "52px 1fr 52px",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Box>
                      {schoolInfo.logo ? (
                        <Box sx={{ width: 46, height: 46, borderRadius: "50%", bgcolor: "#fff", p: 0.35, border: "2px solid #f59e0b", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Box component="img" src={schoolInfo.logo} alt="" sx={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "50%" }} />
                        </Box>
                      ) : null}
                    </Box>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography sx={{ fontSize: 16.5, fontWeight: 800, color: "#fff", textTransform: "uppercase", letterSpacing: 0.6 }}>{schoolInfo.name}</Typography>
                      {schoolInfo.address ? <Typography sx={{ fontSize: 9.8, color: "#e0f2fe", mt: 0.2 }}>{schoolInfo.address}</Typography> : null}
                    </Box>
                    <Box />
                  </Box>
                  <Box
                    sx={{
                      borderTop: "3px solid #f59e0b",
                      background: "linear-gradient(90deg, #eff6ff 0%, #f5f3ff 50%, #f0fdfa 100%)",
                      borderBottom: "1px solid #bfdbfe",
                      borderRadius: "0 0 5px 5px",
                      py: 0.75,
                      px: 1.5,
                      mb: 1.5,
                      textAlign: "center",
                    }}
                  >
                    <Box component="span" sx={{ display: "inline-block", background: "linear-gradient(90deg, #1e3a8a, #4f46e5, #0d9488)", color: "#fff", px: 2, py: 0.3, borderRadius: "12px", fontSize: 10.5, fontWeight: 800, letterSpacing: 1.1, textTransform: "uppercase" }}>
                      {printRecords[0]?.examName || "Examination"} — Seating List
                    </Box>
                    <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#334155", mt: 0.4 }}>
                      Total Students: <Box component="span" sx={{ color: "#1d4ed8" }}>{printRecords.length}</Box>
                    </Typography>
                  </Box>
                  <Table size="small" sx={{ borderCollapse: "collapse" }}>
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#1e3a8a" }}>
                        {["S.No.", "Student", "Class", "Section", "Admission No.", "Roll No.", "Seating", "Hall Ticket No."].map((label) => (
                          <TableCell key={label} sx={{ fontSize: 9.5, fontWeight: 700, color: "#fff", bgcolor: "#1e3a8a", border: "1px solid #3b82f6", py: 0.7, px: 0.8, textAlign: label === "Student" ? "left" : "center", textTransform: "uppercase" }}>
                            {label}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {printRecords.map((record, index) => (
                        <TableRow key={record._id || `${record.admissionNo}-${index}`} sx={{ bgcolor: index % 2 ? "#f0f9ff" : "#fff" }}>
                          {[index + 1, record.studentName || "-", classLabel(record), record.section || "-", record.admissionNo || "-", record.rollNumber || "-", record.seating || "-", record.hallTicketNo || "-"].map((value, cellIndex) => (
                            <TableCell
                              key={cellIndex}
                              sx={{
                                fontSize: 10,
                                border: "1px solid #cbd5e1",
                                py: 0.55,
                                px: 0.8,
                                textAlign: cellIndex === 1 ? "left" : "center",
                                fontWeight: cellIndex === 1 || cellIndex === 7 ? 700 : 500,
                                color: cellIndex === 0 ? "#4f46e5" : cellIndex === 7 ? "#0f766e" : "#0f172a",
                              }}
                            >
                              {value}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6, mt: 4.5, px: 4 }}>
                    <Box sx={{ textAlign: "center", borderTop: "1.5px solid #4f46e5", pt: 0.5 }}>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#0f172a" }}>Exam Incharge</Typography>
                    </Box>
                    <Box sx={{ textAlign: "center", borderTop: "1.5px solid #0d9488", pt: 0.5 }}>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#0f172a" }}>Principal</Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          ) : ticketPages.map((ticketPage, pageIndex) => (
            <Box
              className={`print-page ht-print-page${ticketPage.length > 1 ? " ht-print-page-multi" : ""}`}
              key={pageIndex}
              sx={{
                display: "grid",
                gridTemplateRows: `repeat(${ticketPage.length}, minmax(0, 1fr))`,
                gap: "4mm",
                mb: 1.5,
                pageBreakAfter: pageIndex < ticketPages.length - 1 ? "always" : "auto",
                breakAfter: pageIndex < ticketPages.length - 1 ? "page" : "auto",
              }}
            >
              {ticketPage.map((record) => (
                <AdmitCard
                  key={record._id || record.hallTicketNo}
                  rec={{ ...record, className: classLabel(record) }}
                  schoolInfo={schoolInfo}
                  compact={ticketPage.length > 1}
                />
              ))}
            </Box>
          ))}
          </Box>
        </DialogContent>
        <DialogActions className="no-print" sx={{ px: 2.5, py: 1.25, borderTop: `1px solid ${C.line}`, bgcolor: C.surface }}>
          <Button size="small" onClick={() => setPrintRecords([])} sx={{ ...btnBase, color: C.muted }}>Close</Button>
          <Button size="small" variant="contained" disableElevation startIcon={<Print sx={{ fontSize: 14 }} />} onClick={handlePrintHallTickets} sx={solidBtn(ACC.indigo)}>Print</Button>
        </DialogActions>
      </Dialog>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}