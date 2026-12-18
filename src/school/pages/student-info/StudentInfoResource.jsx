import React, { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Autocomplete, Box, Button, Card, CardContent, Checkbox, Chip,
  CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, FormControl, Grid, IconButton, InputLabel, MenuItem, Paper,
  Select, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Typography,
} from "@mui/material";
import { Add, Delete, Print, Refresh } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentInfoNotice, createStudentInfo, deleteStudentInfo,
  fetchStudentInfo, fetchStudentDropdown, fetchClassDropdown,
  fetchAttendanceMessage, promoteStudents, fetchLeavingCertificate,
  fetchLeaveQuotaUsage,
} from "../../../state/studentInfoSlice";

const TITLES = {
  passout: "Manage Passout Student",
  "leaving-certificate": "School Leaving / Transfer Certificate",
  dropout: "Manage Dropout Student",
  "dropout-passout": "Dropout / Passout Student",
  promote: "Promote Student",
  "attendance-message": "Student Attendance Message",
  remarks: "Student Remarks",
  performance: "Student Performance",
  "leave-quota": "Student Leave Quota",
  "additional-subjects": "Assign Additional / Optional Subjects",
};

// fields per resource shown in table + dialog (student fields come from join)
const FIELDS = {
  passout: ["reason", "passingDate", "tcNo"],
  "leaving-certificate": ["certificateNo", "issueDate", "reason", "tcNo"],
  dropout: ["reason", "dropoutDate", "lastAttendedClass"],
  "dropout-passout": ["type", "reason", "effectiveDate"],
  promote: ["fromClassName", "fromSection", "toClassName", "toSection"],
  "attendance-message": ["date", "className", "section"],
  remarks: ["remarkType", "remark", "remarkDate"],
  performance: ["examName", "subject", "marksObtained", "totalMarks", "grade", "examDate"],
  "leave-quota": ["leaveType", "totalDays", "academicYear"],
  "additional-subjects": ["subjectName", "assignedDate"],
};

const pretty = (v) => String(v).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
const stuLabel = (s) =>
  s ? `${s.firstName || ""} ${s.lastName || ""}`.trim() + ` (${s.admissionNo || s.rollNumber || ""})` : "";

const BASE_COLS = ["S.No", "Admission No", "Roll", "Student Name", "Class", "Section", "Father", "Contact"];

