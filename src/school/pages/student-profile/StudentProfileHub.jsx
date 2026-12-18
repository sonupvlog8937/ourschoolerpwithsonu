import React from "react";
import { Box, Card, CardActionArea, Chip, Grid, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { ArrowForward, CalendarMonth, CheckCircle, Description, EmojiEvents, GridView, Label, School, ShowChart } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { accents, brandStrip, fadeUp, gradientFor, ink, ProfileThemeProvider, R_CTRL, shellSx } from "./shared";

const cards = [
  ["pillars", "Profile Pillars", "Manage the profile pillars used for student growth tracking", GridView, accents.pillars],
  ["event-types", "Event Types", "Configure event types like Competition, Service, Project, etc.", Label, accents.eventTypes],
  ["event-master", "Event Master", "Create and manage monthly events that students can select from", CalendarMonth, accents.eventMaster],
  ["all-entries", "All Entries", "View all student profile entries across classes and months", Description, accents.entries],
  ["annual-profile", "Annual Profile", "View pillar-wise progress and year-by-year student growth", ShowChart, accents.annual],
  ["verification", "Teacher Verification", "Approve, send back or reject student submitted entries", CheckCircle, accents.verification],
  ["school-cv", "School CV", "Download a student CV in PDF with achievements on any date", School, accents.schoolCv],
  ["sports-profile", "Sports Profile", "Track student sports participation, scores and achievements", EmojiEvents, accents.sports],
  ["sports-setup", "Sports Setup", "Configure games, techniques, activities, attitude and terms", EmojiEvents, accents.sportsSetup],
];

function ModuleCard({ path, title, description, Icon, color, index, onOpen }) {
  return (
    <Card
      sx={{
        height: "100%", position: "relative", overflow: "hidden", border: `1px solid ${alpha(color, 0.3)}`,
        background: `linear-gradient(160deg,${alpha(color, 0.16)} 0%,${alpha(color, 0.04)} 100%)`, ...fadeUp(120 + index * 60),
        transition: "transform .45s cubic-bezier(.16,1,.3,1), box-shadow .45s cubic-bezier(.16,1,.3,1), border-color .3s",
        "&::before": { content: '""', position: "absolute", left: 0, right: 0, top: 0, height: 3, background: `linear-gradient(90deg,${color},${alpha(color, 0.25)})`, transform: "scaleX(0)", transformOrigin: "left", transition: "transform .5s cubic-bezier(.16,1,.3,1)" },
        "&:hover": { transform: "translateY(-6px)", boxShadow: `0 22px 34px -18px ${color}`, borderColor: alpha(color, 0.6) },
        "&:hover::before": { transform: "scaleX(1)" },
        "&:hover .sp-tile": { transform: "scale(1.1) rotate(-6deg)" },
        "&:hover .sp-arrow": { opacity: 1, transform: "translateX(0)" },
      }}
    >
      <CardActionArea onClick={() => onOpen(path)} sx={{ height: "100%", p: 2.25, display: "flex", alignItems: "flex-start", justifyContent: "flex-start" }}>
        <Stack direction="row" gap={1.75} alignItems="flex-start" sx={{ width: "100%" }}>
          <Box className="sp-tile" sx={{ flexShrink: 0, width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: `${R_CTRL}px`, color: "#fff", background: gradientFor(color), boxShadow: `0 8px 14px -8px ${color}`, transition: "transform .45s cubic-bezier(.34,1.56,.64,1)" }}><Icon fontSize="small" /></Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "0.875rem", color: ink }}>{title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.55, fontSize: "0.74rem" }}>{description}</Typography>
          </Box>
          <ArrowForward className="sp-arrow" sx={{ fontSize: 16, color, mt: 0.5, opacity: 0, transform: "translateX(-6px)", transition: "all .4s cubic-bezier(.16,1,.3,1)" }} />
        </Stack>
      </CardActionArea>
    </Card>
  );
}

export default function StudentProfileHub() {
  const navigate = useNavigate();
  return (
    <ProfileThemeProvider>
      <Box className="sp-shell" sx={shellSx("#6366f1")}>
        <Card sx={{ maxWidth: 1260, mx: "auto", overflow: "hidden", boxShadow: "0 1px 1px rgba(16,24,40,.03), 0 2px 6px rgba(16,24,40,.03), 0 22px 44px -26px rgba(30,41,110,.30)", ...fadeUp() }}>
<Box sx={brandStrip} />
          <Box sx={{ px: { xs: 2, md: 3 }, pt: { xs: 2, md: 3 }, pb: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography component="h1" sx={{ fontSize: "1.2rem", fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.02em", background: "linear-gradient(90deg,#4f46e5 0%,#7c3aed 40%,#c026d3 72%,#db2777 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block" }}>Student Profile Building</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Track student participation, verify entries, and build school CVs from Grade 6 to 12</Typography>
            </Box>
            <Chip label={`${cards.length} modules`} size="small" sx={{ display: { xs: "none", sm: "inline-flex" }, color: "#fff", fontWeight: 700, background: "linear-gradient(135deg,#6366f1,#ec4899)" }} />
          </Box>
          <Grid container spacing={2} sx={{ p: { xs: 2, md: 3 }, pt: { xs: 2, md: 2.5 } }}>
            {cards.map(([path, title, description, Icon, color], index) => (
              <Grid item xs={12} sm={6} lg={4} key={path}>
                <ModuleCard path={path} title={title} description={description} Icon={Icon} color={color} index={index} onOpen={(p) => navigate(`/school/student-profile/${p}`)} />
              </Grid>
            ))}
          </Grid>
        </Card>
      </Box>
    </ProfileThemeProvider>
  );
}
