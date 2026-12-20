import React, { useEffect } from "react";
import { ProfileThemeProvider, shellSx } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  CardActionArea,
  Chip,
  Paper,
  Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import SpeedIcon from "@mui/icons-material/Speed";
import GridViewIcon from "@mui/icons-material/GridView";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import EventNoteIcon from "@mui/icons-material/EventNote";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import EqualizerIcon from "@mui/icons-material/Equalizer";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import {
  fetchProfileStats,
  fetchStudentProfileDashboard,
} from "../../../state/studentProfileSlice";

/* ---------- Animation & tokens ---------- */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const gradientShift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };
const R = "3px"; // one small corner radius for the whole page

// Clean UI font: Inter first, then good system fallbacks (works even if the font can't load)
const FONT = '"Inter", "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif';

/* Cards are grouped so the 8 tiles are easier to scan */
const GROUPS = [
  {
    key: "overview",
    title: "Overview",
    hint: "Where things stand right now",
    color: "#6366f1",
    cards: [
      {
        key: "dashboard",
        title: "Dashboard",
        description: "Participation, verification backlog and pillar coverage at a glance",
        path: "/school/student-profile/dashboard",
        Icon: SpeedIcon,
        accent: "#6366f1",
        accent2: "#8b5cf6",
      },
    ],
  },
  {
    key: "setup",
    title: "Setup",
    hint: "Configure pillars and events",
    color: "#0284c7",
    cards: [
      {
        key: "pillars",
        title: "Profile Pillars",
        description: "Manage the 8 profile pillars used for student growth tracking",
        path: "/school/student-profile/pillars",
        Icon: GridViewIcon,
        accent: "#9333ea",
        accent2: "#c026d3",
        statResource: "pillar",
      },
      {
        key: "event-types",
        title: "Event Types",
        description: "Configure event types like Competition, Service, Project, etc.",
        path: "/school/student-profile/event-types",
        Icon: LocalOfferOutlinedIcon,
        accent: "#0284c7",
        accent2: "#06b6d4",
        statResource: "event-type",
      },
      {
        key: "event-master",
        title: "Event Master",
        description: "Create and manage monthly events that students can select from",
        path: "/school/student-profile/event-master",
        Icon: EventNoteIcon,
        accent: "#0d9488",
        accent2: "#10b981",
        statResource: "event-master",
      },
    ],
  },
  {
    key: "review",
    title: "Entries & review",
    hint: "Check what students submitted",
    color: "#d97706",
    cards: [
      {
        key: "all-entries",
        title: "All Entries",
        description: "View all student profile entries across classes and months",
        path: "/school/student-profile/all-entries",
        Icon: DescriptionOutlinedIcon,
        accent: "#d97706",
        accent2: "#f59e0b",
        statResource: "entry",
      },
      {
        key: "verification",
        title: "Teacher Verification",
        description: "Approve, send back or reject student submitted entries",
        path: "/school/student-profile/verification",
        Icon: CheckCircleOutlineIcon,
        accent: "#16a34a",
        accent2: "#22c55e",
      },
    ],
  },
  {
    key: "reports",
    title: "Reports",
    hint: "Progress and downloadable CVs",
    color: "#db2777",
    cards: [
      {
        key: "annual-profile",
        title: "Annual Profile",
        description: "View pillar-wise progress and year-by-year student growth",
        path: "/school/student-profile/annual-profile",
        Icon: EqualizerIcon,
        accent: "#db2777",
        accent2: "#f43f5e",
      },
      {
        key: "school-cv",
        title: "School CV",
        description: "Download a student CV in six templates, as on any date, with links to certificates",
        path: "/school/student-profile/school-cv",
        Icon: SchoolOutlinedIcon,
        accent: "#4f46e5",
        accent2: "#7c3aed",
      },
    ],
  },
];

