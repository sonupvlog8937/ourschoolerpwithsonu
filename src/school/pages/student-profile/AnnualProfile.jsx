import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Card, CardContent, Divider, Grid, LinearProgress, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";
import { Refresh, ShowChart, TrendingUp } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { fetchProfileStudents, fetchStudentProfile } from "../../../state/studentProfileSlice";
import { accents, EmptyRow, fadeUp, findStudent, lineColor, PageCard, rowIn, SelectField, SnoCell, StatusChip, StudentAvatar, TableWrap, TagChip, tagColor } from "./shared";

function AnimatedBar({ value, color }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setShown(value), 150);
    return () => clearTimeout(timer);
  }, [value]);
  return (
    <LinearProgress
      variant="determinate"
      value={shown}
      sx={{ mt: 1.75, height: 6, borderRadius: "3px", bgcolor: alpha(color, 0.12), "& .MuiLinearProgress-bar": { borderRadius: "3px", background: `linear-gradient(90deg,${color},${lighten(color, 0.3)})`, transition: "transform 1.1s cubic-bezier(.2,.8,.2,1)" } }}
    />
  );
}

export default function AnnualProfile() {
  const dispatch = useDispatch();
  const { byResource, students, loading } = useSelector((state) => state.studentProfile);
  const entries = byResource["entry"] || [];
  const [studentId, setStudentId] = useState("");

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "entry" }));
    dispatch(fetchProfileStudents());
  }, [dispatch]);

  // Group entries per student
  const perStudent = useMemo(() => {
    const map = {};
    entries.forEach((record) => {
      const key = record.studentId || record.data?.studentId || record.data?.studentName || "unknown";
      if (!map[key]) map[key] = { student: findStudent(students, record), entries: [] };
      map[key].entries.push(record);
    });
    return Object.values(map);
  }, [entries, students]);

  const selected = studentId ? perStudent.find((p) => String(p.student?.id || p.entries[0]?.data?.studentId) === String(studentId)) : perStudent[0];

  const pillarStats = useMemo(() => {
    if (!selected) return [];
    const map = {};
    selected.entries.forEach((record) => {
      const pillar = record.data?.pillarName || "General";
      if (!map[pillar]) map[pillar] = { pillar, total: 0, verified: 0, pending: 0 };
      map[pillar].total += 1;
      if (record.status === "Verified") map[pillar].verified += 1;
      else map[pillar].pending += 1;
    });
    return Object.values(map).map((p) => ({ ...p, progress: p.total ? Math.round((p.verified / p.total) * 100) : 0 }));
  }, [selected]);

  const totals = pillarStats.reduce((acc, p) => ({ entries: acc.entries + p.total, verified: acc.verified + p.verified }), { entries: 0, verified: 0 });
  const overall = totals.entries ? Math.round((totals.verified / totals.entries) * 100) : 0;

  return (
    <PageCard
      title="Annual Profile"
      subtitle="Pillar-wise progress and year-by-year student growth tracking"
      icon={ShowChart}
      accent={accents.annual}
      actions={<>
        <SelectField size="small" label="Student" value={studentId || (selected ? String(selected.student?.id || selected.entries[0]?.data?.studentId || "") : "")} onChange={(e) => setStudentId(e.target.value)} sx={{ minWidth: 260 }}>
          {perStudent.map((p) => {
            const id = p.student?.id || p.entries[0]?.data?.studentId || p.student?.name;
            return <MenuItem key={id} value={String(id)}>{p.student?.name || "Student"}{p.student?.className ? ` · ${p.student.className}` : ""}</MenuItem>;
          })}
        </SelectField>
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => { dispatch(fetchStudentProfile({ resource: "entry" })); dispatch(fetchProfileStudents()); }}>Refresh</Button>
      </>}
    >
      {!selected ? (
        <Stack alignItems="center" gap={1.25} sx={{ py: 8, color: "text.secondary", ...fadeUp() }}>
          <Box sx={{ width: 54, height: 54, display: "grid", placeItems: "center", borderRadius: "5px", bgcolor: "#f1f3fa", border: `1px dashed ${alpha("#8b95b3", 0.5)}` }}><TrendingUp sx={{ fontSize: 28, color: "#8b95b3" }} /></Box>
          <Typography variant="body1" color="text.secondary" align="center">No profile entries yet. Students build their annual profile by participating in events.</Typography>
        </Stack>
      ) : (
        <>
          <Card key={selected.student?.id || selected.student?.name} variant="outlined" sx={{ mb: 3, overflow: "hidden", position: "relative", background: `linear-gradient(120deg,${alpha("#6366f1", 0.07)} 0%,#fff 55%,${alpha("#14b8a6", 0.07)} 100%)`, ...fadeUp() }}>
            <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: "linear-gradient(180deg,#6366f1,#14b8a6,#f59e0b)" }} />
            <CardContent sx={{ pl: 3 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2.25} alignItems={{ sm: "center" }}>
                <StudentAvatar student={selected.student} size={60} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6">{selected.student?.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{[selected.student?.className, selected.student?.section].filter(Boolean).join("-") || "-"}{selected.student?.admissionNo ? ` · Adm No: ${selected.student.admissionNo}` : ""}</Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" rowGap={1}>
                  <TagChip label={`${totals.entries} Entries`} color="#6366f1" />
                  <TagChip label={`${totals.verified} Verified`} color="#16a34a" />
                  <TagChip label={`${overall}% Complete`} color="#ec4899" />
                </Stack>
              </Stack>
            </CardContent>
          </Card>
          <Grid container spacing={2}>
            {pillarStats.map((p, index) => {
              const color = tagColor(p.pillar);
              return (
                <Grid item xs={12} sm={6} md={4} key={p.pillar}>
                  <Card variant="outlined" sx={{ height: "100%", position: "relative", overflow: "hidden", transition: "transform .3s cubic-bezier(.2,.8,.2,1), box-shadow .3s cubic-bezier(.2,.8,.2,1), border-color .3s", ...fadeUp(index * 60), "&::before": { content: '""', position: "absolute", left: 0, right: 0, top: 0, height: 3, bgcolor: color }, "&:hover": { transform: "translateY(-3px)", borderColor: alpha(color, 0.4), boxShadow: `0 16px 30px -20px ${color}` } }}>
                    <CardContent sx={{ pt: 2.25 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" alignItems="center" gap={1}>
                          <Box sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: color }} />
                          <Typography sx={{ fontWeight: 700, fontSize: "0.78rem" }}>{p.pillar}</Typography>
                        </Stack>
                        <TagChip label={`${p.verified}/${p.total}`} color={p.progress === 100 ? "#16a34a" : color} />
                      </Stack>
                      <AnimatedBar value={p.progress} color={color} />
                      <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
                        <Typography variant="caption" color="text.secondary">{p.progress}% verified</Typography>
                        <Typography variant="caption" color="text.secondary">{p.pending} pending</Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
          <Divider sx={{ my: 3, borderColor: lineColor }} />
          <Typography variant="subtitle1" sx={{ mb: 1.25 }}>Entry History</Typography>
          <TableWrap loading={loading} key={selected.student?.id || selected.student?.name}>
            <Table size="small">
              <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Event</TableCell><TableCell>Pillar</TableCell><TableCell>Month</TableCell><TableCell>Status</TableCell><TableCell>Date</TableCell></TableRow></TableHead>
              <TableBody>
                {selected.entries.length ? [...selected.entries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((record, index) => (
                  <TableRow key={record._id} hover sx={rowIn(index)}>
                    <SnoCell n={index + 1} />
                    <TableCell>{record.data?.eventName || "-"}</TableCell>
                    <TableCell>{record.data?.pillarName ? <TagChip label={record.data.pillarName} color={tagColor(record.data.pillarName)} /> : "-"}</TableCell>
                    <TableCell>{record.data?.month || "-"}</TableCell>
                    <TableCell><StatusChip status={record.status || "Submitted"} /></TableCell>
                    <TableCell>{record.createdAt ? new Date(record.createdAt).toLocaleDateString() : "-"}</TableCell>
                  </TableRow>
                )) : <EmptyRow colSpan={6} message="No entries yet" />}
              </TableBody>
            </Table>
          </TableWrap>
        </>
      )}
    </PageCard>
  );
}
