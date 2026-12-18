import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Grid, Stack, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import CampaignIcon from "@mui/icons-material/Campaign";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import SmsIcon from "@mui/icons-material/Sms";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { COMMUNICATE_HUBS, getCommunicateHub } from "./communicateHubs";
import { getTheme } from "../masterconfiguration/configThemes";
import { fetchCommunicationStats, processScheduledMessages } from "../../../state/communicationSlice";

const fadeUp = keyframes`from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); }`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, ...NO_MOTION });
const smooth = `all .25s ${EASE}`;

const HUB_ICONS = { messaging: CampaignIcon, notices: MarkEmailReadIcon, calendar: CalendarMonthIcon, media: PhotoLibraryIcon, "sms-config": SmsIcon };
const HUB_THEME = { messaging: "sms-communication", notices: "sms-template", calendar: "working-days-template", media: "hobby-group", "sms-config": "mail-settings" };

const StatChip = ({ label, value, color }) => (
  <Chip label={`${label}: ${value ?? 0}`} size="small" sx={{ fontSize: 11, fontWeight: 700, bgcolor: `${color}12`, color, border: `1px solid ${color}30` }} />
);

export default function CommunicateHubHome() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const stats = useSelector((state) => state.communication?.stats);
  useEffect(() => { dispatch(fetchCommunicationStats()); }, [dispatch]);
  const byResource = stats?.byResource || [];
  const totalMessages = byResource.reduce((s, r) => s + (r.total || 0), 0);
  const totalRecipients = byResource.reduce((s, r) => s + (r.recipients || 0), 0);
  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 2, md: 3 }, background: getTheme("sms-communication").pageBg }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} sx={{ mb: 0.5 }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: "#1e293b", mb: 0.5 }}>Communicate</Typography>
          <Typography sx={{ fontSize: 12.5, color: "#64748b" }}>Messaging, notices, events, media & SMS config — sab ek jagah.</Typography>
        </Box>
        <Button size="small" variant="outlined" onClick={() => dispatch(processScheduledMessages())}
          sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, borderRadius: "6px", color: "#4f46e5", border: "1px solid #4f46e540" }}>
          Process Scheduled ({stats?.scheduledPending || 0})
        </Button>
      </Stack>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
        <StatChip label="Total Messages" value={totalMessages} color="#4f46e5" />
        <StatChip label="Recipients Reached" value={totalRecipients} color="#0d9488" />
        <StatChip label="Sent Today" value={stats?.sentToday} color="#16a34a" />
        <StatChip label="Failed" value={stats?.failed} color="#dc2626" />
        {byResource.slice(0, 6).map((r) => <StatChip key={r.resource} label={r.resource} value={r.total} color="#64748b" />)}
      </Stack>
      <Grid container spacing={2}>
        {COMMUNICATE_HUBS.map((hub, i) => {
          const theme = getTheme(HUB_THEME[hub.id]);
          const Icon = HUB_ICONS[hub.id] || CampaignIcon;
          return (
            <Grid item xs={12} sm={6} md={4} key={hub.id}>
              <Card onClick={() => navigate(`/school/communicate/hub/${hub.id}`)}
                sx={{ height: "100%", borderRadius: "10px", border: `1px solid ${theme.c1}22`, boxShadow: `0 2px 14px ${theme.c1}14`, cursor: "pointer", transition: smooth, "&:hover": { boxShadow: `0 10px 28px ${theme.c1}30`, transform: "translateY(-3px)", borderColor: `${theme.c1}55` }, ...enter(i * 70) }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 1 }}>
                    <Box sx={{ width: 40, height: 40, borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: theme.gradient, color: "#fff", boxShadow: `0 4px 12px ${theme.c1}44` }}>
                      <Icon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#1e293b" }}>{hub.title}</Typography>
                      <Typography sx={{ fontSize: 10.5, color: "#64748b" }}>{hub.items.length} options</Typography>
                    </Box>
                    <ArrowForwardIcon sx={{ fontSize: 18, color: theme.c2 }} />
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

export function CommunicateHub() {
  const { hubId } = useParams();
  const navigate = useNavigate();
  const hub = getCommunicateHub(hubId);
  const theme = useMemo(() => getTheme("sms-communication"), []);
  if (!hub) return <Box sx={{ p: 4, textAlign: "center" }}><Typography sx={{ color: "#64748b" }}>Hub not found</Typography></Box>;
  const Icon = HUB_ICONS[hub.id] || CampaignIcon;
  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 2, md: 3 }, background: theme.pageBg, animation: `${fadeUp} .4s ${EASE}`, ...NO_MOTION }}>
      <Card sx={{ mb: 2, borderRadius: "10px", border: `1px solid ${theme.c1}22`, overflow: "hidden", ...enter(0) }}>
        <Box sx={{ height: 4, background: theme.gradient }} />
        <CardContent sx={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" useFlexGap>
            <Button size="small" startIcon={<ArrowBackIcon />} onClick={() => navigate("/school/communicate")} sx={{ textTransform: "none", fontSize: 11, color: "#64748b" }}>Back</Button>
            <Box sx={{ width: 44, height: 44, borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", background: theme.gradient, color: "#fff" }}>
              <Icon sx={{ fontSize: 22 }} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 15, color: "#1e293b" }}>{hub.title}</Typography>
              <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>{hub.subtitle}</Typography>
            </Box>
            <Chip label={`${hub.items.length} options`} size="small" sx={{ fontSize: 11, fontWeight: 600, bgcolor: `${theme.c1}12`, color: theme.c1, border: `1px solid ${theme.c1}33` }} />
          </Stack>
        </CardContent>
      </Card>
      <Grid container spacing={1.5}>
        {hub.items.map((item, i) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item.link + item.label}>
            <Card onClick={() => navigate(item.link)} sx={{ height: "100%", borderRadius: "8px", border: `1px solid ${theme.c1}18`, cursor: "pointer", transition: smooth, "&:hover": { boxShadow: `0 6px 18px ${theme.c1}26`, transform: "translateY(-2px)", borderColor: `${theme.c1}50` }, ...enter(60 + Math.min(i, 12) * 35) }}>
              <CardContent sx={{ p: 1.6, "&:last-child": { pb: 1.6 } }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: theme.c2, flexShrink: 0 }} />
                  <Typography sx={{ fontWeight: 700, fontSize: 12.5, color: "#1e293b", flex: 1 }}>{item.label}</Typography>
                  <ArrowForwardIcon sx={{ fontSize: 15, color: theme.c3 }} />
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
