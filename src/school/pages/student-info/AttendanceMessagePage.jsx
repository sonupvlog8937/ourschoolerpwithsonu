import React, { useState } from "react";
import {
  Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, TextField,
} from "@mui/material";
import { useDispatch } from "react-redux";
import {
  useStudentInfo, PageFrame, Panel, StatStrip, Tag, fieldSx, menuProps,
  btnSx, ghostBtnSx, tableSx, toneAt, fadeUp, R,
} from "./studentInfoShared";
import { fetchAttendanceMessage } from "../../../state/studentInfoSlice";

const STATUS_TONE = { Present: 2, Absent: 4 };

export default function AttendanceMessagePage() {
  const dispatch = useDispatch();
  const { classes } = useStudentInfo("attendance-message");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = () => {
    setLoading(true); setResult(null);
    dispatch(fetchAttendanceMessage({ date, classId: classId || undefined, section: section || undefined }))
      .unwrap().then(setResult).catch(() => {}).finally(() => setLoading(false));
  };

  return (
    <PageFrame
      maxWidth={1200} tone={1}
      title="Student Attendance Message"
      subtitle="P: Present, A: Absent, L: Late, HD: Half Day, HE: Holiday"
    >
      <Panel tone={1} title="Select date & class">
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ md: "center" }}>
          <TextField size="small" type="date" label="Date" value={date} sx={fieldSx}
            onChange={(e) => setDate(e.target.value)} InputLabelProps={{ shrink: true }} />
          <FormControl size="small" sx={{ ...fieldSx, minWidth: 170 }}>
            <InputLabel>Class</InputLabel>
            <Select label="Class" value={classId} onChange={(e) => setClassId(e.target.value)} MenuProps={menuProps}>
              <MenuItem value="">All Classes</MenuItem>
              {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField size="small" label="Section" value={section} onChange={(e) => setSection(e.target.value)} sx={{ ...fieldSx, width: 130 }} />
          <Button onClick={generate} disabled={loading || !date} sx={btnSx(0)}>
            {loading ? "Generating..." : "Generate"}
          </Button>
        </Stack>
      </Panel>

      {result && (
        <Box>
          <StatStrip items={[
            { label: "Total", value: result.total, tone: 0 },
            { label: "Present", value: result.present, tone: 2 },
            { label: "Absent", value: result.absent, tone: 4 },
          ]} />

          <Box sx={{ animation: `${fadeUp} .45s ease both` }}>
            <TextField fullWidth multiline minRows={6} value={result.message} InputProps={{ readOnly: true }} sx={fieldSx} />
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Button size="small" onClick={() => window.print()} sx={ghostBtnSx(0)}>Print</Button>
              <Button size="small" onClick={() => navigator.clipboard?.writeText(result.message)} sx={ghostBtnSx(3)}>Copy Message</Button>
            </Stack>
          </Box>

          <Box
            sx={{
              mt: 2, maxHeight: 320, overflow: "auto", border: "1px solid #e5e7eb", borderRadius: R,
              animation: `${fadeUp} .5s .1s ease both`,
            }}
          >
            <Table size="small" stickyHeader sx={tableSx}>
              <TableHead>
                <TableRow><TableCell>Roll</TableCell><TableCell>Name</TableCell><TableCell>Admission No</TableCell><TableCell>Class</TableCell><TableCell>Status</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {(result.students || []).map((s, i) => {
                  const t = toneAt(i);
                  const tone = STATUS_TONE[s.status] ?? 3;
                  return (
                    <TableRow
                      key={s.id}
                      sx={{
                        animation: `${fadeUp} .35s ease both`, animationDelay: `${Math.min(i, 12) * 30}ms`,
                        transition: "background .2s",
                        "& td:first-of-type": { borderLeft: `3px solid ${t.main}` },
                        "&:hover": { background: t.soft },
                      }}
                    >
                      <TableCell>{s.rollNumber || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#1e293b" }}>{s.name}</TableCell>
                      <TableCell>{s.admissionNo}</TableCell>
                      <TableCell><Tag text={[s.className, s.section].filter(Boolean).join("-")} /></TableCell>
                      <TableCell><Tag text={s.status} tone={tone} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        </Box>
      )}
    </PageFrame>
  );
}
