import React, { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Dialog, DialogContent, Grid, IconButton, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Close, PictureAsPdf, Refresh, School, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useReactToPrint } from "react-to-print";
import { fetchProfileStudents, fetchStudentProfile } from "../../../state/studentProfileSlice";
import { accents, EmptyRow, ink, levelColors, lineColor, PageCard, rowIn, SelectField, StudentAvatar, TableWrap, TagChip, tagColor } from "./shared";

const levelWeight = { Class: 1, School: 2, City: 3, District: 4, State: 5, National: 6, International: 7 };

function StudentCV({ student, entries, eventTypes, schoolName }) {
  const verified = entries.filter((e) => e.status === "Verified");
  const byPillar = {};
  verified.forEach((e) => {
    const pillar = e.data?.pillarName || "General";
    if (!byPillar[pillar]) byPillar[pillar] = [];
    byPillar[pillar].push(e);
  });
  const score = verified.reduce((sum, e) => {
    const type = eventTypes.find((t) => t._id === e.data?.eventTypeId);
    return sum + (levelWeight[type?.data?.level] || levelWeight[e.data?.level] || 1);
  }, 0);
  const pillarCount = Object.keys(byPillar).length;
  const summary = [["Verified", verified.length, "#16a34a"], ["Pillars", pillarCount, "#0ea5e9"], ["CV Score", score, "#6366f1"]];

  return (
    <Box sx={{ color: ink, fontFamily: "inherit", bgcolor: "#fff", WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}>
      <Box sx={{ px: 4, py: 3.25, color: "#fff", background: "linear-gradient(120deg,#1e1b4b 0%,#312e81 45%,#0e7490 100%)" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
          <Box>
            <Typography sx={{ fontSize: "1.35rem", fontWeight: 800, letterSpacing: "-0.01em", color: "#fff" }}>{schoolName || "School"}</Typography>
            <Typography sx={{ fontSize: "0.7rem", letterSpacing: ".14em", textTransform: "uppercase", color: "rgba(255,255,255,.75)", mt: 0.5 }}>Student Curriculum Vitae</Typography>
          </Box>
          <Stack direction="row" alignItems="center" gap={1.5}>
            <Box sx={{ textAlign: "right" }}>
              <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>{student?.name}</Typography>
              <Typography sx={{ fontSize: "0.72rem", color: "rgba(255,255,255,.8)" }}>{[student?.className, student?.section].filter(Boolean).join("-")} · Adm No: {student?.admissionNo || "-"}</Typography>
            </Box>
            <StudentAvatar student={student} size={44} />
          </Stack>
        </Stack>
      </Box>
      <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#0ea5e9,#14b8a6,#f59e0b,#ec4899)" }} />
      <Box sx={{ p: 4 }}>
        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          {summary.map(([label, value, color]) => (
            <Grid item xs={4} key={label}>
              <Box sx={{ p: 1.5, borderRadius: 1.5, border: `1px solid ${alpha(color, 0.25)}`, borderLeft: `3px solid ${color}`, bgcolor: alpha(color, 0.06) }}>
                <Typography sx={{ fontSize: "1.3rem", fontWeight: 800, color, lineHeight: 1.1 }}>{value}</Typography>
                <Typography sx={{ fontSize: "0.68rem", color: "#667085", textTransform: "uppercase", letterSpacing: ".06em", mt: 0.5 }}>{label}</Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
        {pillarCount ? Object.entries(byPillar).map(([pillar, items]) => {
          const color = tagColor(pillar);
          return (
            <Box key={pillar} sx={{ mb: 2.5, breakInside: "avoid", pageBreakInside: "avoid" }}>
              <Stack direction="row" alignItems="center" gap={1} sx={{ pb: 0.75, mb: 0.5, borderBottom: `2px solid ${alpha(color, 0.35)}` }}>
                <Box sx={{ width: 9, height: 9, borderRadius: "2px", bgcolor: color }} />
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 700, color: ink, textTransform: "uppercase", letterSpacing: ".06em" }}>{pillar}</Typography>
                <Typography sx={{ fontSize: "0.7rem", color: "#667085" }}>({items.length})</Typography>
              </Stack>
              {items.map((e) => {
                const type = eventTypes.find((t) => t._id === e.data?.eventTypeId);
                const level = type?.data?.level;
                return (
                  <Stack key={e._id} direction="row" justifyContent="space-between" alignItems="center" gap={2} sx={{ py: 0.7, borderBottom: "1px dashed #e6e9f2" }}>
                    <Stack direction="row" alignItems="center" gap={1}>
                      <Typography variant="body2" sx={{ color: ink, fontWeight: 500 }}>{e.data?.eventName}</Typography>
                      {level && <TagChip label={level} color={levelColors[level]} />}
                    </Stack>
                    <Typography variant="caption" sx={{ color: "#667085", whiteSpace: "nowrap" }}>{e.data?.month} {e.createdAt ? `· ${new Date(e.createdAt).getFullYear()}` : ""}</Typography>
                  </Stack>
                );
              })}
            </Box>
          );
        }) : <Typography color="text.secondary" sx={{ py: 2 }}>No verified achievements yet.</Typography>}
        <Box sx={{ mt: 3, pt: 1.5, borderTop: `1px solid ${lineColor}` }}>
          <Typography variant="caption" color="text.secondary">Generated on {new Date().toLocaleDateString()} · Powered by Student Profile module</Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default function SchoolCV() {
  const dispatch = useDispatch();
  const { byResource, students, loading } = useSelector((state) => state.studentProfile);
  const user = useSelector((state) => state.login?.user);
  const schoolName = user?.school_name || "";
  const entries = byResource["entry"] || [];
  const eventTypes = byResource["event-type"] || [];
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [cvStudent, setCvStudent] = useState(null);
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({ contentRef: printRef });

  useEffect(() => {
    dispatch(fetchProfileStudents());
    dispatch(fetchStudentProfile({ resource: "entry" }));
    dispatch(fetchStudentProfile({ resource: "event-type" }));
  }, [dispatch]);

  const classOptions = useMemo(() => [...new Set(students.map((s) => s.className).filter(Boolean))], [students]);

  const filtered = useMemo(() => students.filter((s) => {
    if (classFilter && s.className !== classFilter) return false;
    if (search && !`${s.name} ${s.admissionNo} ${s.rollNumber}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [students, search, classFilter]);

  const entriesFor = (student) => entries.filter((e) => String(e.studentId || e.data?.studentId) === String(student.id));

  return (
    <PageCard
      title="School CV"
      subtitle="Download a student's CV in PDF — templates, achievements and certificates on any date"
      icon={School}
      accent={accents.schoolCv}
      actions={<>
        <TextField size="small" placeholder="Search student" value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} sx={{ minWidth: 220 }} />
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => { dispatch(fetchProfileStudents()); dispatch(fetchStudentProfile({ resource: "entry" })); }}>Refresh</Button>
      </>}
    >
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <SelectField size="small" label="Class" value={classFilter} onChange={(e) => setClassFilter(e.target.value)} sx={{ minWidth: 180 }}>
          <MenuItem value="">All classes</MenuItem>
          {classOptions.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </SelectField>
      </Stack>
      <TableWrap loading={loading}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Username</TableCell><TableCell>Class</TableCell><TableCell>Name</TableCell><TableCell>Verified</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {filtered.length ? filtered.map((student, index) => {
              const verifiedCount = entriesFor(student).filter((e) => e.status === "Verified").length;
              return (
                <TableRow key={student.id} hover sx={rowIn(index)}>
                  <TableCell sx={{ color: "text.secondary" }}>{student.admissionNo || student.rollNumber || "-"}</TableCell>
                  <TableCell>{[student.className, student.section].filter(Boolean).join("-") || "-"}</TableCell>
                  <TableCell><Stack direction="row" spacing={1.25} alignItems="center"><StudentAvatar student={student} size={30} /><Typography variant="body2" fontWeight={600} sx={{ color: "text.primary" }}>{student.name}</Typography></Stack></TableCell>
                  <TableCell><TagChip label={String(verifiedCount)} color={verifiedCount ? "#16a34a" : "#94a3b8"} /></TableCell>
                  <TableCell align="right"><Button size="small" variant="outlined" startIcon={<PictureAsPdf />} onClick={() => setCvStudent(student)}>Open CV</Button></TableCell>
                </TableRow>
              );
            }) : <EmptyRow colSpan={5} message="No students found" />}
          </TableBody>
        </Table>
      </TableWrap>
      <Dialog open={!!cvStudent} onClose={() => setCvStudent(null)} fullWidth maxWidth="md">
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 0.75, borderBottom: `1px solid ${lineColor}`, bgcolor: "#fafbfe" }}>
          <Typography variant="subtitle1">CV Preview</Typography>
          <Tooltip title="Close"><IconButton size="small" onClick={() => setCvStudent(null)} aria-label="Close"><Close fontSize="small" /></IconButton></Tooltip>
        </Stack>
        <DialogContent sx={{ p: 0 }}>
          <Box ref={printRef}>
            {cvStudent && <StudentCV student={cvStudent} entries={entriesFor(cvStudent)} eventTypes={eventTypes} schoolName={schoolName} />}
          </Box>
          <Stack direction="row" justifyContent="center" spacing={1} sx={{ py: 2, borderTop: `1px solid ${lineColor}`, bgcolor: "#fafbfe" }}>
            <Button variant="contained" startIcon={<PictureAsPdf />} onClick={handlePrint}>Download / Print CV</Button>
            <Button onClick={() => setCvStudent(null)}>Close</Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </PageCard>
  );
}
