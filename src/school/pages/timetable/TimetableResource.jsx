import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Add, Delete, Refresh, WarningAmber } from "@mui/icons-material";
import axios from "axios";
import { baseUrl } from "../../../environment";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  clearTimetableNotice,
  createTimetable,
  deleteTimetable,
  fetchTimetable,
} from "../../../state/timetableSlice";

const titles = {
  configurations: "Configurations",
  "subject-requirements": "Subject Requirements",
  "teacher-workload": "Teacher Workload",
  generate: "Generate Timetable",
  "view-active-timetable": "View Active Timetable",
};

const fields = {
  configurations: ["name", "description", "status"],
  "subject-requirements": ["subjectName", "className", "periodsRequired", "status"],
  "teacher-workload": ["teacherName", "assignedPeriods", "workloadType", "status"],
  generate: ["className", "section", "generatedOn", "status"],
  "view-active-timetable": ["day", "className", "periodNumber", "status"],
};

const pretty = (value) => value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());

export default function TimetableResource({ fixedResource }) {
  const params = useParams();
  const resource = fixedResource || params.resource || "configurations";
  const dispatch = useDispatch();
  const { records = [], summary = {}, loading = false, saving = false, error = null, success = null } = useSelector((state) => state.timetable || {});
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [conflictForm, setConflictForm] = useState({ className: "", section: "", teacherName: "", day: "", period: "" });
  const [conflicts, setConflicts] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkConflicts = async () => {
    setChecking(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/timetable-resource/conflicts`, {
        headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` },
        params: conflictForm,
      });
      setConflicts(res.data?.data || { conflicts: [] });
    } catch {
      setConflicts({ conflicts: [], error: "Unable to check conflicts" });
    } finally {
      setChecking(false);
    }
  };

  const list = useMemo(() => fields[resource] || fields.configurations, [resource]);

  useEffect(() => {
    dispatch(fetchTimetable(resource));
  }, [dispatch, resource]);

  const save = () => {
    dispatch(createTimetable({ resource, data: form }));
    setForm({});
    setOpen(false);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, background: "#f3f5f9", minHeight: "calc(100vh - 64px)" }}>
      <Card sx={{ maxWidth: 1260, mx: "auto" }}>
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1}>
            <Typography variant="h6" color="primary.main" fontWeight={700}>{titles[resource] || "Timetable"}</Typography>
            <Stack direction="row" gap={1}>
              <Button startIcon={<Refresh />} onClick={() => dispatch(fetchTimetable(resource))}>Refresh</Button>
              <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>Add</Button>
            </Stack>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} gap={2} sx={{ my: 2 }}>
            {Object.entries(summary || {}).map(([key, value]) => (
              <Box key={key} sx={{ flex: 1, p: 1.5, borderRadius: 1, background: "#f7f9fc" }}>
                <Typography fontSize={12} color="text.secondary">{pretty(key)}</Typography>
                <Typography fontWeight={700}>{value}</Typography>
              </Box>
            ))}
          </Stack>

          <Divider sx={{ my: 2 }} />

          {resource === "generate" && (
            <Card variant="outlined" sx={{ mb: 2, borderColor: "#e2e8f0", bgcolor: "#fafbff" }}>
              <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                  <WarningAmber sx={{ fontSize: 18, color: "#d97706" }} />
                  <Typography fontWeight={700} fontSize={13} color="#1e293b">Conflict Checker</Typography>
                  <Typography fontSize={11} color="text.secondary">Check if a class/teacher is free on a day & period before assigning</Typography>
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1.5 }}>
                  {["className", "section", "teacherName", "day", "period"].map((f) => (
                    <TextField key={f} size="small" label={pretty(f)} value={conflictForm[f]} fullWidth
                      onChange={(e) => setConflictForm((p) => ({ ...p, [f]: e.target.value }))} />
                  ))}
                  <Button variant="contained" size="small" onClick={checkConflicts} disabled={checking} sx={{ whiteSpace: "nowrap" }}>
                    {checking ? "Checking..." : "Check"}
                  </Button>
                </Stack>
                {conflicts && (
                  <Alert severity={conflicts.conflicts?.length ? "warning" : "success"} sx={{ fontSize: 12 }}>
                    {conflicts.error
                      ? conflicts.error
                      : conflicts.conflicts?.length
                        ? `${conflicts.conflicts.length} conflict(s) found — slot already booked`
                        : "No conflicts — slot is free"}
                  </Alert>
                )}
                {conflicts?.conflicts?.length > 0 && (
                  <Stack spacing={0.5} sx={{ mt: 1 }}>
                    {conflicts.conflicts.slice(0, 5).map((c, i) => (
                      <Typography key={i} fontSize={11} color="#92400e">
                        {c.className || "Class"} {c.section ? `- ${c.section}` : ""} · {c.teacherName || "Teacher"} · {c.subject || "Subject"} · {c.day} P{c.period}
                      </Typography>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          )}

          {loading ? (
            <Box sx={{ display: "grid", placeItems: "center", minHeight: 220 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  {list.map((field) => (
                    <TableCell key={field}>{pretty(field)}</TableCell>
                  ))}
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.length ? (
                  records.map((record, index) => (
                    <TableRow key={record._id || `${resource}-${index}`}>
                      <TableCell>{index + 1}</TableCell>
                      {list.map((field) => (
                        <TableCell key={`${field}-${record._id || index}`}>
                          {String(record.data?.[field] ?? record[field] ?? "-")}
                        </TableCell>
                      ))}
                      <TableCell>
                        <IconButton color="error" onClick={() => dispatch(deleteTimetable({ resource, id: record._id }))}>
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={list.length + 2} align="center" sx={{ py: 8, color: "text.secondary" }}>
                      No {titles[resource] || "Timetable"} records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add {titles[resource] || "Timetable"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {list.map((field) => (
              <TextField
                key={field}
                label={pretty(field)}
                value={form[field] || ""}
                onChange={(event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))}
                fullWidth
                size="small"
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={() => dispatch(clearTimetableNotice())}>
        <Alert severity="error" onClose={() => dispatch(clearTimetableNotice())}>{error}</Alert>
      </Snackbar>
      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => dispatch(clearTimetableNotice())}>
        <Alert severity="success" onClose={() => dispatch(clearTimetableNotice())}>{success}</Alert>
      </Snackbar>
    </Box>
  );
}

TimetableResource.propTypes = {
  fixedResource: PropTypes.string,
};