function StudentProfileHubInner() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { stats = {}, dashboard } = useSelector((state) => state.studentProfile || {});

  useEffect(() => {
    dispatch(fetchStudentProfileDashboard());
    ["pillar", "event-type", "event-master", "entry"].forEach((res) => {
      dispatch(fetchProfileStats(res));
    });
  }, [dispatch]);

  const getBadgeCount = (card) => {
    if (card.key === "dashboard" && dashboard?.totalStudents != null) {
      return `${dashboard.totalStudents} students`;
    }
    if (card.key === "verification" && dashboard?.waitingForVerification != null) {
      return `${dashboard.waitingForVerification} pending`;
    }
    if (card.statResource && stats[card.statResource]?.total != null) {
      return `${stats[card.statResource].total}`;
    }
    return null;
  };

  // A pending-verification badge turns orange so it gets noticed
  const hasPending = Number(dashboard?.waitingForVerification) > 0;

  let cardIndex = 0; // running index for the staggered entrance

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx("#6366f1"), minHeight: "100%" }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: R,
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          borderTop: "3px solid #6366f1",
          boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        {/* Colourful gradient header */}
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            px: { xs: 2, md: 3 },
            py: 2,
            color: "#ffffff",
            background: "linear-gradient(120deg, #334155 0%, #4f46e5 45%, #9333ea 75%, #ec4899 100%)",
            backgroundSize: "200% 200%",
            animation: `${gradientShift} 14s ease infinite`,
            ...NO_MOTION,
          }}
        >
          <Box sx={{ position: "absolute", top: -50, right: 120, width: 120, height: 120, borderRadius: "50%", bgcolor: "rgba(255,255,255,.10)" }} />
          <Box sx={{ position: "absolute", bottom: -60, right: -20, width: 140, height: 140, borderRadius: "50%", bgcolor: "rgba(255,255,255,.08)" }} />
          <Box sx={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }}>
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.4 }}>
                <BadgeOutlinedIcon sx={{ fontSize: 22 }} />
                <Typography sx={{ fontSize: 16, fontWeight: 800, letterSpacing: 0.2 }}>
                  Student Profile Building
                </Typography>
              </Box>
              <Typography sx={{ color: "rgba(255,255,255,0.88)", fontSize: 11.5 }}>
                Track student participation, verify entries, and build school CVs from Grade 6 to 12
              </Typography>
            </Box>

            {/* quick numbers, shown once the dashboard data is loaded */}
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {dashboard?.totalStudents != null && (
                <Box sx={{ px: 1.25, py: 0.6, borderRadius: R, bgcolor: "rgba(255,255,255,.16)", border: "1px solid rgba(255,255,255,.28)" }}>
                  <Typography sx={{ fontSize: 17, fontWeight: 800, lineHeight: 1.1 }}>{dashboard.totalStudents}</Typography>
                  <Typography sx={{ fontSize: 10, opacity: 0.9 }}>Students</Typography>
                </Box>
              )}
              {dashboard?.waitingForVerification != null && (
                <Box
                  sx={{
                    px: 1.25,
                    py: 0.6,
                    borderRadius: R,
                    bgcolor: hasPending ? "rgba(251,146,60,.35)" : "rgba(255,255,255,.16)",
                    border: `1px solid ${hasPending ? "rgba(253,186,116,.8)" : "rgba(255,255,255,.28)"}`,
                  }}
                >
                  <Typography sx={{ fontSize: 17, fontWeight: 800, lineHeight: 1.1 }}>{dashboard.waitingForVerification}</Typography>
                  <Typography sx={{ fontSize: 10, opacity: 0.9 }}>Pending</Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        {/* Grouped card grid */}
        <Box sx={{ p: { xs: 1.5, md: 2 }, display: "flex", flexDirection: "column", gap: 2.25 }}>
          {GROUPS.map((group) => (
            <Box key={group.key}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <Box sx={{ width: 4, height: 16, bgcolor: group.color, borderRadius: "1px" }} />
                <Typography sx={{ fontSize: 12, fontWeight: 800, color: group.color, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {group.title}
                </Typography>
                <Typography sx={{ fontSize: 10.5, color: "#94a3b8" }}>{group.hint}</Typography>
                <Box sx={{ flex: 1, height: "1px", bgcolor: `${group.color}22` }} />
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(auto-fill, minmax(260px, 1fr))" },
                  gap: 1.5,
                }}
              >
                {group.cards.map((card) => {
                  const IconComp = card.Icon;
                  const badge = getBadgeCount(card);
                  const isPendingBadge = card.key === "verification" && hasPending;
                  const delay = 40 * cardIndex++;
                  return (
                    <Paper
                      key={card.key}
                      elevation={0}
                      sx={{
                        position: "relative",
                        overflow: "hidden",
                        borderRadius: R,
                        border: "1px solid #e2e8f0",
                        borderLeft: `4px solid ${card.accent}`,
                        background: `linear-gradient(135deg, #ffffff 60%, ${card.accent}12 100%)`,
                        animation: `${fadeUp} .4s ${EASE} ${delay}ms backwards`,
                        transition: `transform .25s ${EASE}, box-shadow .25s ${EASE}, border-color .2s ease`,
                        "&:hover": {
                          transform: "translateY(-3px)",
                          borderColor: card.accent,
                          boxShadow: `0 10px 22px ${card.accent}30`,
                        },
                        "&:hover .hub-chevron": { transform: "translateX(3px)", color: card.accent },
                        "&:hover .hub-icon": { transform: "rotate(-6deg) scale(1.08)" },
                        ...NO_MOTION,
                      }}
                    >
                      <CardActionArea
                        onClick={() => navigate(card.path)}
                        sx={{
                          p: 1.75,
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1.25,
                          "&:focus-visible": { outline: `2px solid ${card.accent}`, outlineOffset: -2 },
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, flex: 1 }}>
                          <Box
                            className="hub-icon"
                            sx={{
                              width: 36,
                              height: 36,
                              minWidth: 36,
                              borderRadius: R,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#fff",
                              background: `linear-gradient(135deg, ${card.accent}, ${card.accent2})`,
                              boxShadow: `0 4px 10px ${card.accent}55`,
                              transition: `transform .3s ${EASE}`,
                            }}
                          >
                            <IconComp sx={{ fontSize: 19 }} />
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", mb: 0.4 }}>
                              <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#0f172a" }}>
                                {card.title}
                              </Typography>
                              {badge !== null && (
                                <Chip
                                  label={badge}
                                  size="small"
                                  sx={{
                                    height: 17,
                                    borderRadius: "2px",
                                    fontSize: "0.62rem",
                                    fontWeight: 700,
                                    bgcolor: isPendingBadge ? "#ffedd5" : `${card.accent}1A`,
                                    color: isPendingBadge ? "#c2410c" : card.accent,
                                    border: `1px solid ${isPendingBadge ? "#fdba74" : `${card.accent}33`}`,
                                    "& .MuiChip-label": { px: 0.75 },
                                  }}
                                />
                              )}
                            </Box>
                            <Typography sx={{ color: "#64748b", fontSize: 11, lineHeight: 1.45, display: "block" }}>
                              {card.description}
                            </Typography>
                          </Box>
                        </Box>
                        <ChevronRightIcon
                          className="hub-chevron"
                          sx={{ color: "#94a3b8", fontSize: 18, transition: `transform .25s ${EASE}, color .2s ease` }}
                        />
                      </CardActionArea>
                    </Paper>
                  );
                })}
              </Box>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}

export default function StudentProfileHub() {
  return (
    <ProfileThemeProvider>
      <StudentProfileHubInner />
    </ProfileThemeProvider>
  );
}