export default function StudentInfoResource({ fixedResource }) {
  const resource = fixedResource || "passout";
  const dispatch = useDispatch();
  const { records, loading, saving, error, success, students, classes, extra } =
    useSelector((state) => state.studentInfo);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [studentInput, setStudentInput] = useState("");
  const [studentOptions, setStudentOptions] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // attendance message state
  const [msgDate, setMsgDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [msgClass, setMsgClass] = useState("");
  const [msgSection, setMsgSection] = useState("");
  const [msgResult, setMsgResult] = useState(null);

  // promote state
  const [promoteRows, setPromoteRows] = useState([]);
  const [promoteToClass, setPromoteToClass] = useState("");
  const [promoteToSection, setPromoteToSection] = useState("");

  // leaving certificate state
  const [tcStudent, setTcStudent] = useState(null);
  const [tcData, setTcData] = useState(null);

  // leave quota state
  const [quotaStudent, setQuotaStudent] = useState(null);
  const [quotaUsage, setQuotaUsage] = useState(null);

  const list = FIELDS[resource] || [];
  const hasStudentPicker = resource !== "attendance-message";

  useEffect(() => {
    dispatch(fetchStudentInfo(resource));
    if (hasStudentPicker) dispatch(fetchStudentDropdown({ limit: 200 }));
    dispatch(fetchClassDropdown());
    setMsgResult(null); setTcData(null); setQuotaUsage(null);
    setPromoteRows([]); setSelectedStudent(null); setForm({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);

  // student search (server-side)
  useEffect(() => {
    if (!hasStudentPicker) return;
    const t = setTimeout(() => {
      dispatch(fetchStudentDropdown({ search: studentInput, limit: 20 }))
        .unwrap?.()
        .then?.(() => {});
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentInput]);

  const openAdd = () => { setForm({}); setSelectedStudent(null); setStudentInput(""); setOpen(true); };

  const openEdit = (row) => {
    setForm({ ...row.data, ...(row.student ? { student: row.student._id || row.student } : {}) });
    setSelectedStudent(row.student ? { _id: row.student._id || row.student, ...row.student } : null);
    setStudentInput(row.studentName || "");
    setOpen(true);
  };

  const save = () => {
    const payload = { ...form };
    if (selectedStudent?._id) payload.student = selectedStudent._id;
    dispatch(createStudentInfo({ resource, data: payload }));
    setOpen(false); setForm({}); setSelectedStudent(null);
  };

  /* ---------- Attendance message ---------- */
  const generateMessage = () => {
    dispatch(fetchAttendanceMessage({ date: msgDate, classId: msgClass || undefined, section: msgSection || undefined }))
      .unwrap()
      .then((data) => setMsgResult(data))
      .catch(() => {});
  };

  /* ---------- Leaving certificate ---------- */
  const loadCertificate = (student) => {
    setTcStudent(student);
    dispatch(fetchLeavingCertificate(student._id)).unwrap().then(setTcData).catch(() => {});
  };

  /* ---------- Leave quota ---------- */
  const checkQuota = (student) => {
    setQuotaStudent(student);
    dispatch(fetchLeaveQuotaUsage(student._id)).unwrap().then(setQuotaUsage).catch(() => {});
  };

  /* ---------- Promote ---------- */
  const togglePromote = (student) => {
    setPromoteRows((prev) =>
      prev.find((r) => r._id === student._id)
        ? prev.filter((r) => r._id !== student._id)
        : [...prev, student]
    );
  };
  const doPromote = () => {
    if (!promoteRows.length || !promoteToClass) return;
    const toClass = classes.find((c) => c.id === promoteToClass);
    dispatch(promoteStudents(promoteRows.map((s) => ({
      studentId: s._id,
      toClassId: promoteToClass,
      toClassName: toClass?.name || "",
      toSection: promoteToSection,
    })))).then(() => { setPromoteRows([]); dispatch(fetchStudentInfo(resource)); });
  };

  const tableCols = useMemo(() => [...BASE_COLS, ...list.map(pretty), "Action"], [list]);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, background: "#f3f5f9", minHeight: "calc(100vh - 64px)" }}>
      <Card sx={{ maxWidth: 1400, mx: "auto" }}>
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1}>
            <Typography variant="h6" color="error.main" fontWeight={700}>{TITLES[resource] || resource}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {resource !== "attendance-message" && resource !== "promote" && (
                <Button variant="contained" startIcon={<Add />} onClick={openAdd}>Add</Button>
              )}
              {resource === "promote" && (
                <Button variant="contained" color="success" disabled={!promoteRows.length || !promoteToClass || saving}
                  onClick={doPromote}>Promote {promoteRows.length || ""} Student(s)</Button>
              )}
              <Button startIcon={<Refresh />} onClick={() => dispatch(fetchStudentInfo(resource))}>Refresh</Button>
            </Stack>
          </Stack>
          <Divider sx={{ my: 2 }} />

          {/* ===== Attendance Message panel ===== */}
          {resource === "attendance-message" && (
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ md: "center" }}>
                <TextField size="small" type="date" label="Date" value={msgDate}
                  onChange={(e) => setMsgDate(e.target.value)} InputLabelProps={{ shrink: true }} />
                <FormControl size="small" sx={{ minWidth: 160 }}>
                  <InputLabel>Class</InputLabel>
                  <Select label="Class" value={msgClass} onChange={(e) => setMsgClass(e.target.value)}>
                    <MenuItem value="">All</MenuItem>
                    {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField size="small" label="Section" value={msgSection} onChange={(e) => setMsgSection(e.target.value)} sx={{ width: 120 }} />
                <Button variant="contained" onClick={generateMessage} disabled={loading}>Generate</Button>
              </Stack>
              {msgResult && (
                <Box sx={{ mt: 2 }}>
                  <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                    <Chip size="small" label={`Total: ${msgResult.total}`} />
                    <Chip size="small" color="success" label={`Present: ${msgResult.present}`} />
                    <Chip size="small" color="error" label={`Absent: ${msgResult.absent}`} />
                  </Stack>
                  <TextField fullWidth multiline minRows={8} value={msgResult.message} InputProps={{ readOnly: true }} />
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Button size="small" startIcon={<Print />} onClick={() => window.print()}>Print</Button>
                    <Button size="small" onClick={() => navigator.clipboard?.writeText(msgResult.message)}>Copy Message</Button>
                  </Stack>
                  <Table size="small" sx={{ mt: 2 }}>
                    <TableHead><TableRow><TableCell>Roll</TableCell><TableCell>Name</TableCell><TableCell>Admission No</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
                    <TableBody>
                      {(msgResult.students || []).map((s) => (
                        <TableRow key={s.id}>
                          <TableCell>{s.rollNumber || "-"}</TableCell>
                          <TableCell>{s.name}</TableCell>
                          <TableCell>{s.admissionNo}</TableCell>
                          <TableCell><Chip size="small" label={s.status} color={s.status === "Present" ? "success" : s.status === "Absent" ? "error" : "default"} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}
            </Paper>
          )}

          {/* ===== Promote panel ===== */}
          {resource === "promote" && (
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                Select students to promote → then choose target class/section
              </Typography>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ md: "center" }} sx={{ mb: 2 }}>
                <Autocomplete
                  size="small" sx={{ minWidth: 320, flex: 1 }}
                  options={students}
                  getOptionLabel={stuLabel}
                  inputValue={studentInput}
                  onInputChange={(_, v) => setStudentInput(v)}
                  onChange={(_, v) => {
                    if (v && !promoteRows.find((r) => r._id === v._id)) setPromoteRows((p) => [...p, v]);
                  }}
                  renderInput={(params) => <TextField {...params} label="Search & add student" />}
                />
                <FormControl size="small" sx={{ minWidth: 160 }}>
                  <InputLabel>To Class</InputLabel>
                  <Select label="To Class" value={promoteToClass} onChange={(e) => setPromoteToClass(e.target.value)}>
                    {classes.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField size="small" label="To Section" value={promoteToSection}
                  onChange={(e) => setPromoteToSection(e.target.value)} sx={{ width: 130 }} />
              </Stack>
              {promoteRows.length > 0 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {promoteRows.map((s) => (
                    <Chip key={s._id} label={stuLabel(s)} onDelete={() => togglePromote(s)} color="primary" variant="outlined" />
                  ))}
                </Stack>
              )}
            </Paper>
          )}

          {/* ===== Leaving certificate panel ===== */}
          {resource === "leaving-certificate" && (
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ md: "center" }}>
                <Autocomplete
                  size="small" sx={{ minWidth: 320, flex: 1 }}
                  options={students}
                  getOptionLabel={stuLabel}
                  onChange={(_, v) => v && loadCertificate(v)}
                  renderInput={(params) => <TextField {...params} label="Select student for TC" />}
                />
              </Stack>
              {tcStudent && (
                <Box sx={{ mt: 2, p: 2, border: "1px solid #ddd", borderRadius: 1 }}>
                  {!tcData ? <CircularProgress size={20} /> : (
                    <>
                      <Typography align="center" variant="h6" fontWeight={800}>{tcData.school?.name}</Typography>
                      <Typography align="center" variant="caption">{tcData.school?.address} {tcData.school?.city}</Typography>
                      <Divider sx={{ my: 1.5 }} />
                      <Typography align="center" fontWeight={700}>SCHOOL LEAVING / TRANSFER CERTIFICATE</Typography>
                      <Typography align="center" variant="caption">Certificate No: {tcData.certificateNo} | Date: {new Date(tcData.issueDate).toLocaleDateString()}</Typography>
                      <Divider sx={{ my: 1.5 }} />
                      <Typography>Certifies that <b>{tcData.student?.name}</b> (Admission No: {tcData.student?.admissionNo},
                        {" "}Class: {tcData.student?.className}-{tcData.student?.section}) was a bona fide student of this institution
                        {tcData.student?.admissionDate ? ` from ${new Date(tcData.student.admissionDate).toLocaleDateString()}` : ""}.</Typography>
                      <Typography sx={{ mt: 1 }}>Date of Birth: {tcData.student?.dateOfBirth ? new Date(tcData.student.dateOfBirth).toLocaleDateString() : "-"} | Gender: {tcData.student?.gender || "-"}</Typography>
                      <Typography sx={{ mt: 2 }}>This is issued on request for record purposes.</Typography>
                      <Stack direction="row" justifyContent="space-between" sx={{ mt: 6 }}>
                        <Typography variant="caption">Class Teacher</Typography>
                        <Typography variant="caption">Principal</Typography>
                      </Stack>
                      <Button size="small" startIcon={<Print />} sx={{ mt: 1 }} onClick={() => window.print()}>Print Certificate</Button>
                    </>
                  )}
                </Box>
              )}
            </Paper>
          )}

          {/* ===== Leave quota panel ===== */}
          {resource === "leave-quota" && (
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
              <Autocomplete
                size="small" sx={{ minWidth: 320, maxWidth: 480 }}
                options={students}
                getOptionLabel={stuLabel}
                onChange={(_, v) => v && checkQuota(v)}
                renderInput={(params) => <TextField {...params} label="Select student to view leave usage" />}
              />
              {quotaStudent && quotaUsage && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                    Leave usage — {stuLabel(quotaStudent)}
                  </Typography>
                  {Object.keys(quotaUsage).length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No approved leaves found for this student.</Typography>
                  ) : (
                    <Table size="small">
                      <TableHead><TableRow><TableCell>Leave Type</TableCell><TableCell>Leaves Taken</TableCell><TableCell>Days Used</TableCell></TableRow></TableHead>
                      <TableBody>
                        {Object.entries(quotaUsage).map(([type, u]) => (
                          <TableRow key={type}>
                            <TableCell>{type}</TableCell>
                            <TableCell>{u.count}</TableCell>
                            <TableCell>{u.usedDays}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </Box>
              )}
            </Paper>
          )}

          {/* ===== Records table ===== */}
          {resource !== "attendance-message" && (
            <>
              {loading ? (
                <Box sx={{ display: "grid", placeItems: "center", minHeight: 220 }}><CircularProgress /></Box>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {resource === "promote" && <TableCell padding="checkbox" />}
                      {tableCols.map((c) => <TableCell key={c}>{c}</TableCell>)}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {records.length === 0 ? (
                      <TableRow><TableCell colSpan={tableCols.length + 1} align="center" sx={{ py: 8, color: "text.secondary" }}>No Data</TableCell></TableRow>
                    ) : records.map((r, i) => (
                      <TableRow key={r._id} hover>
                        {resource === "promote" && (
                          <TableCell padding="checkbox">
                            <Checkbox checked={!!promoteRows.find((x) => x._id === (r.student?._id || r.student))}
                              onChange={() => togglePromote({ _id: r.student?._id || r.student, ...r.student, admissionNo: r.admissionNo, firstName: r.student?.firstName, lastName: r.student?.lastName })} />
                          </TableCell>
                        )}
                        <TableCell>{i + 1}</TableCell>
                        <TableCell>{r.admissionNo || "-"}</TableCell>
                        <TableCell>{r.rollNo || "-"}</TableCell>
                        <TableCell>{r.studentName || r.data?.studentName || "-"}</TableCell>
                        <TableCell>{r.className || "-"}</TableCell>
                        <TableCell>{r.section || "-"}</TableCell>
                        <TableCell>{r.fatherName || "-"}</TableCell>
                        <TableCell>{r.contactNo || "-"}</TableCell>
                        {list.map((f) => <TableCell key={f}>{String(r.data?.[f] ?? r[f] ?? "-")}</TableCell>)}
                        <TableCell>
                          <IconButton size="small" color="error" onClick={() => dispatch(deleteStudentInfo({ resource, id: r._id }))}><Delete fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{TITLES[resource]}</DialogTitle>
        <DialogContent>
          {hasStudentPicker && (
            <Autocomplete
              size="small" sx={{ mt: 1, mb: 1 }}
              options={students}
              getOptionLabel={stuLabel}
              value={selectedStudent}
              inputValue={studentInput}
              onInputChange={(_, v) => setStudentInput(v)}
              onChange={(_, v) => setSelectedStudent(v)}
              renderInput={(params) => <TextField {...params} label="Select Student *" />}
            />
          )}
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            {list.map((f) => (
              <Grid item xs={12} sm={6} key={f}>
                <TextField
                  fullWidth size="small" label={pretty(f)}
                  type={f.toLowerCase().includes("date") ? "date" : f.toLowerCase().includes("marks") || f.toLowerCase().includes("days") || f.toLowerCase().includes("total") ? "number" : "text"}
                  InputLabelProps={f.toLowerCase().includes("date") ? { shrink: true } : undefined}
                  multiline={f === "remark" || f === "reason"}
                  minRows={f === "remark" || f === "reason" ? 2 : 1}
                  value={form[f] || ""}
                  onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={saving || (hasStudentPicker && !selectedStudent && resource !== "leave-quota")} onClick={save}>Submit</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearStudentInfoNotice())}>
        <Alert severity={error ? "error" : "success"}>{error || success}</Alert>
      </Snackbar>
    </Box>
  );
}

StudentInfoResource.propTypes = { fixedResource: PropTypes.string };
