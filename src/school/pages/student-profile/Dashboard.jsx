import React, { useEffect } from "react";
import { ProfileThemeProvider, shellSx, accents } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GridViewIcon from "@mui/icons-material/GridView";
import EqualizerIcon from "@mui/icons-material/Equalizer";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import DescriptionIcon from "@mui/icons-material/Description";
import { fetchStudentProfileDashboard } from "../../../state/studentProfileSlice";

const fmtDate = (d) => {
  if (!d) return "Never";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "Never";
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

function StudentProfileDashboardInner() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { dashboard, loading } = useSelector((state) => state.studentProfile || {});
  const d = dashboard || {};

  useEffect(() => {
    dispatch(fetchStudentProfileDashboard());
  }, [dispatch]);

  const totalStudents = d.totalStudents ?? 0;
  const updatedThisWindow = d.updatedThisWindow ?? 0;
  const updatedPct = totalStudents > 0 ? Math.round((updatedThisWindow / totalStudents) * 100) : 0;
  const waitingForVerification = d.waitingForVerification ?? 0;
  const overdueQueue = d.overdueQueue ?? 0;
  const noEvidenceThisYear = d.noEvidenceThisYear ?? 0;
  const noEvidencePct = d.noEvidencePct ?? 0;
  const grade12Ready = d.grade12Ready ?? 0;
  const grade12Total = d.grade12Total ?? 0;
  const pillarParticipation = Array.isArray(d.pillarParticipation) ? d.pillarParticipation : [];
  const strengthByGrade = Array.isArray(d.strengthByGrade) ? d.strengthByGrade : [];
  const notUpdatedList = Array.isArray(d.notUpdatedList) ? d.notUpdatedList : [];
  const newJoiners = d.newJoiners || { total: 0, addedHighlights: 0, notAddedYet: 0, byGrade: {} };
  const tcsReceived = d.tcsReceived ?? 0;

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx("#6366f1"), minHeight: "100%" }}
    >
      {/* Header Card */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 2.75 },
          mb: 2.5,
          borderRadius: "4px",
          border: "1px solid #e2e8f0", borderTop: "3px solid #6366f1",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
          background: "#ffffff",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <DashboardIcon sx={{ color: "#ea580c" }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                color: "#1c2541",
              }}
            >
              Student Profile Dashboard
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>
            {totalStudents} students · Grades 6 to 12
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            startIcon={<GridViewIcon />}
            onClick={() => navigate("/school/student-profile/hub")}
            sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700, borderColor: "#cbd5e1", color: "#334155" }}
          >
            Profile Hub
          </Button>
          <Button
            variant="contained"
            startIcon={<CheckCircleOutlineIcon />}
            onClick={() => navigate("/school/student-profile/verification")}
            sx={{
              borderRadius: "4px",
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              boxShadow: "0 4px 12px rgba(234, 88, 12, 0.28)",
            }}
          >
            Verify Entries
          </Button>
        </Stack>
      </Paper>

      {/* 4 KPI Stat Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2.5,
        }}
      >
        {/* Card 1 */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: "4px",
            border: "1px solid #e2e8f0", borderTop: "3px solid #0ea5e9",
            borderTop: "4px solid #f97316",
            textAlign: "center",
            background: "#ffffff",
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)",
          }}
        >
          <Box sx={{ width: 38, height: 38, borderRadius: "5px", mx: "auto", mb: 1.25, bgcolor: "#fff7ed", color: "#ea580c", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AutorenewIcon fontSize="small" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a" }}>
            {updatedThisWindow}
            <Box component="span" sx={{ fontSize: "1.01rem", color: "#94a3b8", fontWeight: 600 }}> / {totalStudents}</Box>
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mt: 0.5, mb: 1.25 }}>
            UPDATED THIS WINDOW
          </Typography>
          <LinearProgress
            variant="determinate"
            value={updatedPct}
            sx={{ height: 6, borderRadius: "3px", bgcolor: "#f1f5f9", "& .MuiLinearProgress-bar": { bgcolor: "#f97316" } }}
          />
        </Paper>

        {/* Card 2 */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: "4px",
            border: "1px solid #e2e8f0", borderTop: "3px solid #14b8a6",
            borderTop: "4px solid #eab308",
            textAlign: "center",
            background: "#ffffff",
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)",
          }}
        >
          <Box sx={{ width: 38, height: 38, borderRadius: "5px", mx: "auto", mb: 1.25, bgcolor: "#fefce8", color: "#ca8a04", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <HourglassEmptyIcon fontSize="small" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a" }}>{waitingForVerification}</Typography>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mt: 0.5 }}>
            WAITING FOR VERIFICATION
          </Typography>
          <Typography variant="caption" sx={{ color: "#ea580c", fontWeight: 600 }}>
            {overdueQueue} overdue in teachers&apos; queue
          </Typography>
        </Paper>

        {/* Card 3 */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: "4px",
            border: "1px solid #e2e8f0", borderTop: "3px solid #f59e0b",
            borderTop: "4px solid #ef4444",
            textAlign: "center",
            background: "#ffffff",
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)",
          }}
        >
          <Box sx={{ width: 38, height: 38, borderRadius: "5px", mx: "auto", mb: 1.25, bgcolor: "#fef2f2", color: "#dc2626", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ErrorOutlineIcon fontSize="small" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a" }}>{noEvidenceThisYear}</Typography>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mt: 0.5 }}>
            NO EVIDENCE THIS YEAR
          </Typography>
          <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>
            {noEvidencePct}% of students
          </Typography>
        </Paper>

        {/* Card 4 */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: "4px",
            border: "1px solid #e2e8f0", borderTop: "3px solid #ec4899",
            borderTop: "4px solid #16a34a",
            textAlign: "center",
            background: "#ffffff",
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)",
          }}
        >
          <Box sx={{ width: 38, height: 38, borderRadius: "5px", mx: "auto", mb: 1.25, bgcolor: "#dcfce7", color: "#15803d", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <EmojiEventsIcon fontSize="small" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#0f172a" }}>
            {grade12Ready}
            <Box component="span" sx={{ fontSize: "1.01rem", color: "#94a3b8", fontWeight: 600 }}> / {grade12Total}</Box>
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mt: 0.5 }}>
            GRADE 12 READY FOR UNIVERSITY
          </Typography>
          <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>
            rated Strong or Distinctive
          </Typography>
        </Paper>
      </Box>

      {/* Middle Row: Pillar Participation + Profile Strength */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.35fr 1fr" },
          gap: 2,
          mb: 2.5,
          alignItems: "start",
        }}
      >
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #22c55e", background: "#ffffff", boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <GridViewIcon sx={{ color: "#8b5cf6", fontSize: 18 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a" }}>
              Pillar Participation by Grade
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
            Share of students in each grade with at least one verified entry in the pillar this year.
          </Typography>

          {loading.dashboard ? (
            <Typography variant="body2" color="text.secondary">Loading...</Typography>
          ) : pillarParticipation.length === 0 || (d.verifiedEntriesCount ?? 0) === 0 ? (
            <Typography variant="body2" sx={{ color: "#64748b", py: 2 }}>
              No verified entries yet.
            </Typography>
          ) : (
            <Stack spacing={1.25}>
              {pillarParticipation.map((p) => (
                <Box key={p.pillar}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.4 }}>
                    <Typography variant="caption" fontWeight={700}>{p.pillar}</Typography>
                    <Typography variant="caption" fontWeight={700} color="#8b5cf6">{p.pct}% ({p.count})</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={p.pct} sx={{ height: 8, borderRadius: "3px", bgcolor: "#f1f5f9", "& .MuiLinearProgress-bar": { bgcolor: "#8b5cf6" } }} />
                </Box>
              ))}
            </Stack>
          )}
        </Paper>

        <Paper elevation={0} sx={{ p: 2.5, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #8b5cf6", background: "#ffffff", boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <EqualizerIcon sx={{ color: "#0ea5e9", fontSize: 18 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a" }}>
              Profile Strength by Grade
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
            How many pillars each student has covered with verified entries.
          </Typography>

          <Stack spacing={1.25}>
            {(strengthByGrade.length ? strengthByGrade : [6, 7, 8, 9, 10, 11, 12].map((g) => ({ grade: `Grade ${g}`, total: 0, beginning: 0, growing: 0, strong: 0, distinctive: 0 }))).map((row) => {
              const t = row.total || 1;
              const segs = [
                { pct: (row.beginning / t) * 100, color: "#fed7aa" },
                { pct: (row.growing / t) * 100, color: "#fdba74" },
                { pct: (row.strong / t) * 100, color: "#f97316" },
                { pct: (row.distinctive / t) * 100, color: "#c2410c" },
              ];
              return (
                <Box key={row.grade} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Typography variant="caption" sx={{ width: 58, fontWeight: 600, color: "#475569" }}>{row.grade}</Typography>
                  <Box sx={{ flex: 1, height: 14, borderRadius: "3px", bgcolor: "#f1f5f9", overflow: "hidden", display: "flex" }}>
                    {row.total > 0 &&
                      segs.map((s, idx) =>
                        s.pct > 0 ? <Box key={idx} sx={{ width: `${s.pct}%`, height: "100%", bgcolor: s.color }} /> : null
                      )}
                  </Box>
                </Box>
              );
            })}
          </Stack>

          <Stack direction="row" spacing={1.75} flexWrap="wrap" useFlexGap sx={{ mt: 2.25 }}>
            {[
              { label: "Beginning", color: "#fed7aa" },
              { label: "Growing", color: "#fdba74" },
              { label: "Strong", color: "#f97316" },
              { label: "Distinctive", color: "#c2410c" },
            ].map((lg) => (
              <Box key={lg.label} sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
                <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: lg.color }} />
                <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>{lg.label}</Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      </Box>

      {/* Bottom Row */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.35fr 1fr" },
          gap: 2,
          alignItems: "start",
        }}
      >
        {/* Not Updated This Window */}
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #f4512c", background: "#ffffff", boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <AccessTimeIcon sx={{ color: "#f59e0b", fontSize: 18 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a" }}>
              Not Updated This Window
            </Typography>
            <Chip label={notUpdatedList.length} size="small" sx={{ bgcolor: "#fffbeb", color: "#b45309", fontWeight: 700, height: 24 }} />
          </Box>
          <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 1.75 }}>
            Students with no entry in the current update window.
          </Typography>

          <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: "4px" }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                  <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">Last Update</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {notUpdatedList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 3, color: "#94a3b8", fontWeight: 600 }}>
                      Everyone has updated this window.
                    </TableCell>
                  </TableRow>
                ) : (
                  notUpdatedList.map((stu) => (
                    <TableRow key={stu.id} hover>
                      <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>{stu.name}</TableCell>
                      <TableCell sx={{ color: "#4f46e5", fontWeight: 600 }}>{stu.className}</TableCell>
                      <TableCell align="right" sx={{ color: "#64748b" }}>{fmtDate(stu.lastUpdate)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Right Stack: New Joiners + TCs Received */}
        <Stack spacing={2}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #6366f1", background: "#ffffff", boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
              <PersonAddAltIcon sx={{ color: "#14b8a6", fontSize: 18 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a" }}>
                New Joiners This Year
              </Typography>
              <Chip label={newJoiners.total} size="small" sx={{ bgcolor: "#f0fdfa", color: "#0f766e", fontWeight: 700, height: 24 }} />
            </Box>
            <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 1.75 }}>
              Profiles start in the grade they joined; levels are judged against their time at school.
            </Typography>

            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5, mb: 1.75 }}>
              <Box sx={{ p: 1.5, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>{newJoiners.addedHighlights}</Typography>
                <Typography variant="caption" sx={{ color: "#64748b" }}>added previous-school highlights</Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>{newJoiners.notAddedYet}</Typography>
                <Typography variant="caption" sx={{ color: "#64748b" }}>not added yet</Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {["G7", "G8", "G9", "G10", "G11", "G12"].map((g) => (
                <Chip
                  key={g}
                  label={`${g}  ${newJoiners.byGrade?.[g] ?? 0}`}
                  size="small"
                  sx={{ bgcolor: "#f8fafc", border: "1px solid #e2e8f0", fontWeight: 700, color: "#334155" }}
                />
              ))}
            </Stack>
          </Paper>

          <Paper elevation={0} sx={{ p: 2.5, borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #0ea5e9", background: "#ffffff", boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.75 }}>
              <DescriptionIcon sx={{ color: "#ec4899", fontSize: 18 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a" }}>
                TCs Received
              </Typography>
              <Chip label={tcsReceived} size="small" sx={{ bgcolor: "#fdf2f8", color: "#be185d", fontWeight: 700, height: 24 }} />
            </Box>
            <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
              {tcsReceived === 0 ? "No TCs issued this session." : `${tcsReceived} TC(s) issued this session.`}
              <br />
              A student&apos;s profile closes on the TC date and their CV becomes a Final CV.
            </Typography>
            <Button
              variant="outlined"
              startIcon={<DescriptionIcon />}
              onClick={() => navigate("/school/leaving-certificate")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                borderColor: "#f97316",
                color: "#ea580c",
                "&:hover": { bgcolor: "#fff7ed", borderColor: "#ea580c" },
              }}
            >
              Open TC Records
            </Button>
          </Paper>
        </Stack>
      </Box>
    </Box>
  );
}

export default function StudentProfileDashboard() {
  return (
    <ProfileThemeProvider>
      <StudentProfileDashboardInner />
    </ProfileThemeProvider>
  );
}
