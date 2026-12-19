import React, { useEffect } from "react";
import { ProfileThemeProvider, shellSx, accents } from "./shared";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  CardActionArea,
  Chip,
  Paper,
  Typography,
} from "@mui/material";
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

const HUB_CARDS = [
  {
    key: "dashboard",
    title: "Dashboard",
    description: "Participation, verification backlog and pillar coverage at a glance",
    path: "/school/student-profile/dashboard",
    Icon: SpeedIcon,
    iconBg: "#f1f5f9",
    iconColor: "#475569",
    accent: "#475569",
  },
  {
    key: "pillars",
    title: "Profile Pillars",
    description: "Manage the 8 profile pillars used for student growth tracking",
    path: "/school/student-profile/pillars",
    Icon: GridViewIcon,
    iconBg: "#f3e8ff",
    iconColor: "#7e22ce",
    accent: "#7e22ce",
    statResource: "pillar",
  },
  {
    key: "event-types",
    title: "Event Types",
    description: "Configure event types like Competition, Service, Project, etc.",
    path: "/school/student-profile/event-types",
    Icon: LocalOfferOutlinedIcon,
    iconBg: "#e0f2fe",
    iconColor: "#0284c7",
    accent: "#0284c7",
    statResource: "event-type",
  },
  {
    key: "event-master",
    title: "Event Master",
    description: "Create and manage monthly events that students can select from",
    path: "/school/student-profile/event-master",
    Icon: EventNoteIcon,
    iconBg: "#ccfbf1",
    iconColor: "#0d9488",
    accent: "#0d9488",
    statResource: "event-master",
  },
  {
    key: "all-entries",
    title: "All Entries",
    description: "View all student profile entries across classes and months",
    path: "/school/student-profile/all-entries",
    Icon: DescriptionOutlinedIcon,
    iconBg: "#fef3c7",
    iconColor: "#d97706",
    accent: "#d97706",
    statResource: "entry",
  },
  {
    key: "verification",
    title: "Teacher Verification",
    description: "Approve, send back or reject student submitted entries",
    path: "/school/student-profile/verification",
    Icon: CheckCircleOutlineIcon,
    iconBg: "#dcfce7",
    iconColor: "#16a34a",
    accent: "#16a34a",
  },
  {
    key: "annual-profile",
    title: "Annual Profile",
    description: "View pillar-wise progress and year-by-year student growth",
    path: "/school/student-profile/annual-profile",
    Icon: EqualizerIcon,
    iconBg: "#fce7f3",
    iconColor: "#db2777",
    accent: "#db2777",
  },
  {
    key: "school-cv",
    title: "School CV",
    description: "Download a student CV in six templates, as on any date, with links to certificates",
    path: "/school/student-profile/school-cv",
    Icon: SchoolOutlinedIcon,
    iconBg: "#eef2ff",
    iconColor: "#4f46e5",
    accent: "#4f46e5",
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

  return (
    <Box
      className="sp-shell" sx={{ ...shellSx("#6366f1"), minHeight: "100%" }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: "4px",
          overflow: "hidden",
          border: "1px solid #e2e8f0", borderTop: "3px solid #6366f1",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        {/* Dark Slate Gradient Header */}
        <Box
          sx={{
            px: { xs: 2.5, md: 3.5 },
            py: 2.5,
            background: "linear-gradient(90deg, #334155 0%, #3b4c63 55%, #475569 100%)",
            color: "#ffffff",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 0.5 }}>
            <BadgeOutlinedIcon />
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.3 }}>
              Student Profile Building
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.82)", fontSize: "0.8rem" }}>
            Track student participation, verify entries, and build school CVs from Grade 6 to 12
          </Typography>
        </Box>

        {/* 4x2 Card Grid */}
        <Box
          sx={{
            p: { xs: 1.5, md: 2 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(4, 1fr)" },
            gap: 2,
          }}
        >
          {HUB_CARDS.map((card) => {
            const IconComp = card.Icon;
            const badge = getBadgeCount(card);
            return (
              <Paper
                key={card.key}
                elevation={0}
                sx={{
                  borderRadius: "4px",
                  border: "1px solid #e2e8f0",
                  background: "#ffffff",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    borderColor: card.accent,
                    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
                  },
                }}
              >
                <CardActionArea
                  onClick={() => navigate(card.path)}
                  sx={{
                    p: 2.25,
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.75, flex: 1 }}>
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        minWidth: 42,
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: card.iconBg,
                        color: card.iconColor,
                      }}
                    >
                      <IconComp fontSize="small" />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", mb: 0.5 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#0f172a" }}>
                          {card.title}
                        </Typography>
                        {badge !== null && (
                          <Chip
                            label={badge}
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: "0.63rem",
                              fontWeight: 700,
                              bgcolor: card.iconBg,
                              color: card.iconColor,
                            }}
                          />
                        )}
                      </Box>
                      <Typography variant="caption" sx={{ color: "#64748b", lineHeight: 1.45, display: "block" }}>
                        {card.description}
                      </Typography>
                    </Box>
                  </Box>
                  <ChevronRightIcon sx={{ color: "#94a3b8", fontSize: 18 }} />
                </CardActionArea>
              </Paper>
            );
          })}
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
