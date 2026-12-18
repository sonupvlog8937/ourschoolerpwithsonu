import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Avatar, Box, Button, IconButton, InputAdornment, LinearProgress, Snackbar, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { Add, Remove, SaveOutlined, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTimetableNotice, createTimetable, fetchTeacherWorkloadData,
} from "../../../state/timetableSlice";

const RESOURCE = "teacher-workload";
const EMPTY = []; // stable reference, prevents re-render loop
const COLORS = ["#4f46e5", "#0d9488", "#db2777", "#d97706", "#2563eb", "#7c3aed"];
const R = "3px";

export default function TeacherWorkload() {
  const dispatch = useDispatch();
  const { recordsByResource, options, loading, saving, error, success } =
    useSelector((state) => state.timetable || {});

  const teachers = options?.teachers || EMPTY;
  const records = recordsByResource?.[RESOURCE] || EMPTY;
  const configs = recordsByResource?.configurations || EMPTY;
  const config = configs.find((c) => c.data?.isActive || c.status === "Active") || configs[0];
  const dayCap = Number(config?.data?.defaultMaxPeriodsPerDay) || 6;
  const weekCap = Number(config?.data?.defaultMaxPeriodsPerWeek) || 30;

  const [edits, setEdits] = useState({});
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => { dispatch(fetchTeacherWorkloadData()); }, [dispatch]);

  const rows = useMemo(() => {
    const saved = new Map((records[0]?.data?.items || []).map((i) => [String(i.teacherId), i]));
    return teachers.map((t) => {
      const s = saved.get(String(t._id));
      return {
        teacherId: t._id,
        teacherName: t.name || "-",
        username: t.username || t.employeeCode || t.empCode || t.email || "-",
        maxPeriodsPerDay: s ? s.maxPeriodsPerDay : dayCap,
        maxPeriodsPerWeek: s ? s.maxPeriodsPerWeek : weekCap,
        status: s ? "Configured" : "Default",
        ...edits[t._id],
      };
    });
  }, [teachers, records, edits, dayCap, weekCap]);

  const configured = rows.filter((r) => r.status === "Configured").length;
  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) => (filter === "All" || r.status === filter) &&
      `${r.teacherName} ${r.username}`.toLowerCase().includes(q)
  );

  const update = (id, patch) => {
    setEdits((p) => ({ ...p, [id]: { ...p[id], ...patch } }));
    setDirty(true);
  };

  const setAll = (field, value) => {
    setEdits((p) => Object.fromEntries(rows.map((r) => [r.teacherId, { ...p[r.teacherId], [field]: value }])));
    setDirty(true);
  };

  const save = async () => {
    const items = rows.map((r) => ({
      ...r,
      maxPeriodsPerDay: Number(r.maxPeriodsPerDay) || dayCap,
      maxPeriodsPerWeek: Number(r.maxPeriodsPerWeek) || weekCap,
    }));
    const res = await dispatch(createTimetable({ resource: RESOURCE, data: { items } }));
    if (res?.meta?.requestStatus !== "rejected") setDirty(false);
  };

  const stepper = (row, field, max, fallback, color) => {
    const value = row[field];
    const set = (v) => update(row.teacherId, { [field]: Math.min(max, Math.max(1, v)) });
    return (
      <Stack direction="row" alignItems="center" sx={{ border: `1px solid ${color}55`, borderRadius: R, width: 108 }}>
        <IconButton size="small" aria-label="Decrease" onClick={() => set(Number(value) - 1)} sx={{ color, borderRadius: 0 }}>
          <Remove sx={{ fontSize: 14 }} />
        </IconButton>
        <Box
          component="input"
          inputMode="numeric"
          aria-label={field}
          value={value}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            v === "" ? update(row.teacherId, { [field]: "" }) : set(Number(v));
          }}
          onBlur={() => value === "" && set(fallback)}
          sx={{ width: 44, border: 0, textAlign: "center", fontSize: 12.5, fontWeight: 600, color, background: "transparent" }}
        />
        <IconButton size="small" aria-label="Increase" onClick={() => set(Number(value) + 1)} sx={{ color, borderRadius: 0 }}>
          <Add sx={{ fontSize: 14 }} />
        </IconButton>
      </Stack>
    );
  };

  const btn = (color) => ({
    textTransform: "none", fontSize: 12, borderRadius: R, color, borderColor: `${color}66`,
    "&:hover": { borderColor: color, bgcolor: `${color}12` },
  });

  const notice = () => dispatch(clearTimetableNotice());

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f5fb", minHeight: "calc(100vh - 64px)" }}>
      <Box sx={{ bgcolor: "#fff", border: "1px solid #e4e6f1", borderRadius: R, overflow: "hidden" }}>
        <Box sx={{ p: 2, color: "#fff", background: "linear-gradient(100deg,#4f46e5,#db2777,#f97316)" }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700 }}>Teacher Workload</Typography>
          <Typography sx={{ fontSize: 12 }}>Set daily and weekly period limits for each teacher</Typography>
        </Box>

        <Box sx={{ p: 2 }}>
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mb: 1.5 }}>
            {[["All", rows.length, "#4f46e5"], ["Configured", configured, "#059669"], ["Default", rows.length - configured, "#d97706"]].map(
              ([label, count, color]) => (
                <Button key={label} onClick={() => setFilter(label)} aria-pressed={filter === label}
                  sx={{
                    flex: 1, minWidth: 100, justifyContent: "space-between", textTransform: "none", borderRadius: R,
                    fontSize: 12, px: 1.5, color: filter === label ? "#fff" : color,
                    bgcolor: filter === label ? color : `${color}14`,
                    "&:hover": { bgcolor: filter === label ? color : `${color}26` },
                  }}>
                  {label}<b style={{ fontSize: 16 }}>{count}</b>
                </Button>
              )
            )}
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1} justifyContent="space-between" sx={{ mb: 1.5 }}>
            <TextField size="small" placeholder="Search name or username" value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: "#4f46e5" }} /></InputAdornment>,
                sx: { fontSize: 12.5, borderRadius: R },
              }}
              sx={{ minWidth: 260 }} />
            <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} alignItems="center">
              <Button size="small" variant="outlined" sx={btn("#2563eb")} disabled={!rows.length || saving}
                onClick={() => setAll("maxPeriodsPerDay", dayCap)}>Set all: {dayCap}/day</Button>
              <Button size="small" variant="outlined" sx={btn("#7c3aed")} disabled={!rows.length || saving}
                onClick={() => setAll("maxPeriodsPerWeek", weekCap)}>Set all: {weekCap}/week</Button>
              <Button size="small" variant="contained" startIcon={<SaveOutlined />} onClick={save}
                disabled={!rows.length || saving}
                sx={{ textTransform: "none", fontSize: 12, borderRadius: R, bgcolor: "#059669", "&:hover": { bgcolor: "#047857" } }}>
                {saving ? "Saving..." : "Save all"}
              </Button>
            </Stack>
          </Stack>

          {dirty && <Alert severity="warning" sx={{ mb: 1.5, py: 0, fontSize: 12, borderRadius: R }}>You have unsaved changes. Click Save all.</Alert>}
          {(loading || saving) && <LinearProgress />}

          <TableContainer sx={{ maxHeight: "60vh", border: "1px solid #e4e6f1", borderRadius: R }}>
            <Table size="small" stickyHeader sx={{ minWidth: 700, "& td": { fontSize: 12.5 } }}>
              <TableHead>
                <TableRow sx={{ "& th": { bgcolor: "#eef2ff", color: "#3730a3", fontSize: 12, fontWeight: 700 } }}>
                  {["#", "Teacher", "Username", "Max per day", "Max per week", "Status"].map((h) => <TableCell key={h}>{h}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {!visible.length ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#64748b" }}>
                      {loading ? "Loading teachers..." : rows.length ? "No match. Change the search or filter." : "No teachers found. Add teachers first."}
                    </TableCell>
                  </TableRow>
                ) : visible.map((row, i) => {
                  const color = COLORS[i % COLORS.length];
                  const done = row.status === "Configured";
                  return (
                    <TableRow key={row.teacherId} hover>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Avatar variant="square" sx={{ width: 26, height: 26, fontSize: 12, bgcolor: color, borderRadius: R }}>
                            {row.teacherName.charAt(0).toUpperCase()}
                          </Avatar>
                          <b>{row.teacherName}</b>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ color: "#64748b" }}>{row.username}</TableCell>
                      <TableCell>{stepper(row, "maxPeriodsPerDay", 20, dayCap, "#2563eb")}</TableCell>
                      <TableCell>{stepper(row, "maxPeriodsPerWeek", 100, weekCap, "#7c3aed")}</TableCell>
                      <TableCell>
                        <Box component="span" sx={{ px: 1, py: 0.4, borderRadius: R, fontSize: 11.5, fontWeight: 600, bgcolor: done ? "#d1fae5" : "#fef3c7", color: done ? "#065f46" : "#92400e" }}>
                          {row.status}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={notice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="error" variant="filled" onClose={notice}>{error}</Alert>
      </Snackbar>
      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={notice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="success" variant="filled" onClose={notice}>{success}</Alert>
      </Snackbar>
    </Box>
  );
}