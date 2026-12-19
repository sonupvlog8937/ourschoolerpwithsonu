import React, { useEffect, useMemo, useState } from "react";
import { CommunicateShell, PageHeader, StatChips, FilterBar, ColorAvatar, EmptyState, accentFor } from "./communicateTheme";
import { alpha, darken } from "@mui/material/styles";
import { Box, Button, Card, CardContent, Chip, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { Cake, Refresh, Search, Send, Today } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { fetchProfileStudents } from "../../../state/studentProfileSlice";
import { sendCommunication, clearCommunicationNotice } from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const ACCENT = "#ec4899";
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function Birthday() {
  useDocumentTitle("Student Birthday");
  const dispatch = useDispatch();
  const students = useSelector((state) => state.studentProfile?.students || []);
  const { saving } = useSelector((state) => state.communication);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [search, setSearch] = useState("");

  useEffect(() => { dispatch(fetchProfileStudents()); }, [dispatch]);
  useEffect(() => () => dispatch(clearCommunicationNotice()), [dispatch]);

  const list = useMemo(() => students.filter((s) => {
    if (!s.dateOfBirth) return false;
    if (new Date(s.dateOfBirth).getMonth() + 1 !== month) return false;
    if (search && !(s.name || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => new Date(a.dateOfBirth).getDate() - new Date(b.dateOfBirth).getDate()), [students, month, search]);

  const now = new Date();
  const isToday = (s) => now.getMonth() + 1 === month && new Date(s.dateOfBirth).getDate() === now.getDate();
  const todayCount = list.filter(isToday).length;
  const withContact = list.filter((s) => s.mobileNumber || s.phone).length;

  const wish = (student) => dispatch(sendCommunication({ resource: "birthday", channel: "sms", recipients: [student.mobileNumber || student.phone || ""].filter(Boolean), message: `Happy Birthday ${student.name?.split(" ")[0] || ""}! Wishing you a wonderful day from our school family.`, title: "Birthday Wish" }));

  return (
    <CommunicateShell accent={ACCENT}>
      <Card sx={{ maxWidth: 1100, mx: "auto" }}>
        <CardContent sx={{ p: { xs: 1.5, md: 2 } }}>
          <PageHeader
            title="Student Birthday List" subtitle="Birthdays of students with contact numbers" accent={ACCENT} icon={Cake}
            actions={<Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchProfileStudents())}>Refresh</Button>}
          />
          <StatChips items={[{ label: `Birthdays in ${months[month - 1]}`, value: list.length, color: "#ec4899" }, { label: "Today", value: todayCount, color: "#f59e0b" }, { label: "With contact number", value: withContact, color: "#14b8a6" }]} />

          <FilterBar>
            <TextField select label="Month" value={month} onChange={(e) => setMonth(Number(e.target.value))} sx={{ minWidth: 160 }}>
              {months.map((m, i) => <MenuItem key={m} value={i + 1}>{m}</MenuItem>)}
            </TextField>
            <TextField placeholder="Search student" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 200 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: "#8b95b3" }} /></InputAdornment> }} />
            <Chip size="small" color="secondary" variant="outlined" label={`${list.length} birthdays`} sx={{ ml: "auto !important" }} />
          </FilterBar>

          <TableContainer sx={{ border: "1px solid #e8ebf4", borderRadius: "5px", bgcolor: "#fff", animation: "cmFadeUp .6s cubic-bezier(.22,1,.36,1) .2s backwards" }}>
            <Table size="small">
              <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Name</TableCell><TableCell>Class</TableCell><TableCell>Section</TableCell><TableCell>Admission No.</TableCell><TableCell>Roll No</TableCell><TableCell>Date of Birth</TableCell><TableCell>Contact</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
              <TableBody>
                {list.map((s, i) => {
                  const cc = accentFor(s.className);
                  return (
                    <TableRow key={s.id} hover sx={isToday(s) ? { backgroundColor: alpha("#f59e0b", 0.08) } : undefined}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <ColorAvatar name={s.name} src={s.photo} />
                          <Typography variant="body2" fontWeight={600}>{s.name}</Typography>
                          {isToday(s) && <Chip size="small" color="warning" label="🎂 Today" sx={{ height: 18 }} />}
                        </Stack>
                      </TableCell>
                      <TableCell>{s.className ? <Chip size="small" label={s.className} sx={{ bgcolor: alpha(cc, 0.12), color: darken(cc, 0.25), border: `1px solid ${alpha(cc, 0.3)}` }} /> : "-"}</TableCell>
                      <TableCell>{s.section || "-"}</TableCell>
                      <TableCell>{s.admissionNo || "-"}</TableCell>
                      <TableCell>{s.rollNumber || "-"}</TableCell>
                      <TableCell><Box component="span" sx={{ fontWeight: 600, color: ACCENT }}>{new Date(s.dateOfBirth).toLocaleDateString()}</Box></TableCell>
                      <TableCell>{s.mobileNumber || "-"}</TableCell>
                      <TableCell><Button size="small" variant="outlined" color="secondary" startIcon={<Send />} disabled={saving || !(s.mobileNumber || s.phone)} onClick={() => wish(s)}>Wish</Button></TableCell>
                    </TableRow>
                  );
                })}
                {!list.length && <TableRow><TableCell colSpan={9} sx={{ borderBottom: 0 }}><EmptyState icon={Cake} title="No birthdays this month" hint="Dusra month select karo." /></TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </CommunicateShell>
  );
}
