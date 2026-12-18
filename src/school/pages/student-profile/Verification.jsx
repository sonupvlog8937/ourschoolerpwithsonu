import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, InputAdornment, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { CheckCircle, HourglassTop, ListAlt, Refresh, Search, Undo, VerifiedUser, Visibility } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { clearStudentProfileNotice, fetchProfileStats, fetchProfileStudents, fetchStudentProfile, reviewStudentProfile, updateStudentProfile } from "../../../state/studentProfileSlice";
import { accents, ActionIcon, DetailItem, EmptyRow, FilterChips, findStudent, Notice, PageCard, rowIn, SnoCell, StatCard, StatusChip, StudentAvatar, TableWrap, TagChip, tagColor } from "./shared";

const reviewStatuses = ["Submitted", "Sent Back", "Verified", "Rejected"];
const actionFor = { Verified: "approve", "Sent Back": "send-back", Rejected: "reject" };

// Send Back aur Reject dono ke liye ek hi remark dialog
const remarkConfig = {
  "Sent Back": { title: "Send Back Entry", label: "What should the student fix?", button: "Send Back", color: "warning" },
  Rejected: { title: "Reject Entry", label: "Reason for rejection", button: "Reject", color: "error" },
};

export default function Verification() {
  const dispatch = useDispatch();
  const { byResource, students, stats, loading, error, success } = useSelector((state) => state.studentProfile);
  const records = byResource["entry"] || [];
  const entryStats = stats["entry"] || { total: records.length, byStatus: {} };
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState(null);
  const [review, setReview] = useState({ open: false, record: null, status: "Rejected" });
  const [remark, setRemark] = useState("");

  useEffect(() => {
    dispatch(fetchStudentProfile({ resource: "entry" }));
    dispatch(fetchProfileStudents());
    dispatch(fetchProfileStats("entry"));
  }, [dispatch]);

  const filtered = useMemo(() => records.filter((r) => {
    const status = r.status || "Submitted";
    if (statusFilter && status !== statusFilter) return false;
    if (search) {
      const hay = `${r.data?.studentName || ""} ${r.data?.eventName || ""}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  }), [records, statusFilter, search]);

  // Stats tabhi refresh hote hain jab review poora ho jaye, taaki cards me purane numbers na aayein
  const setStatus = (record, status, note) => {
    const action = actionFor[status];
    const job = action
      ? dispatch(reviewStudentProfile({ resource: "entry", id: record._id, action, remark: note || "" }))
      : dispatch(updateStudentProfile({ resource: "entry", id: record._id, data: { ...(record.data || {}), status } }));
    Promise.resolve(job).then(() => dispatch(fetchProfileStats("entry")));
  };

  const openReview = (record, status) => {
    setRemark("");
    setReview({ open: true, record, status });
  };
  const closeReview = () => setReview((prev) => ({ ...prev, open: false }));
  const submitReview = () => {
    setStatus(review.record, review.status, remark.trim());
    closeReview();
  };

  const cfg = remarkConfig[review.status] || remarkConfig.Rejected;
  const byStatus = entryStats.byStatus || {};
  const waiting = (byStatus.Submitted || 0) + (byStatus["Sent Back"] || 0);

  return (
    <PageCard
      title="Teacher Verification"
      subtitle="Approve, send back or reject student submitted entries"
      icon={VerifiedUser}
      accent={accents.verification}
      actions={<>
        <TextField size="small" placeholder="Search student / event" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 220 }} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
        <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => { dispatch(fetchStudentProfile({ resource: "entry" })); dispatch(fetchProfileStats("entry")); }}>Refresh</Button>
      </>}
    >
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid item xs={12} sm={4}><StatCard label="Waiting for review" value={waiting} color="#d97706" icon={HourglassTop} delay={0} /></Grid>
        <Grid item xs={6} sm={4}><StatCard label="Verified" value={byStatus.Verified || 0} color="#16a34a" icon={CheckCircle} delay={70} /></Grid>
        <Grid item xs={6} sm={4}><StatCard label="Total" value={entryStats.total} color="#4f46e5" icon={ListAlt} delay={140} /></Grid>
      </Grid>
      <FilterChips options={["", ...reviewStatuses]} value={statusFilter} onChange={setStatusFilter} counts={{ __all: entryStats.total, ...byStatus }} />
      <TableWrap loading={loading}>
        <Table size="small">
          <TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Student</TableCell><TableCell>Event</TableCell><TableCell>Pillar</TableCell><TableCell>Evidence</TableCell><TableCell>Status</TableCell><TableCell>Submitted</TableCell><TableCell align="right">Review</TableCell></TableRow></TableHead>
          <TableBody>
            {filtered.length ? filtered.map((record, index) => {
              const d = record.data || {};
              const status = record.status || "Submitted";
              const student = findStudent(students, record);
              const actionable = status === "Submitted" || status === "Sent Back";
              return (
                <TableRow key={record._id} hover sx={rowIn(index)}>
                  <SnoCell n={index + 1} />
                  <TableCell>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <StudentAvatar student={student} size={30} />
                      <Box>
                        <Typography variant="body2" fontWeight={600} sx={{ color: "text.primary" }}>{d.studentName || student.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{d.className || student.className || ""}{(d.section || student.section) ? `-${d.section || student.section}` : ""}</Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{d.eventName || "-"}</TableCell>
                  <TableCell>{d.pillarName ? <TagChip label={d.pillarName} color={tagColor(d.pillarName)} /> : "-"}</TableCell>
                  <TableCell>{d.evidenceUrl ? <Typography variant="caption" component="a" href={d.evidenceUrl} target="_blank" rel="noreferrer" color="primary" sx={{ textDecoration: "none", fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>View</Typography> : d.evidenceRequired === "Yes" ? <TagChip label="Missing" color="#d97706" /> : "-"}</TableCell>
                  <TableCell><StatusChip status={status} /></TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{record.createdAt ? new Date(record.createdAt).toLocaleDateString() : "-"}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center" sx={{ whiteSpace: "nowrap" }}>
                      <ActionIcon title="View" onClick={() => setViewing(record)}><Visibility fontSize="small" /></ActionIcon>
                      {actionable && <>
                        <Button size="small" variant="contained" color="success" startIcon={<CheckCircle />} onClick={() => setStatus(record, "Verified")}>Approve</Button>
                        <Button size="small" variant="outlined" color="warning" startIcon={<Undo />} onClick={() => openReview(record, "Sent Back")}>Send Back</Button>
                        <Button size="small" variant="outlined" color="error" onClick={() => openReview(record, "Rejected")}>Reject</Button>
                      </>}
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            }) : <EmptyRow colSpan={8} message="No entries found" />}
          </TableBody>
        </Table>
      </TableWrap>

      {/* Entry details */}
      <Dialog open={!!viewing} onClose={() => setViewing(null)} fullWidth maxWidth="sm">
        <DialogTitle>Entry Details</DialogTitle>
        <DialogContent>
          {viewing && (
            <Grid container spacing={2.25}>
              <Grid item xs={6}><DetailItem label="Student">{viewing.data?.studentName}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Status"><StatusChip status={viewing.status || "Submitted"} /></DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Class">{[viewing.data?.className, viewing.data?.section].filter(Boolean).join("-")}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Month">{viewing.data?.month}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Event">{viewing.data?.eventName}</DetailItem></Grid>
              <Grid item xs={6}><DetailItem label="Pillar">{viewing.data?.pillarName ? <TagChip label={viewing.data.pillarName} color={tagColor(viewing.data.pillarName)} /> : "-"}</DetailItem></Grid>
              <Grid item xs={12}><DetailItem label="Description">{viewing.data?.description}</DetailItem></Grid>
              {viewing.data?.evidenceUrl && (
                <Grid item xs={12}>
                  <DetailItem label="Evidence">
                    <Typography component="a" variant="body1" href={viewing.data.evidenceUrl} target="_blank" rel="noreferrer" color="primary" sx={{ wordBreak: "break-all" }}>{viewing.data.evidenceUrl}</Typography>
                  </DetailItem>
                </Grid>
              )}
              {viewing.data?.reviewRemark && <Grid item xs={12}><DetailItem label="Review Remark">{viewing.data.reviewRemark}</DetailItem></Grid>}
            </Grid>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setViewing(null)}>Close</Button></DialogActions>
      </Dialog>

      {/* Send Back / Reject remark */}
      <Dialog open={review.open} onClose={closeReview} fullWidth maxWidth="xs">
        <DialogTitle>{cfg.title}</DialogTitle>
        <DialogContent>
          {review.record && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.75 }}>
              {review.record.data?.studentName || "Student"} · {review.record.data?.eventName || "Event"}
            </Typography>
          )}
          <TextField autoFocus fullWidth multiline minRows={3} required label={cfg.label} value={remark} onChange={(e) => setRemark(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeReview}>Cancel</Button>
          <Button variant="contained" color={cfg.color} disabled={!remark.trim()} onClick={submitReview}>{cfg.button}</Button>
        </DialogActions>
      </Dialog>

      <Notice error={error} success={success} onClose={() => dispatch(clearStudentProfileNotice())} />
    </PageCard>
  );
}