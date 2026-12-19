import React, { useEffect, useState } from "react";
import { ProfileThemeProvider, shellSx, accents } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import { IconButton,
  Avatar,
  Box,
  Button,
  Chip,
  FormControl,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Select,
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
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DownloadIcon from "@mui/icons-material/Download";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchProfileStudents,
  fetchStudentCV,
} from "../../../state/studentProfileSlice";

const TEMPLATES = [
  { id: 1, tag: "TEMPLATE 1", name: "JIRS Complete Profile", desc: "Every section, with the Impact Index" },
  { id: 2, tag: "TEMPLATE 2", name: "Narrative Portfolio", desc: "Story-driven reflection & growth narrative" },
  { id: 3, tag: "TEMPLATE 3", name: "Student Impact Profile", desc: "Highlights leadership, service & outcomes" },
  { id: 4, tag: "TEMPLATE 4", name: "Global Profile (ATS)", desc: "Clean structured format for international admissions" },
  { id: 5, tag: "TEMPLATE 5", name: "Common App Style", desc: "Activities & honours formatted for university applications" },
  { id: 6, tag: "TEMPLATE 6", name: "Future Ready Transcript", desc: "Competency-focused multi-pillar transcript" },
];

function SchoolCVInner() {
  const dispatch = useDispatch();
  const { students = [], studentsMeta = {}, studentsPagination = {}, cvData, loading } = useSelector(
    (state) => state.studentProfile || {}
  );
  const classes = Array.isArray(studentsMeta.classes) ? studentsMeta.classes : [];
  const sections = Array.isArray(studentsMeta.sections) ? studentsMeta.sections : [];

  // List filters
  const [q, setQ] = useState("");
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [includeLeft, setIncludeLeft] = useState("false");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // CV View state
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [activeTemplate, setActiveTemplate] = useState(1);
  const [selectedGradeChip, setSelectedGradeChip] = useState("Today");
  const [showTimelineTable, setShowTimelineTable] = useState(false);

  useEffect(() => {
    dispatch(
      fetchProfileStudents({
        q,
        classId,
        section,
        includeLeft,
        page,
        limit,
      })
    );
  }, [dispatch, q, classId, section, includeLeft, page, limit]);

  const openStudentCV = (studentId) => {
    setSelectedStudentId(studentId);
    setActiveTemplate(1);
    setSelectedGradeChip("Today");
    dispatch(fetchStudentCV(studentId));
  };

  const handleReset = () => {
    setQ("");
    setClassId("");
    setSection("");
    setIncludeLeft("false");
    setPage(1);
  };

  const activeTpl = TEMPLATES.find((t) => t.id === activeTemplate) || TEMPLATES[0];
  const entries = Array.isArray(cvData?.entries) ? cvData.entries : [];
  const summary = cvData?.summary || { verifiedRecords: 0, areasCovered: 0, totalAreas: 0, evidenceLinks: 0 };
  const stu = cvData?.student || {};

  const handleDownloadDocx = () => {
    if (!entries.length) return;
    const html = `
      <html><head><meta charset="utf-8"><title>${stu.name} - School CV</title></head>
      <body style="font-family:Arial,sans-serif;padding:24px;">
        <h1 style="margin-bottom:4px;">${stu.name || "Student"}</h1>
        <p style="color:#475569;">${cvData?.schoolName || ""} · ${stu.className || ""} ${stu.section || ""} · ${stu.admissionNo || ""}</p>
        <p><strong>Template:</strong> ${activeTpl.name}</p>
        <hr/>
        ${entries
          .map(
            (e) =>
              `<div style="margin-bottom:14px;">
                <h3 style="margin:0 0 4px 0;">${e.eventName || e.title || "Achievement"}</h3>
                <p style="margin:0;color:#475569;">Pillar: ${e.pillar || e.pillarName || "-"} | Level: ${e.level || "-"}</p>
                <p style="margin:4px 0;">${e.description || e.reflection || ""}</p>
              </div>`
          )
          .join("")}
      </body></html>
    `;
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(stu.name || "student").replace(/\s+/g, "_")}_School_CV.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (selectedStudentId) {
    const todayStr = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return (
      <Box
        className="sp-shell" sx={{ ...shellSx(accents.schoolCv), minHeight: "100%" }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.5, md: 2 },
            borderRadius: "4px",
            border: "1px solid #e2e8f0", borderTop: "3px solid #6366f1",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
            background: "#ffffff",
          }}
        >
          {/* Header */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 2.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <DescriptionOutlinedIcon sx={{ color: "#4f46e5" }} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>
                School CV
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<ArrowBackIcon />}
              onClick={() => setSelectedStudentId(null)}
              sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
            >
              All students
            </Button>
          </Box>

          {/* 2-Column CV Workspace */}
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "300px 1fr" }, gap: 2.5, alignItems: "start" }}>
            {/* Left Sidebar */}
            <Stack spacing={2}>
              {/* Student Card */}
              <Paper elevation={0} sx={{ p: 2, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #0ea5e9", bgcolor: "#ffffff" }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar
                    src={stu.photo || undefined}
                    sx={{ width: 54, height: 54, borderRadius: "4px", bgcolor: "#4f46e5", fontWeight: 800 }}
                    variant="rounded"
                  >
                    {(stu.name || "S").slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a", lineHeight: 1.2 }}>
                      {stu.name || "Loading..."}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 0.25 }}>
                      {stu.className} {stu.section} · {stu.admissionNo}
                    </Typography>
                    <Chip
                      label={stu.status === "Inactive" ? "Final CV" : "Active profile"}
                      size="small"
                      sx={{
                        mt: 0.75,
                        height: 20,
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        bgcolor: stu.status === "Inactive" ? "#fee2e2" : "#dcfce7",
                        color: stu.status === "Inactive" ? "#b91c1c" : "#15803d",
                      }}
                    />
                  </Box>
                </Stack>
              </Paper>

              {/* IN THIS CV */}
              <Paper elevation={0} sx={{ p: 2, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #14b8a6", bgcolor: "#ffffff" }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: "#475569", display: "block", mb: 1.25 }}>
                  IN THIS CV
                </Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1 }}>
                  <Box sx={{ p: 1.25, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>{summary.verifiedRecords ?? 0}</Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", lineHeight: 1.2, display: "block" }}>verified entries</Typography>
                  </Box>
                  <Box sx={{ p: 1.25, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>{summary.areasCovered ?? 0}/{summary.totalAreas ?? 0}</Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", lineHeight: 1.2, display: "block" }}>areas covered</Typography>
                  </Box>
                  <Box sx={{ p: 1.25, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>{summary.evidenceLinks ?? 0}</Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", lineHeight: 1.2, display: "block" }}>evidence links</Typography>
                  </Box>
                </Box>
              </Paper>

              {/* CV AS ON */}
              <Paper elevation={0} sx={{ p: 2, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #f59e0b", bgcolor: "#ffffff" }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: "#475569", display: "block", mb: 0.5 }}>
                  CV AS ON
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a", mb: 1 }}>
                  {todayStr}
                </Typography>
                <Chip
                  label="Today"
                  size="small"
                  clickable
                  onClick={() => setSelectedGradeChip("Today")}
                  sx={{
                    fontWeight: 700,
                    mb: 2,
                    bgcolor: selectedGradeChip === "Today" ? "#1e293b" : "#f1f5f9",
                    color: selectedGradeChip === "Today" ? "#ffffff" : "#475569",
                  }}
                />

                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.5, borderTop: "2px solid #ea580c", pt: 0.75, mb: 1.25 }}>
                  {["G6", "G7", "G8", "G9", "G10", "G11", "G12"].map((g) => (
                    <Typography
                      key={g}
                      variant="caption"
                      onClick={() => setSelectedGradeChip(g)}
                      sx={{
                        textAlign: "center",
                        fontWeight: selectedGradeChip === g ? 800 : 600,
                        color: selectedGradeChip === g ? "#ea580c" : "#64748b",
                        cursor: "pointer",
                      }}
                    >
                      {g}
                    </Typography>
                  ))}
                </Box>

                <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 1 }}>
                  Pick a past grade to see the CV as it stood on 31 May of that year.
                </Typography>
                <Typography
                  variant="caption"
                  onClick={() => setShowTimelineTable((p) => !p)}
                  sx={{ color: "#4f46e5", fontWeight: 700, cursor: "pointer" }}
                >
                  {showTimelineTable ? "▼ Hide table" : "▶ Show as a table"}
                </Typography>
              </Paper>
            </Stack>

            {/* Right Main Panel */}
            <Box>
              {/* 6 Template Cards */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)", lg: "repeat(6, 1fr)" }, gap: 1, mb: 1.5 }}>
                {TEMPLATES.map((tpl) => {
                  const active = activeTemplate === tpl.id;
                  return (
                    <Paper
                      key={tpl.id}
                      elevation={0}
                      onClick={() => setActiveTemplate(tpl.id)}
                      sx={{
                        p: 1.25,
                        borderRadius: "4px",
                        cursor: "pointer",
                        border: active ? "2px solid #0f172a" : "1px solid #e2e8f0",
                        bgcolor: active ? "#f8fafc" : "#ffffff",
                      }}
                    >
                      <Typography variant="caption" sx={{ fontSize: "0.65rem", fontWeight: 800, color: "#64748b", display: "block" }}>
                        {tpl.tag}
                      </Typography>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "#0f172a", lineHeight: 1.25, display: "block" }}>
                        {tpl.name}
                      </Typography>
                    </Paper>
                  );
                })}
              </Box>

              {/* Template Description + Download CV */}
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
                <Typography variant="caption" sx={{ color: "#475569" }}>
                  <strong>{activeTpl.name}:</strong> {activeTpl.desc}
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  disabled={entries.length === 0}
                  onClick={handleDownloadDocx}
                  sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700, background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}
                >
                  Download CV (.docx)
                </Button>
              </Box>

              {/* CV Preview Surface */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 4 },
                  borderRadius: "4px",
                  border: "1px solid #e2e8f0", borderTop: "3px solid #ec4899",
                  bgcolor: "#f1f5f9",
                  minHeight: 320,
                  display: "flex",
                  alignItems: entries.length === 0 ? "center" : "stretch",
                  justifyContent: entries.length === 0 ? "center" : "flex-start",
                }}
              >
                {loading?.cv ? (
                  <Typography variant="body2" color="text.secondary">Loading CV...</Typography>
                ) : entries.length === 0 ? (
                  <Paper elevation={0} sx={{ p: 4, borderRadius: "4px", textAlign: "center", bgcolor: "#ffffff", border: "1px solid #e2e8f0", borderTop: "3px solid #22c55e", maxWidth: 420 }}>
                    <DescriptionOutlinedIcon sx={{ fontSize: 40, color: "#cbd5e1", mb: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a" }}>
                      Nothing to put on the CV yet
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#64748b" }}>
                      Entries appear here once a teacher verifies them.
                    </Typography>
                  </Paper>
                ) : (
                  <Paper elevation={0} sx={{ p: 3, borderRadius: "4px", bgcolor: "#ffffff", width: "100%", border: "1px solid #e2e8f0", borderTop: "3px solid #8b5cf6" }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>{stu.name}</Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
                      {cvData?.schoolName} · {stu.className} {stu.section} · {stu.admissionNo} · {activeTpl.name}
                    </Typography>
                    <Stack spacing={1.5}>
                      {entries.map((en, i) => (
                        <Box key={en._id || i} sx={{ p: 1.5, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                            <Typography variant="subtitle2" fontWeight={800}>{en.eventName || en.title || "Verified Entry"}</Typography>
                            <Chip label={en.pillar || en.pillarName || "Profile"} size="small" sx={{ bgcolor: "#eef2ff", color: "#4f46e5", fontWeight: 700 }} />
                          </Stack>
                          {(en.description || en.reflection) && (
                            <Typography variant="body2" sx={{ color: "#475569", mt: 0.5 }}>{en.description || en.reflection}</Typography>
                          )}
                        </Box>
                      ))}
                    </Stack>
                  </Paper>
                )}
              </Paper>
            </Box>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx(accents.schoolCv), minHeight: "100%" }}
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
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2.5, pb: 1.5, borderBottom: "2px solid #f1f5f9" }}>
          <DescriptionOutlinedIcon sx={{ color: "#4f46e5" }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              color: "#1c2541",
              fontSize: { xs: "1.00rem", md: "1.17rem" },
            }}
          >
            School CV
          </Typography>
        </Box>

        {/* Filter Row */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1.4fr 1fr 1fr 1.2fr auto" },
            gap: 1.5,
            alignItems: "center",
            mb: 2.5,
          }}
        >
          <TextField
            size="small"
            placeholder="Name or admission no."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  {q ? <IconButton size="small" aria-label="Clear search" onClick={() => { setQ(""); setPage(1); }} edge="end" sx={{ mr: 0.25 }}><CloseIcon sx={{ fontSize: 15 }} /></IconButton> : null}
                  <SearchIcon fontSize="small" sx={{ color: "#6366f1" }} />
                </InputAdornment>
              ),
            }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", bgcolor: "#f8fafc" } }}
          />

          <FormControl fullWidth size="small">
            <Select displayEmpty value={classId} onChange={(e) => { setClassId(e.target.value); setPage(1); }} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Class</MenuItem>
              {classes.map((c) => <MenuItem key={c._id} value={c._id}>{c.class_text}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <Select displayEmpty value={section} onChange={(e) => { setSection(e.target.value); setPage(1); }} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="">Section</MenuItem>
              {sections.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <Select value={includeLeft} onChange={(e) => { setIncludeLeft(e.target.value); setPage(1); }} sx={{ borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <MenuItem value="false">Currently studying</MenuItem>
              <MenuItem value="true">All students (incl. left)</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            onClick={handleReset}
            sx={{ height: 38, borderRadius: "4px", textTransform: "none", fontWeight: 600, borderColor: "#cbd5e1", color: "#475569" }}
          >
            Reset
          </Button>
        </Box>

        {/* Table */}
        <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow sx={{ background: "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)", "& th": { color: "#ffffff", fontWeight: 700, fontSize: "0.67rem", py: 1.3, borderBottom: "none", whiteSpace: "nowrap" } }}>
                <TableCell>S.no</TableCell>
                <TableCell>Username</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Section</TableCell>
                <TableCell>Roll No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Admission No.</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                    <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                    <Typography variant="body2" fontWeight={600} color="#94a3b8">
                      No Data
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                students.map((row, idx) => (
                  <TableRow key={row.id || idx} hover sx={{ bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                    <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>
                      {((studentsPagination.page || page) - 1) * limit + idx + 1}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#4f46e5" }}>{row.username || "-"}</TableCell>
                    <TableCell>{row.className || "-"}</TableCell>
                    <TableCell>{row.section || "-"}</TableCell>
                    <TableCell>{row.rollNumber || "-"}</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#2563eb" }}>{row.name}</TableCell>
                    <TableCell>{row.admissionNo || "-"}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<DescriptionOutlinedIcon fontSize="small" />}
                        onClick={() => openStudentCV(row.id)}
                        sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700, borderColor: "#cbd5e1", color: "#334155" }}
                      >
                        Open CV
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dynamic Pagination */}
        <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 1.5 }}>
          <Typography variant="body2" sx={{ color: "#475569", fontWeight: 600 }}>
            {(studentsPagination.total || 0) === 0
              ? "0 of 0"
              : `${((studentsPagination.page || page) - 1) * limit + 1}-${Math.min(
                  studentsPagination.total || 0,
                  (studentsPagination.page || page) * limit
                )} of ${studentsPagination.total || 0}`}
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
              {[10, 20, 50, 100].map((sz) => (
                <MenuItem key={sz} value={sz}>
                  {sz} / page
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>
    </Box>
  );
}

export default function SchoolCV() {
  return (
    <ProfileThemeProvider>
      <SchoolCVInner />
    </ProfileThemeProvider>
  );
}
