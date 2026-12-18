import React, { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { keyframes } from "@mui/system";
import {
  EventAvailable as PresentIcon,
  EventBusy as AbsentIcon,
  FactCheck as TotalIcon,
  Insights as PercentIcon,
  Inbox as EmptyIcon,
  HowToReg as HeaderIcon,
} from "@mui/icons-material";
import { Pie } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";
import axios from "axios";
import { baseUrl } from "../../../environment";

Chart.register(ArcElement, Tooltip, Legend);

// ── Design tokens ────────────────────────────────────────────────────────────
const RADIUS = "4px"; // sab boxes me sirf halka corner
const C = {
  violet: "#6a1b9a",
  violetDark: "#4a148c",
  indigo: "#4f46e5",
  blue: "#1565c0",
  pink: "#d81b60",
  orange: "#ef6c00",
  teal: "#00897b",
  green: "#2e7d32",
  red: "#d32f2f",
};
const RAINBOW = `linear-gradient(90deg, ${C.violet}, ${C.blue}, ${C.teal}, ${C.orange}, ${C.pink})`;
const FS = { xs: "0.7rem", sm: "0.75rem", md: "0.8rem" };

const STATUS_STYLE = {
  Present: { bg: "#e8f5e9", fg: C.green, accent: C.green },
  Absent: { bg: "#ffebee", fg: C.red, accent: C.red },
};
const statusStyle = (status) =>
  STATUS_STYLE[status] || { bg: "#eceff1", fg: "#546e7a", accent: "#78909c" };

const percentColor = (p) => (p >= 75 ? C.green : p >= 50 ? C.orange : C.red);

// ── Animations ───────────────────────────────────────────────────────────────
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
`;

// ── Shared sx ────────────────────────────────────────────────────────────────
const cardSx = {
  borderRadius: RADIUS,
  border: "1px solid #e9def2",
  borderTop: "3px solid",
  borderImage: `${RAINBOW} 1`,
  boxShadow: "0 2px 10px rgba(106,27,154,0.07)",
  backgroundColor: "#fff",
};
const headCell = {
  fontWeight: 600,
  color: C.violetDark,
  fontSize: FS.xs,
  letterSpacing: "0.02em",
  whiteSpace: "nowrap",
  py: 1,
  borderBottom: `2px solid ${C.violet}22`,
};
const bodyCell = { fontSize: FS.sm, py: 0.75, borderBottomColor: "#f0e9f5" };
const chipSx = (bg, fg) => ({
  backgroundColor: bg,
  color: fg,
  fontSize: FS.xs,
  fontWeight: 600,
  height: 20,
  borderRadius: "3px",
  "& .MuiChip-label": { px: 0.9 },
});

const pad = (n) => String(n).padStart(2, "0");
const dateConvert = (date) => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
};
const dayName = (date) => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { weekday: "short" });
};

// ── Stat card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, color, icon, delay = 0 }) => (
  <Paper
    elevation={0}
    sx={{
      flex: "1 1 140px",
      display: "flex",
      alignItems: "center",
      gap: 1.25,
      px: 1.5,
      py: 1.25,
      borderRadius: RADIUS,
      backgroundColor: `${color}0d`,
      border: `1px solid ${color}26`,
      borderLeft: `3px solid ${color}`,
      animation: `${fadeUp} .45s ease ${delay}ms both`,
      transition: "transform .2s ease, box-shadow .2s ease",
      "&:hover": { transform: "translateY(-3px)", boxShadow: `0 6px 14px ${color}30` },
    }}
  >
    <Box
      sx={{
        width: 34,
        height: 34,
        display: "grid",
        placeItems: "center",
        color: "#fff",
        borderRadius: RADIUS,
        background: `linear-gradient(135deg, ${color}, ${color}bb)`,
        boxShadow: `0 3px 8px ${color}40`,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontSize: FS.xs, color: "text.secondary", lineHeight: 1.2 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: "1.15rem", fontWeight: 700, color, lineHeight: 1.3 }}>
        {value}
      </Typography>
    </Box>
  </Paper>
);

const AttendanceStudent = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [summary, setSummary] = useState({
    presentCount: 0,
    absentCount: 0,
    totalRecords: 0,
    attendancePercentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState(null);
  const [classDetails, setClassDetails] = useState(null);

  // Student ki details fetch karo
  useEffect(() => {
    const getStudentDetails = async () => {
      try {
        const resp = await axios.get(`${baseUrl}/student/fetch-own`);
        setStudentId(resp.data.data._id);
        setClassDetails({
          id: resp.data.data.student_class?._id,
          class: resp.data.data.student_class?.class_text,
        });
      } catch (e) {
        console.error("Error in student", e);
        setLoading(false); // warna loader hamesha chalta rahega
      }
    };
    getStudentDetails();
  }, []);

  // Attendance fetch karo
  useEffect(() => {
    if (!studentId) return;

    const fetchAttendanceData = async () => {
      try {
        const response = await axios.get(`${baseUrl}/attendance/${studentId}`);
        const records = response.data.data || response.data || [];
        setAttendanceData(records);

        if (response.data.summary) {
          setSummary(response.data.summary);
        } else {
          const presentCount = records.filter((r) => r.status === "Present").length;
          const absentCount = records.filter((r) => r.status === "Absent").length;
          const totalRecords = presentCount + absentCount;
          setSummary({
            presentCount,
            absentCount,
            totalRecords,
            attendancePercentage:
              totalRecords > 0 ? Number(((presentCount / totalRecords) * 100).toFixed(2)) : 0,
          });
        }
      } catch (error) {
        console.error("Error fetching attendance data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendanceData();
  }, [studentId]);

  // Latest date sabse upar
  const sortedRecords = useMemo(
    () =>
      Array.isArray(attendanceData)
        ? [...attendanceData].sort((a, b) => new Date(b.date) - new Date(a.date))
        : [],
    [attendanceData]
  );

  const chartData = {
    labels: ["Present", "Absent"],
    datasets: [
      {
        data: [summary.presentCount, summary.absentCount],
        backgroundColor: [C.teal, C.pink],
        borderColor: "#fff",
        borderWidth: 2,
        hoverOffset: 14,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    animation: { animateRotate: true, animateScale: true, duration: 900 },
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 10, boxHeight: 10, font: { size: 11 }, padding: 14 },
      },
      tooltip: { bodyFont: { size: 11 }, titleFont: { size: 11 }, cornerRadius: 4 },
    },
  };

  const pColor = percentColor(summary.attendancePercentage);
  const wrapperSx = {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f6f0fb 0%, #eef4fd 50%, #fdf0f5 100%)",
    py: { xs: 1.5, sm: 2.5 },
    "@media (prefers-reduced-motion: reduce)": {
      "& *": { animation: "none !important", transition: "none !important" },
    },
  };

  if (loading) {
    return (
      <Box sx={wrapperSx}>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", p: 6 }}>
          <CircularProgress size={28} thickness={4} sx={{ color: C.violet }} />
          <Typography sx={{ fontSize: FS.sm, color: "text.secondary", mt: 1 }}>
            Loading attendance...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={wrapperSx}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box
          sx={{
            mb: 2,
            display: "flex",
            flexWrap: "wrap",
            gap: 1.5,
            justifyContent: "space-between",
            alignItems: "center",
            animation: `${fadeUp} .4s ease both`,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                borderRadius: RADIUS,
                background: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
                boxShadow: `0 4px 10px ${C.violet}40`,
              }}
            >
              <HeaderIcon sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography
                sx={{ fontWeight: 700, fontSize: { xs: "1rem", sm: "1.2rem" }, color: C.violetDark, lineHeight: 1.2 }}
              >
                Your Attendance
              </Typography>
              {classDetails?.class && (
                <Typography sx={{ fontSize: FS.xs, color: "text.secondary" }}>
                  Class: {classDetails.class}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>

        {/* Stat cards */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
          <StatCard label="Present" value={summary.presentCount} color={C.teal} icon={<PresentIcon sx={{ fontSize: 19 }} />} delay={60} />
          <StatCard label="Absent" value={summary.absentCount} color={C.pink} icon={<AbsentIcon sx={{ fontSize: 19 }} />} delay={120} />
          <StatCard label="Total Days" value={summary.totalRecords} color={C.blue} icon={<TotalIcon sx={{ fontSize: 19 }} />} delay={180} />
          <StatCard label="Overall" value={`${summary.attendancePercentage}%`} color={pColor} icon={<PercentIcon sx={{ fontSize: 19 }} />} delay={240} />
        </Box>

        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 2, alignItems: "flex-start" }}>
          {/* Chart card */}
          <Paper
            elevation={0}
            sx={{
              ...cardSx,
              width: { xs: "100%", md: 320 },
              flexShrink: 0,
              p: 2,
              animation: `${fadeUp} .5s ease .15s both`,
            }}
          >
            <Typography sx={{ fontSize: FS.md, fontWeight: 700, color: C.violetDark, mb: 1.5 }}>
              Attendance Summary
            </Typography>

            {summary.totalRecords > 0 ? (
              <Box sx={{ maxWidth: 260, mx: "auto", animation: `${popIn} .6s ease .3s both` }}>
                <Pie data={chartData} options={chartOptions} />
              </Box>
            ) : (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <EmptyIcon sx={{ fontSize: 36, color: "#ce93d8" }} />
                <Typography sx={{ fontSize: FS.sm, color: "text.secondary" }}>No data yet</Typography>
              </Box>
            )}

            {/* Progress bar */}
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                <Typography sx={{ fontSize: FS.xs, color: "text.secondary" }}>Attendance</Typography>
                <Typography sx={{ fontSize: FS.xs, fontWeight: 700, color: pColor }}>
                  {summary.attendancePercentage}%
                </Typography>
              </Box>
              <Box sx={{ height: 6, borderRadius: "3px", backgroundColor: "#eceff1", overflow: "hidden" }}>
                <Box
                  sx={{
                    height: "100%",
                    width: `${Math.min(summary.attendancePercentage, 100)}%`,
                    borderRadius: "3px",
                    background: `linear-gradient(90deg, ${pColor}, ${pColor}aa)`,
                    transition: "width 1s ease .3s",
                  }}
                />
              </Box>
            </Box>
          </Paper>

          {/* Records table */}
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              ...cardSx,
              flex: 1,
              width: "100%",
              maxHeight: 520,
              overflowX: "auto",
              boxShadow: "0 2px 12px rgba(106,27,154,0.08)",
              animation: `${fadeUp} .5s ease .22s both`,
            }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 300 }}>
              <TableHead>
                <TableRow>
                  {["#", "Date", "Day", "Status"].map((h) => (
                    <TableCell
                      key={h}
                      sx={{
                        ...headCell,
                        background: "linear-gradient(90deg, #f3e5f5 0%, #e3f2fd 50%, #fce4ec 100%)",
                      }}
                    >
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 5, border: 0 }}>
                      <EmptyIcon sx={{ fontSize: 40, color: "#ce93d8", animation: `${popIn} .5s ease both` }} />
                      <Typography sx={{ fontSize: FS.md, color: "text.secondary" }}>
                        No attendance records found
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedRecords.map((record, index) => {
                    const st = statusStyle(record.status);
                    return (
                      <TableRow
                        key={record._id || index}
                        hover
                        sx={{
                          animation: `${fadeUp} .35s ease both`,
                          animationDelay: `${Math.min(index, 12) * 30}ms`,
                          transition: "background-color .2s ease",
                          "& td:first-of-type": {
                            borderLeft: "3px solid transparent",
                            transition: "border-color .2s ease",
                          },
                          "&:hover": { backgroundColor: `${st.accent}0d !important` },
                          "&:hover td:first-of-type": { borderLeftColor: st.accent },
                        }}
                      >
                        <TableCell sx={{ ...bodyCell, color: "text.secondary", width: 48 }}>
                          {index + 1}
                        </TableCell>
                        <TableCell sx={{ ...bodyCell, fontWeight: 600 }}>
                          {dateConvert(record.date)}
                        </TableCell>
                        <TableCell sx={{ ...bodyCell, color: C.blue }}>{dayName(record.date)}</TableCell>
                        <TableCell sx={bodyCell}>
                          <Chip label={record.status} size="small" sx={chipSx(st.bg, st.fg)} />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Container>
    </Box>
  );
};

export default AttendanceStudent;