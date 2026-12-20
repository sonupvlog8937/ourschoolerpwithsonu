import React, { useEffect, useMemo, useState } from "react";
import { ProfileThemeProvider, shellSx, accents } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  MenuItem,
  Pagination,
  Paper,
  Radio,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GroupIcon from "@mui/icons-material/Group";
import SettingsIcon from "@mui/icons-material/Settings";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import {
  clearStudentProfileNotice,
  createStudentProfile,
  fetchProfileStudents,
  fetchStudentProfile,
  updateStudentProfile,
} from "../../../state/studentProfileSlice";

function SportsProfileInner() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    byResource,
    students = [],
    studentsMeta = {},
    studentsPagination = {},
    loading,
    saving,
    error,
    success,
  } = useSelector((state) => state.studentProfile || {});

  const classes = Array.isArray(studentsMeta.classes) ? studentsMeta.classes : [];
  const sections = Array.isArray(studentsMeta.sections) ? studentsMeta.sections : [];
  const setupRecords = Array.isArray(byResource?.["sports-setup"]) ? byResource["sports-setup"] : [];
  const profileRecords = Array.isArray(byResource?.["sports-profile"]) ? byResource["sports-profile"] : [];

  const games = useMemo(
    () =>
      setupRecords
        .filter((r) => (r.data?.category === "game" || !r.data?.category) && r.status !== "Inactive")
        .map((r) => r.data?.name || r.data?.title || "")
        .filter(Boolean),
    [setupRecords]
  );

  // Filters
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [gameFilter, setGameFilter] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  // Modals
  const [sportsModal, setSportsModal] = useState({ open: false, student: null, selected: [], primary: "" });
  const [assessModal, setAssessModal] = useState({ open: false, student: null, record: null, score: "", remark: "" });
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  useEffect(() => {
    dispatch(fetchProfileStudents({ page: 1, limit: 25 }));
    dispatch(fetchStudentProfile({ resource: "sports-setup" }));
    dispatch(fetchStudentProfile({ resource: "sports-profile" }));
  }, [dispatch]);

  useEffect(() => {
    if (loaded) {
      dispatch(fetchProfileStudents({ classId, section, page, limit }));
    }
  }, [dispatch, loaded, classId, section, page, limit]);

  useEffect(() => {
    if (success) {
      setToast({ open: true, severity: "success", text: success });
      setSportsModal({ open: false, student: null, selected: [], primary: "" });
      setAssessModal({ open: false, student: null, record: null, score: "", remark: "" });
      dispatch(clearStudentProfileNotice());
      dispatch(fetchStudentProfile({ resource: "sports-profile" }));
    }
  }, [success, dispatch]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearStudentProfileNotice());
    }
  }, [error, dispatch]);

  const handleLoadStudents = (e) => {
    if (e) e.preventDefault();
    setPage(1);
    setLoaded(true);
    dispatch(fetchProfileStudents({ classId, section, page: 1, limit }));
  };

  const getStudentSportsRecord = (stuId) =>
    profileRecords.find((r) => String(r.student) === String(stuId) || String(r.data?.studentId) === String(stuId));

  const visibleStudents = useMemo(() => {
    if (!loaded) return [];
    if (!gameFilter) return students;
    return students.filter((s) => {
      const rec = getStudentSportsRecord(s.id);
      return rec?.data?.primaryGame === gameFilter || rec?.data?.games?.includes(gameFilter);
    });
  }, [loaded, students, gameFilter, profileRecords]);

  const openSelectSports = (stu) => {
    const rec = getStudentSportsRecord(stu.id);
    setSportsModal({
      open: true,
      student: stu,
      selected: Array.isArray(rec?.data?.games) ? rec.data.games : [],
      primary: rec?.data?.primaryGame || "",
    });
  };

  const toggleGame = (game) => {
    setSportsModal((prev) => {
      const exists = prev.selected.includes(game);
      const nextSelected = exists ? prev.selected.filter((g) => g !== game) : [...prev.selected, game];
      const nextPrimary =
        prev.primary === game && exists ? nextSelected[0] || "" : prev.primary || nextSelected[0] || "";
      return { ...prev, selected: nextSelected, primary: nextPrimary };
    });
  };

  const saveStudentSports = () => {
    const stu = sportsModal.student;
    if (!stu) return;
    const existing = getStudentSportsRecord(stu.id);
    const payload = {
      student: stu.id,
      status: "Active",
      data: {
        ...(existing?.data || {}),
        studentId: stu.id,
        studentName: stu.name,
        className: stu.className,
        section: stu.section,
        games: sportsModal.selected,
        primaryGame: sportsModal.primary || sportsModal.selected[0] || "",
      },
    };
    if (existing) {
      dispatch(updateStudentProfile({ resource: "sports-profile", id: existing._id, data: payload }));
    } else {
      dispatch(createStudentProfile({ resource: "sports-profile", data: payload }));
    }
  };

  const openAssess = (stu) => {
    const rec = getStudentSportsRecord(stu.id);
    setAssessModal({
      open: true,
      student: stu,
      record: rec,
      score: rec?.data?.scores || "",
      remark: rec?.data?.coachRemark || "",
    });
  };

  const saveAssessment = () => {
    const { student, record, score, remark } = assessModal;
    if (!student || !record) return;
    dispatch(
      updateStudentProfile({
        resource: "sports-profile",
        id: record._id,
        data: {
          data: {
            ...(record.data || {}),
            scores: score,
            coachRemark: remark,
            assessedAt: new Date().toISOString(),
          },
        },
      })
    );
  };

  const printReport = (stu) => {
    const rec = getStudentSportsRecord(stu.id);
    if (!rec) return;
    const win = window.open("", "_blank", "width=750,height=650");
    if (!win) return;
    win.document.write(`
      <html><head><title>Sports Report - ${stu.name}</title></head>
      <body style="font-family:Arial,sans-serif;padding:28px;">
        <h2 style="margin-bottom:4px;">Sports Profile Report</h2>
        <p><strong>Student:</strong> ${stu.name} (${stu.className} ${stu.section})</p>
        <p><strong>Primary Sport:</strong> ${rec.data?.primaryGame || "-"}</p>
        <p><strong>All Games:</strong> ${(rec.data?.games || []).join(", ") || "-"}</p>
        <p><strong>Score / Rating:</strong> ${rec.data?.scores || "-"}</p>
        <p><strong>Coach Remark:</strong> ${rec.data?.coachRemark || "-"}</p>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  const totalCount = studentsPagination.total ?? visibleStudents.length;

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx(accents.sports), minHeight: "100%" }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, md: 2 },
          borderRadius: "4px",
          border: "1px solid #e2e8f0", borderTop: "3px solid #f4512c",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2.5 }}>
          <EmojiEventsIcon sx={{ color: "#ea580c" }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              color: "#1c2541",
              fontSize: { xs: "1.00rem", md: "1.15rem" },
            }}
          >
            Sports Profile
          </Typography>
        </Box>

        {/* Filter Row */}
        <Box
          component="form"
          onSubmit={handleLoadStudents}
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1.5,
            alignItems: "center",
            mb: loaded ? 2.5 : 0,
          }}
        >
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 165 } }}>
            <Select displayEmpty value={classId} onChange={(e) => setClassId(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Class</MenuItem>
              {classes.map((c) => <MenuItem key={c._id} value={c._id}>{c.class_text}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 135 } }}>
            <Select displayEmpty value={section} onChange={(e) => setSection(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Section</MenuItem>
              {sections.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 210 } }}>
            <Select displayEmpty value={gameFilter} onChange={(e) => setGameFilter(e.target.value)} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Game (primary sport)</MenuItem>
              {games.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
            </Select>
          </FormControl>

          <Button
            type="submit"
            variant="contained"
            startIcon={<GroupIcon />}
            sx={{
              height: 40,
              px: 2.5,
              borderRadius: "4px",
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
            }}
          >
            Load Students
          </Button>
        </Box>

        {/* Student Table */}
        {loaded && (
          <>
            <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 760 }}>
                <TableHead>
                  <TableRow
                    sx={{
                      background: "linear-gradient(90deg, #ea580c, #db2777, #4f46e5)",
                      "& th": {
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        py: 1.35,
                        borderBottom: "none",
                        whiteSpace: "nowrap",
                      },
                    }}
                  >
                    <TableCell>Roll</TableCell>
                    <TableCell>Student</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Sports</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5, color: "#94a3b8" }}>
                        No Data
                      </TableCell>
                    </TableRow>
                  ) : (
                    visibleStudents.map((stu, idx) => {
                      const rec = getStudentSportsRecord(stu.id);
                      const stuGames = Array.isArray(rec?.data?.games) ? rec.data.games : [];
                      const hasSports = stuGames.length > 0;
                      return (
                        <TableRow key={stu.id || idx} hover sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                          <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{stu.rollNumber || "-"}</TableCell>
                          <TableCell>
                            {stu.id ? (
                              <Typography
                                component="span"
                                role="button"
                                tabIndex={0}
                                onClick={() => navigate(`/school/students/admission/view/${stu.id}`)}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    navigate(`/school/students/admission/view/${stu.id}`);
                                  }
                                }}
                                sx={{
                                  fontWeight: 700,
                                  color: "#0f172a",
                                  cursor: "pointer",
                                  "&:hover": { color: "#4f46e5", textDecoration: "underline" },
                                  "&:focus-visible": { color: "#4f46e5", outline: "2px solid #c7d2fe", outlineOffset: 2 },
                                }}
                              >
                                {stu.name}
                              </Typography>
                            ) : (
                              <Typography sx={{ fontWeight: 700, color: "#0f172a" }}>{stu.name}</Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>
                            {[stu.className, stu.section].filter(Boolean).join(" ") || "-"}
                          </TableCell>
                          <TableCell>
                            {!hasSports ? (
                              <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                                None selected
                              </Typography>
                            ) : (
                              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                {stuGames.map((g) => (
                                  <Chip
                                    key={g}
                                    label={rec?.data?.primaryGame === g ? `${g} ★` : g}
                                    size="small"
                                    sx={{
                                      fontWeight: 700,
                                      bgcolor: rec?.data?.primaryGame === g ? "#fff7ed" : "#eef2ff",
                                      color: rec?.data?.primaryGame === g ? "#ea580c" : "#4f46e5",
                                    }}
                                  />
                                ))}
                              </Stack>
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<SettingsIcon fontSize="small" />}
                                onClick={() => openSelectSports(stu)}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: "4px", borderColor: "#cbd5e1", color: "#334155" }}
                              >
                                Select Sports
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                disabled={!hasSports}
                                startIcon={<EditOutlinedIcon fontSize="small" />}
                                onClick={() => openAssess(stu)}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: "4px" }}
                              >
                                Assess
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                disabled={!hasSports}
                                startIcon={<PrintOutlinedIcon fontSize="small" />}
                                onClick={() => printReport(stu)}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: "4px" }}
                              >
                                Report
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Dynamic Pagination */}
            <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 1.5 }}>
              <Typography variant="body2" sx={{ color: "#475569", fontWeight: 600 }}>
                {totalCount} students
              </Typography>
              <Pagination
                count={studentsPagination.totalPages || 1}
                page={studentsPagination.page || page}
                onChange={(_, val) => setPage(val)}
                color="primary"
                shape="rounded"
                size="small"
              />
              <FormControl size="small">
                <Select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  sx={{ borderRadius: "4px", fontSize: "0.78rem", fontWeight: 600 }}
                >
                  {[10, 25, 50, 100].map((sz) => (
                    <MenuItem key={sz} value={sz}>
                      {sz} / page
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </>
        )}
      </Paper>

      {/* Select Sports Modal */}
      <Dialog open={sportsModal.open} onClose={() => setSportsModal({ open: false, student: null, selected: [], primary: "" })} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 800 }}>
          <span>Sports for {sportsModal.student?.name}</span>
          <IconButton size="small" onClick={() => setSportsModal({ open: false, student: null, selected: [], primary: "" })}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: "#475569", mb: 2 }}>
            Pick the student&apos;s games for the year and mark one as primary.
          </Typography>
          {games.length === 0 ? (
            <Typography variant="body2" sx={{ color: "#94a3b8" }}>
              No games configured. Add games in Setup first.
            </Typography>
          ) : (
            <Stack spacing={1}>
              {games.map((g) => {
                const checked = sportsModal.selected.includes(g);
                const isPrimary = sportsModal.primary === g;
                return (
                  <Box key={g} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 1, py: 0.5, borderRadius: "4px", bgcolor: "#f8fafc" }}>
                    <FormControlLabel
                      control={<Checkbox size="small" checked={checked} onChange={() => toggleGame(g)} />}
                      label={<Typography variant="body2" fontWeight={700}>{g}</Typography>}
                    />
                    {checked && (
                      <FormControlLabel
                        control={
                          <Radio
                            size="small"
                            checked={isPrimary}
                            onChange={() => setSportsModal((p) => ({ ...p, primary: g }))}
                          />
                        }
                        label={<Typography variant="caption">Primary</Typography>}
                      />
                    )}
                  </Box>
                );
              })}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setSportsModal({ open: false, student: null, selected: [], primary: "" })} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={saving || games.length === 0}
            onClick={saveStudentSports}
            sx={{ fontWeight: 700, background: "linear-gradient(135deg, #f97316, #ea580c)" }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assess Modal */}
      <Dialog open={assessModal.open} onClose={() => setAssessModal({ open: false, student: null, record: null, score: "", remark: "" })} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Assess — {assessModal.student?.name}</DialogTitle>
        <DialogContent dividers>
          <TextField
            size="small"
            fullWidth
            label="Score / Rating"
            value={assessModal.score}
            onChange={(e) => setAssessModal((p) => ({ ...p, score: e.target.value }))}
            sx={{ mb: 2 }}
          />
          <TextField
            multiline
            rows={3}
            fullWidth
            label="Coach Remark"
            value={assessModal.remark}
            onChange={(e) => setAssessModal((p) => ({ ...p, remark: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssessModal({ open: false, student: null, record: null, score: "", remark: "" })} color="inherit">
            Cancel
          </Button>
          <Button variant="contained" disabled={saving} onClick={saveAssessment} sx={{ fontWeight: 700, background: "linear-gradient(135deg, #f97316, #ea580c)" }}>
            Save Assessment
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((prev) => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function SportsProfile() {
  return (
    <ProfileThemeProvider>
      <SportsProfileInner />
    </ProfileThemeProvider>
  );
}
