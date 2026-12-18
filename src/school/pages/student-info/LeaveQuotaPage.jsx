import React, { useState } from "react";
import {
  Autocomplete, Box, Button, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Typography,
} from "@mui/material";
import {
  useStudentInfo, stuLabel, RecordsTable, RecordDialog, PageFrame, Panel, SectionTitle, Tag,
  fieldSx, listboxProps, heroBtnSx, tableSx, tableWrapSx, toneAt, toneOf, fadeUp, popIn,
} from "./studentInfoShared";
import { createStudentInfo, deleteStudentInfo, fetchLeaveQuotaUsage } from "../../../state/studentInfoSlice";
import { useDispatch } from "react-redux";

const FIELDS = [
  { key: "leaveType", label: "Leave Type", options: ["Casual", "Sick", "Emergency", "Other"] },
  { key: "totalDays", label: "Total Days", type: "number" },
  { key: "academicYear", label: "Academic Year", placeholder: "e.g. 2026-2027" },
];

export default function LeaveQuotaPage() {
  const dispatch = useDispatch();
  const { records, loading, saving, students } = useStudentInfo("leave-quota");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [student, setStudent] = useState(null);
  const [usageStudent, setUsageStudent] = useState(null);
  const [usage, setUsage] = useState(null);
  const [input, setInput] = useState("");

  const save = () => {
    dispatch(createStudentInfo({ resource: "leave-quota", data: { ...form, student: student?._id } }));
    setOpen(false); setForm({}); setStudent(null);
  };

  const checkUsage = (s) => {
    setUsageStudent(s); setUsage(null);
    if (s) dispatch(fetchLeaveQuotaUsage(s._id)).unwrap().then(setUsage).catch(() => {});
  };

  const quotaForStudent = (sid) => records.filter((r) => String(r.student?._id || r.student) === String(sid));

  return (
    <>
      <PageFrame
        title="Student Leave Quota" subtitle="Set leave quotas and view usage per student" tone={3}
        actions={
          <Button onClick={() => { setForm({}); setStudent(null); setOpen(true); }} sx={heroBtnSx}>+ Set Quota</Button>
        }
      >
        <Panel tone={1} title="Check Leave Usage">
          <Autocomplete size="small" sx={{ ...fieldSx, maxWidth: 480 }} options={students}
            getOptionLabel={stuLabel} inputValue={input} onInputChange={(_, v) => setInput(v)}
            onChange={(_, v) => checkUsage(v)} ListboxProps={listboxProps}
            renderInput={(p) => <TextField {...p} label="Select student" />} />
          {usageStudent && usage && (
            <Box sx={{ mt: 2, animation: `${fadeUp} .4s ease both` }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0369a1", mb: 1 }}>{stuLabel(usageStudent)}</Typography>
              {Object.keys(usage).length === 0 ? (
                <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>No approved leaves found.</Typography>
              ) : (
                <Box sx={tableWrapSx}>
                  <Table size="small" sx={tableSx}>
                    <TableHead><TableRow><TableCell>Leave Type</TableCell><TableCell>Leaves</TableCell><TableCell>Days Used</TableCell></TableRow></TableHead>
                    <TableBody>
                      {Object.entries(usage).map(([t, u], i) => (
                        <TableRow
                          key={t}
                          sx={{
                            animation: `${fadeUp} .35s ${i * 0.06}s ease both`, transition: "background .2s",
                            "& td:first-of-type": { borderLeft: `3px solid ${toneOf(t).main}` },
                            "&:hover": { background: toneOf(t).soft },
                          }}
                        >
                          <TableCell><Tag text={t} /></TableCell>
                          <TableCell>{u.count}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{u.usedDays}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}
              {quotaForStudent(usageStudent._id).length > 0 && (
                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
                  {quotaForStudent(usageStudent._id).map((q, i) => (
                    <Box key={q._id} sx={{ animation: `${popIn} .3s ${i * 0.06}s ease both` }}>
                      <Tag
                        tone={i + 2}
                        text={`${q.data?.leaveType || "Quota"}: ${q.data?.totalDays ?? "-"} days (${q.data?.academicYear || ""})`}
                      />
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>
          )}
        </Panel>

        <SectionTitle tone={3}>All Quota Records</SectionTitle>
        <RecordsTable records={records} loading={loading}
          columns={[
            { key: "leaveType", render: (v) => <Tag text={v} /> },
            "totalDays",
            { key: "academicYear", render: (v) => v || "-" },
          ]}
          onDelete={(r) => dispatch(deleteStudentInfo({ resource: "leave-quota", id: r._id }))} />
      </PageFrame>

      <RecordDialog open={open} onClose={() => setOpen(false)} title="Set Leave Quota"
        fields={FIELDS} form={form} setForm={setForm}
        onSubmit={save} saving={saving} requireStudent
        selectedStudent={student} setSelectedStudent={setStudent} students={students} />
    </>
  );
}
