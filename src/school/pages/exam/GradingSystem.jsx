import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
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
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  createExam,
  deleteExam,
  fetchExam,
  fetchExamOptions,
  updateExam,
} from "../../../state/examSlice";
import { DeleteConfirmDialog, ExamNotices, getCurrentAcademicSession } from "./examShared";

const RESOURCE = "grading-system";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];
const EMPTY_BAND = { minPercentage: "", grade: "", gradePoint: "", description: "" };

export default function GradingSystem() {
  const dispatch = useDispatch();
  const records = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const loading = useSelector((s) => Boolean(s.exam?.loading?.[RESOURCE]));
  const options = useSelector((s) => s.exam?.options || {});
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  // Top Grading System form
  const [editingSystem, setEditingSystem] = useState(null);
  const [systemForm, setSystemForm] = useState({ name: "", description: "", session: "" });
  const [systemError, setSystemError] = useState("");
  const currentSession = getCurrentAcademicSession(options, allMasterSettings);

  // Per-system Grading Pattern form & search state keyed by system _id
  const [bandForms, setBandForms] = useState({});
  const [bandEdits, setBandEdits] = useState({});
  const [bandErrors, setBandErrors] = useState({});
  const [bandSearchOpen, setBandSearchOpen] = useState({});
  const [bandSearch, setBandSearch] = useState({});

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [bandDelete, setBandDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchExam(RESOURCE));
    dispatch(fetchExamOptions());
  }, [dispatch]);

  useEffect(() => {
    if (!editingSystem && currentSession) {
      setSystemForm((previous) => ({
        ...previous,
        session: previous.session || currentSession,
      }));
    }
  }, [currentSession, editingSystem]);

  const handleSystemEdit = (rec) => {
    setEditingSystem(rec);
    setSystemForm({
      name: rec.name || "",
      description: rec.description || "",
      session: rec.session || currentSession,
    });
    setSystemError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSystemCancel = () => {
    setEditingSystem(null);
    setSystemForm({ name: "", description: "", session: currentSession });
    setSystemError("");
  };

  const handleSystemSubmit = async (e) => {
    e.preventDefault();
    setSystemError("");
    const name = String(systemForm.name || "").trim();
    if (!name) {
      setSystemError("Grading System name is required.");
      return;
    }
    const payload = {
      name,
      description: String(systemForm.description || "").trim(),
      session: systemForm.session || editingSystem?.session || currentSession,
      grades: editingSystem?.grades || [],
      status: editingSystem?.status || "Active",
    };

    if (editingSystem?._id) {
      await dispatch(updateExam({ resource: RESOURCE, id: editingSystem._id, data: payload }));
    } else {
      await dispatch(createExam({ resource: RESOURCE, data: payload }));
    }
    handleSystemCancel();
  };

  const getBandForm = (sysId) => bandForms[sysId] || EMPTY_BAND;
  const setBandField = (sysId, key, val) =>
    setBandForms((prev) => ({
      ...prev,
      [sysId]: { ...(prev[sysId] || EMPTY_BAND), [key]: val },
    }));

  const handleBandEdit = (sysId, gradeRow, index) => {
    setBandEdits((prev) => ({ ...prev, [sysId]: index }));
    setBandForms((prev) => ({
      ...prev,
      [sysId]: {
        minPercentage: gradeRow.minPercentage ?? "",
        grade: gradeRow.grade || "",
        gradePoint: gradeRow.gradePoint ?? "",
        description: gradeRow.description || "",
      },
    }));
    setBandErrors((prev) => ({ ...prev, [sysId]: "" }));
  };

  const handleBandCancel = (sysId) => {
    setBandEdits((prev) => ({ ...prev, [sysId]: null }));
    setBandForms((prev) => ({ ...prev, [sysId]: EMPTY_BAND }));
    setBandErrors((prev) => ({ ...prev, [sysId]: "" }));
  };

  const handleBandSubmit = async (e, record) => {
    e.preventDefault();
    const sysId = record._id;
    const f = getBandForm(sysId);
    const minStr = String(f.minPercentage ?? "").trim();
    const grade = String(f.grade || "").trim();
    const ptStr = String(f.gradePoint ?? "").trim();

    if (!minStr || Number.isNaN(Number(minStr))) {
      setBandErrors((prev) => ({ ...prev, [sysId]: "Valid Min Percentage is required." }));
      return;
    }
    if (!grade) {
      setBandErrors((prev) => ({ ...prev, [sysId]: "Grade is required." }));
      return;
    }
    if (!ptStr || Number.isNaN(Number(ptStr))) {
      setBandErrors((prev) => ({ ...prev, [sysId]: "Valid Points is required." }));
      return;
    }

    setBandErrors((prev) => ({ ...prev, [sysId]: "" }));
    const nextBand = {
      minPercentage: Number(minStr),
      grade,
      gradePoint: Number(ptStr),
      description: String(f.description || "").trim(),
    };

    const grades = [...(record.grades || [])];
    const editIdx = bandEdits[sysId];
    if (editIdx !== null && editIdx !== undefined && editIdx >= 0) {
      grades[editIdx] = { ...grades[editIdx], ...nextBand };
    } else {
      grades.push(nextBand);
    }

    await dispatch(
      updateExam({
        resource: RESOURCE,
        id: sysId,
        data: {
          name: record.name,
          description: record.description || "",
          session: record.session || currentSession,
          grades,
          status: record.status || "Active",
        },
      })
    );
    handleBandCancel(sysId);
  };

  const handleConfirmBandDelete = async () => {
    if (!bandDelete?.record?._id) return;
    const { record, index } = bandDelete;
    const grades = (record.grades || []).filter((_, i) => i !== index);
    await dispatch(
      updateExam({
        resource: RESOURCE,
        id: record._id,
        data: {
          name: record.name,
          description: record.description || "",
          session: record.session || currentSession,
          grades,
          status: record.status || "Active",
        },
      })
    );
    setBandDelete(null);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        background: "linear-gradient(160deg,#f5f7ff 0%,#f8fafc 48%,#fff7ed 100%)",
        p: { xs: 1.5, sm: 2, md: 2.5 },
      }}
    >
      {/* Top Card: GRADING SYSTEM */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: "1px solid #e6e8f5",
          boxShadow: "0 4px 20px rgba(99,102,241,0.08)",
          overflow: "hidden",
          mb: 2.5,
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b)" }} />
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography
            sx={{
              background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
              fontSize: 13.5,
              letterSpacing: 0.4,
              textTransform: "uppercase",
              mb: 2,
            }}
          >
            {editingSystem ? "Edit Grading System" : "Grading System"}
          </Typography>

          {systemError ? (
            <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>
              {systemError}
            </Alert>
          ) : null}

          <Box
            component="form"
            onSubmit={handleSystemSubmit}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr auto" },
              gap: 2,
              alignItems: "end",
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                Grading System
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Grading System"
                value={systemForm.name}
                onChange={(e) => setSystemForm((p) => ({ ...p, name: e.target.value }))}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#6366f1" },
                  },
                }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Description
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Description"
                value={systemForm.description}
                onChange={(e) => setSystemForm((p) => ({ ...p, description: e.target.value }))}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(139,92,246,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
                  },
                }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Academic Session
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={systemForm.session || ""}
                onChange={(e) => setSystemForm((p) => ({ ...p, session: e.target.value }))}
                SelectProps={{ displayEmpty: true }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused fieldset": { borderColor: "#6366f1" },
                  },
                }}
              >
                <MenuItem value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>
                  Select Academic Session
                </MenuItem>
                {(options?.sessions || []).map((session) => (
                  <MenuItem key={session.value} value={session.value} sx={{ fontSize: 12.5 }}>
                    {session.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Stack direction="row" spacing={1}>
              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                sx={{
                  background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                  "&:hover": {
                    background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                    boxShadow: "0 5px 14px rgba(99,102,241,0.38)",
                  },
                  textTransform: "none",
                  fontSize: 12.5,
                  fontWeight: 600,
                  px: 2.5,
                  height: 38,
                  borderRadius: "4px",
                  boxShadow: "0 3px 10px rgba(99,102,241,0.28)",
                }}
              >
                {saving ? "Saving..." : editingSystem ? "Update" : "Submit"}
              </Button>
              {editingSystem ? (
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleSystemCancel}
                  sx={{
                    textTransform: "none",
                    fontSize: 12.5,
                    height: 38,
                    borderRadius: "4px",
                    color: "#64748b",
                    borderColor: "#cbd5e1",
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {/* Bottom Section: GRADING SYSTEM LIST */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: "1px solid #e2f5f2",
          boxShadow: "0 4px 20px rgba(20,184,166,0.08)",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#06b6d4,#10b981)" }} />
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography
            sx={{
              background: "linear-gradient(90deg,#0d9488,#06b6d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
              fontSize: 13.5,
              letterSpacing: 0.4,
              textTransform: "uppercase",
              mb: 2,
            }}
          >
            Grading System List
          </Typography>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress size={26} sx={{ color: "#6366f1" }} />
            </Box>
          ) : records.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 4,
                textAlign: "center",
                border: "1px dashed #cbd5e1",
                borderRadius: "6px",
                color: "#94a3b8",
                fontSize: 13,
              }}
            >
              No grading systems created yet. Add one above to configure grading patterns.
            </Paper>
          ) : (
            <Stack spacing={3}>
              {records.map((record) => {
                const sysId = record._id;
                const bForm = getBandForm(sysId);
                const bEditIdx = bandEdits[sysId];
                const bErr = bandErrors[sysId];
                const searchOpen = Boolean(bandSearchOpen[sysId]);
                const q = String(bandSearch[sysId] || "").trim().toLowerCase();
                const allGrades = Array.isArray(record.grades) ? record.grades : [];
                const filteredGrades = q
                  ? allGrades
                      .map((g, idx) => ({ g, idx }))
                      .filter(({ g }) =>
                        [g.grade, g.minPercentage, g.gradePoint, g.description]
                          .map((v) => String(v ?? "").toLowerCase())
                          .some((t) => t.includes(q))
                      )
                  : allGrades.map((g, idx) => ({ g, idx }));

                return (
                  <Box
                    key={sysId}
                    sx={{
                      border: "1px solid #e6e8f0",
                      borderRadius: "6px",
                      p: { xs: 1.5, sm: 2 },
                      bgcolor: "#fcfdff",
                    }}
                  >
                    {/* System Header */}
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      justifyContent="space-between"
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      spacing={1}
                      sx={{ mb: 2 }}
                    >
                      <Box>
                        <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
                          {record.name}
                        </Typography>
                        {record.description ? (
                          <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                            {record.description}
                          </Typography>
                        ) : null}
                      </Box>

                      <Stack direction="row" spacing={0.75}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<EditOutlinedIcon sx={{ fontSize: 13 }} />}
                          onClick={() => handleSystemEdit(record)}
                          sx={{
                            textTransform: "none",
                            fontSize: 11.5,
                            py: 0.25,
                            px: 1.25,
                            borderRadius: "3px",
                            color: "#4f46e5",
                            borderColor: "#a5b4fc",
                            bgcolor: "#eef2ff",
                            "&:hover": { borderColor: "#4f46e5", bgcolor: "#e0e7ff" },
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                          onClick={() => setConfirmDelete(record)}
                          sx={{
                            textTransform: "none",
                            fontSize: 11.5,
                            py: 0.25,
                            px: 1.25,
                            borderRadius: "3px",
                            color: "#e11d48",
                            borderColor: "#fda4af",
                            bgcolor: "#fff1f2",
                            "&:hover": { borderColor: "#e11d48", bgcolor: "#ffe4e6" },
                          }}
                        >
                          Remove
                        </Button>
                      </Stack>
                    </Stack>

                    {/* Nested Two-Column: GRADING PATTERN + GRADING PATTERN LIST */}
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", md: "300px minmax(0, 1fr)" },
                        gap: 2,
                        alignItems: "start",
                      }}
                    >
                      {/* Left: GRADING PATTERN */}
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          border: "1px solid #e6e8f5",
                          borderRadius: "6px",
                          bgcolor: "#fff",
                        }}
                      >
                        <Typography
                          sx={{
                            background: "linear-gradient(90deg,#f59e0b,#ec4899)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            fontWeight: 800,
                            fontSize: 12.5,
                            letterSpacing: 0.4,
                            textTransform: "uppercase",
                            mb: 2,
                          }}
                        >
                          {bEditIdx !== null && bEditIdx !== undefined ? "Edit Grading Pattern" : "Grading Pattern"}
                        </Typography>

                        {bErr ? (
                          <Alert severity="error" sx={{ mb: 1.5, fontSize: 11.5 }}>
                            {bErr}
                          </Alert>
                        ) : null}

                        <Box component="form" onSubmit={(e) => handleBandSubmit(e, record)}>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                            <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                            Min Percentage
                          </Typography>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            placeholder="Min Percentage"
                            value={bForm.minPercentage}
                            onChange={(e) => setBandField(sysId, "minPercentage", e.target.value)}
                            sx={{
                              mb: 1.5,
                              "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 },
                            }}
                          />

                          <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                            <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                            Grade
                          </Typography>
                          <TextField
                            fullWidth
                            size="small"
                            placeholder="Grade"
                            value={bForm.grade}
                            onChange={(e) => setBandField(sysId, "grade", e.target.value)}
                            sx={{
                              mb: 1.5,
                              "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 },
                            }}
                          />

                          <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                            <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                            Points
                          </Typography>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            placeholder="Points"
                            value={bForm.gradePoint}
                            onChange={(e) => setBandField(sysId, "gradePoint", e.target.value)}
                            sx={{
                              mb: 1.5,
                              "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 },
                            }}
                          />

                          <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155", mb: 0.5 }}>
                            Description
                          </Typography>
                          <TextField
                            fullWidth
                            multiline
                            minRows={2}
                            placeholder="Description"
                            value={bForm.description}
                            onChange={(e) => setBandField(sysId, "description", e.target.value)}
                            sx={{
                              mb: 2,
                              "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 },
                            }}
                          />

                          <Box sx={{ borderTop: "1px solid #eef0f4", pt: 1.5, display: "flex", justifyContent: "flex-end", gap: 1 }}>
                            {bEditIdx !== null && bEditIdx !== undefined ? (
                              <Button
                                type="button"
                                size="small"
                                variant="outlined"
                                onClick={() => handleBandCancel(sysId)}
                                sx={{ textTransform: "none", fontSize: 12, color: "#64748b", borderColor: "#cbd5e1" }}
                              >
                                Cancel
                              </Button>
                            ) : null}
                            <Button
                              type="submit"
                              size="small"
                              variant="contained"
                              disabled={saving}
                              sx={{
                                background: "linear-gradient(90deg,#f59e0b,#ec4899)",
                                "&:hover": { opacity: 0.92 },
                                textTransform: "none",
                                fontSize: 12,
                                fontWeight: 600,
                                px: 2.25,
                                borderRadius: "4px",
                                boxShadow: "0 3px 10px rgba(236,72,153,0.25)",
                              }}
                            >
                              {saving ? "Saving..." : bEditIdx !== null && bEditIdx !== undefined ? "Update" : "Submit"}
                            </Button>
                          </Box>
                        </Box>
                      </Paper>

                      {/* Right: GRADING PATTERN LIST */}
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          border: "1px solid #e2f5f2",
                          borderRadius: "6px",
                          bgcolor: "#fff",
                          minWidth: 0,
                        }}
                      >
                        <Typography
                          sx={{
                            background: "linear-gradient(90deg,#6366f1,#14b8a6)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            fontWeight: 800,
                            fontSize: 12.5,
                            letterSpacing: 0.4,
                            textTransform: "uppercase",
                            mb: 1.5,
                          }}
                        >
                          Grading Pattern List
                        </Typography>

                        {searchOpen ? (
                          <Box sx={{ mb: 1.5 }}>
                            <TextField
                              fullWidth
                              size="small"
                              autoFocus
                              placeholder="Search grade, min %, points, description..."
                              value={bandSearch[sysId] || ""}
                              onChange={(e) => setBandSearch((prev) => ({ ...prev, [sysId]: e.target.value }))}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: 15, color: "#6366f1" }} />
                                  </InputAdornment>
                                ),
                                endAdornment: bandSearch[sysId] ? (
                                  <InputAdornment position="end">
                                    <IconButton
                                      size="small"
                                      onClick={() => setBandSearch((prev) => ({ ...prev, [sysId]: "" }))}
                                    >
                                      <CloseIcon sx={{ fontSize: 14 }} />
                                    </IconButton>
                                  </InputAdornment>
                                ) : null,
                              }}
                              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12 } }}
                            />
                          </Box>
                        ) : null}

                        <TableContainer
                          sx={{
                            border: "1px solid #e6e8f0",
                            borderRadius: "4px",
                            overflowX: "auto",
                          }}
                        >
                          <Table size="small" sx={{ minWidth: 500 }}>
                            <TableHead>
                              <TableRow sx={{ background: "linear-gradient(90deg,#f4f5ff,#f0fdfa)" }}>
                                <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.1 }}>
                                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                    <span>Grade</span>
                                    <IconButton
                                      size="small"
                                      onClick={() =>
                                        setBandSearchOpen((prev) => ({ ...prev, [sysId]: !prev[sysId] }))
                                      }
                                      sx={{ p: 0.25, color: searchOpen ? "#6366f1" : "#64748b" }}
                                    >
                                      <SearchIcon sx={{ fontSize: 15 }} />
                                    </IconButton>
                                  </Box>
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.1 }}>
                                  Min Percentage
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.1 }}>
                                  Points
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.1 }}>
                                  Description
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.1 }}>
                                  Action
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {filteredGrades.length > 0 ? (
                                filteredGrades.map(({ g, idx }) => {
                                  const accent = ACCENTS[idx % ACCENTS.length];
                                  return (
                                    <TableRow key={`${sysId}-${idx}`} hover sx={{ "&:hover": { bgcolor: "#f8fafc" } }}>
                                      <TableCell>
                                        <Chip
                                          size="small"
                                          label={g.grade || "-"}
                                          sx={{
                                            fontWeight: 700,
                                            fontSize: 11.5,
                                            bgcolor: `${accent}18`,
                                            color: accent,
                                            borderRadius: "4px",
                                            height: 22,
                                          }}
                                        />
                                      </TableCell>
                                      <TableCell sx={{ fontSize: 12.5, color: "#1e293b", fontWeight: 500 }}>
                                        {g.minPercentage ?? "-"}
                                      </TableCell>
                                      <TableCell sx={{ fontSize: 12.5, color: "#0f766e", fontWeight: 600 }}>
                                        {g.gradePoint ?? "-"}
                                      </TableCell>
                                      <TableCell sx={{ fontSize: 12.5, color: "#475569" }}>
                                        {g.description || "-"}
                                      </TableCell>
                                      <TableCell>
                                        <Stack direction="row" spacing={0.75}>
                                          <Button
                                            size="small"
                                            variant="outlined"
                                            startIcon={<EditOutlinedIcon sx={{ fontSize: 13 }} />}
                                            onClick={() => handleBandEdit(sysId, g, idx)}
                                            sx={{
                                              textTransform: "none",
                                              fontSize: 11.5,
                                              py: 0.15,
                                              px: 1.1,
                                              minWidth: 0,
                                              borderRadius: "3px",
                                              color: "#4f46e5",
                                              borderColor: "#a5b4fc",
                                              bgcolor: "#eef2ff",
                                              "&:hover": { borderColor: "#4f46e5", bgcolor: "#e0e7ff" },
                                            }}
                                          >
                                            Edit
                                          </Button>
                                          <Button
                                            size="small"
                                            variant="outlined"
                                            startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                                            onClick={() => setBandDelete({ record, index: idx })}
                                            sx={{
                                              textTransform: "none",
                                              fontSize: 11.5,
                                              py: 0.15,
                                              px: 1.1,
                                              minWidth: 0,
                                              borderRadius: "3px",
                                              color: "#e11d48",
                                              borderColor: "#fda4af",
                                              bgcolor: "#fff1f2",
                                              "&:hover": { borderColor: "#e11d48", bgcolor: "#ffe4e6" },
                                            }}
                                          >
                                            Remove
                                          </Button>
                                        </Stack>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: "#94a3b8", fontSize: 12.5 }}>
                                    No grading pattern rows added yet.
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Paper>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
        </CardContent>
      </Card>

      <DeleteConfirmDialog
        record={confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          dispatch(deleteExam({ resource: RESOURCE, id: confirmDelete._id }));
          setConfirmDelete(null);
        }}
      />
      <DeleteConfirmDialog
        record={
          bandDelete
            ? {
                name: `grade "${bandDelete.record?.grades?.[bandDelete.index]?.grade || ""}" from "${bandDelete.record?.name || ""}"`,
              }
            : null
        }
        onClose={() => setBandDelete(null)}
        onConfirm={handleConfirmBandDelete}
      />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}
