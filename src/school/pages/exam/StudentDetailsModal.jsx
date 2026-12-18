import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogContent,
  DialogTitle, Grid, LinearProgress, Stack, Tab, Tabs, Typography,
} from "@mui/material";
import {
  Close, Description, OpenInNew, Person, Print,
} from "@mui/icons-material";
import {
  ReportCardPage, consolidatedSubjects, fmtDateSlash, formatHeight,
  getCoScholastic, getMarks, getRemarks, gradeForPct, subjectCell, totals,
} from "./reportCardFormats";

const r2 = (n) => Math.round(n * 100) / 100;

function SectionCard({ title, accent = "#2563eb", children }) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: "8px",
        border: "1px solid #e2e8f0",
        borderTop: `3px solid ${accent}`,
        bgcolor: "#fff",
      }}
    >
      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 800,
            color: accent,
            textTransform: "uppercase",
            letterSpacing: 0.6,
            mb: 1,
            pb: 0.6,
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  );
}
SectionCard.propTypes = { title: PropTypes.string.isRequired, accent: PropTypes.string, children: PropTypes.node };

function DetailItem({ label, value }) {
  const display = value === undefined || value === null || value === "" ? "-" : value;
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "125px 1fr",
        gap: 1,
        py: 0.45,
        borderBottom: "1px dashed #f1f5f9",
        alignItems: "baseline",
      }}
    >
      <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#64748b" }}>{label}</Typography>
      <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#0f172a", wordBreak: "break-word" }}>
        {display}
      </Typography>
    </Box>
  );
}
DetailItem.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any };

