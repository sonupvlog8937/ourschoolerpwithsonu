import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Grid, Stack, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import AssignmentIcon from "@mui/icons-material/Assignment";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import FolderIcon from "@mui/icons-material/Folder";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { SCHOOL_ACTIVITY_HUBS, getSchoolActivityHub } from "./schoolActivityHubs";
import { getTheme } from "../masterconfiguration/configThemes";

const fadeUp = keyframes`from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); }`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none !important", transition: "none !important" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, ...NO_MOTION });
const smooth = `all .25s ${EASE}`;
const RADIUS = "4px"; // tight corners everywhere
// colourful accent cycle for option cards
const ACCENTS = ["#4f46e5", "#db2777", "#0d9488", "#f97316", "#7c3aed", "#0284c7", "#16a34a", "#e11d48"];

const HUB_ICONS = { "front-desk": MeetingRoomIcon, admissions: HowToRegIcon, records: FolderIcon };
const HUB_THEME = { "front-desk": "enquiry-statuses", admissions: "enquiry-sources", records: "library-setting" };

export default function SchoolActivityHubHome() {
  const navigate = useNavigate();
  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 2, md: 3 }, background: getTheme("enquiry-statuses").pageBg }}>
      <Typography sx={{ fontWeight: 800, fontSize: 16, mb: 0.5, display: "inline-block", background: "linear-gradient(90deg,#4f46e5,#db2777,#f97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>School Activity</Typography>
      <Typography sx={{ fontSize: 12, color: "#64748b", mb: 2 }}>Front desk, admissions, records & documents — sab ek jagah.</Typography>
      <Grid container spacing={2}>
        {SCHOOL_ACTIVITY_HUBS.map((hub, i) => {
          const theme = getTheme(HUB_THEME[hub.id]);
          const Icon = HUB_ICONS[hub.id] || AssignmentIcon;
          return (
            <Grid item xs={12} sm={6} md={4} key={hub.id}>
              <Card onClick={() => navigate(`/school/activity/hub/${hub.id}`)}
                sx={{ height: "100%", borderRadius: RADIUS, border: `1px solid ${theme.c1}22`, borderTop: `3px solid ${ACCENTS[i % ACCENTS.length]}`, boxShadow: `0 2px 12px ${theme.c1}14`, cursor: "pointer", transition: smooth, "&:hover": { boxShadow: `0 8px 22px ${ACCENTS[i % ACCENTS.length]}30`, transform: "translateY(-2px)", borderColor: `${ACCENTS[i % ACCENTS.length]}66` }, "&:active": { transform: "translateY(0) scale(0.99)" }, ...enter(i * 70) }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 1 }}>
                    <Box sx={{ width: 36, height: 36, borderRadius: RADIUS, display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(135deg, ${ACCENTS[i % ACCENTS.length]}, ${ACCENTS[(i + 3) % ACCENTS.length]})`, color: "#fff", boxShadow: `0 3px 10px ${ACCENTS[i % ACCENTS.length]}44` }}>
                      <Icon sx={{ fontSize: 18 }} />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 13, color: "#1e293b" }}>{hub.title}</Typography>
                      <Typography sx={{ fontSize: 10.5, color: ACCENTS[i % ACCENTS.length], fontWeight: 600 }}>{hub.items.length} options</Typography>
                    </Box>
                    <ArrowForwardIcon sx={{ fontSize: 16, color: ACCENTS[i % ACCENTS.length], transition: smooth }} />
                  </Stack>
                  <Typography sx={{ fontSize: 11, color: "#64748b", lineHeight: 1.5 }}>{hub.subtitle}</Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}

export function SchoolActivityHub() {
  const { hubId } = useParams();
  const navigate = useNavigate();
  const hub = getSchoolActivityHub(hubId);
  const theme = useMemo(() => getTheme("enquiry-statuses"), []);
  if (!hub) return <Box sx={{ p: 4, textAlign: "center" }}><Typography sx={{ color: "#64748b" }}>Hub not found</Typography></Box>;
  const Icon = HUB_ICONS[hub.id] || AssignmentIcon;
  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 2, md: 3 }, background: theme.pageBg, animation: `${fadeUp} .4s ${EASE}`, ...NO_MOTION }}>
      <Card sx={{ mb: 2, borderRadius: RADIUS, border: `1px solid ${theme.c1}22`, overflow: "hidden", ...enter(0) }}>
        <Box sx={{ height: 4, background: "linear-gradient(90deg,#4f46e5,#db2777,#f97316,#0d9488,#4f46e5)" }} />
        <CardContent sx={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" useFlexGap>
            <Button size="small" startIcon={<ArrowBackIcon />} onClick={() => navigate("/school/activity")} sx={{ textTransform: "none", fontSize: 11, color: "#64748b", borderRadius: RADIUS, transition: smooth, "&:hover": { bgcolor: "#4f46e514", color: "#4f46e5" } }}>Back</Button>
            <Box sx={{ width: 38, height: 38, borderRadius: RADIUS, display: "flex", alignItems: "center", justifyContent: "center", background: theme.gradient, color: "#fff" }}>
              <Icon sx={{ fontSize: 20 }} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 14, color: "#1e293b" }}>{hub.title}</Typography>
              <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>{hub.subtitle}</Typography>
            </Box>
            <Chip label={`${hub.items.length} options`} size="small" sx={{ borderRadius: "3px", fontSize: 11, fontWeight: 600, bgcolor: `${theme.c1}12`, color: theme.c1, border: `1px solid ${theme.c1}33` }} />
          </Stack>
        </CardContent>
      </Card>
      <Grid container spacing={1.5}>
        {hub.items.map((item, i) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item.link + item.label}>
            <Card onClick={() => navigate(item.link)} sx={{ height: "100%", borderRadius: RADIUS, border: `1px solid ${ACCENTS[i % ACCENTS.length]}22`, borderLeft: `3px solid ${ACCENTS[i % ACCENTS.length]}`, cursor: "pointer", transition: smooth, "&:hover": { boxShadow: `0 6px 16px ${ACCENTS[i % ACCENTS.length]}2e`, transform: "translateY(-2px)", bgcolor: `${ACCENTS[i % ACCENTS.length]}08` }, "&:active": { transform: "translateY(0) scale(0.99)" }, "&:hover .go": { transform: "translateX(3px)" }, ...enter(60 + Math.min(i, 12) * 35) }}>
              <CardContent sx={{ p: 1.6, "&:last-child": { pb: 1.6 } }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: ACCENTS[i % ACCENTS.length], flexShrink: 0 }} />
                  <Typography sx={{ fontWeight: 700, fontSize: 12.5, color: "#1e293b", flex: 1 }}>{item.label}</Typography>
                  <ArrowForwardIcon className="go" sx={{ fontSize: 15, color: ACCENTS[i % ACCENTS.length], transition: smooth }} />
                </Stack>
                {item.desc && <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.6, lineHeight: 1.45, pl: "16px" }}>{item.desc}</Typography>}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
