import React, { useEffect, useState } from "react";
import {
  Alert, Box, LinearProgress, MenuItem, Snackbar, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTimetableNotice, fetchActiveTimetable, fetchActiveTimetableOptions,
} from "../../../state/timetableSlice";

const COLORS = ["#4f46e5", "#0d9488", "#db2777", "#d97706", "#2563eb", "#7c3aed", "#059669", "#dc2626"];
const R = "3px";

export default function ViewActiveTimetable() {
  const dispatch = useDispatch();
  const { options, activeTimetable, activeTimetableLoading, error } =
    useSelector((state) => state.timetable || {});
  const classes = options?.classes || [];
  const sections = options?.sections || [];

  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");

  useEffect(() => { dispatch(fetchActiveTimetableOptions()); }, [dispatch]);
  useEffect(() => {
    if (classId && sectionId) dispatch(fetchActiveTimetable({ classId, sectionId }));
  }, [dispatch, classId, sectionId]);

  const selected = Boolean(classId && sectionId);
  const days = activeTimetable?.workingDays || [];
  const periods = Array.from({ length: activeTimetable?.periodsCount || 0 }, (_, i) => i + 1);
  const slots = activeTimetable?.slots || [];
  const today = new Date().toLocaleDateString("en-US", { weekday: "short" }).toLowerCase();
  const isToday = (day) => String(day).toLowerCase().startsWith(today);

  const subjectOf = (s) => String(s.subjectName || s.subject || "-");
  const subjects = [...new Set(slots.map(subjectOf))];
  const colorOf = (name) => COLORS[subjects.indexOf(name) % COLORS.length];
  const findSlot = (day, period) =>
    slots.find((s) => String(s.day || "").toLowerCase() === String(day).toLowerCase() &&
      Number(s.period || s.periodNumber) === period);

  const picker = (label, value, onChange, list, textKey, color) => (
    <TextField select fullWidth size="small" label={label} value={value}
      onChange={(e) => onChange(e.target.value)}
      sx={{ "& .MuiOutlinedInput-root": { borderRadius: R, fontSize: 12.5, bgcolor: `${color}0d` },
        "& fieldset": { borderColor: `${color}66` }, "& label": { fontSize: 12.5 } }}>
      {!list.length && <MenuItem disabled sx={{ fontSize: 12.5 }}>No options available</MenuItem>}
      {list.map((item) => <MenuItem key={item._id} value={item._id} sx={{ fontSize: 12.5 }}>{item[textKey]}</MenuItem>)}
    </TextField>
  );

  const message = (text, color) => (
    <Box sx={{ py: 5, px: 2, textAlign: "center", border: `1px dashed ${color}88`, bgcolor: `${color}0d`, borderRadius: R }}>
      <Typography sx={{ fontSize: 12.5, color }}>{text}</Typography>
    </Box>
  );

  const notice = () => dispatch(clearTimetableNotice());

  let content;
  if (!selected) content = message("Choose a class and section to view the timetable.", "#4f46e5");
  else if (activeTimetableLoading) content = <LinearProgress />;
  else if (activeTimetable && !activeTimetable.found)
    content = message(activeTimetable.message || "No timetable configuration found for this class in this session.", "#dc2626");
  else if (!days.length || !periods.length)
    content = message("This timetable has no days or periods yet. Check its configuration.", "#d97706");
  else content = (
    <>
      <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.75} sx={{ mb: 1.5 }}>
        {subjects.map((name) => (
          <Box key={name} sx={{ px: 1, py: 0.3, fontSize: 11.5, fontWeight: 600, borderRadius: R, color: "#fff", bgcolor: colorOf(name) }}>
            {name} ({slots.filter((s) => subjectOf(s) === name).length})
          </Box>
        ))}
      </Stack>
      <TableContainer sx={{ maxHeight: "65vh", border: "1px solid #e4e6f1", borderRadius: R }}>
        <Table size="small" stickyHeader sx={{ minWidth: 720, tableLayout: "fixed", "& td, & th": { border: "1px solid #eef0f6", p: 0.75 } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 76, bgcolor: "#1e1b4b", color: "#fff", fontSize: 12 }}>Period</TableCell>
              {days.map((day, i) => (
                <TableCell key={day} align="center"
                  sx={{ bgcolor: COLORS[i % COLORS.length], color: "#fff", fontSize: 12, fontWeight: 700 }}>
                  {day}{isToday(day) ? " (today)" : ""}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {periods.map((p) => (
              <TableRow key={p}>
                <TableCell sx={{ fontSize: 12, fontWeight: 700, color: "#3730a3", bgcolor: "#eef2ff" }}>P{p}</TableCell>
                {days.map((day) => {
                  const slot = findSlot(day, p);
                  const color = slot && colorOf(subjectOf(slot));
                  return (
                    <TableCell key={day} sx={{ bgcolor: isToday(day) ? "#fffbeb" : "#fff" }}>
                      {slot ? (
                        <Box sx={{ p: 0.75, borderLeft: `3px solid ${color}`, bgcolor: `${color}14`, borderRadius: R,
                          transition: "background-color .2s", "&:hover": { bgcolor: `${color}2b` } }}>
                          <Typography sx={{ fontSize: 12, fontWeight: 700, color }}>{subjectOf(slot)}</Typography>
                          <Typography sx={{ fontSize: 11, color: "#475569" }}>{slot.teacherName || slot.teacher || ""}</Typography>
                        </Box>
                      ) : (
                        <Typography align="center" sx={{ fontSize: 11, color: "#94a3b8" }}>Free</Typography>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f5fb", minHeight: "calc(100vh - 64px)" }}>
      <Box sx={{ bgcolor: "#fff", border: "1px solid #e4e6f1", borderRadius: R, overflow: "hidden" }}>
        <Box sx={{ p: 2, color: "#fff", background: "linear-gradient(100deg,#0d9488,#2563eb,#7c3aed)" }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700 }}>Active Timetable</Typography>
          <Typography sx={{ fontSize: 12 }}>
            {selected && activeTimetable?.found && activeTimetable.configName
              ? `Config: ${activeTimetable.configName}` : "View one class and section at a time"}
          </Typography>
        </Box>
        <Box sx={{ p: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
            {picker("Class", classId, setClassId, classes, "class_text", "#2563eb")}
            {picker("Section", sectionId, setSectionId, sections, "name", "#7c3aed")}
          </Stack>
          {content}
        </Box>
      </Box>
      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={notice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="error" variant="filled" onClose={notice}>{error}</Alert>
      </Snackbar>
    </Box>
  );
}