export default function StudentDetailsModal({
  open,
  onClose,
  student,
  payload,
  classLabel,
  exams,
  enabledFormats,
  formatId,
  onFormatChange,
  onPrint,
}) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [fullRecord, setFullRecord] = useState(null);
  const [loadingFull, setLoadingFull] = useState(false);

  // Reset to "Student Details" tab whenever a new student is opened
  useEffect(() => {
    if (!open || !student?.value) {
      setFullRecord(null);
      return undefined;
    }
    setTab(0);
    let alive = true;
    setLoadingFull(true);
    axios.get(`/api/students/${student.value}`)
      .then((res) => {
        if (alive && res.data?.data) setFullRecord(res.data.data);
      })
      .catch(() => {
        if (alive) setFullRecord(null);
      })
      .finally(() => {
        if (alive) setLoadingFull(false);
      });
    return () => { alive = false; };
  }, [open, student?.value]);

  // Merge report-card student row with full StudentAdmission record
  const merged = useMemo(() => {
    if (!student) return null;
    const f = fullRecord || {};
    const first = f.firstName || student.firstName || "";
    const last = f.lastName || student.lastName || "";
    const fullName = (`${first} ${last}`).trim() || student.studentName || "-";
    return {
      ...student,
      studentName: fullName,
      firstName: first,
      lastName: last,
      admissionNo: f.admissionNo || student.admissionNo || "",
      rollNumber: f.rollNumber || student.rollNumber || "",
      className: f.class?.class_text || student.className || classLabel || "",
      section: f.section || student.section || "",
      photo: f.photo || student.photo || "",
      gender: f.gender || student.gender || "",
      dob: f.dateOfBirth || student.dob || "",
      admissionDate: f.admissionDate || student.admissionDate || "",
      category: f.category || student.category || "",
      religion: f.religion || student.religion || "",
      caste: f.caste || student.caste || "",
      bloodGroup: f.bloodGroup || student.bloodGroup || "",
      aadharNumber: f.aadharNumber || student.aadharNumber || "",
      house: f.house || student.house || "",
      height: f.height || student.height || "",
      weight: f.weight || student.weight || "",
      mobileNumber: f.mobileNumber || student.mobileNumber || student.mobile || "",
      alternateMobileNumber: f.alternateMobileNumber || student.alternateMobileNumber || "",
      email: f.email || student.email || "",
      fatherName: f.fatherName || student.fatherName || "",
      motherName: f.motherName || student.motherName || "",
      guardianName: f.guardianName || student.guardianName || "",
      address: f.address || student.address || "",
      city: f.city || student.city || "",
      state: f.state || student.state || "",
      pincode: f.pincode || student.pincode || "",
      transportEnabled: f.transportEnabled ?? student.transportEnabled ?? false,
      pickupPoint: f.pickupPoint || student.pickupPoint || "",
      transportFeesMonth: f.transportFeesMonth || student.transportFeesMonth || "",
      hostelEnabled: f.hostelEnabled ?? student.hostelEnabled ?? false,
      roomNumber: f.roomNumber || student.roomNumber || "",
      feesDetails: f.feesDetails?.length ? f.feesDetails : (student.feesDetails || []),
      username: f.loginDetails?.studentUsername || student.username || f.studentUser?.email?.split("@")[0] || "",
      studentLoginEmail: f.loginDetails?.studentEmail || f.studentUser?.email || student.studentLoginEmail || "",
      parentUsername: f.loginDetails?.parentUsername || student.parentUsername || f.parentUser?.email?.split("@")[0] || "",
      parentLoginEmail: f.loginDetails?.parentEmail || f.parentUser?.email || student.parentLoginEmail || "",
      status: f.status || student.status || "Active",
      isDisabled: f.isDisabled ?? student.isDisabled ?? false,
      disableReason: f.disableReason || student.disableReason || "",
      attendance: student.attendance || null,
    };
  }, [student, fullRecord, classLabel]);

  // Academic & Co-scholastic breakdown for this student
  const academic = useMemo(() => {
    if (!payload || !student) return null;
    const cells = consolidatedSubjects(payload, student, exams || []);
    const t = totals(cells);
    const bands = payload.grading?.grades || [];
    const band = t.pct === null ? null : gradeForPct(bands, t.pct);
    const marks = getMarks(payload, student);
    const co = getCoScholastic(payload, student);
    const remarks = getRemarks(payload, student);
    const passingMins = bands
      .filter((b) => !/^e|^f|fail/i.test(String(b.grade || "")))
      .map((b) => Number(b.minPct))
      .filter((n) => Number.isFinite(n) && n > 0);
    const passThreshold = passingMins.length ? Math.min(...passingMins) : 33;
    const isPass = t.pct !== null && t.pct >= passThreshold;
    return { cells, t, bands, band, marks, co, remarks, passThreshold, isPass };
  }, [payload, student, exams]);

  if (!merged) return null;

  const heightUnit = payload?.config?.studentInfo?.heightUnit || "cm";
  const activeExams = exams || [];
  const coAreas = payload?.coScholasticAreas || [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth scroll="paper">
      <DialogTitle
        sx={{
          p: 1.5,
          pb: 0,
          bgcolor: "#fff",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 1 }}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Avatar
              src={merged.photo}
              alt={merged.studentName}
              sx={{ width: 34, height: 34, bgcolor: "#2563eb", fontSize: 14, fontWeight: 700 }}
            >
              {merged.studentName?.charAt(0)?.toUpperCase() || "S"}
            </Avatar>
            <Box>
              <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0f172a", lineHeight: 1.2 }}>
                {merged.studentName}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#64748b" }}>
                Class {merged.className}{merged.section ? ` - ${merged.section}` : ""}
                {merged.admissionNo ? ` · Adm No: ${merged.admissionNo}` : ""}
                {merged.rollNumber ? ` · Roll No: ${merged.rollNumber}` : ""}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap">
            <Button
              size="small"
              variant="outlined"
              startIcon={<OpenInNew sx={{ fontSize: 13 }} />}
              onClick={() => {
                onClose();
                navigate(`/school/students/admission/view/${merged.value}`);
              }}
              sx={{ textTransform: "none", fontSize: 11, color: "#4f46e5", borderColor: "#c7d2fe" }}
            >
              Full Profile
            </Button>
            <Button
              size="small"
              variant="contained"
              disableElevation
              startIcon={<Print sx={{ fontSize: 14 }} />}
              onClick={() => onPrint(formatId, [student])}
              sx={{ textTransform: "none", fontSize: 11, fontWeight: 600, bgcolor: "#0d9488", "&:hover": { bgcolor: "#0f766e" } }}
            >
              Print Report Card
            </Button>
            <Button size="small" onClick={onClose} sx={{ minWidth: 0, p: 0.5, color: "#475569" }}>
              <Close sx={{ fontSize: 18 }} />
            </Button>
          </Stack>
        </Stack>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            minHeight: 36,
            "& .MuiTab-root": {
              minHeight: 36,
              py: 0.5,
              textTransform: "none",
              fontSize: 12,
              fontWeight: 700,
            },
          }}
        >
          <Tab icon={<Person sx={{ fontSize: 15 }} />} iconPosition="start" label="Student Details" />
          <Tab icon={<Description sx={{ fontSize: 15 }} />} iconPosition="start" label="Report Card Preview" />
        </Tabs>
      </DialogTitle>

      {loadingFull ? <LinearProgress sx={{ height: 2.5 }} /> : null}

      <DialogContent sx={{ bgcolor: "#f1f5f9", p: 2 }}>
        {tab === 0 ? (
          <Stack spacing={1.5}>
            {/* Hero Profile Banner */}
            <Box
              sx={{
                background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0d9488 100%)",
                borderRadius: "10px",
                p: 2,
                color: "#fff",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Avatar
                src={merged.photo}
                alt={merged.studentName}
                sx={{
                  width: 72,
                  height: 72,
                  border: "3px solid #fbbf24",
                  bgcolor: "#1d4ed8",
                  fontSize: 26,
                  fontWeight: 800,
                }}
              >
                {merged.studentName?.charAt(0)?.toUpperCase() || "S"}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 200 }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>
                    {merged.studentName}
                  </Typography>
                  <Chip
                    size="small"
                    label={merged.isDisabled ? "Disabled" : merged.status}
                    sx={{
                      height: 20,
                      fontSize: 10,
                      fontWeight: 800,
                      bgcolor: merged.isDisabled ? "#fee2e2" : (merged.status === "Active" ? "#dcfce7" : "#fef3c7"),
                      color: merged.isDisabled ? "#b91c1c" : (merged.status === "Active" ? "#15803d" : "#92400e"),
                    }}
                  />
                </Stack>
                <Typography sx={{ fontSize: 12, color: "#e0f2fe", mt: 0.3 }}>
                  {merged.fatherName ? `S/O / D/O ${merged.fatherName}` : ""}
                  {merged.fatherName && merged.motherName ? ` & ${merged.motherName}` : ""}
                </Typography>
                <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                  {[
                    `Class: ${merged.className || "-"}${merged.section ? ` (${merged.section})` : ""}`,
                    `Adm No: ${merged.admissionNo || "-"}`,
                    `Roll No: ${merged.rollNumber || "-"}`,
                    merged.username ? `Username: ${merged.username}` : null,
                    payload?.session ? `Session: ${payload.session}` : null,
                  ].filter(Boolean).map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: 10.5,
                        fontWeight: 700,
                        bgcolor: "rgba(255,255,255,0.18)",
                        color: "#fff",
                        border: "1px solid rgba(255,255,255,0.28)",
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            </Box>

            {/* Quick Academic & Attendance Summary KPIs */}
            {academic ? (
              <Grid container spacing={1.2}>
                {[
                  {
                    label: "Total Marks",
                    value: academic.t.markedCount ? `${r2(academic.t.totalObtained)} / ${r2(academic.t.totalMax)}` : "-",
                    bg: "#eff6ff", border: "#93c5fd", accent: "#2563eb", color: "#1d4ed8",
                  },
                  {
                    label: "Percentage",
                    value: academic.t.pct !== null ? `${academic.t.pct}%` : "-",
                    bg: "#f5f3ff", border: "#c4b5fd", accent: "#7c3aed", color: "#6d28d9",
                  },
                  {
                    label: "Overall Grade",
                    value: academic.band ? `${academic.band.grade}${academic.band.gradePoint ? ` (${academic.band.gradePoint} GP)` : ""}` : "-",
                    bg: "#fffbeb", border: "#fcd34d", accent: "#f59e0b", color: "#b45309",
                  },
                  {
                    label: "Result",
                    value: academic.t.markedCount ? (academic.isPass ? "PASS" : "FAIL") : "PENDING",
                    bg: academic.t.markedCount ? (academic.isPass ? "#ecfdf5" : "#fff1f2") : "#f8fafc",
                    border: academic.t.markedCount ? (academic.isPass ? "#6ee7b7" : "#fda4af") : "#cbd5e1",
                    accent: academic.t.markedCount ? (academic.isPass ? "#10b981" : "#f43f5e") : "#94a3b8",
                    color: academic.t.markedCount ? (academic.isPass ? "#047857" : "#be123c") : "#64748b",
                  },
                  {
                    label: "Attendance",
                    value: merged.attendance ? `${merged.attendance.present}/${merged.attendance.total} (${merged.attendance.percentage}%)` : "Not Marked",
                    bg: "#f0fdfa", border: "#99f6e4", accent: "#0d9488", color: "#0f766e",
                  },
                ].map((kpi) => (
                  <Grid item xs={6} sm={4} md={2.4} key={kpi.label}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: "6px",
                        bgcolor: kpi.bg,
                        border: `1px solid ${kpi.border}`,
                        borderTop: `3px solid ${kpi.accent}`,
                        textAlign: "center",
                      }}
                    >
                      <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                        {kpi.label}
                      </Typography>
                      <Typography sx={{ fontSize: 14, fontWeight: 800, color: kpi.color, mt: 0.3 }}>
                        {kpi.value}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            ) : null}

            {/* Personal, Parent, Contact, Address, Transport & Hostel Cards */}
            <Grid container spacing={1.5}>
              <Grid item xs={12} md={6}>
                <SectionCard title="Personal & Admission Details" accent="#2563eb">
                  <DetailItem label="Full Name" value={merged.studentName} />
                  <DetailItem label="Admission No." value={merged.admissionNo} />
                  <DetailItem label="Roll Number" value={merged.rollNumber} />
                  <DetailItem label="Class & Section" value={`${merged.className || "-"}${merged.section ? ` - ${merged.section}` : ""}`} />
                  <DetailItem label="Admission Date" value={merged.admissionDate ? fmtDateSlash(merged.admissionDate) : "-"} />
                  <DetailItem label="Date of Birth" value={merged.dob ? fmtDateSlash(merged.dob) : "-"} />
                  <DetailItem label="Gender" value={merged.gender} />
                  <DetailItem label="Blood Group" value={merged.bloodGroup} />
                  <DetailItem label="Category" value={merged.category} />
                  <DetailItem label="Religion / Caste" value={[merged.religion, merged.caste].filter(Boolean).join(" / ") || "-"} />
                  <DetailItem label="Aadhar Number" value={merged.aadharNumber} />
                  <DetailItem label="House" value={merged.house} />
                  <DetailItem label="Height / Weight" value={`${formatHeight(merged.height, heightUnit)} / ${merged.weight ? `${merged.weight} kg` : "-"}`} />
                  {merged.isDisabled && merged.disableReason ? (
                    <DetailItem label="Disable Reason" value={merged.disableReason} />
                  ) : null}
                </SectionCard>
              </Grid>

              <Grid item xs={12} md={6}>
                <Stack spacing={1.5} sx={{ height: "100%" }}>
                  <SectionCard title="Parent / Guardian & Contact Details" accent="#7c3aed">
                    <DetailItem label="Father's Name" value={merged.fatherName} />
                    <DetailItem label="Mother's Name" value={merged.motherName} />
                    <DetailItem label="Guardian's Name" value={merged.guardianName} />
                    <DetailItem label="Contact Number" value={merged.mobileNumber} />
                    <DetailItem label="Alternate Mobile" value={merged.alternateMobileNumber} />
                    <DetailItem label="Email" value={merged.email} />
                    <DetailItem label="Student Login" value={merged.studentLoginEmail || merged.username} />
                    <DetailItem label="Parent Login" value={merged.parentLoginEmail || merged.parentUsername} />
                  </SectionCard>

                  <SectionCard title="Address, Transport & Hostel" accent="#0d9488">
                    <DetailItem label="Address" value={merged.address} />
                    <DetailItem label="City / State" value={[merged.city, merged.state].filter(Boolean).join(", ") || "-"} />
                    <DetailItem label="Pincode" value={merged.pincode} />
                    <DetailItem
                      label="Transport"
                      value={merged.transportEnabled
                        ? `Enabled${merged.pickupPoint ? ` · Pickup: ${merged.pickupPoint}` : ""}${merged.transportFeesMonth ? ` (${merged.transportFeesMonth})` : ""}`
                        : "Not Availed"}
                    />
                    <DetailItem
                      label="Hostel"
                      value={merged.hostelEnabled
                        ? `Enabled${merged.roomNumber ? ` · Room: ${merged.roomNumber}` : ""}`
                        : "Not Availed"}
                    />
                  </SectionCard>
                </Stack>
              </Grid>
            </Grid>

            {/* Exam Marks Breakdown */}
            {academic ? (
              <SectionCard title="Academic / Exam Performance Breakdown" accent="#1d4ed8">
                <Box sx={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
                    <thead>
                      <tr style={{ background: "#1e3a8a", color: "#fff" }}>
                        <th style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #3b82f6", width: 36 }}>#</th>
                        <th style={{ padding: "6px 8px", textAlign: "left", border: "1px solid #3b82f6" }}>Subject</th>
                        {activeExams.length > 1 ? activeExams.map((e) => (
                          <th key={e.key} style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #3b82f6" }}>
                            {e.examName || e.examType || "Exam"}
                          </th>
                        )) : (
                          <>
                            <th style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #3b82f6" }}>Max Marks</th>
                            <th style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #3b82f6" }}>Obtained</th>
                          </>
                        )}
                        {activeExams.length > 1 ? (
                          <th style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #3b82f6" }}>Total</th>
                        ) : null}
                        <th style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #3b82f6" }}>%</th>
                        <th style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #3b82f6" }}>Grade</th>
                        <th style={{ padding: "6px 8px", textAlign: "left", border: "1px solid #3b82f6" }}>Remark</th>
                      </tr>
                    </thead>
                    <tbody>
                      {academic.cells.map((c, idx) => {
                        const pct = c.hasMark && c.max > 0 ? r2((c.obtained / c.max) * 100) : null;
                        const b = pct !== null ? gradeForPct(academic.bands, pct) : null;
                        const subRemark = subjectCell(academic.remarks.subjects, c.name) || "-";
                        return (
                          <tr key={c.name} style={{ background: idx % 2 ? "#f8fafc" : "#fff" }}>
                            <td style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #e2e8f0", color: "#64748b" }}>{idx + 1}</td>
                            <td style={{ padding: "5px 8px", textAlign: "left", border: "1px solid #e2e8f0", fontWeight: 700 }}>{c.name}</td>
                            {activeExams.length > 1 ? activeExams.map((e) => {
                              const ec = subjectCell(academic.marks[e.key]?.subjects, c.name);
                              return (
                                <td key={e.key} style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #e2e8f0" }}>
                                  {ec ? `${r2(ec.obtained)}/${r2(ec.max)}` : "-"}
                                </td>
                              );
                            }) : (
                              <>
                                <td style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #e2e8f0" }}>{c.max}</td>
                                <td style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #e2e8f0", fontWeight: 700, color: "#1d4ed8" }}>
                                  {c.hasMark ? r2(c.obtained) : "-"}
                                </td>
                              </>
                            )}
                            {activeExams.length > 1 ? (
                              <td style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                                {c.hasMark ? `${r2(c.obtained)}/${r2(c.max)}` : "-"}
                              </td>
                            ) : null}
                            <td style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #e2e8f0", fontWeight: 700, color: "#0f766e" }}>
                              {pct !== null ? `${pct}%` : "-"}
                            </td>
                            <td style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #e2e8f0", fontWeight: 700 }}>
                              {b?.grade || "-"}
                            </td>
                            <td style={{ padding: "5px 8px", textAlign: "left", border: "1px solid #e2e8f0", color: "#475569" }}>
                              {subRemark}
                            </td>
                          </tr>
                        );
                      })}
                      {!academic.cells.length ? (
                        <tr>
                          <td colSpan={8} style={{ padding: 14, textAlign: "center", color: "#64748b", border: "1px solid #e2e8f0" }}>
                            No exam marks recorded yet
                          </td>
                        </tr>
                      ) : (
                        <tr style={{ background: "#eff6ff", fontWeight: 800 }}>
                          <td colSpan={2} style={{ padding: "6px 8px", border: "1px solid #bfdbfe", color: "#1e3a8a" }}>GRAND TOTAL</td>
                          {activeExams.length > 1 ? (
                            <>
                              {activeExams.map((e) => <td key={e.key} style={{ padding: "6px 8px", border: "1px solid #bfdbfe" }} />)}
                              <td style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #bfdbfe", color: "#1e3a8a" }}>
                                {academic.t.markedCount ? `${r2(academic.t.totalObtained)}/${r2(academic.t.totalMax)}` : "-"}
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #bfdbfe", color: "#1e3a8a" }}>
                                {academic.t.markedCount ? r2(academic.t.totalMax) : "-"}
                              </td>
                              <td style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #bfdbfe", color: "#1e3a8a" }}>
                                {academic.t.markedCount ? r2(academic.t.totalObtained) : "-"}
                              </td>
                            </>
                          )}
                          <td style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #bfdbfe", color: "#0f766e" }}>
                            {academic.t.pct !== null ? `${academic.t.pct}%` : "-"}
                          </td>
                          <td style={{ padding: "6px 8px", textAlign: "center", border: "1px solid #bfdbfe", color: "#b45309" }}>
                            {academic.band?.grade || "-"}
                          </td>
                          <td style={{ padding: "6px 8px", border: "1px solid #bfdbfe", color: academic.isPass ? "#15803d" : "#be123c" }}>
                            {academic.t.markedCount ? (academic.isPass ? "PASS" : "FAIL") : "-"}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </Box>

                {academic.remarks.general || payload?.config?.remarks ? (
                  <Box sx={{ mt: 1.2, p: 1, borderRadius: "6px", bgcolor: "#fffbeb", border: "1px solid #fcd34d" }}>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#92400e" }}>
                      Teacher&apos;s Remark:{" "}
                      <span style={{ fontWeight: 600, color: "#0f172a" }}>
                        {academic.remarks.general || payload?.config?.remarks}
                      </span>
                    </Typography>
                  </Box>
                ) : null}
              </SectionCard>
            ) : null}

            {/* Co-Scholastic & Fees */}
            <Grid container spacing={1.5}>
              {coAreas.length && academic ? (
                <Grid item xs={12} md={merged.feesDetails?.length ? 6 : 12}>
                  <SectionCard title="Co-Scholastic Areas" accent="#0f766e">
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
                      <thead>
                        <tr style={{ background: "#0f766e", color: "#fff" }}>
                          <th style={{ padding: "5px 8px", textAlign: "left", border: "1px solid #0d9488" }}>Area</th>
                          <th style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #0d9488", width: 70 }}>Grade</th>
                          <th style={{ padding: "5px 8px", textAlign: "center", border: "1px solid #0d9488", width: 70 }}>Points</th>
                          <th style={{ padding: "5px 8px", textAlign: "left", border: "1px solid #0d9488" }}>Remark</th>
                        </tr>
                      </thead>
                      <tbody>
                        {coAreas.map((area, idx) => {
                          const c = academic.co[area] || {};
                          return (
                            <tr key={area} style={{ background: idx % 2 ? "#f0fdfa" : "#fff" }}>
                              <td style={{ padding: "4px 8px", border: "1px solid #e2e8f0", fontWeight: 600 }}>{area}</td>
                              <td style={{ padding: "4px 8px", textAlign: "center", border: "1px solid #e2e8f0", fontWeight: 700, color: "#0f766e" }}>{c.grade || "-"}</td>
                              <td style={{ padding: "4px 8px", textAlign: "center", border: "1px solid #e2e8f0" }}>{c.gradePoint ?? "-"}</td>
                              <td style={{ padding: "4px 8px", border: "1px solid #e2e8f0", color: "#475569" }}>{c.remark || "-"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </SectionCard>
                </Grid>
              ) : null}

              {merged.feesDetails?.length ? (
                <Grid item xs={12} md={coAreas.length ? 6 : 12}>
                  <SectionCard title="Assigned Fee Structure" accent="#d97706">
                    {merged.feesDetails.map((fc, i) => (
                      <Box key={i} sx={{ mb: i < merged.feesDetails.length - 1 ? 1.2 : 0 }}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#0f172a" }}>{fc.className || "Fee Plan"}</Typography>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#b45309" }}>
                            Total: ₹{Number(fc.totalAmount || 0).toFixed(2)}
                          </Typography>
                        </Stack>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                          <thead>
                            <tr style={{ background: "#fef3c7" }}>
                              <th style={{ padding: "4px 8px", textAlign: "left", border: "1px solid #fde68a" }}>Fee Type</th>
                              <th style={{ padding: "4px 8px", textAlign: "center", border: "1px solid #fde68a" }}>Due Date</th>
                              <th style={{ padding: "4px 8px", textAlign: "right", border: "1px solid #fde68a" }}>Amount (₹)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(fc.feeItems || []).map((item, idx) => (
                              <tr key={idx}>
                                <td style={{ padding: "4px 8px", border: "1px solid #f1f5f9" }}>{item.feesType || "-"}</td>
                                <td style={{ padding: "4px 8px", textAlign: "center", border: "1px solid #f1f5f9" }}>
                                  {item.dueDate ? fmtDateSlash(item.dueDate) : "-"}
                                </td>
                                <td style={{ padding: "4px 8px", textAlign: "right", border: "1px solid #f1f5f9", fontWeight: 600 }}>
                                  ₹{Number(item.amount || 0).toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </Box>
                    ))}
                  </SectionCard>
                </Grid>
              ) : null}
            </Grid>
          </Stack>
        ) : (
          <Box>
            <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mr: 0.5 }}>Format:</Typography>
              {enabledFormats.map((f) => (
                <Chip
                  key={f.id}
                  label={f.label}
                  size="small"
                  clickable
                  onClick={() => onFormatChange(f.id)}
                  sx={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    background: formatId === f.id ? "#0d9488" : "#fff",
                    color: formatId === f.id ? "#fff" : "#475569",
                    border: "1px solid #cbd5e1",
                  }}
                />
              ))}
            </Stack>
            {payload ? (
              <ReportCardPage
                payload={payload}
                student={student}
                formatId={formatId}
                classLabel={classLabel}
                exams={exams}
              />
            ) : null}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

StudentDetailsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  student: PropTypes.object,
  payload: PropTypes.object,
  classLabel: PropTypes.string,
  exams: PropTypes.array,
  enabledFormats: PropTypes.array.isRequired,
  formatId: PropTypes.string.isRequired,
  onFormatChange: PropTypes.func.isRequired,
  onPrint: PropTypes.func.isRequired,
};
